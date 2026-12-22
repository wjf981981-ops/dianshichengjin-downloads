#!/usr/bin/env python3
"""V05 gate: recompute function inventory from a clone of baseline 886028f and
compare committed CSVs exactly. Usage: python3 gate-v05.py --clone <repo> [--pack <dir>]"""
import os,sys,csv,json,argparse
import re
def strip_js(s):
    out=list(s);i=0;n=len(s);prev=''  # last significant char
    def blank(a,b):
        for k in range(a,min(b,n)):
            if out[k]!='\n':out[k]=' '
    while i<n:
        c=s[i]
        if c=='/' and i+1<n and s[i+1]=='/':
            j=s.find('\n',i);j=n if j<0 else j;blank(i,j);i=j;continue
        if c=='/' and i+1<n and s[i+1]=='*':
            j=s.find('*/',i+2);j=n if j<0 else j+2;blank(i,j);i=j;continue
        if c in '"\'':
            j=i+1
            while j<n:
                if s[j]=='\\':j+=2;continue
                if s[j]==c or s[j]=='\n':break
                j+=1
            blank(i,j+1);i=j+1;prev='x';continue
        if c=='`':
            j=i+1;depth=0
            while j<n:
                if s[j]=='\\':j+=2;continue
                if depth==0 and s[j]=='`':break
                if s[j]=='$' and j+1<n and s[j+1]=='{':depth+=1;j+=2;continue
                if depth>0 and s[j]=='{':depth+=1
                elif depth>0 and s[j]=='}':depth-=1
                j+=1
            # blank only literal parts: simplify blank whole (expr fns rare)
            blank(i,j+1);i=j+1;prev='x';continue
        if c=='/' and prev in '(,=:[!&|?{};+-*%<>^~' or (c=='/' and prev==''):
            # regex literal heuristic
            j=i+1;inclass=False;ok=False
            while j<n:
                if s[j]=='\\':j+=2;continue
                if s[j]=='[':inclass=True
                elif s[j]==']':inclass=False
                elif s[j]=='/' and not inclass:ok=True;break
                elif s[j]=='\n':break
                j+=1
            if ok:
                k=j+1
                while k<n and s[k].isalpha():k+=1
                blank(i,k);i=k;prev='x';continue
        if not c.isspace():prev=c
        i+=1
    return ''.join(out)
def fns(text):
    s=strip_js(text);out=[];depth=0
    for m in re.finditer(r'[{}]|\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(',s):
        if m.group(0)=='{':depth+=1
        elif m.group(0)=='}':depth-=1
        else:out.append((m.group(1),s[:m.start()].count('\n')+1,depth))
    return out

ap=argparse.ArgumentParser();ap.add_argument('--clone',required=True);ap.add_argument('--pack',default=os.path.dirname(os.path.abspath(__file__)))
a=ap.parse_args();APP=os.path.join(a.clone,'split-gpt-source/app')
inv=[]
for dp,dn,fn in os.walk(APP):
    dn.sort()
    for n in sorted(fn):
        if n.endswith('.js'):
            p=os.path.join(dp,n);rel=os.path.relpath(p,APP)
            t=open(p,encoding='utf-8',errors='replace').read()
            for name,line,depth in fns(t):inv.append([name,rel,str(line),str(depth)])
inv.sort(key=lambda r:(r[1],int(r[2]),r[0]))
def readcsv(name):
    return list(csv.reader(open(os.path.join(a.pack,name),encoding='utf-8')))
fails=0
def ok(name,cond,extra=''):
    global fails
    print(('PASS ' if cond else 'FAIL ')+name,extra)
    if not cond:fails+=1
committed=readcsv('function-inventory.csv')
ok('inventory exact recompute',committed[1:]==inv,f'rows={len(inv)}')
summ=json.load(open(os.path.join(a.pack,'SUMMARY.json'),encoding='utf-8'))
ok('summary functions',summ['functions']==len(inv),len(inv))
rows=readcsv('deep2-function-map.csv')[1:];mapnames=set(r[0] for r in rows)
rend=set(r[0] for r in inv if r[1].startswith('renderer/'))
ok('renderer missing vs deep2 = 0',sorted(mapnames-rend)==[],sorted(mapnames-rend))
ok('renderer extra exact',sorted(rend-mapnames)==summ['renderer_extra_vs_deep2'],len(rend-mapnames))
rv=readcsv('renderer-vs-deep2.csv')[1:]
ok('renderer-vs-deep2.csv exact',rv==[['extra_vs_deep2',n] for n in sorted(rend-mapnames)])
for dom,exp in [('main',['register']),('database',['register']),('renderer',['md5hex'])]:
    m={}
    for name,rel,line,depth in inv:
        if depth=='0' and rel.startswith(dom+'/'):m.setdefault(name,[]).append(rel)
    dups=sorted(k for k,v in m.items() if len(v)>1)
    ok(f'top dup {dom}',dups==exp,dups)
hot=readcsv('hot-setup-inventory.csv')[1:]
ok('hot+setup inventoried',sum(1 for h in hot if 'hot-update.js' in h[0])==19 and sum(1 for h in hot if 'setup-fallback' in h[0])==12)
ok('main missing4 in hot main',summ['main_missing4_in_hot_main']==['baseVersion','fullFallback','hotRoot','initHotState'])
ok('md5hex bodies differ',len(summ['md5hex'])==2 and summ['md5hex'][0]['body_sha256']!=summ['md5hex'][1]['body_sha256'])
print(f'gate total={10} fail={fails}')
sys.exit(1 if fails else 0)
