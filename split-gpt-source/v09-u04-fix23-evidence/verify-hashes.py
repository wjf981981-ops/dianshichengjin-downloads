#!/usr/bin/env python3
"""Fail-closed HASHES.csv verifier (recursive, no scope whitelist).

Scans EVERY file under the evidence root recursively, including
source/ and any nested directory: an unlisted file anywhere is
EXTRA. Path-escape hardening (GPT U04 round 3): a listed path is
rejected when it is absolute (POSIX or Windows drive/UNC), contains
backslash, colon (drive/ADS), control chars, empty/dot/dot-dot
segments, trailing dot/space segments (Windows aliases), or when
any component under the root is a symlink or the resolved target
escapes the root. Duplicate detection is case-folded and
NFC-normalized so Windows/macOS aliases cannot shadow each other.
Also detects: malformed rows, bad sha/size fields, missing files,
symlinks anywhere in the tree, content/size mismatch, extra files.
HASHES.csv self-row (empty sha, size 0) is the only allowed
self-reference. Exit 0 only when checked>0 and mismatch==0.
"""
import hashlib, pathlib, re, sys, unicodedata

root = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 \
    else pathlib.Path(__file__).parent.resolve()
manifest = root / "HASHES.csv"
if not manifest.is_file() or manifest.is_symlink():
    print("MISMATCH HASHES.csv missing"); sys.exit(1)

def bad_path(rel):
    """Return reason string if rel is not a safe ./-relative path."""
    if not rel.startswith("./"):
        return "not-relative"
    body = rel[2:]
    if not body or body != body.strip():
        return "empty-or-padded"
    if "\\" in body or ":" in body:
        return "backslash-or-colon"
    if any(ord(c) < 32 or ord(c) == 127 for c in body):
        return "control-char"
    if body != unicodedata.normalize("NFC", body):
        return "non-nfc"
    for seg in body.split("/"):
        if seg in ("", ".", ".."):
            return "dot-segment"
        if seg.endswith(".") or seg.endswith(" "):
            return "windows-alias-segment"
        if len(seg.encode("utf-8")) > 255:
            return "segment-too-long"
        if re.fullmatch(r"(?i)(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?", seg):
            return "dos-reserved-name"
    return None

def escapes(body):
    """True if any component is a symlink or resolution leaves root."""
    cur = root
    for seg in body.split("/"):
        cur = cur / seg
        if cur.is_symlink():
            return True
    try:
        return not (root / body).resolve().is_relative_to(root)
    except Exception:
        return True

try:
    text = manifest.read_bytes().decode('utf-8')  # no newline translation
except UnicodeDecodeError:
    print("MALFORMED manifest not utf-8"); print("checked=0 mismatch=1"); sys.exit(1)
bad = 0; checked = 0; seen = set(); listed = set(); self_rows = 0
if "\r" in text or not text.endswith("\n"):
    print("MALFORMED manifest line endings"); bad += 1
rows = text.split("\n")
if rows and rows[-1] == "":
    rows.pop()
for line in rows:
    if not line.strip():
        print("MALFORMED blank line"); bad += 1; continue
    parts = line.split(",")
    if len(parts) != 3:
        print("MALFORMED", line[:80]); bad += 1; continue
    rel, sha, size = parts
    key = unicodedata.normalize("NFC", rel).casefold()
    if key in seen:
        print("DUPLICATE", rel); bad += 1; continue
    seen.add(key)
    if rel == "./HASHES.csv":
        self_rows += 1
        if sha != "" or size != "0":
            print("MALFORMED self-row", line[:80]); bad += 1
        continue
    why = bad_path(rel)
    if why:
        print("TRAVERSAL", rel, why); bad += 1; continue
    if not re.fullmatch(r"[0-9a-f]{64}", sha) \
            or not re.fullmatch(r"0|[1-9][0-9]{0,17}", size):
        print("MALFORMED fields", rel); bad += 1; continue
    body = rel[2:]
    if escapes(body):
        print("TRAVERSAL", rel, "symlink-or-escape"); bad += 1; continue
    listed.add(body)
    f = root / body; checked += 1
    if f.is_file() and (f.stat().st_size != int(size)
            or hashlib.sha256(f.read_bytes()).hexdigest() != sha):
        print("MISMATCH", rel); bad += 1
    # missing counted once as MISSING below, same as .cjs
if self_rows != 1:
    print("MALFORMED self-row missing"); bad += 1
actual = set()
for f in root.rglob("*"):
    if f.is_symlink():
        print("SYMLINK", "./" + f.relative_to(root).as_posix()); bad += 1
    elif f.is_file() and f != manifest:
        actual.add(f.relative_to(root).as_posix())
listed_keys = {unicodedata.normalize("NFC", r).casefold() for r in listed}
actual_keys = {unicodedata.normalize("NFC", r).casefold() for r in actual}
for rel in sorted(actual):
    if unicodedata.normalize("NFC", rel).casefold() not in listed_keys:
        print("EXTRA", "./" + rel); bad += 1
for rel in sorted(listed):
    if unicodedata.normalize("NFC", rel).casefold() not in actual_keys:
        print("MISSING", "./" + rel); bad += 1
print(f"checked={checked} mismatch={bad}")
sys.exit(1 if bad or checked == 0 else 0)
