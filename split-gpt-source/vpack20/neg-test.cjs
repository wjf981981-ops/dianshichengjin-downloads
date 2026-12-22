const fs=require('fs'),path=require('path'),os=require('os'),{spawnSync}=require('child_process');
const SRC=__dirname;let pass=0,fail=0;
function trial(name,mut,cmd){
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'v20-'));fs.cpSync(SRC,d,{recursive:true});mut(d);
 const r=spawnSync(cmd[0],cmd.slice(1).map(a=>a.replace('{D}',d)),{encoding:'utf8'});
 const ok=r.status!==0;ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+name+' exit='+r.status);
 fs.rmSync(d,{recursive:true,force:true});
}
const gate=['node',path.join(SRC,'gate-v20.cjs'),'{D}'];
const py=['python3',path.join(SRC,'verify-hashes.py'),'{D}'];
// baseline
{const r=spawnSync('node',[path.join(SRC,'gate-v20.cjs'),SRC],{encoding:'utf8'});r.status===0?pass++:fail++;console.log((r.status===0?'PASS ':'FAIL ')+'baseline exit='+r.status)}
trial('delete_fail_evidence',d=>{let p=path.join(d,'834-ITEM-CORRECTED.csv');let t=fs.readFileSync(p,'utf8');t=t.replace(/(FAIL_item[^,]*,[^,]*,[^,]*,)[0-9a-f;]+/,'$1');fs.writeFileSync(p,t)},gate);
trial('forge_pass_evidence',d=>{let p=path.join(d,'834-ITEM-CORRECTED.csv');let t=fs.readFileSync(p,'utf8');t=t.replace(/[0-9a-f]{64}/,'0'.repeat(64));fs.writeFileSync(p,t)},gate);
trial('change_exit',d=>{let p=path.join(d,'834-ITEM-CORRECTED.csv');let t=fs.readFileSync(p,'utf8');t=t.replace('node R1-db.cjs,0,','node R1-db.cjs,9,');fs.writeFileSync(p,t)},gate);
trial('t747_back_to_fail_no_evidence',d=>{let p=path.join(d,'834-ITEM-CORRECTED.csv');let t=fs.readFileSync(p,'utf8');t=t.replace('EXPECTED_REJECTION','FAIL_item');fs.writeFileSync(p,t)},gate);
trial('py_delete_hashes',d=>fs.rmSync(path.join(d,'HASHES.csv')),py);
trial('py_delete_log_manifest',d=>fs.rmSync(path.join(d,'LOG-SHA256.csv')),py);
trial('py_empty_manifest',d=>fs.writeFileSync(path.join(d,'HASHES.csv'),''),py);
trial('py_header_only',d=>fs.writeFileSync(path.join(d,'LOG-SHA256.csv'),'path,bytes,sha256\n'),py);
trial('py_tamper_file',d=>fs.appendFileSync(path.join(d,'SUMMARY.json'),' '),py);
console.log(`RESULT ${fail?'FAIL':'PASS'} neg pass=${pass} fail=${fail}`);process.exit(fail?1:0);
