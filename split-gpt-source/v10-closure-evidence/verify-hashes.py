#!/usr/bin/env python3
"""Verify HASHES.csv exact path set + sha256. Fail-closed, MISMATCH diagnostics."""
import csv, hashlib, sys
from pathlib import Path
EV = Path(__file__).resolve().parent
fp = EV / "HASHES.csv"
def fail(msg):
    print("MISMATCH", msg); print("verify total=0 mismatch=1"); sys.exit(1)
if not fp.exists(): fail("HASHES.csv missing")
raw = fp.read_text(encoding="utf-8", errors="replace")
if not raw.strip(): fail("HASHES.csv empty")
lines = raw.splitlines()
if lines[0] != "path,bytes,sha256": fail("HASHES.csv bad-header")
try:
    rows = list(csv.DictReader(lines, strict=True))
except csv.Error as e:
    fail(f"malformed:HASHES.csv {e}")
if not rows: fail("HASHES.csv row-count=0")
bad = []
seen = set()
for r in rows:
    if None in r or not r.get("path") or r.get("bytes") is None or r.get("sha256") is None:
        bad.append(f"malformed:{r.get('path')}"); continue
    if r["path"] in seen: bad.append(f"duplicate:{r['path']}")
    seen.add(r["path"])
    try: int(r["bytes"])
    except Exception: bad.append(f"bad-bytes:{r['path']}")
    if len(r["sha256"]) != 64 or any(c not in "0123456789abcdef" for c in r["sha256"]):
        bad.append(f"bad-sha256:{r['path']}")
listed = {r["path"]: r for r in rows if r.get("path")}
actual = {str(p.relative_to(EV)) for p in EV.rglob("*")
          if p.is_file() and p.name != "HASHES.csv"}
if set(listed) != actual:
    bad.append(f"path-set mismatch missing={sorted(actual-set(listed))} extra={sorted(set(listed)-actual)}")
for rel, r in listed.items():
    p = EV / rel
    if not p.exists(): continue
    data = p.read_bytes()
    try: ok = hashlib.sha256(data).hexdigest() == r["sha256"] and len(data) == int(r["bytes"])
    except Exception: ok = False
    if not ok: bad.append(f"hash/bytes mismatch {rel}")
print(f"verify total={len(rows)} mismatch={len(bad)}")
for b in bad: print("MISMATCH", b)
sys.exit(1 if bad else 0)
