// fix23 来源重建(闭合执行链): 不依赖未入仓的 src-fixed, 产物写入明确输出目录,
// 探针从该目录读取。干净克隆流程:
//   node probes/rebuild-src.cjs [formalAppDir] [outDir]
//   node probes/winverify05-probes.cjs            (outDir 默认 ROOT/src-fixed 时)
//   DSCJ_SRC_FIXED=<outDir> node probes/winverify05-probes.cjs   (自定义 outDir 时)
// 默认 formalAppDir=~/workspace/.dscj-build/app (HOME 缺失回退 USERPROFILE/os.homedir(),
// fix23 GPT fix22复审: Windows 无 HOME 亦可定位; 亦可显式传参), outDir=<pack>/src-fixed。
// 流程: 1) 核正式基线 main.js/index.html/db.js SHA256=内嵌基线哈希,不符 FAIL 退出
//       2) 对基线副本应用 patches/main.patch / patches/index.patch(db.js 无补丁)
//          ——纯 JS unified-diff 应用器(严格上下文/行号/计数校验), 不依赖外部
//          patch 命令(fix23: Windows runner 是否装 patch 不再是前提, 无
//          TOOL_MISSING 风险; 补丁不匹配分类 PATCH_MISMATCH 如实 FAIL)
//       3) 重建结果写入 outDir, 逐文件核 SHA256=内嵌 src-fixed 期望哈希
// 说明: 正式源码全文未入仓(私有源码+index.html 5.68MB);持有正式 1.0.90 基线者
// 可凭本包 patches+脚本独立复现;无基线者不能仅凭哈希还原全文,如实标此边界。
const fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const ROOT=path.join(__dirname,'..');
const homeDir=process.env.HOME||process.env.USERPROFILE||os.homedir();
const formal=process.argv[2]?path.resolve(process.argv[2]):path.join(homeDir,'workspace/.dscj-build/app');
const outDir=process.argv[3]?path.resolve(process.argv[3]):path.join(ROOT,'src-fixed');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const BASE={'main.js':'c5c092a74dbe5d1c1288cf481e80fe7c714c94991db855a2fbe7577ab6ff4823',
 'index.html':'1cc9b2f3dd7b11178fecf8bfdd14112a3e05994c1b54116841a7e633548d83c8',
 'db.js':'e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13'};
const EXPECT={'main.js':'86efa497adccbf1a58ba49846790dff3f87a676cd07f94ceba58e6ec3eae75db',
 'index.html':'ca38b10126e36ce363e1c432f259d1d9ed339613523b591224e458e8b9245ec7',
 'db.js':'e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13'};
const PATCH={'main.js':'main.patch','index.html':'index.patch'};
// 纯 JS unified diff 应用: 严格校验 hunk 头行号/计数与上下文逐行相等,
// 任一不符抛 PATCH_MISMATCH, 不做模糊匹配、不静默偏移。
function applyUnifiedDiff(baseText,patchText){
 const baseLines=baseText.split('\n');
 const patchLines=patchText.split('\n');
 const out=[];let src=0,i=0,hunks=0;
 while(i<patchLines.length){
  const line=patchLines[i];
  if(line.startsWith('--- ')||line.startsWith('+++ ')||line===''){i++;continue}
  const m=line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
  if(!m)throw Object.assign(new Error('PATCH_MISMATCH bad patch line: '+line.slice(0,80)),{category:'PATCH_MISMATCH'});
  hunks++;
  const oldStart=Number(m[1]),oldCount=m[2]===undefined?1:Number(m[2]);
  const newCount=m[4]===undefined?1:Number(m[4]);
  const target=oldCount===0?oldStart:oldStart-1;
  if(target<src)throw Object.assign(new Error('PATCH_MISMATCH hunk overlap at old line '+oldStart),{category:'PATCH_MISMATCH'});
  while(src<target)out.push(baseLines[src++]);
  i++;let seenOld=0,seenNew=0;
  while(seenOld<oldCount||seenNew<newCount){
   if(i>=patchLines.length)throw Object.assign(new Error('PATCH_MISMATCH truncated hunk at old line '+oldStart),{category:'PATCH_MISMATCH'});
   const pl=patchLines[i++];
   if(pl.startsWith('\\'))continue;
   const tag=pl[0],content=pl.slice(1);
   if(tag===' '||tag==='-'){
    if(baseLines[src]!==content)
     throw Object.assign(new Error('PATCH_MISMATCH context mismatch at old line '+(src+1)),{category:'PATCH_MISMATCH'});
    src++;seenOld++;if(tag===' '){out.push(content);seenNew++}
   }else if(tag==='+'){out.push(content);seenNew++}
   else throw Object.assign(new Error('PATCH_MISMATCH bad hunk line tag: '+pl.slice(0,80)),{category:'PATCH_MISMATCH'});
  }
  if(seenOld!==oldCount||seenNew!==newCount)
   throw Object.assign(new Error('PATCH_MISMATCH hunk count mismatch at old line '+oldStart),{category:'PATCH_MISMATCH'});
 }
 while(src<baseLines.length)out.push(baseLines[src++]);
 if(hunks===0)throw Object.assign(new Error('PATCH_MISMATCH no hunks in patch'),{category:'PATCH_MISMATCH'});
 return out.join('\n');
}
let ok=true;const rebuiltFiles={};
console.log('formalAppDir',formal,'outDir',outDir,'patchTool','none (pure JS unified-diff applier)');
for(const f of Object.keys(BASE)){
  const fp=path.join(formal,f);
  if(!fs.existsSync(fp)){console.log(f,'formal MISSING_PATH',fp,'FAIL');ok=false;continue}
  const base=fs.readFileSync(fp),baseSha=sha(base);
  const baseOk=baseSha===BASE[f];ok=ok&&baseOk;
  console.log(f,'formal',baseSha,'baseline-expected',BASE[f],baseOk?'PASS':'FAIL');
  if(!baseOk)continue;
  let rebuilt=base;
  if(PATCH[f]){
    try{rebuilt=Buffer.from(applyUnifiedDiff(base.toString('utf8'),
      fs.readFileSync(path.join(ROOT,'patches',PATCH[f]),'utf8')),'utf8')}
    catch(e){console.log(f,'apply patch',(e.category||'HARNESS_ERROR'),e.message,'FAIL');ok=false;continue}
  }
  const rSha=sha(rebuilt),rOk=rSha===EXPECT[f];ok=ok&&rOk;
  console.log(f,'rebuilt',rSha,'expected',EXPECT[f],rOk?'PASS':'FAIL');
  if(rOk)rebuiltFiles[f]=rebuilt;
}
if(ok){
  fs.mkdirSync(outDir,{recursive:true});
  for(const f of Object.keys(EXPECT)){
    const dest=path.join(outDir,f);fs.writeFileSync(dest,rebuiltFiles[f]);
    const wOk=sha(fs.readFileSync(dest))===EXPECT[f];ok=ok&&wOk;
    console.log(f,'written',dest,wOk?'PASS':'FAIL');}
  console.log('outDir',outDir);
}
console.log('REBUILD',ok?'PASS':'FAIL');process.exit(ok?0:1);
