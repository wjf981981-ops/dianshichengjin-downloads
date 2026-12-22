#!/usr/bin/env python3
"""Template ${} boundary negative tests for gate lexer. Each case: exact fn names+depths."""
import os,re,sys
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'gate-v05.py'),encoding='utf-8').read()
ns={'re':re};exec(src[src.index('def strip_js'):src.index('ap=argparse')],ns)
fns=ns['fns']
cases=[
 ('expr-fn','var x=`a${(function inner(){return 1})()}b`;function after(){}',[('inner',0),('after',0)]),
 ('nested-template','var x=`a${`b${(function deep(){})()}c`}d`;function after(){}',[('deep',0),('after',0)]),
 ('literal-fake','var x=`function fake(){} ${1}`;function real(){}',[('real',0)]),
 ('brace-in-string','var x=`${(function a(){return "}"})()}`;function after(){}',[('a',0),('after',0)]),
 ('brace-in-regex','var x=`${(function b(){return /}/.test("}")})()}`;function after(){}',[('b',0),('after',0)]),
 ('escaped-expr','var x=`\\${function fake(){}} \\` still`;function real(){}',[('real',0)]),
 ('comment-brace','var x=`${/* } */(function c(){})()}`;function after(){}',[('c',0),('after',0)]),
 ('object-braces','function outer(){return `${{a:1}}`}function after(){}',[('outer',0),('after',0)]),
 ('fn-in-fn-template','function outer(){var x=`${(function inner(){})()}`;return x}function after(){}',[('outer',0),('inner',1),('after',0)]),
 ('return-regex-quote','function f(v){return /[",\\n]/.test(v)}function after(){}',[('f',0),('after',0)]),
 ('dollar-brace-text','var x=`$ {function fake(){}} $$${1}`;function real(){}',[('real',0)]),
]
fails=0
for name,code,exp in cases:
    got=[(n,d) for n,l,d in fns(code)]
    ok=got==exp;fails+=0 if ok else 1
    print(name,'PASS' if ok else f'FAIL got={got} exp={exp}')
# fail-closed cases
for name,code in [('unterminated-template','var x=`abc${1};'),('unterminated-expr','var x=`a${(function f(){}`;'),('unterminated-string','var x="abc;')]:
    try:
        fns(code);print(name,'FAIL no error');fails+=1
    except ValueError as e:
        print(name,'PASS ValueError:',e)
print(f'template-neg total={len(cases)+3} fail={fails}')
sys.exit(1 if fails else 0)
