'use strict';

const I18N = {
  es: {
    tabMonitor: 'Monitor en vivo',
    tabIncidents: 'Historial de picos',
    priorityMode: 'Modo Prioridad',
    priorityOn: 'Modo Prioridad: ACTIVO',
    lblInternetPing: 'PING INTERNET',
    lblRouterPing: 'ROUTER / WI-FI',
    lblJitter: 'JITTER / PÉRDIDA',
    lblBandwidth: 'TRÁFICO DEL EQUIPO',
    lblChartTitle: 'Latencia en tiempo real (60s)',
    lblChartSub: 'Verde: Internet · Gris: Router local',
    legNet: 'Internet',
    legGw: 'Router',
    lblProcTitle: 'Procesos con actividad de red',
    lblProcSub: 'Ordenados por impacto en red y sockets activos',
    procFilter: 'Filtrar proceso...',
    lblHideSystem: 'Ocultar sistema',
    thProc: 'Proceso',
    thRole: 'Tipo',
    thSockets: 'Sockets',
    thActivity: 'Actividad',
    thRemote: 'Destino',
    thActions: 'Control',
    lblIncTitle: 'Registro de picos y cortes',
    lblIncSub: 'Captura automática cada vez que el ping se dispara o hay pérdida',
    thIncTime: 'Hora',
    thIncPing: 'Ping',
    thIncGw: 'Router',
    thIncTraffic: 'Tráfico',
    thIncCause: 'Diagnóstico',
    thIncSuspect: 'Sospechoso',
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
      spike: 'PICO DE LAG',
      offline: 'SIN CONEXIÓN'
    },
    pause: 'Pausar',
    resume: 'Reanudar',
    lowerPrio: 'Bajar',
    protect: 'Proteger',
    unprotect: 'Quitar',
    pausedBadge: 'Pausada',
    pauseCulprit: 'Pausar culpable',
    noIncidents: 'Sin picos de latencia registrados todavía.',
    noProcs: 'No hay procesos que coincidan con el filtro.',
    diag: {
      stable: (s) => `Conexión estable · ${s.pingMs >= 0 ? s.pingMs + ' ms' : '--'} hacia ${s.target} · Router a ${s.gatewayPingMs >= 0 ? s.gatewayPingMs + ' ms' : '--'}`,
      router_congestion: (s) => `Congestión local en tu Router o Wi-Fi (${s.causeDetail}) — no es un programa del PC`,
      process_hog: (s) => `Pico de ${s.pingMs} ms — ${s.causeDetail} está usando la red activamente`,
      bandwidth_saturation: (s) => `Saturación de ancho de banda (${s.causeDetail}) afectando tu latencia`,
      isp_loss: (s) => `Pérdida de paquetes (${s.packetLossPct}%) sin saturación local — posible problema de tu operador`,
      upstream_jitter: (s) => `Variación de latencia (jitter ${s.jitterMs} ms) en la ruta hacia ${s.target}`,
      local_disconnect: () => `Corte local: el PC no alcanza ni al router`,
      isp_timeout: (s) => `Sin respuesta desde ${s.target} (el router responde, fallo externo)`
    },
    toastPriorityOn: 'Modo Prioridad activado: apps en 2º plano pausadas',
    toastPriorityOff: 'Modo Prioridad desactivado: procesos restaurados',
    toastDnsOk: 'Caché DNS limpiada correctamente',
    toastDnsErr: 'No se pudo limpiar la caché DNS'
  },
  en: {
    tabMonitor: 'Live Monitor',
    tabIncidents: 'Spike History',
    priorityMode: 'Priority Mode',
    priorityOn: 'Priority Mode: ON',
    lblInternetPing: 'INTERNET PING',
    lblRouterPing: 'ROUTER / WI-FI',
    lblJitter: 'JITTER / LOSS',
    lblBandwidth: 'SYSTEM TRAFFIC',
    lblChartTitle: 'Real-time Latency (60s)',
    lblChartSub: 'Green: Internet · Slate: Local Router',
    legNet: 'Internet',
    legGw: 'Router',
    lblProcTitle: 'Active Network Processes',
    lblProcSub: 'Sorted by network impact and active sockets',
    procFilter: 'Filter process...',
    lblHideSystem: 'Hide system',
    thProc: 'Process',
    thRole: 'Role',
    thSockets: 'Sockets',
    thActivity: 'Activity',
    thRemote: 'Remote',
    thActions: 'Control',
    lblIncTitle: 'Latency Spike & Drop Log',
    lblIncSub: 'Recorded automatically whenever ping spikes or packets drop',
    thIncTime: 'Time',
    thIncPing: 'Ping',
    thIncGw: 'Router',
    thIncTraffic: 'Traffic',
    thIncCause: 'Diagnosis',
    thIncSuspect: 'Suspect',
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
      spike: 'LAG SPIKE',
      offline: 'OFFLINE'
    },
    pause: 'Pause',
    resume: 'Resume',
    lowerPrio: 'Lower',
    protect: 'Protect',
    unprotect: 'Unprotect',
    pausedBadge: 'Paused',
    pauseCulprit: 'Pause culprit',
    noIncidents: 'No latency spikes recorded yet.',
    noProcs: 'No processes match the current filter.',
    diag: {
      stable: (s) => `Connection stable · ${s.pingMs >= 0 ? s.pingMs + ' ms' : '--'} to ${s.target} · Router at ${s.gatewayPingMs >= 0 ? s.gatewayPingMs + ' ms' : '--'}`,
      router_congestion: (s) => `Local Wi-Fi or Router congestion (${s.causeDetail}) — not caused by a PC app`,
      process_hog: (s) => `Lag spike (${s.pingMs} ms) — ${s.causeDetail} is actively using the network`,
      bandwidth_saturation: (s) => `Bandwidth saturation (${s.causeDetail}) is raising your latency`,
      isp_loss: (s) => `Packet loss (${s.packetLossPct}%) with low local traffic — likely ISP or routing issue`,
      upstream_jitter: (s) => `Latency jitter (${s.jitterMs} ms) on route to ${s.target}`,
      local_disconnect: () => `Local disconnect: PC cannot reach the router`,
      isp_timeout: (s) => `Timeout reaching ${s.target} (router is reachable, upstream issue)`
    },
    toastPriorityOn: 'Priority Mode enabled: background hogs paused',
    toastPriorityOff: 'Priority Mode disabled: all processes restored',
    toastDnsOk: 'DNS cache flushed',
    toastDnsErr: 'Failed to flush DNS cache'
  }
};

let lang = 'es';
let latestSample = null;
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
  if (n >= 1024) {
    return { val: (n / 1024).toFixed(1), unit: 'MB/s' };
  }
  return { val: Math.round(n).toString(), unit: 'KB/s' };
}

function showToast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

function applyTranslations() {
  const t = I18N[lang];
  el('tabMonitor').firstChild.textContent = t.tabMonitor;
  el('tabIncidents').firstChild.textContent = t.tabIncidents + ' ';
  el('lblInternetPing').textContent = t.lblInternetPing;
  el('lblRouterPing').textContent = t.lblRouterPing;
  el('lblJitter').textContent = t.lblJitter;
  el('lblBandwidth').textContent = t.lblBandwidth;
  el('lblChartTitle').textContent = t.lblChartTitle;
  el('lblChartSub').textContent = t.lblChartSub;
  el('legNet').textContent = t.legNet;
  el('legGw').textContent = t.legGw;
  el('lblProcTitle').textContent = t.lblProcTitle;
  el('lblProcSub').textContent = t.lblProcSub;
  el('procFilter').placeholder = t.procFilter;
  el('lblHideSystem').textContent = t.lblHideSystem;
  el('thProc').textContent = t.thProc;
  el('thRole').textContent = t.thRole;
  el('thSockets').textContent = t.thSockets;
  el('thActivity').textContent = t.thActivity;
  el('thRemote').textContent = t.thRemote;
  el('thActions').textContent = t.thActions;
  el('lblIncTitle').textContent = t.lblIncTitle;
  el('lblIncSub').textContent = t.lblIncSub;
  el('thIncTime').textContent = t.thIncTime;
  el('thIncPing').textContent = t.thIncPing;
  el('thIncGw').textContent = t.thIncGw;
  el('thIncTraffic').textContent = t.thIncTraffic;
  el('thIncCause').textContent = t.thIncCause;
  el('thIncSuspect').textContent = t.thIncSuspect;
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
  const padL = 34;
  const padR = 8;
  const padT = 8;
  const padB = 14;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  ctx.clearRect(0, 0, w, h);

  const hist = sample.history || [];
  const allVals = hist.flatMap(p => [p.pingMs, p.gatewayPingMs]).filter(v => v >= 0);
  const maxVal = Math.max(60, ...allVals, 100);

  // Grid lines
  ctx.strokeStyle = '#252b36';
  ctx.lineWidth = 1;
  ctx.font = '10px Consolas, monospace';
  ctx.fillStyle = '#667080';
  for (let i = 0; i <= 2; i++) {
    const val = Math.round((maxVal / 2) * (2 - i));
    const y = padT + (plotH * i) / 2;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(String(val), 4, y + 3);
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

  drawSeries(p => p.gatewayPingMs, '#64748b', 1.4);
  drawSeries(p => p.pingMs, sample.status === 'spike' || sample.status === 'offline' ? '#ef4444' : '#10b981', 2);
}

function renderProcesses(sample) {
  const t = I18N[lang];
  const filter = el('procFilter').value.trim().toLowerCase();
  const hideSys = el('hideSystemChk').checked;
  const tbody = el('procTableBody');

  const rows = (sample.processes || []).filter(p => {
    if (hideSys && p.isSystemCritical) return false;
    if (filter && !p.name.toLowerCase().includes(filter)) return false;
    return true;
  });

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--text-dim);padding:16px 8px;">${escapeHtml(t.noProcs)}</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map(p => {
    const roleLabel = t.roles[p.role] || t.roles.app;
    const pausedHtml = p.suspended ? `<span class="role-pill role-paused">${escapeHtml(t.pausedBadge)}</span>` : '';
    const act = formatRate(p.otherKbps);
    const sockText = `${p.tcpOutbound} TCP · ${p.udpTotal} UDP`;
    const isProtected = p.role === 'protected';

    let controls = '';
    if (!p.isSystemCritical) {
      if (p.suspended) {
        controls += `<button class="btn btn-xs btn-accent" data-act="resume" data-pid="${p.pid}">${escapeHtml(t.resume)}</button>`;
      } else {
        controls += `<button class="btn btn-xs btn-danger" data-act="suspend" data-pid="${p.pid}" data-name="${escapeHtml(p.name)}">${escapeHtml(t.pause)}</button>`;
        controls += `<button class="btn btn-xs" data-act="idle" data-pid="${p.pid}" data-name="${escapeHtml(p.name)}">${escapeHtml(t.lowerPrio)}</button>`;
      }
      controls += `<button class="btn btn-xs" data-act="protect" data-name="${escapeHtml(p.normName)}">${escapeHtml(isProtected ? t.unprotect : t.protect)}</button>`;
    }

    return `
      <tr>
        <td>
          <span class="proc-name">${escapeHtml(p.name)}</span>
          <span class="proc-pid mono">#${p.pid}</span>
          ${pausedHtml}
        </td>
        <td><span class="role-pill role-${escapeHtml(p.role)}">${escapeHtml(roleLabel)}</span></td>
        <td class="mono">${escapeHtml(sockText)}</td>
        <td class="mono">${act.val} ${act.unit}</td>
        <td class="mono" style="color:var(--text-muted);">${escapeHtml(p.remote || '—')}</td>
        <td class="align-right"><div class="action-group">${controls}</div></td>
      </tr>
    `;
  }).join('');
}

function renderIncidents(sample) {
  const t = I18N[lang];
  const list = sample.incidents || [];
  el('incidentCount').textContent = String(list.length);
  const tbody = el('incidentTableBody');

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--text-dim);padding:16px 8px;">${escapeHtml(t.noIncidents)}</td></tr>`;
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

  // Status dot & banner
  const statusDot = el('statusDot');
  statusDot.className = `status-dot ${sample.status}`;

  const banner = el('diagnosisBanner');
  banner.className = `diagnosis-banner ${sample.status}`;
  el('diagnosisTag').textContent = t.tags[sample.status] || t.tags.healthy;
  const diagFn = t.diag[sample.causeCode] || t.diag.stable;
  el('diagnosisText').textContent = diagFn(sample);

  const diagActions = el('diagnosisActions');
  if (sample.causeCode === 'process_hog' && sample.topSuspect && !sample.topSuspect.suspended) {
    diagActions.innerHTML = `<button class="btn btn-xs btn-danger" id="btnPauseCulprit">${escapeHtml(t.pauseCulprit)}: ${escapeHtml(sample.topSuspect.name)}</button>`;
    el('btnPauseCulprit').onclick = async () => {
      await window.pingDoctor.suspendProcess(sample.topSuspect.pid, sample.topSuspect.name);
      showToast(`${t.pause}: ${sample.topSuspect.name}`);
    };
  } else {
    diagActions.innerHTML = '';
  }

  // Metric cards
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

  // Priority toggle
  const prioBtn = el('priorityToggle');
  prioBtn.classList.toggle('active', Boolean(sample.priorityMode));
  prioBtn.setAttribute('aria-pressed', String(Boolean(sample.priorityMode)));
  el('priorityLabel').textContent = sample.priorityMode ? t.priorityOn : t.priorityMode;

  drawChart(sample);
  renderProcesses(sample);
  renderIncidents(sample);
}

// Event bindings
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const targetId = btn.dataset.tab === 'incidents' ? 'panelIncidents' : 'panelMonitor';
    el(targetId).classList.add('active');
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
});

el('procFilter').addEventListener('input', () => {
  if (latestSample) renderProcesses(latestSample);
});
el('hideSystemChk').addEventListener('change', () => {
  if (latestSample) renderProcesses(latestSample);
});

el('procTableBody').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;
  const pid = Number(btn.dataset.pid);
  const name = btn.dataset.name;

  if (act === 'suspend') {
    await window.pingDoctor.suspendProcess(pid, name);
  } else if (act === 'resume') {
    await window.pingDoctor.resumeProcess(pid);
  } else if (act === 'idle') {
    await window.pingDoctor.deprioritizeProcess(pid, name);
  } else if (act === 'protect') {
    await window.pingDoctor.toggleProtected(name);
  }
});

window.addEventListener('resize', () => {
  if (latestSample) drawChart(latestSample);
});

applyTranslations();
window.pingDoctor.getSnapshot().then(snap => {
  if (snap) renderSample(snap);
});
window.pingDoctor.onSample(renderSample);
