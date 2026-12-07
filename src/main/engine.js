'use strict';

const { spawn, execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const EventEmitter = require('events');
const { NetworkAnalyzer, normalizeName } = require('./analyzer');
const { collectDeepAudit, detectLocalAi, runAiDiagnosis, diagnoseTargetContext } = require('./diagnostics');
const { runBufferbloatTest } = require('./bufferbloat');
const {
  benchmarkDnsServers,
  applyDnsServers,
  setProcessQosCap,
  clearProcessQosCap,
  clearAllPingDoctorQos,
  buildIspReport
} = require('./nettools');

const DEFAULT_PROTECTED = [
  'discord', 'zoom', 'teams', 'ms-teams',
  'valorant-win64-shipping', 'fortniteclient-win64-shipping', 'cs2', 'r5apex_dx12'
];

const DEFAULT_BLACKLIST = [
  'onedrive', 'epicgameslauncher', 'epicwebhelper', 'battle.net', 'agent',
  'eadesktop', 'eabackgroundservice', 'ubisoftconnect', 'upc',
  'qbittorrent', 'utorrent', 'adobeupdateservice', 'creative cloud',
  'ccxprocess', 'googledrivefs', 'dropbox', 'steamwebhelper'
];

function resolveDefaultAgentPath() {
  const packagedPath = process.resourcesPath
    ? path.join(process.resourcesPath, 'native', 'PingDoctorAgent.exe')
    : '';
  if (packagedPath && fs.existsSync(packagedPath)) {
    return packagedPath;
  }
  return path.join(__dirname, '..', '..', 'native', 'PingDoctorAgent.exe');
}

class PingDoctorEngine extends EventEmitter {
  constructor(options = {}) {
    super();
    this.agentPath = options.agentPath || resolveDefaultAgentPath();
    this.configPath = options.configPath || null;
    this.historyPath = options.historyPath || (this.configPath ? path.join(path.dirname(this.configPath), 'pingdoctor-history.json') : null);
    this.analyzer = new NetworkAnalyzer(60);
    this.savedDiagnostics = [];
    this.latestBufferbloat = null;
    this._persistedIncidentCount = 0;
    this.proc = null;
    this.priorityMode = false;
    this.autoPriority = Boolean(options.autoPriority);
    this.autoHeal = Boolean(options.autoHeal);
    this._manualOverride = false;
    this._consecutiveSpikes = 0;
    this._lastAutoHealAt = 0;
    this.lastAutoHealNote = '';
    this.target = options.target || '1.1.1.1';
    this.theme = options.theme || 'obsidian';
    this.aiConfig = {
      provider: 'gemini',
      apiKey: '',
      model: 'gemini-2.5-flash',
      localUrl: 'http://127.0.0.1:11434'
    };
    this.protectedApps = new Set((options.protectedApps || DEFAULT_PROTECTED).map(normalizeName));
    this.throttleBlacklist = new Set((options.throttleBlacklist || DEFAULT_BLACKLIST).map(normalizeName));
    this.throttledPids = new Map();
    this.boostedPids = new Set();
    this.qosCaps = new Map(); // normExe -> kbps
    this.lastSnapshot = null;
    this.latestAudit = null;
    this._buffer = '';

    if (this.configPath) {
      this._loadConfig();
    }
    if (this.historyPath) {
      this._loadHistory();
    }
  }

  _loadHistory() {
    try {
      if (!fs.existsSync(this.historyPath)) return;
      const raw = JSON.parse(fs.readFileSync(this.historyPath, 'utf8'));
      if (Array.isArray(raw.incidents)) {
        this.analyzer.incidents = raw.incidents.slice(0, 200);
        this._persistedIncidentCount = this.analyzer.incidents.length;
      }
      if (Array.isArray(raw.savedDiagnostics)) {
        this.savedDiagnostics = raw.savedDiagnostics.slice(0, 60);
      }
    } catch {}
  }

  _saveHistory() {
    if (!this.historyPath) return;
    try {
      fs.mkdirSync(path.dirname(this.historyPath), { recursive: true });
      fs.writeFileSync(this.historyPath, JSON.stringify({
        incidents: this.analyzer.incidents.slice(0, 200),
        savedDiagnostics: this.savedDiagnostics.slice(0, 60)
      }, null, 2), 'utf8');
    } catch {}
  }

  getSavedHistory() {
    return {
      incidents: this.analyzer.incidents,
      savedDiagnostics: this.savedDiagnostics
    };
  }

  saveDiagnosticEntry(entry) {
    if (!entry) return this.savedDiagnostics;
    const item = {
      id: entry.id || `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ts: entry.ts || Date.now(),
      type: entry.type || 'audit',
      title: String(entry.title || 'Diagnóstico'),
      summary: String(entry.summary || ''),
      audit: entry.audit || null,
      bufferbloat: entry.bufferbloat || null,
      aiAnswer: entry.aiAnswer || '',
      aiMessages: Array.isArray(entry.aiMessages) ? entry.aiMessages : [],
      provider: entry.provider || '',
      model: entry.model || ''
    };
    this.savedDiagnostics.unshift(item);
    if (this.savedDiagnostics.length > 60) {
      this.savedDiagnostics.pop();
    }
    this._saveHistory();
    return this.savedDiagnostics;
  }

  deleteSavedDiagnostic(id) {
    this.savedDiagnostics = this.savedDiagnostics.filter(d => d.id !== id);
    this._saveHistory();
    return this.savedDiagnostics;
  }

  clearIncidents() {
    this.analyzer.incidents = [];
    this._persistedIncidentCount = 0;
    this._saveHistory();
    return [];
  }

  markIncidentResolved(id) {
    const inc = this.analyzer.incidents.find(i => i.id === id);
    if (inc) {
      inc.resolved = true;
      this._saveHistory();
    }
    return this.analyzer.incidents;
  }

  _loadConfig() {
    try {
      if (!fs.existsSync(this.configPath)) return;
      const raw = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
      if (raw.target) this.target = String(raw.target);
      if (raw.theme) this.theme = String(raw.theme);
      if (typeof raw.autoPriority === 'boolean') this.autoPriority = raw.autoPriority;
      if (typeof raw.autoHeal === 'boolean') this.autoHeal = raw.autoHeal;
      if (raw.aiConfig && typeof raw.aiConfig === 'object') {
        this.aiConfig = { ...this.aiConfig, ...raw.aiConfig };
      }
      if (Array.isArray(raw.protectedApps)) {
        this.protectedApps = new Set(raw.protectedApps.map(normalizeName).filter(Boolean));
      }
      if (Array.isArray(raw.throttleBlacklist)) {
        this.throttleBlacklist = new Set(raw.throttleBlacklist.map(normalizeName).filter(Boolean));
      }
    } catch {}
  }

  _saveConfig() {
    if (!this.configPath) return;
    try {
      fs.mkdirSync(path.dirname(this.configPath), { recursive: true });
      fs.writeFileSync(this.configPath, JSON.stringify({
        target: this.target,
        theme: this.theme,
        autoPriority: this.autoPriority,
        autoHeal: this.autoHeal,
        aiConfig: this.aiConfig,
        protectedApps: Array.from(this.protectedApps),
        throttleBlacklist: Array.from(this.throttleBlacklist)
      }, null, 2), 'utf8');
    } catch {}
  }

  getRules() {
    return {
      theme: this.theme,
      autoPriority: this.autoPriority,
      autoHeal: this.autoHeal,
      protectedApps: Array.from(this.protectedApps).sort(),
      throttleBlacklist: Array.from(this.throttleBlacklist).sort()
    };
  }

  setTheme(theme) {
    const allowed = new Set(['obsidian', 'commercial', 'midnight', 'paper', 'amber']);
    if (allowed.has(theme)) {
      this.theme = theme;
      this._saveConfig();
    }
    return this.theme;
  }

  setAutoHeal(enabled) {
    this.autoHeal = Boolean(enabled);
    this._saveConfig();
    return this.getRules();
  }

  getAiConfig() {
    return { ...this.aiConfig };
  }

  setAiConfig(cfg) {
    if (cfg && typeof cfg === 'object') {
      this.aiConfig = { ...this.aiConfig, ...cfg };
      this._saveConfig();
    }
    return this.getAiConfig();
  }

  async runDeepAudit() {
    const audit = await collectDeepAudit(this.lastSnapshot);
    if (this.latestBufferbloat) {
      audit.bufferbloat = this.latestBufferbloat;
    }
    this.latestAudit = audit;
    const first = (audit.findings && audit.findings[0]) || null;
    this.saveDiagnosticEntry({
      type: 'audit',
      title: first ? first.titleEs : 'Auditoría de sistema y red',
      summary: `${audit.nicName || (audit.adapters[0] && audit.adapters[0].Name) || 'Red'} · DNS ${audit.dnsLatencyMs} ms`,
      audit
    });
    return audit;
  }

  async benchmarkDns() {
    return benchmarkDnsServers();
  }

  async applyDns(adapterName, servers) {
    return applyDnsServers(adapterName, servers);
  }

  async setQosLimit(nameOrPath, kbps) {
    if (!kbps || Number(kbps) <= 0) {
      const res = await clearProcessQosCap(nameOrPath);
      this.qosCaps.delete(normalizeName(nameOrPath));
      return res;
    }
    const res = await setProcessQosCap(nameOrPath, kbps);
    if (res.ok) {
      this.qosCaps.set(normalizeName(nameOrPath), Number(kbps));
    }
    return res;
  }

  async generateIspReport(lang = 'es') {
    const audit = this.latestAudit || await collectDeepAudit(this.lastSnapshot);
    if (this.latestBufferbloat) audit.bufferbloat = this.latestBufferbloat;
    this.latestAudit = audit;
    return buildIspReport({
      audit,
      snapshot: this.lastSnapshot,
      lang
    });
  }

  async runBufferbloat(onProgress) {
    const result = await runBufferbloatTest({
      target: this.target || '1.1.1.1',
      onProgress
    });
    this.latestBufferbloat = result;
    this.saveDiagnosticEntry({
      type: 'bufferbloat',
      title: `Bufferbloat ${result.grade} (Reposo ${result.idle.medianMs} ms · DL +${result.download.deltaMs} ms · UL +${result.upload.deltaMs} ms)`,
      summary: `↓ ${result.download.mbps} Mbps · ↑ ${result.upload.mbps} Mbps`,
      bufferbloat: result
    });
    return result;
  }

  async detectLocalAi() {
    return detectLocalAi(this.aiConfig.localUrl);
  }

  async diagnoseWithAi({ question, messages, audit, lang }) {
    const res = await runAiDiagnosis({
      ...this.aiConfig,
      question,
      messages,
      audit,
      snapshot: this.lastSnapshot,
      lang
    });
    if (res && res.ok) {
      const firstUser = (res.messages && res.messages.find(m => m.role === 'user')) || null;
      this.saveDiagnosticEntry({
        type: 'ai',
        title: (firstUser && firstUser.content) || question || 'Diagnóstico IA',
        summary: `${this.aiConfig.provider} · ${this.aiConfig.model} (${res.messages.length} msgs)`,
        audit: res.audit,
        aiAnswer: res.answer,
        aiMessages: res.messages,
        provider: this.aiConfig.provider,
        model: this.aiConfig.model
      });
    }
    return res;
  }

  async diagnoseContext({ incidentId = null, pid = null, lang = 'es' }) {
    const snap = this.lastSnapshot;
    const incident = (incidentId && snap && Array.isArray(snap.incidents))
      ? snap.incidents.find(i => i.id === incidentId) || null
      : null;
    const processInfo = (pid && snap && Array.isArray(snap.processes))
      ? snap.processes.find(p => p.pid === Number(pid)) || null
      : null;

    const res = await diagnoseTargetContext({
      incident,
      processInfo,
      snapshot: snap,
      lang
    });
    if (res && res.ok) {
      const first = (res.audit && res.audit.findings && res.audit.findings[0]) || null;
      this.saveDiagnosticEntry({
        type: incident ? 'incident' : 'process',
        title: first ? first.titleEs : 'Diagnóstico contextual',
        summary: incident ? `Pico ${incident.pingMs} ms` : (processInfo ? processInfo.name : 'Sistema'),
        audit: res.audit
      });
    }
    return res;
  }

  async applyFix(fixId) {
    if (!fixId) return { ok: false, detail: 'Missing fixId' };
    if (String(fixId).startsWith('suspend_pid:')) {
      const parts = String(fixId).split(':');
      const pid = Number(parts[1]);
      const name = parts.slice(2).join(':') || String(pid);
      const ok = this.suspendProcess(pid, name);
      return { ok, detail: ok ? `Paused ${name}` : `Could not pause PID ${pid}` };
    }
    if (fixId === 'flush_dns') {
      return this.flushDns();
    }
    if (fixId === 'pause_hogs_and_priority') {
      const res = this.setPriorityMode(true);
      if (this.lastSnapshot && this.lastSnapshot.topSuspect && !this.lastSnapshot.topSuspect.isSystemCritical) {
        this.suspendProcess(this.lastSnapshot.topSuspect.pid, this.lastSnapshot.topSuspect.name);
      }
      return { ok: true, detail: `Priority ON (${res.throttledCount} paused)` };
    }
    if (fixId === 'restore_all') {
      this.setPriorityMode(false);
      return { ok: true, detail: 'All processes restored' };
    }
    return { ok: false, detail: 'Unknown fix' };
  }

  setAutoPriority(enabled) {
    this.autoPriority = Boolean(enabled);
    this._manualOverride = false;
    this._saveConfig();
    return this.getRules();
  }

  addBlacklistApp(name) {
    const norm = normalizeName(name);
    if (!norm) return this.getRules();
    this.protectedApps.delete(norm);
    this.throttleBlacklist.add(norm);
    this._saveConfig();
    return this.getRules();
  }

  removeBlacklistApp(name) {
    const norm = normalizeName(name);
    this.throttleBlacklist.delete(norm);
    this._saveConfig();
    return this.getRules();
  }

  start() {
    if (this.proc) return;
    if (!fs.existsSync(this.agentPath)) {
      this.emit('error', new Error(`Native agent not found at ${this.agentPath}`));
      return;
    }

    this.proc = spawn(this.agentPath, [], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true
    });

    this.proc.stdout.on('data', (chunk) => {
      this._buffer += chunk.toString('utf8');
      const lines = this._buffer.split(/\r?\n/);
      this._buffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const msg = JSON.parse(trimmed);
          if (msg.type === 'sample') {
            const analyzed = this.analyzer.ingest(msg, {
              protectedApps: Array.from(this.protectedApps),
              blacklistApps: Array.from(this.throttleBlacklist)
            });

            if (analyzed.incidents.length !== this._persistedIncidentCount) {
              this._persistedIncidentCount = analyzed.incidents.length;
              this._saveHistory();
            }

            if (this.autoPriority && !this._manualOverride) {
              const hasActiveProtected = analyzed.processes.some(p => this.protectedApps.has(p.normName));
              if (hasActiveProtected && !this.priorityMode) {
                this.setPriorityMode(true, true);
              } else if (!hasActiveProtected && this.priorityMode) {
                this.setPriorityMode(false, true);
              }
            }

            if (this.autoHeal) {
              if (analyzed.status === 'spike' || analyzed.status === 'offline') {
                this._consecutiveSpikes++;
                if (this._consecutiveSpikes >= 2 && (Date.now() - this._lastAutoHealAt > 12000)) {
                  this._lastAutoHealAt = Date.now();
                  if (!this.priorityMode) {
                    this.setPriorityMode(true, true);
                  }
                  if (analyzed.topSuspect && !analyzed.topSuspect.suspended && !analyzed.topSuspect.isSystemCritical) {
                    this.suspendProcess(analyzed.topSuspect.pid, analyzed.topSuspect.name);
                    this.lastAutoHealNote = `Auto-Heal: ${analyzed.topSuspect.name} + Modo Prioridad`;
                  } else {
                    this.lastAutoHealNote = 'Auto-Heal: Modo Prioridad activado';
                  }
                }
              } else {
                this._consecutiveSpikes = 0;
              }
            }

            analyzed.priorityMode = this.priorityMode;
            analyzed.autoPriority = this.autoPriority;
            analyzed.autoHeal = this.autoHeal;
            analyzed.autoHealNote = this.lastAutoHealNote;
            analyzed.throttledPids = Array.from(this.throttledPids.keys());
            analyzed.boostedPids = Array.from(this.boostedPids);
            analyzed.qosCaps = Object.fromEntries(this.qosCaps);
            analyzed.protectedApps = Array.from(this.protectedApps);
            analyzed.throttleBlacklist = Array.from(this.throttleBlacklist);
            this.lastSnapshot = analyzed;

            if (this.priorityMode) {
              this._enforcePriorityOnSample(analyzed);
            }
            this.emit('sample', analyzed);
          } else if (msg.type === 'ack') {
            this.emit('ack', msg);
          }
        } catch {}
      }
    });

    this.proc.stderr.on('data', (chunk) => {
      this.emit('log', chunk.toString('utf8'));
    });

    this.proc.on('exit', (code) => {
      this.proc = null;
      this.emit('exit', code);
    });

    if (this.target !== '1.1.1.1') {
      this.setTarget(this.target);
    }
    this._syncProtectedWithAgent();
  }

  _syncProtectedWithAgent() {
    if (this.protectedApps.size > 0) {
      this.sendCommand(`PROTECTED ${Array.from(this.protectedApps).join(',')}`);
    }
  }

  stop() {
    this.setPriorityMode(false, true);
    if (this.qosCaps.size > 0) {
      clearAllPingDoctorQos().catch(() => {});
      this.qosCaps.clear();
    }
    if (this.proc) {
      try { this.sendCommand('QUIT'); } catch {}
      setTimeout(() => {
        if (this.proc) {
          try { this.proc.kill(); } catch {}
          this.proc = null;
        }
      }, 400);
    }
  }

  sendCommand(cmd) {
    if (this.proc && this.proc.stdin && !this.proc.stdin.destroyed) {
      this.proc.stdin.write(cmd + '\n');
      return true;
    }
    return false;
  }

  setTarget(ip) {
    const clean = String(ip || '').trim();
    if (!clean) return false;
    this.target = clean;
    this._saveConfig();
    return this.sendCommand(`TARGET ${clean}`);
  }

  toggleProtectedApp(name) {
    const norm = normalizeName(name);
    if (!norm) return Array.from(this.protectedApps);
    if (this.protectedApps.has(norm)) {
      this.protectedApps.delete(norm);
    } else {
      this.protectedApps.add(norm);
      this.throttleBlacklist.delete(norm);
    }
    this._saveConfig();
    this._syncProtectedWithAgent();
    return Array.from(this.protectedApps);
  }

  suspendProcess(pid, name) {
    if (!pid || pid <= 4) return false;
    const ok = this.sendCommand(`SUSPEND ${pid}`);
    if (ok) {
      this.throttledPids.set(pid, { name: name || String(pid), mode: 'suspend' });
    }
    return ok;
  }

  resumeProcess(pid) {
    if (!pid || pid <= 4) return false;
    const info = this.throttledPids.get(pid);
    let ok = false;
    if (info && info.mode === 'idle') {
      ok = this.sendCommand(`PRIORITY ${pid} RESTORE`);
    } else {
      ok = this.sendCommand(`RESUME ${pid}`);
    }
    this.throttledPids.delete(pid);
    return ok;
  }

  deprioritizeProcess(pid, name) {
    if (!pid || pid <= 4) return false;
    const ok = this.sendCommand(`PRIORITY ${pid} IDLE`);
    if (ok) {
      this.throttledPids.set(pid, { name: name || String(pid), mode: 'idle' });
    }
    return ok;
  }

  boostProcess(pid) {
    if (!pid || pid <= 4) return false;
    const ok = this.sendCommand(`PRIORITY ${pid} HIGH`);
    if (ok) {
      this.boostedPids.add(pid);
    }
    return ok;
  }

  setPriorityMode(enabled, isAuto = false) {
    if (!isAuto) {
      this._manualOverride = true;
    }
    this.priorityMode = Boolean(enabled);
    if (!this.priorityMode) {
      this.sendCommand('RESTORE_ALL');
      this.throttledPids.clear();
      this.boostedPids.clear();
      return { priorityMode: false, throttledCount: 0, boostedCount: 0 };
    }

    if (this.lastSnapshot) {
      this._enforcePriorityOnSample(this.lastSnapshot);
    }
    return {
      priorityMode: true,
      throttledCount: this.throttledPids.size,
      boostedCount: this.boostedPids.size
    };
  }

  _enforcePriorityOnSample(snapshot) {
    if (!this.priorityMode || !snapshot || !snapshot.processes) return;

    for (const p of snapshot.processes) {
      if (p.isSystemCritical) continue;
      if (this.protectedApps.has(p.normName)) {
        if (!this.boostedPids.has(p.pid)) {
          this.boostProcess(p.pid);
        }
        continue;
      }

      if (this.throttleBlacklist.has(p.normName) && !this.throttledPids.has(p.pid)) {
        this.suspendProcess(p.pid, p.name);
      }
    }
  }

  async flushDns() {
    return new Promise((resolve) => {
      execFile('ipconfig', ['/flushdns'], { windowsHide: true }, (err, stdout, stderr) => {
        resolve({
          ok: !err,
          output: (stdout || stderr || '').trim()
        });
      });
    });
  }
}

module.exports = { PingDoctorEngine };
