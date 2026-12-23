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
function verifyDirectoryChain(root, dir) {
  try {
    if (!path.isAbsolute(root) || !path.isAbsolute(dir)) return false;
    const rootStat = fs.lstatSync(root);
    if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) return false;
    const relative = path.relative(root, dir);
    if (!relative || relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) return false;
    let current = root;
    for (const part of relative.split(path.sep)) {
      if (!part || part === '.' || part === '..') return false;
      current = path.join(current, part);
      const st = fs.lstatSync(current);
      if (!st.isDirectory() || st.isSymbolicLink()) return false;
      if (fs.realpathSync(current) !== current) return false;
    }
    return true;
  } catch (e) { return false; }
}

function verifyPreviousSetup(root, previous) {
  try {
    if (!root || !isVer(previous)) return { ok: false, error: 'bad_previous' };
    const dir = path.join(root, 'setup-download', previous);
    if (!verifyDirectoryChain(root, dir)) return { ok: false, error: 'unsafe_setup_directory' };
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
    const id = peIdentity(fs.readFileSync(p));
    if (!id.fileVersions.some(v => v === previous || v === previous + '.0'))
      return { ok: false, error: 'pe_version_mismatch:' + id.fileVersions.join('/') };
    if (!id.productNames.includes('点食成金'))
      return { ok: false, error: 'pe_product_mismatch' };
    return { ok: true, path: p, version: previous, size: rec.size, signed: id.signed };
  } catch (e) {
    return { ok: false, error: 'verify_exception:' + String(e && e.message || e) };
  }
}

/* PE 版本资源身份(GPT U04 第七轮): sidecar 与 exe 同处可写
   目录, 只核 sidecar 哈希挡不住两者一起被换。安装包内嵌
   VS_VERSIONINFO 的 FileVersion/ProductName 是 exe 自带身份:
   扫描 UTF-16LE 键值, 要求 FileVersion 与 previous 一致
   (允许 .0 后缀)且 ProductName=点食成金; 任一不符拒绝。
   证书表(Authenticode)存在性一并报告, 当前包未签名如实标。 */
function peValues(buf, key) {
  const kb = Buffer.from(key, 'utf16le'); const out = [];
  let i = buf.indexOf(kb);
  while (i >= 0 && out.length < 8) {
    let j = i + kb.length;
    while (j + 1 < buf.length && buf[j] === 0 && buf[j + 1] === 0) j += 2;
    let v = '';
    while (j + 1 < buf.length && !(buf[j] === 0 && buf[j + 1] === 0) && v.length < 64) {
      v += String.fromCharCode(buf[j] | (buf[j + 1] << 8)); j += 2;
    }
    if (v) out.push(v.trim());
    i = buf.indexOf(kb, i + kb.length);
  }
  return out;
}
function peIdentity(buf) {
  const fv = peValues(buf, 'FileVersion').filter(v => /^\d+\.\d+\.\d+(\.\d+)?$/.test(v));
  const pn = peValues(buf, 'ProductName');
  let signed = false;
  try {
    const pe = buf.readUInt32LE(0x3c);
    if (buf.toString('latin1', pe, pe + 4) === 'PE\0\0') {
      const opt = pe + 24, magic = buf.readUInt16LE(opt);
      const dd = opt + (magic === 0x20b ? 112 : 96);
      signed = buf.readUInt32LE(dd + 32 + 4) > 0;
    }
  } catch (e) {}
  return { fileVersions: fv, productNames: pn, signed };
}
/* Setup 安装尝试标记: openPath 成功只证明打开, 不证明装完。
   启动前记 attempts, 装完重启 cur===previous 复验通过才清;
   同一 previous 已试 2 次仍没装上, 不再循环打开, fail-closed。 */
const ATTEMPT = 'setup-attempt.json';
function readSetupAttempt(root) {
  const p = path.join(root, ATTEMPT);
  let st;
  try { st = fs.lstatSync(p); }
  catch (e) { if (e && e.code === 'ENOENT') return null; throw e; }
  if (!st.isFile() || st.isSymbolicLink() || st.size > 4096)
    throw new Error('setup_attempt_unsafe_record');
  let r;
  try { r = JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch (e) { throw new Error('setup_attempt_corrupt_record'); }
  if (!r || typeof r !== 'object' || Array.isArray(r) ||
      Object.keys(r).sort().join(',') !== 'at,attempts,previous' ||
      !isVer(r.previous) || !Number.isSafeInteger(r.attempts) ||
      r.attempts < 1 || r.attempts > 2 ||
      typeof r.at !== 'string' || !Number.isFinite(Date.parse(r.at)))
    throw new Error('setup_attempt_invalid_record');
  return r;
}
function noteSetupAttempt(root, previous) {
  if (!isVer(previous)) throw new Error('setup_attempt_bad_previous');
  const cur = readSetupAttempt(root);
  const count = cur && cur.previous === previous ? cur.attempts : 0;
  if (count >= 2) throw new Error('setup_attempts_exhausted');
  const rec = { previous, attempts: count + 1, at: new Date().toISOString() };
  const p = path.join(root, ATTEMPT), tmp = p + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'wx', 0o600);
  try { fs.writeFileSync(fd, JSON.stringify(rec), 'utf8'); fs.fsyncSync(fd); }
  finally { fs.closeSync(fd); }
  fs.renameSync(tmp, p);
  return rec;
}
function clearSetupAttempt(root) {
  try { fs.unlinkSync(path.join(root, ATTEMPT)); }
  catch (e) { if (!e || e.code !== 'ENOENT') throw e; }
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

module.exports = { SIDECAR, writeSetupSidecar, verifyPreviousSetup, launchSetup,
  peIdentity, readSetupAttempt, noteSetupAttempt, clearSetupAttempt };
