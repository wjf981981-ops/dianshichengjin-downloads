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
# contract extension negatives
run('inventory-delete-row',lambda d:open(os.path.join(d,'ipc-inventory.csv'),'w').write('\n'.join(open(os.path.join(d,'ipc-inventory.csv')).read().splitlines()[:-1])+'\n'))
run('inventory-permission-flip',lambda d:open(os.path.join(d,'ipc-inventory.csv'),'w').write(open(os.path.join(d,'ipc-inventory.csv')).read().replace('admin-only(verified)','sender-only(any role incl unauthenticated)',1)))
def badtally(d):
    s=json.load(open(os.path.join(d,'SUMMARY.json')));s['probe_tally']['FAIL']=0;json.dump(s,open(os.path.join(d,'SUMMARY.json'),'w'))
run('probe-tally-hide-fail',badtally)
def flipverdict(d):
    p=json.load(open(os.path.join(d,'probe-results.json')))
    for x in p['results']:
        if x['verdict']=='FAIL':x['verdict']='PASS';break
    json.dump(p,open(os.path.join(d,'probe-results.json'),'w'))
run('probe-verdict-flip',flipverdict)
run('results-csv-truncate',lambda d:open(os.path.join(d,'ipc-results.csv'),'w').write('\n'.join(open(os.path.join(d,'ipc-results.csv')).read().splitlines()[:10])+'\n'))

# IPC omission / duplicate negatives: tamper a minimal clone copy, gate must reject
def run_clone(name,mut):
    d=tempfile.mkdtemp();shutil.copytree(P,d,dirs_exist_ok=True)
    c=os.path.join(d,'clone');os.makedirs(os.path.join(c,'split-gpt-source'))
    shutil.copytree(os.path.join(a.clone,'split-gpt-source','app'),os.path.join(c,'split-gpt-source','app'))
    shutil.copytree(os.path.join(a.clone,'split-gpt-source','vpack21','source-app'),os.path.join(c,'split-gpt-source','vpack21','source-app'))
    mut(c)
    r=subprocess.run([sys.executable,os.path.join(d,'gate-v06.py'),'--clone',c,'--pack',d],capture_output=True,text=True)
    ok=r.returncode==1 and 'FAIL' in r.stdout
    fails=[x for x in r.stdout.splitlines() if x.startswith('FAIL')]
    print(f"{'PASS' if ok else 'FAIL'} neg-{name} exit={r.returncode} gate_fails={';'.join(fails[:4])}")
    cases.append(ok);shutil.rmtree(d)
def rename_first(root,needle,repl):
    for dp,_,fs in os.walk(root):
        for fn in sorted(fs):
            if fn.endswith('.js'):
                fp=os.path.join(dp,fn);t=open(fp,encoding='utf-8',errors='replace').read()
                if needle in t:open(fp,'w',encoding='utf-8').write(t.replace(needle,repl,1));return
    raise SystemExit('needle not found '+needle)
def app(c,*x):return os.path.join(c,'split-gpt-source','app',*x)
# omit a split main 'on' registration (send target)
run_clone('omit-main-on',lambda c:rename_first(app(c,'main'),"ipcMain.on('dscj-window-minimize'","ipcMain.on('dscj-window-minimize-omitted'"))
# omit a split main 'handle' registration (invoke target)
run_clone('omit-main-handle',lambda c:rename_first(app(c,'main'),"ipcMain.handle('dscj-capture'","ipcMain.handle('dscj-capture-omitted'"))
# omit a split preload send reference
run_clone('omit-preload-send',lambda c:rename_first(app(c,'preload'),"ipcRenderer.send('dscj-window-minimize'","ipcRenderer.send('dscj-window-minimize-omitted'"))
# omit a split preload invoke reference
run_clone('omit-preload-invoke',lambda c:rename_first(app(c,'preload'),"ipcRenderer.invoke('dscj-capture'","ipcRenderer.invoke('dscj-capture-omitted'"))
# duplicate a split preload reference (exact dup must be caught)
run_clone('dup-preload-ref',lambda c:open(app(c,'preload','index.js'),'a',encoding='utf-8').write("\nipcRenderer.send('dscj-window-minimize');\n"))
# duplicate a split main registration
run_clone('dup-main-reg',lambda c:rename_first(app(c,'main'),"ipcMain.handle('dscj-capture'","ipcMain.handle('dscj-window-minimize'"))
# omit a push channel listener pairing (rename preload on)
run_clone('omit-preload-on',lambda c:rename_first(app(c,'preload'),"ipcRenderer.on('dscj-update-status'","ipcRenderer.on('dscj-update-status-omitted'"))
print(f'neg total={len(cases)} pass={sum(cases)} fail={len(cases)-sum(cases)}')
sys.exit(0 if all(cases) else 1)
