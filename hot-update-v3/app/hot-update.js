'use strict';
/* 热更新: 只换界面文件(index.html/waiter.html), 任意旧版直跳最新, 不走增量链。
   清单 hot.json + 每文件 .gz, 解压后 sha256+大小双验, 全验过才切换;
   新版启动没成功加载满2次自动回滚上一版/内置版。主进程/原生模块变更仍走全量安装包兜底。 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const HOT_FILES = { 'index.html': 20 * 1024 * 1024, 'waiter.html': 2 * 1024 * 1024 };

function cmpVer(a, b) {
  const pa = String(a).split('.').map(x => parseInt(x, 10) || 0);
  const pb = String(b).split('.').map(x => parseInt(x, 10) || 0);
  for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0); }
  return 0;
}
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function isVer(v) { return /^\d+\.\d+\.\d+$/.test(String(v || '')); }

/* 清单校验: 版本格式/最低底包/文件白名单/包名纯文件名/哈希格式/大小上限, 任一不过整单拒绝 */
function validateManifest(m, baseVersion, curVersion) {
  if (!m || typeof m !== 'object') return { ok: false, error: '清单不是对象' };
  if (!isVer(m.version)) return { ok: false, error: '清单版本号不合法' };
  if (cmpVer(m.version, curVersion) <= 0) return { ok: false, error: '热更新版不高于当前版' };
  if (cmpVer(m.version, baseVersion) <= 0) return { ok: false, error: '热更新版不高于底包版' };
  if (m.minBase != null) {
    if (!isVer(m.minBase)) return { ok: false, error: 'minBase不合法' };
    if (cmpVer(baseVersion, m.minBase) < 0) return { ok: false, error: '底包太旧, 须先全量升级' };
  }
  if (!Array.isArray(m.files) || !m.files.length) return { ok: false, error: '清单无文件' };
  const seen = new Set();
  for (const f of m.files) {
    if (!f || !Object.prototype.hasOwnProperty.call(HOT_FILES, f.name)) return { ok: false, error: '文件不在白名单: ' + (f && f.name) };
    if (seen.has(f.name)) return { ok: false, error: '文件重复: ' + f.name };
    seen.add(f.name);
    if (!/^[\w.\-]+\.gz$/.test(String(f.gz || '')) || String(f.gz).includes('..')) return { ok: false, error: '包名不合法: ' + f.gz };
    if (!/^[0-9a-f]{64}$/.test(String(f.sha256 || ''))) return { ok: false, error: '哈希不合法: ' + f.name };
    if (!Number.isInteger(f.size) || f.size <= 0 || f.size > HOT_FILES[f.name]) return { ok: false, error: '大小不合法: ' + f.name };
  }
  if (!seen.has('index.html')) return { ok: false, error: '清单缺 index.html' };
  return { ok: true, version: m.version };
}

function markerFile(root) { return path.join(root, 'current.json'); }
function readMarker(root) {
  try { return JSON.parse(fs.readFileSync(markerFile(root), 'utf8')); } catch (e) { return null; }
}
function writeMarker(root, m) {
  fs.mkdirSync(root, { recursive: true });
  const tmp = markerFile(root) + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeFileSync(fd, JSON.stringify(m), 'utf8'); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, markerFile(root));
  try { const dfd = fs.openSync(root, 'r'); try { fs.fsyncSync(dfd); } finally { fs.closeSync(dfd); } } catch (e) {}
}
function validFiles(files) {
  if (!Array.isArray(files) || !files.length) return false;
  const seen = new Set();
  for (const f of files) {
    if (!f || !Object.prototype.hasOwnProperty.call(HOT_FILES, f.name) || seen.has(f.name)) return false;
    seen.add(f.name);
    if (!/^[0-9a-f]{64}$/.test(String(f.sha256 || ''))) return false;
    if (!Number.isInteger(f.size) || f.size <= 0 || f.size > HOT_FILES[f.name]) return false;
  }
  return seen.has('index.html');
}
function hotDir(root, version) { return path.join(root, String(version)); }
function verifyDir(root, version, files) {
  if (!isVer(version) || !validFiles(files)) return false;
  try {
    const dir = hotDir(root, version);
    const dst = fs.lstatSync(dir);
    if (!dst.isDirectory() || dst.isSymbolicLink()) return false;
    if (path.dirname(path.resolve(dir)) !== path.resolve(root)) return false;
    for (const f of files) {
      const p = path.join(dir, f.name);
      const st = fs.lstatSync(p);
      if (!st.isFile() || st.isSymbolicLink() || st.size !== f.size) return false;
      const buf = fs.readFileSync(p);
      if (buf.length !== f.size || sha256(buf) !== f.sha256) return false;
    }
  } catch (e) { return false; }
  return true;
}
function usablePrev(root, prev, baseVersion) {
  return !!(prev && isVer(prev.version) && cmpVer(prev.version, baseVersion) > 0
    && verifyDir(root, prev.version, prev.files)
    && (prev.good || (prev.bootAttempts || 0) < 2));
}

/* 启动时决定用哪版界面: 热版须高于底包且文件哈希复验过;
   未确认好(good=false)的热版每次启动记一次尝试, 满2次没成功加载就回滚。 */
function loadHotState(root, baseVersion) {
  const m = readMarker(root);
  if (!m || !isVer(m.version) || cmpVer(m.version, baseVersion) <= 0) return null;
  if (!verifyDir(root, m.version, m.files)) {
    try { fs.rmSync(hotDir(root, m.version), { recursive: true, force: true }); } catch (e) {}
    if (usablePrev(root, m.previous, baseVersion)) { writeMarker(root, m.previous); return stateOf(root, m.previous); }
    try { fs.unlinkSync(markerFile(root)); } catch (e) {}
    return null;
  }
  if (!m.good) {
    m.bootAttempts = (m.bootAttempts || 0) + 1;
    if (m.bootAttempts >= 2) {
      try { fs.rmSync(hotDir(root, m.version), { recursive: true, force: true }); } catch (e) {}
      if (usablePrev(root, m.previous, baseVersion)) { writeMarker(root, m.previous); return stateOf(root, m.previous); }
      try { fs.unlinkSync(markerFile(root)); } catch (e) {}
      return null;
    }
    writeMarker(root, m);
  }
  return stateOf(root, m);
}
function stateOf(root, m) {
  const dir = hotDir(root, m.version);
  const has = n => m.files.some(f => f.name === n);
  return {
    version: m.version, good: !!m.good,
    indexPath: path.join(dir, 'index.html'),
    waiterPath: has('waiter.html') ? path.join(dir, 'waiter.html') : null
  };
}
function markHotGood(root, version) {
  const m = readMarker(root);
  if (m && m.version === version && !m.good) { m.good = true; m.bootAttempts = 0; writeMarker(root, m); }
}

/* 双镜像查清单, 取版本号最高且校验过的; 都没有/不合法返回 null(不报错, 走原升级路) */
async function readBounded(res, max) {
  const len = Number(res.headers && res.headers.get && res.headers.get('content-length'));
  if (Number.isFinite(len) && len > max) throw new Error('响应过大');
  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader(); const chunks = []; let total = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break;
      total += value.length; if (total > max) { try { await reader.cancel(); } catch (e) {} throw new Error('响应过大'); }
      chunks.push(Buffer.from(value)); }
    return Buffer.concat(chunks);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > max) throw new Error('响应过大');
  return buf;
}
async function fetchHotManifest(urls, baseVersion, curVersion, fetchImpl) {
  const doFetch = fetchImpl || fetch;
  let best = null;
  for (const url of urls) {
    try {
      const res = await doFetch(url + 'hot.json', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!res.ok) continue;
      const m = JSON.parse((await readBounded(res, 65536)).toString('utf8'));
      const v = validateManifest(m, baseVersion, curVersion);
      if (!v.ok) continue;
      if (!best || cmpVer(m.version, best.manifest.version) > 0) best = { url, manifest: m };
    } catch (e) { /* 单镜像失败不影响另一镜像 */ }
  }
  return best;
}

/* 下载并切换: 逐文件下载.gz->解压->验大小+哈希, 全过才落盘改标记; 任一失败不切换、不留半成品标记 */
let downloadInFlight = null;
async function downloadHot(urls, manifest, root, fetchImpl, onProgress, baseVersion, curVersion) {
  if (downloadInFlight) return { ok: false, error: '热更新正在下载中' };
  downloadInFlight = downloadHotOnce(urls, manifest, root, fetchImpl, onProgress, baseVersion, curVersion)
    .finally(() => { downloadInFlight = null; });
  return downloadInFlight;
}
async function downloadHotOnce(urls, manifest, root, fetchImpl, onProgress, baseVersion, curVersion) {
  if (baseVersion && curVersion) {
    const v = validateManifest(manifest, baseVersion, curVersion);
    if (!v.ok) return { ok: false, error: v.error };
  } else if (!manifest || !isVer(manifest.version) || !validFiles(manifest.files)) {
    return { ok: false, error: '清单不合法' };
  }
  const doFetch = fetchImpl || fetch;
  const version = manifest.version;
  const tmpDir = path.join(root, '.tmp-' + version);
  let lastErr = null;
  for (const url of urls) {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
      fs.mkdirSync(tmpDir, { recursive: true });
      let done = 0;
      for (const f of manifest.files) {
        const res = await doFetch(url + f.gz, { cache: 'no-store', signal: AbortSignal.timeout(120000) });
        if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + f.gz);
        const gz = await readBounded(res, HOT_FILES[f.name]);
        const buf = zlib.gunzipSync(gz, { maxOutputLength: HOT_FILES[f.name] });
        if (buf.length !== f.size) throw new Error('大小不符: ' + f.name);
        if (sha256(buf) !== f.sha256) throw new Error('哈希不符: ' + f.name);
        fs.writeFileSync(path.join(tmpDir, f.name), buf);
        done++;
        if (onProgress) onProgress(Math.round(done / manifest.files.length * 100));
      }
      const dest = hotDir(root, version);
      const prev = readMarker(root);
      const oldDir = path.join(root, '.old-' + version);
      fs.rmSync(oldDir, { recursive: true, force: true });
      let movedOld = false;
      try {
        if (fs.existsSync(dest)) { fs.renameSync(dest, oldDir); movedOld = true; }
        fs.renameSync(tmpDir, dest);
        if (!verifyDir(root, version, manifest.files)) throw new Error('落盘复验失败');
        writeMarker(root, {
          version, good: false, bootAttempts: 0,
          files: manifest.files.map(f => ({ name: f.name, sha256: f.sha256, size: f.size })),
          previous: prev && prev.version !== version ? prev : null
        });
      } catch (e) {
        try { fs.rmSync(dest, { recursive: true, force: true }); } catch (_) {}
        if (movedOld) { try { fs.renameSync(oldDir, dest); } catch (_) {} }
        if (prev) { try { writeMarker(root, prev); } catch (_) {} }
        throw e;
      }
      fs.rmSync(oldDir, { recursive: true, force: true });
      return { ok: true, version, source: url };
    } catch (e) {
      lastErr = e;
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
  }
  return { ok: false, error: String((lastErr && lastErr.message) || lastErr || '热更新下载失败') };
}

/* 取消/保存失败时撤销刚切换的热版, 回到上一版或内置版 */
function rollbackHot(root, version) {
  const m = readMarker(root);
  if (!m || m.version !== version) return false;
  try { fs.rmSync(hotDir(root, version), { recursive: true, force: true }); } catch (e) {}
  if (m.previous && isVer(m.previous.version) && verifyDir(root, m.previous.version, m.previous.files)) writeMarker(root, m.previous);
  else { try { fs.unlinkSync(markerFile(root)); } catch (e) {} }
  return true;
}
module.exports = { HOT_FILES, cmpVer, sha256, isVer, validateManifest, validFiles, verifyDir, readBounded, loadHotState, markHotGood, fetchHotManifest, downloadHot, readMarker, rollbackHot };
