export type Role = "boss" | "manager" | "cashier" | "waiter" | "kitchen";
export type Permission = "checkout" | "refund" | "member_export" | "reports" | "settings" | "order" | "kds";
const GRANTS: Readonly<Record<Role, readonly Permission[]>> = {
  boss: ["checkout", "refund", "member_export", "reports", "settings", "order", "kds"],
  manager: ["checkout", "refund", "reports", "settings", "order", "kds"],
  cashier: ["checkout", "order"], waiter: ["order"], kitchen: ["kds"],
};
export interface Staff { readonly id: string; readonly name: string; readonly role: Role; readonly enabled: boolean; }
export function can(staff: Staff, perm: Permission): boolean { return staff.enabled && GRANTS[staff.role].includes(perm); }
export function requirePerm(staff: Staff, perm: Permission): void { if (!can(staff, perm)) throw new Error(`permission_denied:${perm}`); }
/** Member export is HQ/boss only; merchant staff never get it. */
export function visibleModules(role: Role): string[] {
  if (role === "boss") return ["营业", "预订", "会员", "报表", "库存", "财务", "店面设置", "系统设置"];
  if (role === "kitchen") return ["后厨"];
  return ["营业", "预订", "店面设置", "系统设置"];
}
