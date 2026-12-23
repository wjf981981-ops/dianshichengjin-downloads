'use strict';
/* split-gpt: 按 GPT/Gemini 逻辑边界标准在 split-deep2 独立副本上继续改。
   输入只读: ../split-deep2/app, ../audit-fail-fix/database (multi-machine 四分+CTX)
   输出: ./app ./tests BOUNDARIES.md domain-manifest.csv patch-registry.csv giant-functions.csv manifest.json
   不覆盖原可用版, 不打包。 */
const fs=require('fs'),path=require('path');
let acorn; try{acorn=require('acorn')}catch(e){acorn=require(path.join(process.env.HOME,'workspace/proactivity/code-scan-20261221/node_modules/acorn'))}
const ROOT=__dirname, SRC=path.join(ROOT,'..','split-deep2'), AUD=path.join(ROOT,'..','audit-fail-fix');
const APP=path.join(ROOT,'app');
const U04=path.join(ROOT,'u04');
const copyU04Modules=require('./copy-u04-modules.cjs');
fs.rmSync(APP,{recursive:true,force:true}); fs.rmSync(path.join(ROOT,'tests'),{recursive:true,force:true});
fs.cpSync(path.join(SRC,'app'),APP,{recursive:true});
fs.cpSync(path.join(SRC,'tests'),path.join(ROOT,'tests'),{recursive:true});
/* U04 模块不在 split-deep2 基线中; 必须从受控 canonical source 恢复,
   否则每次重建 app/ 都会把回滚守卫和 Setup 兜底静默删掉。 */
const u04Copied=copyU04Modules(U04,APP);
console.log('U04 modules restored and SHA-256 verified: '+u04Copied.length);
// probe 路径改指本副本
for(const n of fs.readdirSync(path.join(ROOT,'tests'))){const p=path.join(ROOT,'tests',n);if(!n.endsWith('.cjs'))continue;
 fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll('split-deep2/app','split-gpt/app').replaceAll('split-deep2 渲染层探针','split-gpt 渲染层探针'));}

// 1) ctx耦合: multi-machine 885行 -> 入口+四文件 (audit-fail 已验证版), CTX 清单入副本
const repo=path.join(APP,'database/repositories');
for(const n of ['multi-machine.js','mm-sync-core.js','mm-sync-apply.js','mm-cross-member.js','mm-cross-inventory.js'])
  fs.copyFileSync(path.join(AUD,'database/repositories',n),path.join(repo,n));
fs.copyFileSync(path.join(AUD,'database/CTX.md'),path.join(APP,'database/CTX.md'));

// 2) products 抽取: INDEX 48 函数, 顶层声明逐字抽到 modules/products/, loader 中紧贴原文件之前加载
const renderer=path.join(APP,'renderer');
const indexMd=fs.readFileSync(path.join(renderer,'modules/products/INDEX.md'),'utf8');
const entries=[...indexMd.matchAll(/- `(\w+)` — (\S+)/g)].map(m=>({name:m[1],file:m[2]}));
const byFile={}; const remaining=[];
for(const e of entries){
  const p=path.join(renderer,e.file); const src=fs.readFileSync(p,'utf8');
  let ast; try{ast=acorn.parse(src,{ecmaVersion:2022})}catch(err){remaining.push({...e,reason:'parse fail'});continue}
  const decl=ast.body.find(n=>n.type==='FunctionDeclaration'&&n.id&&n.id.name===e.name);
  if(!decl){remaining.push({...e,reason:e.file.includes('patch-')?'补丁闭包内, 强抽改作用域':'非顶层声明'});continue}
  (byFile[e.file]=byFile[e.file]||[]).push({name:e.name,text:src.slice(decl.start,decl.end),start:decl.start,end:decl.end});
}
const loaderPath=path.join(renderer,'app/loader.js');
let loader=fs.readFileSync(loaderPath,'utf8');
const mods=[...loader.match(/var MODULES=\[(.*?)];/s)[1].matchAll(/"([^"]+)"/g)].map(x=>x[1]);
const extracted=[];
for(const [file,fns] of Object.entries(byFile)){
  const p=path.join(renderer,file); let src=fs.readFileSync(p,'utf8');
  for(const f of [...fns].sort((a,b)=>b.start-a.start))
    src=src.slice(0,f.start)+'/* split-gpt: '+f.name+' 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */'+src.slice(f.end);
  fs.writeFileSync(p,src);
  const slug=file.replace(/^modules\//,'').replace(/\.js$/,'').replaceAll('/','-');
  const outRel='modules/products/from-'+slug+'.js';
  fs.writeFileSync(path.join(renderer,outRel),
    '/* split-gpt products 抽取: 原 '+file+' 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */\n'+
    fns.map(f=>f.text).join('\n')+'\n');
  const idx=mods.indexOf(file); if(idx<0)throw new Error('loader missing '+file);
  mods.splice(idx,0,outRel); extracted.push({file,out:outRel,functions:fns.map(f=>f.name)});
}
const deferOld=+loader.match(/if\(i===(\d+)&&/)[1];
const patchIdx=mods.findIndex(m=>/patch-01/.test(m));
loader=loader.replace(/var MODULES=\[.*?\];/s,'var MODULES=['+mods.map(m=>'"'+m+'"').join(', ')+'];')
             .replace(/if\(i===\d+&&/,'if(i==='+patchIdx+'&&');
fs.writeFileSync(loaderPath,loader);
fs.writeFileSync(path.join(renderer,'modules/products/INDEX.md'),
 '# 商品 products\n\nsplit-gpt: 顶层函数已逐字抽到本目录 from-*.js, loader 中紧贴原文件之前加载。\n\n## 已抽取 ('+extracted.reduce((s,x)=>s+x.functions.length,0)+')\n'+
 extracted.map(x=>'- `'+x.out+'` ← '+x.file+': '+x.functions.join(', ')).join('\n')+
 '\n\n## 未抽取 ('+remaining.length+', 补丁闭包/非顶层, 强抽改作用域)\n'+
 remaining.map(x=>'- `'+x.name+'` — '+x.file+' ('+x.reason+')').join('\n')+'\n');

// 3) 逻辑边界: 全文件域分类 安全/资金/履约/共享 + 补丁登记 + 巨型函数登记
function walk(d,o=[]){for(const n of fs.readdirSync(d)){const p=path.join(d,n);fs.statSync(p).isDirectory()?walk(p,o):o.push(p)}return o}
const jsFiles=walk(APP).filter(f=>f.endsWith('.js')).sort();
function domain(rel){
 if(/security|preload|ipc-session|25-supply-security|02-login/.test(rel))return 'security';
 if(/payment|finance|members|checkout|mempay|09-bills/.test(rel))return 'funds';
 if(/kitchen|print|waiter|tables|cashier|supply|inventory|devices|collaboration|multi-machine|mm-/.test(rel))return 'fulfillment';
 return 'shared';}
const rows=jsFiles.map(f=>{const rel=path.relative(APP,f);const lines=fs.readFileSync(f,'utf8').split('\n').length;
 return {rel,domain:domain(rel),lines}});
fs.writeFileSync(path.join(ROOT,'domain-manifest.csv'),'path,domain,lines\n'+rows.map(r=>r.rel+','+r.domain+','+r.lines).join('\n')+'\n');
const patches=rows.filter(r=>/patch-\d+/.test(r.rel));
fs.writeFileSync(path.join(ROOT,'patch-registry.csv'),'path,domain,lines,boundary\n'+patches.map(r=>{
 const b=/patch-04/.test(r.rel)?'快餐业态':/patch-05/.test(r.rel)?'奶茶业态':/patch-06/.test(r.rel)?'咖啡业态':/patch-07/.test(r.rel)?'零售业态':/patch-08/.test(r.rel)?'自助火锅业态':/patch-09/.test(r.rel)?'烘焙业态':/patch-12/.test(r.rel)?'多机同步':'单功能补丁';
 return r.rel+','+r.domain+','+r.lines+','+b}).join('\n')+'\n');
const giants=[];
for(const f of jsFiles){let ast;try{ast=acorn.parse(fs.readFileSync(f,'utf8'),{ecmaVersion:2022,locations:true})}catch(e){continue}
 (function rec(n){if(!n||typeof n!=='object')return;
  if(n.type==='FunctionDeclaration'&&n.id){const len=n.loc.end.line-n.loc.start.line+1;
   if(len>400)giants.push({lines:len,file:path.relative(APP,f),name:n.id.name});}
  for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(rec);else if(v&&typeof v==='object'&&v.type)rec(v)}})(ast);}
giants.sort((a,b)=>b.lines-a.lines);
fs.writeFileSync(path.join(ROOT,'giant-functions.csv'),'lines,file,function\n'+giants.map(g=>g.lines+','+g.file+','+g.name).join('\n')+'\n');
const byDomain={};rows.forEach(r=>{byDomain[r.domain]=(byDomain[r.domain]||0)+1});
const manifest={base:'split-deep2',loaderEntries:mods.length,deferIndex:patchIdx,
 productsExtracted:extracted,productsRemaining:remaining,
 multiMachine:['mm-sync-core.js','mm-sync-apply.js','mm-cross-member.js','mm-cross-inventory.js'],
 domainCounts:byDomain,totalJs:rows.length,patches:patches.length,giantsOver400:giants.length,
 maxFiles:rows.sort((a,b)=>b.lines-a.lines).slice(0,10)};
fs.writeFileSync(path.join(ROOT,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(ROOT,'BOUNDARIES.md'),
`# 逻辑边界 (GPT/Gemini 标准: 按域不按行数)

冻结契约: loader 顺序 / IPC 通道 / DB ctx 字段 / save() 唯一持久化入口, 改任一须 GPT 确认。

| 域 | 文件数 | 范围 | 红线 |
|---|---|---|---|
| security 安全/宿主 | ${byDomain.security||0} | main/security, preload, 登录, 25-supply-security | preload 只暴露静态白名单; 密钥不明文进渲染层 |
| funds 资金/账务 | ${byDomain.funds||0} | payment, finance, members, 结账 | 金额整数分口径; 实收/退款/押金/对账状态机冻结 |
| fulfillment 履约/基础设施 | ${byDomain.fulfillment||0} | kitchen/print/waiter/tables/cashier/supply/inventory/多机 | 打印/KDS/多机适配器只经既有 IPC 与 save() |
| shared 共享 | ${byDomain.shared||0} | core/shared/settings 等 | 不得反向依赖补丁层; 全局 S 单例 |

全文件分类见 domain-manifest.csv (${rows.length} JS, 覆盖 100%)。
补丁层登记见 patch-registry.csv: 每补丁 = 一个业态/单功能边界, 只 wrap 原函数, 补丁间零引用 (探针验)。
巨型函数登记见 giant-functions.csv (>400 行 ${giants.length} 个, 含补丁 boot 与视图渲染函数)。
ctx 耦合清单见 app/database/CTX.md (224 字段提供方→消费方); multi-machine 已四分, ctx 形状未改。
products 已抽取 ${extracted.reduce((s,x)=>s+x.functions.length,0)} 函数到 modules/products/from-*.js; 未抽 ${remaining.length} 个在补丁闭包内。
`);
console.log(JSON.stringify({loader:mods.length,defer:patchIdx,extracted:extracted.reduce((s,x)=>s+x.functions.length,0),remaining:remaining.length,domains:byDomain,totalJs:rows.length,giants:giants.length},null,1));
