// fix14 来源重建(独立可复现): 不依赖未入仓的 src-fixed。
// 期望哈希内嵌于本脚本(与 SOURCE-IDENTITY.csv / manifests/BASELINE-MANIFEST.csv 一致)。
// 用法: node probes/rebuild-src.cjs [formalAppDir]  默认 ~/workspace/.dscj-build/app
// 流程: 1) 核正式基线 main.js/index.html/db.js 的 SHA256 必须等于内嵌基线哈希,不符即 FAIL 退出
//       2) 对基线副本应用 patches/main.patch / patches/index.patch(db.js 无补丁)
//       3) 重建结果 SHA256 必须等于内嵌 src-fixed 期望哈希,逐文件 PASS/FAIL
// 说明: 正式源码全文未入仓(私有源码+index.html 5.68MB);持有正式 1.0.90 基线者可凭本包 patches 独立复现。
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process'),os=require('os');
const ROOT=path.join(__dirname,'..');
const formal=process.argv[2]||path.join(process.env.HOME,'workspace/.dscj-build/app');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const BASE={'main.js':'c5c092a74dbe5d1c1288cf481e80fe7c714c94991db855a2fbe7577ab6ff4823',
 'index.html':'1cc9b2f3dd7b11178fecf8bfdd14112a3e05994c1b54116841a7e633548d83c8',
 'db.js':'e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13'};
const EXPECT={'main.js':'b141ccd7f60dfcf2121fed57b39450d4b0175e3d5bdb066e9784e9274bde17d0',
 'index.html':'ca38b10126e36ce363e1c432f259d1d9ed339613523b591224e458e8b9245ec7',
 'db.js':'e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13'};
const PATCH={'main.js':'main.patch','index.html':'index.patch'};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-rebuild14-'));
let ok=true;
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
}
console.log('REBUILD',ok?'PASS':'FAIL');process.exit(ok?0:1);
