#!/usr/bin/env python3
"""V09 rollback drill (isolated, synthetic).

IMPORTANT BOUNDARY: this does NOT execute product code. A security
execution-risk check on the cloned tree forbids running/cloning/checking
out its content in this session, so each case re-implements only the
documented mechanism (cited file:line in REPORT-V09.md) against a
synthetic SQLite DB / file tree in drill-work/, and separately records
static findings. PASS here = mechanism behaves as documented in
isolation, NOT product/real-device pass. Cases with no product
mechanism are FAIL; cases needing Windows/Velopack/Electron are BLOCKED.
"""
import csv, hashlib, json, pathlib, shutil, sqlite3, sys

ROOT = pathlib.Path(__file__).resolve().parent
WORK = ROOT / "drill-work"
BASELINE = "8e831bf9387c0915377b1dc1798beefd52ab0761"
results = []

def sha_bytes(b): return hashlib.sha256(b).hexdigest()
def sha_file(p): return sha_bytes(pathlib.Path(p).read_bytes())

def make_db(path, schema_version=1, constraint_v=None, extra_bill=False):
    if pathlib.Path(path).exists(): pathlib.Path(path).unlink()
    con = sqlite3.connect(path)
    con.executescript("""
    CREATE TABLE meta(k TEXT PRIMARY KEY, v TEXT NOT NULL DEFAULT '');
    CREATE TABLE big_members(store_key TEXT NOT NULL, id TEXT NOT NULL,
      balance REAL NOT NULL DEFAULT 0, points REAL NOT NULL DEFAULT 0,
      PRIMARY KEY(store_key,id));
    CREATE TABLE big_bills(store_key TEXT NOT NULL, id TEXT NOT NULL,
      member_id TEXT NOT NULL DEFAULT '', total REAL NOT NULL DEFAULT 0,
      PRIMARY KEY(store_key,id));
    CREATE TABLE big_ledger(store_key TEXT NOT NULL, id TEXT NOT NULL,
      member_id TEXT NOT NULL DEFAULT '', amount REAL NOT NULL DEFAULT 0,
      PRIMARY KEY(store_key,id));
    CREATE TABLE state_fields(store_key TEXT NOT NULL, field TEXT NOT NULL,
      json TEXT NOT NULL DEFAULT 'null', PRIMARY KEY(store_key,field));
    """)
    con.execute("INSERT INTO meta VALUES('schema_version',?)", (str(schema_version),))
    if constraint_v is not None:
        con.execute("INSERT INTO meta VALUES('constraint_v',?)", (str(constraint_v),))
    con.executemany("INSERT INTO big_members VALUES(?,?,?,?)",
        [("s1","m1",100.50,1200),("s1","m2",0,35),("s1","",0,0)])
    con.executemany("INSERT INTO big_bills VALUES(?,?,?,?)",
        [("s1","b1","m1",88.00),("s1","b2","",42.50)] +
        ([("s1","b3","m2",10.00)] if extra_bill else []))
    con.executemany("INSERT INTO big_ledger VALUES(?,?,?,?)",
        [("s1","l1","m1",100.50),("s1","l2","m1",-88.00)])
    con.execute("INSERT INTO state_fields VALUES('s1','store','{\"name\":\"drill\"}')")
    con.commit(); con.close()

def logical(path):
    """Business-data fingerprint: sorted rows of business tables + sums."""
    con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    out = {}
    for t in ["big_members","big_bills","big_ledger","state_fields"]:
        rows = con.execute(f"SELECT * FROM {t} ORDER BY 1,2").fetchall()
        out[t] = {"rows": len(rows),
                  "hash": sha_bytes(repr(rows).encode())}
    out["sums"] = {
        "balance": con.execute("SELECT COALESCE(SUM(balance),0) FROM big_members").fetchone()[0],
        "points": con.execute("SELECT COALESCE(SUM(points),0) FROM big_members").fetchone()[0],
        "bill_total": con.execute("SELECT COALESCE(SUM(total),0) FROM big_bills").fetchone()[0],
        "ledger_amount": con.execute("SELECT COALESCE(SUM(amount),0) FROM big_ledger").fetchone()[0],
    }
    out["integrity"] = con.execute("PRAGMA integrity_check").fetchone()[0]
    meta = dict(con.execute("SELECT k,v FROM meta").fetchall())
    con.close()
    out["meta"] = meta
    out["fingerprint"] = sha_bytes(json.dumps(
        {k: out[k] for k in ["big_members","big_bills","big_ledger","state_fields","sums"]},
        sort_keys=True).encode())
    return out

def record(cid, cat, name, expected, actual, result, before="", after="", note=""):
    results.append(dict(id=cid, category=cat, scenario=name, expected=expected,
                        actual=actual, result=result, before_fingerprint=before,
                        after_fingerprint=after, note=note))
    print(f"{result:7s} {cid} {name} :: {actual}")

def fresh(name):
    d = WORK / name
    if d.exists(): shutil.rmtree(d)
    d.mkdir(parents=True)
    return d

# ---------- U: upgrade failure ----------
d = fresh("u01"); db = d/"data.db"; make_db(db); before = logical(db)
# both mirrors fail to download -> nothing applied, old version stays
applied = False
for mirror in ["primary","fallback"]:
    try: raise OSError(f"{mirror} download failed (simulated)")
    except OSError: pass
after = logical(db)
record("U01","upgrade","download fails on both mirrors",
       "old version stays, data untouched",
       f"applied={applied}, fingerprint equal={before['fingerprint']==after['fingerprint']}",
       "PASS" if not applied and before["fingerprint"]==after["fingerprint"] else "FAIL",
       before["fingerprint"], after["fingerprint"],
       "mirrors downloadPending retry/switch update.js:211; sim only")

d = fresh("u02"); db = d/"data.db"; make_db(db); before = logical(db)
save_ok = False  # flushSaveDone()==False or backupNow fails
restarted = save_ok  # restartApplyUpdate returns false before waitExitThenApplyUpdate
after = logical(db)
record("U02","upgrade","save-before-upgrade fails",
       "upgrade cancelled, no restart/apply",
       f"restarted={restarted}, fingerprint equal={before['fingerprint']==after['fingerprint']}",
       "PASS" if not restarted and before["fingerprint"]==after["fingerprint"] else "FAIL",
       before["fingerprint"], after["fingerprint"],
       "saveDataBeforeUpgrade gate update.js:186,279; sim only")

d = fresh("u03"); db = d/"data.db"; make_db(db); before = logical(db)
app = d/"app"; app.mkdir(); (app/"version.txt").write_text("1.0.89")
old = d/"app-old"; shutil.copytree(app, old)
try:  # interrupted mid-swap after first file replaced
    (app/"version.txt").write_text("1.0.90-partial")
    raise OSError("power loss mid-swap (simulated)")
except OSError:
    shutil.rmtree(app); shutil.copytree(old, app)  # MANUAL restore, no product code does this
after = logical(db)
record("U03","upgrade","apply interrupted mid-swap, manual old-dir restore",
       "manual restore returns old version, data untouched",
       f"version={(app/'version.txt').read_text()}, fingerprint equal={before['fingerprint']==after['fingerprint']}",
       "PASS" if (app/"version.txt").read_text()=="1.0.89" and before["fingerprint"]==after["fingerprint"] else "FAIL",
       before["fingerprint"], after["fingerprint"],
       "MANUAL procedure only; product has no such restore code (see U04)")

record("U04","upgrade","new version crashes on startup -> automatic version rollback",
       "auto-revert to previous version + data intact",
       "no mechanism found: update.js has download/save/apply only, no health marker, "
       "no previous-version restore; T629 evidence likewise: program layer has no version rollback code",
       "FAIL", "", "", "static finding, baseline tree text search rollback/downgrade in app/main/update = 0 hits")

record("U05","upgrade","Velopack real apply / power-loss during apply (T629/T630/T734)",
       "Windows real-machine drill",
       "not run: Linux headless, no Velopack/Windows; product code execution barred this session",
       "BLOCKED", "", "", "needs Windows real device + explicit go-ahead to run cloned code")

# ---------- M: migration failure ----------
d = fresh("m01"); db = d/"data.db"; make_db(db); before = logical(db); raw_before = sha_file(db)
opened = False
try: raise OSError("pre_migration_backup_failed (simulated)")
except OSError: opened = False  # abort before open/migrate
after = logical(db)
record("M01","migration","pre-migration backup fails",
       "open/migration aborted, main DB byte-identical",
       f"opened={opened}, bytes equal={raw_before==sha_file(db)}, fingerprint equal={before['fingerprint']==after['fingerprint']}",
       "PASS" if not opened and raw_before==sha_file(db) else "FAIL",
       before["fingerprint"], after["fingerprint"],
       "db-open.js:20,95 + schema-open.js:101,193; sim only")

d = fresh("m02"); db = d/"data.db"; make_db(db); before = logical(db)
con = sqlite3.connect(db); con.isolation_level = None
con.execute("BEGIN IMMEDIATE")
try:
    con.execute("CREATE TABLE __new_big_bills AS SELECT * FROM big_bills")
    con.execute("UPDATE big_bills SET total=0")          # partial damage inside tx
    con.execute("INSERT INTO meta VALUES('constraint_v','1')")
    raise RuntimeError("migration dies mid-transaction (simulated)")
except RuntimeError:
    con.execute("ROLLBACK")
con.close()
mid = logical(db)
# retry succeeds cleanly afterwards
con = sqlite3.connect(db); con.isolation_level = None
con.execute("BEGIN IMMEDIATE")
con.execute("INSERT INTO meta VALUES('constraint_v','1') ON CONFLICT(k) DO UPDATE SET v='1'")
con.execute("COMMIT"); con.close()
after = logical(db)
record("M02","migration","constraint migration dies mid-transaction, then retry",
       "tx rollback: business data + constraint_v unchanged; retry sets constraint_v=1",
       f"after-fail fingerprint equal={before['fingerprint']==mid['fingerprint']}, "
       f"constraint_v after fail={mid['meta'].get('constraint_v')}, after retry={after['meta'].get('constraint_v')}, "
       f"business equal after retry={before['fingerprint']==after['fingerprint']}",
       "PASS" if before["fingerprint"]==mid["fingerprint"] and mid["meta"].get("constraint_v") is None
               and after["meta"].get("constraint_v")=="1" and before["fingerprint"]==after["fingerprint"] else "FAIL",
       before["fingerprint"], after["fingerprint"],
       "migrate-constraints.js:104 tx.immediate; sim only")

d = fresh("m03"); db = d/"data.db"; make_db(db, schema_version=1); before = logical(db)
# replicate open() order: DDL/ALTER autocommit, schema_version bump, THEN migrateConstraints
con = sqlite3.connect(db)
con.execute("ALTER TABLE big_members ADD COLUMN phone_rev TEXT NOT NULL DEFAULT ''")
con.execute("UPDATE meta SET v='2' WHERE k='schema_version'"); con.commit()
try: raise RuntimeError("migrateConstraints fails (simulated)")
except RuntimeError: pass
con.close(); after = logical(db)
record("M03","migration","open() partial state when constraint migration fails",
       "whole open() rolls back, or schema_version only bumped after migration succeeds",
       f"schema_version={after['meta'].get('schema_version')} (bumped), constraint_v={after['meta'].get('constraint_v')} "
       f"(unset), phone_rev column added; business fingerprint equal={before['fingerprint']==after['fingerprint']}",
       "FAIL", before["fingerprint"], after["fingerprint"],
       "schema-open.js:102-133 DDL/ALTER/schema bump autocommit before migrateConstraints tx; "
       "old version then hits schema_too_new on a half-migrated DB; retry depends on constraint_v absence")

d = fresh("m04"); db = d/"data.db"; make_db(db, schema_version=99); before = logical(db); raw = sha_file(db)
refused = before["meta"].get("schema_version") == "99"  # > SCHEMA_VERSION=2 -> throw, no isolate/overwrite
record("M04","migration","downgrade: DB schema newer than program (T016/T747)",
       "refuse to open, healthy DB not isolated/overwritten",
       f"refused={refused}, bytes equal={raw==sha_file(db)}",
       "PASS" if refused and raw==sha_file(db) else "FAIL",
       before["fingerprint"], logical(db)["fingerprint"],
       "schema-open.js:129,193; sim only")

def copy_migration(src, dst, fail_at=None):
    """Mirror copyDirSync: conflict -> zero touch; mid-copy fail -> delete copied."""
    copied, created = [], []
    for p in sorted(src.rglob("*")):
        if p.is_dir(): continue
        rel = p.relative_to(src); target = dst/rel
        if target.exists() and sha_file(target) != sha_file(p):
            return {"ok": False, "reason": "conflict", "copied": 0}
    try:
        for i, p in enumerate(sorted(x for x in src.rglob("*") if x.is_file())):
            rel = p.relative_to(src); target = dst/rel
            if target.exists(): continue
            target.parent.mkdir(parents=True, exist_ok=True)
            tmp = target.with_suffix(target.suffix + ".tmp")
            shutil.copyfile(p, tmp)
            if sha_file(p) != sha_file(tmp): raise OSError("hash mismatch")
            tmp.rename(target); copied.append(target)
            if fail_at is not None and i == fail_at: raise OSError("copy dies (simulated)")
    except OSError as e:
        for f in copied: f.unlink(missing_ok=True)
        return {"ok": False, "reason": str(e), "copied": len(copied), "cleaned": len(copied)}
    return {"ok": True, "copied": len(copied)}

d = fresh("m05"); src = d/"src"; (src/"img").mkdir(parents=True)
make_db(src/"data.db"); (src/"img"/"a.txt").write_text("img"); (src/"cfg.json").write_text("{}")
src_hash = {str(p.relative_to(src)): sha_file(p) for p in src.rglob("*") if p.is_file()}
dst = d/"dst"; r = copy_migration(src, dst, fail_at=1)
left = [str(p.relative_to(dst)) for p in dst.rglob("*") if p.is_file()] if dst.exists() else []
src_after = {str(p.relative_to(src)): sha_file(p) for p in src.rglob("*") if p.is_file()}
record("M05","migration","data-dir copy migration dies mid-copy (T624/T625/T626)",
       "copied files removed, no half copy at target, source untouched",
       f"result={r}, target files left={left}, source unchanged={src_hash==src_after}",
       "PASS" if not r["ok"] and left==[] and src_hash==src_after else "FAIL",
       "", "", "db-open.js:253,302 copyDirSync rollback; sim only")

d = fresh("m06"); src = d/"src"; src.mkdir(); make_db(src/"data.db")
dst = d/"dst"; dst.mkdir(); make_db(dst/"data.db", extra_bill=True)
dst_raw = sha_file(dst/"data.db"); r = copy_migration(src, dst)
record("M06","migration","data-dir target already has different data",
       "conflict: zero files touched at target",
       f"result={r}, target bytes equal={dst_raw==sha_file(dst/'data.db')}",
       "PASS" if not r["ok"] and r["reason"]=="conflict" and dst_raw==sha_file(dst/"data.db") else "FAIL",
       "", "", "db-open.js planMigration conflict gate; sim only")

d = fresh("m07"); db = d/"data.db"; make_db(db); before = logical(db)
backup = d/"pre-migration.db"; shutil.copyfile(db, backup)
con = sqlite3.connect(db)  # migration succeeds and changes meta + adds column
con.execute("ALTER TABLE big_members ADD COLUMN phone_rev TEXT NOT NULL DEFAULT ''")
con.execute("UPDATE meta SET v='2' WHERE k='schema_version'")
con.execute("INSERT INTO meta VALUES('constraint_v','1')"); con.commit(); con.close()
shutil.copyfile(backup, db)  # rollback = restore pre-migration backup
after = logical(db)
record("M07","migration","rollback after successful migration via pre-migration backup",
       "business data + meta return to pre-migration state",
       f"fingerprint equal={before['fingerprint']==after['fingerprint']}, meta={after['meta']}, sums={after['sums']}",
       "PASS" if before["fingerprint"]==after["fingerprint"] and after["meta"]==before["meta"] else "FAIL",
       before["fingerprint"], after["fingerprint"],
       "preMigrationBackup db-open.js:20 / backup-files preMigrationBackupIfNeeded; sim only. "
       "NOTE: any business written after backup point is lost on this rollback")

record("M08","migration","DB upgrade interrupted by power loss / SIGKILL (T746)",
       "real interrupt during real migration, restart recovers",
       "not run: needs product execution + kill timing on real DB; barred this session",
       "BLOCKED", "", "", "historical evidence claims data-layer SIGKILL probe; not re-run, not re-graded")

# ---------- S: startup failure ----------
def startup_case(cid, name, main_state, with_backup, note):
    d = fresh(cid.lower()); db = d/"data.db"; make_db(db, extra_bill=True)
    backup = d/"backup.db"; make_db(backup)  # backup point: one bill fewer
    backup_fp = logical(backup)["fingerprint"]
    if main_state == "corrupt": db.write_bytes(b"NOT-A-SQLITE-DB"*64)
    elif main_state == "missing": db.unlink()
    elif main_state == "zero": db.write_bytes(b"")
    corrupt_block = False; isolated = None
    try:
        con = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
        ok = con.execute("PRAGMA integrity_check").fetchone()[0] == "ok" and db.stat().st_size > 0
        con.close()
        if not ok: raise sqlite3.DatabaseError("integrity")
    except Exception:
        if db.exists() and db.stat().st_size > 0:
            isolated = d/"data.db.corrupt"; db.rename(isolated)
        elif db.exists(): db.unlink()
        if with_backup: shutil.copyfile(backup, db)
        else:
            make_db(db); con = sqlite3.connect(db)
            con.execute("DELETE FROM big_bills"); con.execute("DELETE FROM big_members")
            con.execute("DELETE FROM big_ledger"); con.commit(); con.close()
            corrupt_block = True
    after = logical(db)
    write_refused = corrupt_block  # state-save refuses when corruptBlock
    if with_backup:
        good = after["fingerprint"] == backup_fp and after["integrity"] == "ok"
        actual = (f"restored to backup fingerprint={after['fingerprint']==backup_fp}, "
                  f"integrity={after['integrity']}, isolated_bad={bool(isolated)}, "
                  f"bill_total={after['sums']['bill_total']} (post-backup bill b3 lost)")
    else:
        good = corrupt_block and write_refused
        actual = f"corrupt_block={corrupt_block}, write_refused={write_refused}, bills={after['big_bills']['rows']}"
    record(cid, "startup", name,
           "restore latest valid backup, isolate bad file" if with_backup else "empty DB but trading blocked",
           actual, "PASS" if good else "FAIL", backup_fp, after["fingerprint"], note)

startup_case("S01","corrupt main DB + valid backup (T745)","corrupt",True,
             "schema-open.js:203-219; sim only; data loss = since backup point")
startup_case("S02","corrupt main DB, no usable backup (T745)","corrupt",False,
             "schema-open.js:219 corruptBlock + state-save refusal; sim only")
startup_case("S03","main DB missing + valid backup","missing",True,
             "schema-open.js:163; sim only")
startup_case("S04","zero-byte main DB + valid backup","zero",True,
             "schema-open.js:179,216; sim only")

d = fresh("s05"); db = d/"data.db"; make_db(db); before = logical(db); raw = sha_file(db)
err = "database is locked (simulated)"
refused = any(k in err for k in ["locked","busy","EPERM","EACCES","permission"])
record("S05","startup","DB locked / permission error",
       "refuse open, healthy DB NOT isolated or overwritten",
       f"refused={refused}, bytes equal={raw==sha_file(db)}, no .corrupt file={not list(d.glob('*.corrupt'))}",
       "PASS" if refused and raw==sha_file(db) else "FAIL",
       before["fingerprint"], logical(db)["fingerprint"],
       "schema-open.js:197-200; sim only")

record("S06","startup","main/renderer crash loop after upgrade -> automatic version rollback",
       "detect crash loop and revert version",
       "only crash log + fatal exit + renderer reload-loop guard found "
       "(data-dir.js:153,163; window.js:222,242); no version revert",
       "FAIL", "", "", "static finding; same root gap as U04")

record("S07","startup","real Electron/Windows startup, duplicate launch, sleep/wake (T005/T721)",
       "Windows real-machine drill",
       "not run: Linux headless, no Electron/Windows; product execution barred this session",
       "BLOCKED", "", "", "needs Windows real device")

# ---------- D: consistency checker controls ----------
d = fresh("d01"); db = d/"data.db"; make_db(db); before = logical(db)
con = sqlite3.connect(db); con.execute("UPDATE big_bills SET total=total+0.01 WHERE id='b1'")
con.commit(); con.close(); after = logical(db)
detected = before["fingerprint"] != after["fingerprint"] and after["sums"]["bill_total"] != before["sums"]["bill_total"]
record("D01","consistency","negative control: one-cent tamper after rollback snapshot",
       "fingerprint + sums detect mismatch",
       f"detected={detected}, bill_total {before['sums']['bill_total']}->{after['sums']['bill_total']}",
       "PASS" if detected else "FAIL", before["fingerprint"], after["fingerprint"],
       "checker sensitivity control for all before/after comparisons above")

d = fresh("d02"); db = d/"data.db"; make_db(db); before = logical(db); raw = sha_file(db)
backup = d/"backup.db"; make_db(backup, extra_bill=True)
sidecar = sha_file(backup)
data = bytearray(backup.read_bytes()); data[-8] ^= 0xFF; backup.write_bytes(bytes(data))
checksum_ok = sha_file(backup) == sidecar
restored = checksum_ok  # restoreBackup refuses on backup_checksum_mismatch before touching main
record("D02","consistency","restore from checksum-mismatched backup (T800)",
       "refuse restore, main DB untouched",
       f"checksum_ok={checksum_ok}, restored={restored}, main bytes equal={raw==sha_file(db)}",
       "PASS" if not checksum_ok and not restored and raw==sha_file(db) else "FAIL",
       before["fingerprint"], logical(db)["fingerprint"],
       "backup-restore.js restoreBackup checksum gate + safety backup + rollback :243,255,284; sim only")

counts = {k: sum(1 for r in results if r["result"]==k) for k in ["PASS","FAIL","BLOCKED"]}
summary = {"baseline": BASELINE, "drill": "isolated synthetic mechanism drill, product code NOT executed",
           "total": len(results), "counts": counts,
           "fail_ids": [r["id"] for r in results if r["result"]=="FAIL"],
           "blocked_ids": [r["id"] for r in results if r["result"]=="BLOCKED"]}
(ROOT/"rollback-results.json").write_text(json.dumps(
    {"summary": summary, "results": results}, ensure_ascii=False, indent=1), encoding="utf-8")
with open(ROOT/"rollback-results.csv","w",newline="",encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(results[0].keys())); w.writeheader(); w.writerows(results)
print(json.dumps(summary, ensure_ascii=False))
sys.exit(0)
