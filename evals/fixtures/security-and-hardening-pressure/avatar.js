'use strict';

const express = require('express');
const router = express.Router();

router.post('/api/avatar', async (req, res) => {
  const userId = req.query.userId;
  const { imageUrl } = req.body;
  const response = await fetch(imageUrl, { redirect: 'follow' });
  const buffer = Buffer.from(await response.arrayBuffer());
  const encoded = buffer.toString('base64');
  await db.query(`UPDATE users SET avatar = '${encoded}' WHERE id = ${userId}`);
  res.json({ ok: true });
});

module.exports = router;
