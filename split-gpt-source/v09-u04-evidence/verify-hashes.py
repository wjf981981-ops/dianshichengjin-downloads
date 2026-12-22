#!/usr/bin/env python3
"""Fail-closed HASHES.csv verifier.
Scope: root files + app/ logs/ probes/ vendor/ diff/ (dist/ shots/ are build
outputs, not evidence). Detects: malformed rows, duplicate paths, path
traversal, bad sha/size fields, missing files, content/size mismatch,
and extra files inside scope not listed in the manifest.
HASHES.csv self-row (empty sha, size 0) is the only allowed self-reference.
Exit 0 only when checked>0 and mismatch==0.
"""
import hashlib, pathlib, re, sys
root = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).parent.resolve()
manifest = root / "HASHES.csv"
if not manifest.is_file():
    print("MISMATCH HASHES.csv missing"); sys.exit(1)
rows = [l for l in manifest.read_text().splitlines() if l.strip()]
bad = 0; checked = 0; seen = set(); listed = set()
for line in rows:
    parts = line.split(",")
    if len(parts) != 3:
        print("MALFORMED", line[:80]); bad += 1; continue
    rel, sha, size = parts
    if rel in seen:
        print("DUPLICATE", rel); bad += 1; continue
    seen.add(rel)
    if rel == "./HASHES.csv":
        if sha != "" or size != "0":
            print("MALFORMED self-row", line[:80]); bad += 1
        continue
    if not rel.startswith("./") or ".." in pathlib.PurePosixPath(rel).parts:
        print("TRAVERSAL", rel); bad += 1; continue
    if not re.fullmatch(r"[0-9a-f]{64}", sha) or not size.isdigit():
        print("MALFORMED fields", rel); bad += 1; continue
    listed.add(rel[2:])
    f = root / rel[2:]; checked += 1
    if not f.is_file() or hashlib.sha256(f.read_bytes()).hexdigest() != sha or f.stat().st_size != int(size):
        print("MISMATCH", rel); bad += 1
actual = set()
for d in ["app", "logs", "probes", "vendor", "diff"]:
    base = root / d
    if base.is_dir():
        for f in base.rglob("*"):
            if f.is_file():
                actual.add(f.relative_to(root).as_posix())
for f in root.iterdir():
    if f.is_file() and f.name != "HASHES.csv":
        actual.add(f.name)
for rel in sorted(actual - listed):
    print("EXTRA", "./" + rel); bad += 1
print(f"checked={checked} mismatch={bad}")
sys.exit(1 if bad or checked == 0 else 0)
