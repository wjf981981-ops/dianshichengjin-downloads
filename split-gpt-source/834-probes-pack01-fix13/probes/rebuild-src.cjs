// fix13 来源重建: 正式基线 + patches -> src-fixed, 逐文件SHA核对
// 用法: node probes/rebuild-src.cjs [formalAppDir]  默认 ~/workspace/.dscj-build/app
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process'),os=require('os');
const ROOT=path.join(__dirname,'..');
const formal=process.argv[2]||path.join(process.env.HOME,'workspace/.dscj-build/app');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-rebuild13-'));
let ok=true;
for(const f of ['main.js','index.html']){
  const base=fs.readFileSync(path.join(formal,f));
  const work=path.join(tmp,f);fs.writeFileSync(work,base);
  // patch头路径为正式绝对路径->src-fixed/xxx, 用 --batch -p0 以目标文件方式应用需改头; 这里用 git apply --unsafe-paths 不可靠, 改用 patch -o
  execFileSync('patch',['--batch','-o',work+'.out',work,path.join(ROOT,'patches',f==='main.js'?'main.patch':'index.patch')],{stdio:'pipe'});
  const rebuilt=fs.readFileSync(work+'.out');
  const expect=fs.readFileSync(path.join(ROOT,'src-fixed',f));
  const pass=sha(rebuilt)===sha(expect);ok=ok&&pass;
  console.log(f,'formal',sha(base),'rebuilt',sha(rebuilt),'src-fixed',sha(expect),pass?'PASS':'FAIL');
}
for(const f of ['db.js']){
  const a=sha(fs.readFileSync(path.join(formal,f))),b=sha(fs.readFileSync(path.join(ROOT,'src-fixed',f)));
  console.log(f,'formal',a,'src-fixed(copy)',b,a===b?'PASS':'FAIL');ok=ok&&a===b;
}
console.log('REBUILD',ok?'PASS':'FAIL');process.exit(ok?0:1);
