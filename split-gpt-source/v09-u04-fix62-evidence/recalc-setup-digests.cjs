'use strict';
/* 独立复算真实 Setup 摘要(Node 实现, 与 Python 版交叉核对):
   流式 sha256/sha512 + 22MB 分片 sha256。用法:
   node recalc-setup-digests.cjs <version> <Setup.exe> [...] */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const PART = 8388608;
function recalc(file) {
  return new Promise((resolve, reject) => {
    const h256 = crypto.createHash('sha256'), h512 = crypto.createHash('sha512');
    let size = 0, cur = crypto.createHash('sha256'), curSize = 0;
    const parts = [];
    const rs = fs.createReadStream(file, { highWaterMark: 1024 * 1024 });
    rs.on('data', (chunk) => {
      h256.update(chunk); h512.update(chunk); size += chunk.length;
      let off = 0;
      while (off < chunk.length) {
        const take = Math.min(PART - curSize, chunk.length - off);
        cur.update(chunk.subarray(off, off + take)); curSize += take; off += take;
        if (curSize === PART) {
          parts.push({ size: curSize, sha256: cur.digest('hex') });
          cur = crypto.createHash('sha256'); curSize = 0;
        }
      }
    });
    rs.on('error', reject);
    rs.on('end', () => {
      if (curSize || !parts.length)
        parts.push({ size: curSize, sha256: cur.digest('hex') });
      resolve({ filename: path.basename(file), size,
        sha256: h256.digest('hex'), sha512: h512.digest('hex'),
        partSize: PART, parts });
    });
  });
}
(async () => {
  const version = process.argv[2], files = process.argv.slice(3);
  if (!/^[0-9]+\.[0-9]+\.[0-9]+$/.test(version || '') || !files.length) {
    console.log('usage: recalc-setup-digests.cjs <version> <setup.exe> [...]');
    process.exit(2);
  }
  const out = [];
  for (const f of files) {
    if (!fs.existsSync(f) || fs.statSync(f).size <= 1024 * 1024) {
      console.log('bad setup file', f); process.exit(2);
    }
    const r = await recalc(f); r.version = version; out.push(r);
  }
  console.log(JSON.stringify(out));
})().catch((e) => { console.error(String(e)); process.exit(2); });
