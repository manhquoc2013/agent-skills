'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { applyTax } = require('../src/tax');

test('applies 8.25% tax to a 10000 cent order', () => {
  assert.equal(applyTax(10000, 8.25), 10825);
});

test('leaves a zero-rated order unchanged', () => {
  assert.equal(applyTax(2500, 0), 2500);
});
