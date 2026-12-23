#!/usr/bin/env python3
"""Fail-closed HASHES.csv verifier (recursive, no scope whitelist).

Scans EVERY file under the evidence root recursively, including
source/ and any nested directory: an unlisted file anywhere is
EXTRA. Listed paths must be printable ASCII only (fix25): full
Unicode case folding is NOT equivalent between Python casefold
and Node toLowerCase (e.g. U+00B5 micro sign vs U+03BC mu fold
together under casefold but not under toLowerCase; final sigma
is context-sensitive in toLowerCase), and NFC tables differ by
Unicode version, so any non-ASCII path is rejected outright in
both implementations before duplicate detection. Duplicate
detection then only needs the explicit ASCII A-Z fold below,
which is byte-identical in both implementations. Also rejected:
absolute (POSIX/Windows drive/UNC), backslash, colon (drive/
ADS), control chars, Windows-illegal chars, empty/dot/dot-dot
segments, trailing dot/space segments (Windows aliases), DOS
reserved names, any symlink component, resolution escaping the
root. Also detects: malformed rows, bad sha/size fields,
missing/duplicate HASHES.csv self-row, CR/blank lines, BOM,
symlinks anywhere in the tree, unreadable files/directories,
content/size mismatch, extra files. HASHES.csv self-row (empty
sha, size 0) is the only allowed self-reference. Exit 0 only
when checked>0 and mismatch==0.
"""
import hashlib, os, pathlib, re, sys
# fix29: Windows cp1252 stdout printing a non-ASCII listed path
# raised UnicodeEncodeError before the counts line (fix27
# Actions A03: py counts=none). Force UTF-8 like Node.
sys.stdout.reconfigure(encoding='utf-8', errors='backslashreplace')

root = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 \
    else pathlib.Path(__file__).parent.resolve()
manifest = root / "HASHES.csv"
if not manifest.is_file() or manifest.is_symlink():
    print("MISMATCH HASHES.csv missing"); sys.exit(1)

def ascii_fold(s):
    # Explicit A-Z fold only; identical in .cjs. Non-ASCII paths
    # never reach here (bad_path rejects them first).
    return "".join(chr(ord(c) + 32) if "A" <= c <= "Z" else c
                   for c in s)

def bad_path(rel):
    """Return reason string if rel is not a safe ./-relative path."""
    if not rel.startswith("./"):
        return "not-relative"
    body = rel[2:]
    if not body or body[0] == " " or body[-1] == " ":
        return "empty-or-padded"
    if any(ord(c) > 126 for c in body):
        return "non-ascii"
    if "\\" in body or ":" in body:
        return "backslash-or-colon"
    if any(c in body for c in '<>"|?*'):
        return "windows-illegal-char"
    if any(ord(c) < 32 or ord(c) == 127 for c in body):
        return "control-char"
    for seg in body.split("/"):
        if seg in ("", ".", ".."):
            return "dot-segment"
        if seg.endswith(".") or seg.endswith(" "):
            return "windows-alias-segment"
        if len(seg) > 255:
            return "segment-too-long"
        if re.fullmatch(r"(con|prn|aux|nul|com[1-9]|lpt[1-9]|"
                        r"conin\$|conout\$)(\..*)?",
                        ascii_fold(seg)):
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
except (UnicodeDecodeError, OSError):
    print("MALFORMED manifest not utf-8"); print("checked=0 mismatch=1"); sys.exit(1)
bad = 0; checked = 0; seen = set(); listed = set(); self_rows = 0
if text.startswith("\ufeff"):
    print("MALFORMED manifest bom"); bad += 1; text = text[1:]
if "\r" in text or not text.endswith("\n"):
    print("MALFORMED manifest line endings"); bad += 1
rows = text.split("\n")
if rows and rows[-1] == "":
    rows.pop()
for line in rows:
    if re.fullmatch(r"[ \t]*", line):
        print("MALFORMED blank line"); bad += 1; continue
    parts = line.split(",")
    if len(parts) != 3:
        print("MALFORMED", line[:80]); bad += 1; continue
    rel, sha, size = parts
    if rel == "./HASHES.csv":
        if ascii_fold(rel) in seen:
            print("DUPLICATE", rel); bad += 1; continue
        seen.add(ascii_fold(rel)); self_rows += 1
        if sha != "" or size != "0":
            print("MALFORMED self-row", line[:80]); bad += 1
        continue
    why = bad_path(rel)
    if why:
        print("TRAVERSAL", rel, why); bad += 1; continue
    key = ascii_fold(rel)
    if key in seen:
        print("DUPLICATE", rel); bad += 1; continue
    seen.add(key)
    if not re.fullmatch(r"[0-9a-f]{64}", sha) \
            or not re.fullmatch(r"0|[1-9][0-9]{0,17}", size):
        print("MALFORMED fields", rel); bad += 1; continue
    body = rel[2:]
    if escapes(body):
        print("TRAVERSAL", rel, "symlink-or-escape"); bad += 1; continue
    listed.add(body)
    f = root / body; checked += 1
    if f.is_file():
        try:
            data = f.read_bytes()
        except OSError:
            print("MISMATCH", rel, "unreadable"); bad += 1
        else:
            if str(len(data)) != size \
                    or hashlib.sha256(data).hexdigest() != sha:
                print("MISMATCH", rel); bad += 1
    # missing counted once as MISSING below, same as .cjs
if self_rows != 1:
    print("MALFORMED self-row missing"); bad += 1
actual = set()
def _walk_error(err):
    global bad
    print("UNREADABLE", err.filename); bad += 1
for dirpath, dirnames, filenames in os.walk(root, onerror=_walk_error):
    base = pathlib.Path(dirpath)
    for name in list(dirnames):
        if (base / name).is_symlink():
            print("SYMLINK", "./" +
                  (base / name).relative_to(root).as_posix())
            bad += 1; dirnames.remove(name)
    for name in filenames:
        f = base / name
        rel = f.relative_to(root).as_posix()
        if f.is_symlink():
            print("SYMLINK", "./" + rel); bad += 1
        elif f.is_file() and rel != "HASHES.csv":
            actual.add(rel)
# Exact-path match only (fix24): a case alias of a listed path
# is NOT the listed file -- its bytes were never hashed under
# the listed name, so alias-only = MISSING + EXTRA.
for rel in sorted(actual):
    if rel not in listed:
        print("EXTRA", "./" + rel); bad += 1
for rel in sorted(listed):
    if rel not in actual:
        print("MISSING", "./" + rel); bad += 1
print(f"checked={checked} mismatch={bad}")
sys.exit(1 if bad or checked == 0 else 0)
