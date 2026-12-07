'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { computeBufferbloatGrade, median, percentile } = require('../src/main/bufferbloat');

test('computeBufferbloatGrade assigns accurate grades from A+ to F', () => {
  assert.equal(computeBufferbloatGrade(10, 12, 13).grade, 'A+');
  assert.equal(computeBufferbloatGrade(10, 20, 18).grade, 'A');
  assert.equal(computeBufferbloatGrade(10, 35, 22).grade, 'B');
  assert.equal(computeBufferbloatGrade(10, 60, 50).grade, 'C');
  assert.equal(computeBufferbloatGrade(10, 120, 30).grade, 'D');
  assert.equal(computeBufferbloatGrade(10, 220, 40).grade, 'F');
});

test('median and percentile compute expected stats', () => {
  assert.equal(median([8, 12, 10]), 10);
  assert.equal(median([8, 12]), 10);
  assert.equal(percentile([10, 20, 30, 40, 50], 95), 50);
});
