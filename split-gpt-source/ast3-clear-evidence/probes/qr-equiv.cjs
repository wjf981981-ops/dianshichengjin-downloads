'use strict';
/* QR matrix equivalence: old (backup-pre) vs new 00-qrcode.js, same inputs/levels. */
const fs=require('fs'),path=require('path'),vm=require('vm');
function load(file){
  const el={innerHTML:'',title:'',childNodes:[{offsetWidth:256,offsetHeight:256,style:{}}],appendChild(){}};
  const ctx={navigator:{userAgent:'node-probe'},console,
    document:{documentElement:{tagName:'HTML'},createElement:()=>({style:{},width:0,height:0,getContext:()=>({clearRect(){},fillRect(){},strokeRect(){}})}),
              getElementById:()=>el}};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
  return {QRCode:ctx.QRCode,el};
}
function matrix(QRCode,el,text,level){
  const q=new QRCode(el,{text,correctLevel:level,width:256,height:256});
  const o=q._oQRCode;
  return o.getModuleCount()+'|'+o.modules.map(r=>r.map(v=>v?'1':'0').join('')).join('/');
}
const oldL=load(path.join(__dirname,'..','backup-pre','00-qrcode.js'));
const newL=load(process.env.DSCJ_QR_NEW||path.join(__dirname,'..','..','gpt-fix-gate','app','renderer','shared','00-qrcode.js'));
const texts=['1','HELLO WORLD','https://example.com/pay?order=123456','点食成金扫码点餐桌号A1',
  '桌'.repeat(50),'A'.repeat(200),'0123456789'.repeat(40),'x'.repeat(700),'y'.repeat(1100),
  'Mixed大小写123!@#￥%','https://diancan.example/t/'+'a'.repeat(300)];
let pass=0,fail=0;
for(const lvName of ['L','M','Q','H']){
  for(const t of texts){
    let a,b,ea='',eb='';
    try{a=matrix(oldL.QRCode,oldL.el,t,oldL.QRCode.CorrectLevel[lvName])}catch(e){ea=String(e.message||e)}
    try{b=matrix(newL.QRCode,newL.el,t,newL.QRCode.CorrectLevel[lvName])}catch(e){eb=String(e.message||e)}
    const ok=(a===b&&ea===eb);
    if(ok){pass++;console.log('PASS',lvName,'len='+t.length,ea?('both-throw:'+ea):('modules='+a.split('|')[0]))}
    else{fail++;console.log('FAIL',lvName,'len='+t.length,ea,eb)}
  }
}
console.log('QR-EQUIV',pass+'/'+(pass+fail),fail?'FAIL':'PASS');
process.exit(fail?1:0);
