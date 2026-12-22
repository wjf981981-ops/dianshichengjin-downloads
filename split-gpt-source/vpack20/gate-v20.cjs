const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=process.argv[2]?path.resolve(process.argv[2]):__dirname;
let pass=0,fail=0;const chk=(n,ok,x='')=>{ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+n+' '+x)};
function csv(p){const t=fs.readFileSync(path.join(ROOT,p),'utf8').trim().split('\n').map(s=>s.replace('\r',''));const h=t[0].split(',');
 return t.slice(1).filter(Boolean).map(l=>{const c=[];let cur='',q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===','&&!q){c.push(cur);cur='';}else cur+=ch}c.push(cur);const o={};h.forEach((k,i)=>o[k]=c[i]);return o})}
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
try{
const items=csv('834-ITEM-CORRECTED.csv'),probes=csv('probe-runs.csv'),ev=csv('evidence-manifest.csv');
const sum=JSON.parse(fs.readFileSync(path.join(ROOT,'SUMMARY.json'),'utf8'));
const bind=JSON.parse(fs.readFileSync(path.join(ROOT,'source-binding.json'),'utf8'));
chk('items834',items.length===834);chk('ids_unique',new Set(items.map(r=>r.id)).size===834);
const vc={};items.forEach(r=>vc[r.rerun_verdict]=(vc[r.rerun_verdict]||0)+1);
chk('verdict_counts',JSON.stringify(vc)===JSON.stringify(sum.verdicts),JSON.stringify(vc));
chk('no_formal_pass_item',!items.some(r=>r.rerun_verdict==='PASS_item'));
chk('source_unbound_honest',bind.bound_to_fixed_sha===false&&bind.files.length>=8);
const evHashes=new Set(ev.map(r=>r.sha256));
const probeMap={};probes.forEach(r=>probeMap[r.probe]=r);
let evOk=0,evTot=0,cmdOk=0;
for(const r of items.filter(x=>/^(PASS|FAIL|EXPECTED)/.test(x.rerun_verdict))){
 evTot++;
 const hashes=(r.evidence_sha256||'').split(';').filter(Boolean);
 const cmds=(r.command||'').split(';').filter(Boolean);
 const exits=(r.exit||'').split(';').filter(Boolean);
 if(r.probe&&cmds.length&&exits.length&&hashes.length&&hashes.every(h=>evHashes.has(h)))evOk++;
 let ok=cmds.length===exits.length;
 cmds.forEach((c,i)=>{const m=c.match(/^node (.+)$/);const pr=m&&probeMap[m[1]];
   if(!pr||String(pr.exit)!==exits[i]||!hashes.includes(pr.stdout_sha256))ok=false});
 if(ok)cmdOk++;
}
chk('pass_fail_expected_evidence_complete',evTot===101&&evOk===evTot,`ok=${evOk}/${evTot}`);
chk('command_exit_evidence_consistent',cmdOk===evTot,`ok=${cmdOk}/${evTot}`);
const t=items.find(r=>r.id==='T747');
chk('t747_expected_rejection',t&&t.rerun_verdict==='EXPECTED_REJECTION'&&/schema_too_new/.test(t.note)&&!!t.evidence_sha256);
function walk(d,b=''){let o=[];for(const e of fs.readdirSync(d,{withFileTypes:true})){const rel=b?b+'/'+e.name:e.name;o=e.isDirectory()?o.concat(walk(path.join(d,e.name),rel)):o.concat(rel)}return o}
const all=walk(ROOT).filter(f=>f!=='HASHES.csv'&&f!=='LOG-SHA256.csv').sort();
for(const [mf,prefix] of [['HASHES.csv',''],['LOG-SHA256.csv','logs/']]){
 const rows=csv(mf);const expect=all.filter(f=>prefix?f.startsWith('logs/'):!f.startsWith('logs/'));
 chk('manifest_exact_'+mf,JSON.stringify(rows.map(r=>r.path).sort())===JSON.stringify(expect),rows.length+'/'+expect.length);
 let ok=0;for(const r of rows){const p=path.join(ROOT,r.path);if(fs.existsSync(p)&&sha(p)===r.sha256&&fs.statSync(p).size===+r.bytes)ok++}
 chk('manifest_hash_'+mf,rows.length>0&&ok===rows.length,ok+'/'+rows.length);
}
}catch(e){console.log('FAIL exception '+e.message);fail++}
console.log(`RESULT ${fail?'FAIL':'PASS'} pass=${pass} fail=${fail}`);process.exit(fail?1:0);
