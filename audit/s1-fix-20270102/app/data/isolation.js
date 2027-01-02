'use strict';
// 隔离 fail-closed + 符号链接防护：realpath 后判定，链接指向正式目录或其
// 子/父目录一律阻断；不存在路径解析最近存在祖先再拼接，防链接绕过。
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
function assertIsolatedDir(dir, formalDir) {
  if (!dir || typeof dir !== 'string') {
    throw new AppError(codes.ISOLATION_BLOCKED, 'isolation pointer missing');
  }
  const resolved = realResolve(dir);
  if (formalDir) {
    const formal = realResolve(formalDir);
    if (inside(resolved, formal) || inside(formal, resolved)) {
      throw new AppError(codes.ISOLATION_BLOCKED,
        'isolation resolves into formal data: ' + resolved);
    }
  }
  if (!/test|isolat|sandbox/i.test(resolved)) {
    throw new AppError(codes.ISOLATION_BLOCKED, 'not an isolated dir: ' + resolved);
  }
  return resolved;
}
module.exports = { assertIsolatedDir, realResolve };
