'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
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
