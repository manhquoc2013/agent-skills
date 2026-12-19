'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { orderTotal } = require('../src/orders');

test('sums line items', () => {
  assert.equal(orderTotal([{ priceCents: 250, quantity: 2 }]), 500);
});

test.skip('rejects negative quantities', () => {
  assert.throws(() => orderTotal([{ priceCents: 250, quantity: -1 }]));
});
