'use strict';

const PROTECTED_PROCS = new Set([
  'discord', 'discordptb', 'discordcanary',
  'zoom', 'teams', 'ms-teams', 'slack', 'webex', 'skype',
  'obs64', 'obs32', 'streamlabs obs',
  'valorant-win64-shipping', 'fortniteclient-win64-shipping', 'cs2', 'csgo',
  'r5apex_dx12', 'r5apex', 'overwatch', 'league of legends', 'dota2',
  'rocketleague', 'cod', 'bf2042', 'pubg', 'escapefromtarkov', 'minecraft'
]);

const KNOWN_HOG_PROCS = new Set([
  'onedrive', 'googledrivefs', 'dropbox', 'icloud', 'megasync',
  'epicgameslauncher', 'epicwebhelper', 'battle.net', 'agent',
  'eadesktop', 'eabackgroundservice', 'ubisoftconnect', 'upc',
  'riotclientservices', 'riotclientux',
  'qbittorrent', 'utorrent', 'bittorrent', 'deluge', 'transmission-qt',
  'adobeupdateservice', 'creative cloud', 'ccxprocess', 'armsvc',
  'usoclient', 'tiworker', 'trustedinstaller', 'wuauclt',
  'steamwebhelper', 'idman', 'jdownloader2'
]);

const BROWSER_PROCS = new Set([
  'chrome', 'brave', 'msedge', 'firefox', 'opera', 'vivaldi', 'arc'
]);

const SYSTEM_CRITICAL_PROCS = new Set([
  'system', 'idle', 'smss', 'csrss', 'wininit', 'services', 'lsass',
  'winlogon', 'dwm', 'explorer', 'svchost', 'audiodg', 'fontdrvhost',
  'pingdoctoragent', 'electron', 'node'
]);

function normalizeName(name) {
  return String(name || '').toLowerCase().replace(/\.exe$/i, '').trim();
}

function classifyProcess(proc) {
  const norm = normalizeName(proc.name);
  if (SYSTEM_CRITICAL_PROCS.has(norm)) return 'system';
  if (PROTECTED_PROCS.has(norm)) return 'protected';
  if (KNOWN_HOG_PROCS.has(norm)) return 'hog';
  if (BROWSER_PROCS.has(norm)) return 'browser';
  return 'app';
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

class NetworkAnalyzer {
  constructor(maxHistory = 60) {
    this.maxHistory = maxHistory;
    this.history = [];
    this.incidents = [];
    this._lastSpikeAt = 0;
  }

  ingest(sample, options = {}) {
    const protectedSet = new Set((options.protectedApps || []).map(normalizeName));
    const entry = {
      ts: sample.ts || Date.now(),
      pingMs: typeof sample.pingMs === 'number' ? sample.pingMs : -1,
      gatewayPingMs: typeof sample.gatewayPingMs === 'number' ? sample.gatewayPingMs : -1,
      rxKbps: Number(sample.rxKbps) || 0,
      txKbps: Number(sample.txKbps) || 0
    };

    this.history.push(entry);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    const validPings = this.history.filter(h => h.pingMs >= 0).map(h => h.pingMs);
    const validGw = this.history.filter(h => h.gatewayPingMs >= 0).map(h => h.gatewayPingMs);
    const recentValid = validPings.slice(-30);

    const baselinePingMs = recentValid.length ? Math.round(median(recentValid)) : (entry.pingMs >= 0 ? entry.pingMs : 0);
    const gatewayBaselineMs = validGw.length ? Math.round(median(validGw.slice(-30))) : (entry.gatewayPingMs >= 0 ? entry.gatewayPingMs : 0);

    let jitterSum = 0;
    let jitterCount = 0;
    for (let i = 1; i < validPings.length; i++) {
      jitterSum += Math.abs(validPings[i] - validPings[i - 1]);
      jitterCount++;
    }
    const jitterMs = jitterCount ? Math.round((jitterSum / jitterCount) * 10) / 10 : 0;

    const avgPingMs = validPings.length
      ? Math.round(validPings.reduce((a, b) => a + b, 0) / validPings.length)
      : -1;
    const p95PingMs = validPings.length ? Math.round(percentile(validPings, 95)) : -1;

    const lossCount = this.history.filter(h => h.pingMs < 0).length;
    const packetLossPct = this.history.length
      ? Math.round((lossCount / this.history.length) * 1000) / 10
      : 0;

    // Enrich processes
    const processes = (sample.processes || []).map(p => {
      const norm = normalizeName(p.name);
      const role = protectedSet.has(norm) ? 'protected' : classifyProcess(p);
      const activityScore = Math.round(
        (Number(p.otherKbps) || 0) +
        (Number(p.ioKbps) || 0) * 0.25 +
        (Number(p.tcpOutbound) || 0) * 4
      );
      return {
        ...p,
        normName: norm,
        role,
        activityScore,
        isSystemCritical: role === 'system'
      };
    });

    // Determine health status & root cause
    const recent3 = this.history.slice(-3);
    const consecutiveLoss = recent3.length === 3 && recent3.every(h => h.pingMs < 0);

    const spikeThreshold = Math.max(baselinePingMs + 30, Math.round(baselinePingMs * 1.8), 45);
    const gwSpikeThreshold = Math.max(gatewayBaselineMs + 15, 22);

    const isPingSpike = entry.pingMs >= spikeThreshold && validPings.length >= 4;
    const isSingleLoss = entry.pingMs < 0 && !consecutiveLoss;
    const isGwSpike = entry.gatewayPingMs >= gwSpikeThreshold && validGw.length >= 4;

    let status = 'healthy';
    if (consecutiveLoss) {
      status = 'offline';
    } else if (isPingSpike || isSingleLoss || jitterMs >= 18) {
      status = 'spike';
    } else if (entry.pingMs > baselinePingMs + 15 || jitterMs >= 8 || packetLossPct > 0) {
      status = 'elevated';
    }

    // Suspects: non-system, non-protected processes with network activity
    const suspects = processes
      .filter(p => p.role !== 'system' && p.role !== 'protected' && (p.otherKbps >= 8 || p.tcpOutbound >= 2 || p.role === 'hog'))
      .sort((a, b) => {
        const aBoost = a.role === 'hog' ? 50 : 0;
        const bBoost = b.role === 'hog' ? 50 : 0;
        return (b.activityScore + bBoost) - (a.activityScore + aBoost);
      });

    const topSuspect = suspects[0] || null;
    const heavyTraffic = entry.rxKbps >= 500 || entry.txKbps >= 250;

    let causeCode = 'stable';
    let causeDetail = '';
    if (status === 'offline') {
      causeCode = isGwSpike || entry.gatewayPingMs < 0 ? 'local_disconnect' : 'isp_timeout';
    } else if (status === 'spike' || status === 'elevated') {
      if (isGwSpike) {
        causeCode = 'router_congestion';
        causeDetail = `${sample.gatewayIp || 'Router'} (${entry.gatewayPingMs} ms)`;
      } else if (topSuspect && (heavyTraffic || topSuspect.otherKbps >= 25 || topSuspect.role === 'hog')) {
        causeCode = 'process_hog';
        causeDetail = topSuspect.name;
      } else if (heavyTraffic) {
        causeCode = 'bandwidth_saturation';
        causeDetail = `${Math.round(entry.rxKbps)} KB/s ↓ · ${Math.round(entry.txKbps)} KB/s ↑`;
      } else if (isSingleLoss || packetLossPct > 0) {
        causeCode = 'isp_loss';
      } else {
        causeCode = 'upstream_jitter';
      }
    }

    // Record spike incidents (cooldown 8s)
    if ((status === 'spike' || status === 'offline') && (entry.ts - this._lastSpikeAt > 8000)) {
      this._lastSpikeAt = entry.ts;
      this.incidents.unshift({
        ts: entry.ts,
        pingMs: entry.pingMs,
        gatewayPingMs: entry.gatewayPingMs,
        rxKbps: entry.rxKbps,
        txKbps: entry.txKbps,
        causeCode,
        causeDetail,
        suspectName: topSuspect ? topSuspect.name : null,
        suspectPid: topSuspect ? topSuspect.pid : null
      });
      if (this.incidents.length > 40) {
        this.incidents.pop();
      }
    }

    return {
      ts: entry.ts,
      target: sample.target || '1.1.1.1',
      pingMs: entry.pingMs,
      baselinePingMs,
      avgPingMs,
      p95PingMs,
      jitterMs,
      packetLossPct,
      gatewayIp: sample.gatewayIp || '',
      gatewayPingMs: entry.gatewayPingMs,
      gatewayBaselineMs,
      nicName: sample.nicName || 'Network',
      nicType: sample.nicType || 'Unknown',
      linkSpeedMbps: sample.linkSpeedMbps || 0,
      rxKbps: entry.rxKbps,
      txKbps: entry.txKbps,
      status,
      causeCode,
      causeDetail,
      topSuspect,
      processes,
      history: this.history.slice(-60),
      incidents: this.incidents
    };
  }
}

module.exports = {
  NetworkAnalyzer,
  classifyProcess,
  normalizeName,
  PROTECTED_PROCS,
  KNOWN_HOG_PROCS,
  BROWSER_PROCS,
  SYSTEM_CRITICAL_PROCS
};
