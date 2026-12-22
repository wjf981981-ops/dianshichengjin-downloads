#!/usr/bin/env python3
"""Fail-closed HASHES.csv verifier (recursive, no scope whitelist).
Scans EVERY file under the evidence root recursively, including
source/ and any nested directory: an unlisted file anywhere is
EXTRA. Detects: malformed rows, duplicate paths, path traversal,
bad sha/size fields, missing files, symlinks, content/size
mismatch, and extra files not listed in the manifest.
HASHES.csv self-row (empty sha, size 0) is the only allowed
self-reference. Exit 0 only when checked>0 and mismatch==0.
"""
import hashlib, pathlib, re, sys
root = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).parent.resolve()
manifest = root / "HASHES.csv"
if not manifest.is_file() or manifest.is_symlink():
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
    if f.is_symlink() or not f.is_file() or hashlib.sha256(f.read_bytes()).hexdigest() != sha or f.stat().st_size != int(size):
        print("MISMATCH", rel); bad += 1
actual = set()
for f in root.rglob("*"):
    if f.is_symlink():
        print("SYMLINK", "./" + f.relative_to(root).as_posix()); bad += 1
    elif f.is_file() and f != manifest:
        actual.add(f.relative_to(root).as_posix())
for rel in sorted(actual - listed):
    print("EXTRA", "./" + rel); bad += 1
for rel in sorted(listed - actual):
    print("MISSING", "./" + rel); bad += 1
print(f"checked={checked} mismatch={bad}")
sys.exit(1 if bad or checked == 0 else 0)
