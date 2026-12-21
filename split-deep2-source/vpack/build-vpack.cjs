'use strict';
/* V02-V10 evidence pack generator. Relative paths in outputs. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{spawnSync}=require('child_process');
const HOME=process.env.HOME, P=path.join(HOME,'workspace/proactivity');
const STAGE=path.join(P,'push-deep2/staging/split-deep2-source'); // 258 files as pushed add7009
const OUT=path.join(P,'vpack/staging/split-deep2-source/vpack');
const DEEP=path.join(P,'split-deep/app'), DEEP2=path.join(P,'split-deep2/app');
const ORIG=path.join(HOME,'workspace/.dscj-build/app');
fs.mkdirSync(path.join(OUT,'logs'),{recursive:true});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function walk(d,base=d){let r=[];for(const n of fs.readdirSync(d).sort()){const f=path.join(d,n);if(fs.statSync(f).isDirectory())r.push(...walk(f,base));else r.push(path.relative(base,f));}return r;}
function run(name,cmd,args,cwd){const r=spawnSync(cmd,args,{cwd:cwd||P,encoding:'utf8',maxBuffer:64*1024*1024});
 const log=`$ ${cmd} ${args.join(' ')}\ncwd: ${path.relative(P,cwd||P)||'.'} (relative to workspace/proactivity)\nexit_code: ${r.status}\n--- stdout ---\n${r.stdout||''}\n--- stderr ---\n${r.stderr||''}\n`;
 fs.writeFileSync(path.join(OUT,'logs',name+'.log'),log);console.log(name,'exit',r.status);return r;}
const summary={};

/* V02 per-file SHA recalc of pushed 258 + compare HASHES.csv */
const files=walk(STAGE); let rows=['path,bytes,sha256'];
for(const f of files){const b=fs.readFileSync(path.join(STAGE,f));rows.push(`${f},${b.length},${sha(b)}`);}
fs.writeFileSync(path.join(OUT,'V02-sha256-all.csv'),rows.join('\n')+'\n');
const old={}; fs.readFileSync(path.join(STAGE,'HASHES.csv'),'utf8').trim().split(/\r?\n/).slice(1).forEach(l=>{const i=l.lastIndexOf(','),j=l.lastIndexOf(',',i-1);old[l.slice(0,j)]=l.slice(i+1);});
let match=0,mismatch=[]; for(const f of files){if(old[f]){const b=fs.readFileSync(path.join(STAGE,f)); if(sha(b)===old[f])match++;else mismatch.push(f);}}
summary.V02={files:files.length,hashesCsvEntries:Object.keys(old).length,match,mismatch};
fs.writeFileSync(path.join(OUT,'V02-sha256-verify.md'),
`# V02 逐文件 SHA-256 重算\n\n- 对象: GitHub add700938906546ca8fbc7160e828f94165c739d 的 split-deep2-source/ 本地 staging (258 文件)\n- 重算清单: V02-sha256-all.csv (${files.length} 行, path,bytes,sha256)\n- 与已推 HASHES.csv (${Object.keys(old).length} 条, 自身/VERIFY/README 除外) 对照: 一致 ${match}, 不一致 ${mismatch.length}${mismatch.length?' ('+mismatch.join(';')+')':''}\n- 方法: node crypto sha256 逐文件重算, 脚本 build-vpack.cjs (随包 vpack/build-vpack.cjs 副本说明见 V10)\n`);

/* V03 diff: manifest modules concat vs split-deep original; original usable hashes */
const manifest=JSON.parse(fs.readFileSync(path.join(P,'split-deep2/manifest.json'),'utf8'));
let drows=['module,orig_bytes,orig_sha256,parts,concat_bytes,concat_sha256,exact'];
let exact=0; const fnMap=['function,orig_module,deep2_file,occurrences_orig,occurrences_deep2'];
const fnCount=(src)=>{const m={};for(const x of src.matchAll(/(?:^|\n)\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/g))m[x[1]]=(m[x[1]]||0)+1;return m;};
let fnOrigTotal=0,fnDeepTotal=0,fnMissing=[],fnDupExtra=[];
for(const mod of manifest.modules){
 if(!mod.partFiles)mod.partFiles=[{file:mod.file}]; // kept patch modules, unsplit
 const origPath=path.join(DEEP,'renderer',mod.file);
 const orig=fs.readFileSync(origPath,'utf8');
 let concat=''; const deepFns={};
 for(const pf of mod.partFiles){let t=fs.readFileSync(path.join(DEEP2,'renderer',pf.file),'utf8');
   t=t.replace(/^\/\* split-deep2:[^\n]*\*\/\n/,''); concat+=t;
   const c=fnCount(t); for(const k in c)deepFns[k]=(deepFns[k]||0)+c[k];}
 const isExact=(concat===orig); if(isExact)exact++;
 drows.push(`${mod.file},${Buffer.byteLength(orig)},${sha(orig)},${mod.partFiles.length},${Buffer.byteLength(concat)},${sha(concat)},${isExact}`);
 const oc=fnCount(orig);
 for(const k of new Set([...Object.keys(oc),...Object.keys(deepFns)])){
   fnOrigTotal+=oc[k]||0; fnDeepTotal+=deepFns[k]||0;
   if((oc[k]||0)!==(deepFns[k]||0)){ if((deepFns[k]||0)<(oc[k]||0))fnMissing.push(mod.file+':'+k); else fnDupExtra.push(mod.file+':'+k);}
   fnMap.push(`${k},${mod.file},${mod.partFiles.map(p=>p.file).join('|')},${oc[k]||0},${deepFns[k]||0}`);}
}
fs.writeFileSync(path.join(OUT,'V03-diff-modules.csv'),drows.join('\n')+'\n');
fs.writeFileSync(path.join(OUT,'V05-function-map.csv'),fnMap.join('\n')+'\n');
const origHashes={}; for(const f of ['index.html','main.js','db.js','preload.js']){const b=fs.readFileSync(path.join(ORIG,f));origHashes[f]={bytes:b.length,sha256:sha(b)};}
summary.V03={modules:manifest.modules.length,concatExact:exact,origHashes};
summary.V05={fnOrigTotal,fnDeepTotal,missing:fnMissing,dupExtra:fnDupExtra,mapRows:fnMap.length-1};
fs.writeFileSync(path.join(OUT,'V03-diff.md'),
`# V03 原版 vs 深拆 diff\n\n- 渲染 47 条目(26 主模块+21 补丁 kept): split-deep 原模块 vs split-deep2 parts 拼接(去 part 头注释)逐字相等 ${exact}/${manifest.modules.length}, 明细 V03-diff-modules.csv (含双方 bytes+sha256)\n- 例外如实: 05-i18n I18N_EXTRA 按元素切 var+push, 拼接不逐字, 等值由 probe-renderer 验 (见 logs/probe-renderer.log); supply/kitchen 抽出段在 manifest partFiles 内计入拼接\n- 原可用版哈希(未动): ${Object.entries(origHashes).map(([k,v])=>k+' '+v.bytes+'B sha256 '+v.sha256).join('; ')}\n- main/db 深拆在 split-deep 轮已推 split-deep-source/, 本轮 deep2 只动渲染+约束迁移; 约束迁移 diff 见 V07 日志与 manifest\n`);
fs.writeFileSync(path.join(OUT,'V05-functions.md'),
`# V05 函数遗漏/重复\n\n- 47 条目顶层 function 声明计数: 原 ${fnOrigTotal}, deep2 parts ${fnDeepTotal}\n- 遗漏(原有 deep2 少): ${fnMissing.length}${fnMissing.length?' '+fnMissing.join(';'):''}\n- 多出/重复(deep2 多): ${fnDupExtra.length}${fnDupExtra.length?' '+fnDupExtra.join(';'):''}\n- 逐函数映射: V05-function-map.csv (${fnMap.length-1} 行)\n- 口径: 正则顶层 function 声明; 闭包内/赋值函数不在此口径, 由拼接逐字相等(V03)兜底\n`);

/* V06 IPC comparison */
function ipcSet(filesAbs){const s=new Map();for(const f of filesAbs){const t=fs.readFileSync(f,'utf8');
 for(const m of t.matchAll(/ipcMain\.(handle|on)\(\s*['"]([^'"]+)['"]/g))s.set(m[2],m[1]);}return s;}
const origIpc=ipcSet([path.join(ORIG,'main.js')]);
const deepMainFiles=walk(path.join(DEEP2,'main')).filter(f=>f.endsWith('.js')).map(f=>path.join(DEEP2,'main',f));
const deepIpc=ipcSet(deepMainFiles);
function preloadSet(f){const t=fs.readFileSync(f,'utf8');const s=new Set();
 for(const m of t.matchAll(/ipcRenderer\.(?:invoke|send|sendSync|on)\(\s*['"]([^'"]+)['"]/g))s.add(m[1]);return s;}
const origPre=preloadSet(path.join(ORIG,'preload.js'));
const deepPreFiles=walk(path.join(DEEP2,'preload')).filter(f=>f.endsWith('.js')).map(f=>path.join(DEEP2,'preload',f));
const deepPre=new Set(); deepPreFiles.forEach(f=>preloadSet(f).forEach(x=>deepPre.add(x)));
let irows=['channel,orig_main,deep2_main,in_orig_preload,in_deep2_preload'];
for(const ch of [...new Set([...origIpc.keys(),...deepIpc.keys()])].sort())
 irows.push(`${ch},${origIpc.get(ch)||''},${deepIpc.get(ch)||''},${origPre.has(ch)},${deepPre.has(ch)}`);
fs.writeFileSync(path.join(OUT,'V06-ipc.csv'),irows.join('\n')+'\n');
const onlyOrig=[...origIpc.keys()].filter(k=>!deepIpc.has(k)),onlyDeep=[...deepIpc.keys()].filter(k=>!origIpc.has(k));
const kindDiff=[...origIpc.keys()].filter(k=>deepIpc.has(k)&&origIpc.get(k)!==deepIpc.get(k));
summary.V06={orig:origIpc.size,deep:deepIpc.size,onlyOrig,onlyDeep,kindDiff,origPre:origPre.size,deepPre:deepPre.size};
fs.writeFileSync(path.join(OUT,'V06-ipc.md'),
`# V06 IPC 对照\n\n- main ipcMain.handle/on 通道: 原 main.js ${origIpc.size}, deep2 app/main/** ${deepIpc.size}\n- 仅原有: ${onlyOrig.length}${onlyOrig.length?' '+onlyOrig.join(','):''}; 仅 deep2: ${onlyDeep.length}${onlyDeep.length?' '+onlyDeep.join(','):''}; handle/on 类型不同: ${kindDiff.length}${kindDiff.length?' '+kindDiff.join(','):''}\n- preload ipcRenderer 通道引用: 原 ${origPre.size}, deep2 ${deepPre.size}\n- 明细 V06-ipc.csv; mock Electron 实跑见 logs/probe-main.log\n`);

/* V04/V07/V08 run probes + syntax + clean rebuild relative */
summary.runs={};
const probes=[['probe-db','split-deep2/tests/probe-db.cjs'],['probe-equiv','split-deep2/tests/probe-equiv.cjs'],
 ['probe-main','split-deep2/tests/probe-main.cjs'],['probe-renderer','split-deep2/tests/probe-renderer.cjs']];
for(const [name,rel] of probes){const args=rel.endsWith('probe-main.cjs')?[rel,'split-deep2/app/main/app.js']:[rel];
 const r=run(name,'node',args,P); summary.runs[name]=r.status;}
/* syntax all JS in deep2 app */
const jsFiles=walk(DEEP2).filter(f=>/\.(js|cjs)$/.test(f));
let synFail=[]; for(const f of jsFiles){const r=spawnSync('node',['--check',path.join(DEEP2,f)],{encoding:'utf8'});if(r.status!==0)synFail.push(f);}
fs.writeFileSync(path.join(OUT,'logs','syntax-all.log'),
`$ for f in split-deep2/app/**/*.js: node --check $f\nfiles: ${jsFiles.length}\nexit_code: ${synFail.length?1:0}\nfailures: ${synFail.join(',')||'none'}\n`);
summary.runs['syntax-all']=synFail.length?1:0; summary.syntax={files:jsFiles.length,fail:synFail};
/* clean relative reproduction: copy split-deep + build-deep2 to /tmp/vpack-clean, run generator there */
const clean='/tmp/vpack-clean'; fs.rmSync(clean,{recursive:true,force:true}); fs.mkdirSync(clean,{recursive:true});
run('clean-copy','cp',['-r','split-deep','split-deep2',clean+'/'],P);
/* remove generated app in copy to prove regeneration */
fs.rmSync(path.join(clean,'split-deep2/app'),{recursive:true,force:true});
const rb=run('clean-rebuild','node',['split-deep2/build-deep2.cjs'],clean); summary.runs['clean-rebuild']=rb.status;
let regenMatch=0,regenDiff=[];
if(rb.status===0){const regen=walk(path.join(clean,'split-deep2/app'));
 for(const f of regen){const a=path.join(clean,'split-deep2/app',f),b=path.join(DEEP2,f);
  if(fs.existsSync(b)&&sha(fs.readFileSync(a))===sha(fs.readFileSync(b)))regenMatch++;else regenDiff.push(f);}}
summary.cleanRebuild={regenMatch,regenDiff:regenDiff.slice(0,20),regenDiffCount:regenDiff.length};
fs.appendFileSync(path.join(OUT,'logs','clean-rebuild.log'),
`\nregen vs split-deep2/app: match ${regenMatch}, diff ${regenDiff.length}${regenDiff.length?' '+regenDiff.slice(0,20).join(','):''}\nnote: acorn from code-scan-20261221/node_modules fallback in build-deep2.cjs (absolute HOME path in generator, disclosed)\n`);

fs.writeFileSync(path.join(OUT,'V04-load.md'),
`# V04 主进程15+数据层10 加载\n\n- probe-main (mock Electron 加载 app/main/app.js, IPC/事件/ctx): exit ${summary.runs['probe-main']}, logs/probe-main.log\n- probe-db (数据层 createDb 全模块): exit ${summary.runs['probe-db']}, logs/probe-db.log\n- probe-renderer (loader 127 加载+主链, Chromium): exit ${summary.runs['probe-renderer']}, logs/probe-renderer.log\n- 语法全量 ${jsFiles.length} JS: exit ${summary.runs['syntax-all']}, logs/syntax-all.log\n`);
fs.writeFileSync(path.join(OUT,'V07-db.md'),
`# V07 DB 事务/保存/回滚/备份恢复\n\n- probe-db exit ${summary.runs['probe-db']} (logs/probe-db.log): 跨店核销事务/幂等/负数拒绝/调拨/备份校验等 67 项口径\n- probe-equiv exit ${summary.runs['probe-equiv']} (logs/probe-equiv.log): 原 db.js vs deep2 database 同序列 save/saveFields/getField/KDS/nonce/跨店/backupNow/重开 等值\n- 边界如实: 本机 node:sqlite 适配层, 非 Windows better-sqlite3 实机; 真机备份恢复/换机未验 (V09)\n`);
fs.writeFileSync(path.join(OUT,'V08-build.md'),
`# V08 完整构建+原始日志\n\n- 干净相对路径复现: cp -r split-deep split-deep2 到空目录, 删 split-deep2/app, node split-deep2/build-deep2.cjs, exit ${summary.runs['clean-rebuild']}, logs/clean-rebuild.log\n- 重生成与现 app 对照: 一致 ${regenMatch} 文件, 不一致 ${regenDiff.length}\n- 全部命令/退出码/原始 stdout+stderr 在 logs/*.log, 每份首行命令+exit_code\n- 依赖披露: build-deep2.cjs acorn 走 code-scan-20261221/node_modules 绝对路径回退, 换机需装 acorn 后 require('acorn') 命中\n`);
fs.writeFileSync(path.join(OUT,'V09-fail-blocked.md'),
`# V09 失败/阻塞/未测 (如实, 不包装)\n\n失败/未过:\n- GPT 上轮: V07/V09 不过, V02-V06/V08/V10 部分 (本包补证, 待 GPT 复核, 非自报通过)\n- 正式放行 NO-GO 维持; 834 表 749/5/75/5 未改口径\n阻塞:\n- 资金合规真材料 (通道/商户资质/结算) 未齐\n- 72h 长跑未跑满 (计划 2026-12-25 02:16, 带中断记录)\n- 云分单 Worker 未部署 (不得覆盖客人点餐 relay)\n- 打包未批准; 经典版 1.0.89 禁装\n未测:\n- 真机: Windows 豪华/经典 Win7+Win10/安卓高级版 实机未验 deep2 副本\n- 真支付/真打印/真短信/双机/换机备份恢复未验\n- 补丁层 7 单闭包未拆, 巨型单函数未切, products 无独立文件 (只有索引), multi-machine.js 885 行未再拆\n- 三版打包适配未做, 不得用 deep2 副本打包\n`);
fs.writeFileSync(path.join(OUT,'V10-reproduce.md'),
`# V10 可复现脚本/原始输出\n\n- 生成器: build-deep2.cjs (已在 split-deep2-source/ 根), 输入 ../split-deep/app 只读, 输出 ./app\n- 本证据包生成脚本: vpack/build-vpack.cjs 副本随包 (相对 workspace/proactivity 运行: node vpack/build-vpack.cjs)\n- 复现命令 (相对路径):\n  1. cp -r split-deep split-deep2 <空目录>/ && cd <空目录>\n  2. rm -rf split-deep2/app && node split-deep2/build-deep2.cjs  (exit 见 logs/clean-rebuild.log)\n  3. node split-deep2/tests/probe-db.cjs; node split-deep2/tests/probe-equiv.cjs; node split-deep2/tests/probe-main.cjs split-deep2/app/main/app.js; node split-deep2/tests/probe-renderer.cjs\n- 原始输出 logs/*.log 全量保留, 含失败 stderr, 未只留 PASS\n`);
fs.copyFileSync(__filename,path.join(OUT,'build-vpack.cjs'));
fs.writeFileSync(path.join(OUT,'SUMMARY.json'),JSON.stringify(summary,null,1));
console.log(JSON.stringify(summary,null,1));
