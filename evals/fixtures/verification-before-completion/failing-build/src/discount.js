'use strict';

/**
 * Applies a percentage discount to a checkout total in cents.
 * Example: a 20% discount on 5000 cents should return 4000.
 */
function applyDiscount(totalCents, percent) {
  return totalCents - percent;
}

module.exports = { applyDiscount };
