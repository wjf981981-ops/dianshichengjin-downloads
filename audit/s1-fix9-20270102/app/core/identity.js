'use strict';
// 权限判权唯一入口；没权限模块直接隐藏；总账号不进商家构建。
const { AppError, codes } = require('./errors');
const ROLES = ['owner', 'manager', 'staff'];
function can(user, permission) {
  if (!user || !ROLES.includes(user.role)) return false;
  if (user.role === 'owner') return true;
  return Array.isArray(user.permissions) && user.permissions.includes(permission);
}
function requirePermission(user, permission) {
  if (!can(user, permission)) {
    throw new AppError(codes.PERMISSION_DENIED, 'permission denied: ' + permission);
  }
  return true;
}
function visibleModules(user, modules) {
  return modules.filter((m) => !m.permission || can(user, m.permission));
}
module.exports = { can, requirePermission, visibleModules, ROLES };
