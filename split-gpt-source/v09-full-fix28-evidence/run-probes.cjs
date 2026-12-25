'use strict';
// V09 full fix28 SLIM wrapper: runs the full probe (references manifest +
// workflow binding + retained merged logs). Stage probes are not re-run
// here; their merged local run logs are retained in logs/ and each stage
// has its own independent Actions run (see REFERENCES.json).
const {spawnSync}=require('child_process'),path=require('path');
const E=process.argv[2]?path.resolve(process.argv[2]):__dirname;
console.log('started='+new Date().toISOString()+' platform='+process.platform+' arch='+process.arch+' node='+process.version);
const r=spawnSync(process.execPath,[path.join(E,'probes','probe-v09-full-fix28.cjs'),E],{encoding:'utf8',maxBuffer:64*1024*1024});
process.stdout.write((r.stdout||'')+(r.stderr||''));
console.log('finished='+new Date().toISOString()+' exit='+r.status);
process.exit(r.status===0?0:1);
