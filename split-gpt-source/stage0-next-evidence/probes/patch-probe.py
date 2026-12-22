#!/usr/bin/env python3
"""Strengthen probe verdicts into negative assertions (IDs unchanged, no rec added/removed).
V06-491/492/494/495/496/555 + unauth config-status case + authenticated positive extra check."""
import pathlib
p = pathlib.Path.home()/"workspace/proactivity/stage0-next/tests/probe-ipc.cjs"
s = p.read_text()
def rep(old, new, label):
    global s
    assert s.count(old) == 1, f"{label}: count={s.count(old)}"
    s = s.replace(old, new); print("OK", label)

# unauth valid-sender case (pre-seed): now must be blocked, not ok/configured:false
rep("['dscj-pay-config-status', [], r => r.ok === true && r.configured === false],",
    "['dscj-pay-config-status', [], r => r.ok === false && r.error === 'ipc_not_allowed' && !('configured' in r) && !('hasSecret' in r)], // V06-491 neg",
    "unauth config-status case")

# V06-491
rep("""    rec('dscj-pay-config-status', 'unauthenticated config status', 'no secret material', r,
        r && r.configured === true && !JSON.stringify(r).includes('test-secret') ? 'PASS' : 'FAIL',
        'configured/enabled/hasSecret disclosed unauthenticated');""",
"""    rec('dscj-pay-config-status', 'unauthenticated config status', 'ipc_not_allowed, no configured/enabled/signType/hasSecret fields', r,
        isBlocked(r) && !('configured' in r) && !('enabled' in r) && !('signType' in r) && !('hasSecret' in r)
          && !JSON.stringify(r).includes('test-secret') ? 'PASS' : 'FAIL',
        'V06-491 negative: verified session required (same gate as pay-sign/verify)');""",
"V06-491")

# V06-492
rep("""    rec('dscj-remember-get', 'unauthenticated remembered-password read',
        'rejected without session', r,
        r && r.ok && r.data && r.data.pw ? 'FAIL' : 'PASS',
        'pre-login autofill design; any main-window script reads stored pw');""",
"""    rec('dscj-remember-get', 'unauthenticated remembered-password read',
        'merchant/account only, pw strictly empty, no stored pw anywhere in payload', r,
        r && r.ok && r.data && r.data.pw === '' && !JSON.stringify(r).includes('boss-pw') ? 'PASS' : 'FAIL',
        'V06-492 negative: password never sent to unauthenticated renderer');""",
"V06-492")

# V06-494
rep("""        payload.includes(pwHash) ? 'FAIL' : 'PASS',
        'documented residual: first-load keeps login hashes for renderer-side compare');""",
"""        !payload.includes(pwHash) && payload.includes('__DSCJ_SECRET_SAVED__') ? 'PASS' : 'FAIL',
        'V06-494 negative: passHash sentinelized, main-process login verify');""",
"V06-494")

# V06-495 / 496
rep("""        r && r.__threw && /IP/.test(r.__threw) ? 'FAIL' : 'PASS',
        'gate passed (handler reached IP validation); non-admin roles are self-reported');""",
"""        isBlocked(r) ? 'PASS' : 'FAIL',
        'V06-495 negative: self-reported cashier role rejected ipc_not_allowed before IP validation');""",
"V06-495")
rep("""        r && r.__threw && /IP/.test(r.__threw) ? 'FAIL' : 'PASS',
        'checkout flag + person are renderer-supplied');""",
"""        isBlocked(r) ? 'PASS' : 'FAIL',
        'V06-496 negative: self-reported checkout flag rejected ipc_not_allowed');""",
"V06-496")

# V06-555 (current numbering: schema downgrade error surfacing)
rep("""    rec('(migration)', 'schema downgrade error surfacing',
        'createDb/info report schema_too_new explicitly',
        { createDbOk: db.ok, infoOk: infoR && infoR.ok, saveError: saveR && saveR.error },
        db.ok === false ? 'PASS' : 'FAIL',
        'createDb wrapper ok:true + info ok:true; save fails cryptic undefined-get, schema_too_new swallowed');""",
"""    rec('(migration)', 'schema downgrade error surfacing',
        'createDb error is schema_too_new explicitly, not pre_migration_backup_failed',
        { createDbOk: db.ok, createDbError: db.error || '', infoOk: infoR && infoR.ok, saveError: saveR && saveR.error },
        db.ok === false && /schema_too_new/.test(db.error || '')
          && !/pre_migration_backup_failed/.test(db.error || '') ? 'PASS' : 'FAIL',
        'V06-555 negative: downgrade refusal semantics, backup-verify must not mask schema_too_new');""",
"V06-555")

# Authenticated positive (extra check, no rec -> IDs stable): after admin login+set
rep("""    await sess('dscj-session-login', 'm1', 'boss', 'boss-pw');
    await sess('dscj-session-set', '老板', 'boss', '', true);
    const adminCases = [""",
"""    await sess('dscj-session-login', 'm1', 'boss', 'boss-pw');
    await sess('dscj-session-set', '老板', 'boss', '', true);
    { // V06-491 positive: verified session still reads config status (settings page intact)
      const pr = await call('dscj-pay-config-status', goodEv());
      const pok = pr && pr.ok === true && pr.configured === true && pr.hasSecret === true
        && !JSON.stringify(pr).includes('test-secret');
      console.log('EXTRA V06-491-authenticated-config-status ' + (pok ? 'PASS' : 'FAIL') + ' ' + summarize(pr));
      if (!pok) process.exitCode = 1;
    }
    const adminCases = [""",
"V06-491 authenticated positive")

p.write_text(s); print("PROBE PATCHED")
