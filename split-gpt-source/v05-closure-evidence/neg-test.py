#!/usr/bin/env python3
"""Negative tests: tamper committed CSVs in isolated pack copies; gate must fail."""
import os,sys,shutil,subprocess,tempfile,argparse
ap=argparse.ArgumentParser();ap.add_argument('--clone',required=True);a=ap.parse_args()
PACK=os.path.dirname(os.path.abspath(__file__))
cases=[('baseline',None,0),('delete-inventory-row','function-inventory.csv',1),
('rename-function','function-inventory.csv',1),('extra-renderer-row','renderer-vs-deep2.csv',1),
('summary-count-tamper','SUMMARY.json',1),('hot-row-delete','hot-setup-inventory.csv',1)]
results=[]
for name,target,exp in cases:
    with tempfile.TemporaryDirectory() as td:
        dst=os.path.join(td,'pack');shutil.copytree(PACK,dst,ignore=shutil.ignore_patterns('logs'))
        if target:
            p=os.path.join(dst,target);lines=open(p,encoding='utf-8').read().splitlines(True)
            if name=='delete-inventory-row':lines=lines[:2]+lines[3:]
            elif name=='rename-function':lines[1]=lines[1].replace(lines[1].split(',')[0],'tamperedName',1)
            elif name=='extra-renderer-row':lines.append('missing_vs_deep2,fakeFn\n')
            elif name=='summary-count-tamper':
                import json;d=json.load(open(p));d['functions']+=1;json.dump(d,open(p,'w'));lines=None
            elif name=='hot-row-delete':lines=lines[:2]+lines[3:]
            if lines is not None:open(p,'w',encoding='utf-8').writelines(lines)
        r=subprocess.run([sys.executable,os.path.join(dst,'gate-v05.py'),'--clone',a.clone,'--pack',dst],capture_output=True,text=True)
        ok=(r.returncode==exp);results.append(ok)
        print(name,'exit',r.returncode,'expected',exp,'PASS' if ok else 'FAIL')
print(f'neg total={len(cases)} pass={sum(results)}')
sys.exit(0 if all(results) else 1)
