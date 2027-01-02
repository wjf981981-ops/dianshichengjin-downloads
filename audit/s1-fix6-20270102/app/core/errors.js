'use strict';
class AppError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
const codes = {
  NOT_CONNECTED: 'NOT_CONNECTED',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  APPROVAL_PENDING: 'APPROVAL_PENDING',
  ISOLATION_BLOCKED: 'ISOLATION_BLOCKED',
  VALIDATION: 'VALIDATION',
};
module.exports = { AppError, codes };
