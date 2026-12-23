'use strict';
/* V09 U04 第五轮: 缓存上一版 Setup 兜底的身份/完整性/启动结果校验。
   原 findPreviousSetup 只看目录里有 >1MB 的 .exe 就打开: 任意文件
   改名、截断包、错版本包都会被当上一版安装, 且 shell.openPath
   未 await 未查返回值, 打开失败也报"已打开"并退出。
   现: 下载完成时 setup-fallback 落 sidecar 清单(版本/文件名/大小/
   sha256); 回滚前 verifyPreviousSetup 逐项核对 sidecar 版本=
   previous、文件名纯名、文件非符号链接、大小+sha256 全对、PE
   头 MZ; 任一不符拒绝打开。launchSetup await openPath 并查
   返回的错误字符串, 失败/抛错一律报失败给调用方 fail-closed。 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SIDECAR = 'setup-manifest.json';
const MAX_TOTAL = 320 * 1024 * 1024;

function isVer(v) { return /^\d+\.\d+\.\d+$/.test(String(v || '')); }
function sha256File(p) {
  const h = crypto.createHash('sha256');
  const fd = fs.openSync(p, 'r');
  try {
    const buf = Buffer.alloc(1024 * 1024);
    for (;;) {
      const n = fs.readSync(fd, buf, 0, buf.length, null);
      if (!n) break;
      h.update(buf.subarray(0, n));
    }
  } finally { fs.closeSync(fd); }
  return h.digest('hex');
}

/* sidecar 落盘: 与整包同目录, 原子写+fsync。下载校验通过后调用。 */
function writeSetupSidecar(dir, manifest) {
  const rec = { version: manifest.version, filename: manifest.filename,
    size: manifest.size, sha256: manifest.sha256 };
  const p = path.join(dir, SIDECAR);
  const tmp = p + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeFileSync(fd, JSON.stringify(rec), 'utf8'); fs.fsyncSync(fd); }
  finally { fs.closeSync(fd); }
  fs.renameSync(tmp, p);
  return p;
}

/* 核对缓存 Setup 就是 previous 版且完整。返回 {ok,path,version}
   或 {ok:false,error}; 不抛错, 调用方据此 fail-closed。 */
function verifyPreviousSetup(root, previous) {
  try {
    if (!root || !isVer(previous)) return { ok: false, error: 'bad_previous' };
    const dir = path.join(root, 'setup-download', previous);
    let rec;
    try { rec = JSON.parse(fs.readFileSync(path.join(dir, SIDECAR), 'utf8')); }
    catch (e) { return { ok: false, error: 'sidecar_missing' }; }
    if (!rec || rec.version !== previous) return { ok: false, error: 'version_mismatch' };
    if (!/^[\w.\-]+\.exe$/i.test(String(rec.filename || '')) ||
        String(rec.filename).includes('..'))
      return { ok: false, error: 'bad_filename' };
    if (!Number.isInteger(rec.size) || rec.size <= 1024 * 1024 ||
        rec.size > MAX_TOTAL) return { ok: false, error: 'bad_size' };
    if (!/^[0-9a-f]{64}$/.test(String(rec.sha256 || '')))
      return { ok: false, error: 'bad_sha256' };
    const p = path.join(dir, rec.filename);
    const st = fs.lstatSync(p);
    if (!st.isFile() || st.isSymbolicLink()) return { ok: false, error: 'not_regular_file' };
    if (st.size !== rec.size) return { ok: false, error: 'size_mismatch' };
    const fd = fs.openSync(p, 'r');
    try {
      const head = Buffer.alloc(2);
      if (fs.readSync(fd, head, 0, 2, 0) !== 2 ||
          head[0] !== 0x4d || head[1] !== 0x5a)
        return { ok: false, error: 'not_pe' };
    } finally { fs.closeSync(fd); }
    if (sha256File(p) !== rec.sha256) return { ok: false, error: 'hash_mismatch' };
    return { ok: true, path: p, version: previous, size: rec.size };
  } catch (e) {
    return { ok: false, error: 'verify_exception:' + String(e && e.message || e) };
  }
}

/* 启动安装包并确认结果: Electron shell.openPath 返回 Promise<string>,
   空串=成功, 非空=错误信息。必须 await, 失败不许报已打开。 */
async function launchSetup(openPath, setupPath) {
  try {
    const err = await openPath(setupPath);
    if (err) return { ok: false, error: String(err) };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e && e.message || e) };
  }
}

module.exports = { SIDECAR, writeSetupSidecar, verifyPreviousSetup, launchSetup };
