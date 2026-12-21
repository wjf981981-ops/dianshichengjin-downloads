'use strict';
/* split-gpt 边界探针: loader/products/域分类/补丁零互引/ctx四分/函数名不重不漏(抽取集) */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..'),APP=path.join(ROOT,'app');
let pass=0,fail=0;const ok=(n,c,x)=>{c?(pass++,console.log('PASS',n)):(fail++,console.log('FAIL',n,x||''))};
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'manifest.json'),'utf8'));
const loader=fs.readFileSync(path.join(APP,'renderer/app/loader.js'),'utf8');
const mods=[...loader.match(/var MODULES=\[(.*?)];/s)[1].matchAll(/"([^"]+)"/g)].map(x=>x[1]);
ok('loader entries exist '+mods.length,mods.every(m=>fs.existsSync(path.join(APP,'renderer',m))));
ok('defer at patch-01',/patch-01/.test(mods[manifest.deferIndex]));
// products: 每抽取函数在 products 文件定义一次, 原文件不再定义, loader 中在原文件之前
let prodOk=true,detail=[];
for(const x of manifest.productsExtracted){
 const prod=fs.readFileSync(path.join(APP,'renderer',x.out),'utf8');
 const orig=fs.readFileSync(path.join(APP,'renderer',x.file),'utf8');
 if(mods.indexOf(x.out)>=mods.indexOf(x.file)){prodOk=false;detail.push('order '+x.out)}
 for(const fn of x.functions){
  const re=new RegExp('^function '+fn+'\\(','m');
  if(!re.test(prod)||re.test(orig)){prodOk=false;detail.push(fn)}}}
ok('products extracted once+order',prodOk,detail.slice(0,5));
// 语法全量
function walk(d,o=[]){for(const n of fs.readdirSync(d)){const p=path.join(d,n);fs.statSync(p).isDirectory()?walk(p,o):o.push(p)}return o}
const js=walk(APP).filter(f=>f.endsWith('.js'));let syn=[];
for(const f of js){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){syn.push(path.relative(APP,f))}}
ok('syntax all js '+js.length,syn.length===0,syn);
// 域分类覆盖
const csv=fs.readFileSync(path.join(ROOT,'domain-manifest.csv'),'utf8').trim().split('\n').slice(1);
ok('domain manifest covers all js',csv.length===js.length,[csv.length,js.length]);
// 补丁零互引: patch 文件不引用其它 patch 文件名/业态 boot 名
const patchFiles=js.filter(f=>/patch-\d+/.test(f));
let cross=[];
for(const f of patchFiles){const t=fs.readFileSync(f,'utf8');
 for(const g of patchFiles){if(f!==g&&t.includes(path.basename(g)))cross.push(path.basename(f)+'->'+path.basename(g))}}
ok('patches no cross-reference',cross.length===0,cross);
// ctx 四分 + CTX 清单
ok('multi-machine four files',['mm-sync-core.js','mm-sync-apply.js','mm-cross-member.js','mm-cross-inventory.js']
 .every(n=>fs.existsSync(path.join(APP,'database/repositories',n))));
ok('CTX.md present',fs.existsSync(path.join(APP,'database/CTX.md')));
console.log('RESULT',pass+'/'+(pass+fail));process.exit(fail?1:0);
