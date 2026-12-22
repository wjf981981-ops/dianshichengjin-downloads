'use strict';
/* vpack18 negative tests: tamper real copies of domain-manifest / 834 mapping,
   rerun gate subprocess, expect exit 1. Baseline copies expect exit 0. */
const fs=require('fs'),os=require('os'),path=require('path');
const {spawnSync}=require('child_process');
const PACK=__dirname,SPLIT=path.join(PACK,'..');
const GATE=path.join(PACK,'gate-v18.cjs');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vpack18-neg-'));
let pass=0,fail=0;
function run(args){const r=spawnSync(process.execPath,[GATE,...args],{encoding:'utf8',timeout:120000});return r;}
function expect(name,args,want){
  const r=run(args);
  const okk=r.status===want;
  console.log((okk?'PASS':'FAIL'),name,'exit='+r.status,'expected='+want);
  if(!okk)console.log(String(r.stdout||'').slice(-500),String(r.stderr||'').slice(-300));
  okk?pass++:fail++;
}
const dm=fs.readFileSync(path.join(SPLIT,'domain-manifest.csv'),'utf8');
const dmLines=dm.replace(/\n$/,'').split('\n');
function dmCase(name,content,want){
  const f=path.join(tmp,name+'.csv');
  if(content!==null)fs.writeFileSync(f,content);
  expect(name,['--domain-only','--split-root',SPLIT,'--domain-manifest',f],want);
}
dmCase('D0-baseline-copy',dm,0);
dmCase('D1-delete-row',dmLines.filter((_,i)=>i!==1).join('\n')+'\n',1);
dmCase('D2-extra-row',dm+'renderer/modules/nope.js,shared,10\n',1);
dmCase('D3-duplicate-row',dm+dmLines[1]+'\n',1);
dmCase('D4-invalid-domain',dm.replace(',shared,',',bogus,'),1);
dmCase('D5-wrong-lines',dm.replace(/,245\n/,',999\n'),1);
dmCase('D6-renamed-path',dm.replace('database/db.js','database/db-renamed.js'),1);
dmCase('D7-missing-manifest',null,1);
dmCase('D8-empty-manifest','',1);
dmCase('D9-bad-header',dm.replace('path,domain,lines','path,domain'),1);
dmCase('D10-swap-domain-valid-but-wrong-counts-ok',dm.replace('database/db.js,shared,','database/db.js,funds,'),0);
console.log('NOTE D10 domain reassignment to another valid domain is not detectable by path-set gate; domain semantics need review, not claimed.');
const map=fs.readFileSync(path.join(SPLIT,'vpack13','834-MAPPING.csv'),'utf8');
const mapLines=map.replace(/\n$/,'').split('\n');
function mapCase(name,content,want){
  const f=path.join(tmp,name+'.csv');
  if(content!==null)fs.writeFileSync(f,content);
  expect(name,['--834-only','--split-root',SPLIT,'--mapping',f],want);
}
mapCase('M0-baseline-copy',map,0);
mapCase('M1-delete-row',mapLines.filter((_,i)=>i!==1).join('\n')+'\n',1);
mapCase('M2-duplicate-id',map+mapLines[1]+'\n',1);
mapCase('M3-status-flip',map.replace(',通过,',',阻塞,'),1);
mapCase('M4-missing-mapping',null,1);
console.log('RESULT '+(fail?'FAIL':'PASS')+' neg pass='+pass+' fail='+fail);
process.exit(fail?1:0);
