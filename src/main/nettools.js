'use strict';

const { Resolver } = require('dns').promises;
const { execFile } = require('child_process');
const path = require('path');

const DNS_PROVIDERS = [
  { id: 'cloudflare', name: 'Cloudflare', servers: ['1.1.1.1', '1.0.0.1'] },
  { id: 'google', name: 'Google', servers: ['8.8.8.8', '8.8.4.4'] },
  { id: 'quad9', name: 'Quad9', servers: ['9.9.9.9', '149.112.112.112'] },
  { id: 'opendns', name: 'OpenDNS', servers: ['208.67.222.222', '208.67.220.220'] }
];

function execPs(command, timeoutMs = 10000) {
  return new Promise((resolve) => {
    execFile('powershell.exe', [
      '-NoProfile',
      '-NonInteractive',
      '-ExecutionPolicy', 'Bypass',
      '-Command', command
    ], { windowsHide: true, timeout: timeoutMs }, (err, stdout, stderr) => {
      resolve({
        ok: !err,
        stdout: (stdout || '').trim(),
        stderr: (stderr || '').trim()
      });
    });
  });
}

async function runElevatedPs(script) {
  const direct = await execPs(script, 10000);
  if (direct.ok) return { ok: true, elevated: false, output: direct.stdout };

  const isPerm = /access is denied|requested operation requires elevation|permissiondenied|acceso denegado|5|0x80070005/i.test(
    `${direct.stderr} ${direct.stdout}`
  );
  if (!isPerm) {
    return { ok: false, error: direct.stderr || direct.stdout || 'PowerShell command failed' };
  }

  const encoded = Buffer.from(script, 'utf16le').toString('base64');
  const uacCmd = `Start-Process powershell.exe -ArgumentList '-NoProfile -NonInteractive -ExecutionPolicy Bypass -EncodedCommand ${encoded}' -Verb RunAs -Wait`;
  const uac = await execPs(uacCmd, 25000);
  if (!uac.ok) {
    return { ok: false, cancelled: true, error: uac.stderr || 'Elevation cancelled by user' };
  }
  return { ok: true, elevated: true, output: uac.stdout };
}

async function resolveWithTimeout(resolver, host, timeoutMs = 1500) {
  const start = process.hrtime.bigint();
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(-1), timeoutMs);
    resolver.resolve4(host).then(() => {
      clearTimeout(timer);
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      resolve(Math.round(ms * 10) / 10);
    }).catch(() => {
      clearTimeout(timer);
      resolve(-1);
    });
  });
}

function medianNum(arr) {
  if (!arr.length) return -1;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? Math.round(((s[m - 1] + s[m]) / 2) * 10) / 10 : s[m];
}

async function getCurrentDnsConfig() {
  const ps = `
    $ErrorActionPreference = 'SilentlyContinue'
    $ad = Get-NetAdapter | Where-Object { $_.Status -eq 'Up' -and $_.InterfaceDescription -notmatch 'Loopback|Virtual|VPN|Hyper-V|Bluetooth' } | Select-Object -First 1
    if ($ad) {
      $dns = (Get-DnsClientServerAddress -InterfaceAlias $ad.Name -AddressFamily IPv4).ServerAddresses
      [PSCustomObject]@{ adapter = $ad.Name; servers = @($dns) } | ConvertTo-Json -Compress
    }
  `;
  const res = await execPs(ps, 5000);
  if (!res.ok || !res.stdout) return { adapter: '', servers: [] };
  try {
    const parsed = JSON.parse(res.stdout);
    return {
      adapter: parsed.adapter || '',
      servers: Array.isArray(parsed.servers) ? parsed.servers : (parsed.servers ? [parsed.servers] : [])
    };
  } catch {
    return { adapter: '', servers: [] };
  }
}

async function benchmarkDnsServers() {
  const current = await getCurrentDnsConfig();
  const candidates = [...DNS_PROVIDERS];
  if (current.servers.length > 0) {
    candidates.unshift({
      id: 'current',
      name: `Actual (${current.servers[0]})`,
      nameEn: `Current (${current.servers[0]})`,
      servers: current.servers,
      isCurrent: true
    });
  }

  const hosts = ['cloudflare.com', 'google.com', 'github.com'];
  const results = await Promise.all(candidates.map(async (prov) => {
    const resolver = new Resolver();
    resolver.setServers([prov.servers[0]]);
    const times = [];
    for (const h of hosts) {
      const ms = await resolveWithTimeout(resolver, h, 1400);
      if (ms >= 0) times.push(ms);
    }
    const med = medianNum(times);
    return {
      id: prov.id,
      name: prov.name,
      nameEn: prov.nameEn || prov.name,
      servers: prov.servers,
      isCurrent: Boolean(prov.isCurrent),
      medianMs: med,
      okCount: times.length,
      totalCount: hosts.length
    };
  }));

  results.sort((a, b) => {
    if (a.medianMs < 0 && b.medianMs < 0) return 0;
    if (a.medianMs < 0) return 1;
    if (b.medianMs < 0) return -1;
    return a.medianMs - b.medianMs;
  });

  return {
    adapter: current.adapter,
    currentServers: current.servers,
    results
  };
}

function sanitizePsString(val) {
  return String(val || '').replace(/'/g, "''").trim();
}

async function applyDnsServers(adapterName, servers) {
  const cleanAdapter = sanitizePsString(adapterName || (await getCurrentDnsConfig()).adapter);
  if (!cleanAdapter) return { ok: false, error: 'No active network adapter found' };

  let script = '';
  if (!servers || !servers.length) {
    script = `Set-DnsClientServerAddress -InterfaceAlias '${cleanAdapter}' -ResetServerAddresses`;
  } else {
    const valid = servers.filter(s => /^(\d{1,3}\.){3}\d{1,3}$/.test(s)).map(s => `'${s}'`);
    if (!valid.length) return { ok: false, error: 'Invalid DNS server address' };
    script = `Set-DnsClientServerAddress -InterfaceAlias '${cleanAdapter}' -ServerAddresses (${valid.join(',')})`;
  }

  const res = await runElevatedPs(script);
  if (res.ok) {
    await execPs('ipconfig /flushdns', 4000);
  }
  return res;
}

function qosPolicyName(exeName) {
  const safe = String(exeName || '').toLowerCase().replace(/[^a-z0-9_-]/g, '_');
  return `PingDoctor_${safe}`;
}

function normalizeExeMatch(nameOrPath) {
  const base = path.basename(String(nameOrPath || '').trim());
  if (!base) return '';
  return base.toLowerCase().endsWith('.exe') ? base : `${base}.exe`;
}

async function setProcessQosCap(nameOrPath, kbps) {
  const exe = normalizeExeMatch(nameOrPath);
  if (!exe) return { ok: false, error: 'Invalid executable name' };

  const policyName = sanitizePsString(qosPolicyName(exe));
  const cleanExe = sanitizePsString(exe);
  const bps = Math.max(8192, Math.round(Number(kbps) * 1024 * 8));

  const script = `
    Remove-NetQosPolicy -Name '${policyName}' -Confirm:$false -ErrorAction SilentlyContinue
    New-NetQosPolicy -Name '${policyName}' -AppPathNameMatchCondition '${cleanExe}' -ThrottleRateActionBitsPerSecond ${bps} -PolicyStore ActiveStore -ErrorAction Stop | Out-Null
  `;
  const res = await runElevatedPs(script);
  return { ...res, exe, kbps: Number(kbps) };
}

async function clearProcessQosCap(nameOrPath) {
  const exe = normalizeExeMatch(nameOrPath);
  if (!exe) return { ok: false, error: 'Invalid executable name' };
  const policyName = sanitizePsString(qosPolicyName(exe));
  const script = `Remove-NetQosPolicy -Name '${policyName}' -Confirm:$false -ErrorAction SilentlyContinue`;
  return runElevatedPs(script);
}

async function clearAllPingDoctorQos() {
  const check = await execPs("Get-NetQosPolicy -PolicyStore ActiveStore -ErrorAction SilentlyContinue | Where-Object { $_.Name -like 'PingDoctor_*' } | Measure-Object | Select-Object -ExpandProperty Count", 4000);
  if (!check.ok || Number(check.stdout) === 0) return { ok: true, count: 0 };
  return runElevatedPs("Get-NetQosPolicy -PolicyStore ActiveStore -ErrorAction SilentlyContinue | Where-Object { $_.Name -like 'PingDoctor_*' } | Remove-NetQosPolicy -Confirm:$false -ErrorAction SilentlyContinue");
}

function buildIspReport({ audit = null, snapshot = null, lang = 'es' }) {
  const isEs = lang === 'es';
  const now = new Date().toLocaleString(isEs ? 'es-ES' : 'en-US');
  const lines = [];

  lines.push(isEs ? '=== INFORME TÉCNICO DE CONEXIÓN (PingDoctor) ===' : '=== NETWORK CONNECTION REPORT (PingDoctor) ===');
  lines.push(`${isEs ? 'Fecha' : 'Generated'}: ${now}`);
  lines.push('');

  if (snapshot) {
    lines.push(isEs ? '--- 1. Resumen en tiempo real ---' : '--- 1. Real-Time Telemetry ---');
    lines.push(`${isEs ? 'Adaptador' : 'Adapter'}: ${snapshot.nicName} (${snapshot.nicType}, ${snapshot.linkSpeedMbps || '--'} Mbps)`);
    lines.push(`${isEs ? 'Servidor de prueba' : 'Probe Target'}: ${snapshot.target}`);
    lines.push(`${isEs ? 'Ping Router local' : 'Local Router Ping'}: ${snapshot.gatewayIp || '--'} -> ${snapshot.gatewayPingMs >= 0 ? snapshot.gatewayPingMs + ' ms' : '--'}`);
    lines.push(`${isEs ? 'Ping Internet' : 'Internet Ping'}: ${snapshot.pingMs >= 0 ? snapshot.pingMs + ' ms' : 'Timeout'} (Base: ${snapshot.baselinePingMs} ms · P95: ${snapshot.p95PingMs >= 0 ? snapshot.p95PingMs : '--'} ms · Max: ${snapshot.maxPingMs >= 0 ? snapshot.maxPingMs : '--'} ms)`);
    lines.push(`Jitter: ${snapshot.jitterMs} ms · ${isEs ? 'Pérdida (60s)' : 'Packet Loss (60s)'}: ${snapshot.packetLossPct}%`);
    if (snapshot.activeApp) {
      lines.push(`${isEs ? 'App/Juego medido' : 'Measured App/Game'}: ${snapshot.activeApp.name} -> ${snapshot.activeApp.latencyMs} ms (${isEs ? 'Máx sesión' : 'Session max'}: ${snapshot.activeApp.maxLatencyMs} ms)`);
    }
    lines.push('');
  }

  if (audit) {
    lines.push(isEs ? '--- 2. Auditoría física, trazado y Wi-Fi ---' : '--- 2. Hardware, Traceroute & Wi-Fi Audit ---');
    const adapter = audit.adapters && audit.adapters[0];
    if (adapter) {
      lines.push(`${isEs ? 'Enlace Ethernet/NIC' : 'NIC Link'}: ${adapter.Name} · ${adapter.LinkSpeed} · ${adapter.FullDuplex ? 'Full-Duplex' : 'Half-Duplex'} (Driver ${adapter.DriverVersion || '--'})`);
    }
    const stat = audit.adapterStats && audit.adapterStats[0];
    if (stat) {
      lines.push(`${isEs ? 'Errores/Descartes NIC' : 'NIC Errors/Discards'}: RX err=${stat.ReceivedPacketErrors}, TX err=${stat.OutboundPacketErrors}, Drops=${stat.ReceivedDiscardedPackets}`);
    }
    lines.push(`DNS Lookup: ${audit.dnsLatencyMs >= 0 ? audit.dnsLatencyMs + ' ms' : '--'}`);
    if (audit.wifi && audit.wifi.connected) {
      lines.push(`Wi-Fi: SSID=${audit.wifi.ssid} · ${audit.wifi.band} · Signal=${audit.wifi.signalPct}% · Channel=${audit.wifi.channel} (${audit.wifi.overlappingNetworks} overlapping networks)`);
    }
    if (audit.bufferbloat) {
      const bb = audit.bufferbloat;
      lines.push(`Bufferbloat: Grade ${bb.grade} (Idle ${bb.idle.medianMs} ms · DL +${bb.download.deltaMs} ms @ ${bb.download.mbps} Mbps · UL +${bb.upload.deltaMs} ms @ ${bb.upload.mbps} Mbps)`);
    }
    if (audit.hops && audit.hops.length) {
      lines.push(isEs ? 'Trazado (primeros saltos):' : 'Traceroute (first hops):');
      for (const h of audit.hops) {
        lines.push(`  Hop #${h.hop}: ${h.ip} -> ${h.avgMs >= 0 ? h.avgMs + ' ms' : 'Timeout (*)'}`);
      }
    }
    lines.push('');
  }

  const incidents = (snapshot && snapshot.incidents) || [];
  if (incidents.length) {
    lines.push(isEs ? `--- 3. Últimos picos registrados (${Math.min(incidents.length, 10)}) ---` : `--- 3. Recent Recorded Spikes (${Math.min(incidents.length, 10)}) ---`);
    for (const inc of incidents.slice(0, 10)) {
      const dt = new Date(inc.ts).toLocaleTimeString(isEs ? 'es-ES' : 'en-US');
      lines.push(`  [${dt}] Ping=${inc.pingMs >= 0 ? inc.pingMs + 'ms' : 'Timeout'} · Router=${inc.gatewayPingMs}ms · RX=${Math.round(inc.rxKbps)}KB/s · Cause=${inc.causeCode}${inc.suspectName ? ' · App=' + inc.suspectName : ''}`);
    }
  }

  return lines.join('\n');
}

module.exports = {
  DNS_PROVIDERS,
  benchmarkDnsServers,
  applyDnsServers,
  getCurrentDnsConfig,
  setProcessQosCap,
  clearProcessQosCap,
  clearAllPingDoctorQos,
  buildIspReport,
  normalizeExeMatch,
  qosPolicyName
};
