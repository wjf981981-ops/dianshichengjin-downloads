#!/usr/bin/env python3
"""Independent V04 verifier negative-test harness.

Run from this directory with: python3 audit-python-negative.py
The harness copies this package into a fresh temporary directory for each case,
runs verify-hashes.py as a separate subprocess, and never edits the checkout.
"""
import csv
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
VERIFIER = "verify-hashes.py"

def copy_fixture(root: Path) -> Path:
    dst = root / "vpack17"
    shutil.copytree(HERE, dst, ignore=shutil.ignore_patterns("__pycache__", ".git"))
    # The runner itself is not part of the verifier's exact HASHES.csv set.
    return dst

def run_verifier(pack: Path):
    return subprocess.run(
        [sys.executable, str(pack / VERIFIER)],
        cwd=str(pack),
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        timeout=30,
        check=False,
    )

def rows(path: Path):
    with path.open(newline="", encoding="utf-8") as f:
        return list(csv.reader(f))

def write_rows(path: Path, data):
    with path.open("w", newline="", encoding="utf-8") as f:
        csv.writer(f, lineterminator="\n").writerows(data)

def mutate_missing(pack):
    (pack / "HASHES.csv").unlink()

def mutate_empty(pack):
    (pack / "HASHES.csv").write_text("", encoding="utf-8")

def mutate_header_only(pack):
    (pack / "HASHES.csv").write_text("path,bytes,sha256\n", encoding="utf-8")

def mutate_reduced(pack):
    p = pack / "HASHES.csv"
    data = rows(p)
    write_rows(p, data[:-1])

def mutate_duplicate(pack):
    p = pack / "HASHES.csv"
    data = rows(p)
    data.append(data[1])
    write_rows(p, data)

def mutate_malformed_bytes(pack):
    p = pack / "HASHES.csv"
    data = rows(p)
    data[1][1] = "many"
    write_rows(p, data)

def mutate_malformed_sha(pack):
    p = pack / "HASHES.csv"
    data = rows(p)
    data[1][2] = "not-a-sha256"
    write_rows(p, data)

def mutate_extra_path(pack):
    p = pack / "HASHES.csv"
    data = rows(p)
    data.append(["extra.txt", "0", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"])
    write_rows(p, data)

def mutate_content(pack):
    p = pack / "README.md"
    p.write_bytes(p.read_bytes() + b"\nAUDIT_TAMPER\n")

CASES = [
    ("missing manifest", mutate_missing, "HASHES.csv missing"),
    ("empty manifest", mutate_empty, "HASHES.csv empty"),
    ("header only / zero rows", mutate_header_only, "row-count=0"),
    ("reduced row set", mutate_reduced, "row-count="),
    ("duplicate record", mutate_duplicate, "duplicate:"),
    ("malformed byte count", mutate_malformed_bytes, "bad-bytes:"),
    ("malformed SHA-256", mutate_malformed_sha, "bad-sha256:"),
    ("unexpected extra path", mutate_extra_path, "unexpected-path:"),
    ("content tamper", mutate_content, "README.md"),
]

def main():
    if not (HERE / VERIFIER).is_file():
        print("FATAL verifier missing")
        return 2
    with tempfile.TemporaryDirectory(prefix="v04-python-neg-") as td:
        baseline_pack = copy_fixture(Path(td) / "baseline")
        baseline = run_verifier(baseline_pack)
        print(f"BASELINE exit={baseline.returncode}")
        if baseline.returncode != 0 or "mismatch=0" not in baseline.stdout:
            print("FAIL baseline expected exit 0 and mismatch=0")
            print("stdout:", baseline.stdout)
            print("stderr:", baseline.stderr)
            return 1

    passed = 0
    failed = 0
    for index, (name, mutate, expected) in enumerate(CASES, 1):
        with tempfile.TemporaryDirectory(prefix=f"v04-python-neg-{index:02d}-") as td:
            pack = copy_fixture(Path(td))
            try:
                mutate(pack)
                result = run_verifier(pack)
                combined = result.stdout + "\n" + result.stderr
                ok = result.returncode == 1 and expected in combined
                print(f"{'PASS' if ok else 'FAIL'} N{index} {name} exit={result.returncode} expected_diagnostic={expected!r}")
                if not ok:
                    print("  stdout:", result.stdout)
                    print("  stderr:", result.stderr)
                    failed += 1
                else:
                    passed += 1
            except Exception as exc:
                print(f"FAIL N{index} {name} exception={type(exc).__name__}: {exc}")
                failed += 1
    print(f"RESULT {'PASS' if failed == 0 else 'FAIL'} python_negative pass={passed} fail={failed} total={len(CASES)}")
    return 0 if failed == 0 else 1

if __name__ == "__main__":
    raise SystemExit(main())
