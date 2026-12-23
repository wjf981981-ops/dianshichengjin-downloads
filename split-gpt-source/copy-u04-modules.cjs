'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const REQUIRED = Object.freeze([
  'rollback-deferred.js',
  'rollback-guard.js',
  'rollback-helper.js',
  'rollback-manifest.js',
  'rollback-setup.js',
  'setup-fallback.js'
]);

function hashFile(file) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(file, 'r');
  try {
    const buf = Buffer.alloc(1024 * 1024);
    for (;;) {
      const n = fs.readSync(fd, buf, 0, buf.length, null);
      if (!n) break;
      hash.update(buf.subarray(0, n));
    }
  } finally { fs.closeSync(fd); }
  return hash.digest('hex');
}

/* Validate the complete U04 source set before copying anything. */
function copyU04Modules(sourceDir, appDir) {
  const source = path.resolve(sourceDir);
  const target = path.resolve(appDir);
  const srcStat = fs.lstatSync(source);
  const dstStat = fs.lstatSync(target);
  if (!srcStat.isDirectory() || srcStat.isSymbolicLink() ||
      !dstStat.isDirectory() || dstStat.isSymbolicLink()) {
    throw new Error('unsafe_u04_copy_root');
  }
  const plan = REQUIRED.map(name => {
    const from = path.join(source, name);
    const to = path.join(target, name);
    let st;
    try { st = fs.lstatSync(from); }
    catch (e) { throw new Error('missing_or_unsafe_u04_module:' + name); }
    if (!st.isFile() || st.isSymbolicLink()) throw new Error('missing_or_unsafe_u04_module:' + name);
    return { name, from, to, size: st.size, sha256: hashFile(from) };
  });
  for (const item of plan) {
    fs.copyFileSync(item.from, item.to);
    const st = fs.lstatSync(item.to);
    if (!st.isFile() || st.isSymbolicLink() || st.size !== item.size ||
        hashFile(item.to) !== item.sha256) {
      throw new Error('u04_copy_verify_failed:' + item.name);
    }
  }
  return plan.map(({ name, size, sha256 }) => ({ name, size, sha256 }));
}

module.exports = { REQUIRED, copyU04Modules };
