'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { PingDoctorEngine } = require('../src/main/engine');

test('PingDoctorEngine collects real Windows telemetry and switches target', async () => {
  const engine = new PingDoctorEngine();
  const samples = [];

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      engine.stop();
      reject(new Error('Timed out waiting for live telemetry samples'));
    }, 8000);

    engine.on('error', (err) => {
      clearTimeout(timer);
      engine.stop();
      reject(err);
    });

    engine.on('sample', (s) => {
      samples.push(s);
      if (samples.length === 1) {
        engine.setTarget('8.8.8.8');
      }
      if (samples.length >= 2 && s.target === '8.8.8.8') {
        clearTimeout(timer);
        resolve();
      }
    });

    engine.start();
  });

  const last = samples[samples.length - 1];
  assert.equal(last.target, '8.8.8.8');
  assert.ok(Array.isArray(last.processes));
  assert.ok(typeof last.rxKbps === 'number');
  assert.ok(typeof last.txKbps === 'number');

  const protectedList = engine.toggleProtectedApp('Spotify');
  assert.ok(protectedList.includes('spotify'));

  engine.stop();
});

test('PingDoctorEngine persists saved diagnostics and resolved incidents across restarts', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pingdoctor-hist-'));
  const historyPath = path.join(tmpDir, 'pingdoctor-history.json');

  const e1 = new PingDoctorEngine({ historyPath });
  e1.saveDiagnosticEntry({
    type: 'audit',
    title: 'Test Ethernet 100 Mbps',
    summary: 'Ethernet · DNS 12 ms'
  });
  e1.analyzer.incidents.push({ id: 'inc1', ts: Date.now(), pingMs: 140, resolved: false });
  e1.markIncidentResolved('inc1');

  const e2 = new PingDoctorEngine({ historyPath });
  const loaded = e2.getSavedHistory();
  assert.equal(loaded.savedDiagnostics.length, 1);
  assert.equal(loaded.savedDiagnostics[0].title, 'Test Ethernet 100 Mbps');
  assert.equal(loaded.incidents.length, 1);
  assert.equal(loaded.incidents[0].resolved, true);

  const configPath = path.join(tmpDir, 'pingdoctor-config.json');
  const e3 = new PingDoctorEngine({ configPath });
  assert.equal(e3.setTheme('amber'), 'amber');
  assert.equal(e3.setTheme('invalid_theme'), 'amber');
  const e4 = new PingDoctorEngine({ configPath });
  assert.equal(e4.getRules().theme, 'amber');

  fs.rmSync(tmpDir, { recursive: true, force: true });
});
