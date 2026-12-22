#!/usr/bin/env python3
import pathlib,shutil,subprocess,sys,tempfile
root=pathlib.Path(__file__).resolve().parent
cases=[]
def run(name,mut):
 with tempfile.TemporaryDirectory() as td:
  dst=pathlib.Path(td)/"ev"; shutil.copytree(root,dst,ignore=shutil.ignore_patterns("logs"))
  mut(dst)
  r=subprocess.run([sys.executable,"verify-rest58.py"],cwd=dst,capture_output=True,text=True)
  ok=(r.returncode==0) if name=="baseline" else (r.returncode!=0 and "FAIL" in r.stdout)
  print(name,"exit",r.returncode,"PASS" if ok else "FAIL"); cases.append(ok)
run("baseline",lambda d:None)
run("tamper-part",lambda d:(d/"patch-parts/patch-04-patch-72205/part-01.js").write_bytes((d/"patch-parts/patch-04-patch-72205/part-01.js").read_bytes()+b"//x\n"))
run("delete-part",lambda d:(d/"loader-parts/part-02-modules.js").unlink())
run("swap-parts",lambda d:shutil.copy2(d/"css-parts/01-base-tables-part-02.css",d/"css-parts/01-base-tables-part-01.css"))
print(f"neg total={len(cases)} pass={sum(cases)}")
sys.exit(0 if all(cases) else 1)
