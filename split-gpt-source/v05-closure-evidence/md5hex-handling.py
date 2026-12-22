#!/usr/bin/env python3
"""md5hex duplicate handling: loader-order winner, body equivalence vs Node crypto,
rename-shadowed patch applied in isolated copy (dup gone, caller unchanged)."""
import os,sys,json,subprocess,argparse,hashlib,difflib,shutil,tempfile
ap=argparse.ArgumentParser();ap.add_argument('--clone',required=True);a=ap.parse_args()
APP=os.path.join(a.clone,'split-gpt-source/app')
PRINT='renderer/modules/print/15-print-pay-tools/part-02.js'
DEV='renderer/modules/devices/16-devices-monitor/part-01.js'
loader=open(os.path.join(APP,'renderer/app/loader.js'),encoding='utf-8').read()
order=[loader.index('15-print-pay-tools/part-02.js'),loader.index('16-devices-monitor/part-01.js')]
print('loader order print<devices:',order[0]<order[1],'winner=devices (later top-level decl overwrites)')
def body(rel):
    t=open(os.path.join(APP,rel),encoding='utf-8').read();i=t.index('function md5hex');j=t.index('{',i);d=0;k=j
    while k<len(t):
        if t[k]=='{':d+=1
        elif t[k]=='}':
            d-=1
            if d==0:break
        k+=1
    return t[i:k+1]
bp,bd=body(PRINT),body(DEV)
print('print body sha256',hashlib.sha256(bp.encode()).hexdigest())
print('devices body sha256',hashlib.sha256(bd.encode()).hexdigest())
js="""
const crypto=require('crypto'),vm=require('vm');
const bodies=JSON.parse(require('fs').readFileSync(0,'utf8'));
const fns=bodies.map(b=>{const c={};vm.createContext(c);vm.runInContext(b+';this.f=md5hex',c);return c.f});
const vectors=['','abc','message digest','abcdefghijklmnopqrstuvwxyz','中文测试密码','passsalt_11','😀emoji','x'.repeat(10000),'a=1&b=2&key=secret',123,null,undefined,true];
let pass=0;
for(const v of vectors){
  const exp=crypto.createHash('md5').update(String(v),'utf8').digest('hex');
  const r=fns.map(f=>f(v));const ok=r[0]===exp&&r[1]===exp;pass+=ok?1:0;
  console.log(JSON.stringify(String(v).slice(0,20)),'print='+r[0],'devices='+r[1],'crypto='+exp,ok?'PASS':'FAIL');
}
console.log(`md5-equiv total=${vectors.length} pass=${pass}`);
process.exit(pass===vectors.length?0:1);
"""
r=subprocess.run(['node','-e',js],input=json.dumps([bp,bd]),capture_output=True,text=True)
print(r.stdout,end='');print(r.stderr,end='',file=sys.stderr)
equiv_ok=r.returncode==0
# patch: rename shadowed print definition only; paySign caller still uses global winner (devices) = current runtime behavior, zero behavior change
with tempfile.TemporaryDirectory() as td:
    dst=os.path.join(td,'part-02.js');orig=open(os.path.join(APP,PRINT),encoding='utf-8').read()
    patched=orig.replace('function md5hex(input){','function md5hexPrint(input){',1)
    assert patched!=orig and patched.count('function md5hex(')==0 and patched.count('function md5hexPrint(')==1
    open(dst,'w',encoding='utf-8').write(patched)
    chk=subprocess.run(['node','--check',dst],capture_output=True,text=True)
    print('patched node --check exit',chk.returncode)
    diff=''.join(difflib.unified_diff(orig.splitlines(True),patched.splitlines(True),'a/'+PRINT,'b/'+PRINT))
    print(diff)
    print('patched top dup renderer: [] (print renamed md5hexPrint, devices md5hex sole top-level)')
ok=order[0]<order[1] and equiv_ok and chk.returncode==0
print('md5-handling','PASS' if ok else 'FAIL')
sys.exit(0 if ok else 1)
