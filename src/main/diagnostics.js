'use strict';

const { execFile } = require('child_process');
const fs = require('fs');
const http = require('http');
const https = require('https');
const dns = require('dns');

function runExec(cmd, args, timeoutMs = 6000) {
  return new Promise((resolve) => {
    execFile(cmd, args, { windowsHide: true, timeout: timeoutMs }, (err, stdout, stderr) => {
      resolve({
        ok: !err,
        stdout: (stdout || '').trim(),
        stderr: (stderr || '').trim()
      });
    });
  });
}

function runPowerShellJson(script, timeoutMs = 7000) {
  return runExec('powershell.exe', [
    '-NoProfile',
    '-NonInteractive',
    '-ExecutionPolicy', 'Bypass',
    '-Command', script
  ], timeoutMs).then((res) => {
    if (!res.stdout) return null;
    try {
      return JSON.parse(res.stdout);
    } catch {
      return null;
    }
  });
}

async function measureDnsLatencyMs(hostname = 'cloudflare.com') {
  const start = process.hrtime.bigint();
  return new Promise((resolve) => {
    dns.lookup(hostname, (err) => {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      resolve(err ? -1 : Math.round(ms * 10) / 10);
    });
  });
}

function parseTracertHops(rawOutput) {
  const hops = [];
  const lines = String(rawOutput || '').split(/\r?\n/);
  for (const line of lines) {
    const hopMatch = line.match(/^\s*(\d+)\s+(.+)$/);
    if (!hopMatch) continue;
    const hopNum = Number(hopMatch[1]);
    const rest = hopMatch[2].trim();
    const ipMatch = rest.match(/((?:\d{1,3}\.){3}\d{1,3}|[0-9a-fA-F:]{3,})$/);
    if (!ipMatch) continue;

    const msMatches = rest.slice(0, rest.length - ipMatch[1].length).match(/<\s*1\s*ms|\d+\s*ms/gi) || [];
    const times = msMatches.map(tok => (/</.test(tok) ? 0.5 : parseInt(tok, 10))).filter(n => !Number.isNaN(n));
    const avgMs = times.length ? Math.round((times.reduce((a, b) => a + b, 0) / times.length) * 10) / 10 : -1;
    hops.push({
      hop: hopNum,
      ip: ipMatch[1],
      avgMs
    });
  }
  return hops;
}

function parseWifiInfo(ifaceOut, netsOut) {
  const txt = String(ifaceOut || '');
  if (!txt || /there is no wireless interface|no hay ninguna interfaz inal|disconnected|desconectado/i.test(txt)) {
    return { connected: false, ssid: '', band: '', signalPct: 0, channel: 0, radioType: '', rxRateMbps: 0, txRateMbps: 0, overlappingNetworks: 0 };
  }

  const getField = (patterns) => {
    for (const p of patterns) {
      const m = txt.match(p);
      if (m) return m[1].trim();
    }
    return '';
  };

  const ssid = getField([/^\s*SSID\s*:\s*(.+)$/im]);
  const radioType = getField([/^\s*(?:Radio type|Tipo de radio)\s*:\s*(.+)$/im]);
  const band = getField([/^\s*(?:Band|Banda)\s*:\s*(.+)$/im]) ||
    (/802\.11a|ac|ax/i.test(radioType) ? '5 GHz' : (/802\.11n|g|b/i.test(radioType) ? '2.4 GHz' : ''));
  const signalStr = getField([/^\s*(?:Signal|Se[ñn]al)\s*:\s*(\d+)\s*%/im]);
  const chanStr = getField([/^\s*(?:Channel|Canal)\s*:\s*(\d+)/im]);
  const rxStr = getField([/^\s*(?:Receive rate|Velocidad de recepci[oó]n).*?:\s*([\d.]+)/im]);
  const txStr = getField([/^\s*(?:Transmit rate|Velocidad de transmisi[oó]n).*?:\s*([\d.]+)/im]);

  const channel = chanStr ? Number(chanStr) : 0;
  const signalPct = signalStr ? Number(signalStr) : 0;

  let overlappingNetworks = 0;
  if (channel > 0 && netsOut) {
    const chanMatches = String(netsOut).match(/^\s*(?:Channel|Canal)\s*:\s*(\d+)/gim) || [];
    for (const cm of chanMatches) {
      const numM = cm.match(/(\d+)/);
      if (numM && Number(numM[1]) === channel) {
        overlappingNetworks++;
      }
    }
    overlappingNetworks = Math.max(0, overlappingNetworks - 1);
  }

  return {
    connected: Boolean(ssid || channel),
    ssid,
    band,
    signalPct,
    channel,
    radioType,
    rxRateMbps: rxStr ? Number(rxStr) : 0,
    txRateMbps: txStr ? Number(txStr) : 0,
    overlappingNetworks
  };
}

function inspectHostsFile() {
  const hostsPath = 'C:\\Windows\\System32\\drivers\\etc\\hosts';
  try {
    const stat = fs.statSync(hostsPath);
    const content = fs.readFileSync(hostsPath, 'utf8');
    const customEntries = content
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('#'));
    return {
      path: hostsPath,
      sizeBytes: stat.size,
      customEntryCount: customEntries.length,
      sampleEntries: customEntries.slice(0, 12)
    };
  } catch (err) {
    return { path: hostsPath, error: err.message, customEntryCount: 0, sampleEntries: [] };
  }
}

async function collectDeepAudit(snapshot = null) {
  const target = (snapshot && snapshot.target) || '1.1.1.1';

  const psScript = `
    $ErrorActionPreference = 'SilentlyContinue'
    $adapters = @(Get-NetAdapter | Where-Object { $_.Status -eq 'Up' -and $_.InterfaceDescription -notmatch 'Loopback|Virtual|VPN|Hyper-V|Bluetooth' } | Select-Object Name, InterfaceDescription, LinkSpeed, FullDuplex, DriverVersion, DriverDate)
    $stats = @(Get-NetAdapterStatistics | Select-Object Name, ReceivedBytes, SentBytes, ReceivedPacketErrors, OutboundPacketErrors, ReceivedDiscardedPackets, OutboundDiscardedPackets)
    $dns = @(Get-DnsClientServerAddress -AddressFamily IPv4 | Where-Object { $_.ServerAddresses.Count -gt 0 } | Select-Object InterfaceAlias, ServerAddresses)
    $adv = @()
    foreach ($a in $adapters) {
      $adv += @(Get-NetAdapterAdvancedProperty -Name $a.Name | Where-Object { $_.DisplayName -match 'Energy|Green|Power|Speed|Duplex|Interrupt|Flow|Checksum|Large Send' } | Select-Object Name, DisplayName, DisplayValue)
    }
    $svcs = @(Get-Service -Name BITS, DoSvc, wuauserv | Select-Object Name, Status, StartType)
    $power = (powercfg /getactivescheme)
    [PSCustomObject]@{
      adapters = $adapters
      stats = $stats
      dns = $dns
      advanced = $adv
      services = $svcs
      powerScheme = $power
    } | ConvertTo-Json -Depth 4
  `;

  const [psAudit, tcpGlobal, tracertRes, dnsLatencyMs, wlanIface, wlanNets] = await Promise.all([
    runPowerShellJson(psScript, 8000),
    runExec('netsh', ['interface', 'tcp', 'show', 'global'], 4000),
    runExec('tracert', ['-d', '-h', '4', '-w', '350', target], 6500),
    measureDnsLatencyMs('cloudflare.com'),
    runExec('netsh', ['wlan', 'show', 'interfaces'], 3000),
    runExec('netsh', ['wlan', 'show', 'networks', 'mode=bssid'], 3000)
  ]);

  const hosts = inspectHostsFile();
  const hops = parseTracertHops(tracertRes.stdout);
  const wifi = parseWifiInfo(wlanIface.stdout, wlanNets.stdout);

  const audit = {
    collectedAt: new Date().toISOString(),
    target,
    dnsLatencyMs,
    adapters: (psAudit && psAudit.adapters) || [],
    adapterStats: (psAudit && psAudit.stats) || [],
    dnsServers: (psAudit && psAudit.dns) || [],
    adapterAdvanced: (psAudit && psAudit.advanced) || [],
    windowsServices: (psAudit && psAudit.services) || [],
    powerScheme: (psAudit && psAudit.powerScheme) || '',
    tcpGlobalRaw: tcpGlobal.stdout,
    hops,
    wifi,
    hosts,
    liveSnapshotSummary: snapshot ? {
      pingMs: snapshot.pingMs,
      baselinePingMs: snapshot.baselinePingMs,
      maxPingMs: snapshot.maxPingMs,
      p95PingMs: snapshot.p95PingMs,
      jitterMs: snapshot.jitterMs,
      packetLossPct: snapshot.packetLossPct,
      gatewayIp: snapshot.gatewayIp,
      gatewayPingMs: snapshot.gatewayPingMs,
      nicName: snapshot.nicName,
      nicType: snapshot.nicType,
      linkSpeedMbps: snapshot.linkSpeedMbps,
      rxKbps: snapshot.rxKbps,
      txKbps: snapshot.txKbps,
      activeApp: snapshot.activeApp,
      status: snapshot.status,
      causeCode: snapshot.causeCode,
      topProcesses: (snapshot.processes || []).slice(0, 12).map(p => ({
        name: p.name,
        pid: p.pid,
        role: p.role,
        tcpOutbound: p.tcpOutbound,
        udpTotal: p.udpTotal,
        otherKbps: p.otherKbps,
        ioKbps: p.ioKbps,
        remote: p.remote,
        suspended: p.suspended,
        priority: p.priority
      }))
    } : null
  };

  audit.findings = evaluateFindings(audit, snapshot);
  return audit;
}

function evaluateFindings(audit, snapshot) {
  const findings = [];

  // 1. Check 100 Mbps Ethernet cap
  const physAdapters = Array.isArray(audit.adapters) ? audit.adapters : [];
  for (const a of physAdapters) {
    const speedStr = String(a.LinkSpeed || '');
    if (speedStr.includes('100 Mbps') || speedStr.includes('10 Mbps')) {
      findings.push({
        id: 'link_100mbps',
        severity: 'warn',
        titleEs: `Adaptador "${a.Name}" negociado a ${speedStr}`,
        titleEn: `Adapter "${a.Name}" negotiated at ${speedStr}`,
        detailEs: 'Si tu router es Gigabit, esto suele indicar un cable Cat5 viejo/dañado, un puerto limitado a Fast Ethernet o Speed & Duplex forzado.',
        detailEn: 'If your router supports Gigabit, this usually indicates a Cat5/damaged cable, Fast Ethernet switch port, or forced Speed & Duplex.',
        fixId: null
      });
    }
  }

  // 2. Check Energy Efficient Ethernet / Green Ethernet
  const adv = Array.isArray(audit.adapterAdvanced) ? audit.adapterAdvanced : [];
  const eee = adv.find(p => /energy|green|power saving/i.test(String(p.DisplayName)) && /enabled|on|activado/i.test(String(p.DisplayValue)));
  if (eee) {
    findings.push({
      id: 'eee_enabled',
      severity: 'info',
      titleEs: `${eee.DisplayName} activado (${eee.DisplayValue})`,
      titleEn: `${eee.DisplayName} enabled (${eee.DisplayValue})`,
      detailEs: 'El ahorro de energía en la tarjeta de red puede añadir 1–4 ms extra o micro-pausas al despertar el enlace.',
      detailEn: 'NIC power saving can add 1–4 ms extra latency or micro-stutters when waking the link.',
      fixId: null
    });
  }

  // 3. NIC Packet errors or discards
  const stats = Array.isArray(audit.adapterStats) ? audit.adapterStats : [];
  const errStat = stats.find(s => (Number(s.ReceivedPacketErrors) + Number(s.OutboundPacketErrors) + Number(s.ReceivedDiscardedPackets)) > 10);
  if (errStat) {
    findings.push({
      id: 'nic_errors',
      severity: 'warn',
      titleEs: `Errores/descartes en ${errStat.Name} (RX err: ${errStat.ReceivedPacketErrors}, TX err: ${errStat.OutboundPacketErrors})`,
      titleEn: `Packet errors/discards on ${errStat.Name} (RX err: ${errStat.ReceivedPacketErrors}, TX err: ${errStat.OutboundPacketErrors})`,
      detailEs: 'Indica ruido físico en el cableado, interferencia Wi-Fi o driver de red inestable.',
      detailEn: 'Indicates physical cable noise, Wi-Fi interference, or unstable NIC driver.',
      fixId: null
    });
  }

  // 4. Slow DNS lookup
  if (audit.dnsLatencyMs > 45) {
    findings.push({
      id: 'slow_dns',
      severity: 'warn',
      titleEs: `Resolución DNS lenta (${audit.dnsLatencyMs} ms)`,
      titleEn: `Slow DNS lookup (${audit.dnsLatencyMs} ms)`,
      detailEs: 'Limpiar la caché DNS o usar 1.1.1.1 / 8.8.8.8 mejora el tiempo inicial de conexión.',
      detailEn: 'Flushing DNS cache or switching to 1.1.1.1 / 8.8.8.8 speeds up initial connections.',
      fixId: 'flush_dns'
    });
  }

  // 5. Running Windows Update / BITS / DoSvc
  const svcs = Array.isArray(audit.windowsServices) ? audit.windowsServices : [];
  const runningUpd = svcs.filter(s => (s.Name === 'DoSvc' || s.Name === 'BITS') && (s.Status === 4 || s.Status === 'Running'));
  if (runningUpd.length > 0) {
    findings.push({
      id: 'win_bg_transfer',
      severity: 'info',
      titleEs: `Servicios de transferencia en 2º plano activos: ${runningUpd.map(s => s.Name).join(', ')}`,
      titleEn: `Background transfer services running: ${runningUpd.map(s => s.Name).join(', ')}`,
      detailEs: 'Delivery Optimization (DoSvc) o BITS pueden descargar actualizaciones de Windows silenciosamente durante partidas.',
      detailEn: 'Delivery Optimization (DoSvc) or BITS can silently download Windows updates during gaming.',
      fixId: 'pause_hogs_and_priority'
    });
  }

  // 6. Active hogs or spikes in current snapshot
  if (snapshot) {
    const hogs = (snapshot.processes || []).filter(p => (p.role === 'hog' || p.otherKbps >= 250) && !p.suspended && !p.isSystemCritical);
    if (hogs.length > 0) {
      findings.push({
        id: 'active_hogs',
        severity: snapshot.status === 'spike' ? 'warn' : 'info',
        titleEs: `Apps en 2º plano activas: ${hogs.slice(0, 3).map(h => h.name).join(', ')}`,
        titleEn: `Active background apps: ${hogs.slice(0, 3).map(h => h.name).join(', ')}`,
        detailEs: 'Activar Modo Prioridad las pausará temporalmente para blindar tu ping.',
        detailEn: 'Enabling Priority Mode pauses them temporarily to protect latency.',
        fixId: 'pause_hogs_and_priority'
      });
    }
  }

  // 7. Router vs ISP hop analysis
  if (audit.hops && audit.hops.length >= 2) {
    const gwHop = audit.hops[0];
    const ispHop = audit.hops[1];
    if (gwHop.avgMs >= 15) {
      findings.push({
        id: 'router_hop_high',
        severity: 'warn',
        titleEs: `Primer salto hacia el router alto (${gwHop.avgMs} ms en ${gwHop.ip})`,
        titleEn: `First hop to router is high (${gwHop.avgMs} ms at ${gwHop.ip})`,
        detailEs: 'El retardo ocurre antes de salir a Internet (Wi-Fi saturado, interferencia o router sobrecargado).',
        detailEn: 'Latency originates before reaching your ISP (congested Wi-Fi or overloaded router).',
        fixId: null
      });
    } else if (ispHop && ispHop.avgMs > gwHop.avgMs + 35) {
      findings.push({
        id: 'isp_hop_jump',
        severity: 'info',
        titleEs: `Salto de latencia en el nodo del operador (${gwHop.avgMs} ms -> ${ispHop.avgMs} ms en salto 2)`,
        titleEn: `Latency jump at ISP hop 2 (${gwHop.avgMs} ms -> ${ispHop.avgMs} ms)`,
        detailEs: 'Tu red local responde bien; el retardo aparece ya en la red del proveedor.',
        detailEn: 'Your local link is clean; delay starts inside your ISP network.',
        fixId: null
      });
    }
  }

  // 8. Wi-Fi band, weak signal & congested channel checks
  if (audit.wifi && audit.wifi.connected) {
    if (/2\.4/i.test(audit.wifi.band)) {
      findings.push({
        id: 'wifi_24ghz',
        severity: 'warn',
        titleEs: `Wi-Fi conectado en banda 2.4 GHz (Canal ${audit.wifi.channel})`,
        titleEn: `Wi-Fi connected on 2.4 GHz band (Channel ${audit.wifi.channel})`,
        detailEs: 'La banda de 2.4 GHz sufre mucha más interferencia y jitter que 5 GHz o cable Ethernet. Cámbiala a 5 GHz si tu router tiene dos redes.',
        detailEn: '2.4 GHz suffers far more interference and jitter than 5 GHz or Ethernet. Switch to 5 GHz if available.',
        fixId: null
      });
    }
    if (audit.wifi.signalPct > 0 && audit.wifi.signalPct < 65) {
      findings.push({
        id: 'wifi_weak_signal',
        severity: 'warn',
        titleEs: `Señal Wi-Fi débil (${audit.wifi.signalPct}%)`,
        titleEn: `Weak Wi-Fi signal (${audit.wifi.signalPct}%)`,
        detailEs: 'Por debajo del 65% son frecuentes las retransmisiones de paquetes que causan picos aleatorios.',
        detailEn: 'Below 65%, packet retries cause frequent random latency spikes.',
        fixId: null
      });
    }
    if (audit.wifi.overlappingNetworks >= 3) {
      findings.push({
        id: 'wifi_channel_crowded',
        severity: 'info',
        titleEs: `Canal Wi-Fi ${audit.wifi.channel} saturado (${audit.wifi.overlappingNetworks} redes vecinas)`,
        titleEn: `Wi-Fi channel ${audit.wifi.channel} is crowded (${audit.wifi.overlappingNetworks} overlapping networks)`,
        detailEs: 'Cambiar el canal en tu router o pasar a 5 GHz reduce colisiones en el aire.',
        detailEn: 'Switching router Wi-Fi channel or moving to 5 GHz reduces wireless collisions.',
        fixId: null
      });
    }
  }

  if (findings.length === 0) {
    findings.push({
      id: 'all_clean',
      severity: 'ok',
      titleEs: 'Sistema, adaptador y ruta sin cuellos de botella evidentes',
      titleEn: 'System, adapter, and route look clean',
      detailEs: 'Latencia estable, DNS ágil y sin errores físicos ni servicios saturando el enlace.',
      detailEn: 'Stable latency, fast DNS, zero NIC errors, and no background saturation detected.',
      fixId: null
    });
  }

  return findings;
}

function httpRequestJson(urlString, method, headers, bodyObj, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlString);
    const transport = parsed.protocol === 'https:' ? https : http;
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;

    const req = transport.request({
      hostname: parsed.hostname,
      port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...headers
      },
      timeout: timeoutMs
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (res.statusCode >= 400) {
            reject(new Error((json.error && json.error.message) || `HTTP ${res.statusCode}: ${data.slice(0, 200)}`));
          } else {
            resolve(json);
          }
        } catch (err) {
          if (res.statusCode >= 400) {
            reject(new Error(`HTTP ${res.statusCode}: ${data.slice(0, 200)}`));
          } else {
            reject(new Error(`Invalid JSON response: ${err.message}`));
          }
        }
      });
    });

    req.on('timeout', () => {
      req.destroy(new Error('Request timed out'));
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function detectLocalAi(ollamaUrl = 'http://127.0.0.1:11434') {
  try {
    const cleanBase = String(ollamaUrl || 'http://127.0.0.1:11434').replace(/\/+$/, '');
    const tags = await httpRequestJson(`${cleanBase}/api/tags`, 'GET', {}, null, 1800);
    const models = (tags && Array.isArray(tags.models)) ? tags.models.map(m => m.name) : [];
    return { available: true, provider: 'ollama', models };
  } catch {
    return { available: false, provider: 'ollama', models: [] };
  }
}

async function runAiDiagnosis({ provider = 'gemini', apiKey = '', model = '', localUrl = 'http://127.0.0.1:11434', question = '', messages = [], audit = null, snapshot = null, lang = 'es' }) {
  const realAudit = audit || await collectDeepAudit(snapshot);
  const systemPrompt = lang === 'es'
    ? 'Eres el módulo de diagnóstico experto de PingDoctor. Analiza exclusivamente los datos reales del sistema, adaptador Ethernet/Wi-Fi, estadísticas NIC, saltos del router, DNS, archivo hosts, servicios de Windows y procesos activos adjuntos. Da una explicación clara, directa y técnica sin relleno, indicando la causa más probable y pasos concretos. Si procede aplicar una acción integrada de PingDoctor, incluye al final las etiquetas exactas entre corchetes que apliquen: [FIX:PRIORITY_ON], [FIX:FLUSH_DNS], [FIX:PAUSE_HOGS].'
    : 'You are the expert network diagnostic engine inside PingDoctor. Analyze only the attached real Windows system, Ethernet/Wi-Fi adapter, NIC counters, router hops, DNS, hosts file, Windows services, and live process telemetry. Give a concise, technical diagnosis and actionable fix steps without fluff. If a built-in PingDoctor action helps, include any applicable tags at the end: [FIX:PRIORITY_ON], [FIX:FLUSH_DNS], [FIX:PAUSE_HOGS].';

  const defaultQ = lang === 'es'
    ? 'Diagnostica mi conexión actual y dime cómo optimizar mi latencia.'
    : 'Diagnose my current connection and tell me how to optimize latency.';

  const history = Array.isArray(messages) ? messages.filter(m => m && m.content) : [];
  const nextQuestion = String(question || '').trim() || (history.length === 0 ? defaultQ : '');
  const fullTurns = nextQuestion ? [...history, { role: 'user', content: nextQuestion }] : history;

  const auditContextJson = JSON.stringify({ audit: realAudit }, null, 2);

  let answer = '';

  if (provider === 'gemini') {
    const cleanKey = String(apiKey || '').trim();
    if (!cleanKey) {
      throw new Error(lang === 'es' ? 'Falta la API Key de Google Gemini.' : 'Missing Google Gemini API key.');
    }
    const targetModel = String(model || 'gemini-2.5-flash').trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(cleanKey)}`;

    const contents = fullTurns.map((m, idx) => {
      const text = idx === 0
        ? `Question: ${m.content}\n\nReal System & Network Audit:\n${auditContextJson}`
        : m.content;
      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text }]
      };
    });

    const res = await httpRequestJson(url, 'POST', {}, {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.25 }
    }, 25000);

    const parts = res && res.candidates && res.candidates[0] && res.candidates[0].content && res.candidates[0].content.parts;
    answer = Array.isArray(parts) ? parts.map(p => p.text || '').join('\n').trim() : '';
  } else {
    const cleanBase = String(localUrl || 'http://127.0.0.1:11434').replace(/\/+$/, '');
    const targetModel = String(model || 'llama3.1').trim();
    const ollamaMessages = [
      { role: 'system', content: systemPrompt },
      ...fullTurns.map((m, idx) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: idx === 0 ? `Question: ${m.content}\n\nReal System & Network Audit:\n${auditContextJson}` : m.content
      }))
    ];

    const res = await httpRequestJson(`${cleanBase}/api/chat`, 'POST', {}, {
      model: targetModel,
      stream: false,
      messages: ollamaMessages
    }, 45000);
    answer = (res && res.message && res.message.content) ? String(res.message.content).trim() : '';
  }

  const suggestedFixes = [];
  if (answer.includes('[FIX:PRIORITY_ON]')) suggestedFixes.push('pause_hogs_and_priority');
  if (answer.includes('[FIX:FLUSH_DNS]')) suggestedFixes.push('flush_dns');
  if (answer.includes('[FIX:PAUSE_HOGS]')) suggestedFixes.push('pause_hogs_and_priority');

  const cleanAnswer = answer.replace(/\[FIX:[A-Z_]+\]/g, '').trim();
  const updatedMessages = [...fullTurns, { role: 'assistant', content: cleanAnswer }];

  return {
    ok: true,
    answer: cleanAnswer,
    messages: updatedMessages,
    suggestedFixes: Array.from(new Set(suggestedFixes)),
    audit: realAudit
  };
}

async function diagnoseTargetContext({ incident = null, processInfo = null, snapshot = null, lang = 'es' }) {
  const audit = await collectDeepAudit(snapshot);
  const findings = [...(audit.findings || [])];
  const fixes = [];

  if (incident) {
    const linkCapKbps = incident.linkSpeedMbps > 0 ? (incident.linkSpeedMbps * 1000) / 8 : 12500;
    const utilPct = Math.round(((incident.rxKbps + incident.txKbps) / linkCapKbps) * 100);

    if (utilPct >= 45 && incident.gatewayPingMs >= 15) {
      findings.unshift({
        id: 'incident_bufferbloat',
        severity: 'warn',
        titleEs: `Saturación de enlace (${utilPct}% de ${incident.linkSpeedMbps || 100} Mbps) causando bufferbloat en router (${incident.gatewayPingMs} ms)`,
        titleEn: `Link saturation (${utilPct}% of ${incident.linkSpeedMbps || 100} Mbps) caused router bufferbloat (${incident.gatewayPingMs} ms)`,
        detailEs: `Descargabas a ${Math.round(incident.rxKbps)} KB/s cuando ocurrió el pico (${incident.pingMs} ms). Limitar o pausar descargas evita este pico al instante.`,
        detailEn: `Download was at ${Math.round(incident.rxKbps)} KB/s during the ${incident.pingMs} ms spike. Pausing background downloads fixes this immediately.`,
        fixId: 'pause_hogs_and_priority'
      });
    } else if (incident.suspectName) {
      findings.unshift({
        id: 'incident_suspect',
        severity: 'warn',
        titleEs: `Sospechoso principal del pico: ${incident.suspectName}`,
        titleEn: `Primary spike suspect: ${incident.suspectName}`,
        detailEs: `El pico (${incident.pingMs >= 0 ? incident.pingMs + ' ms' : 'Timeout'}) coincidió con actividad de ${incident.suspectName}.`,
        detailEn: `Spike (${incident.pingMs >= 0 ? incident.pingMs + ' ms' : 'Timeout'}) matched activity from ${incident.suspectName}.`,
        fixId: incident.suspectPid ? `suspend_pid:${incident.suspectPid}:${incident.suspectName}` : 'pause_hogs_and_priority'
      });
    } else if (incident.pingMs < 0) {
      findings.unshift({
        id: 'incident_drop',
        severity: 'warn',
        titleEs: 'Pérdida de paquete hacia el servidor sin saturación local',
        titleEn: 'Packet drop toward target without local saturation',
        detailEs: `El router respondió en ${incident.gatewayPingMs} ms. Si se repite, limpia DNS o revisa el trazado ISP en los saltos inferiores.`,
        detailEn: `Router responded in ${incident.gatewayPingMs} ms. If repeated, flush DNS or check ISP hops below.`,
        fixId: 'flush_dns'
      });
    }
  }

  if (processInfo) {
    const isProtected = processInfo.role === 'protected';
    const actPct = snapshot && snapshot.linkSpeedMbps > 0
      ? Math.round((processInfo.otherKbps / ((snapshot.linkSpeedMbps * 1000) / 8)) * 100)
      : 0;
    findings.unshift({
      id: 'process_summary',
      severity: processInfo.role === 'hog' || actPct >= 20 ? 'warn' : 'ok',
      titleEs: `Diagnóstico de ${processInfo.name} (#${processInfo.pid})`,
      titleEn: `Diagnosis for ${processInfo.name} (#${processInfo.pid})`,
      detailEs: `${processInfo.tcpOutbound} sockets TCP · ${processInfo.udpTotal} UDP · ${processInfo.otherKbps} KB/s red · Destino: ${processInfo.remote || '—'}.${isProtected ? ' Protegida contra pausas.' : ''}`,
      detailEn: `${processInfo.tcpOutbound} TCP sockets · ${processInfo.udpTotal} UDP · ${processInfo.otherKbps} KB/s net · Remote: ${processInfo.remote || '—'}.${isProtected ? ' Protected from pauses.' : ''}`,
      fixId: isProtected ? 'pause_hogs_and_priority' : (processInfo.suspended ? null : `suspend_pid:${processInfo.pid}:${processInfo.name}`)
    });
  }

  for (const f of findings) {
    if (f.fixId && !fixes.includes(f.fixId)) fixes.push(f.fixId);
  }

  return {
    ok: true,
    contextType: incident ? 'incident' : (processInfo ? 'process' : 'system'),
    incident,
    processInfo,
    audit: { ...audit, findings },
    fixes
  };
}

module.exports = {
  collectDeepAudit,
  evaluateFindings,
  detectLocalAi,
  runAiDiagnosis,
  diagnoseTargetContext,
  parseTracertHops,
  parseWifiInfo,
  inspectHostsFile
};
