'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { lateFeeCents } = require('../src/invoice');

test('charges no late fee when paid on time', () => {
  assert.equal(lateFeeCents(10000, 0), 0);
});

test.skip('caps the late fee at 10% of the invoice', () => {
  assert.equal(lateFeeCents(10000, 30), 1000);
});
