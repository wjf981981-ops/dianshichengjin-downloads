#!/usr/bin/env python3
"""V06 gate: recompute IPC map from clone of baseline 8e831bf, compare pack CSV/SUMMARY.
Usage: python3 gate-v06.py --clone <repo> [--pack <dir>]"""
import os,sys,re,csv,json,glob,argparse
from collections import Counter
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
 ('main_types_equal',set(OM)==set(SM) and all(set(OM[c])==set(SM[c]) for c in OM)),
 ('preload_refs_106_106',len(op)==106 and len(sp)==106),
 ('preload_channels_equal',set(OP)==set(SP)),
 ('preload_types_equal',set(OP)==set(SP) and all(set(OP[c])==set(SP[c]) for c in OP)),
 ('no_dup_main',all(len(v)==1 for v in OM.values()) and all(len(v)==1 for v in SM.values())),
 ('invoke_has_handle',all('handle' in SM.get(c,[]) for c,v in SP.items() if 'invoke' in v)),
 ('main_counter_exact',Counter(om)==Counter((c,t) for c,t,_ in sm) and Counter(t for _,t in om)==Counter({'handle':75,'on':15})),
 ('preload_counter_exact',Counter(op)==Counter((c,t) for c,t,_ in sp) and Counter(t for _,t in op)==Counter({'invoke':80,'send':11,'sendSync':8,'on':7})),
 ('send_has_on_complete',all('on' in SM.get(c,[]) for c,v in SP.items() if 'send' in v) and all('on' in OM.get(c,[]) for c,v in OP.items() if 'send' in v)),
 ('sendSync_has_on_complete',all('on' in SM.get(c,[]) for c,v in SP.items() if 'sendSync' in v) and all('on' in OM.get(c,[]) for c,v in OP.items() if 'sendSync' in v)),
 ('invoke_has_handle_orig',all('handle' in OM.get(c,[]) for c,v in OP.items() if 'invoke' in v)),
 ('preload_dup_exact',Counter(c for c,*_ in op)==Counter(c for c,*_ in sp) and sum(1 for c,n in Counter(c for c,*_ in sp).items() if n==2)==11 and max(Counter(c for c,*_ in sp).values())==2),
 ('preload_dup_refs_registered',sorted(c for c,n in Counter(c for c,*_ in sp).items() if n>1)==sorted(c for c,n in Counter(c for c,*_ in op).items() if n>1)),
 ('summary_counts',S['orig_main_regs']==len(om) and S['split_preload_refs']==len(sp)),
]
def push_ch(files):
    out=set()
    for f in files:out|={m.group(2) for m in re.finditer(r"webContents\.send\(\s*(['\"])([^'\"]+)\1",read(f))}
    return out
OPUSH=push_ch([f'{ROOT}/vpack21/source-app/main.js'])
SPUSH=push_ch(sorted(glob.glob(f'{ROOT}/app/main/**/*.js',recursive=True)))
def dynamic(files,pat):
    n=0
    for f in files:
        t=read(f);n+=len([m for m in re.finditer(pat+r"\s*\(\s*(?!['\"])(\w+)",t) if m.group(1)!="channel"])
    return n
checks+=[
 ('push_channels_6_exact',OPUSH==SPUSH and len(SPUSH)==6),
 ('preload_on_has_push',all(c in SPUSH for c,v in SP.items() if 'on' in v or 'once' in v)),
 ('push_has_preload_on',all('on' in SP.get(c,[]) for c in SPUSH)),
 ('dynamic_channel_names_0',
  dynamic([f'{ROOT}/vpack21/source-app/main.js'],r"(?:ipcMain\.|_)(?:handle|on|handleOnce)")==0 and
  dynamic(sorted(glob.glob(f'{ROOT}/app/main/**/*.js',recursive=True)),r"(?:ipcMain\.|_)(?:handle|on|handleOnce)")==0 and
  dynamic([f'{ROOT}/vpack21/source-app/preload.js'],r"ipcRenderer\.(?:invoke|send|on|once|sendSync)")==0 and
  dynamic(sorted(glob.glob(f'{ROOT}/app/preload/**/*.js',recursive=True)),r"ipcRenderer\.(?:invoke|send|on|once|sendSync)")==0),
]
# --- contract extension: per-channel params/return/permission/caller,
# forged sender, upgrade/downgrade migration (probe-ipc.cjs runtime) ---
import subprocess,tempfile
inv_rows=list(csv.DictReader(open(os.path.join(a.pack,'ipc-inventory.csv'),encoding='utf-8')))
inbound=[r for r in inv_rows if r['direction']=='renderer->main']
push=[r for r in inv_rows if r['direction']=='main->renderer']
with tempfile.TemporaryDirectory() as td:
    out=os.path.join(td,'inv.csv')
    r=subprocess.run([sys.executable,os.path.join(a.pack,'inventory.py'),'--clone',a.clone,'--out',out],
                     capture_output=True,text=True)
    inv_exact=r.returncode==0 and open(out,'rb').read()==open(os.path.join(a.pack,'ipc-inventory.csv'),'rb').read()
probe=json.load(open(os.path.join(a.pack,'probe-results.json')))
preload=json.load(open(os.path.join(a.pack,'probe-results-preload.json')))
rcsv=list(csv.DictReader(open(os.path.join(a.pack,'ipc-results.csv'),encoding='utf-8')))
forged=[x for x in probe['results'] if x['scenario'].startswith('forged sender:')]
admin_ch={x['channel'] for x in inbound if x['permission'].startswith('admin-only')}
admin_unauth=[x for x in probe['results'] if x['scenario']=='unauthenticated valid sender' and x['channel'] in admin_ch]
checks+=[
 ('inventory_recompute_exact',inv_exact),
 ('contract_counts_90_75_15_6',len(inbound)==90 and len(push)==6 and
  sum(1 for x in inbound if x['kind']=='handle')==75 and sum(1 for x in inbound if x['kind']=='on')==15),
 ('admin_only_40',len(admin_ch)==40),
 ('no_preload_bridge_only_rotate',
  [x['channel'] for x in inbound if not x['preload_bridge']]==['dscj-print-agent-token-rotate']),
 ('probe_tally_matches_summary',probe['tally']==S['probe_tally'] and preload['tally']==S['preload_tally']),
 ('fail_ids_match_summary',[x['id'] for x in probe['results'] if x['verdict']=='FAIL']==S['fail_ids']),
 ('blocked_ids_match_summary',[x['id'] for x in probe['results'] if x['verdict']=='BLOCKED']==S['blocked_ids']),
 ('forged_matrix_360_pass',len(forged)==360 and all(x['verdict']=='PASS' for x in forged)),
 ('admin_unauth_40_pass',len(admin_unauth)==40 and all(x['verdict']=='PASS' for x in admin_unauth)),
 ('zero_caller_list',sorted(x['channel'] for x in inv_rows if x['renderer_caller_count']=='0')==S['zero_renderer_caller']),
 ('results_csv_mirrors_json',len(rcsv)==len(probe['results'])+len(preload['results']) and
  [x['verdict'] for x in rcsv]==[x['verdict'] for x in probe['results']]+[x['verdict'] for x in preload['results']]),
]
bad=0
for n,ok in checks:
    print(('PASS ' if ok else 'FAIL ')+n);bad+=0 if ok else 1
print(f"gate total={len(checks)} pass={len(checks)-bad} fail={bad} "
      f"(evidence consistency only; IPC findings FAIL={probe['tally']['FAIL']} "
      f"BLOCKED={probe['tally']['BLOCKED']} remain open, NO-GO)")
sys.exit(1 if bad else 0)
