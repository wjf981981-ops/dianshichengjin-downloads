#!/usr/bin/env python3
"""Negative tests: tamper pack copies, gate must reject. Usage: python3 neg-test.py --clone <repo>"""
import os,sys,shutil,subprocess,argparse,tempfile,json
ap=argparse.ArgumentParser();ap.add_argument('--clone',required=True);a=ap.parse_args()
P=os.path.dirname(os.path.abspath(__file__))
cases=[]
def run(name,mut):
    d=tempfile.mkdtemp();shutil.copytree(P,d,dirs_exist_ok=True);mut(d)
    r=subprocess.run([sys.executable,os.path.join(d,'gate-v06.py'),'--clone',a.clone,'--pack',d],capture_output=True,text=True)
    ok=r.returncode==1 and 'FAIL' in r.stdout
    print(f"{'PASS' if ok else 'FAIL'} neg-{name} exit={r.returncode}");cases.append(ok);shutil.rmtree(d)
run('delete-row',lambda d:open(os.path.join(d,'ipc-map.csv'),'w').write('\n'.join(open(os.path.join(d,'ipc-map.csv')).read().splitlines()[:-1])+'\n'))
run('rename-channel',lambda d:open(os.path.join(d,'ipc-map.csv'),'w').write(open(os.path.join(d,'ipc-map.csv')).read().replace('dscj-capture,','dscj-captureX,',1)))
run('type-flip',lambda d:open(os.path.join(d,'ipc-map.csv'),'w').write(open(os.path.join(d,'ipc-map.csv')).read().replace(',handle,handle,',',on,handle,',1)))
def badsum(d):
    s=json.load(open(os.path.join(d,'SUMMARY.json')));s['orig_main_regs']=89;json.dump(s,open(os.path.join(d,'SUMMARY.json'),'w'))
run('summary-count',badsum)
run('empty-csv',lambda d:open(os.path.join(d,'ipc-map.csv'),'w').write('channel,orig_main,split_main,orig_preload,split_preload,split_main_files\n'))
run('extra-row',lambda d:open(os.path.join(d,'ipc-map.csv'),'a').write('dscj-fake,handle,handle,invoke,invoke,-\n'))
print(f'neg total={len(cases)} pass={sum(cases)} fail={len(cases)-sum(cases)}')
sys.exit(0 if all(cases) else 1)
