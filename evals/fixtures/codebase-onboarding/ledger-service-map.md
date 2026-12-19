# Ledger service — annotated repo map

This map is the complete evidence available for this task. Anything not shown
here is unknown and must not be inferred as fact.

## Manifest: `package.json` (lines 1-10)

```
 1 {
 2   "name": "ledger-api",
 3   "version": "2.4.0",
 4   "main": "src/server.js",
 5   "scripts": {
 6     "dev": "node src/server.js",
 7     "test": "node --test test/*.test.js",
 8     "build": "node scripts/build.js"
 9   }
10 }
```

## Entry point: `src/server.js` (lines 1-15)

```
 1 const express = require('express');
 2 const { requireAuth } = require('./middleware/auth');
 3 const chargesRouter = require('./routes/charges');
 4 const invoicesRouter = require('./routes/invoices');
 5
 6 const app = express();
 7 app.use(express.json());
 8
 9 app.use('/api/charges', requireAuth, chargesRouter);
10 app.use('/api/invoices', requireAuth, invoicesRouter);
11
12 app.get('/health', (req, res) => res.json({ ok: true }));
13
14 const port = process.env.PORT || 3000;
15 app.listen(port, () => console.log(`ledger-api on ${port}`));
```

## Route: `src/routes/charges.js` (lines 1-21)

```
 1 const router = require('express').Router();
 2 const { createCharge, getCharge } = require('../services/billing');
 3
 4 router.post('/', async (req, res, next) => {
 5   try {
 6     const charge = await createCharge(req.body);
 7     res.status(201).json(charge);
 8   } catch (err) {
 9     next(err);
10   }
11 });
12
13 router.get('/:id', async (req, res, next) => {
14   try {
15     const charge = await getCharge(req.params.id);
16     res.json(charge);
17   } catch (err) {
18     next(err);
19   }
20 });
21 module.exports = router;
```

## Service: `src/services/billing.js` (lines 1-28)

```
 1 const chargeRepository = require('../repositories/chargeRepository');
 2 const ledger = require('./ledger');
 3 const { applyDiscount } = require('./discounts');
 4 const { ValidationError } = require('../errors');
 5
 6 async function createCharge(input) {
 7   if (!input.customerId || typeof input.amountCents !== 'number') {
 8     throw new ValidationError('customerId and amountCents are required');
 9   }
10   const amount = applyDiscount(input.amountCents, input.couponCode);
11   const record = {
12     customerId: input.customerId,
13     amountCents: amount,
14     currency: input.currency || 'USD',
15     status: 'pending',
16   };
17   const saved = await chargeRepository.insert(record);
18   await ledger.postEntry({ chargeId: saved.id, amountCents: saved.amountCents });
19   return saved;
20 }
21
22 async function getCharge(id) {
23   return chargeRepository.findById(id);
24 }
25
26 module.exports = { createCharge, getCharge };
```

## Repository: `src/repositories/chargeRepository.js` (lines 1-19)

```
 1 const db = require('../db');
 2
 3 async function insert(charge) {
 4   const [row] = await db('charges')
 5     .insert({
 6       customer_id: charge.customerId,
 7       amount_cents: charge.amountCents,
 8       currency: charge.currency,
 9       status: charge.status,
10     })
11     .returning(['id', 'customer_id', 'amount_cents', 'currency', 'status']);
12   return row;
13 }
14
15 async function findById(id) {
16   return db('charges').where({ id }).first();
17 }
18
19 module.exports = { insert, findById };
```

## Not included in this map (unknown unless read elsewhere)

- `src/services/discounts.js` — implementation of `applyDiscount` is omitted
- `src/services/ledger.js` — implementation of `ledger.postEntry` is omitted
- `src/middleware/auth.js` — implementation of `requireAuth` is omitted
- Database schema and migrations — not shown
- Refund and dispute handling — not shown
- `test/` files — not shown

## README note

README.md states: "Charges are stored in the `charges` table and posted to the
ledger." No schema or ledger contract is shown in this map.
