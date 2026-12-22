#!/usr/bin/env node
'use strict';
/*
 * AST code-size checker (acorn) — replaces the regex/brace-counting checker
 * (check-code-size.py / recount.cjs funcs()) whose string/comment stripper
 * does not tokenize regex literals, so `//`, quotes or braces inside a regex
 * literal corrupt function boundaries in both directions (false positives
 * AND false negatives).
 *
 * Caliber (documented, deterministic):
 *   files      : every *.js under --root, sorted; parsed with acorn
 *                ecmaVersion 2022, sourceType script,
 *                allowReturnOutsideFunction (the .parts/ fragments are
 *                statement fragments of split files).
 *   functions  : ALL FunctionDeclaration / FunctionExpression /
 *                ArrowFunctionExpression nodes (incl. methods, getters,
 *                setters, callbacks). Name = own id, else inferred from
 *                variable declarator / assignment target / property key,
 *                else <anon>. start_line/start_column disambiguate.
 *   lines      : physical lines, loc.end.line - loc.start.line + 1.
 *   complexity : 1 + decision nodes in the whole subtree INCLUDING nested
 *                functions. Decision nodes mirror the old checker token set
 *                exactly: IfStatement, For/ForIn/ForOf, While, DoWhile,
 *                SwitchCase with a test (`case`, not `default`),
 *                CatchClause, LogicalExpression && / ||.
 *                (Ternary / ?? / ?. are NOT counted, same as old checker.)
 *                This column is directly comparable to the old checker:
 *                where the old checker's boundaries were right, the numbers
 *                match exactly (e.g. qrcode 222/42/18/17/16, __fsc901 64).
 *   complexity_own : same decision set, but nested functions excluded
 *                (standard cyclomatic complexity; no double counting of
 *                callbacks inside a wrapper). Recommended gate column.
 *   over_limit     : lines > 100 || complexity > 15     (old gate thresholds)
 *   over_limit_own : lines > 100 || complexity_own > 15
 *   category   : third-party-qrcode for renderer/shared/00-qrcode.js
 *                (qrcodejs 1.0.0 MIT, header lines 1-2 of that file),
 *                own for everything else.
 *
 * Also reproduces the old regex checker verbatim (funcs() from recount.cjs)
 * and classifies each of its over-limit rows against the AST rows:
 *   third-party  : in the qrcode file
 *   true-residual: AST over_limit too
 *   false-positive: AST within limits (regex-literal boundary corruption)
 *
 * Usage:
 *   node check-ast.cjs [--root <appDir>] [--out <functions.csv>]
 *                      [--summary <summary.json>] [--gate]
 * Defaults: root = ../func-split-622/app, out/summary next to this script.
 * Exit: 0 = scan complete (parse failures, if any, are listed and exit 2).
 *       --gate additionally exits 1 when any own (non-third-party) function
 *       is over_limit_own.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function loadAcorn() {
  const candidates = [];
  if (process.env.ACORN_PATH) candidates.push(process.env.ACORN_PATH);
  candidates.push('acorn');
  // vendored copy used by func-split-622/engine.cjs
  candidates.push(require('path').join(__dirname,'vendor/acorn/dist/acorn.js'));
  for (const c of candidates) {
    try { return require(c); } catch (_) { /* try next */ }
  }
  throw new Error('acorn not found; set ACORN_PATH to acorn dist file');
}
const acorn = loadAcorn();

const MAX_LINES = 100;
const MAX_CX = 15;
// Third-party exceptions are validated, not path-trusted: every entry in
// CODE_EXCEPTIONS.json must match the file on disk (path under app root,
// sha256, byte size) and declare a license; any mismatch is fail-closed.
function loadExceptions(root) {
  const file = path.join(__dirname, 'CODE_EXCEPTIONS.json');
  let list;
  try { list = JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { console.error('EXCEPTION-FAIL cannot read CODE_EXCEPTIONS.json: ' + e.message); process.exit(2); }
  if (!Array.isArray(list)) { console.error('EXCEPTION-FAIL CODE_EXCEPTIONS.json not an array'); process.exit(2); }
  const ok = new Set();
  for (const ex of list) {
    const rel = String(ex.path || '').replace(/^app\//, '');
    const abs = path.join(root, rel);
    const fail = (m) => { console.error(`EXCEPTION-FAIL ${ex.path}: ${m}`); process.exit(2); };
    if (!rel || rel.includes('..')) fail('bad path');
    if (!ex.license) fail('missing license');
    if (!/^[0-9a-f]{64}$/.test(ex.sha256 || '')) fail('bad sha256 field');
    if (!Number.isInteger(ex.bytes) || ex.bytes <= 0) fail('bad bytes field');
    let buf;
    try { buf = fs.readFileSync(abs); } catch (e) { fail('file missing: ' + e.message); }
    if (buf.length !== ex.bytes) fail(`size ${buf.length} != declared ${ex.bytes}`);
    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    if (sha !== ex.sha256) fail(`sha256 ${sha} != declared ${ex.sha256}`);
    console.log(`EXCEPTION-OK ${rel} bytes=${buf.length} sha256=${sha} license=${ex.license}`);
    ok.add(rel);
  }
  return ok;
}

const args = process.argv.slice(2);
function argVal(name, dflt) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
}
const ROOT = path.resolve(argVal('--root', path.join(__dirname, 'app')));
const OUT = path.resolve(argVal('--out', path.join(__dirname, 'functions.csv')));
const SUMMARY = path.resolve(argVal('--summary', path.join(__dirname, 'summary.json')));
const GATE = args.includes('--gate');
const THIRD_PARTY_FILES = loadExceptions(ROOT);

const FN_TYPES = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const isFn = (n) => n && FN_TYPES.has(n.type);

function children(n) {
  const out = [];
  for (const k in n) {
    if (k === 'loc' || k === 'start' || k === 'end') continue;
    const v = n[k];
    if (Array.isArray(v)) {
      for (const c of v) if (c && typeof c.type === 'string') out.push(c);
    } else if (v && typeof v === 'object' && typeof v.type === 'string') {
      out.push(v);
    }
  }
  return out;
}

function isDecision(n) {
  switch (n.type) {
    case 'IfStatement':
    case 'ForStatement':
    case 'ForInStatement':
    case 'ForOfStatement':
    case 'WhileStatement':
    case 'DoWhileStatement':
    case 'CatchClause':
      return true;
    case 'SwitchCase':
      return !!n.test; // `case` only, not `default` (old checker counted \bcase\b)
    case 'LogicalExpression':
      return n.operator === '&&' || n.operator === '||';
    default:
      return false;
  }
}

function complexity(fn, ownOnly) {
  let cx = 1;
  const stack = children(fn);
  while (stack.length) {
    const n = stack.pop();
    if (ownOnly && isFn(n)) continue; // nested function counted as its own row
    if (isDecision(n)) cx++;
    for (const c of children(n)) stack.push(c);
  }
  return cx;
}

function keyName(key) {
  if (!key) return null;
  if (key.type === 'Identifier') return key.name;
  if (key.type === 'Literal') return String(key.value);
  if (key.type === 'PrivateIdentifier') return '#' + key.name;
  return null;
}

function inferName(node, parent) {
  if (node.id && node.id.name) return node.id.name;
  if (!parent) return '<anon>';
  if (parent.type === 'VariableDeclarator') return keyName(parent.id) || '<anon>';
  if (parent.type === 'AssignmentExpression') {
    const l = parent.left;
    if (l.type === 'Identifier') return l.name;
    if (l.type === 'MemberExpression') return keyName(l.property) || '<anon>';
  }
  if (parent.type === 'Property' || parent.type === 'MethodDefinition' || parent.type === 'PropertyDefinition') {
    const base = keyName(parent.key) || '<anon>';
    if (parent.kind === 'get') return 'get ' + base;
    if (parent.kind === 'set') return 'set ' + base;
    return base;
  }
  if (parent.type === 'ExportDefaultDeclaration') return '<default>';
  return '<anon>';
}

// --- old regex checker, verbatim logic from func-split-622/recount.cjs ---
function checkerFuncs(text) {
  const clean = text.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\/\*.*?\*\//gs, "''");
  const out = [];
  const re = /function\s*([A-Za-z_$][\w$]*)?\s*\([^)]*\)\s*\{/g;
  let m;
  while ((m = re.exec(clean))) {
    let depth = 1, i = re.lastIndex;
    while (i < clean.length && depth) { depth += (clean[i] === '{') - (clean[i] === '}'); i++; }
    const body = clean.slice(m.index, i);
    out.push({
      name: m[1] || '<anon>',
      lines: body.split('\n').length,
      cx: 1 + ((body.match(/\b(if|for|while|case|catch)\b|&&|\|\|/g) || []).length),
    });
  }
  return out;
}

function walkJs(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkJs(p, out);
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

function csvCell(v) {
  const s = String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function main() {
  const files = walkJs(ROOT, []).sort();
  const rows = [];
  const parseFailures = [];
  const checkerOver = [];
  let checkerTotal = 0;

  for (const file of files) {
    const rel = path.relative(ROOT, file).split(path.sep).join('/');
    const src = fs.readFileSync(file, 'utf8');

    for (const fn of checkerFuncs(src)) {
      checkerTotal++;
      if (fn.lines > MAX_LINES || fn.cx > MAX_CX) checkerOver.push({ file: rel, ...fn });
    }

    let ast;
    try {
      ast = acorn.parse(src, {
        ecmaVersion: 2022,
        locations: true,
        sourceType: 'script',
        allowReturnOutsideFunction: true,
      });
    } catch (e) {
      parseFailures.push({ file: rel, error: e.message });
      continue;
    }

    const category = THIRD_PARTY_FILES.has(rel) ? 'third-party-qrcode' : 'own';
    const stack = [[ast, null]];
    while (stack.length) {
      const [node, parent] = stack.pop();
      if (isFn(node)) {
        const lines = node.loc.end.line - node.loc.start.line + 1;
        const cx = complexity(node, false);
        const cxOwn = complexity(node, true);
        rows.push({
          file: rel,
          name: inferName(node, parent),
          kind: node.type,
          start_line: node.loc.start.line,
          start_column: node.loc.start.column,
          end_line: node.loc.end.line,
          lines,
          complexity: cx,
          complexity_own: cxOwn,
          over_limit: lines > MAX_LINES || cx > MAX_CX ? 1 : 0,
          over_limit_own: lines > MAX_LINES || cxOwn > MAX_CX ? 1 : 0,
          category,
        });
      }
      for (const c of children(node)) stack.push([c, node]);
    }
  }

  rows.sort((a, b) =>
    a.file.localeCompare(b.file) ||
    a.start_line - b.start_line ||
    a.start_column - b.start_column ||
    a.end_line - b.end_line);

  const header = ['file', 'name', 'kind', 'start_line', 'start_column', 'end_line',
    'lines', 'complexity', 'complexity_own', 'over_limit', 'over_limit_own', 'category'];
  const csv = [header.join(',')]
    .concat(rows.map((r) => header.map((h) => csvCell(r[h])).join(',')))
    .join('\n') + '\n';
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, csv);
  const csvSha256 = crypto.createHash('sha256').update(csv).digest('hex');

  // Classify each old-checker over-limit row against AST rows.
  const residual = checkerOver.map((c) => {
    let match = null;
    if (c.name !== '<anon>') {
      const named = rows.filter((r) => r.file === c.file && r.name === c.name);
      match = named.length === 1 ? named[0] : (named.find((r) => r.complexity === c.cx) || named[0] || null);
    } else {
      // anonymous (qrcode minified IIFE/methods): match by exact subtree cx
      match = rows.find((r) => r.file === c.file && r.complexity === c.cx && r.lines === c.lines) || null;
    }
    let verdict;
    if (THIRD_PARTY_FILES.has(c.file)) verdict = 'third-party';
    else if (match && match.over_limit) verdict = 'true-residual';
    else verdict = 'false-positive';
    return {
      file: c.file, name: c.name,
      checker_lines: c.lines, checker_cx: c.cx,
      ast_name: match ? match.name : null,
      ast_start_line: match ? match.start_line : null,
      ast_lines: match ? match.lines : null,
      ast_complexity: match ? match.complexity : null,
      ast_complexity_own: match ? match.complexity_own : null,
      verdict,
    };
  });

  const over = rows.filter((r) => r.over_limit);
  const overOwn = rows.filter((r) => r.over_limit_own);
  const byKind = {};
  for (const r of rows) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
  const verdictCounts = {};
  for (const r of residual) verdictCounts[r.verdict] = (verdictCounts[r.verdict] || 0) + 1;

  const summary = {
    root: ROOT,
    thresholds: { max_lines: MAX_LINES, max_complexity: MAX_CX },
    files: files.length,
    parse_failures: parseFailures,
    functions: rows.length,
    functions_by_kind: byKind,
    max_lines: rows.reduce((m, r) => Math.max(m, r.lines), 0),
    over_limit: over,
    over_limit_own: overOwn,
    checker: { functions: checkerTotal, over_limit: checkerOver.length },
    residual_classification: residual,
    residual_verdict_counts: verdictCounts,
    csv: OUT,
    csv_sha256: csvSha256,
  };
  fs.writeFileSync(SUMMARY, JSON.stringify(summary, null, 1) + '\n');

  console.log(`root=${ROOT}`);
  console.log(`files=${files.length} parse_failures=${parseFailures.length} functions=${rows.length} by_kind=${JSON.stringify(byKind)}`);
  console.log(`max_lines=${summary.max_lines} (limit ${MAX_LINES})`);
  console.log(`AST over_limit(subtree cx)=${over.length} over_limit_own=${overOwn.length}`);
  for (const r of over) {
    console.log(`  OVER ${r.file}:${r.start_line} ${r.name} lines=${r.lines} cx=${r.complexity} cx_own=${r.complexity_own} ${r.category}`);
  }
  console.log(`old checker functions=${checkerTotal} over_limit=${checkerOver.length} verdicts=${JSON.stringify(verdictCounts)}`);
  for (const r of residual) {
    console.log(`  RESIDUAL ${r.file} ${r.name} checker=${r.checker_lines}/${r.checker_cx} ast=${r.ast_name}@${r.ast_start_line} ${r.ast_lines}/${r.ast_complexity} own=${r.ast_complexity_own} => ${r.verdict}`);
  }
  console.log(`csv=${OUT} sha256=${csvSha256}`);
  console.log(`summary=${SUMMARY}`);

  if (parseFailures.length) process.exit(2);
  if (GATE) {
    const bad = overOwn.filter((r) => r.category === 'own');
    if (bad.length) {
      console.log(`GATE FAIL: ${bad.length} own function(s) over_limit_own`);
      process.exit(1);
    }
    console.log('GATE PASS');
  }
}

main();
