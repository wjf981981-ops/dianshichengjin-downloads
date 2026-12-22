// Cross-platform build (Windows/macOS/Linux): no mkdir/cp shell commands.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
rmSync(join(root, "dist"), { recursive: true, force: true });
const tsc = join(root, "node_modules", "typescript", "bin", "tsc");
const r = spawnSync(process.execPath, [tsc, "-p", join(root, "tsconfig.json")], { stdio: "inherit", cwd: root });
if (r.status !== 0) process.exit(r.status ?? 1);
const out = join(root, "dist", "src", "renderer");
mkdirSync(out, { recursive: true });
cpSync(join(root, "src", "renderer", "index.html"), join(out, "index.html"));
console.log("build ok");
