#!/usr/bin/env python3
import subprocess, sys, tempfile, json
from pathlib import Path
HERE = Path(__file__).resolve().parent
SCRIPT = HERE / "scripts/check-code-size.py"
def run(files, baseline=None):
    with tempfile.TemporaryDirectory(dir=HERE) as d:
        root = Path(d)
        for name, content in files.items():
            p = root / name; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(content)
        bl = root / "bl.json"; bl.write_text(json.dumps(baseline or {}))
        r = subprocess.run([sys.executable, str(SCRIPT), "--root", str(root), "--baseline", str(bl)], capture_output=True, text=True)
        return r.returncode, r.stdout
cases = []
cases.append(("normal-pass", run({"a.js": "function f(){return 1}\n"})[0] == 0))
cases.append(("oversize-js-fails", run({"big.js": "var x=1;\n" * 501})[0] == 1))
cases.append(("oversize-css-fails", run({"big.css": ".a{color:red}\n" * 601})[0] == 1))
cases.append(("long-function-fails", run({"f.js": "function f(){\n" + "x++;\n" * 101 + "}\n"})[0] == 1))
cases.append(("complexity-fails", run({"c.js": "function f(){\n" + "if(x){}\n" * 16 + "}\n"})[0] == 1))
cases.append(("baseline-frozen-pass", run({"old.js": "var x=1;\n" * 600}, {"old.js": 600})[0] == 0))
cases.append(("baseline-growth-fails", run({"old.js": "var x=1;\n" * 601}, {"old.js": 600})[0] == 1))
for name, ok in cases: print(name, "PASS" if ok else "FAIL")
print(f"neg {sum(o for _,o in cases)}/{len(cases)}")
sys.exit(0 if all(o for _, o in cases) else 1)
