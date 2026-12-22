#!/usr/bin/env python3
"""V06 gate: recompute IPC map from clone of baseline 8e831bf, compare pack CSV/SUMMARY.
Usage: python3 gate-v06.py --clone <repo> [--pack <dir>]"""
import os,sys,re,csv,json,glob,argparse
ap=argparse.ArgumentParser();ap.add_argument('--clone',required=True)
ap.add_argument('--pack',default=os.path.dirname(os.path.abspath(__file__)));a=ap.parse_args()
ROOT=os.path.join(a.clone,'split-gpt-source')
def read(p):return open(p,encoding='utf-8',errors='replace').read()
def main_ch(t):return [(m.group(3),m.group(1)) for m in re.finditer(r"(?:ipcMain\.|_)(handle|on|handleOnce)\s*\(\s*(['\"])([^'\"]+)\2",t)]
def pre_ch(t):return [(m.group(3),m.group(1)) for m in re.finditer(r"ipcRenderer\.(invoke|send|on|once|sendSync)\s*\(\s*(['\"])([^'\"]+)\2",t)]
om=main_ch(read(f'{ROOT}/vpack21/source-app/main.js'));op=pre_ch(read(f'{ROOT}/vpack21/source-app/preload.js'))
sm=[];sp=[]
for f in sorted(glob.glob(f'{ROOT}/app/main/**/*.js',recursive=True)):
    for ch,t in main_ch(read(f)):sm.append((ch,t,os.path.relpath(f,ROOT)))
for f in sorted(glob.glob(f'{ROOT}/app/preload/**/*.js',recursive=True)):
    for ch,t in pre_ch(read(f)):sp.append((ch,t,os.path.relpath(f,ROOT)))
def agg(r):
    m={}
    for x in r:m.setdefault(x[0],[]).append(x[1])
    return m
OM,SM,OP,SP=agg(om),agg(sm),agg(op),agg(sp)
rows=[]
for ch in sorted(set(OM)|set(SM)|set(OP)|set(SP)):
    rows.append(dict(channel=ch,orig_main='/'.join(sorted(set(OM.get(ch,[])))) or '-',
     split_main='/'.join(sorted(set(SM.get(ch,[])))) or '-',
     orig_preload='/'.join(sorted(set(OP.get(ch,[])))) or '-',
     split_preload='/'.join(sorted(set(SP.get(ch,[])))) or '-',
     split_main_files=';'.join(sorted({r[2] for r in sm if r[0]==ch})) or '-'))
pack_rows=list(csv.DictReader(open(os.path.join(a.pack,'ipc-map.csv'))))
S=json.load(open(os.path.join(a.pack,'SUMMARY.json')))
checks=[
 ('csv_rows_exact',rows==pack_rows),
 ('main_regs_90_90',len(om)==90 and len(sm)==90),
 ('main_channels_equal',set(OM)==set(SM)),
 ('main_types_equal',all(set(OM[c])==set(SM[c]) for c in OM)),
 ('preload_refs_106_106',len(op)==106 and len(sp)==106),
 ('preload_channels_equal',set(OP)==set(SP)),
 ('preload_types_equal',all(set(OP[c])==set(SP[c]) for c in OP)),
 ('no_dup_main',all(len(v)==1 for v in OM.values()) and all(len(v)==1 for v in SM.values())),
 ('invoke_has_handle',all('handle' in SM.get(c,[]) for c,v in SP.items() if 'invoke' in v)),
 ('summary_counts',S['orig_main_regs']==len(om) and S['split_preload_refs']==len(sp)),
]
bad=0
for n,ok in checks:
    print(('PASS ' if ok else 'FAIL ')+n);bad+=0 if ok else 1
print(f'gate total={len(checks)} pass={len(checks)-bad} fail={bad}')
sys.exit(1 if bad else 0)
