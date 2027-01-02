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
const { createOrders } = require('../domain/orders');
const { createPayments } = require('../domain/payments');
const { createRefunds } = require('../domain/refunds');
function compose(storeImpl, ports) {
  const store = assertStoragePort(storeImpl);
  const audit = createAudit(store);
  const orders = createOrders(store);
  return {
    store, audit, identity,
    events: createEventBus(),
    approvals: createApprovals(store, audit),
    config: createConfig(store),
    tiles, ft10FromRecords, orders,
    payments: createPayments(store, orders,
      ports && ports.paymentChannel),
    refunds: createRefunds(store),
    ft10Bar: (industry, user, config) =>
      ft10FromStore(store, industry, user, config),
    initialRoute: 'tiles',
  };
}
module.exports = { compose };
