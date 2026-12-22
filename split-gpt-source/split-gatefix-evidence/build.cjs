// Build runnable editions from split source: merge *.parts back to loader targets.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=__dirname, APP=path.join(ROOT,'app');
const merges=JSON.parse(fs.readFileSync(path.join(ROOT,'merges.json'),'utf8'));
const HIDE13=['group','reserve','smart','monitor','comm','security','apply','marketing','miniapp','finance','staff','tools','wait'];
function copyDir(s,d){fs.mkdirSync(d,{recursive:true});for(const e of fs.readdirSync(s,{withFileTypes:true})){const a=path.join(s,e.name),b=path.join(d,e.name);if(e.isDirectory()){if(e.name.endsWith('.parts'))continue;copyDir(a,b)}else fs.copyFileSync(a,b)}}
function build(edition){
  const out=path.join(ROOT,'dist',edition,'app');
  fs.rmSync(path.join(ROOT,'dist',edition),{recursive:true,force:true});
  copyDir(APP,out);
  let merged=0;
  for(const m of merges){
    const pdir=path.join(APP,m.target.replace(/\.(js|css|html)$/,'.parts'));
    const buf=Buffer.concat(m.parts.map(p=>fs.readFileSync(path.join(pdir,p))));
    const dest=path.join(out,m.target);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,buf);merged++;
  }
  // edition injection (classic/android: hide 13 + no effects), before last </body>
  if(edition!=='luxury'){
    const idx=path.join(out,'renderer/index.html');let html=fs.readFileSync(idx,'utf8');
    const inj=`<script>window.__DSCJ_EDITION__=${JSON.stringify(edition)};window.__DSCJ_HIDE13__=${JSON.stringify(HIDE13)};window.__DSCJ_NO_EFFECTS__=true;</script>`;
    const i=html.lastIndexOf('</body>');if(i<0)throw new Error('no </body>');
    html=html.slice(0,i)+inj+html.slice(i);fs.writeFileSync(idx,html);
  }else{
    const idx=path.join(out,'renderer/index.html');let html=fs.readFileSync(idx,'utf8');
    const inj=`<script>window.__DSCJ_EDITION__="luxury";</script>`;
    const i=html.lastIndexOf('</body>');html=html.slice(0,i)+inj+html.slice(i);fs.writeFileSync(idx,html);
  }
  const files=[];(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?walk(p):files.push(p)}})(out);
  const manifest=files.sort().map(p=>({path:path.relative(out,p),bytes:fs.statSync(p).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')}));
  fs.writeFileSync(path.join(ROOT,'dist',edition,'MANIFEST.json'),JSON.stringify({edition,merged,files:manifest.length,manifest},null,1));
  console.log(edition,'merged',merged,'files',manifest.length);
  return {edition,merged,files:manifest.length};
}
const eds=process.argv[2]?[process.argv[2]]:['luxury','classic','android'];
eds.forEach(build);
