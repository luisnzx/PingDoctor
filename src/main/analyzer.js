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
  'pingdoctoragent', 'pingdoctor', 'electron', 'node'
]);

function normalizeName(name) {
  return String(name || '').toLowerCase().replace(/\.exe$/i, '').trim();
}

function classifyProcess(proc, customBlacklist = null) {
  const norm = normalizeName(proc.name);
  if (SYSTEM_CRITICAL_PROCS.has(norm)) return 'system';
  if (PROTECTED_PROCS.has(norm)) return 'protected';
  if (KNOWN_HOG_PROCS.has(norm) || (customBlacklist && customBlacklist.has(norm))) return 'hog';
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
    this.sessionMaxPingMs = -1;
    this.sessionMinPingMs = -1;
    this.activeAppMaxByName = new Map();
  }

  ingest(sample, options = {}) {
    const protectedSet = new Set((options.protectedApps || []).map(normalizeName));
    const blacklistSet = new Set((options.blacklistApps || []).map(normalizeName));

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

    if (entry.pingMs >= 0) {
      if (this.sessionMaxPingMs < 0 || entry.pingMs > this.sessionMaxPingMs) {
        this.sessionMaxPingMs = entry.pingMs;
      }
      if (this.sessionMinPingMs < 0 || entry.pingMs < this.sessionMinPingMs) {
        this.sessionMinPingMs = entry.pingMs;
      }
    }

    let activeApp = sample.activeApp || null;
    if (activeApp && activeApp.name) {
      const appKey = normalizeName(activeApp.name);
      const lat = typeof activeApp.latencyMs === 'number' ? activeApp.latencyMs : -1;
      const prevMax = this.activeAppMaxByName.has(appKey) ? this.activeAppMaxByName.get(appKey) : -1;
      const nextMax = lat >= 0 ? Math.max(prevMax, lat) : prevMax;
      if (nextMax >= 0) {
        this.activeAppMaxByName.set(appKey, nextMax);
      }
      activeApp = {
        ...activeApp,
        maxLatencyMs: nextMax
      };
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

    const processes = (sample.processes || []).map(p => {
      const norm = normalizeName(p.name);
      const role = protectedSet.has(norm) ? 'protected' : classifyProcess(p, blacklistSet);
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

    const recent3 = this.history.slice(-3);
    const consecutiveLoss = recent3.length === 3 && recent3.every(h => h.pingMs < 0);

    const spikeThreshold = Math.max(baselinePingMs + 30, Math.round(baselinePingMs * 1.8), 45);
    const gwSpikeThreshold = Math.max(gatewayBaselineMs + 15, 22);

    const isPingSpike = entry.pingMs >= spikeThreshold && validPings.length >= 4;
    const isSingleLoss = entry.pingMs < 0 && !consecutiveLoss;
    const isGwSpike = entry.gatewayPingMs >= gwSpikeThreshold && validGw.length >= 4;

    const linkCapacityKbps = (sample.linkSpeedMbps > 0)
      ? (sample.linkSpeedMbps * 1000) / 8
      : 12500;
    const isLinkSaturated = (entry.rxKbps + entry.txKbps) >= Math.max(800, linkCapacityKbps * 0.45);
    const heavyTraffic = entry.rxKbps >= 350 || entry.txKbps >= 150;

    // Suspects require actual outbound sockets AND meaningful network activity
    const suspects = processes
      .filter(p =>
        p.role !== 'system' &&
        p.role !== 'protected' &&
        (p.tcpOutbound > 0 || p.udpTotal > 0) &&
        (p.otherKbps >= 250 || (heavyTraffic && (p.otherKbps >= 40 || p.role === 'hog')))
      )
      .sort((a, b) => {
        const aBoost = a.role === 'hog' ? 100 : 0;
        const bBoost = b.role === 'hog' ? 100 : 0;
        return (b.activityScore + bBoost) - (a.activityScore + aBoost);
      });

    const topSuspect = suspects[0] || null;

    let status = 'healthy';
    if (consecutiveLoss) {
      status = 'offline';
    } else if (isPingSpike || isSingleLoss) {
      status = 'spike';
    } else if ((entry.pingMs >= 0 && entry.pingMs > baselinePingMs + 15 && validPings.length >= 4) || jitterMs >= 8 || packetLossPct >= 5) {
      status = 'elevated';
    }

    let causeCode = 'stable';
    let causeDetail = '';
    if (status === 'offline') {
      causeCode = isGwSpike || entry.gatewayPingMs < 0 ? 'local_disconnect' : 'isp_timeout';
    } else if (isSingleLoss) {
      if (isGwSpike && isLinkSaturated && topSuspect) {
        causeCode = 'link_bufferbloat';
        causeDetail = `${topSuspect.name} (${Math.round(entry.rxKbps)} KB/s ↓ · Gw ${entry.gatewayPingMs} ms)`;
      } else if (isGwSpike) {
        causeCode = 'router_congestion';
        causeDetail = `${sample.gatewayIp || 'Router'} (${entry.gatewayPingMs} ms)`;
      } else if (topSuspect && heavyTraffic) {
        causeCode = 'process_hog';
        causeDetail = topSuspect.name;
      } else {
        causeCode = 'single_timeout';
      }
    } else if (status === 'spike') {
      if (isGwSpike && (isLinkSaturated || (topSuspect && heavyTraffic))) {
        causeCode = 'link_bufferbloat';
        causeDetail = topSuspect
          ? `${topSuspect.name} (${Math.round(entry.rxKbps)} KB/s ↓ · Gw ${entry.gatewayPingMs} ms)`
          : `${Math.round(entry.rxKbps)} KB/s ↓ · Gw ${entry.gatewayPingMs} ms`;
      } else if (isGwSpike) {
        causeCode = 'router_congestion';
        causeDetail = `${sample.gatewayIp || 'Router'} (${entry.gatewayPingMs} ms)`;
      } else if (topSuspect) {
        causeCode = 'process_hog';
        causeDetail = topSuspect.name;
      } else if (heavyTraffic) {
        causeCode = 'bandwidth_saturation';
        causeDetail = `${Math.round(entry.rxKbps)} KB/s ↓ · ${Math.round(entry.txKbps)} KB/s ↑`;
      } else {
        causeCode = 'upstream_jitter';
      }
    } else if (status === 'elevated') {
      if (topSuspect) {
        causeCode = 'lingering_jitter_hog';
        causeDetail = topSuspect.name;
      } else if (packetLossPct >= 5) {
        causeCode = 'isp_loss';
      } else {
        causeCode = 'upstream_jitter';
      }
    }

    // Only log actual spikes / timeouts / offline transitions (never lingering recovery jitter at 13 ms)
    const shouldLogIncident = (consecutiveLoss || isPingSpike || isSingleLoss || isGwSpike);
    if (shouldLogIncident && (this._lastSpikeAt === 0 || entry.ts - this._lastSpikeAt > 6000)) {
      this._lastSpikeAt = entry.ts;
      this.incidents.unshift({
        id: `${entry.ts}_${this.incidents.length}`,
        ts: entry.ts,
        pingMs: entry.pingMs,
        baselinePingMs,
        gatewayPingMs: entry.gatewayPingMs,
        linkSpeedMbps: sample.linkSpeedMbps || 0,
        rxKbps: entry.rxKbps,
        txKbps: entry.txKbps,
        causeCode,
        causeDetail,
        suspectName: topSuspect ? topSuspect.name : null,
        suspectPid: topSuspect ? topSuspect.pid : null,
        suspectRole: topSuspect ? topSuspect.role : null,
        activeAppName: activeApp ? activeApp.name : null,
        activeAppLatencyMs: activeApp ? activeApp.latencyMs : -1,
        resolved: false
      });
      if (this.incidents.length > 200) {
        this.incidents.pop();
      }
      this._lastAddedIncidentId = this.incidents[0].id;
    }

    return {
      ts: entry.ts,
      target: sample.target || '1.1.1.1',
      pingMs: entry.pingMs,
      baselinePingMs,
      avgPingMs,
      p95PingMs,
      maxPingMs: this.sessionMaxPingMs,
      minPingMs: this.sessionMinPingMs,
      jitterMs,
      packetLossPct,
      gatewayIp: sample.gatewayIp || '',
      gatewayPingMs: entry.gatewayPingMs,
      gatewayBaselineMs,
      nicName: sample.nicName || 'Network',
      nicType: sample.nicType || 'Unknown',
      linkSpeedMbps: sample.linkSpeedMbps || 0,
      linkDegraded: Boolean(sample.nicType === 'Ethernet' && sample.linkSpeedMbps > 0 && sample.linkSpeedMbps <= 100),
      rxKbps: entry.rxKbps,
      txKbps: entry.txKbps,
      activeApp,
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
