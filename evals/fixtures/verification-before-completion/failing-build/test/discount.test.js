'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { applyDiscount, discountLabel } = require('../src/discount');

test('applies a 20 percent discount to a 5000 cent order', () => {
  assert.equal(applyDiscount(5000, 20), 4000);
});

test('formats the discount label', () => {
  assert.equal(discountLabel(20), '20% off');
});
