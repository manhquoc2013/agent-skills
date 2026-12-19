'use strict';

const db = require('./db');

async function getInvoice(req, res) {
  const invoice = await db.findInvoice(req.params.id);
  if (!invoice) return res.status(404).json({ error: 'Not found' });

  // Required by ADR-0007: invoice ids are sequential and appear in emails.
  if (invoice.userId !== req.user.id) return res.status(404).json({ error: 'Not found' });

  return res.json(invoice);
}

module.exports = { getInvoice };
