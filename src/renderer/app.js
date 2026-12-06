'use strict';

const I18N = {
  es: {
    tabMonitor: 'Monitor',
    tabIncidents: 'Picos',
    tabRules: 'Reglas',
    priorityMode: 'Modo Prioridad',
    priorityOn: 'Prioridad: ACTIVA',
    lblInternetPing: 'PING INTERNET',
    lblRouterPing: 'ROUTER / WI-FI',
    lblJitter: 'JITTER / PÉRDIDA',
    lblBandwidth: 'TRÁFICO RED',
    lblChartTitle: 'Latencia en vivo (60s)',
    chartHoverDefault: 'Pasa el ratón por la gráfica para inspeccionar',
    legNet: 'Internet',
    legGw: 'Router',
    legBase: 'Base',
    lblProcTitle: 'Procesos con red activa',
    procFilter: 'Filtrar...',
    lblHideSystem: 'Ocultar sistema',
    thProc: 'Proceso',
    thRole: 'Rol',
    thSockets: 'Sockets',
    thActivity: 'Actividad',
    thRemote: 'Destino',
    lblInspectorTitle: 'Inspector de proceso',
    lblInspectorEmpty: 'Selecciona un proceso de la tabla para ver su ruta, sockets y controles.',
    lblIncTitle: 'Registro de picos y cortes',
    lblIncSub: 'Captura automática cada vez que la latencia se dispara o hay pérdida',
    exportCsv: 'Exportar CSV',
    thIncTime: 'Hora',
    thIncPing: 'Ping',
    thIncGw: 'Router',
    thIncTraffic: 'Tráfico',
    thIncCause: 'Diagnóstico',
    thIncSuspect: 'Sospechoso',
    lblProtectedTitle: 'Apps protegidas (Prioridad Alta)',
    lblProtectedSub: 'Nunca se pausan y reciben prioridad cuando el Modo Prioridad está activo',
    lblAutoPriority: 'Auto-Prioridad al detectarlas',
    lblBlacklistTitle: 'Apps pausables en Modo Prioridad',
    lblBlacklistSub: 'Se pausan al activar Modo Prioridad y se reanudan automáticamente al salir',
    addBtn: 'Añadir',
    removeBtn: 'Quitar',
    roles: {
      protected: 'Protegida',
      hog: '2º plano',
      browser: 'Navegador',
      system: 'Sistema',
      app: 'App'
    },
    tags: {
      healthy: 'ESTABLE',
      elevated: 'INESTABLE',
      spike: 'PICO',
      offline: 'SIN RED'
    },
    pause: 'Pausar',
    resume: 'Reanudar',
    lowerPrio: 'Bajar prioridad',
    protect: 'Proteger',
    unprotect: 'Quitar protección',
    openFolder: 'Abrir carpeta',
    pausedBadge: 'Pausada',
    pauseCulprit: 'Pausar culpable',
    noIncidents: 'Sin picos de latencia registrados todavía.',
    noProcs: 'No hay procesos que coincidan con el filtro.',
    inspPath: 'Ejecutable',
    inspPrio: 'Prioridad',
    inspSockets: 'Conexiones',
    inspRemote: 'Destino principal',
    inspIo: 'E/S Red · Disco',
    diag: {
      stable: (s) => `Conexión estable · ${s.pingMs >= 0 ? s.pingMs + ' ms' : '--'} hacia ${s.target} · Router a ${s.gatewayPingMs >= 0 ? s.gatewayPingMs + ' ms' : '--'}`,
      single_timeout: (s) => `1 paquete perdido hacia ${s.target} (router estable a ${s.gatewayPingMs >= 0 ? s.gatewayPingMs + ' ms' : '--'})`,
      router_congestion: (s) => `Congestión local en Router / Wi-Fi (${s.causeDetail}) — no es un programa del PC`,
      process_hog: (s) => `${s.pingMs >= 0 ? 'Pico de ' + s.pingMs + ' ms' : 'Corte'} — ${s.causeDetail} está saturando la red`,
      bandwidth_saturation: (s) => `Saturación de ancho de banda (${s.causeDetail}) afectando tu latencia`,
      isp_loss: (s) => `Pérdida reciente (${s.packetLossPct}%) sin saturación local — posible problema del operador`,
      upstream_jitter: (s) => `Variación de latencia (jitter ${s.jitterMs} ms) en la ruta hacia ${s.target}`,
      local_disconnect: () => `Corte local: el PC no alcanza ni al router`,
      isp_timeout: (s) => `Sin respuesta desde ${s.target} (el router responde, fallo externo)`
    },
    toastPriorityOn: 'Modo Prioridad activado',
    toastPriorityOff: 'Modo Prioridad desactivado: procesos restaurados',
    toastDnsOk: 'Caché DNS limpiada',
    toastDnsErr: 'No se pudo limpiar la caché DNS',
    toastExportOk: 'Historial exportado a CSV'
  },
  en: {
    tabMonitor: 'Monitor',
    tabIncidents: 'Spikes',
    tabRules: 'Rules',
    priorityMode: 'Priority Mode',
    priorityOn: 'Priority: ON',
    lblInternetPing: 'INTERNET PING',
    lblRouterPing: 'ROUTER / WI-FI',
    lblJitter: 'JITTER / LOSS',
    lblBandwidth: 'NET TRAFFIC',
    lblChartTitle: 'Live Latency (60s)',
    chartHoverDefault: 'Hover chart to inspect exact sample',
    legNet: 'Internet',
    legGw: 'Router',
    legBase: 'Baseline',
    lblProcTitle: 'Active Network Processes',
    procFilter: 'Filter...',
    lblHideSystem: 'Hide system',
    thProc: 'Process',
    thRole: 'Role',
    thSockets: 'Sockets',
    thActivity: 'Activity',
    thRemote: 'Remote',
    lblInspectorTitle: 'Process Inspector',
    lblInspectorEmpty: 'Select a process row to inspect its path, sockets, and controls.',
    lblIncTitle: 'Latency Spike & Drop Log',
    lblIncSub: 'Recorded automatically whenever latency spikes or packets drop',
    exportCsv: 'Export CSV',
    thIncTime: 'Time',
    thIncPing: 'Ping',
    thIncGw: 'Router',
    thIncTraffic: 'Traffic',
    thIncCause: 'Diagnosis',
    thIncSuspect: 'Suspect',
    lblProtectedTitle: 'Protected Apps (High Priority)',
    lblProtectedSub: 'Never paused and boosted while Priority Mode is active',
    lblAutoPriority: 'Auto-Priority when detected',
    lblBlacklistTitle: 'Auto-Pause Apps in Priority Mode',
    lblBlacklistSub: 'Paused when Priority Mode turns on and resumed on exit',
    addBtn: 'Add',
    removeBtn: 'Remove',
    roles: {
      protected: 'Protected',
      hog: 'Background',
      browser: 'Browser',
      system: 'System',
      app: 'App'
    },
    tags: {
      healthy: 'STABLE',
      elevated: 'ELEVATED',
      spike: 'SPIKE',
      offline: 'OFFLINE'
    },
    pause: 'Pause',
    resume: 'Resume',
    lowerPrio: 'Lower priority',
    protect: 'Protect',
    unprotect: 'Unprotect',
    openFolder: 'Open folder',
    pausedBadge: 'Paused',
    pauseCulprit: 'Pause culprit',
    noIncidents: 'No latency spikes recorded yet.',
    noProcs: 'No processes match the current filter.',
    inspPath: 'Executable',
    inspPrio: 'Priority',
    inspSockets: 'Connections',
    inspRemote: 'Primary Remote',
    inspIo: 'Net · Disk I/O',
    diag: {
      stable: (s) => `Connection stable · ${s.pingMs >= 0 ? s.pingMs + ' ms' : '--'} to ${s.target} · Router at ${s.gatewayPingMs >= 0 ? s.gatewayPingMs + ' ms' : '--'}`,
      single_timeout: (s) => `1 packet dropped to ${s.target} (router stable at ${s.gatewayPingMs >= 0 ? s.gatewayPingMs + ' ms' : '--'})`,
      router_congestion: (s) => `Local Wi-Fi / Router congestion (${s.causeDetail}) — not caused by a PC app`,
      process_hog: (s) => `${s.pingMs >= 0 ? 'Lag spike (' + s.pingMs + ' ms)' : 'Drop'} — ${s.causeDetail} is saturating the network`,
      bandwidth_saturation: (s) => `Bandwidth saturation (${s.causeDetail}) is raising latency`,
      isp_loss: (s) => `Recent packet loss (${s.packetLossPct}%) with low local traffic — likely ISP issue`,
      upstream_jitter: (s) => `Latency jitter (${s.jitterMs} ms) on route to ${s.target}`,
      local_disconnect: () => `Local disconnect: PC cannot reach the router`,
      isp_timeout: (s) => `Timeout reaching ${s.target} (router is reachable, upstream issue)`
    },
    toastPriorityOn: 'Priority Mode enabled',
    toastPriorityOff: 'Priority Mode disabled: processes restored',
    toastDnsOk: 'DNS cache flushed',
    toastDnsErr: 'Failed to flush DNS cache',
    toastExportOk: 'Incident log exported to CSV'
  }
};

let lang = 'es';
let activeTab = 'monitor';
let latestSample = null;
let selectedPid = null;
let hoverIndex = -1;
let gatewayOptionAdded = false;

const el = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatRate(kbps) {
  const n = Number(kbps) || 0;
  if (n >= 1024) return { val: (n / 1024).toFixed(1), unit: 'MB/s' };
  return { val: Math.round(n).toString(), unit: 'KB/s' };
}

function showToast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove('show'), 2400);
}

function applyTranslations() {
  const t = I18N[lang];
  el('tabMonitor').textContent = t.tabMonitor;
  el('tabIncidents').firstChild.textContent = t.tabIncidents + ' ';
  el('tabRules').textContent = t.tabRules;
  el('lblInternetPing').textContent = t.lblInternetPing;
  el('lblRouterPing').textContent = t.lblRouterPing;
  el('lblJitter').textContent = t.lblJitter;
  el('lblBandwidth').textContent = t.lblBandwidth;
  el('lblChartTitle').textContent = t.lblChartTitle;
  el('chartHoverInfo').textContent = t.chartHoverDefault;
  el('legNet').textContent = t.legNet;
  el('legGw').textContent = t.legGw;
  el('legBase').textContent = t.legBase;
  el('lblProcTitle').textContent = t.lblProcTitle;
  el('procFilter').placeholder = t.procFilter;
  el('lblHideSystem').textContent = t.lblHideSystem;
  el('thProc').textContent = t.thProc;
  el('thRole').textContent = t.thRole;
  el('thSockets').textContent = t.thSockets;
  el('thActivity').textContent = t.thActivity;
  el('thRemote').textContent = t.thRemote;
  el('lblInspectorTitle').textContent = t.lblInspectorTitle;
  el('lblIncTitle').textContent = t.lblIncTitle;
  el('lblIncSub').textContent = t.lblIncSub;
  el('exportCsvBtn').textContent = t.exportCsv;
  el('thIncTime').textContent = t.thIncTime;
  el('thIncPing').textContent = t.thIncPing;
  el('thIncGw').textContent = t.thIncGw;
  el('thIncTraffic').textContent = t.thIncTraffic;
  el('thIncCause').textContent = t.thIncCause;
  el('thIncSuspect').textContent = t.thIncSuspect;
  el('lblProtectedTitle').textContent = t.lblProtectedTitle;
  el('lblProtectedSub').textContent = t.lblProtectedSub;
  el('lblAutoPriority').textContent = t.lblAutoPriority;
  el('lblBlacklistTitle').textContent = t.lblBlacklistTitle;
  el('lblBlacklistSub').textContent = t.lblBlacklistSub;
  el('addProtectedBtn').textContent = t.addBtn;
  el('addBlacklistBtn').textContent = t.addBtn;
  el('langBtn').textContent = lang.toUpperCase();

  if (latestSample) renderSample(latestSample);
}

function drawChart(sample) {
  const canvas = el('latencyCanvas');
  const rect = canvas.parentElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const padL = 32;
  const padR = 8;
  const padT = 8;
  const padB = 12;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  ctx.clearRect(0, 0, w, h);

  const hist = sample.history || [];
  const allVals = hist.flatMap(p => [p.pingMs, p.gatewayPingMs]).filter(v => v >= 0);
  const maxVal = Math.max(50, ...allVals, 80);

  ctx.strokeStyle = '#1e222a';
  ctx.lineWidth = 1;
  ctx.font = '10px Consolas, monospace';
  ctx.fillStyle = '#5d6675';
  for (let i = 0; i <= 2; i++) {
    const val = Math.round((maxVal / 2) * (2 - i));
    const y = padT + (plotH * i) / 2;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(String(val), 2, y + 3);
  }

  // Baseline dashed line
  if (sample.baselinePingMs > 0) {
    const by = padT + plotH - Math.min(1, sample.baselinePingMs / maxVal) * plotH;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(padL, by);
    ctx.lineTo(w - padR, by);
    ctx.stroke();
    ctx.restore();
  }

  if (hist.length < 2) return;

  const drawSeries = (getter, color, lineWidth) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i < hist.length; i++) {
      const val = getter(hist[i]);
      const x = padL + (i / Math.max(1, hist.length - 1)) * plotW;
      if (val < 0) {
        started = false;
        continue;
      }
      const y = padT + plotH - Math.min(1, val / maxVal) * plotH;
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  };

  drawSeries(p => p.gatewayPingMs, '#64748b', 1.3);
  drawSeries(p => p.pingMs, sample.status === 'spike' || sample.status === 'offline' ? '#ef4444' : '#10b981', 1.8);

  if (hoverIndex >= 0 && hoverIndex < hist.length) {
    const item = hist[hoverIndex];
    const x = padL + (hoverIndex / Math.max(1, hist.length - 1)) * plotW;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
    ctx.stroke();

    const ts = new Date(item.ts).toLocaleTimeString();
    const rx = formatRate(item.rxKbps);
    el('chartHoverInfo').textContent = `${ts} · ${I18N[lang].legNet}: ${item.pingMs >= 0 ? item.pingMs + ' ms' : 'Timeout'} · ${I18N[lang].legGw}: ${item.gatewayPingMs >= 0 ? item.gatewayPingMs + ' ms' : '--'} · ↓ ${rx.val} ${rx.unit}`;
  } else {
    el('chartHoverInfo').textContent = I18N[lang].chartHoverDefault;
  }
}

function renderInspector(sample) {
  const t = I18N[lang];
  const body = el('inspectorBody');
  const p = (sample.processes || []).find(item => item.pid === selectedPid);

  if (!p) {
    body.innerHTML = `<p class="inspector-empty">${escapeHtml(t.lblInspectorEmpty)}</p>`;
    return;
  }

  const act = formatRate(p.otherKbps);
  const io = formatRate(p.ioKbps);
  const isProtected = p.role === 'protected';
  let btns = '';
  if (!p.isSystemCritical) {
    if (p.suspended) {
      btns += `<button class="ctrl-btn ctrl-btn-sm ctrl-btn-accent" data-act="resume" data-pid="${p.pid}">${escapeHtml(t.resume)}</button>`;
    } else {
      btns += `<button class="ctrl-btn ctrl-btn-sm ctrl-btn-danger" data-act="suspend" data-pid="${p.pid}" data-name="${escapeHtml(p.name)}">${escapeHtml(t.pause)}</button>`;
      btns += `<button class="ctrl-btn ctrl-btn-sm" data-act="idle" data-pid="${p.pid}" data-name="${escapeHtml(p.name)}">${escapeHtml(t.lowerPrio)}</button>`;
    }
    btns += `<button class="ctrl-btn ctrl-btn-sm" data-act="protect" data-name="${escapeHtml(p.normName)}">${escapeHtml(isProtected ? t.unprotect : t.protect)}</button>`;
  }
  if (p.exe) {
    btns += `<button class="ctrl-btn ctrl-btn-sm" data-act="folder" data-exe="${escapeHtml(p.exe)}">${escapeHtml(t.openFolder)}</button>`;
  }

  body.innerHTML = `
    <div>
      <div class="insp-title">${escapeHtml(p.name)} <span class="proc-pid mono">#${p.pid}</span></div>
      <span class="role-tag role-${escapeHtml(p.role)}">${escapeHtml(t.roles[p.role] || t.roles.app)}</span>
      ${p.suspended ? `<span class="role-tag role-paused">${escapeHtml(t.pausedBadge)}</span>` : ''}
    </div>
    <div class="insp-kv">
      <span class="insp-k">${escapeHtml(t.inspSockets)}</span>
      <span class="insp-v mono">${p.tcpOutbound} TCP out (${p.tcpTotal} total) · ${p.udpTotal} UDP</span>
    </div>
    <div class="insp-kv">
      <span class="insp-k">${escapeHtml(t.inspIo)}</span>
      <span class="insp-v mono">${act.val} ${act.unit} net · ${io.val} ${io.unit} I/O</span>
    </div>
    <div class="insp-kv">
      <span class="insp-k">${escapeHtml(t.inspPrio)}</span>
      <span class="insp-v mono">${escapeHtml(p.priority || 'Normal')}</span>
    </div>
    <div class="insp-kv">
      <span class="insp-k">${escapeHtml(t.inspRemote)}</span>
      <span class="insp-v mono">${escapeHtml(p.remote || '—')}</span>
    </div>
    <div class="insp-kv">
      <span class="insp-k">${escapeHtml(t.inspPath)}</span>
      <span class="insp-v mono">${escapeHtml(p.exe || '—')}</span>
    </div>
    <div class="insp-actions">${btns}</div>
  `;
}

function renderProcesses(sample) {
  const t = I18N[lang];
  const filter = el('procFilter').value.trim().toLowerCase();
  const hideSys = el('hideSystemChk').checked;
  const scrollWrap = el('procTableScroll');
  const prevScroll = scrollWrap.scrollTop;

  const allProcs = sample.processes || [];
  const rows = allProcs.filter(p => {
    if (hideSys && p.isSystemCritical) return false;
    if (filter && !p.name.toLowerCase().includes(filter)) return false;
    return true;
  });

  el('procSummary').textContent = `${rows.length} / ${allProcs.length}`;
  const tbody = el('procTableBody');

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--text-dim);padding:14px 8px;">${escapeHtml(t.noProcs)}</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map(p => {
    const roleLabel = t.roles[p.role] || t.roles.app;
    const pausedHtml = p.suspended ? `<span class="role-tag role-paused">${escapeHtml(t.pausedBadge)}</span>` : '';
    const act = formatRate(p.otherKbps);
    const selClass = p.pid === selectedPid ? 'selected' : '';
    return `
      <tr data-pid="${p.pid}" class="${selClass}">
        <td>
          <span class="proc-name">${escapeHtml(p.name)}</span>
          <span class="proc-pid mono">#${p.pid}</span>
          ${pausedHtml}
        </td>
        <td><span class="role-tag role-${escapeHtml(p.role)}">${escapeHtml(roleLabel)}</span></td>
        <td class="mono">${p.tcpOutbound} TCP · ${p.udpTotal} UDP</td>
        <td class="mono">${act.val} ${act.unit}</td>
        <td class="mono" style="color:var(--text-muted);">${escapeHtml(p.remote || '—')}</td>
      </tr>
    `;
  }).join('');

  scrollWrap.scrollTop = prevScroll;
  renderInspector(sample);
}

function renderIncidents(sample) {
  const t = I18N[lang];
  const list = sample.incidents || [];
  el('incidentCount').textContent = String(list.length);
  if (activeTab !== 'incidents') return;

  const tbody = el('incidentTableBody');
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--text-dim);padding:14px 8px;">${escapeHtml(t.noIncidents)}</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(inc => {
    const time = new Date(inc.ts).toLocaleTimeString();
    const ping = inc.pingMs >= 0 ? `${inc.pingMs} ms` : 'Timeout';
    const gw = inc.gatewayPingMs >= 0 ? `${inc.gatewayPingMs} ms` : '--';
    const rx = formatRate(inc.rxKbps);
    const tx = formatRate(inc.txKbps);
    const diagFn = t.diag[inc.causeCode] || t.diag.upstream_jitter;
    const causeText = diagFn({ ...sample, ...inc });

    return `
      <tr>
        <td class="mono">${escapeHtml(time)}</td>
        <td class="mono" style="color:var(--red);font-weight:600;">${escapeHtml(ping)}</td>
        <td class="mono">${escapeHtml(gw)}</td>
        <td class="mono">↓ ${rx.val}${rx.unit} · ↑ ${tx.val}${tx.unit}</td>
        <td>${escapeHtml(causeText)}</td>
        <td class="mono">${escapeHtml(inc.suspectName || '—')}</td>
      </tr>
    `;
  }).join('');
}

async function renderRules() {
  if (activeTab !== 'rules') return;
  const rules = await window.pingDoctor.getRules();
  if (!rules) return;
  const t = I18N[lang];

  el('autoPriorityChk').checked = Boolean(rules.autoPriority);

  el('protectedList').innerHTML = rules.protectedApps.map(name => `
    <div class="rule-item">
      <span class="mono">${escapeHtml(name)}</span>
      <button class="ctrl-btn ctrl-btn-sm" data-rule-remove-prot="${escapeHtml(name)}">${escapeHtml(t.removeBtn)}</button>
    </div>
  `).join('');

  el('blacklistList').innerHTML = rules.throttleBlacklist.map(name => `
    <div class="rule-item">
      <span class="mono">${escapeHtml(name)}</span>
      <button class="ctrl-btn ctrl-btn-sm" data-rule-remove-blk="${escapeHtml(name)}">${escapeHtml(t.removeBtn)}</button>
    </div>
  `).join('');
}

function renderSample(sample) {
  latestSample = sample;
  const t = I18N[lang];

  if (sample.gatewayIp && !gatewayOptionAdded) {
    const opt = document.createElement('option');
    opt.value = sample.gatewayIp;
    opt.textContent = `${sample.gatewayIp} · Router`;
    el('targetSelect').appendChild(opt);
    gatewayOptionAdded = true;
  }

  const speed = sample.linkSpeedMbps ? ` · ${sample.linkSpeedMbps} Mbps` : '';
  el('nicLabel').textContent = `${sample.nicName} (${sample.nicType}${speed})`;

  const badge = el('statusBadge');
  badge.className = `status-badge ${sample.status}`;
  badge.textContent = t.tags[sample.status] || t.tags.healthy;

  const banner = el('diagnosisBanner');
  banner.className = `diag-strip ${sample.status}`;
  el('diagnosisTag').textContent = sample.status === 'healthy' ? 'OK' : (t.tags[sample.status] || 'INFO');
  const diagFn = t.diag[sample.causeCode] || t.diag.stable;
  el('diagnosisText').textContent = diagFn(sample);

  const diagActions = el('diagnosisActions');
  if (sample.causeCode === 'process_hog' && sample.topSuspect && !sample.topSuspect.suspended) {
    diagActions.innerHTML = `<button class="ctrl-btn ctrl-btn-sm ctrl-btn-danger" id="btnPauseCulprit">${escapeHtml(t.pauseCulprit)}: ${escapeHtml(sample.topSuspect.name)}</button>`;
    el('btnPauseCulprit').onclick = async () => {
      await window.pingDoctor.suspendProcess(sample.topSuspect.pid, sample.topSuspect.name);
      showToast(`${t.pause}: ${sample.topSuspect.name}`);
    };
  } else {
    diagActions.innerHTML = '';
  }

  el('valPing').textContent = sample.pingMs >= 0 ? String(sample.pingMs) : 'ERR';
  el('subPing').textContent = `Base ${sample.baselinePingMs} ms · P95 ${sample.p95PingMs >= 0 ? sample.p95PingMs : '--'} ms`;

  el('valGateway').textContent = sample.gatewayPingMs >= 0 ? String(sample.gatewayPingMs) : '--';
  el('subGateway').textContent = sample.gatewayIp || '--';

  el('valJitter').textContent = String(sample.jitterMs);
  el('subLoss').textContent = `${sample.packetLossPct}% ${lang === 'es' ? 'pérdida (60s)' : 'loss (60s)'}`;

  const rx = formatRate(sample.rxKbps);
  const tx = formatRate(sample.txKbps);
  el('valRx').textContent = rx.val;
  el('valRxUnit').textContent = rx.unit;
  el('subTx').textContent = `${lang === 'es' ? 'Subida' : 'Upload'}: ${tx.val} ${tx.unit}`;

  const prioBtn = el('priorityToggle');
  prioBtn.classList.toggle('active', Boolean(sample.priorityMode));
  prioBtn.setAttribute('aria-pressed', String(Boolean(sample.priorityMode)));
  el('priorityLabel').textContent = sample.priorityMode ? t.priorityOn : t.priorityMode;

  el('incidentCount').textContent = String((sample.incidents || []).length);

  if (activeTab === 'monitor') {
    drawChart(sample);
    renderProcesses(sample);
  } else if (activeTab === 'incidents') {
    renderIncidents(sample);
  }
}

// Tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    activeTab = btn.dataset.tab;
    const map = { monitor: 'panelMonitor', incidents: 'panelIncidents', rules: 'panelRules' };
    el(map[activeTab]).classList.add('active');
    if (activeTab === 'rules') renderRules();
    else if (latestSample) renderSample(latestSample);
  });
});

el('targetSelect').addEventListener('change', (e) => {
  window.pingDoctor.setTarget(e.target.value);
});

el('priorityToggle').addEventListener('click', async () => {
  const next = !(latestSample && latestSample.priorityMode);
  const res = await window.pingDoctor.setPriorityMode(next);
  showToast(res.priorityMode ? I18N[lang].toastPriorityOn : I18N[lang].toastPriorityOff);
});

el('flushDnsBtn').addEventListener('click', async () => {
  const res = await window.pingDoctor.flushDns();
  showToast(res.ok ? I18N[lang].toastDnsOk : I18N[lang].toastDnsErr);
});

el('langBtn').addEventListener('click', () => {
  lang = lang === 'es' ? 'en' : 'es';
  applyTranslations();
  if (activeTab === 'rules') renderRules();
});

el('procFilter').addEventListener('input', () => {
  if (latestSample && activeTab === 'monitor') renderProcesses(latestSample);
});
el('hideSystemChk').addEventListener('change', () => {
  if (latestSample && activeTab === 'monitor') renderProcesses(latestSample);
});

el('procTableBody').addEventListener('click', (e) => {
  const row = e.target.closest('tr[data-pid]');
  if (!row) return;
  selectedPid = Number(row.dataset.pid);
  if (latestSample) renderProcesses(latestSample);
});

el('inspectorBody').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;
  const pid = Number(btn.dataset.pid);
  const name = btn.dataset.name;
  const exe = btn.dataset.exe;

  if (act === 'suspend') await window.pingDoctor.suspendProcess(pid, name);
  else if (act === 'resume') await window.pingDoctor.resumeProcess(pid);
  else if (act === 'idle') await window.pingDoctor.deprioritizeProcess(pid, name);
  else if (act === 'protect') await window.pingDoctor.toggleProtected(name);
  else if (act === 'folder') await window.pingDoctor.showInFolder(exe);
});

el('exportCsvBtn').addEventListener('click', async () => {
  const res = await window.pingDoctor.exportIncidents();
  if (res && res.ok) showToast(I18N[lang].toastExportOk);
});

// Chart hover crosshair
el('latencyCanvas').addEventListener('mousemove', (e) => {
  if (!latestSample || !latestSample.history || latestSample.history.length < 2) return;
  const rect = e.target.getBoundingClientRect();
  const relX = e.clientX - rect.left - 32;
  const plotW = Math.max(1, rect.width - 40);
  const ratio = Math.min(1, Math.max(0, relX / plotW));
  hoverIndex = Math.round(ratio * (latestSample.history.length - 1));
  drawChart(latestSample);
});
el('latencyCanvas').addEventListener('mouseleave', () => {
  hoverIndex = -1;
  if (latestSample) drawChart(latestSample);
});

// Rules events
el('autoPriorityChk').addEventListener('change', async (e) => {
  await window.pingDoctor.setAutoPriority(e.target.checked);
});

el('addProtectedBtn').addEventListener('click', async () => {
  const val = el('addProtectedInput').value.trim();
  if (!val) return;
  await window.pingDoctor.toggleProtected(val);
  el('addProtectedInput').value = '';
  renderRules();
});

el('addBlacklistBtn').addEventListener('click', async () => {
  const val = el('addBlacklistInput').value.trim();
  if (!val) return;
  await window.pingDoctor.addBlacklist(val);
  el('addBlacklistInput').value = '';
  renderRules();
});

el('protectedList').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-rule-remove-prot]');
  if (!btn) return;
  await window.pingDoctor.toggleProtected(btn.dataset.ruleRemoveProt);
  renderRules();
});

el('blacklistList').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-rule-remove-blk]');
  if (!btn) return;
  await window.pingDoctor.removeBlacklist(btn.dataset.ruleRemoveBlk);
  renderRules();
});

window.addEventListener('resize', () => {
  if (latestSample && activeTab === 'monitor') drawChart(latestSample);
});

applyTranslations();
window.pingDoctor.getSnapshot().then(snap => {
  if (snap) renderSample(snap);
});
window.pingDoctor.onSample(renderSample);
