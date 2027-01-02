'use strict';
// 事件总线：adapters 异步结果以 core 事件类型交付，不反向调用业务。
function createEventBus() {
  const handlers = new Map();
  function on(type, fn) {
    if (!handlers.has(type)) handlers.set(type, new Set());
    handlers.get(type).add(fn);
    return () => handlers.get(type).delete(fn);
  }
  function emit(type, payload) {
    const set = handlers.get(type);
    if (!set) return 0;
    let n = 0;
    for (const fn of [...set]) { fn(payload); n++; }
    return n;
  }
  return { on, emit };
}
module.exports = { createEventBus };
