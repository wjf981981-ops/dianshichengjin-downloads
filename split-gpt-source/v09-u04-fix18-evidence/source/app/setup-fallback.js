'use strict';
/* 全量兜底真闭环: Setup 分片清单(setup.json) -> 逐片下载/校验 -> 断点恢复 -> 合并整包校验。
   任一片坏只重下那一片; 整包 sha256 不符绝不交付安装。清单/分片双镜像, 单镜像挂自动切另一镜像。 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
let rbSetup = null;
try { rbSetup = require('./rollback-setup.js'); } catch (e) { rbSetup = null; }

const MAX_TOTAL = 320 * 1024 * 1024;
const MAX_SHARD = 32 * 1024 * 1024;
const MAX_SHARDS = 64;

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function isVer(v) { return /^\d+\.\d+\.\d+$/.test(String(v || '')); }
function cmpVer(a, b) {
  const pa = String(a).split('.').map(x => parseInt(x, 10) || 0);
  const pb = String(b).split('.').map(x => parseInt(x, 10) || 0);
  for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0); }
  return 0;
}
function safeUrl(u) {
  try {
    const x = new URL(String(u || ''));
    if (x.protocol === 'https:') return true;
    return x.protocol === 'http:' && (x.hostname === '127.0.0.1' || x.hostname === 'localhost');
  } catch (e) { return false; }
}

/* 清单校验: 版本/文件名纯名/大小上限/分片数/逐片哈希/分片和=整包/URL 仅 https(本机探针除外) */
function validateSetupManifest(m) {
  if (!m || typeof m !== 'object') return { ok: false, error: '清单不是对象' };
  if (!isVer(m.version)) return { ok: false, error: '版本号不合法' };
  if (!/^[\w.\-]+\.exe$/i.test(String(m.filename || '')) || String(m.filename).includes('..'))
    return { ok: false, error: '安装包文件名不合法' };
  if (!Number.isInteger(m.size) || m.size <= 0 || m.size > MAX_TOTAL) return { ok: false, error: '整包大小不合法' };
  if (!/^[0-9a-f]{64}$/.test(String(m.sha256 || ''))) return { ok: false, error: '整包哈希不合法' };
  if (!Array.isArray(m.shards) || !m.shards.length || m.shards.length > MAX_SHARDS)
    return { ok: false, error: '分片数不合法' };
  const seen = new Set(); let sum = 0;
  for (const s of m.shards) {
    if (!s || !/^[\w.\-]+$/.test(String(s.name || '')) || String(s.name).includes('..'))
      return { ok: false, error: '分片名不合法: ' + (s && s.name) };
    if (seen.has(s.name)) return { ok: false, error: '分片重复: ' + s.name };
    seen.add(s.name);
    if (!Number.isInteger(s.size) || s.size <= 0 || s.size > MAX_SHARD) return { ok: false, error: '分片大小不合法: ' + s.name };
    if (!/^[0-9a-f]{64}$/.test(String(s.sha256 || ''))) return { ok: false, error: '分片哈希不合法: ' + s.name };
    if (!Array.isArray(s.urls) || !s.urls.length || s.urls.length > 4 || !s.urls.every(safeUrl))
      return { ok: false, error: '分片地址不合法: ' + s.name };
    sum += s.size;
  }
  if (sum !== m.size) return { ok: false, error: '分片大小和与整包不符' };
  return { ok: true, version: m.version };
}

async function readBounded(res, max) {
  const len = Number(res.headers && res.headers.get && res.headers.get('content-length'));
  if (Number.isFinite(len) && len > max) throw new Error('响应过大');
  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader(); const chunks = []; let total = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      total += value.length;
      if (total > max) { try { await reader.cancel(); } catch (e) {} throw new Error('响应过大'); }
      chunks.push(Buffer.from(value));
    }
    return Buffer.concat(chunks);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > max) throw new Error('响应过大');
  return buf;
}

/* 镜像资产可下载探针: 只取首字节就取消, 不整包下载; 200/206 才算可下 */
async function probeAsset(url, fetchImpl) {
  const doFetch = fetchImpl || fetch;
  try {
    const res = await doFetch(url, { cache: 'no-store', headers: { Range: 'bytes=0-0' }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) return false;
    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      const first = await reader.read();
      try { await reader.cancel(); } catch (e) {}
      return !first.done && first.value && first.value.length > 0;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > 0;
  } catch (e) { return false; }
}

/* 双镜像查 setup.json, 取版本最高且校验过的; 都没有返回 null(落回下载页) */
async function fetchSetupManifest(urls, fetchImpl) {
  const doFetch = fetchImpl || fetch;
  let best = null;
  for (const url of urls) {
    try {
      const res = await doFetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!res.ok) continue;
      const m = JSON.parse((await readBounded(res, 262144)).toString('utf8'));
      if (!validateSetupManifest(m).ok) continue;
      if (!best || cmpVer(m.version, best.manifest.version) > 0) best = { url, manifest: m };
    } catch (e) { /* 单镜像失败不影响另一镜像 */ }
  }
  return best;
}

function verifyFile(p, size, hash) {
  try {
    const st = fs.lstatSync(p);
    if (!st.isFile() || st.isSymbolicLink() || st.size !== size) return false;
    return sha256(fs.readFileSync(p)) === hash;
  } catch (e) { return false; }
}
function writeAtomic(p, buf) {
  const tmp = p + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeFileSync(fd, buf); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, p);
}

let downloadInFlight = null;
async function downloadSetup(manifest, destDir, fetchImpl, onProgress) {
  if (downloadInFlight) return { ok: false, error: '安装包正在下载中' };
  downloadInFlight = downloadSetupOnce(manifest, destDir, fetchImpl, onProgress)
    .finally(() => { downloadInFlight = null; });
  return downloadInFlight;
}

/* 断点恢复: 已下好且校验过的分片跳过; 坏片删掉重下; 合并后整包校验, 不符删整包不交付 */
async function downloadSetupOnce(manifest, destDir, fetchImpl, onProgress) {
  const v = validateSetupManifest(manifest);
  if (!v.ok) return { ok: false, error: v.error };
  const doFetch = fetchImpl || fetch;
  const dir = path.join(destDir, manifest.version);
  const shardDir = path.join(dir, 'shards');
  fs.mkdirSync(shardDir, { recursive: true });
  const finalPath = path.join(dir, manifest.filename);
  if (verifyFile(finalPath, manifest.size, manifest.sha256)) {
    /* U04 第五轮: 落 sidecar 供回滚兜底核身份/完整性, 写失败不交付 */
    try { if (!rbSetup) throw new Error('rollback-setup missing');
      rbSetup.writeSetupSidecar(dir, manifest); }
    catch (e) { return { ok: false, error: '安装包校验记录写入失败: ' + String(e && e.message || e) }; }
    return { ok: true, path: finalPath, version: manifest.version, resumed: true, downloadedShards: 0 };
  }
  try { fs.unlinkSync(finalPath); } catch (e) {}

  let doneBytes = 0, downloadedShards = 0;
  for (const s of manifest.shards) {
    const p = path.join(shardDir, s.name);
    if (verifyFile(p, s.size, s.sha256)) { doneBytes += s.size; continue; }
    try { fs.unlinkSync(p); } catch (e) {}
    let lastErr = null, got = false;
    for (const url of s.urls) {
      try {
        const res = await doFetch(url, { cache: 'no-store', signal: AbortSignal.timeout(180000) });
        if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + s.name);
        const buf = await readBounded(res, s.size);
        if (buf.length !== s.size) throw new Error('分片大小不符: ' + s.name);
        if (sha256(buf) !== s.sha256) throw new Error('分片哈希不符: ' + s.name);
        writeAtomic(p, buf);
        got = true; downloadedShards++;
        break;
      } catch (e) { lastErr = e; }
    }
    if (!got) return { ok: false, error: String((lastErr && lastErr.message) || lastErr || '分片下载失败'),
      resumable: true, doneBytes, totalBytes: manifest.size };
    doneBytes += s.size;
    if (onProgress) onProgress(Math.round(doneBytes / manifest.size * 100));
  }

  const partPath = finalPath + '.part';
  const hash = crypto.createHash('sha256'); let total = 0;
  const fd = fs.openSync(partPath, 'w');
  try {
    for (const s of manifest.shards) {
      const buf = fs.readFileSync(path.join(shardDir, s.name));
      if (buf.length !== s.size || sha256(buf) !== s.sha256) throw new Error('合并前分片复验失败: ' + s.name);
      fs.writeFileSync(fd, buf); hash.update(buf); total += buf.length;
    }
    fs.fsyncSync(fd);
  } catch (e) {
    try { fs.closeSync(fd); } catch (_) {}
    try { fs.unlinkSync(partPath); } catch (_) {}
    return { ok: false, error: String(e.message || e), resumable: true };
  }
  fs.closeSync(fd);
  if (total !== manifest.size || hash.digest('hex') !== manifest.sha256) {
    try { fs.unlinkSync(partPath); } catch (e) {}
    return { ok: false, error: '整包校验不符，已删除不交付', resumable: true };
  }
  fs.renameSync(partPath, finalPath);
  try { if (!rbSetup) throw new Error('rollback-setup missing');
    rbSetup.writeSetupSidecar(dir, manifest); }
  catch (e) { return { ok: false, error: '安装包校验记录写入失败: ' + String(e && e.message || e) }; }
  return { ok: true, path: finalPath, version: manifest.version, downloadedShards };
}

module.exports = { MAX_TOTAL, MAX_SHARD, sha256, isVer, cmpVer, safeUrl,
  validateSetupManifest, readBounded, probeAsset, fetchSetupManifest, verifyFile, downloadSetup };
