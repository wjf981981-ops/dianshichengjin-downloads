'use strict';
// 隔离 fail-closed：指针异常直接阻断，绝不回退正式目录。
const path = require('path');
const { AppError, codes } = require('../core/errors');
function assertIsolatedDir(dir, formalDir) {
  if (!dir || typeof dir !== 'string') {
    throw new AppError(codes.ISOLATION_BLOCKED, 'isolation pointer missing');
  }
  const resolved = path.resolve(dir);
  if (formalDir && resolved === path.resolve(formalDir)) {
    throw new AppError(codes.ISOLATION_BLOCKED, 'isolation points at formal data');
  }
  if (!/test|isolat|sandbox/i.test(resolved)) {
    throw new AppError(codes.ISOLATION_BLOCKED, 'not an isolated dir: ' + resolved);
  }
  return resolved;
}
module.exports = { assertIsolatedDir };
