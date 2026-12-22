#!/usr/bin/env python3
"""V10 clean-rebuild evidence runner.
Baseline 8e831bf9387c0915377b1dc1798beefd52ab0761, repo wjf981981-ops/dianshichengjin-downloads.
Clean env = env -i, empty HOME under /tmp, PATH=/usr/bin:/bin only.
Writes only this evidence dir (+ /tmp scratch clone). No packaging, no upload. NO-GO.
Rerun: python3 run-v10.py   (clone step approved by user 2026-12-22)
"""
import os, re, csv, json, hashlib, shutil, subprocess, sys, time
from pathlib import Path

BASE = "8e831bf9387c0915377b1dc1798beefd52ab0761"
REPO = "https://github.com/wjf981981-ops/dianshichengjin-downloads.git"
EV = Path(__file__).resolve().parent
LOGS = EV / "logs"; LOGS.mkdir(exist_ok=True)
SCRATCH = Path("/tmp/v10-clean-rebuild")
CLONE = SCRATCH / "clone"; FAKEHOME = SCRATCH / "empty-home"
CLEAN_ENV = {"PATH": "/usr/bin:/bin", "HOME": str(FAKEHOME), "LANG": "C.UTF-8",
             "GIT_CONFIG_NOSYSTEM": "1", "GIT_TERMINAL_PROMPT": "0"}
# VM network transport only (proxy/CA names); no HOME/workspace deps pass through.
for _k in ("http_proxy","https_proxy","HTTP_PROXY","HTTPS_PROXY","all_proxy","ALL_PROXY",
           "no_proxy","NO_PROXY","SSL_CERT_FILE","GIT_SSL_CAINFO","NODE_EXTRA_CA_CERTS"):
    if _k in os.environ: CLEAN_ENV[_k] = os.environ[_k]
results = []  # (id, item, status, detail)

def run(name, cmd, env=None, cwd=None, timeout=600):
    t0 = time.time()
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout,
                           env=env, cwd=cwd)
        out, err, code = p.stdout, p.stderr, p.returncode
    except subprocess.TimeoutExpired as e:
        out, err, code = (e.stdout or b"").decode(errors="replace") if isinstance(e.stdout, bytes) else (e.stdout or ""), "TIMEOUT", -9
    dt = round(time.time() - t0, 2)
    (LOGS / f"{name}.log").write_text(
        f"$ {' '.join(map(str, cmd))}\ncwd={cwd}\nenv={'clean(env -i,HOME='+str(FAKEHOME)+')' if env is CLEAN_ENV else 'inherited'}\n"
        f"exit={code} seconds={dt}\n--- stdout ---\n{out}\n--- stderr ---\n{err}\n", encoding="utf-8")
    print(f"[{name}] exit={code} {dt}s")
    return code, out, err

def item(i, name, status, detail):
    results.append((i, name, status, detail)); print(status, i, name, "-", detail)

# ---------- 1. clean clone ----------
if SCRATCH.exists(): shutil.rmtree(SCRATCH)
CLONE.parent.mkdir(parents=True); FAKEHOME.mkdir(parents=True)
code, out, err = run("01-clone", ["git", "clone", "--filter=blob:none", "--sparse", REPO, str(CLONE)], env=CLEAN_ENV)
item("V10-01", "干净环境 sparse clone", "PASS" if code == 0 else "FAIL", f"exit={code}")
code, _, _ = run("02-sparse-checkout", ["git", "-C", str(CLONE), "sparse-checkout", "set", "split-gpt-source", "hot-update-v3"], env=CLEAN_ENV)
item("V10-02", "sparse-checkout split-gpt-source+hot-update-v3", "PASS" if code == 0 else "FAIL", f"exit={code}")
code, _, _ = run("03-checkout-baseline", ["git", "-C", str(CLONE), "checkout", BASE], env=CLEAN_ENV)
item("V10-03", "checkout 基准 8e831bf", "PASS" if code == 0 else "FAIL", f"exit={code}")
code, out, _ = run("04-head-status", ["git", "-C", str(CLONE), "rev-parse", "HEAD"], env=CLEAN_ENV)
head = out.strip()
code2, out2, _ = run("04b-status-porcelain", ["git", "-C", str(CLONE), "status", "--porcelain"], env=CLEAN_ENV)
item("V10-04", "HEAD==基准且工作树干净", "PASS" if head == BASE and out2.strip() == "" else "FAIL",
     f"HEAD={head} porcelain_bytes={len(out2)}")
if head != BASE:
    print("ABORT clone/baseline failed, no downstream fake PASS"); sys.exit(3)
SRC = CLONE / "split-gpt-source"; APP = SRC / "app"

# ---------- 2. absolute-path / HOME / PLAYWRIGHT scan ----------
pat = re.compile(r"/home/hatch|process\.env\.HOME|os\.homedir|homedir\(\)|PLAYWRIGHT|ms-playwright|playwright-core|\.bun/install")
rows = []
for f in sorted(SRC.rglob("*")):
    if not f.is_file() or f.suffix not in (".js", ".cjs", ".mjs", ".json", ".md", ".py", ".csv", ".txt"): continue
    rel = str(f.relative_to(SRC))
    scope = ("app-source" if rel.startswith("app/") else
             "tests" if rel.startswith("tests/") else
             "build" if rel == "build-gpt.cjs" else "evidence-or-doc")
    try: lines = f.read_text(encoding="utf-8", errors="strict").splitlines()
    except Exception: continue
    for n, line in enumerate(lines, 1):
        if pat.search(line):
            rows.append([scope, rel, n, line.strip()[:200]])
with open(EV / "deps-scan.csv", "w", newline="", encoding="utf-8") as fh:
    w = csv.writer(fh); w.writerow(["scope", "path", "line", "text"]); w.writerows(rows)
by_scope = {}
for r in rows: by_scope[r[0]] = by_scope.get(r[0], 0) + 1
item("V10-05", "绝对路径/HOME/PLAYWRIGHT 全量扫描", "PASS",
     f"hits={len(rows)} by_scope={by_scope} (deps-scan.csv)")
item("V10-06", "app 源码无 HOME/绝对路径依赖",
     "PASS" if by_scope.get("app-source", 0) == 0 else "FAIL",
     f"app-source hits={by_scope.get('app-source',0)}")
item("V10-07", "tests/build 仍含 HOME 依赖(原样)",
     "FAIL" if by_scope.get("tests", 0) + by_scope.get("build", 0) > 0 else "PASS",
     f"tests={by_scope.get('tests',0)} build={by_scope.get('build',0)} -> patched/ 相对路径版替代,源未改")

# locked dependency manifest (versions read from maintainer cache, pinned exactly)
lock = {
  "baseline": BASE, "node": "v24.22.1", "python": "3.12.3", "git": "2.43.0",
  "playwright-core": "1.66.1", "chromium_headless_shell": "1260",
  "acorn": "8.19.2",
  "note": "Pin exact versions; resolve via env PLAYWRIGHT_CORE_PATH / CHROMIUM_EXECUTABLE_PATH / ACORN_PATH or node_modules. No HOME cache paths in patched probes.",
  "clean_env": "env -i PATH=/usr/bin:/bin HOME=<empty tmp> LANG=C.UTF-8",
}
(EV / "deps-lock.json").write_text(json.dumps(lock, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
item("V10-08", "依赖版本锁定清单", "PASS", "deps-lock.json playwright-core=1.66.1 chromium=1260 acorn=8.19.2 node=v24.22.1")

# ---------- 3. clean-env rebuild checks on clone ----------
syntax = ("const fs=require('fs'),path=require('path'),vm=require('vm');"
          "const APP=process.argv[1];let n=0,f=0;"
          "(function w(d){for(const x of fs.readdirSync(d)){const p=path.join(d,x);"
          "fs.statSync(p).isDirectory()?w(p):p.endsWith('.js')&&(n++,(()=>{try{new vm.Script(fs.readFileSync(p,'utf8'),{filename:p})}catch(e){f++;console.log('SYNTAX-FAIL',path.relative(APP,p),e.message)}})())}})(APP);"
          "console.log(`syntax total=${n} fail=${f}`);process.exit(f?1:0)")
code, out, _ = run("05-syntax-clean", ["node", "-e", syntax, str(APP)], env=CLEAN_ENV)
item("V10-09", "干净环境 app 全 JS 语法", "PASS" if code == 0 else "FAIL", out.strip().splitlines()[-1] if out.strip() else f"exit={code}")

code, out, _ = run("06-probe-boundaries-clean", ["node", str(SRC / "tests/probe-boundaries.cjs")], env=CLEAN_ENV, cwd="/tmp")
item("V10-10", "干净环境 probe-boundaries(相对路径,异cwd)", "PASS" if code == 0 else "FAIL",
     f"exit={code} " + (out.strip().splitlines()[-1] if out.strip() else ""))

code, out, err = run("07-probe-db-original-clean", ["node", str(SRC / "tests/probe-db.cjs")], env=CLEAN_ENV, cwd="/tmp")
item("V10-11", "原 probe-db 干净环境(预期暴露 HOME 依赖)", "FAIL" if code != 0 else "PASS",
     f"exit={code} first_err={(err.strip().splitlines() or [''])[0][:160]}")

# patched probe-db: APP from argv, no homedir
orig = (SRC / "tests/probe-db.cjs").read_text(encoding="utf-8")
patched = orig.replace("const APP = path.join(os.homedir(), 'workspace/proactivity/split-gpt/app/database');",
                       "const APP = process.argv[2]; if(!APP){console.error('usage: probe-db.relative.cjs <app/database dir>');process.exit(2)}")
assert patched != orig and "homedir" not in patched
(EV / "patched/probe-db.relative.cjs").write_text(patched, encoding="utf-8")
code, out, _ = run("08-probe-db-patched-clean",
                   ["node", str(EV / "patched/probe-db.relative.cjs"), str(APP / "database")], env=CLEAN_ENV, cwd="/tmp")
item("V10-12", "补丁版 probe-db 干净环境", "PASS" if code == 0 else "FAIL",
     f"exit={code} " + (out.strip().splitlines()[-1] if out.strip() else ""))

code, out, err = run("09-probe-equiv-original-clean", ["node", str(SRC / "tests/probe-equiv.cjs")], env=CLEAN_ENV, cwd="/tmp")
item("V10-13", "原 probe-equiv 干净环境(需仓库外原版 db.js)", "BLOCKED" if code != 0 else "PASS",
     f"exit={code} 原版不在仓库内,干净环境无此输入 first_err={(err.strip().splitlines() or [''])[0][:140]}")

# patched probe-renderer: env-locked playwright, APP from argv
orig = (SRC / "tests/probe-renderer.cjs").read_text(encoding="utf-8")
patched = (orig
  .replace("const APP = path.join(__dirname, '..', 'app');",
           "const APP = process.argv[2]; if(!APP){console.error('usage: probe-renderer.relative.cjs <app dir>');process.exit(2)}")
  .replace("const { chromium } = require(process.env.HOME + '/.bun/install/cache/playwright-core@1.66.1@@@1');",
           "const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');")
  .replace("executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell',",
           "executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,"))
patched = patched.replace(
  "  const orig = fs.readFileSync(path.join(__dirname, '..', '..', 'split-deep',\n    'app/renderer/modules/shared/05-i18n.js'), 'utf8');",
  "  const _op=process.env.I18N_ORIG_PATH; if(!_op||!fs.existsSync(_op)){console.log('BLOCKED I18N_EXTRA equal orig-not-in-repo');}else{ const orig=fs.readFileSync(_op,'utf8');")
patched = patched.replace(
  "[ctx1.I18N_EXTRA.length, ctx2.I18N_EXTRA && ctx2.I18N_EXTRA.length]);\n}",
  "[ctx1.I18N_EXTRA.length, ctx2.I18N_EXTRA && ctx2.I18N_EXTRA.length]);}}")
assert "process.env.HOME" not in patched and "BLOCKED I18N_EXTRA" in patched, "renderer patch failed" 
(EV / "patched/probe-renderer.relative.cjs").write_text(patched, encoding="utf-8")
code, out, err = run("10-probe-renderer-patched-noplaywright",
                     ["node", str(EV / "patched/probe-renderer.relative.cjs"), str(APP)], env=CLEAN_ENV, cwd="/tmp")
item("V10-14", "补丁版 probe-renderer 无锁定依赖时", "BLOCKED" if code != 0 else "PASS",
     f"exit={code} 干净环境未装 playwright-core=1.66.1/chromium-1260,明确阻塞不假过")
pw = Path.home() / ".bun/install/cache/playwright-core@1.66.1@@@1"
chrom = Path.home() / ".cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell"
env2 = dict(CLEAN_ENV, PLAYWRIGHT_CORE_PATH=str(pw), CHROMIUM_EXECUTABLE_PATH=str(chrom))
code, out, err = run("11-probe-renderer-patched-locked",
                     ["node", str(EV / "patched/probe-renderer.relative.cjs"), str(APP)], env=env2, cwd="/tmp", timeout=300)
tail = out.strip().splitlines()[-1] if out.strip() else (err.strip().splitlines() or [""])[0][:160]
item("V10-15", "补丁版 probe-renderer 锁定依赖路径注入后", "PASS" if code == 0 else "FAIL", f"exit={code} {tail};子项BLOCKED I18N_EXTRA原版不在仓库")

# build-gpt self-containment: run in a COPY (it rmSync app/tests before failing)
copy_root = SCRATCH / "buildcopy"; shutil.copytree(SRC, copy_root / "split-gpt-source",
              ignore=shutil.ignore_patterns("vpack*", "v0*-evidence", "v04-*"))
code, out, err = run("12-build-gpt-copy-clean", ["node", str(copy_root / "split-gpt-source/build-gpt.cjs")],
                     env=CLEAN_ENV, cwd="/tmp")
item("V10-16", "build-gpt.cjs 干净重建自包含性", "FAIL" if code != 0 else "PASS",
     f"exit={code} 需仓库外 ../split-deep2 + ../audit-fail-fix + acorn(HOME兜底),仓库内不可独立重建 first_err={(err.strip().splitlines() or [''])[0][:160]}")

# ---------- 4. three-edition adaptation (static, no packaging) ----------
def grep(pat_s, *paths):
    rx = re.compile(pat_s); hits = []
    for base in paths:
        files = [Path(base)] if Path(base).is_file() else sorted(Path(base).rglob("*.js"))
        for f in files:
            for n, line in enumerate(f.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
                if rx.search(line): hits.append(f"{f.relative_to(SRC)}:{n}:{line.strip()[:140]}")
    return hits
ed = {}
ed["deluxe_win7_lowmem_conditional"] = grep(r"_isWin7|_lowMem|disableHardwareAcceleration", APP / "main/app.js") if (APP/"main/app.js").exists() else grep(r"_isWin7", APP/"main")
ed["classic_fallbacks"] = grep(r"printui|Get-WmiObject|JavaScriptSerializer|statfsSync|Electron22|6\\\.1", APP / "main")
ed["android_idb"] = grep(r"indexedDB|dscj-store", APP / "renderer/app")
ed["edition_flags"] = grep(r"classic|deluxe|edition", APP / "config", APP / "main") if (APP/"config").exists() else []
(EV / "three-edition-static.json").write_text(json.dumps(ed, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
item("V10-17", "豪华版适配(Win7/低内存才关GPU,正常机不动)", "PASS" if ed["deluxe_win7_lowmem_conditional"] else "FAIL",
     f"hits={len(ed['deluxe_win7_lowmem_conditional'])} 静态证据,非真机")
item("V10-18", "经典版 Win7 兜底(PS2/printui/WMI/statfs/Electron22)", "PASS" if len(ed["classic_fallbacks"]) >= 5 else "FAIL",
     f"hits={len(ed['classic_fallbacks'])} 静态证据;1.0.89经典版截断禁装未解除,真Win7未测")
item("V10-19", "安卓高级版 IndexedDB 存储层", "PASS" if ed["android_idb"] else "FAIL",
     f"hits={len(ed['android_idb'])} loader IDB;APK未打包,真机启动未证(Testin 21台启动失败未解)")
item("V10-20", "三版打包/真机验收", "BLOCKED", "本轮不打包(任务限定);豪华/经典/安卓真机均未验,经典1.0.89禁装")

ext = grep(r"split-deep|audit-fail-fix|\.dscj-build", SRC / "tests", SRC / "build-gpt.cjs")
(EV / "external-relative-deps.txt").write_text("\n".join(ext) + "\n", encoding="utf-8")
item("V10-21", "仓库外相对依赖清单(split-deep/split-deep2/audit-fail-fix/.dscj-build)",
     "FAIL" if ext else "PASS", f"hits={len(ext)} external-relative-deps.txt;干净克隆内不存在")

# ---------- outputs ----------
with open(EV / "results.csv", "w", newline="", encoding="utf-8") as fh:
    w = csv.writer(fh); w.writerow(["id", "item", "status", "detail"]); w.writerows(results)
summary = {"baseline": BASE, "head": head, "repo": REPO,
           "pass": sum(1 for r in results if r[2] == "PASS"),
           "fail": sum(1 for r in results if r[2] == "FAIL"),
           "blocked": sum(1 for r in results if r[2] == "BLOCKED"),
           "deps_hits_by_scope": by_scope, "verdict": "NO-GO",
           "note": "headless clean-env only; not packaged, not real-device, not uploaded"}
(EV / "SUMMARY.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(summary, ensure_ascii=False))
