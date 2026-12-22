#!/usr/bin/env python3
"""Permanent code-size gate. Exit 1 on any hard violation (blocks merge)."""
import argparse, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
def load(name, default):
    p = HERE / name
    return json.loads(p.read_text()) if p.exists() else default
def funcs(text):
    # brace-matched function spans (declaration + assigned), strings/comments stripped crudely
    clean = re.sub(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"|`(?:\\.|[^`\\])*`|//[^\n]*|/\*.*?\*/", "''", text, flags=re.S)
    out = []
    for m in re.finditer(r"function\s*([A-Za-z_$][\w$]*)?\s*\([^)]*\)\s*\{", clean):
        depth, i = 1, m.end()
        while i < len(clean) and depth:
            depth += (clean[i] == "{") - (clean[i] == "}")
            i += 1
        body = clean[m.start():i]
        lines = body.count("\n") + 1
        cx = 1 + len(re.findall(r"\b(if|for|while|case|catch)\b|&&|\|\|", body))
        out.append((m.group(1) or "<anon>", lines, cx))
    return out
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--root", required=True)
    ap.add_argument("--baseline", default=str(HERE / "CODE_SIZE_BASELINE.json"))
    a = ap.parse_args(); root = Path(a.root)
    lim = load("CODE_SIZE_LIMITS.json", {})
    base = json.loads(Path(a.baseline).read_text()) if Path(a.baseline).exists() else {}
    fbase = base.get("functions", {}) if isinstance(base, dict) else {}
    if isinstance(base, dict) and "files" in base: base = base["files"]
    exc = {e["path"] for e in load("CODE_EXCEPTIONS.json", {}).get("exceptions", [])}
    maxmap = {".js": lim["js"]["max"], ".css": lim["css"]["max"], ".html": lim["html"]["max"]}
    fails, warns, checked = [], [], 0
    for p in sorted(root.rglob("*")):
        if not p.is_file() or p.suffix not in maxmap: continue
        rel = str(p.relative_to(root)); checked += 1
        text = p.read_text(errors="ignore"); n = len(text.splitlines())
        if rel in exc: continue
        if n > maxmap[p.suffix]:
            if rel in base and n <= base[rel]: warns.append(f"BASELINE {rel} {n}<={base[rel]} frozen")
            elif rel in base: fails.append(f"BASELINE-GROWTH {rel} {n}>{base[rel]}")
            else: fails.append(f"OVERSIZE {rel} {n}>{maxmap[p.suffix]}")
        if p.suffix == ".js":
            for name, fl, cx in funcs(text):
                key = f"{rel}:{name}"; fb = fbase.get(key)
                if fl > lim["function"]["max"] and not (fb and fl <= fb.get("lines", 0)):
                    fails.append(f"FUNCTION {rel} {name} {fl}>{lim['function']['max']}")
                if cx > lim["complexity"]["max"] and not (fb and cx <= fb.get("complexity", 0)):
                    fails.append(f"COMPLEXITY {rel} {name} {cx}>{lim['complexity']['max']}")
    for w in warns: print(w)
    for f in fails: print("FAIL", f)
    print(f"checked={checked} baseline={len(warns)} fails={len(fails)}")
    print("CODE-SIZE GATE", "FAIL" if fails else "PASS")
    return 1 if fails else 0
if __name__ == "__main__": sys.exit(main())
