'use strict';

async function findInvoice(id) {
  throw new Error(`database not configured in this fixture (id=${id})`);
}

module.exports = { findInvoice };
