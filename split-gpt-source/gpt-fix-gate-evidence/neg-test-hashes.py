#!/usr/bin/env python3
"""Negative tests for verify-hashes.py: each tamper case must exit 1,
baseline must exit 0. Runs on a temp copy; evidence tree untouched."""
import hashlib, pathlib, shutil, subprocess, sys, tempfile
root = pathlib.Path(__file__).parent.resolve()
verifier = root / "verify-hashes.py"
def build_case(td):
    td = pathlib.Path(td)
    (td / "app").mkdir(parents=True)
    files = {"a.txt": b"alpha\n", "app/b.js": b"var b=1;\n"}
    rows = []
    for rel, data in files.items():
        (td / rel).write_bytes(data)
        rows.append(f"./{rel},{hashlib.sha256(data).hexdigest()},{len(data)}")
    rows.append("./HASHES.csv,,0")
    (td / "HASHES.csv").write_text("\n".join(rows) + "\n")
    return td
def run(td):
    r = subprocess.run([sys.executable, str(verifier), str(td)],
                       capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip().splitlines()[-1:]
cases = []
def case(name, mutate, expect):
    with tempfile.TemporaryDirectory() as td:
        build_case(td); mutate(pathlib.Path(td))
        rc, tail = run(td)
        ok = (rc == expect)
        cases.append(ok)
        print(f"{'PASS' if ok else 'FAIL'} {name} exit={rc} expect={expect} {tail}")
case("baseline", lambda td: None, 0)
case("tamper-content", lambda td: (td/"a.txt").write_bytes(b"ALPHA\n"), 1)
case("same-size-tamper", lambda td: (td/"a.txt").write_bytes(b"alphaX"), 1)
case("delete-file", lambda td: (td/"app/b.js").unlink(), 1)
case("extra-file", lambda td: (td/"app/evil.js").write_text("x"), 1)
case("duplicate-row", lambda td: (td/"HASHES.csv").write_text(
    (td/"HASHES.csv").read_text() + (td/"HASHES.csv").read_text().splitlines()[0] + "\n"), 1)
case("malformed-row", lambda td: (td/"HASHES.csv").write_text(
    (td/"HASHES.csv").read_text() + "garbage-row\n"), 1)
case("bad-sha-field", lambda td: (td/"HASHES.csv").write_text(
    (td/"HASHES.csv").read_text().replace(
        hashlib.sha256(b"alpha\n").hexdigest(), "zz" * 32)), 1)
case("traversal-row", lambda td: (td/"HASHES.csv").write_text(
    (td/"HASHES.csv").read_text() + f"./../escape.txt,{'0'*64},1\n"), 1)
case("missing-manifest", lambda td: (td/"HASHES.csv").unlink(), 1)
print(f"neg-test {sum(cases)}/{len(cases)} PASS")
sys.exit(0 if all(cases) else 1)
