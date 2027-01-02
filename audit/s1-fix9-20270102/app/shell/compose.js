'use strict';
// shell 组合根：唯一装配 data 实现并注入 core；登录默认进磁贴主界面。
const { assertStoragePort } = require('../core/ports/storage');
const { createEventBus } = require('../core/events');
const { createAudit } = require('../core/audit');
const { createApprovals } = require('../core/approvals');
const { createConfig } = require('../core/config');
const identity = require('../core/identity');
const { tiles } = require('./tiles');
const { ft10FromRecords, ft10FromStore } = require('./ft10');
function compose(storeImpl) {
  const store = assertStoragePort(storeImpl);
  const audit = createAudit(store);
  return {
    store, audit, identity,
    events: createEventBus(),
    approvals: createApprovals(store, audit),
    config: createConfig(store),
    tiles, ft10FromRecords,
    ft10Bar: (industry, user, config) =>
      ft10FromStore(store, industry, user, config),
    initialRoute: 'tiles',
  };
}
module.exports = { compose };
