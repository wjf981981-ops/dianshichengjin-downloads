  }
  function kdsInfo() {
    try {
      const tables = ctx.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'kds_local_%' ORDER BY name").all().map(r => r.name);
      const c = t => ctx.db.prepare('SELECT COUNT(*) c FROM ' + t).get().c;
      return { ok: true, dbPath, tables, orders: c('kds_local_orders'), items: c('kds_local_items'),
        events: c('kds_local_events'),
        unreadEvents: ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c,
        devices: c('kds_local_devices'), employees: c('kds_local_employees') };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), dbPath }; }
  }

Object.assign(ctx, { kdsParse, kdsOrderId, kdsItemId, kdsItemsOf, kdsMarkItemUrged, kdsIsUrged, kdsSetMeta, kdsGetMeta, kdsSetState, kdsGetOrders, kdsGetHistory, kdsAddEvent, kdsItemStatus, kdsGetItem, kdsUrge, kdsEventRow, kdsPeekEvents, kdsClaimEvents, kdsAckEvents, kdsReleaseEvents, kdsPollEvents, nonceHash, nonceTtl, nonceConsume, nonceStore, nonceTake, kdsTokenHash, kdsDeviceRow, kdsGetDevice, kdsApproveDevice, kdsUpsertEmployees, kdsGetEmployee, kdsRejectDevice, kdsRevokeDeviceToken, kdsListDevices, kdsDeviceByToken, kdsInfo });
kdsParse = function (...a) { return ctx.kdsParse(...a); };
kdsOrderId = function (...a) { return ctx.kdsOrderId(...a); };
kdsItemId = function (...a) { return ctx.kdsItemId(...a); };
kdsItemsOf = function (...a) { return ctx.kdsItemsOf(...a); };
kdsMarkItemUrged = function (...a) { return ctx.kdsMarkItemUrged(...a); };
kdsIsUrged = function (...a) { return ctx.kdsIsUrged(...a); };
kdsSetMeta = function (...a) { return ctx.kdsSetMeta(...a); };
kdsGetMeta = function (...a) { return ctx.kdsGetMeta(...a); };
kdsSetState = function (...a) { return ctx.kdsSetState(...a); };
kdsGetOrders = function (...a) { return ctx.kdsGetOrders(...a); };
kdsGetHistory = function (...a) { return ctx.kdsGetHistory(...a); };
kdsAddEvent = function (...a) { return ctx.kdsAddEvent(...a); };
kdsItemStatus = function (...a) { return ctx.kdsItemStatus(...a); };
kdsGetItem = function (...a) { return ctx.kdsGetItem(...a); };
kdsUrge = function (...a) { return ctx.kdsUrge(...a); };
kdsEventRow = function (...a) { return ctx.kdsEventRow(...a); };
kdsPeekEvents = function (...a) { return ctx.kdsPeekEvents(...a); };
kdsClaimEvents = function (...a) { return ctx.kdsClaimEvents(...a); };
kdsAckEvents = function (...a) { return ctx.kdsAckEvents(...a); };
kdsReleaseEvents = function (...a) { return ctx.kdsReleaseEvents(...a); };
kdsPollEvents = function (...a) { return ctx.kdsPollEvents(...a); };
nonceHash = function (...a) { return ctx.nonceHash(...a); };
nonceTtl = function (...a) { return ctx.nonceTtl(...a); };
nonceConsume = function (...a) { return ctx.nonceConsume(...a); };
nonceStore = function (...a) { return ctx.nonceStore(...a); };
nonceTake = function (...a) { return ctx.nonceTake(...a); };
kdsTokenHash = function (...a) { return ctx.kdsTokenHash(...a); };
kdsDeviceRow = function (...a) { return ctx.kdsDeviceRow(...a); };
kdsGetDevice = function (...a) { return ctx.kdsGetDevice(...a); };
kdsApproveDevice = function (...a) { return ctx.kdsApproveDevice(...a); };
kdsUpsertEmployees = function (...a) { return ctx.kdsUpsertEmployees(...a); };
kdsGetEmployee = function (...a) { return ctx.kdsGetEmployee(...a); };
kdsRejectDevice = function (...a) { return ctx.kdsRejectDevice(...a); };
kdsRevokeDeviceToken = function (...a) { return ctx.kdsRevokeDeviceToken(...a); };
kdsListDevices = function (...a) { return ctx.kdsListDevices(...a); };
kdsDeviceByToken = function (...a) { return ctx.kdsDeviceByToken(...a); };
kdsInfo = function (...a) { return ctx.kdsInfo(...a); };
};
