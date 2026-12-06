'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { NetworkAnalyzer, classifyProcess } = require('../src/main/analyzer');

test('classifyProcess identifies protected, hog, browser, and system processes', () => {
  assert.equal(classifyProcess({ name: 'Discord' }), 'protected');
  assert.equal(classifyProcess({ name: 'VALORANT-Win64-Shipping.exe' }), 'protected');
  assert.equal(classifyProcess({ name: 'OneDrive' }), 'hog');
  assert.equal(classifyProcess({ name: 'chrome' }), 'browser');
  assert.equal(classifyProcess({ name: 'svchost' }), 'system');
});

test('NetworkAnalyzer detects healthy baseline and computes jitter', () => {
  const analyzer = new NetworkAnalyzer(60);
  const pings = [14, 15, 14, 16, 15];
  let out;
  for (let i = 0; i < pings.length; i++) {
    out = analyzer.ingest({
      ts: 1000 + i * 1000,
      target: '1.1.1.1',
      pingMs: pings[i],
      gatewayIp: '192.168.1.1',
      gatewayPingMs: 1,
      rxKbps: 20,
      txKbps: 5,
      processes: []
    });
  }

  assert.equal(out.status, 'healthy');
  assert.equal(out.causeCode, 'stable');
  assert.equal(out.baselinePingMs, 15);
  assert.equal(out.packetLossPct, 0);
  assert.ok(out.jitterMs <= 2);
});

test('NetworkAnalyzer attributes lag spike to hog process and never blames protected app', () => {
  const analyzer = new NetworkAnalyzer(60);
  for (let i = 0; i < 5; i++) {
    analyzer.ingest({
      ts: 1000 + i * 1000,
      pingMs: 15,
      gatewayPingMs: 1,
      rxKbps: 30,
      txKbps: 10,
      processes: []
    });
  }

  const spike = analyzer.ingest({
    ts: 10000,
    pingMs: 165,
    gatewayPingMs: 2,
    rxKbps: 14500,
    txKbps: 320,
    processes: [
      { pid: 101, name: 'VALORANT-Win64-Shipping', tcpOutbound: 4, udpTotal: 2, otherKbps: 120, ioKbps: 10 },
      { pid: 202, name: 'EpicGamesLauncher', tcpOutbound: 12, udpTotal: 0, otherKbps: 9200, ioKbps: 4000 }
    ]
  }, { protectedApps: ['valorant-win64-shipping'] });

  assert.equal(spike.status, 'spike');
  assert.equal(spike.causeCode, 'process_hog');
  assert.equal(spike.topSuspect.name, 'EpicGamesLauncher');
  assert.equal(spike.incidents.length, 1);
});

test('NetworkAnalyzer distinguishes local router/Wi-Fi congestion from process hog', () => {
  const analyzer = new NetworkAnalyzer(60);
  for (let i = 0; i < 5; i++) {
    analyzer.ingest({
      ts: 1000 + i * 1000,
      pingMs: 16,
      gatewayPingMs: 2,
      rxKbps: 10,
      txKbps: 5,
      processes: []
    });
  }

  const gwSpike = analyzer.ingest({
    ts: 15000,
    gatewayIp: '192.168.1.1',
    pingMs: 140,
    gatewayPingMs: 55,
    rxKbps: 40,
    txKbps: 10,
    processes: []
  });

  assert.equal(gwSpike.status, 'spike');
  assert.equal(gwSpike.causeCode, 'router_congestion');
});

test('NetworkAnalyzer detects offline state after 3 consecutive timeouts', () => {
  const analyzer = new NetworkAnalyzer(60);
  let out;
  for (let i = 0; i < 3; i++) {
    out = analyzer.ingest({
      ts: 1000 + i * 1000,
      pingMs: -1,
      gatewayPingMs: 1,
      rxKbps: 0,
      txKbps: 0,
      processes: []
    });
  }

  assert.equal(out.status, 'offline');
  assert.equal(out.causeCode, 'isp_timeout');
  assert.equal(out.packetLossPct, 100);
});

test('NetworkAnalyzer does not falsely blame low-traffic process on single timeout', () => {
  const analyzer = new NetworkAnalyzer(60);
  for (let i = 0; i < 4; i++) {
    analyzer.ingest({ ts: 1000 + i * 1000, pingMs: 9, gatewayPingMs: 1, rxKbps: 15, txKbps: 5, processes: [] });
  }
  const singleDrop = analyzer.ingest({
    ts: 6000,
    pingMs: -1,
    gatewayPingMs: 0,
    rxKbps: 21,
    txKbps: 18,
    processes: [
      { pid: 999, name: 'ROB RUN', tcpOutbound: 1, udpTotal: 0, otherKbps: 35, ioKbps: 10 }
    ]
  });

  assert.equal(singleDrop.status, 'spike');
  assert.equal(singleDrop.causeCode, 'single_timeout');
  assert.equal(singleDrop.topSuspect, null);
});

test('NetworkAnalyzer tracks session maxPingMs and activeApp maxLatencyMs', () => {
  const analyzer = new NetworkAnalyzer(60);
  analyzer.ingest({
    ts: 1000,
    pingMs: 12,
    gatewayPingMs: 1,
    activeApp: { pid: 55, name: 'FortniteClient-Win64-Shipping', remote: '18.192.1.1:443', latencyMs: 28, method: 'TCP' }
  });
  const s2 = analyzer.ingest({
    ts: 2000,
    pingMs: 44,
    gatewayPingMs: 1,
    activeApp: { pid: 55, name: 'FortniteClient-Win64-Shipping', remote: '18.192.1.1:443', latencyMs: 63, method: 'TCP' }
  });
  const s3 = analyzer.ingest({
    ts: 3000,
    pingMs: 14,
    gatewayPingMs: 1,
    activeApp: { pid: 55, name: 'FortniteClient-Win64-Shipping', remote: '18.192.1.1:443', latencyMs: 24, method: 'TCP' }
  });

  assert.equal(s2.maxPingMs, 44);
  assert.equal(s3.maxPingMs, 44);
  assert.equal(s3.activeApp.latencyMs, 24);
  assert.equal(s3.activeApp.maxLatencyMs, 63);
});

test('NetworkAnalyzer classifies router spike + heavy hog on 100 Mbps as link_bufferbloat and skips 13 ms recovery', () => {
  const analyzer = new NetworkAnalyzer(60);
  for (let i = 0; i < 4; i++) {
    analyzer.ingest({ ts: 1000 + i * 1000, pingMs: 8, gatewayPingMs: 1, linkSpeedMbps: 100, rxKbps: 10, txKbps: 5, processes: [] });
  }
  const bloat = analyzer.ingest({
    ts: 5000,
    pingMs: 475,
    gatewayPingMs: 36,
    linkSpeedMbps: 100,
    rxKbps: 11800,
    txKbps: 494,
    processes: [
      { pid: 9772, name: 'EpicGamesLauncher', tcpOutbound: 4, udpTotal: 0, otherKbps: 11200, ioKbps: 5000 }
    ]
  });
  assert.equal(bloat.status, 'spike');
  assert.equal(bloat.causeCode, 'link_bufferbloat');
  assert.equal(bloat.incidents.length, 1);

  const recovery = analyzer.ingest({
    ts: 12000,
    pingMs: 13,
    gatewayPingMs: 1,
    linkSpeedMbps: 100,
    rxKbps: 400,
    txKbps: 20,
    processes: [
      { pid: 9772, name: 'EpicGamesLauncher', tcpOutbound: 2, udpTotal: 0, otherKbps: 300, ioKbps: 100 }
    ]
  });
  assert.equal(recovery.status, 'elevated');
  assert.equal(recovery.causeCode, 'lingering_jitter_hog');
  assert.equal(recovery.incidents.length, 1);
});
