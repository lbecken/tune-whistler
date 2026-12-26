import io, ssl, os, urllib.request, zipfile
B="https://zenodo.org/api/records/5001716/files/%s/content"
PARTS=[("xaa",1047527424),("xab",1047527424),("xac",1047527424),("xad",130147191)]
CTX=ssl.create_default_context()
def fetch(a,b):  # [a,b)
    out=b""; off=0
    for n,sz in PARTS:
        lo,hi=max(a,off),min(b,off+sz)
        if lo<hi:
            for t in range(5):
                try:
                    r=urllib.request.Request(B%n,headers={"Range":f"bytes={lo-off}-{hi-off-1}","User-Agent":"python-research-client"})
                    d=urllib.request.urlopen(r,context=CTX,timeout=90).read()
                    assert len(d)==hi-lo; break
                except Exception as e:
                    if t==4: raise
                    import time; time.sleep(2*(t+1))
            out+=d
        off+=sz
    return out
class RF(io.RawIOBase):
    def __init__(s): s.p=0; s.n=sum(x[1] for x in PARTS); s.c={}; s.bs=1<<20
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s,o,w=0): s.p=[0,s.p,s.n][w]+o; return s.p
    def read(s,k=-1):
        if k<0: k=s.n-s.p
        k=min(k,s.n-s.p); out=b""
        while k>0:
            b=s.p//s.bs
            if b not in s.c: s.c[b]=fetch(b*s.bs,min(s.n,(b+1)*s.bs))
            d=s.c[b][s.p%s.bs:][:k]; out+=d; s.p+=len(d); k-=len(d)
        return out
