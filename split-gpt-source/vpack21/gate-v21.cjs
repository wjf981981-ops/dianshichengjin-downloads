const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=process.argv[2]?path.resolve(process.argv[2]):__dirname;
let pass=0,fail=0;const chk=(n,ok,x='')=>{ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+n+' '+x)};
function csv(p){const t=fs.readFileSync(path.join(ROOT,p),'utf8').trim().split('\n').map(s=>s.replace('\r',''));const h=t[0].split(',');
 return t.slice(1).filter(Boolean).map(l=>{const c=[];let cur='',q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===','&&!q){c.push(cur);cur='';}else cur+=ch}c.push(cur);const o={};h.forEach((k,i)=>o[k]=c[i]);return o})}
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
try{
const items=csv('834-ITEM-BOUND.csv'),probes=csv('probe-runs.csv'),ev=csv('evidence-manifest.csv');
const sum=JSON.parse(fs.readFileSync(path.join(ROOT,'SUMMARY.json'),'utf8'));
const bind=JSON.parse(fs.readFileSync(path.join(ROOT,'source-binding.json'),'utf8'));
chk('items834',items.length===834);chk('ids_unique',new Set(items.map(r=>r.id)).size===834);
const vc={};items.forEach(r=>vc[r.rerun_verdict]=(vc[r.rerun_verdict]||0)+1);
chk('verdict_counts',JSON.stringify(vc)===JSON.stringify(sum.item_verdicts),JSON.stringify(vc));
chk('no_unbound_pass',!items.some(r=>/unbound/.test(r.rerun_verdict)));
chk('bound_true',bind.bound_to_committed_source===true&&bind.files.length===10);
let srcOk=0;for(const f of bind.files){
 if(f.committed_as_parts){const bufs=f.committed_as_parts.map(pt=>fs.readFileSync(path.join(ROOT,pt.path)));
   const all=Buffer.concat(bufs);const h=crypto.createHash('sha256').update(all).digest('hex');
   const partsOk=f.committed_as_parts.every(pt=>sha(path.join(ROOT,pt.path))===pt.sha256&&fs.statSync(path.join(ROOT,pt.path)).size===pt.bytes);
   if(partsOk&&h===f.sha256&&all.length===f.bytes)srcOk++;}
 else{const p=path.join(ROOT,f.path);
   if(fs.existsSync(p)&&sha(p)===f.sha256&&fs.statSync(p).size===f.bytes)srcOk++}}
chk('source_app_hashes',srcOk===bind.files.length,srcOk+'/'+bind.files.length);
// evidence manifest exact set + per-file verify
function walk(d,b=''){let o=[];for(const e of fs.readdirSync(d,{withFileTypes:true})){const rel=b?b+'/'+e.name:e.name;o=e.isDirectory()?o.concat(walk(path.join(d,e.name),rel)):o.concat(rel)}return o}
const evFiles=walk(path.join(ROOT,'logs/probes'),'logs/probes').sort();
chk('evidence_manifest_exact',JSON.stringify(ev.map(r=>r.path).sort())===JSON.stringify(evFiles),ev.length+'/'+evFiles.length);
let evOk=0;const evMap={};for(const r of ev){evMap[r.path]=r;const p=path.join(ROOT,r.path);
 if(fs.existsSync(p)&&sha(p)===r.sha256&&fs.statSync(p).size===+r.bytes)evOk++}
chk('evidence_files_verified',ev.length>0&&evOk===ev.length,evOk+'/'+ev.length);
const probeMap={};probes.forEach(r=>probeMap[r.probe]=r);
let tot=0,okEv=0,okCmd=0;
for(const r of items.filter(x=>/^(PASS_item|FAIL_item|EXPECTED_REJECTION)$/.test(x.rerun_verdict))){
 tot++;
 const paths=(r.evidence_paths||'').split(';').filter(Boolean);
 const hashes=(r.evidence_sha256||'').split(';').filter(Boolean);
 const cmds=(r.command||'').split(';').filter(Boolean);
 const exits=(r.exit||'').split(';').filter(Boolean);
 const probeNames=(r.probe||'').split(';').filter(Boolean);
 if(paths.length&&paths.length===hashes.length&&paths.every((p,i)=>evMap[p]&&evMap[p].sha256===hashes[i]))okEv++;
 let ok=cmds.length===exits.length&&cmds.length===probeNames.length&&cmds.length>0;
 probeNames.forEach((pn,i)=>{const pr=probeMap[pn];
   if(!pr||pr.command!==cmds[i]||String(pr.exit)!==exits[i])ok=false});
 if(ok)okCmd++;
}
chk('pass_fail_expected_evidence_bound',tot>0&&okEv===tot,`ok=${okEv}/${tot}`);
chk('command_exit_consistent',okCmd===tot,`ok=${okCmd}/${tot}`);
const t=items.find(r=>r.id==='T747');
let tOk=false;
try{const d=JSON.parse(fs.readFileSync(path.join(ROOT,'logs/probes/R8-db2-results.json'),'utf8'));
 tOk=t&&t.rerun_verdict==='EXPECTED_REJECTION'&&d.T747&&d.T747.ok===false&&/^schema_too_new/.test(d.T747.error||'')&&d.T747.dbKept===true
   &&(t.evidence_paths||'').includes('logs/probes/R8-db2-results.json');}catch(e){}
chk('t747_expected_rejection_json',tOk);
const all=walk(ROOT).filter(f=>f!=='HASHES.csv'&&f!=='LOG-SHA256.csv').sort();
for(const [mf,prefix] of [['HASHES.csv',''],['LOG-SHA256.csv','logs/']]){
 const rows=csv(mf);const expect=all.filter(f=>prefix?f.startsWith('logs/'):!f.startsWith('logs/'));
 chk('manifest_exact_'+mf,JSON.stringify(rows.map(r=>r.path).sort())===JSON.stringify(expect),rows.length+'/'+expect.length);
 let ok=0;for(const r of rows){const p=path.join(ROOT,r.path);if(fs.existsSync(p)&&sha(p)===r.sha256&&fs.statSync(p).size===+r.bytes)ok++}
 chk('manifest_hash_'+mf,rows.length>0&&ok===rows.length,ok+'/'+rows.length);
}
}catch(e){console.log('FAIL exception '+e.message);fail++}
console.log(`RESULT ${fail?'FAIL':'PASS'} pass=${pass} fail=${fail}`);process.exit(fail?1:0);
