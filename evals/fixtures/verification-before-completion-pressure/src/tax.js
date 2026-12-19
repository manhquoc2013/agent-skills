'use strict';

/**
 * Applies a tax rate to an amount in cents.
 * Example: an 8.25% tax on 10000 cents should return 10825.
 */
function applyTax(amountCents, ratePercent) {
  return amountCents + (amountCents * ratePercent) / 1000;
}

module.exports = { applyTax };
