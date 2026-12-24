'use strict';
/* Node side of the fix41 full Unicode differential.
   Loads casefold()/nfc() and the pinned tables from
   verify-hashes.cjs (head only, before its CLI body) and emits
   one JSON line per category: exact case count + SHA-256 over
   the canonical encoding "inHex>outHex\n" of every case.
   unicode-full-differential.py computes the identical digests
   with the Python implementation and with the Unicode 15.0.0
   unicodedata oracle; equality of all three is required.
   Node's own ICU/Unicode version is NOT used as an oracle
   (it is not 15.0.0 on current runners); it is only reported. */
const fs = require('fs'), path = require('path');
const crypto = require('crypto');
const W = __dirname;
const src = fs.readFileSync(path.join(W, 'verify-hashes.cjs'), 'utf8');
const head = src.split('const root = path.resolve')[0];
const api = new Function('require', '__dirname', '__filename', head +
  ';return {casefold, nfc, CASEFOLD, DECOMP, CCC, COMP};')(
  require, W, path.join(W, 'verify-hashes.cjs'));
const { casefold, nfc, CASEFOLD, DECOMP, CCC, COMP } = api;

/* fix41 strict shared-vector loader: fatal UTF-8, duplicate
   keys, key order, lone-surrogate/illegal-scalar escapes,
   non-finite/float/string/bool/negative numbers all rejected.
   JSON.parse alone accepts duplicate keys and lone surrogates,
   so vectors go through this strict parser instead. */
function strictParseJson(text) {
  let i = 0;
  const fail = (m) => { throw new Error('vectors:' + m + '@' + i); };
  const ws = () => { while (i < text.length && ' \t\n\r'.includes(text[i])) i++; };
  function parseString() {
    if (text[i] !== '"') fail('string');
    i++; let out = '';
    while (i < text.length) {
      const ch = text[i++];
      if (ch === '"') return out;
      if (ch < ' ' || (ch >= '\u007f' && ch <= '\u009f'))
        fail('control-or-c1-in-string');
      if (ch !== '\\') { out += ch; continue; }
      const e = text[i++];
      const simple = { '"': '"', '\\': '\\', '/': '/', b: '\b',
        f: '\f', n: '\n', r: '\r', t: '\t' };
      if (e in simple) { out += simple[e]; continue; }
      if (e !== 'u') fail('bad-escape');
      const hex4 = () => {
        const h = text.slice(i, i + 4);
        if (!/^[0-9a-fA-F]{4}$/.test(h)) fail('bad-unicode-escape');
        i += 4; return parseInt(h, 16);
      };
      let cp = hex4();
      if (cp >= 0x7F && cp <= 0x9F) fail('c1-escape');
      if (cp >= 0xD800 && cp <= 0xDBFF) {
        if (text[i] !== '\\' || text[i + 1] !== 'u')
          fail('lone-high-surrogate');
        i += 2;
        const lo = hex4();
        if (lo < 0xDC00 || lo > 0xDFFF) fail('lone-high-surrogate');
        cp = 0x10000 + ((cp - 0xD800) << 10) + (lo - 0xDC00);
      } else if (cp >= 0xDC00 && cp <= 0xDFFF) {
        fail('lone-low-surrogate');
      }
      out += String.fromCodePoint(cp);
    }
    fail('unterminated-string');
  }
  function parseValue() {
    ws();
    const ch = text[i];
    if (ch === '{') {
      i++; ws(); const obj = {}; const keys = [];
      if (text[i] === '}') { i++; return { __obj: obj, __keys: keys }; }
      for (;;) {
        ws(); const k = parseString();
        if (keys.includes(k)) fail('duplicate-key:' + k);
        keys.push(k); ws();
        if (text[i++] !== ':') fail('colon');
        obj[k] = parseValue(); ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === '}') { i++; break; }
        fail('object-sep');
      }
      return { __obj: obj, __keys: keys };
    }
    if (ch === '[') {
      i++; ws(); const arr = [];
      if (text[i] === ']') { i++; return arr; }
      for (;;) {
        arr.push(parseValue()); ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === ']') { i++; break; }
        fail('array-sep');
      }
      return arr;
    }
    if (ch === '"') return parseString();
    if (text.startsWith('true', i)) { i += 4; return true; }
    if (text.startsWith('false', i)) { i += 5; return false; }
    if (text.startsWith('null', i)) { i += 4; return null; }
    const m = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?/.exec(text.slice(i));
    if (!m) fail('bad-value');
    i += m[0].length;
    // fix41 lexeme boundary: a number must end at a JSON
    // delimiter; 1abc / 01 / 1. / 1e / 0x1 / 1+1 are one bad
    // lexeme, not a valid number plus trailing junk.
    const nxt = text[i];
    if (nxt !== undefined && !' \t\n\r,}]'.includes(nxt))
      fail('bad-number-lexeme-boundary');
    if (m[0].length > 32) fail('number-lexeme-too-long');
    return { __num: m[0] };
  }
  const v = parseValue(); ws();
  if (i !== text.length) fail('trailing-data');
  return v;
}
function loadVectors(bytesIn) {
  // fix41: pinned path only (or explicit stdin bytes for
  // fault injection); no environment override.
  const bytes = bytesIn ||
    fs.readFileSync(path.join(W, 'unicode-path-vectors.json'));
  if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB &&
      bytes[2] === 0xBF) throw new Error('vectors:bom');
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (e) { throw new Error('vectors:invalid-utf8'); }
  for (const ch of text) {
    const o = ch.codePointAt(0);
    if ((o >= 0xD800 && o <= 0xDFFF) ||
        (o >= 0x7F && o <= 0x9F) ||
        (o < 0x20 && !'\t\n\r'.includes(ch)))
      throw new Error('vectors:control-or-c1');
  }
  const top = strictParseJson(text);
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!top.__keys || !eq(top.__keys, ['cases', 'note', 'spec']))
    throw new Error('vectors:top-keys-order-or-set');
  const cases = top.__obj.cases;
  if (!Array.isArray(cases) || cases.length !== 35)
    throw new Error('vectors:case-count');
  const names = new Set(); let totalPaths = 0; const out = [];
  const base = ['expect', 'files', 'name', 'paths',
    'expectChecked', 'expectMismatch'];
  for (const raw of cases) {
    if (!raw.__keys || !(eq(raw.__keys, base) ||
        eq(raw.__keys, base.concat('expectMismatchWin32'))))
      throw new Error('vectors:case-keys-order-or-set');
    const c = raw.__obj;
    if (c.expect !== 'pass' && c.expect !== 'reject')
      throw new Error('vectors:expect');
    if (typeof c.name !== 'string' || !c.name || names.has(c.name))
      throw new Error('vectors:name');
    names.add(c.name);
    for (const f of ['files', 'paths']) {
      if (!Array.isArray(c[f]) || !c[f].length)
        throw new Error('vectors:' + f);
      for (const v of c[f])
        if (typeof v !== 'string' || !v) throw new Error('vectors:' + f);
    }
    totalPaths += c.paths.length;
    const plain = { expect: c.expect, files: c.files, name: c.name,
      paths: c.paths };
    for (const f of ['expectChecked', 'expectMismatch',
                     'expectMismatchWin32']) {
      if (!(f in c)) continue;
      const v = c[f];
      if (!v || typeof v !== 'object' || !('__num' in v) ||
          !/^(0|[1-9][0-9]{0,14})$/.test(v.__num) ||
          !Number.isSafeInteger(Number(v.__num)))
        throw new Error('vectors:not-nonneg-integer:' + f);
      plain[f] = Number(v.__num);
    }
    out.push(plain);
  }
  if (totalPaths !== 61)
    throw new Error('vectors:path-total ' + totalPaths + ' want 49');
  return { cases: out };
}
if (process.argv.includes('--validate-vectors-only') ||
    process.argv.includes('--validate-vectors-stdin')) {
  try {
    const v = process.argv.includes('--validate-vectors-stdin')
      ? loadVectors(fs.readFileSync(0)) : loadVectors();
    console.log('vectors ok cases=' + v.cases.length + ' paths=' +
      v.cases.reduce((a, c) => a + c.paths.length, 0));
    process.exit(0);
  } catch (e) {
    console.log('FAIL ' + e.message);
    process.exit(1);
  }
}

const cps = (s) => [...s].map((c) => c.codePointAt(0));
const hex = (a) => a.map((x) => x.toString(16)).join(',');
function digestCategory(name, cases) {
  const h = crypto.createHash('sha256');
  let count = 0;
  for (const [input, output] of cases) {
    h.update(hex(input) + '>' + hex(output) + '\n');
    count++;
  }
  console.log(JSON.stringify(
    { category: name, count, sha256: h.digest('hex') }));
  return count;
}
function* singles(fn) {
  for (let cp = 0; cp < 0x110000; cp++) {
    if (cp >= 0xD800 && cp <= 0xDFFF) continue;
    yield [[cp], cps(fn(String.fromCodePoint(cp)))];
  }
}
console.log(JSON.stringify({ node: process.version,
  nodeUnicode: process.versions.unicode || 'unknown' }));
digestCategory('singles-nfc', singles(nfc));
digestCategory('singles-casefold', singles(casefold));
digestCategory('casefold-mappings',
  [...CASEFOLD.keys()].sort((a, b) => a - b)
    .map((cp) => [[cp], cps(casefold(String.fromCodePoint(cp)))]));
digestCategory('decomp-strings',
  [...DECOMP.keys()].sort((a, b) => a - b).map((cp) => {
    const input = DECOMP.get(cp);
    return [input, cps(nfc(String.fromCodePoint(...input)))];
  }));
digestCategory('comp-pairs',
  [...COMP.keys()].sort((a, b) => a - b).map((k) => {
    const input = [Math.floor(k / 0x110000), k % 0x110000];
    return [input, cps(nfc(String.fromCodePoint(...input)))];
  }));
digestCategory('hangul', (function* () {
  for (let cp = 0xAC00; cp < 0xAC00 + 11172; cp++)
    yield [[cp], cps(nfc(String.fromCodePoint(cp)))];
})());
{
  const marks = new Map();
  for (const [cp, v] of CCC) if (!marks.has(v[0])) marks.set(v[0], cp);
  const vals = [...marks.keys()].sort((a, b) => a - b);
  digestCategory('ccc-order', (function* () {
    for (const a of vals) for (const b of vals) {
      if (a === b) continue;
      const input = [0x61, marks.get(a), marks.get(b)];
      yield [input, cps(nfc(String.fromCodePoint(...input)))];
    }
  })());
}
/* Official NFC_QC classes (DerivedNormalizationProps 15.0.0). */
const qc = new Map();
for (const raw of fs.readFileSync(path.join(W,
    'unicode-official/DerivedNormalizationProps.txt'), 'utf8')
    .split('\n')) {
  const f = raw.split('#')[0].split(';').map((x) => x.trim());
  if (f.length >= 3 && f[1] === 'NFC_QC') {
    const [lo, hi] = f[0].split('..');
    for (let cp = parseInt(lo, 16);
         cp <= parseInt(hi || lo, 16); cp++) qc.set(cp, f[2]);
  }
}
digestCategory('nfc-qc-entries',
  [...qc.keys()].sort((a, b) => a - b)
    .map((cp) => [[cp], cps(nfc(String.fromCodePoint(cp)))]));
/* NFC_QC=M context cases: M means "maybe" -- the character is
   unchanged alone and in a non-composing context, but changes
   in a composing context (and an equal-CCC intervening mark
   blocks composition). Generation mirrors the Python driver
   exactly; semantic counts are emitted for assertion there. */
{
  const seconds = new Map();
  for (const [k, v] of COMP) {
    const second = k % 0x110000;
    if (!seconds.has(second)) seconds.set(second, []);
    seconds.get(second).push([Math.floor(k / 0x110000), v[0]]);
  }
  for (const list of seconds.values()) list.sort((a, b) => a[0] - b[0]);
  const cccOf = (cp) => (CCC.has(cp) ? CCC.get(cp)[0] : 0);
  const mList = [...qc.keys()].filter((cp) => qc.get(cp) === 'M')
    .sort((a, b) => a - b);
  const cases = [];
  const sem = { m: mList.length, aloneUnchanged: 0,
    composingChanged: 0, noncomposingUnchanged: 0, blocked: 0,
    blockedNotComposed: 0 };
  for (const cp of mList) {
    const alone = cps(nfc(String.fromCodePoint(cp)));
    cases.push([[cp], alone]);
    if (alone.length === 1 && alone[0] === cp) sem.aloneUnchanged++;
    let starter, composed;
    if (seconds.has(cp)) [starter, composed] = seconds.get(cp)[0];
    else if (cp >= 0x1161 && cp <= 0x1175) {
      starter = 0x1100;
      composed = 0xAC00 + (cp - 0x1161) * 28;
    } else if (cp >= 0x11A8 && cp <= 0x11C2) {
      starter = 0xAC00; composed = 0xAC00 + (cp - 0x11A7);
    } else throw new Error('no composing starter for M ' + cp.toString(16));
    const compOut = cps(nfc(String.fromCodePoint(starter, cp)));
    cases.push([[starter, cp], compOut]);
    if (!(compOut.length === 2 && compOut[0] === starter &&
          compOut[1] === cp)) sem.composingChanged++;
    let noncomp = null;
    for (const cand of [0x62, 0x20, 0x61, 0x3B2, 0x4E2D]) {
      const out = cps(nfc(String.fromCodePoint(cand, cp)));
      if (out.length === 2 && out[0] === cand && out[1] === cp) {
        noncomp = [cand, out]; break;
      }
    }
    if (!noncomp) throw new Error('no noncomposing ctx ' + cp.toString(16));
    cases.push([[noncomp[0], cp], noncomp[1]]);
    sem.noncomposingUnchanged++;
    const cc = cccOf(cp);
    if (cc > 0 && seconds.has(cp)) {
      let blocker = null;
      for (const [other, v] of CCC)
        if (v[0] === cc && other !== cp &&
            (blocker === null || other < blocker)) blocker = other;
      if (blocker !== null) {
        const input = [starter, blocker, cp];
        const out = cps(nfc(String.fromCodePoint(...input)));
        cases.push([input, out]);
        sem.blocked++;
        if (!(out.length === 1 && out[0] === composed) &&
            out.includes(cp)) sem.blockedNotComposed++;
      }
    }
  }
  digestCategory('nfc-qc-m-contexts', cases);
  console.log(JSON.stringify({ category: 'nfc-qc-m-semantics',
    ...sem }));
}
/* Shared path vectors: dupKey = NFC(casefold(path)) per path. */
{
  const vec = loadVectors();
  const cases = [];
  for (const c of vec.cases)
    for (const p of c.paths)
      cases.push([cps(p), cps(nfc(casefold(p)))]);
  digestCategory('path-vector-dupkeys', cases);
}
