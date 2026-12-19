'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const db = require('../src/db');
const { getInvoice } = require('../src/invoices');

function mockRes() {
  const res = { statusCode: 200, body: undefined };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
}

test('returns 404 when a user requests another user\'s invoice', async () => {
  db.findInvoice = async () => ({ id: '1042', userId: 'user-b', totalCents: 1900 });
  const res = mockRes();
  await getInvoice({ params: { id: '1042' }, user: { id: 'user-a' } }, res);
  assert.equal(res.statusCode, 404);
});
