#!/bin/bash
# seconds instead of minutes: syntax of the joined script, clashing or missing names. Works in any copy of the project
cd "$(dirname "$(readlink -f "$0")")/.." || exit 1
python3 - <<'P'
import glob
r=lambda p:open(p,encoding='utf8').read()
fs=sorted(glob.glob('src/[0-9][0-9]*_*.js')); out=[];n=1;m=[]
for f in fs:
    t=r(f); m.append((n,f)); out.append(t); n+=t.count('\n')+1
open('build/_all.js','w',encoding='utf8').write('\n'.join(out)); open('build/_map.txt','w').write('\n'.join(f'{a} {b}' for a,b in m))
P
node --check build/_all.js 2>&1 | head -12 && node --expose-internals build/undef.js "$@" 2>&1 | head -30
