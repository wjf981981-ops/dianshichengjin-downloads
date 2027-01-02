'use strict';
// 规模门禁（真 AST）：acorn 8.19.2 解析，禁止正则猜函数。
// 文件≤500物理行、函数≤80物理行；多目录扫描；vendor 第三方例外跳过并计数。
const fs = require('fs');
const path = require('path');
const acorn = require('./vendor/acorn/dist/acorn.js');
const FILE_LIMIT = 500;
const FN_LIMIT = 80;
const FN_TYPES = new Set(['FunctionDeclaration', 'FunctionExpression',
  'ArrowFunctionExpression']);
function collectFunctions(node, out) {
  if (!node || typeof node.type !== 'string') return;
  if (FN_TYPES.has(node.type) && node.loc) {
    out.push({ start: node.loc.start.line, end: node.loc.end.line,
      kind: node.type });
  }
  for (const key of Object.keys(node)) {
    const v = node[key];
    if (Array.isArray(v)) v.forEach((c) => collectFunctions(c, out));
    else if (v && typeof v === 'object') collectFunctions(v, out);
  }
}
function parseFunctions(src, lineOffset) {
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module',
    locations: true, allowReturnOutsideFunction: true });
  const fns = [];
  collectFunctions(ast, fns);
  return fns.map((f) => ({ ...f, start: f.start + lineOffset,
    end: f.end + lineOffset }));
}
function scriptBlocks(name, src) {
  if (!name.endsWith('.vue')) return [{ code: src, offset: 0 }];
  const blocks = [];
  const re = /<script[^>]*>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const codeStart = m.index + m[0].indexOf(m[1]);
    blocks.push({ code: m[1],
      offset: src.slice(0, codeStart).split('\n').length - 1 });
  }
  return blocks;
}
function checkSource(name, src) {
  const problems = [];
  const lines = src.split('\n').length;
  if (lines > FILE_LIMIT) problems.push(`${name}: file ${lines}>${FILE_LIMIT}`);
  if (name.endsWith('.css')) return problems;
  for (const b of scriptBlocks(name, src)) {
    let fns;
    try { fns = parseFunctions(b.code, b.offset); }
    catch (e) { problems.push(`${name}: AST parse failed: ${e.message}`); continue; }
    for (const f of fns) {
      const len = f.end - f.start + 1;
      if (len > FN_LIMIT) {
        problems.push(`${name}: ${f.kind} L${f.start}-${f.end} ${len}>${FN_LIMIT}`);
      }
    }
  }
  return problems;
}
function selfTest() {
  const big = 'x();\n'.repeat(90);
  const samples = {
    arrow: ['s.js', `const f = async () => {\n${big}};\n`],
    callback: ['s.js', `items.forEach(function* (x) {\n${big}});\n`],
    method: ['s.js', `const o = { get v() {\n${big}return 1; } };\n`],
    vue: ['s.vue', `<template><div/></template>\n<script setup>\n` +
      `const g = () => {\n${big}};\n</script>\n`],
  };
  const failed = [];
  for (const [kind, [name, src]] of Object.entries(samples)) {
    if (checkSource(name, src).length === 0) failed.push(kind);
  }
  const tricky = 'const s = "function f(){' + 'x'.repeat(200) + '}";\n';
  if (checkSource('s.js', tricky).length !== 0) failed.push('string-false-positive');
  return failed;
}
function walk(dir, out, stats) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'vendor') { stats.vendorSkipped++; continue; }
      walk(p, out, stats);
    } else if (/\.(js|mjs|cjs|vue|css)$/.test(e.name)) out.push(p);
  }
  return out;
}
function main() {
  const roots = process.argv.slice(2);
  if (!roots.length) { console.log('usage: size-gate <dir> [dir...]'); process.exit(2); }
  const failedSamples = selfTest();
  let problems = failedSamples.map((k) => `gate self-test failed: ${k}`);
  const stats = { vendorSkipped: 0 };
  let files = [];
  for (const root of roots) {
    if (!fs.existsSync(root)) { problems.push(`missing dir: ${root}`); continue; }
    files = files.concat(walk(root, [], stats));
  }
  for (const f of files) {
    problems = problems.concat(checkSource(f, fs.readFileSync(f, 'utf8')));
  }
  console.log(`dirs=${roots.join(',')} files=${files.length} ` +
    `vendorSkipped=${stats.vendorSkipped} ` +
    `selftest=${failedSamples.length === 0 ? 'PASS' : 'FAIL'}`);
  if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
  console.log('size gate PASS (AST acorn)');
}
if (require.main === module) main();
module.exports = { checkSource, selfTest, parseFunctions };
