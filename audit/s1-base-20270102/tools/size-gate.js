'use strict';
// 规模门禁：文件≤500行、函数≤80行（物理行含注释空行）。
// 无离线 AST 库：tokenizer 括号跨度识别函数声明/箭头/回调/方法/Vue script。
// 自测样本（箭头/回调/Vue 各一超限）检不出则门禁自身红灯。
const fs = require('fs');
const path = require('path');
const FILE_LIMIT = 500;
const FN_LIMIT = 80;

function stripStrings(src) {
  return src.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g,
    (m) => m.replace(/[^\n]/g, ' '));
}
function lineOf(src, idx) { return src.slice(0, idx).split('\n').length; }

function functionSpans(src) {
  const clean = stripStrings(src);
  const spans = [];
  const re = /\bfunction\b|=>|\b(?:async\s+)?[A-Za-z_$][\w$]*\s*\([^()]*\)\s*\{/g;
  let m;
  while ((m = re.exec(clean)) !== null) {
    let brace = clean.indexOf('{', m.index);
    if (brace < 0) continue;
    // 箭头表达式体无大括号则跳过（单行）
    if (m[0] === '=>' && clean.slice(m.index, brace).includes('\n') &&
        !/^\s*\{/.test(clean.slice(m.index + 2, brace + 1))) {
      // 仍按大括号跨度计，保守
    }
    let depth = 0; let i = brace;
    for (; i < clean.length; i++) {
      if (clean[i] === '{') depth++;
      else if (clean[i] === '}' && --depth === 0) break;
    }
    spans.push({ start: lineOf(clean, m.index), end: lineOf(clean, i) });
  }
  return spans;
}
function checkSource(name, src) {
  const problems = [];
  const lines = src.split('\n').length;
  if (lines > FILE_LIMIT) problems.push(`${name}: file ${lines}>${FILE_LIMIT}`);
  let body = src;
  if (name.endsWith('.vue')) {
    const scripts = [...src.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
      .map((x) => x[1]).join('\n');
    body = scripts;
  }
  for (const s of functionSpans(body)) {
    const len = s.end - s.start + 1;
    if (len > FN_LIMIT) problems.push(`${name}: function L${s.start}-${s.end} ${len}>${FN_LIMIT}`);
  }
  return problems;
}
function selfTest() {
  const big = 'x();\n'.repeat(90);
  const samples = {
    arrow: `const f = () => {\n${big}};\n`,
    callback: `items.forEach(function (x) {\n${big}});\n`,
    vue: `<template><div/></template>\n<script setup>\nconst g = () => {\n${big}};\n</script>\n`,
  };
  const failed = [];
  for (const [kind, src] of Object.entries(samples)) {
    const name = kind === 'vue' ? 'sample.vue' : 'sample.js';
    if (checkSource(name, src).length === 0) failed.push(kind);
  }
  return failed;
}
function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(js|vue|css)$/.test(e.name)) out.push(p);
  }
  return out;
}
function main() {
  const root = process.argv[2] || '.';
  const failedSamples = selfTest();
  let problems = failedSamples.map((k) => `gate self-test failed: ${k}`);
  const files = walk(root, []);
  for (const f of files) problems = problems.concat(checkSource(f, fs.readFileSync(f, 'utf8')));
  console.log(`files=${files.length} selftest=${failedSamples.length === 0 ? 'PASS' : 'FAIL'}`);
  if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
  console.log('size gate PASS');
}
if (require.main === module) main();
module.exports = { checkSource, selfTest };
