using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

namespace PingDoctorAgent
{
    class Program
    {
        [StructLayout(LayoutKind.Sequential)]
        struct IO_COUNTERS
        {
            public ulong ReadOperationCount;
            public ulong WriteOperationCount;
            public ulong OtherOperationCount;
            public ulong ReadTransferCount;
            public ulong WriteTransferCount;
            public ulong OtherTransferCount;
        }

        [StructLayout(LayoutKind.Sequential)]
        struct MIB_TCPROW_OWNER_PID
        {
            public uint state;
            public uint localAddr;
            public uint localPort;
            public uint remoteAddr;
            public uint remotePort;
            public int owningPid;
        }

        [StructLayout(LayoutKind.Sequential)]
        struct MIB_UDPROW_OWNER_PID
        {
            public uint localAddr;
            public uint localPort;
            public int owningPid;
        }

        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool GetProcessIoCounters(IntPtr hProcess, out IO_COUNTERS lpIoCounters);

        [DllImport("iphlpapi.dll", SetLastError = true)]
        static extern uint GetExtendedTcpTable(IntPtr pTcpTable, ref int dwOutBufLen, bool sort, int ipVersion, int tblClass, uint reserved);

        [DllImport("iphlpapi.dll", SetLastError = true)]
        static extern uint GetExtendedUdpTable(IntPtr pUdpTable, ref int dwOutBufLen, bool sort, int ipVersion, int tblClass, uint reserved);

        [DllImport("ntdll.dll", PreserveSig = false)]
        static extern void NtSuspendProcess(IntPtr processHandle);

        [DllImport("ntdll.dll", PreserveSig = false)]
        static extern void NtResumeProcess(IntPtr processHandle);

        [DllImport("kernel32.dll", SetLastError = true)]
        static extern IntPtr OpenProcess(uint dwDesiredAccess, bool bInheritHandle, int dwProcessId);

        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool CloseHandle(IntPtr hObject);

        [DllImport("user32.dll")]
        static extern IntPtr GetForegroundWindow();

        [DllImport("user32.dll")]
        static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

        [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
        static extern bool QueryFullProcessImageName(IntPtr hProcess, int dwFlags, StringBuilder lpExeName, ref int lpdwSize);

        const uint PROCESS_SUSPEND_RESUME = 0x0800;
        const uint PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;
        const int AF_INET = 2;
        const int TCP_TABLE_OWNER_PID_ALL = 5;
        const int UDP_TABLE_OWNER_PID = 1;

        static volatile bool _running = true;
        static volatile string _pingTarget = "1.1.1.1";
        static readonly object _lock = new object();
        static readonly HashSet<int> _suspendedPids = new HashSet<int>();
        static readonly Dictionary<int, ProcessPriorityClass> _originalPriorities = new Dictionary<int, ProcessPriorityClass>();
        static HashSet<string> _trackedGames = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "valorant-win64-shipping", "fortniteclient-win64-shipping", "cs2", "csgo",
            "r5apex_dx12", "r5apex", "overwatch", "league of legends", "dota2",
            "rocketleague", "cod", "bf2042", "pubg", "escapefromtarkov", "minecraft",
            "javaw", "gta5", "fifa23", "fc24", "fc25", "fc26", "discord", "zoom", "teams", "ms-teams"
        };

        static Dictionary<int, ulong> _prevOtherBytes = new Dictionary<int, ulong>();
        static Dictionary<int, ulong> _prevRwBytes = new Dictionary<int, ulong>();
        static long _prevNicRx = -1;
        static long _prevNicTx = -1;
        static DateTime _prevSampleTime = DateTime.UtcNow;
        static readonly Ping _netPing = new Ping();
        static readonly Ping _gwPing = new Ping();
        static readonly Ping _gamePing = new Ping();

        static void Main(string[] args)
        {
            Console.OutputEncoding = Encoding.UTF8;

            var cmdThread = new Thread(ReadCommands) { IsBackground = true };
            cmdThread.Start();

            while (_running)
            {
                var loopStart = DateTime.UtcNow;
                try
                {
                    string json = CollectSample();
                    Console.WriteLine(json);
                    Console.Out.Flush();
                }
                catch (Exception ex)
                {
                    Console.WriteLine("{\"type\":\"error\",\"message\":\"" + EscapeJson(ex.Message) + "\"}");
                    Console.Out.Flush();
                }

                int elapsedMs = (int)(DateTime.UtcNow - loopStart).TotalMilliseconds;
                int sleepMs = Math.Max(150, 1000 - elapsedMs);
                Thread.Sleep(sleepMs);
            }

            RestoreAll();
        }

        static void ReadCommands()
        {
            string line;
            while (_running && (line = Console.ReadLine()) != null)
            {
                line = line.Trim();
                if (string.IsNullOrEmpty(line)) continue;
                var parts = line.Split(new[] { ' ' }, 3, StringSplitOptions.RemoveEmptyEntries);
                string cmd = parts[0].ToUpperInvariant();

                try
                {
                    if (cmd == "QUIT")
                    {
                        _running = false;
                        break;
                    }
                    else if (cmd == "TARGET" && parts.Length >= 2)
                    {
                        _pingTarget = parts[1];
                    }
                    else if (cmd == "PROTECTED" && parts.Length >= 2)
                    {
                        var names = line.Substring(9).Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries);
                        lock (_lock)
                        {
                            foreach (var n in names)
                            {
                                string clean = n.Trim().ToLowerInvariant();
                                if (!string.IsNullOrEmpty(clean)) _trackedGames.Add(clean);
                            }
                        }
                    }
                    else if (cmd == "SUSPEND" && parts.Length >= 2)
                    {
                        int sPid;
                        if (int.TryParse(parts[1], out sPid))
                        {
                            bool ok = SuspendPid(sPid);
                            Console.WriteLine("{\"type\":\"ack\",\"cmd\":\"SUSPEND\",\"pid\":" + sPid + ",\"ok\":" + (ok ? "true" : "false") + "}");
                            Console.Out.Flush();
                        }
                    }
                    else if (cmd == "RESUME" && parts.Length >= 2)
                    {
                        int rPid;
                        if (int.TryParse(parts[1], out rPid))
                        {
                            bool ok = ResumePid(rPid);
                            Console.WriteLine("{\"type\":\"ack\",\"cmd\":\"RESUME\",\"pid\":" + rPid + ",\"ok\":" + (ok ? "true" : "false") + "}");
                            Console.Out.Flush();
                        }
                    }
                    else if (cmd == "PRIORITY" && parts.Length >= 3)
                    {
                        int pPid;
                        if (int.TryParse(parts[1], out pPid))
                        {
                            bool ok = SetPriority(pPid, parts[2]);
                            Console.WriteLine("{\"type\":\"ack\",\"cmd\":\"PRIORITY\",\"pid\":" + pPid + ",\"ok\":" + (ok ? "true" : "false") + "}");
                            Console.Out.Flush();
                        }
                    }
                    else if (cmd == "RESTORE_ALL")
                    {
                        RestoreAll();
                        Console.WriteLine("{\"type\":\"ack\",\"cmd\":\"RESTORE_ALL\",\"ok\":true}");
                        Console.Out.Flush();
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine("{\"type\":\"ack\",\"cmd\":\"" + EscapeJson(cmd) + "\",\"ok\":false,\"error\":\"" + EscapeJson(ex.Message) + "\"}");
                    Console.Out.Flush();
                }
            }
        }

        static bool SuspendPid(int pid)
        {
            if (pid <= 4 || pid == Process.GetCurrentProcess().Id) return false;
            IntPtr handle = OpenProcess(PROCESS_SUSPEND_RESUME, false, pid);
            if (handle == IntPtr.Zero) return false;
            try
            {
                NtSuspendProcess(handle);
                lock (_lock) { _suspendedPids.Add(pid); }
                return true;
            }
            finally
            {
                CloseHandle(handle);
            }
        }

        static bool ResumePid(int pid)
        {
            IntPtr handle = OpenProcess(PROCESS_SUSPEND_RESUME, false, pid);
            if (handle == IntPtr.Zero) return false;
            try
            {
                NtResumeProcess(handle);
                lock (_lock) { _suspendedPids.Remove(pid); }
                return true;
            }
            finally
            {
                CloseHandle(handle);
            }
        }

        static bool SetPriority(int pid, string level)
        {
            if (pid <= 4) return false;
            try
            {
                using (var proc = Process.GetProcessById(pid))
                {
                    lock (_lock)
                    {
                        if (!_originalPriorities.ContainsKey(pid))
                        {
                            _originalPriorities[pid] = proc.PriorityClass;
                        }
                    }

                    switch (level.ToUpperInvariant())
                    {
                        case "HIGH": proc.PriorityClass = ProcessPriorityClass.High; break;
                        case "ABOVE": proc.PriorityClass = ProcessPriorityClass.AboveNormal; break;
                        case "NORMAL": proc.PriorityClass = ProcessPriorityClass.Normal; break;
                        case "BELOW": proc.PriorityClass = ProcessPriorityClass.BelowNormal; break;
                        case "IDLE": proc.PriorityClass = ProcessPriorityClass.Idle; break;
                        case "RESTORE":
                            ProcessPriorityClass orig;
                            lock (_lock)
                            {
                                if (_originalPriorities.TryGetValue(pid, out orig))
                                {
                                    proc.PriorityClass = orig;
                                    _originalPriorities.Remove(pid);
                                }
                            }
                            break;
                        default: return false;
                    }
                    return true;
                }
            }
            catch
            {
                return false;
            }
        }

        static void RestoreAll()
        {
            List<int> toResume;
            List<KeyValuePair<int, ProcessPriorityClass>> toRestore;
            lock (_lock)
            {
                toResume = _suspendedPids.ToList();
                toRestore = _originalPriorities.ToList();
                _suspendedPids.Clear();
                _originalPriorities.Clear();
            }

            foreach (int pid in toResume)
            {
                try { ResumePid(pid); } catch { }
            }
            foreach (var kv in toRestore)
            {
                try
                {
                    using (var proc = Process.GetProcessById(kv.Key))
                    {
                        proc.PriorityClass = kv.Value;
                    }
                }
                catch { }
            }
        }

        static string GetProcessExePath(Process proc)
        {
            try
            {
                if (proc.MainModule != null) return proc.MainModule.FileName;
            }
            catch { }

            IntPtr h = IntPtr.Zero;
            try
            {
                h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, proc.Id);
                if (h != IntPtr.Zero)
                {
                    var sb = new StringBuilder(1024);
                    int len = sb.Capacity;
                    if (QueryFullProcessImageName(h, 0, sb, ref len))
                    {
                        return sb.ToString();
                    }
                }
            }
            catch { }
            finally
            {
                if (h != IntPtr.Zero) CloseHandle(h);
            }
            return "";
        }

        static int GetForegroundPid()
        {
            try
            {
                IntPtr hwnd = GetForegroundWindow();
                if (hwnd == IntPtr.Zero) return -1;
                uint pid;
                GetWindowThreadProcessId(hwnd, out pid);
                return (int)pid;
            }
            catch { return -1; }
        }

        static string CollectSample()
        {
            var now = DateTime.UtcNow;
            double dt = Math.Max(0.25, (now - _prevSampleTime).TotalSeconds);
            _prevSampleTime = now;

            int fgPid = GetForegroundPid();

            string nicName = "Unknown";
            string nicType = "Unknown";
            string gatewayIp = "";
            long totalRx = 0;
            long totalTx = 0;
            long linkSpeedMbps = 0;

            foreach (var nic in NetworkInterface.GetAllNetworkInterfaces())
            {
                if (nic.OperationalStatus != OperationalStatus.Up) continue;
                if (nic.NetworkInterfaceType == NetworkInterfaceType.Loopback ||
                    nic.NetworkInterfaceType == NetworkInterfaceType.Tunnel) continue;

                var ipProps = nic.GetIPProperties();
                var gw = ipProps.GatewayAddresses.FirstOrDefault(g => g.Address.AddressFamily == AddressFamily.InterNetwork);
                if (gw != null && string.IsNullOrEmpty(gatewayIp))
                {
                    gatewayIp = gw.Address.ToString();
                    nicName = nic.Name;
                    nicType = nic.NetworkInterfaceType == NetworkInterfaceType.Wireless80211 ? "Wi-Fi" : "Ethernet";
                    linkSpeedMbps = nic.Speed > 0 ? nic.Speed / 1000000L : 0;
                }

                var stats = nic.GetIPv4Statistics();
                totalRx += stats.BytesReceived;
                totalTx += stats.BytesSent;
            }

            double rxKbps = 0;
            double txKbps = 0;
            if (_prevNicRx >= 0)
            {
                rxKbps = Math.Max(0, (totalRx - _prevNicRx) / 1024.0 / dt);
                txKbps = Math.Max(0, (totalTx - _prevNicTx) / 1024.0 / dt);
            }
            _prevNicRx = totalRx;
            _prevNicTx = totalTx;

            int internetPingMs = PingHost(_netPing, _pingTarget, 1100, true);
            int gatewayPingMs = !string.IsNullOrEmpty(gatewayIp) ? PingHost(_gwPing, gatewayIp, 450, false) : -1;

            var pidTcpOutbound = new Dictionary<int, int>();
            var pidTcpTotal = new Dictionary<int, int>();
            var pidRemoteHosts = new Dictionary<int, string>();
            GetTcpCounts(pidTcpOutbound, pidTcpTotal, pidRemoteHosts);

            var pidUdpCount = new Dictionary<int, int>();
            GetUdpCounts(pidUdpCount);

            var allNetworkPids = new HashSet<int>(pidTcpTotal.Keys);
            foreach (var k in pidUdpCount.Keys) allNetworkPids.Add(k);

            var procItems = new List<ProcNetInfo>();
            var nextOther = new Dictionary<int, ulong>();
            var nextRw = new Dictionary<int, ulong>();

            foreach (int pid in allNetworkPids)
            {
                if (pid <= 4) continue;
                try
                {
                    using (var proc = Process.GetProcessById(pid))
                    {
                        string name = proc.ProcessName;
                        string exePath = GetProcessExePath(proc);

                        ulong otherBytes = 0;
                        ulong rwBytes = 0;
                        IO_COUNTERS io;
                        if (GetProcessIoCounters(proc.Handle, out io))
                        {
                            otherBytes = io.OtherTransferCount;
                            rwBytes = io.ReadTransferCount + io.WriteTransferCount;
                        }
                        nextOther[pid] = otherBytes;
                        nextRw[pid] = rwBytes;

                        double otherKbps = 0;
                        double rwKbps = 0;
                        ulong prevO;
                        if (_prevOtherBytes.TryGetValue(pid, out prevO))
                        {
                            otherKbps = Math.Max(0, (otherBytes - prevO) / 1024.0 / dt);
                        }
                        ulong prevRW;
                        if (_prevRwBytes.TryGetValue(pid, out prevRW))
                        {
                            rwKbps = Math.Max(0, (rwBytes - prevRW) / 1024.0 / dt);
                        }

                        int tcpOut = pidTcpOutbound.ContainsKey(pid) ? pidTcpOutbound[pid] : 0;
                        int tcpTot = pidTcpTotal.ContainsKey(pid) ? pidTcpTotal[pid] : 0;
                        int udpTot = pidUdpCount.ContainsKey(pid) ? pidUdpCount[pid] : 0;
                        string remote = pidRemoteHosts.ContainsKey(pid) ? pidRemoteHosts[pid] : "";
                        bool isSuspended;
                        lock (_lock) { isSuspended = _suspendedPids.Contains(pid); }

                        string priority = "Normal";
                        try { priority = proc.PriorityClass.ToString(); } catch { }

                        procItems.Add(new ProcNetInfo
                        {
                            Pid = pid,
                            Name = name,
                            ExePath = exePath,
                            TcpOutbound = tcpOut,
                            TcpTotal = tcpTot,
                            UdpTotal = udpTot,
                            OtherKbps = Math.Round(otherKbps, 1),
                            IoKbps = Math.Round(rwKbps, 1),
                            SampleRemote = remote,
                            Suspended = isSuspended,
                            Priority = priority,
                            HasWindow = proc.MainWindowHandle != IntPtr.Zero,
                            IsForeground = (pid == fgPid)
                        });
                    }
                }
                catch { }
            }

            _prevOtherBytes = nextOther;
            _prevRwBytes = nextRw;

            // Detect active game or voice call app with remote endpoint and measure direct latency
            ProcNetInfo activeGame = null;
            lock (_lock)
            {
                activeGame = procItems
                    .Where(p => _trackedGames.Contains(p.Name.ToLowerInvariant()) && (p.TcpOutbound > 0 || p.UdpTotal > 0))
                    .OrderByDescending(p => p.IsForeground ? 1000 : 0)
                    .ThenByDescending(p => p.UdpTotal * 10 + p.TcpOutbound * 5 + p.OtherKbps)
                    .FirstOrDefault();

                if (activeGame == null && fgPid > 0)
                {
                    var fg = procItems.FirstOrDefault(p => p.Pid == fgPid && p.TcpOutbound > 0 && !string.IsNullOrEmpty(p.SampleRemote));
                    if (fg != null && fg.UdpTotal > 0)
                    {
                        activeGame = fg;
                    }
                }
            }

            int gameLatencyMs = -1;
            string gameMethod = "";
            string gameRemote = "";
            if (activeGame != null)
            {
                gameRemote = activeGame.SampleRemote ?? "";
                if (!string.IsNullOrEmpty(gameRemote))
                {
                    var hp = gameRemote.Split(':');
                    string host = hp[0];
                    int port = 443;
                    if (hp.Length > 1) int.TryParse(hp[1], out port);

                    gameLatencyMs = PingHost(_gamePing, host, 350, false);
                    if (gameLatencyMs >= 0)
                    {
                        gameMethod = "ICMP";
                    }
                    else if (port > 0)
                    {
                        gameLatencyMs = TcpConnectRtt(host, port, 400);
                        if (gameLatencyMs >= 0) gameMethod = "TCP";
                    }
                }
                if (gameLatencyMs < 0 && internetPingMs >= 0)
                {
                    gameLatencyMs = internetPingMs;
                    gameMethod = "EST";
                }
            }

            var topProcs = procItems
                .OrderByDescending(p => p.OtherKbps + (p.IoKbps * 0.25) + (p.TcpOutbound * 4.0))
                .Take(28)
                .ToList();

            var sb = new StringBuilder();
            sb.Append("{");
            sb.Append("\"type\":\"sample\",");
            sb.Append("\"ts\":").Append(DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()).Append(",");
            sb.Append("\"target\":\"").Append(EscapeJson(_pingTarget)).Append("\",");
            sb.Append("\"pingMs\":").Append(internetPingMs).Append(",");
            sb.Append("\"gatewayIp\":\"").Append(EscapeJson(gatewayIp)).Append("\",");
            sb.Append("\"gatewayPingMs\":").Append(gatewayPingMs).Append(",");
            sb.Append("\"nicName\":\"").Append(EscapeJson(nicName)).Append("\",");
            sb.Append("\"nicType\":\"").Append(EscapeJson(nicType)).Append("\",");
            sb.Append("\"linkSpeedMbps\":").Append(linkSpeedMbps).Append(",");
            sb.Append("\"rxKbps\":").Append(Math.Round(rxKbps, 1).ToString(CultureInfo.InvariantCulture)).Append(",");
            sb.Append("\"txKbps\":").Append(Math.Round(txKbps, 1).ToString(CultureInfo.InvariantCulture)).Append(",");
            if (activeGame != null)
            {
                sb.Append("\"activeApp\":{");
                sb.Append("\"pid\":").Append(activeGame.Pid).Append(",");
                sb.Append("\"name\":\"").Append(EscapeJson(activeGame.Name)).Append("\",");
                sb.Append("\"remote\":\"").Append(EscapeJson(gameRemote)).Append("\",");
                sb.Append("\"latencyMs\":").Append(gameLatencyMs).Append(",");
                sb.Append("\"method\":\"").Append(EscapeJson(gameMethod)).Append("\",");
                sb.Append("\"isForeground\":").Append(activeGame.IsForeground ? "true" : "false");
                sb.Append("},");
            }
            else
            {
                sb.Append("\"activeApp\":null,");
            }
            sb.Append("\"processes\":[");
            for (int i = 0; i < topProcs.Count; i++)
            {
                var p = topProcs[i];
                if (i > 0) sb.Append(",");
                sb.Append("{");
                sb.Append("\"pid\":").Append(p.Pid).Append(",");
                sb.Append("\"name\":\"").Append(EscapeJson(p.Name)).Append("\",");
                sb.Append("\"exe\":\"").Append(EscapeJson(p.ExePath)).Append("\",");
                sb.Append("\"tcpOutbound\":").Append(p.TcpOutbound).Append(",");
                sb.Append("\"tcpTotal\":").Append(p.TcpTotal).Append(",");
                sb.Append("\"udpTotal\":").Append(p.UdpTotal).Append(",");
                sb.Append("\"otherKbps\":").Append(p.OtherKbps.ToString(CultureInfo.InvariantCulture)).Append(",");
                sb.Append("\"ioKbps\":").Append(p.IoKbps.ToString(CultureInfo.InvariantCulture)).Append(",");
                sb.Append("\"remote\":\"").Append(EscapeJson(p.SampleRemote)).Append("\",");
                sb.Append("\"suspended\":").Append(p.Suspended ? "true" : "false").Append(",");
                sb.Append("\"priority\":\"").Append(EscapeJson(p.Priority)).Append("\",");
                sb.Append("\"hasWindow\":").Append(p.HasWindow ? "true" : "false").Append(",");
                sb.Append("\"isForeground\":").Append(p.IsForeground ? "true" : "false");
                sb.Append("}");
            }
            sb.Append("]}");
            return sb.ToString();
        }

        static int PingHost(Ping ping, string host, int timeoutMs, bool retryOnce)
        {
            for (int attempt = 0; attempt < (retryOnce ? 2 : 1); attempt++)
            {
                try
                {
                    var reply = ping.Send(host, timeoutMs);
                    if (reply != null && reply.Status == IPStatus.Success)
                    {
                        return (int)reply.RoundtripTime;
                    }
                }
                catch { }
            }
            return -1;
        }

        static int TcpConnectRtt(string host, int port, int timeoutMs)
        {
            try
            {
                var sw = Stopwatch.StartNew();
                using (var client = new TcpClient())
                {
                    var ar = client.BeginConnect(host, port, null, null);
                    bool signaled = ar.AsyncWaitHandle.WaitOne(timeoutMs, false);
                    if (!signaled) return -1;
                    try { client.EndConnect(ar); } catch { return -1; }
                    sw.Stop();
                    return (int)Math.Max(1, sw.ElapsedMilliseconds);
                }
            }
            catch { return -1; }
        }

        static void GetTcpCounts(Dictionary<int, int> outbound, Dictionary<int, int> total, Dictionary<int, string> sampleRemote)
        {
            int buffSize = 0;
            GetExtendedTcpTable(IntPtr.Zero, ref buffSize, false, AF_INET, TCP_TABLE_OWNER_PID_ALL, 0);
            if (buffSize <= 0) return;

            IntPtr ptr = Marshal.AllocHGlobal(buffSize);
            try
            {
                if (GetExtendedTcpTable(ptr, ref buffSize, false, AF_INET, TCP_TABLE_OWNER_PID_ALL, 0) == 0)
                {
                    int numEntries = Marshal.ReadInt32(ptr);
                    IntPtr rowPtr = IntPtr.Add(ptr, 4);
                    int rowSize = Marshal.SizeOf(typeof(MIB_TCPROW_OWNER_PID));
                    for (int i = 0; i < numEntries; i++)
                    {
                        var row = (MIB_TCPROW_OWNER_PID)Marshal.PtrToStructure(rowPtr, typeof(MIB_TCPROW_OWNER_PID));
                        int pid = row.owningPid;
                        total[pid] = total.ContainsKey(pid) ? total[pid] + 1 : 1;

                        if (row.state == 5 && row.remoteAddr != 0 && row.remoteAddr != 0x0100007F)
                        {
                            outbound[pid] = outbound.ContainsKey(pid) ? outbound[pid] + 1 : 1;
                            if (!sampleRemote.ContainsKey(pid))
                            {
                                var ip = new IPAddress(row.remoteAddr);
                                int port = (ushort)IPAddress.NetworkToHostOrder((short)row.remotePort);
                                sampleRemote[pid] = ip + ":" + port;
                            }
                        }
                        rowPtr = IntPtr.Add(rowPtr, rowSize);
                    }
                }
            }
            finally
            {
                Marshal.FreeHGlobal(ptr);
            }
        }

        static void GetUdpCounts(Dictionary<int, int> udpCounts)
        {
            int buffSize = 0;
            GetExtendedUdpTable(IntPtr.Zero, ref buffSize, false, AF_INET, UDP_TABLE_OWNER_PID, 0);
            if (buffSize <= 0) return;

            IntPtr ptr = Marshal.AllocHGlobal(buffSize);
            try
            {
                if (GetExtendedUdpTable(ptr, ref buffSize, false, AF_INET, UDP_TABLE_OWNER_PID, 0) == 0)
                {
                    int numEntries = Marshal.ReadInt32(ptr);
                    IntPtr rowPtr = IntPtr.Add(ptr, 4);
                    int rowSize = Marshal.SizeOf(typeof(MIB_UDPROW_OWNER_PID));
                    for (int i = 0; i < numEntries; i++)
                    {
                        var row = (MIB_UDPROW_OWNER_PID)Marshal.PtrToStructure(rowPtr, typeof(MIB_UDPROW_OWNER_PID));
                        int pid = row.owningPid;
                        udpCounts[pid] = udpCounts.ContainsKey(pid) ? udpCounts[pid] + 1 : 1;
                        rowPtr = IntPtr.Add(rowPtr, rowSize);
                    }
                }
            }
            finally
            {
                Marshal.FreeHGlobal(ptr);
            }
        }

        static string EscapeJson(string s)
        {
            if (string.IsNullOrEmpty(s)) return "";
            return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", "").Replace("\n", " ");
        }

        class ProcNetInfo
        {
            public int Pid;
            public string Name;
            public string ExePath;
            public int TcpOutbound;
            public int TcpTotal;
            public int UdpTotal;
            public double OtherKbps;
            public double IoKbps;
            public string SampleRemote;
            public bool Suspended;
            public string Priority;
            public bool HasWindow;
            public bool IsForeground;
        }
    }
}
