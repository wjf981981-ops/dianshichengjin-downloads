'use strict';
// 隔离 fail-closed：先 realpath 再判定。白名单落在真实路径上：
// 1) 传 allowedRoots 时 resolved 必须位于某个真实白名单根内；
// 2) 未传时真实路径须含完整隔离段（test/isolation/sandbox/dscj-test*），
//    子串命中不算（contest/latest/production-test-data 均阻断）。
// 与正式目录重叠（互为父子）一律阻断，符号链接指向正式目录同样阻断。
const fs = require('fs');
const path = require('path');
const { AppError, codes } = require('../core/errors');
function realResolve(p) {
  const abs = path.resolve(p);
  let cur = abs; const rest = [];
  while (!fs.existsSync(cur)) {
    rest.unshift(path.basename(cur));
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  let real = cur;
  try { real = fs.realpathSync(cur); } catch { /* 保持原路径 */ }
  return rest.length ? path.join(real, ...rest) : real;
}
function inside(child, parent) {
  return child === parent || child.startsWith(parent + path.sep);
}
const SEG = /^(dscj-test|test|isolation|sandbox)([-_].*)?$/i;
function assertIsolatedDir(dir, formalDir, allowedRoots) {
  if (!dir || typeof dir !== 'string') {
    throw new AppError(codes.ISOLATION_BLOCKED, 'isolation pointer missing');
  }
  const resolved = realResolve(dir);
  if (resolved === path.parse(resolved).root) {
    throw new AppError(codes.ISOLATION_BLOCKED, 'isolation root blocked');
  }
  if (formalDir) {
    const formal = realResolve(formalDir);
    if (inside(resolved, formal) || inside(formal, resolved)) {
      throw new AppError(codes.ISOLATION_BLOCKED,
        'isolation resolves into formal data: ' + resolved);
    }
  }
  if (Array.isArray(allowedRoots) && allowedRoots.length) {
    const ok = allowedRoots.some((r) => inside(resolved, realResolve(r)));
    if (!ok) {
      throw new AppError(codes.ISOLATION_BLOCKED,
        'not in isolation whitelist: ' + resolved);
    }
    return resolved;
  }
  if (!resolved.split(path.sep).some((seg) => SEG.test(seg))) {
    throw new AppError(codes.ISOLATION_BLOCKED,
      'not an isolated dir: ' + resolved);
  }
  return resolved;
}
module.exports = { assertIsolatedDir, realResolve, inside };
