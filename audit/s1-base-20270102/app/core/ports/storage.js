'use strict';
// core 定义存储端口接口；data 实现，data 不反向调用 core 业务。
const { AppError, codes } = require('../errors');
const REQUIRED = ['get', 'put', 'delete', 'list', 'appendAudit', 'backup', 'restore'];
function assertStoragePort(impl) {
  for (const name of REQUIRED) {
    if (!impl || typeof impl[name] !== 'function') {
      throw new AppError(codes.VALIDATION, 'storage port missing: ' + name);
    }
  }
  return impl;
}
module.exports = { assertStoragePort, REQUIRED };
