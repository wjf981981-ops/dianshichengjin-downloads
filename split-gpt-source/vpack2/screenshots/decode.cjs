'use strict';
/* node vpack2/screenshots/decode.cjs [out-dir]  -- restores PNGs, verifies sha256 vs SCREENSHOTS.csv */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const out = path.resolve(process.argv[2] || path.join(__dirname, 'png'));
fs.mkdirSync(out, { recursive: true });
const rows = fs.readFileSync(path.join(__dirname, 'SCREENSHOTS.csv'), 'utf8').trim().split('\n').slice(1);
for (const l of rows) { const [name, bytes, sha] = l.split(',');
  const b = Buffer.from(fs.readFileSync(path.join(__dirname, name + '.b64'), 'utf8'), 'base64');
  const ok = b.length === +bytes && crypto.createHash('sha256').update(b).digest('hex') === sha;
  fs.writeFileSync(path.join(out, name), b);
  console.log(name, b.length, ok ? 'SHA256-OK' : 'SHA256-FAIL');
  if (!ok) process.exit(1); }
