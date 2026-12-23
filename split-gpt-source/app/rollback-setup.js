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
    if (!id.validPe) return { ok: false, error: 'invalid_pe_version_resource' };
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
function peIdentity(buf) {
  const empty = { validPe: false, fileVersions: [], productNames: [], signed: false };
  try {
    if (!Buffer.isBuffer(buf) || buf.length < 0x100) return empty;
    const pe = buf.readUInt32LE(0x3c);
    if (pe < 0x40 || pe + 24 > buf.length ||
        buf.toString('latin1', pe, pe + 4) !== 'PE\0\0') return empty;
    const sectionCount = buf.readUInt16LE(pe + 6);
    const optionalSize = buf.readUInt16LE(pe + 20);
    if (!sectionCount || sectionCount > 96 || optionalSize < 96) return empty;
    const opt = pe + 24;
    if (opt + optionalSize > buf.length) return empty;
    const magic = buf.readUInt16LE(opt);
    const dd = magic === 0x20b ? 112 : magic === 0x10b ? 96 : 0;
    const numDirsOff = magic === 0x20b ? 108 : magic === 0x10b ? 92 : -1;
    if (!dd || optionalSize < dd + 24 ||
        buf.readUInt32LE(opt + numDirsOff) < 3) return empty;
    const resRva = buf.readUInt32LE(opt + dd + 16);
    const resSize = buf.readUInt32LE(opt + dd + 20);
    const certSize = buf.readUInt32LE(opt + dd + 32 + 4);
    if (!resRva || resSize < 16 || resSize > 16 * 1024 * 1024) return empty;
    const sectionTable = opt + optionalSize;
    if (sectionTable + sectionCount * 40 > buf.length) return empty;
    const sections = [];
    for (let i = 0; i < sectionCount; i++) {
      const p = sectionTable + i * 40;
      sections.push({
        va: buf.readUInt32LE(p + 12),
        virtualSize: buf.readUInt32LE(p + 8),
        rawSize: buf.readUInt32LE(p + 16),
        raw: buf.readUInt32LE(p + 20)
      });
    }
    function rvaOffset(rva, size) {
      if (!Number.isInteger(rva) || !Number.isInteger(size) || rva < 0 || size < 0) return -1;
      for (const sec of sections) {
        const span = Math.max(sec.virtualSize, sec.rawSize);
        const delta = rva - sec.va;
        if (delta >= 0 && delta + size <= sec.rawSize &&
            delta < span && sec.raw + delta + size <= buf.length)
          return sec.raw + delta;
      }
      return -1;
    }
    const root = rvaOffset(resRva, resSize);
    if (root < 0 || root + resSize > buf.length) return empty;
    const limit = root + resSize;
    const fileVersions = new Set(), productNames = new Set();
    function align4(n) { return (n + 3) & ~3; }
    function parseVersionBlock(at, parentEnd, depth) {
      if (depth > 10 || at + 6 > parentEnd) return false;
      const length = buf.readUInt16LE(at);
      const valueLength = buf.readUInt16LE(at + 2);
      const type = buf.readUInt16LE(at + 4);
      const blockEnd = at + length;
      if (length < 6 || blockEnd > parentEnd || (type !== 0 && type !== 1)) return false;
      let p = at + 6, key = '', terminated = false;
      while (p + 1 < blockEnd) {
        const c = buf.readUInt16LE(p); p += 2;
        if (!c) { terminated = true; break; }
        key += String.fromCharCode(c);
        if (key.length > 128) return false;
      }
      if (!terminated) return false;
      if (depth === 0 && key !== 'VS_VERSION_INFO') return false;
      p = align4(p);
      const valueBytes = type === 1 ? valueLength * 2 : valueLength;
      if (p + valueBytes > blockEnd) return false;
      if (type === 1 && depth >= 3 && (key === 'FileVersion' || key === 'ProductName')) {
        const value = buf.toString('utf16le', p, p + valueBytes).replace(/\\0+$/, '').trim();
        if (value) (key === 'FileVersion' ? fileVersions : productNames).add(value);
      }
      p = align4(p + valueBytes);
      while (p + 6 <= blockEnd) {
        const childLength = buf.readUInt16LE(p);
        if (!childLength) break;
        if (p + childLength > blockEnd || !parseVersionBlock(p, blockEnd, depth + 1)) return false;
        p = align4(p + childLength);
      }
      return true;
    }
    const seenDirs = new Set();
    function walkResource(rel, depth, versionBranch) {
      if (depth > 4 || rel < 0 || root + rel + 16 > limit || seenDirs.has(rel)) return false;
      seenDirs.add(rel);
      const at = root + rel;
      const named = buf.readUInt16LE(at + 12), ids = buf.readUInt16LE(at + 14);
      const count = named + ids;
      if (count > 4096 || at + 16 + count * 8 > limit) return false;
      for (let i = 0; i < count; i++) {
        const ep = at + 16 + i * 8;
        const name = buf.readUInt32LE(ep), target = buf.readUInt32LE(ep + 4);
        const id = (name & 0x80000000) ? -1 : (name & 0xffff);
        if (depth === 0 && id !== 16) continue;
        const sub = !!(target & 0x80000000), off = target & 0x7fffffff;
        if (sub) {
          if (!walkResource(off, depth + 1, true)) return false;
        } else if (versionBranch) {
          const de = root + off;
          if (de + 16 > limit) return false;
          const dataRva = buf.readUInt32LE(de), dataSize = buf.readUInt32LE(de + 4);
          if (!dataSize || dataSize > 4 * 1024 * 1024) return false;
          const dataAt = rvaOffset(dataRva, dataSize);
          if (dataAt < 0 || !parseVersionBlock(dataAt, dataAt + dataSize, 0)) return false;
        }
      }
      return true;
    }
    if (!walkResource(0, 0, false) || !fileVersions.size || !productNames.size) return empty;
    return { validPe: true, fileVersions: Array.from(fileVersions),
      productNames: Array.from(productNames), signed: certSize > 0 };
  } catch (e) { return empty; }
}
/* Setup 安装尝试标记: openPath 成功只证明打开, 不证明装完。
   启动前记 attempts, 装完重启 cur===previous 复验通过才清;
   同一 previous 已试 2 次仍没装上, 不再循环打开, fail-closed。 */
const ATTEMPT = 'setup-attempt.json';
function prepareSetupFallback(root, previous) {
  const verified = verifyPreviousSetup(root, previous);
  if (!verified.ok) return verified;
  try {
    const attempt = noteSetupAttempt(root, previous);
    return { ok: true, path: verified.path, version: previous, attempts: attempt.attempts };
  } catch (e) {
    return { ok: false, error: 'setup_attempt_failed:' + String(e && e.message || e) };
  }
}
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

module.exports = { SIDECAR, writeSetupSidecar, verifyPreviousSetup, prepareSetupFallback, launchSetup,
  peIdentity, readSetupAttempt, noteSetupAttempt, clearSetupAttempt };
