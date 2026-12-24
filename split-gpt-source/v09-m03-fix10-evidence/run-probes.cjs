'use strict';
const {spawnSync}=require('child_process'),path=require('path');
const E=process.argv[2]?path.resolve(process.argv[2]):__dirname;
console.log('started='+new Date().toISOString()+' platform='+process.platform+' arch='+process.arch+' node='+process.version);
const r=spawnSync(process.execPath,[path.join(E,'probes','probe-v09-m03-fix10.cjs'),E],{encoding:'utf8'});
process.stdout.write(r.stdout||''); process.stderr.write(r.stderr||'');
console.log('finished='+new Date().toISOString()+' exit='+r.status);
process.exit(r.status==null?1:r.status);
