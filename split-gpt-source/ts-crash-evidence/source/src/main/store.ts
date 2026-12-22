import { createHash } from "node:crypto";
import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readFileSync, renameSync, writeSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * Durable atomic snapshot store (crash recovery).
 * A mutation is acknowledged only after the whole post-state snapshot is
 * fsynced and atomically renamed over the previous one. A crash therefore
 * leaves either the full pre-state or the full post-state on disk, never a
 * half-applied charge/refund/member-credit. The client retries with the
 * same idempotency key: pre-state applies it once, post-state replays it.
 * A corrupt/tampered file is a hard error, never a silent empty start.
 */
export class DurableStore {
  constructor(private readonly file: string) {}
  load(): unknown | undefined {
    if (!existsSync(this.file)) return undefined;
    let parsed: { version?: unknown; sha256?: unknown; payload?: unknown };
    try { parsed = JSON.parse(readFileSync(this.file, "utf8")) as typeof parsed; }
    catch { throw new Error("state_corrupt"); }
    if (parsed.version !== 1 || typeof parsed.sha256 !== "string" || parsed.payload === undefined) {
      throw new Error("state_corrupt");
    }
    const digest = createHash("sha256").update(JSON.stringify(parsed.payload)).digest("hex");
    if (digest !== parsed.sha256) throw new Error("state_corrupt");
    return parsed.payload;
  }
  save(payload: unknown): void {
    const body = JSON.stringify(payload);
    const envelope = JSON.stringify({
      version: 1,
      sha256: createHash("sha256").update(body).digest("hex"),
      payload,
    });
    const dir = dirname(this.file);
    mkdirSync(dir, { recursive: true });
    const tmp = join(dir, `.state-${process.pid}-${Date.now()}.tmp`);
    const fd = openSync(tmp, "w");
    try { writeSync(fd, envelope); fsyncSync(fd); } finally { closeSync(fd); }
    renameSync(tmp, this.file); // atomic replace on POSIX and Windows (MoveFileEx)
    try { const dfd = openSync(dir, "r"); try { fsyncSync(dfd); } finally { closeSync(dfd); } }
    catch { /* directory fsync unsupported on some Windows setups; file fsync already done */ }
  }
}
