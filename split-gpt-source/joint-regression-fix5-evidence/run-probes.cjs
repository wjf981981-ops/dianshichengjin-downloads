'use strict';
const path=require('path'),cp=require('child_process');
const E=process.argv[2]||__dirname;
const cmd=process.execPath,args=[path.join(E,'probes','probe-joint-regression-fix5.cjs'),E];
const r=cp.spawnSync(cmd,args,{encoding:'utf8'});
process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');
if(r.error||r.status==null||r.status!==0){
  console.log('DIAG command='+JSON.stringify(cmd)+' args='+JSON.stringify(args)+
    ' status='+r.status+' signal='+r.signal+
    ' error='+(r.error?String(r.error.stack||r.error):null)+
    ' stdout='+JSON.stringify(r.stdout||'')+
    ' stderr='+JSON.stringify(r.stderr||''));
}
process.exit(r.status==null?1:r.status);
