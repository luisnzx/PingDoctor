'use strict';

const { spawn, execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const EventEmitter = require('events');
const { NetworkAnalyzer, normalizeName } = require('./analyzer');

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
    this.analyzer = new NetworkAnalyzer(60);
    this.proc = null;
    this.priorityMode = false;
    this.target = options.target || '1.1.1.1';
    this.protectedApps = new Set(options.protectedApps || [
      'discord', 'zoom', 'teams', 'ms-teams',
      'valorant-win64-shipping', 'fortniteclient-win64-shipping', 'cs2', 'r5apex_dx12'
    ]);
    this.throttleBlacklist = new Set(options.throttleBlacklist || [
      'onedrive', 'epicgameslauncher', 'epicwebhelper', 'battle.net', 'agent',
      'eadesktop', 'eabackgroundservice', 'ubisoftconnect', 'upc',
      'qbittorrent', 'utorrent', 'adobeupdateservice', 'creative cloud',
      'ccxprocess', 'googledrivefs', 'dropbox', 'steamwebhelper'
    ]);
    this.throttledPids = new Map(); // pid -> { name, mode: 'suspend' | 'idle' }
    this.boostedPids = new Set();
    this.lastSnapshot = null;
    this._buffer = '';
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
              protectedApps: Array.from(this.protectedApps)
            });
            analyzed.priorityMode = this.priorityMode;
            analyzed.throttledPids = Array.from(this.throttledPids.keys());
            analyzed.boostedPids = Array.from(this.boostedPids);
            analyzed.protectedApps = Array.from(this.protectedApps);
            this.lastSnapshot = analyzed;
            if (this.priorityMode) {
              this._enforcePriorityOnSample(analyzed);
            }
            this.emit('sample', analyzed);
          } else if (msg.type === 'ack') {
            this.emit('ack', msg);
          }
        } catch (err) {
          // Ignore malformed partial line
        }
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
  }

  stop() {
    this.setPriorityMode(false);
    if (this.proc) {
      try {
        this.sendCommand('QUIT');
      } catch {}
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

  setPriorityMode(enabled) {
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
