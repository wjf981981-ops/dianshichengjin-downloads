'use strict';
/* V03 multi-machine gate: mapping verbatim + probe log PASS + ipc rows. exit1 on fail. */
const fs=require('fs'),path=require('path');
let fail=0;const bad=m=>{fail++;console.log('FAIL',m);};
const map=fs.readFileSync(path.join(__dirname,'MM-mapping.csv'),'utf8').trim().split('\n').slice(1);
console.log('mapping_functions='+map.length);
for(const l of map){const c=l.split(',');if(c[9]!=='true'||c[7]!==c[8])bad('not verbatim '+c[0]);}
const ipc=fs.readFileSync(path.join(__dirname,'MM-ipc.csv'),'utf8').trim().split('\n');
console.log('ipc_channels='+(ipc.length-2));
if(ipc.length-2<7)bad('ipc channels <7');
for(const f of ['logs/probe-mm-equiv-run1.log','logs/probe-mm-equiv-run2.log']){
 const t=fs.readFileSync(path.join(__dirname,f),'utf8');
 if(!/RESULT PASS steps=34\/34/.test(t))bad(f+' not PASS');
 if(/FAIL /.test(t))bad(f+' has FAIL');}
console.log(fail===0?'RESULT PASS':'RESULT FAIL fail='+fail);
process.exit(fail?1:0);
