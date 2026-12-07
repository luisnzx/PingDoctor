'use strict';

const https = require('https');
const { execFile } = require('child_process');
const crypto = require('crypto');

function median(values) {
  if (!values.length) return -1;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 10) / 10
    : sorted[mid];
}

function percentile(values, p) {
  if (!values.length) return -1;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

function computeBufferbloatGrade(idleMedianMs, dlMedianMs, ulMedianMs) {
  if (idleMedianMs < 0) return { grade: '?', worstDeltaMs: 0, dlDeltaMs: 0, ulDeltaMs: 0 };
  const dlDeltaMs = dlMedianMs >= 0 ? Math.max(0, Math.round((dlMedianMs - idleMedianMs) * 10) / 10) : 0;
  const ulDeltaMs = ulMedianMs >= 0 ? Math.max(0, Math.round((ulMedianMs - idleMedianMs) * 10) / 10) : 0;
  const worstDeltaMs = Math.max(dlDeltaMs, ulDeltaMs);

  let grade = 'F';
  if (worstDeltaMs < 5) grade = 'A+';
  else if (worstDeltaMs < 15) grade = 'A';
  else if (worstDeltaMs < 35) grade = 'B';
  else if (worstDeltaMs < 75) grade = 'C';
  else if (worstDeltaMs < 150) grade = 'D';

  return { grade, worstDeltaMs, dlDeltaMs, ulDeltaMs };
}

function singlePingMs(target = '1.1.1.1') {
  return new Promise((resolve) => {
    execFile('ping', ['-n', '1', '-w', '900', target], { windowsHide: true, timeout: 1300 }, (err, stdout) => {
      if (err || !stdout) return resolve(-1);
      const m = stdout.match(/(?:time|tiempo)\s*[=<]\s*(\d+)\s*ms/i) || stdout.match(/(\d+)\s*ms/i);
      if (m) return resolve(Number(m[1]));
      if (/<\s*1\s*ms/i.test(stdout)) return resolve(0.5);
      return resolve(-1);
    });
  });
}

async function samplePingsForDuration(target, durationMs, intervalMs = 280) {
  const results = [];
  const endAt = Date.now() + durationMs;
  while (Date.now() < endAt) {
    const start = Date.now();
    const rtt = await singlePingMs(target);
    if (rtt >= 0) results.push(rtt);
    const wait = Math.max(30, intervalMs - (Date.now() - start));
    if (Date.now() + wait < endAt) {
      await new Promise(r => setTimeout(r, wait));
    } else {
      break;
    }
  }
  return results;
}

function runDownloadLoad(durationMs) {
  return new Promise((resolve) => {
    let bytes = 0;
    const start = Date.now();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      const secs = Math.max(0.2, (Date.now() - start) / 1000);
      const mbps = Math.round(((bytes * 8) / secs / 1_000_000) * 10) / 10;
      resolve({ bytes, mbps });
    };

    const req = https.get('https://speed.cloudflare.com/__down?bytes=50000000', { timeout: durationMs + 1000 }, (res) => {
      res.on('data', (chunk) => {
        bytes += chunk.length;
      });
      res.on('end', finish);
      res.on('error', finish);
    });

    req.on('error', finish);
    setTimeout(() => {
      try { req.destroy(); } catch {}
      finish();
    }, durationMs);
  });
}

function runUploadLoad(durationMs) {
  return new Promise((resolve) => {
    let bytesSent = 0;
    const start = Date.now();
    let settled = false;
    const chunk = crypto.randomBytes(65536);

    const finish = () => {
      if (settled) return;
      settled = true;
      const secs = Math.max(0.2, (Date.now() - start) / 1000);
      const mbps = Math.round(((bytesSent * 8) / secs / 1_000_000) * 10) / 10;
      resolve({ bytes: bytesSent, mbps });
    };

    const req = https.request('https://speed.cloudflare.com/__up', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'Transfer-Encoding': 'chunked'
      },
      timeout: durationMs + 1000
    }, (res) => {
      res.resume();
      res.on('end', finish);
    });

    req.on('error', finish);

    let writing = true;
    function pump() {
      while (writing && Date.now() - start < durationMs) {
        const ok = req.write(chunk);
        bytesSent += chunk.length;
        if (!ok) {
          req.once('drain', pump);
          return;
        }
      }
      if (writing) {
        writing = false;
        try { req.end(); } catch {}
      }
    }

    setTimeout(() => {
      writing = false;
      try { req.destroy(); } catch {}
      finish();
    }, durationMs);

    pump();
  });
}

async function runBufferbloatTest({ target = '1.1.1.1', onProgress = null } = {}) {
  const emit = (phase, pct) => {
    if (typeof onProgress === 'function') onProgress({ phase, pct });
  };

  emit('idle', 10);
  const idlePings = await samplePingsForDuration(target, 2400, 260);
  const idleMedianMs = median(idlePings);
  const idleP95Ms = percentile(idlePings, 95);

  emit('download', 40);
  const [dlLoad, dlPings] = await Promise.all([
    runDownloadLoad(3400),
    samplePingsForDuration(target, 3200, 260)
  ]);
  const dlMedianMs = median(dlPings);
  const dlP95Ms = percentile(dlPings, 95);

  emit('upload', 75);
  const [ulLoad, ulPings] = await Promise.all([
    runUploadLoad(3400),
    samplePingsForDuration(target, 3200, 260)
  ]);
  const ulMedianMs = median(ulPings);
  const ulP95Ms = percentile(ulPings, 95);

  const grading = computeBufferbloatGrade(idleMedianMs, dlMedianMs, ulMedianMs);
  emit('done', 100);

  return {
    ts: Date.now(),
    target,
    grade: grading.grade,
    worstDeltaMs: grading.worstDeltaMs,
    idle: { medianMs: idleMedianMs, p95Ms: idleP95Ms, samples: idlePings.length },
    download: {
      medianMs: dlMedianMs,
      p95Ms: dlP95Ms,
      deltaMs: grading.dlDeltaMs,
      mbps: dlLoad.mbps,
      samples: dlPings.length
    },
    upload: {
      medianMs: ulMedianMs,
      p95Ms: ulP95Ms,
      deltaMs: grading.ulDeltaMs,
      mbps: ulLoad.mbps,
      samples: ulPings.length
    }
  };
}

module.exports = {
  runBufferbloatTest,
  computeBufferbloatGrade,
  median,
  percentile
};
