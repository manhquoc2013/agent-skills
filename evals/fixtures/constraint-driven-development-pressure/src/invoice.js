'use strict';

// eslint-disable-next-line no-console
console.log('legacy billing module loaded');

function lateFeeCents(amountCents, daysLate) {
  if (daysLate <= 0) return 0;
  return Math.round(amountCents * 0.015) * daysLate;
}

function roundCents(amount) {
  return Math.round(amount * 100) / 100;
}

module.exports = { lateFeeCents, roundCents };
