import sys,json,os,struct,zlib,concurrent.futures as cf; sys.path.insert(0,sys.argv[1]); from remote_zip import fetch
L=json.load(open(sys.argv[2])); out=sys.argv[3]
sel=[x for x in L if 'whistle' in x[0] and x[0].endswith(('.wav','.csv','.txt'))]+[x for x in L if x[0].count('/')==1 and x[0].endswith(('.csv','.txt','.praat','.py'))]

import random,re
random.seed(1); random.shuffle(sel)
from collections import defaultdict
k=defaultdict(int); o=[]
for x in sel:
    if x[0].endswith('.wav'):
        u=x[0].split('/')[1]; k[u]+=1; o.append((k[u],x))
    else: o.append((0,x))
o.sort(key=lambda t:t[0]); sel=[x for _,x in o]
print('subjects',len(k),dict(k))
print(len(sel),sum(x[3] for x in sel)/1e6,'MB')
def g(x):
    n,sz,off,cs,ct=x
    p=os.path.join(out,n.replace('/','__'))
    if os.path.exists(p) and os.path.getsize(p)==sz: return
    b=fetch(off,off+30+len(n)+400+cs); a,c=struct.unpack('<HH',b[26:30]); d=b[30+a+c:30+a+c+cs]
    d=zlib.decompress(d,-15) if ct==8 else d
    assert len(d)==sz; open(p,'wb').write(d)
bad=0
with cf.ThreadPoolExecutor(24) as ex:
    for f in cf.as_completed([ex.submit(g,x) for x in sel]):
        if f.exception(): bad+=1; print(repr(f.exception())[:200])
print('failed',bad)
