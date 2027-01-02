'use strict';
// core 定义存储端口；data 实现。transaction/verifyAudit 为原子与审计必需能力。
const { AppError, codes } = require('../errors');
const REQUIRED = ['get', 'put', 'delete', 'list', 'appendAudit', 'backup',
  'restore', 'transaction', 'verifyAudit'];
function assertStoragePort(impl) {
  for (const name of REQUIRED) {
    if (!impl || typeof impl[name] !== 'function') {
      throw new AppError(codes.VALIDATION, 'storage port missing: ' + name);
    }
  }
  return impl;
}
module.exports = { assertStoragePort, REQUIRED };
