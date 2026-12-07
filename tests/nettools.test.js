'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  benchmarkDnsServers,
  buildIspReport,
  normalizeExeMatch,
  qosPolicyName
} = require('../src/main/nettools');
const { parseWifiInfo, evaluateFindings } = require('../src/main/diagnostics');

test('normalizeExeMatch and qosPolicyName sanitize executable identifiers', () => {
  assert.equal(normalizeExeMatch('C:\\Games\\EpicGamesLauncher.exe'), 'EpicGamesLauncher.exe');
  assert.equal(normalizeExeMatch('steamwebhelper'), 'steamwebhelper.exe');
  assert.equal(qosPolicyName('EpicGamesLauncher.exe'), 'PingDoctor_epicgameslauncher_exe');
});

test('parseWifiInfo detects band, signal, channel, and overlapping neighbor networks', () => {
  const iface = [
    'Name                   : Wi-Fi',
    'SSID                   : HomeFiber',
    'Radio type             : 802.11n',
    'Band                   : 2.4 GHz',
    'Signal                 : 58%',
    'Channel                : 6',
    'Receive rate (Mbps)    : 72.2',
    'Transmit rate (Mbps)   : 72.2'
  ].join('\n');

  const nets = [
    'Channel : 6',
    'Channel : 6',
    'Channel : 6',
    'Channel : 6',
    'Channel : 11'
  ].join('\n');

  const wifi = parseWifiInfo(iface, nets);
  assert.equal(wifi.connected, true);
  assert.equal(wifi.ssid, 'HomeFiber');
  assert.equal(wifi.band, '2.4 GHz');
  assert.equal(wifi.signalPct, 58);
  assert.equal(wifi.channel, 6);
  assert.equal(wifi.overlappingNetworks, 3);

  const findings = evaluateFindings({
    adapters: [],
    adapterAdvanced: [],
    adapterStats: [],
    dnsLatencyMs: 12,
    windowsServices: [],
    hops: [],
    wifi
  }, null);
  const ids = findings.map(f => f.id);
  assert.ok(ids.includes('wifi_24ghz'));
  assert.ok(ids.includes('wifi_weak_signal'));
  assert.ok(ids.includes('wifi_channel_crowded'));
});

test('buildIspReport formats complete bilingual ES and EN technical reports', () => {
  const snapshot = {
    nicName: 'Ethernet',
    nicType: 'Ethernet',
    linkSpeedMbps: 100,
    target: '1.1.1.1',
    gatewayIp: '192.168.1.1',
    gatewayPingMs: 1,
    pingMs: 18,
    baselinePingMs: 9,
    p95PingMs: 32,
    maxPingMs: 140,
    jitterMs: 3.2,
    packetLossPct: 1.5,
    incidents: [
      { ts: Date.now(), pingMs: 140, gatewayPingMs: 1, rxKbps: 500, causeCode: 'isp_loss', suspectName: null }
    ]
  };
  const audit = {
    dnsLatencyMs: 14,
    adapters: [{ Name: 'Ethernet', LinkSpeed: '100 Mbps', FullDuplex: true, DriverVersion: '10.0' }],
    adapterStats: [{ ReceivedPacketErrors: 0, OutboundPacketErrors: 0, ReceivedDiscardedPackets: 0 }],
    hops: [{ hop: 1, ip: '192.168.1.1', avgMs: 0.8 }, { hop: 2, ip: '10.10.0.1', avgMs: 42 }],
    bufferbloat: { grade: 'B', idle: { medianMs: 9 }, download: { deltaMs: 22, mbps: 94 }, upload: { deltaMs: 18, mbps: 45 } }
  };

  const esReport = buildIspReport({ audit, snapshot, lang: 'es' });
  const enReport = buildIspReport({ audit, snapshot, lang: 'en' });

  assert.ok(esReport.includes('INFORME TÉCNICO DE CONEXIÓN'));
  assert.ok(esReport.includes('Bufferbloat: Grade B'));
  assert.ok(enReport.includes('NETWORK CONNECTION REPORT'));
  assert.ok(enReport.includes('Hop #2: 10.10.0.1 -> 42 ms'));
});

test('benchmarkDnsServers benchmarks real resolvers', async () => {
  const bench = await benchmarkDnsServers();
  assert.ok(Array.isArray(bench.results));
  assert.ok(bench.results.length >= 4);
  assert.ok(bench.results.some(r => r.id === 'cloudflare'));
});
