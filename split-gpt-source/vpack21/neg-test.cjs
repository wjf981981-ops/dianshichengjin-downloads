const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const ROOT=__dirname;
let pass=0,fail=0;const chk=(n,ok,x='')=>{ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+n+' '+x)};
function gate(dir){const r=cp.spawnSync('node',[path.join(dir,'gate-v21.cjs'),dir],{encoding:'utf8'});return r;}
function copyPack(){const d=fs.mkdtempSync(path.join(os.tmpdir(),'vpack21-neg-'));
 cp.execFileSync('cp',['-r',ROOT+'/.',d]);return d;}
const base=gate(ROOT);chk('baseline_gate_pass',base.status===0,'exit='+base.status);
const cases=[
 ['delete_fail_evidence',d=>{const lines=fs.readFileSync(path.join(d,'834-ITEM-BOUND.csv'),'utf8').split('\n');
   const row=lines.find(l=>l.includes(',FAIL_item,'));const m=row.match(/logs\/probes\/[^;"]+/);
   fs.unlinkSync(path.join(d,m[0]));}],
 ['forge_pass_evidence_hash',d=>{const p=path.join(d,'834-ITEM-BOUND.csv');let t=fs.readFileSync(p,'utf8');
   const lines=t.split('\n');const i=lines.findIndex(l=>l.includes(',PASS_item,'));
   lines[i]=lines[i].replace(/[0-9a-f]{64}/,'0'.repeat(64));fs.writeFileSync(p,lines.join('\n'));}],
 ['change_exit_code',d=>{const p=path.join(d,'834-ITEM-BOUND.csv');let t=fs.readFileSync(p,'utf8');
   const lines=t.split('\n');const i=lines.findIndex(l=>l.includes(',PASS_item,'));
   lines[i]=lines[i].replace(/,0,logs\/probes\//,',7,logs/probes/');fs.writeFileSync(p,lines.join('\n'));}],
 ['t747_semantics_flip',d=>{const p=path.join(d,'834-ITEM-BOUND.csv');let t=fs.readFileSync(p,'utf8');
   t=t.replace('EXPECTED_REJECTION','FAIL_item');fs.writeFileSync(p,t);}],
 ['tamper_source_app',d=>{fs.appendFileSync(path.join(d,'source-app/db.js'),' ');}],
 ['delete_evidence_manifest_row',d=>{const p=path.join(d,'evidence-manifest.csv');
   const lines=fs.readFileSync(p,'utf8').trim().split('\n');lines.splice(1,1);
   fs.writeFileSync(p,lines.join('\n')+'\n');}],
];
for(const [name,fn] of cases){
 const d=copyPack();
 try{fn(d);const r=gate(d);chk('neg_'+name,r.status===1,'exit='+r.status);}
 catch(e){chk('neg_'+name,false,e.message)}
 fs.rmSync(d,{recursive:true,force:true});
}
console.log(`RESULT ${fail?'FAIL':'PASS'} pass=${pass} fail=${fail}`);process.exit(fail?1:0);
