'use strict';

const I18N = {
  es: {
    tabMonitor: 'Monitor',
    tabDiagnostics: 'Diagnóstico',
    tabIncidents: 'Picos',
    tabRules: 'Reglas',
    tabSettings: 'Ajustes',
    lblThemeTitle: 'Apariencia e Interfaz',
    lblThemeSub: 'Elige el estilo visual de PingDoctor (sin efectos artificiales)',
    lblPrefTitle: 'Preferencias generales',
    lblPrefSub: 'Comportamiento de automatización, idioma y servidor',
    lblPrefAutoPrio: 'Activar Modo Prioridad automáticamente al abrir un juego o llamada',
    lblPrefAutoHeal: 'Auto-resolver picos de latencia pausando apps en 2º plano',
    lblPrefLang: 'Idioma de la interfaz',
    thmObsidianTitle: 'Grafito Editorial',
    thmObsidianDesc: 'Negro cálido y marfil sobrio (por defecto)',
    thmCommercialTitle: 'Studio Comercial',
    thmCommercialDesc: 'Pizarra moderna con acento azul acero',
    thmMidnightTitle: 'OLED Nocturno',
    thmMidnightDesc: 'Negro puro sin reflejos para salas oscuras',
    thmPaperTitle: 'Papel Claro',
    thmPaperDesc: 'Blanco limpio de alta legibilidad diurna',
    thmAmberTitle: 'Osciloscopio Ámbar',
    thmAmberDesc: 'Instrumento de laboratorio fósforo años 80',
    priorityMode: 'Modo Prioridad',
    priorityOn: 'Prioridad: ACTIVA',
    lblAutoHealInline: 'Auto-resolver si sube latencia',
    lblInternetPing: 'LATENCIA INTERNET',
    lblActiveGame: 'JUEGO / LLAMADA',
    noActiveGame: 'Sin juego o llamada activa',
    gameMaxPrefix: 'Máx sesión',
    lblRouterPing: 'ROUTER / PUERTA',
    lblJitter: 'JITTER / PÉRDIDA',
    lblBandwidth: 'TRÁFICO EQUIPO',
    lblChartTitle: 'Latencia en vivo (60s)',
    chartHoverDefault: 'Pasa el ratón para inspeccionar',
    legNet: 'Net',
    legGw: 'Gw',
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
    lblDeepAuditTitle: 'Auditoría de Sistema, Ethernet y Router',
    lblDeepAuditSub: 'Inspecciona enlace físico, Wi-Fi, errores NIC, saltos del router, DNS, servicios y hosts',
    runAuditBtn: 'Auditar',
    runBufferbloatBtn: 'Bufferbloat',
    runDnsBenchBtn: 'Test DNS',
    runIspReportBtn: 'Informe ISP',
    autoFixAllBtn: 'Resolver',
    hudBtn: 'HUD',
    qosNoLimit: 'QoS: Sin límite',
    qosApplied: 'Límite QoS aplicado',
    qosCleared: 'Límite QoS eliminado',
    dnsApplied: 'DNS aplicado al adaptador',
    dnsAutoBtn: 'Auto (DHCP)',
    dnsApplyBtn: 'Aplicar',
    ispCopyBtn: 'Copiar informe',
    ispSaveBtn: 'Guardar .txt',
    ispCopied: 'Informe copiado al portapapeles',
    aiKeyPlaceholder: 'API Key de Gemini (AIza...)',
    aiQuestionPlaceholder: 'Pregunta sobre tu latencia, Ethernet, router o haz una repregunta...',
    protPlaceholder: 'Ej: obs64, valorant-win64-shipping, discord',
    blkPlaceholder: 'Ej: onedrive, epicgameslauncher, qbittorrent',
    linkWarnTooltip: 'Enlace Ethernet negociado a 100 Mbps en lugar de 1 Gbps — haz clic para auditar',
    lblAuditEmpty: 'Pulsa "Diagnosticar sistema y red" para analizar adaptador Ethernet/Wi-Fi, saltos al router, DNS, servicios y procesos.',
    lblAiTitle: 'Diagnóstico asistido por IA (Gemini / Local)',
    lblAiSub: 'Envía telemetría real de Ethernet, tráfico del router, archivos y procesos para diagnóstico experto',
    detectOllamaBtn: 'Detectar Ollama local',
    newAiChatBtn: 'Nueva',
    askAiBtn: 'Enviar',
    lblAiEmpty: 'Configura Gemini (con tu API key) o usa Ollama local para analizar tus datos reales de sistema, Ethernet y router.',
    lblIncTitle: 'Registro de picos y cortes',
    lblIncSub: 'Guardados automáticamente entre sesiones — haz clic en cualquier pico para diagnosticarlo',
    exportCsv: 'Exportar CSV',
    clearIncidentsBtn: 'Limpiar',
    lblSavedDiagTitle: 'DIAGNÓSTICOS GUARDADOS',
    resolvedBadge: 'Resuelto',
    thIncTime: 'Hora',
    thIncPing: 'Ping',
    thIncGw: 'Router',
    thIncTraffic: 'Tráfico',
    thIncCause: 'Diagnóstico',
    thIncSuspect: 'Sospechoso',
    thIncAction: 'Acción',
    diagnoseBtn: 'Diagnosticar',
    diagnoseAppBtn: 'Diagnosticar app',
    spikeSendAiBtn: 'Analizar con IA',
    lblProtectedTitle: 'Apps protegidas (Prioridad Alta)',
    lblProtectedSub: 'Nunca se pausan y reciben prioridad en Modo Prioridad',
    lblAutoPriority: 'Auto-Prioridad al detectarlas',
    lblBlacklistTitle: 'Apps pausables en Modo Prioridad',
    lblBlacklistSub: 'Se pausan al activar Modo Prioridad y se reanudan al salir',
    addBtn: 'Añadir',
    removeBtn: 'Quitar',
    applyFix: 'Aplicar solución',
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
      link_bufferbloat: (s) => `Saturación de enlace (${s.causeDetail}) congestionando el router`,
      lingering_jitter_hog: (s) => `Inestabilidad tras pico reciente (jitter ${s.jitterMs} ms) — ${s.causeDetail} sigue activo`,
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
    toastExportOk: 'Historial exportado a CSV',
    toastAuditRunning: 'Analizando sistema, Ethernet, saltos y servicios...',
    toastFixApplied: 'Corrección aplicada correctamente'
  },
  en: {
    tabMonitor: 'Monitor',
    tabDiagnostics: 'Diagnostics',
    tabIncidents: 'Spikes',
    tabRules: 'Rules',
    tabSettings: 'Settings',
    lblThemeTitle: 'Appearance & Interface',
    lblThemeSub: 'Choose PingDoctor visual theme (no gimmicky gradients)',
    lblPrefTitle: 'General Preferences',
    lblPrefSub: 'Automation behavior, language, and server settings',
    lblPrefAutoPrio: 'Automatically enable Priority Mode when a game or call opens',
    lblPrefAutoHeal: 'Auto-resolve latency spikes by pausing background hogs',
    lblPrefLang: 'Interface language',
    thmObsidianTitle: 'Editorial Graphite',
    thmObsidianDesc: 'Warm charcoal & muted ivory (default)',
    thmCommercialTitle: 'Commercial Studio',
    thmCommercialDesc: 'Modern slate surface with steel-blue accent',
    thmMidnightTitle: 'Midnight OLED',
    thmMidnightDesc: 'Pure pitch black for dark rooms',
    thmPaperTitle: 'Daylight Paper',
    thmPaperDesc: 'Clean high-contrast light paper interface',
    thmAmberTitle: 'Amber Oscilloscope',
    thmAmberDesc: '1980s amber-phosphor lab instrument',
    priorityMode: 'Priority Mode',
    priorityOn: 'Priority: ON',
    lblAutoHealInline: 'Auto-resolve latency spikes',
    lblInternetPing: 'INTERNET LATENCY',
    lblActiveGame: 'ACTIVE GAME / CALL',
    noActiveGame: 'No active game or call',
    gameMaxPrefix: 'Session max',
    lblRouterPing: 'ROUTER / GATEWAY',
    lblJitter: 'JITTER / LOSS',
    lblBandwidth: 'SYSTEM TRAFFIC',
    lblChartTitle: 'Live Latency (60s)',
    chartHoverDefault: 'Hover chart to inspect sample',
    legNet: 'Net',
    legGw: 'Gw',
    legBase: 'Base',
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
    lblDeepAuditTitle: 'System, Ethernet & Router Audit',
    lblDeepAuditSub: 'Inspects physical link, Wi-Fi, NIC errors, router hops, DNS, services, and hosts file',
    runAuditBtn: 'Audit',
    runBufferbloatBtn: 'Bufferbloat',
    runDnsBenchBtn: 'DNS Bench',
    runIspReportBtn: 'ISP Report',
    autoFixAllBtn: 'Resolve',
    hudBtn: 'HUD',
    qosNoLimit: 'QoS: No cap',
    qosApplied: 'QoS limit applied',
    qosCleared: 'QoS limit removed',
    dnsApplied: 'DNS updated on adapter',
    dnsAutoBtn: 'Auto (DHCP)',
    dnsApplyBtn: 'Apply',
    ispCopyBtn: 'Copy report',
    ispSaveBtn: 'Save .txt',
    ispCopied: 'Report copied to clipboard',
    aiKeyPlaceholder: 'Gemini API Key (AIza...)',
    aiQuestionPlaceholder: 'Ask about latency, Ethernet, router hops, or follow up...',
    protPlaceholder: 'e.g. obs64, valorant-win64-shipping, discord',
    blkPlaceholder: 'e.g. onedrive, epicgameslauncher, qbittorrent',
    linkWarnTooltip: 'Ethernet negotiated at 100 Mbps instead of 1 Gbps — click to audit',
    lblAuditEmpty: 'Click "Diagnose system & net" to audit your Ethernet/Wi-Fi adapter, router hops, DNS, services, and processes.',
    lblAiTitle: 'AI-Assisted Diagnostics (Gemini / Local)',
    lblAiSub: 'Sends real Ethernet, router traffic, system file, and process telemetry for root-cause analysis',
    detectOllamaBtn: 'Detect local Ollama',
    newAiChatBtn: 'New',
    askAiBtn: 'Send',
    lblAiEmpty: 'Configure Gemini (API key) or local Ollama to analyze real system, Ethernet, and router data.',
    lblIncTitle: 'Latency Spike & Drop Log',
    lblIncSub: 'Saved automatically across sessions — click any spike to diagnose and resolve it',
    exportCsv: 'Export CSV',
    clearIncidentsBtn: 'Clear',
    lblSavedDiagTitle: 'SAVED DIAGNOSTICS',
    resolvedBadge: 'Resolved',
    thIncTime: 'Time',
    thIncPing: 'Ping',
    thIncGw: 'Router',
    thIncTraffic: 'Traffic',
    thIncCause: 'Diagnosis',
    thIncSuspect: 'Suspect',
    thIncAction: 'Action',
    diagnoseBtn: 'Diagnose',
    diagnoseAppBtn: 'Diagnose app',
    spikeSendAiBtn: 'Analyze with AI',
    lblProtectedTitle: 'Protected Apps (High Priority)',
    lblProtectedSub: 'Never paused and boosted while Priority Mode is active',
    lblAutoPriority: 'Auto-Priority when detected',
    lblBlacklistTitle: 'Auto-Pause Apps in Priority Mode',
    lblBlacklistSub: 'Paused when Priority Mode turns on and resumed on exit',
    addBtn: 'Add',
    removeBtn: 'Remove',
    applyFix: 'Apply fix',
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
      link_bufferbloat: (s) => `Link saturation (${s.causeDetail}) causing router bufferbloat`,
      lingering_jitter_hog: (s) => `Post-spike jitter (${s.jitterMs} ms) — ${s.causeDetail} is still active`,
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
    toastExportOk: 'Incident log exported to CSV',
    toastAuditRunning: 'Auditing system, Ethernet, hops, and services...',
    toastFixApplied: 'Fix applied successfully'
  }
};

let lang = 'es';
let activeTab = 'monitor';
let latestSample = null;
let latestAudit = null;
let aiChatHistory = [];
let selectedPid = null;
let selectedIncidentId = null;
let hoverIndex = -1;
let gatewayOptionAdded = false;

const el = (id) => document.getElementById(id);

function applyTheme(theme) {
  const valid = ['obsidian', 'commercial', 'midnight', 'paper', 'amber'];
  const chosen = valid.includes(theme) ? theme : 'obsidian';
  document.documentElement.setAttribute('data-theme', chosen);
  localStorage.setItem('pingdoctor.theme', chosen);
  document.querySelectorAll('.theme-card').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === chosen);
  });
  if (latestSample && activeTab === 'monitor') drawChart(latestSample);
}

function switchToTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  activeTab = tabName;
  const map = {
    monitor: 'panelMonitor',
    diagnostics: 'panelDiagnostics',
    incidents: 'panelIncidents',
    rules: 'panelRules',
    settings: 'panelSettings'
  };
  el(map[activeTab]).classList.add('active');
  if (activeTab === 'rules') renderRules();
  else if (activeTab === 'settings') renderSettingsPanel();
  else if (activeTab === 'diagnostics') {
    loadAiConfigUi();
    renderSavedDiagnostics();
  }
  else if (latestSample) renderSample(latestSample);
}

function formatSimpleMarkdown(text) {
  return escapeHtml(text)
    .replace(/^###\s+(.+)$/gm, '<strong>$1</strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function renderAiChat(pendingQuestion = '') {
  const box = el('aiOutputBox');
  const items = [...aiChatHistory];
  if (pendingQuestion) {
    items.push({ role: 'user', content: pendingQuestion });
    items.push({
      role: 'assistant',
      content: lang === 'es' ? 'Analizando telemetría y generando respuesta...' : 'Analyzing telemetry and thinking...'
    });
  }

  if (!items.length) {
    box.innerHTML = `<p class="inspector-empty">${escapeHtml(I18N[lang].lblAiEmpty)}</p>`;
    return;
  }

  box.innerHTML = items.map(m => {
    const isUser = m.role === 'user';
    const roleLabel = isUser ? (lang === 'es' ? 'Tú' : 'You') : 'PingDoctor IA';
    return `
      <div class="ai-msg ${isUser ? 'ai-msg-user' : 'ai-msg-assistant'}">
        <span class="ai-msg-role mono">${escapeHtml(roleLabel)}</span>
        <div class="ai-msg-body">${formatSimpleMarkdown(m.content)}</div>
      </div>
    `;
  }).join('');

  box.scrollTop = box.scrollHeight;
}

async function openContextDiagnostics({ pid = null, incidentId = null, prefillAi = '' }) {
  switchToTab('diagnostics');
  showToast(I18N[lang].toastAuditRunning);
  if (prefillAi) {
    aiChatHistory = [];
    renderAiChat();
    el('aiQuestionInput').value = prefillAi;
  }
  const res = await window.pingDoctor.diagnoseContext({ pid, incidentId, lang });
  if (res && res.audit) {
    renderAudit(res.audit);
  }
  renderSavedDiagnostics();
}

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
  showToast._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

// Adjustable Bottom Inspector Splitter
function initSplitter() {
  const resizer = el('inspectorResizer');
  const pane = el('inspectorPane');
  const col = el('procsCol');
  const toggleBtn = el('toggleInspectorBtn');

  const savedHeight = Number(localStorage.getItem('pingdoctor.inspectorHeight'));
  if (savedHeight >= 110 && savedHeight <= 440) {
    pane.style.height = `${savedHeight}px`;
  }

  let dragging = false;
  resizer.addEventListener('mousedown', (e) => {
    dragging = true;
    pane.classList.remove('collapsed');
    document.body.style.cursor = 'ns-resize';
    e.preventDefault();
  });

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const rect = col.getBoundingClientRect();
    const newHeight = Math.round(rect.bottom - e.clientY - 3);
    const clamped = Math.max(96, Math.min(rect.height - 150, newHeight));
    pane.style.height = `${clamped}px`;
    localStorage.setItem('pingdoctor.inspectorHeight', String(clamped));
  });

  window.addEventListener('mouseup', () => {
    if (dragging) {
      dragging = false;
      document.body.style.cursor = '';
    }
  });

  toggleBtn.addEventListener('click', () => {
    const isCollapsed = pane.classList.toggle('collapsed');
    toggleBtn.textContent = isCollapsed ? '+' : '—';
  });
}

function applyTranslations() {
  const t = I18N[lang];
  el('tabMonitor').textContent = t.tabMonitor;
  el('tabDiagnostics').textContent = t.tabDiagnostics;
  el('tabIncidents').firstChild.textContent = t.tabIncidents + ' ';
  el('tabRules').textContent = t.tabRules;
  el('tabSettings').textContent = t.tabSettings;
  el('lblThemeTitle').textContent = t.lblThemeTitle;
  el('lblThemeSub').textContent = t.lblThemeSub;
  el('lblPrefTitle').textContent = t.lblPrefTitle;
  el('lblPrefSub').textContent = t.lblPrefSub;
  el('lblPrefAutoPrio').textContent = t.lblPrefAutoPrio;
  el('lblPrefAutoHeal').textContent = t.lblPrefAutoHeal;
  el('lblPrefLang').textContent = t.lblPrefLang;
  el('thmObsidianTitle').textContent = t.thmObsidianTitle;
  el('thmObsidianDesc').textContent = t.thmObsidianDesc;
  el('thmCommercialTitle').textContent = t.thmCommercialTitle;
  el('thmCommercialDesc').textContent = t.thmCommercialDesc;
  el('thmMidnightTitle').textContent = t.thmMidnightTitle;
  el('thmMidnightDesc').textContent = t.thmMidnightDesc;
  el('thmPaperTitle').textContent = t.thmPaperTitle;
  el('thmPaperDesc').textContent = t.thmPaperDesc;
  el('thmAmberTitle').textContent = t.thmAmberTitle;
  el('thmAmberDesc').textContent = t.thmAmberDesc;
  el('settingsLangSelect').value = lang;
  el('lblInternetPing').textContent = t.lblInternetPing;
  el('lblActiveGame').textContent = t.lblActiveGame;
  el('lblAutoHealInline').textContent = t.lblAutoHealInline;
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
  el('lblDeepAuditTitle').textContent = t.lblDeepAuditTitle;
  el('lblDeepAuditSub').textContent = t.lblDeepAuditSub;
  el('runAuditBtn').textContent = t.runAuditBtn;
  el('runBufferbloatBtn').textContent = t.runBufferbloatBtn;
  el('runDnsBenchBtn').textContent = t.runDnsBenchBtn;
  el('runIspReportBtn').textContent = t.runIspReportBtn;
  el('autoFixAllBtn').textContent = t.autoFixAllBtn;
  el('hudToggleBtn').textContent = t.hudBtn;
  el('aiApiKeyInput').placeholder = t.aiKeyPlaceholder;
  el('aiQuestionInput').placeholder = t.aiQuestionPlaceholder;
  el('addProtectedInput').placeholder = t.protPlaceholder;
  el('addBlacklistInput').placeholder = t.blkPlaceholder;
  el('linkWarnBtn').title = t.linkWarnTooltip;
  el('lblAuditEmpty').textContent = t.lblAuditEmpty;
  el('lblAiEmpty').textContent = t.lblAiEmpty;
  el('lblAiTitle').textContent = t.lblAiTitle;
  el('lblAiSub').textContent = t.lblAiSub;
  el('detectOllamaBtn').textContent = t.detectOllamaBtn;
  el('newAiChatBtn').textContent = t.newAiChatBtn;
  el('askAiBtn').textContent = t.askAiBtn;
  el('lblIncTitle').textContent = t.lblIncTitle;
  el('lblIncSub').textContent = t.lblIncSub;
  el('clearIncidentsBtn').textContent = t.clearIncidentsBtn;
  el('exportCsvBtn').textContent = t.exportCsv;
  el('lblSavedDiagTitle').textContent = t.lblSavedDiagTitle;
  el('thIncTime').textContent = t.thIncTime;
  el('thIncPing').textContent = t.thIncPing;
  el('thIncGw').textContent = t.thIncGw;
  el('thIncTraffic').textContent = t.thIncTraffic;
  el('thIncCause').textContent = t.thIncCause;
  el('thIncSuspect').textContent = t.thIncSuspect;
  el('thIncAction').textContent = t.thIncAction;
  el('btnDiagnoseGame').textContent = t.diagnoseBtn;
  el('spikeSendAiBtn').textContent = t.spikeSendAiBtn;
  el('lblProtectedTitle').textContent = t.lblProtectedTitle;
  el('lblProtectedSub').textContent = t.lblProtectedSub;
  el('lblAutoPriority').textContent = t.lblAutoPriority;
  el('lblBlacklistTitle').textContent = t.lblBlacklistTitle;
  el('lblBlacklistSub').textContent = t.lblBlacklistSub;
  el('addProtectedBtn').textContent = t.addBtn;
  el('addBlacklistBtn').textContent = t.addBtn;
  el('langBtn').textContent = lang.toUpperCase();

  if (latestSample) renderSample(latestSample);
  if (latestAudit) renderAudit(latestAudit);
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
  const padL = 28;
  const padR = 6;
  const padT = 8;
  const padB = 10;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  ctx.clearRect(0, 0, w, h);

  const hist = sample.history || [];
  const allVals = hist.flatMap(p => [p.pingMs, p.gatewayPingMs]).filter(v => v >= 0);
  const peak = allVals.length ? Math.max(...allVals) : 20;
  const maxVal = Math.max(25, Math.ceil((peak * 1.45) / 5) * 5);

  const cs = getComputedStyle(document.documentElement);
  const cGrid = cs.getPropertyValue('--chart-grid').trim() || '#1f1e1b';
  const cAxis = cs.getPropertyValue('--chart-axis').trim() || '#615e56';
  const cBase = cs.getPropertyValue('--chart-base').trim() || '#3a3833';
  const cGw = cs.getPropertyValue('--chart-gw').trim() || '#6b685f';
  const cNet = cs.getPropertyValue('--chart-net').trim() || '#e5dec9';
  const cFault = cs.getPropertyValue('--chart-fault').trim() || '#cf6b6b';

  ctx.strokeStyle = cGrid;
  ctx.lineWidth = 1;
  ctx.font = '10px Consolas, monospace';
  ctx.fillStyle = cAxis;
  for (let i = 0; i <= 2; i++) {
    const val = Math.round((maxVal / 2) * (2 - i));
    const y = padT + (plotH * i) / 2;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(String(val), 1, y + 3);
  }

  if (sample.baselinePingMs > 0) {
    const by = padT + plotH - Math.min(1, sample.baselinePingMs / maxVal) * plotH;
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = cBase;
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

  drawSeries(p => p.gatewayPingMs, cGw, 1.2);
  const netColor = (sample.status === 'spike' || sample.status === 'offline') ? cFault : cNet;
  drawSeries(p => p.pingMs, netColor, 1.7);

  if (hoverIndex >= 0 && hoverIndex < hist.length) {
    const item = hist[hoverIndex];
    const x = padL + (hoverIndex / Math.max(1, hist.length - 1)) * plotW;
    ctx.strokeStyle = '#4a4842';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
    ctx.stroke();

    const ts = new Date(item.ts).toLocaleTimeString();
    const rx = formatRate(item.rxKbps);
    el('chartHoverInfo').textContent = `${ts} · ${item.pingMs >= 0 ? item.pingMs + 'ms' : 'Err'} · Gw:${item.gatewayPingMs >= 0 ? item.gatewayPingMs + 'ms' : '--'} · ↓${rx.val}${rx.unit}`;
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
  btns += `<button class="ctrl-btn ctrl-btn-sm ctrl-btn-accent" data-act="diagnose" data-pid="${p.pid}" data-name="${escapeHtml(p.name)}">${escapeHtml(t.diagnoseAppBtn)}</button>`;

  if (!p.isSystemCritical) {
    const activeCap = (sample.qosCaps && sample.qosCaps[p.normName]) || 0;
    btns += `
      <select class="ctrl-select qos-select" data-qos-app="${escapeHtml(p.exe || p.name)}">
        <option value="0" ${activeCap === 0 ? 'selected' : ''}>${escapeHtml(t.qosNoLimit)}</option>
        <option value="500" ${activeCap === 500 ? 'selected' : ''}>500 KB/s</option>
        <option value="1024" ${activeCap === 1024 ? 'selected' : ''}>1 MB/s</option>
        <option value="2048" ${activeCap === 2048 ? 'selected' : ''}>2 MB/s</option>
      </select>
    `;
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
    tbody.innerHTML = `<tr><td colspan="5" class="empty-cell">${escapeHtml(t.noProcs)}</td></tr>`;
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
        <td class="mono text-muted">${escapeHtml(p.remote || '—')}</td>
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
    tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">${escapeHtml(t.noIncidents)}</td></tr>`;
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
    const selClass = inc.id === selectedIncidentId ? 'selected' : '';
    const resolvedTag = inc.resolved ? `<span class="role-tag">${escapeHtml(t.resolvedBadge)}</span>` : '';

    return `
      <tr data-inc-id="${escapeHtml(inc.id || '')}" class="${selClass}">
        <td class="mono">${escapeHtml(time)}</td>
        <td class="mono ping-err">${escapeHtml(ping)}</td>
        <td class="mono">${escapeHtml(gw)}</td>
        <td class="mono">↓ ${rx.val}${rx.unit} · ↑ ${tx.val}${tx.unit}</td>
        <td>${escapeHtml(causeText)} ${resolvedTag}</td>
        <td class="mono">${escapeHtml(inc.suspectName || '—')}</td>
        <td><button class="ctrl-btn ctrl-btn-xs ctrl-btn-accent" data-inc-diag="${escapeHtml(inc.id || '')}">${escapeHtml(t.diagnoseBtn)}</button></td>
      </tr>
    `;
  }).join('');
}

async function openSpikeDrawer(incidentId) {
  if (!incidentId) return;
  selectedIncidentId = incidentId;
  const drawer = el('spikeDetailDrawer');
  const body = el('spikeDrawerBody');
  drawer.classList.remove('hidden');
  body.innerHTML = `<p class="inspector-empty">${escapeHtml(I18N[lang].toastAuditRunning)}</p>`;

  const res = await window.pingDoctor.diagnoseContext({ incidentId, lang });
  if (!res || !res.audit) return;
  renderAudit(res.audit);

  const findings = res.audit.findings || [];
  body.innerHTML = findings.slice(0, 4).map(f => {
    const title = lang === 'es' ? f.titleEs : f.titleEn;
    const detail = lang === 'es' ? f.detailEs : f.detailEn;
    const fixBtn = f.fixId
      ? `<button class="ctrl-btn ctrl-btn-xs ctrl-btn-accent" data-fix="${escapeHtml(f.fixId)}">${escapeHtml(I18N[lang].applyFix)}</button>`
      : '';
    return `
      <div class="audit-card ${escapeHtml(f.severity)}">
        <div class="audit-title">${escapeHtml(title)}</div>
        <div class="audit-detail">${escapeHtml(detail)}</div>
        ${fixBtn}
      </div>
    `;
  }).join('');
}

function renderBufferbloatResult(res) {
  const card = el('bufferbloatCard');
  if (!res) return;
  card.classList.remove('hidden');

  const descEs = {
    'A+': 'Prácticamente cero bufferbloat incluso bajo carga máxima.',
    'A': 'Excelente control de latencia bajo descarga y subida.',
    'B': 'Ligero aumento de ping bajo carga intensa.',
    'C': 'Bufferbloat moderado: las descargas o subidas afectan al ping.',
    'D': 'Bufferbloat alto: conviene limitar descargas en Modo Prioridad o activar SQM en el router.',
    'F': 'Bufferbloat severo bajo carga.'
  };
  const descEn = {
    'A+': 'Virtually zero bufferbloat even under full load.',
    'A': 'Great latency stability under download and upload load.',
    'B': 'Slight latency rise under heavy traffic.',
    'C': 'Moderate bufferbloat: downloads or uploads affect ping.',
    'D': 'High bufferbloat: cap background downloads or enable router SQM.',
    'F': 'Severe bufferbloat under load.'
  };
  const desc = (lang === 'es' ? descEs[res.grade] : descEn[res.grade]) || '';

  card.innerHTML = `
    <div class="bb-head">
      <div>
        <div class="audit-title">Bufferbloat (${escapeHtml(res.target)})</div>
        <div class="audit-detail">${escapeHtml(desc)}</div>
      </div>
      <span class="bb-grade mono">${escapeHtml(res.grade)}</span>
    </div>
    <div class="bb-grid">
      <div class="insp-kv">
        <span class="insp-k">${lang === 'es' ? 'REPOSO' : 'IDLE'}</span>
        <span class="insp-v mono">${res.idle.medianMs} ms (P95 ${res.idle.p95Ms})</span>
      </div>
      <div class="insp-kv">
        <span class="insp-k">${lang === 'es' ? 'DESCARGA' : 'DOWNLOAD'}</span>
        <span class="insp-v mono">+${res.download.deltaMs} ms · ${res.download.mbps} Mbps</span>
      </div>
      <div class="insp-kv">
        <span class="insp-k">${lang === 'es' ? 'SUBIDA' : 'UPLOAD'}</span>
        <span class="insp-v mono">+${res.upload.deltaMs} ms · ${res.upload.mbps} Mbps</span>
      </div>
    </div>
  `;
}

function renderAudit(audit) {
  latestAudit = audit;
  const container = el('auditResults');
  if (!audit) return;
  const t = I18N[lang];
  const isEs = lang === 'es';

  const adapter = (audit.adapters && audit.adapters[0]) || null;
  const stat = (audit.adapterStats && audit.adapterStats[0]) || null;
  const hopsText = (audit.hops || []).map(h => `#${h.hop} ${h.ip} (${h.avgMs >= 0 ? h.avgMs + ' ms' : '*'})`).join(' → ') || '--';
  const wifiText = (audit.wifi && audit.wifi.connected)
    ? `${audit.wifi.ssid || 'Wi-Fi'} · ${audit.wifi.band || '--'} · ${audit.wifi.signalPct}% · Ch ${audit.wifi.channel} (${audit.wifi.overlappingNetworks} ${isEs ? 'vecinas' : 'neighbors'})`
    : (isEs ? 'Conectado por cable / Sin Wi-Fi activo' : 'Wired Ethernet / No active Wi-Fi');

  const specsHtml = `
    <div class="audit-specs">
      <div class="insp-kv">
        <span class="insp-k">${isEs ? 'ADAPTADOR / ENLACE' : 'ADAPTER / LINK'}</span>
        <span class="insp-v mono">${adapter ? escapeHtml(`${adapter.Name} · ${adapter.LinkSpeed} · ${adapter.FullDuplex ? 'Full' : 'Half'} Duplex`) : '--'}</span>
      </div>
      <div class="insp-kv">
        <span class="insp-k">${isEs ? 'RESOLUCIÓN DNS' : 'DNS LOOKUP'}</span>
        <span class="insp-v mono">${audit.dnsLatencyMs >= 0 ? audit.dnsLatencyMs + ' ms' : '--'}</span>
      </div>
      <div class="insp-kv">
        <span class="insp-k">${isEs ? 'ERRORES / DESCARTES NIC' : 'NIC ERRORS / DISCARDS'}</span>
        <span class="insp-v mono">${stat ? `RX err:${stat.ReceivedPacketErrors} TX err:${stat.OutboundPacketErrors} Drop:${stat.ReceivedDiscardedPackets}` : '--'}</span>
      </div>
      <div class="insp-kv">
        <span class="insp-k">${isEs ? 'ENTRADAS HOSTS' : 'HOSTS ENTRIES'}</span>
        <span class="insp-v mono">${audit.hosts ? audit.hosts.customEntryCount : 0}</span>
      </div>
      <div class="insp-kv insp-kv-wide">
        <span class="insp-k">${isEs ? 'WI-FI / CANALES' : 'WI-FI / CHANNELS'}</span>
        <span class="insp-v mono">${escapeHtml(wifiText)}</span>
      </div>
      <div class="insp-kv insp-kv-wide">
        <span class="insp-k">${isEs ? 'TRAZADO ROUTER / ISP' : 'ROUTER / ISP TRACEROUTE'}</span>
        <span class="insp-v mono">${escapeHtml(hopsText)}</span>
      </div>
    </div>
  `;

  const findingsHtml = (audit.findings || []).map(f => {
    const title = isEs ? f.titleEs : f.titleEn;
    const detail = isEs ? f.detailEs : f.detailEn;
    const fixBtn = f.fixId
      ? `<button class="ctrl-btn ctrl-btn-sm ctrl-btn-accent" data-fix="${escapeHtml(f.fixId)}">${escapeHtml(t.applyFix)}</button>`
      : '';
    return `
      <div class="audit-card ${escapeHtml(f.severity)}">
        <div class="audit-title">${escapeHtml(title)}</div>
        <div class="audit-detail">${escapeHtml(detail)}</div>
        ${fixBtn}
      </div>
    `;
  }).join('');

  container.innerHTML = specsHtml + findingsHtml;
}

async function renderSettingsPanel() {
  const rules = await window.pingDoctor.getRules();
  if (!rules) return;
  el('settingsAutoPrioChk').checked = Boolean(rules.autoPriority);
  el('settingsAutoHealChk').checked = Boolean(rules.autoHeal);
  el('settingsLangSelect').value = lang;
  if (rules.theme) applyTheme(rules.theme);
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

async function renderSavedDiagnostics() {
  const hist = await window.pingDoctor.getSavedHistory();
  const list = (hist && hist.savedDiagnostics) || [];
  const box = el('savedDiagnosticsList');
  if (!list.length) {
    box.innerHTML = `<p class="inspector-empty">—</p>`;
    return;
  }
  box.innerHTML = list.map(d => {
    const dt = new Date(d.ts).toLocaleString();
    return `
      <div class="saved-diag-item" data-saved-id="${escapeHtml(d.id)}">
        <div class="saved-diag-main">
          <div class="saved-diag-title">${escapeHtml(d.title)}</div>
          <div class="saved-diag-meta mono">${escapeHtml(dt)} · ${escapeHtml(d.type.toUpperCase())} · ${escapeHtml(d.summary)}</div>
        </div>
        <button class="ctrl-btn ctrl-btn-xs" data-del-saved="${escapeHtml(d.id)}">×</button>
      </div>
    `;
  }).join('');
}

async function loadAiConfigUi() {
  const cfg = await window.pingDoctor.getAiConfig();
  if (!cfg) return;
  el('aiProviderSelect').value = cfg.provider || 'gemini';
  el('aiApiKeyInput').value = cfg.apiKey || '';
  el('aiModelInput').value = cfg.model || (cfg.provider === 'ollama' ? 'llama3.1' : 'gemini-2.5-flash');
  el('aiLocalUrlInput').value = cfg.localUrl || 'http://127.0.0.1:11434';
}

function saveAiConfigFromUi() {
  window.pingDoctor.setAiConfig({
    provider: el('aiProviderSelect').value,
    apiKey: el('aiApiKeyInput').value.trim(),
    model: el('aiModelInput').value.trim(),
    localUrl: el('aiLocalUrlInput').value.trim()
  });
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
  el('linkWarnBtn').classList.toggle('hidden', !sample.linkDegraded);

  const badge = el('statusBadge');
  badge.className = `status-tag mono ${sample.status}`;
  badge.textContent = t.tags[sample.status] || t.tags.healthy;

  const banner = el('diagnosisBanner');
  banner.className = `diag-box ${sample.status}`;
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
  el('valMaxPing').textContent = `${lang === 'es' ? 'Máx' : 'Max'} ${sample.maxPingMs >= 0 ? sample.maxPingMs : '--'} ms`;
  el('subPing').textContent = `Base ${sample.baselinePingMs} ms · P95 ${sample.p95PingMs >= 0 ? sample.p95PingMs : '--'} ms`;

  // Active Game / Call Latency
  const diagGameBtn = el('btnDiagnoseGame');
  if (sample.activeApp) {
    const g = sample.activeApp;
    el('gameName').textContent = g.name;
    el('gameMethod').textContent = g.method ? `${g.method}${g.remote ? ' · ' + g.remote : ''}` : (g.remote || '—');
    el('gameMs').textContent = g.latencyMs >= 0 ? `${g.latencyMs} ms` : '-- ms';
    el('gameMeta').textContent = `${t.gameMaxPrefix}: ${g.maxLatencyMs >= 0 ? g.maxLatencyMs + ' ms' : '-- ms'}`;
    diagGameBtn.classList.remove('hidden');
  } else {
    el('gameName').textContent = t.noActiveGame;
    el('gameMethod').textContent = '—';
    el('gameMs').textContent = '-- ms';
    el('gameMeta').textContent = `${t.gameMaxPrefix}: -- ms`;
    diagGameBtn.classList.add('hidden');
  }

  el('valGateway').textContent = sample.gatewayPingMs >= 0 ? String(sample.gatewayPingMs) : '--';
  el('subGateway').textContent = sample.gatewayIp || '--';

  el('valJitter').textContent = String(sample.jitterMs);
  el('subLoss').textContent = `${sample.packetLossPct}% (60s)`;

  const rx = formatRate(sample.rxKbps);
  const tx = formatRate(sample.txKbps);
  el('valRx').textContent = rx.val;
  el('valRxUnit').textContent = rx.unit;
  el('subTx').textContent = `↑ ${tx.val} ${tx.unit}`;

  const prioBtn = el('priorityToggle');
  prioBtn.classList.toggle('active', Boolean(sample.priorityMode));
  prioBtn.setAttribute('aria-pressed', String(Boolean(sample.priorityMode)));
  el('priorityLabel').textContent = sample.priorityMode ? t.priorityOn : t.priorityMode;
  el('autoHealInlineChk').checked = Boolean(sample.autoHeal);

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
  btn.addEventListener('click', () => switchToTab(btn.dataset.tab));
});

el('btnDiagnoseGame').addEventListener('click', () => {
  if (!latestSample || !latestSample.activeApp) return;
  const g = latestSample.activeApp;
  const q = lang === 'es'
    ? `Estoy jugando/usando ${g.name} (${g.latencyMs} ms actual, ${g.maxLatencyMs} ms máx). Diagnostica qué está causando picos o latencia alta y cómo resolverlo.`
    : `I am using ${g.name} (${g.latencyMs} ms live, ${g.maxLatencyMs} ms max). Diagnose what causes spikes or high latency and how to fix it.`;
  openContextDiagnostics({ pid: g.pid, prefillAi: q });
});

el('incidentTableBody').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-inc-diag]');
  const row = e.target.closest('tr[data-inc-id]');
  const incId = (btn && btn.dataset.incDiag) || (row && row.dataset.incId);
  if (incId) openSpikeDrawer(incId);
});

el('spikeDrawerBody').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-fix]');
  if (!btn) return;
  await window.pingDoctor.applyFix(btn.dataset.fix);
  if (selectedIncidentId) {
    await window.pingDoctor.markIncidentResolved(selectedIncidentId);
    if (latestSample && Array.isArray(latestSample.incidents)) {
      const inc = latestSample.incidents.find(i => i.id === selectedIncidentId);
      if (inc) inc.resolved = true;
      renderIncidents(latestSample);
    }
  }
  showToast(I18N[lang].toastFixApplied);
});

el('clearIncidentsBtn').addEventListener('click', async () => {
  await window.pingDoctor.clearIncidents();
  if (latestSample) {
    latestSample.incidents = [];
    renderIncidents(latestSample);
  }
  el('spikeDetailDrawer').classList.add('hidden');
});

el('spikeCloseBtn').addEventListener('click', () => {
  el('spikeDetailDrawer').classList.add('hidden');
});

el('spikeSendAiBtn').addEventListener('click', () => {
  const inc = latestSample && latestSample.incidents && latestSample.incidents.find(i => i.id === selectedIncidentId);
  const q = inc
    ? (lang === 'es'
        ? `Tuve un pico de ${inc.pingMs} ms (router ${inc.gatewayPingMs} ms, descarga ${Math.round(inc.rxKbps)} KB/s, sospechoso: ${inc.suspectName || 'ninguno'}). ¿Por qué pasó y qué debo cambiar para que no vuelva a pasar?`
        : `I had a ${inc.pingMs} ms spike (router ${inc.gatewayPingMs} ms, download ${Math.round(inc.rxKbps)} KB/s, suspect: ${inc.suspectName || 'none'}). Why did it happen and how do I fix it?`)
    : '';
  openContextDiagnostics({ incidentId: selectedIncidentId, prefillAi: q });
});

el('targetSelect').addEventListener('change', (e) => window.pingDoctor.setTarget(e.target.value));

el('priorityToggle').addEventListener('click', async () => {
  const next = !(latestSample && latestSample.priorityMode);
  const res = await window.pingDoctor.setPriorityMode(next);
  showToast(res.priorityMode ? I18N[lang].toastPriorityOn : I18N[lang].toastPriorityOff);
});

el('autoHealInlineChk').addEventListener('change', async (e) => {
  await window.pingDoctor.setAutoHeal(e.target.checked);
});

el('flushDnsBtn').addEventListener('click', async () => {
  const res = await window.pingDoctor.flushDns();
  showToast(res.ok ? I18N[lang].toastDnsOk : I18N[lang].toastDnsErr);
});

el('langBtn').addEventListener('click', () => {
  lang = lang === 'es' ? 'en' : 'es';
  window.pingDoctor.setLanguage(lang);
  applyTranslations();
  if (activeTab === 'rules') renderRules();
});

el('hudToggleBtn').addEventListener('click', async () => {
  const open = await window.pingDoctor.toggleHud();
  el('hudToggleBtn').classList.toggle('ctrl-btn-accent', Boolean(open));
});

el('linkWarnBtn').addEventListener('click', () => {
  openContextDiagnostics({
    prefillAi: lang === 'es'
      ? 'Mi enlace Ethernet está negociado a 100 Mbps en lugar de 1 Gbps. ¿Cómo identifico si es el cable, el router o la configuración de Windows?'
      : 'My Ethernet link negotiated at 100 Mbps instead of 1 Gbps. How can I identify if it is the cable, router, or Windows setting?'
  });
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
  el('inspectorPane').classList.remove('collapsed');
  el('toggleInspectorBtn').textContent = '—';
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
  else if (act === 'diagnose') {
    const q = lang === 'es'
      ? `Diagnostica el impacto de red y latencia del proceso ${name} (#${pid}) en mi sistema y dime cómo optimizarlo.`
      : `Diagnose the network and latency impact of process ${name} (#${pid}) and how to optimize it.`;
    openContextDiagnostics({ pid, prefillAi: q });
  }
});

el('inspectorBody').addEventListener('change', async (e) => {
  const sel = e.target.closest('select[data-qos-app]');
  if (!sel) return;
  const appExe = sel.dataset.qosApp;
  const kbps = Number(sel.value);
  const res = await window.pingDoctor.setQosLimit(appExe, kbps);
  if (res && res.ok) {
    showToast(kbps > 0 ? `${I18N[lang].qosApplied}: ${kbps} KB/s` : I18N[lang].qosCleared);
  } else {
    showToast((res && res.error) || 'QoS UAC cancelled');
  }
});

// Diagnostics & Auto-Fix events
el('runAuditBtn').addEventListener('click', async () => {
  showToast(I18N[lang].toastAuditRunning);
  const audit = await window.pingDoctor.runDeepAudit();
  renderAudit(audit);
  renderSavedDiagnostics();
});

el('runBufferbloatBtn').addEventListener('click', async () => {
  const btn = el('runBufferbloatBtn');
  const card = el('bufferbloatCard');
  btn.disabled = true;
  card.classList.remove('hidden');
  card.innerHTML = `
    <div class="bb-head">
      <span class="audit-title">${lang === 'es' ? 'Ejecutando test de Bufferbloat (~9s)...' : 'Running Bufferbloat test (~9s)...'}</span>
      <span class="mono text-muted" id="bbPhaseText">10%</span>
    </div>
    <div class="bb-bar-track"><div class="bb-bar-fill" id="bbBarFill"></div></div>
  `;
  const off = window.pingDoctor.onBufferbloatProgress(({ phase, pct }) => {
    const labelMapEs = { idle: 'Midiendo reposo', download: 'Cargando descarga', upload: 'Cargando subida', done: 'Listo' };
    const labelMapEn = { idle: 'Measuring idle', download: 'Testing download load', upload: 'Testing upload load', done: 'Done' };
    const pEl = el('bbPhaseText');
    const bEl = el('bbBarFill');
    if (pEl) pEl.textContent = `${(lang === 'es' ? labelMapEs : labelMapEn)[phase] || phase} · ${pct}%`;
    if (bEl) bEl.style.width = `${pct}%`;
  });
  try {
    const res = await window.pingDoctor.runBufferbloat();
    renderBufferbloatResult(res);
    renderSavedDiagnostics();
  } catch (err) {
    card.innerHTML = `<div class="audit-title">Error: ${escapeHtml(err.message)}</div>`;
  } finally {
    off();
    btn.disabled = false;
  }
});

el('runDnsBenchBtn').addEventListener('click', async () => {
  const btn = el('runDnsBenchBtn');
  const card = el('dnsBenchCard');
  btn.disabled = true;
  card.classList.remove('hidden');
  card.innerHTML = `<div class="audit-title">${lang === 'es' ? 'Midiendo servidores DNS...' : 'Benchmarking DNS servers...'}</div>`;
  try {
    const data = await window.pingDoctor.benchmarkDns();
    const rows = (data && data.results) || [];
    const adapter = (data && data.adapter) || '';
    const t = I18N[lang];
    card.innerHTML = `
      <div class="bb-head">
        <span class="audit-title">DNS Benchmark (${escapeHtml(adapter || '--')})</span>
        <button class="ctrl-btn ctrl-btn-xs" data-dns-reset="1">${escapeHtml(t.dnsAutoBtn)}</button>
      </div>
      <div>
        ${rows.map(r => {
          const label = lang === 'es' ? r.name : (r.nameEn || r.name);
          const msText = r.medianMs >= 0 ? `${r.medianMs} ms` : 'Timeout';
          const applyBtn = !r.isCurrent
            ? `<button class="ctrl-btn ctrl-btn-xs ctrl-btn-accent" data-dns-apply="${escapeHtml(r.servers.join(','))}">${escapeHtml(t.dnsApplyBtn)}</button>`
            : `<span class="role-tag">${lang === 'es' ? 'Actual' : 'Current'}</span>`;
          return `
            <div class="dns-row">
              <span class="mono">${escapeHtml(label)} · ${escapeHtml(r.servers[0])}</span>
              <div class="table-controls">
                <span class="mono">${escapeHtml(msText)}</span>
                ${applyBtn}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } finally {
    btn.disabled = false;
  }
});

el('dnsBenchCard').addEventListener('click', async (e) => {
  const applyBtn = e.target.closest('button[data-dns-apply]');
  const resetBtn = e.target.closest('button[data-dns-reset]');
  if (!applyBtn && !resetBtn) return;
  const servers = applyBtn ? applyBtn.dataset.dnsApply.split(',').filter(Boolean) : [];
  const res = await window.pingDoctor.applyDns('', servers);
  showToast((res && res.ok) ? I18N[lang].dnsApplied : ((res && res.error) || 'DNS error'));
});

el('runIspReportBtn').addEventListener('click', async () => {
  const card = el('ispReportCard');
  card.classList.remove('hidden');
  card.innerHTML = `<div class="audit-title">${lang === 'es' ? 'Generando informe para operador...' : 'Generating ISP report...'}</div>`;
  const reportText = await window.pingDoctor.generateIspReport(lang);
  const t = I18N[lang];
  card.innerHTML = `
    <div class="bb-head">
      <span class="audit-title">${lang === 'es' ? 'Informe técnico para tu operador' : 'Technical ISP Support Report'}</span>
      <div class="table-controls">
        <button class="ctrl-btn ctrl-btn-xs ctrl-btn-accent" id="btnCopyIspReport">${escapeHtml(t.ispCopyBtn)}</button>
        <button class="ctrl-btn ctrl-btn-xs" id="btnSaveIspReport">${escapeHtml(t.ispSaveBtn)}</button>
      </div>
    </div>
    <pre class="isp-pre mono" id="ispPreBox">${escapeHtml(reportText)}</pre>
  `;
  el('btnCopyIspReport').onclick = async () => {
    await navigator.clipboard.writeText(reportText);
    showToast(t.ispCopied);
  };
  el('btnSaveIspReport').onclick = async () => {
    await window.pingDoctor.saveIspReportFile(reportText, lang);
  };
});

el('autoFixAllBtn').addEventListener('click', async () => {
  await window.pingDoctor.applyFix('pause_hogs_and_priority');
  await window.pingDoctor.applyFix('flush_dns');
  showToast(I18N[lang].toastFixApplied);
  const audit = await window.pingDoctor.runDeepAudit();
  renderAudit(audit);
  renderSavedDiagnostics();
});

el('savedDiagnosticsList').addEventListener('click', async (e) => {
  const delBtn = e.target.closest('button[data-del-saved]');
  if (delBtn) {
    await window.pingDoctor.deleteSavedDiagnostic(delBtn.dataset.delSaved);
    renderSavedDiagnostics();
    return;
  }
  const item = e.target.closest('.saved-diag-item[data-saved-id]');
  if (!item) return;
  const hist = await window.pingDoctor.getSavedHistory();
  const found = (hist && hist.savedDiagnostics || []).find(d => d.id === item.dataset.savedId);
  if (!found) return;
  if (found.audit) renderAudit(found.audit);
  if (found.bufferbloat) renderBufferbloatResult(found.bufferbloat);
  if (Array.isArray(found.aiMessages) && found.aiMessages.length) {
    aiChatHistory = found.aiMessages;
    renderAiChat();
  } else if (found.aiAnswer) {
    aiChatHistory = [
      { role: 'user', content: found.title || 'Diagnóstico' },
      { role: 'assistant', content: found.aiAnswer }
    ];
    renderAiChat();
  }
});

el('auditResults').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-fix]');
  if (!btn) return;
  await window.pingDoctor.applyFix(btn.dataset.fix);
  showToast(I18N[lang].toastFixApplied);
});

// AI Assistant events
['aiProviderSelect', 'aiApiKeyInput', 'aiModelInput', 'aiLocalUrlInput'].forEach(id => {
  el(id).addEventListener('change', saveAiConfigFromUi);
});

el('aiProviderSelect').addEventListener('change', () => {
  if (el('aiProviderSelect').value === 'ollama' && el('aiModelInput').value.startsWith('gemini')) {
    el('aiModelInput').value = 'llama3.1';
  } else if (el('aiProviderSelect').value === 'gemini' && !el('aiModelInput').value.startsWith('gemini')) {
    el('aiModelInput').value = 'gemini-2.5-flash';
  }
  saveAiConfigFromUi();
});

el('detectOllamaBtn').addEventListener('click', async () => {
  saveAiConfigFromUi();
  const res = await window.pingDoctor.detectLocalAi();
  if (res.available) {
    el('aiProviderSelect').value = 'ollama';
    if (res.models.length) el('aiModelInput').value = res.models[0];
    saveAiConfigFromUi();
    showToast(`Ollama OK: ${res.models.join(', ') || 'ready'}`);
  } else {
    showToast(lang === 'es' ? 'Ollama local no detectado en puerto 11434' : 'Local Ollama not detected on port 11434');
  }
});

async function sendAiTurn() {
  saveAiConfigFromUi();
  const input = el('aiQuestionInput');
  const q = input.value.trim();
  const effectiveQ = q || (aiChatHistory.length === 0 ? (lang === 'es' ? 'Diagnostica mi conexión actual y dime cómo optimizar mi latencia.' : 'Diagnose my current connection and tell me how to optimize latency.') : '');
  if (!effectiveQ) return;

  input.value = '';
  const fixesRow = el('aiFixesRow');
  fixesRow.innerHTML = '';
  renderAiChat(effectiveQ);

  try {
    const res = await window.pingDoctor.diagnoseWithAi({
      question: effectiveQ,
      messages: aiChatHistory,
      audit: latestAudit,
      lang
    });
    if (res && res.audit) renderAudit(res.audit);
    if (res && Array.isArray(res.messages)) {
      aiChatHistory = res.messages;
    } else if (res && res.answer) {
      aiChatHistory.push({ role: 'user', content: effectiveQ });
      aiChatHistory.push({ role: 'assistant', content: res.answer });
    }
    renderAiChat();
    if (res && Array.isArray(res.suggestedFixes) && res.suggestedFixes.length) {
      fixesRow.innerHTML = res.suggestedFixes.map(f =>
        `<button class="ctrl-btn ctrl-btn-sm ctrl-btn-accent" data-fix="${escapeHtml(f)}">${escapeHtml(I18N[lang].applyFix)}: ${escapeHtml(f)}</button>`
      ).join('');
    }
    renderSavedDiagnostics();
  } catch (err) {
    aiChatHistory.push({ role: 'user', content: effectiveQ });
    aiChatHistory.push({ role: 'assistant', content: `Error: ${err.message}` });
    renderAiChat();
  }
}

el('askAiBtn').addEventListener('click', sendAiTurn);
el('aiQuestionInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendAiTurn();
  }
});
el('newAiChatBtn').addEventListener('click', () => {
  aiChatHistory = [];
  el('aiFixesRow').innerHTML = '';
  renderAiChat();
});

el('aiFixesRow').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-fix]');
  if (!btn) return;
  await window.pingDoctor.applyFix(btn.dataset.fix);
  showToast(I18N[lang].toastFixApplied);
});

el('exportCsvBtn').addEventListener('click', async () => {
  const res = await window.pingDoctor.exportIncidents();
  if (res && res.ok) showToast(I18N[lang].toastExportOk);
});

el('latencyCanvas').addEventListener('mousemove', (e) => {
  if (!latestSample || !latestSample.history || latestSample.history.length < 2) return;
  const rect = e.target.getBoundingClientRect();
  const relX = e.clientX - rect.left - 28;
  const plotW = Math.max(1, rect.width - 34);
  const ratio = Math.min(1, Math.max(0, relX / plotW));
  hoverIndex = Math.round(ratio * (latestSample.history.length - 1));
  drawChart(latestSample);
});
el('latencyCanvas').addEventListener('mouseleave', () => {
  hoverIndex = -1;
  if (latestSample) drawChart(latestSample);
});

el('autoPriorityChk').addEventListener('change', async (e) => window.pingDoctor.setAutoPriority(e.target.checked));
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

el('themeGrid').addEventListener('click', async (e) => {
  const card = e.target.closest('.theme-card[data-theme]');
  if (!card) return;
  const theme = card.dataset.theme;
  applyTheme(theme);
  await window.pingDoctor.setTheme(theme);
});

el('settingsAutoPrioChk').addEventListener('change', async (e) => {
  await window.pingDoctor.setAutoPriority(e.target.checked);
});

el('settingsAutoHealChk').addEventListener('change', async (e) => {
  await window.pingDoctor.setAutoHeal(e.target.checked);
  el('autoHealInlineChk').checked = e.target.checked;
});

el('settingsLangSelect').addEventListener('change', (e) => {
  lang = e.target.value;
  window.pingDoctor.setLanguage(lang);
  applyTranslations();
});

initSplitter();
applyTheme(localStorage.getItem('pingdoctor.theme') || 'obsidian');
applyTranslations();
window.pingDoctor.getRules().then(r => {
  if (r && r.theme) applyTheme(r.theme);
});
window.pingDoctor.getSnapshot().then(snap => {
  if (snap) renderSample(snap);
});
window.pingDoctor.onSample(renderSample);
