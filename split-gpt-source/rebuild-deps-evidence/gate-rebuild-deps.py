#!/usr/bin/env python3
import argparse, hashlib, json, pathlib, sys
ap=argparse.ArgumentParser(); ap.add_argument("--root",required=True); a=ap.parse_args()
root=pathlib.Path(a.root); ev=root/"split-gpt-source/rebuild-deps-evidence"
lock=json.loads((ev/"INPUT-LOCK.json").read_text(encoding="utf-8"))
fails=[]; total=0
def check(name,cond):
    global total; total+=1; print(("PASS " if cond else "FAIL ")+name)
    if not cond: fails.append(name)
for i in lock["inputs"]:
    p=root/i["path"]
    check("input "+i["path"], p.exists() and hashlib.sha256(p.read_bytes()).hexdigest()==i["sha256"] and p.stat().st_size==i["bytes"])
check("split-deep2-source app exists",(root/"split-deep2-source/app").is_dir())
check("split-deep2-source tests exists",(root/"split-deep2-source/tests").is_dir())
bs=(root/"split-gpt-source/build-gpt.repo.cjs").read_text(encoding="utf-8")
check("build no HOME fallback","process.env.HOME" not in bs)
check("build no old split-deep2 path","'..','split-deep2'" not in bs)
check("build no old audit path","'..','audit-fail-fix'" not in bs)
check("build uses split-deep2-source","split-deep2-source" in bs)
check("build uses audit-fail-fix-source","audit-fail-fix-source" in bs)
check("build uses vendored acorn","vendor/acorn/dist/acorn.js" in bs)
check("build copies probe-boundaries","rebuild-inputs/manual-tests/probe-boundaries.cjs" in bs)
pl=json.loads((root/"split-gpt-source/package-lock.json").read_text(encoding="utf-8"))
check("lock acorn 8.19.2+integrity",pl["packages"]["node_modules/acorn"]["version"]=="8.19.2" and pl["packages"]["node_modules/acorn"]["integrity"].startswith("sha512-"))
check("lock playwright-core 1.66.1+integrity",pl["packages"]["node_modules/playwright-core"]["version"]=="1.66.1" and pl["packages"]["node_modules/playwright-core"]["integrity"].startswith("sha512-"))
av=json.loads((root/"split-gpt-source/vendor/acorn/package.json").read_text(encoding="utf-8"))
check("vendored acorn version",av["version"]=="8.19.2")
print(f"gate total={total} fails={len(fails)}")
sys.exit(1 if fails else 0)
