// fix18 来源重建(闭合执行链): 不依赖未入仓的 src-fixed, 产物写入明确输出目录,
// 探针从该目录读取。干净克隆流程:
//   node probes/rebuild-src.cjs [formalAppDir] [outDir]
//   node probes/fix22-probes.cjs            (outDir 默认 ROOT/src-fixed 时)
//   DSCJ_SRC_FIXED=<outDir> node probes/fix22-probes.cjs   (自定义 outDir 时)
// 默认 formalAppDir=~/workspace/.dscj-build/app, outDir=<pack>/src-fixed。
// 流程: 1) 核正式基线 main.js/index.html/db.js SHA256=内嵌基线哈希,不符 FAIL 退出
//       2) 对基线副本应用 patches/main.patch / patches/index.patch(db.js 无补丁)
//       3) 重建结果写入 outDir, 逐文件核 SHA256=内嵌 src-fixed 期望哈希
// 说明: 正式源码全文未入仓(私有源码+index.html 5.68MB);持有正式 1.0.90 基线者
// 可凭本包 patches+脚本独立复现;无基线者不能仅凭哈希还原全文,如实标此边界。
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process'),os=require('os');
const ROOT=path.join(__dirname,'..');
const formal=process.argv[2]||path.join(process.env.HOME,'workspace/.dscj-build/app');
const outDir=process.argv[3]?path.resolve(process.argv[3]):path.join(ROOT,'src-fixed');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const BASE={'main.js':'c5c092a74dbe5d1c1288cf481e80fe7c714c94991db855a2fbe7577ab6ff4823',
 'index.html':'1cc9b2f3dd7b11178fecf8bfdd14112a3e05994c1b54116841a7e633548d83c8',
 'db.js':'e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13'};
const EXPECT={'main.js':'b141ccd7f60dfcf2121fed57b39450d4b0175e3d5bdb066e9784e9274bde17d0',
 'index.html':'ca38b10126e36ce363e1c432f259d1d9ed339613523b591224e458e8b9245ec7',
 'db.js':'e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13'};
const PATCH={'main.js':'main.patch','index.html':'index.patch'};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-rebuild15-'));
let ok=true;const rebuiltFiles={};
for(const f of Object.keys(BASE)){
  const fp=path.join(formal,f);
  if(!fs.existsSync(fp)){console.log(f,'formal MISSING',fp,'FAIL');ok=false;continue}
  const base=fs.readFileSync(fp),baseSha=sha(base);
  const baseOk=baseSha===BASE[f];ok=ok&&baseOk;
  console.log(f,'formal',baseSha,'baseline-expected',BASE[f],baseOk?'PASS':'FAIL');
  if(!baseOk)continue;
  let rebuilt=base;
  if(PATCH[f]){const work=path.join(tmp,f);fs.writeFileSync(work,base);
    execFileSync('patch',['--batch','-o',work+'.out',work,path.join(ROOT,'patches',PATCH[f])],{stdio:'pipe'});
    rebuilt=fs.readFileSync(work+'.out');}
  const rSha=sha(rebuilt),rOk=rSha===EXPECT[f];ok=ok&&rOk;
  console.log(f,'rebuilt',rSha,'expected',EXPECT[f],rOk?'PASS':'FAIL');
  if(rOk)rebuiltFiles[f]=rebuilt;
}
if(ok){ // 全部核验通过才写出, 避免半成品被探针误读
  fs.mkdirSync(outDir,{recursive:true});
  for(const f of Object.keys(EXPECT)){
    const dest=path.join(outDir,f);fs.writeFileSync(dest,rebuiltFiles[f]);
    const wOk=sha(fs.readFileSync(dest))===EXPECT[f];ok=ok&&wOk;
    console.log(f,'written',dest,wOk?'PASS':'FAIL');}
  console.log('outDir',outDir);
}
console.log('REBUILD',ok?'PASS':'FAIL');process.exit(ok?0:1);
