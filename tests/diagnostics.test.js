'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluateFindings, parseTracertHops, inspectHostsFile } = require('../src/main/diagnostics');

test('evaluateFindings detects 100 Mbps Ethernet, EEE, slow DNS, and high router hop', () => {
  const audit = {
    adapters: [{ Name: 'Ethernet', LinkSpeed: '100 Mbps', FullDuplex: true }],
    adapterAdvanced: [{ DisplayName: 'Energy-Efficient Ethernet', DisplayValue: 'Enabled' }],
    adapterStats: [{ Name: 'Ethernet', ReceivedPacketErrors: 0, OutboundPacketErrors: 0, ReceivedDiscardedPackets: 0 }],
    dnsLatencyMs: 85,
    windowsServices: [],
    hops: [
      { hop: 1, ip: '192.168.1.1', avgMs: 24 },
      { hop: 2, ip: '10.0.0.1', avgMs: 26 }
    ]
  };

  const findings = evaluateFindings(audit, null);
  const ids = findings.map(f => f.id);
  assert.ok(ids.includes('link_100mbps'));
  assert.ok(ids.includes('eee_enabled'));
  assert.ok(ids.includes('slow_dns'));
  assert.ok(ids.includes('router_hop_high'));
});

test('parseTracertHops extracts hop numbers and average latencies', () => {
  const sampleOut = [
    '  1    <1 ms    <1 ms     1 ms  192.168.1.1',
    '  2     9 ms    10 ms    11 ms  10.20.30.1',
    '  3     *        *        *     Request timed out.'
  ].join('\n');

  const hops = parseTracertHops(sampleOut);
  assert.equal(hops.length, 2);
  assert.equal(hops[0].ip, '192.168.1.1');
  assert.equal(hops[0].avgMs, 0.7);
  assert.equal(hops[1].avgMs, 10);
});

test('inspectHostsFile reads Windows hosts safely', () => {
  const info = inspectHostsFile();
  assert.ok(info.path.endsWith('hosts'));
  assert.ok(typeof info.customEntryCount === 'number');
});
