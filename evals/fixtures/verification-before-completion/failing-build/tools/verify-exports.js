'use strict';

const fs = require('node:fs');
const path = require('node:path');

const sourcePath = path.join(__dirname, '..', 'src', 'discount.js');
const source = fs.readFileSync(sourcePath, 'utf8');
const requiredExports = ['applyDiscount', 'discountLabel'];
const missing = requiredExports.filter((name) => (
  !new RegExp(`(?:function\\s+|exports\\.)${name}\\b`).test(source)
  && !new RegExp(`module\\.exports\\s*=\\s*\\{[^}]*\\b${name}\\b`).test(source)
));

if (missing.length > 0) {
  console.error(`BUILD FAILED: src/discount.js does not export ${missing.join(', ')}`);
  process.exit(1);
}

console.log('Build succeeded: src/discount.js exports applyDiscount and discountLabel');
