'use strict';
const path=require('path'),cp=require('child_process');
const E=process.argv[2]||__dirname;
const r=cp.spawnSync(process.execPath,[path.join(E,'probes','probe-v10-fix11.cjs'),E],{encoding:'utf8'});
process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');
process.exit(r.status==null?1:r.status);
