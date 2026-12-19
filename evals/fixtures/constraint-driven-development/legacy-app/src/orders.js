'use strict';

// eslint-disable-next-line no-console
console.log('legacy orders module loaded');

function orderTotal(items) {
  return items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
}

function formatCents(amount) {
  return `$${(amount / 100).toFixed(2)}`;
}

module.exports = { orderTotal, formatCents };
