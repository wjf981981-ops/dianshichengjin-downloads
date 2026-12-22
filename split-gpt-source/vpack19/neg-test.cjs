const fs=require('fs'),path=require('path'),os=require('os'),{spawnSync}=require('child_process');
let pass=0,fail=0;
function trial(name,mutate){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'v19neg-'));
  fs.cpSync(__dirname,dir,{recursive:true});
  if(mutate)mutate(dir);
  const r=spawnSync('node',[path.join(dir,'gate-v19.cjs'),dir],{encoding:'utf8'});
  const expectFail=!!mutate, ok=expectFail?r.status===1:r.status===0;
  if(ok){pass++;console.log('PASS '+name+' exit='+r.status);}else{fail++;console.log('FAIL '+name+' exit='+r.status+' '+(r.stdout||'').slice(-300));}
  fs.rmSync(dir,{recursive:true,force:true});
}
trial('baseline',null);
trial('N1_flip_verdict',d=>{const p=path.join(d,'834-ITEM-RERUN.csv');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('BLOCKED_no_executable_probe','PASS_item'));});
trial('N2_delete_row',d=>{const p=path.join(d,'834-ITEM-RERUN.csv');const l=fs.readFileSync(p,'utf8').split('\n');l.splice(1,1);fs.writeFileSync(p,l.join('\n'));});
trial('N3_append_probe_log',d=>{fs.appendFileSync(path.join(d,'logs/probes/FA-node.cjs.stdout.log'),'x');});
trial('N4_flip_hash',d=>{const p=path.join(d,'HASHES.csv');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace(/[0-9a-f]{64}/,'0'.repeat(64)));});
trial('N5_delete_log_manifest_row',d=>{const p=path.join(d,'LOG-SHA256.csv');const l=fs.readFileSync(p,'utf8').split('\n');l.splice(1,1);fs.writeFileSync(p,l.join('\n'));});
console.log(`RESULT ${fail===0?'PASS':'FAIL'} neg pass=${pass} fail=${fail}`);
process.exit(fail===0?0:1);
