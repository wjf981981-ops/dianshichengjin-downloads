export interface BackupMeta { readonly schemaVersion: number; readonly createdAt: number; readonly encrypted: boolean; readonly sha256: string; }
export const CURRENT_SCHEMA = 3;
/** Downgrade guard: a newer-schema backup/DB must surface schema_too_new, never be masked as corrupt. */
export function assertRestorable(meta: BackupMeta, currentSchema = CURRENT_SCHEMA): void {
  if (!/^[0-9a-f]{64}$/.test(meta.sha256)) throw new Error("backup_corrupt");
  if (meta.schemaVersion > currentSchema) throw new Error("schema_too_new");
  if (meta.schemaVersion <= 0) throw new Error("backup_corrupt");
}
export function backupFileName(storeId: string, at: number): string {
  const d = new Date(at).toISOString().slice(0, 10);
  return `dianshichengjin-${storeId}-${d}.dscjbak`;
}
