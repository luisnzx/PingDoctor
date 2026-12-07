'use strict';

let hudLang = 'es';
let hudPrio = false;

const el = (id) => document.getElementById(id);

function syncHudThemeLang({ theme, lang }) {
  if (theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }
  if (lang) {
    hudLang = lang;
    el('hudPrioBtn').textContent = hudLang === 'es' ? 'Prio' : 'Prio';
  }
}

function renderHudSample(s) {
  if (!s) return;
  hudPrio = Boolean(s.priorityMode);
  const pingEl = el('hudPing');
  pingEl.textContent = s.pingMs >= 0 ? `${s.pingMs} ms` : 'ERR';
  pingEl.classList.toggle('ping-err', s.status === 'spike' || s.status === 'offline');

  if (s.activeApp && s.activeApp.name) {
    const shortName = s.activeApp.name.replace(/-Win64-Shipping$/i, '').slice(0, 12);
    const cur = s.activeApp.latencyMs >= 0 ? `${s.activeApp.latencyMs}` : '--';
    const mx = s.activeApp.maxLatencyMs >= 0 ? `${s.activeApp.maxLatencyMs}` : '--';
    el('hudGame').textContent = `${shortName} ${cur}ms (${hudLang === 'es' ? 'Máx' : 'Max'} ${mx})`;
  } else {
    const mx = s.maxPingMs >= 0 ? s.maxPingMs : '--';
    el('hudGame').textContent = `${hudLang === 'es' ? 'Máx' : 'Max'} ${mx} ms · Gw ${s.gatewayPingMs >= 0 ? s.gatewayPingMs : '--'}ms`;
  }

  el('hudPrioBtn').classList.toggle('ctrl-btn-accent', hudPrio);
}

el('hudPrioBtn').addEventListener('click', () => {
  window.pingDoctor.setPriorityMode(!hudPrio);
});

el('hudCloseBtn').addEventListener('click', () => {
  window.pingDoctor.toggleHud();
});

window.pingDoctor.getHudState().then(syncHudThemeLang);
window.pingDoctor.getSnapshot().then(renderHudSample);
window.pingDoctor.onSample(renderHudSample);
window.pingDoctor.onThemeOrLangChange(syncHudThemeLang);
