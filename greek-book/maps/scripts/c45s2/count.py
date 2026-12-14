# Word count per block with lint's tokenizer (rerun: python3 count.py)
import re,html
p='/home/user/tune-whistler/greek-book/spreads/p8-c45-s2-stories-that-will-not-stop.html'
s=open(p).read(); s=re.sub(r'<style>.*?</style>','',s,flags=re.S); s=re.sub(r'<!--.*?-->','',s,flags=re.S)
def wc(t): return len(re.findall(r"[^\W_][\w’'\-]*", html.unescape(re.sub(r'<[^>]+>',' ',t))))
parts={'standfirst':r'<p class="standfirst".*?</p>','head':r'<header.*?</header>','hero cap':r'<figure class="hero.*?</figure>','inset cap':r'<figure class="p8c45s2-inset.*?</figure>',
 'col text':r'<div class="text">\s*<h3>Before.*?</div>','louis':r'<div class="p8c45s2-pair">.*?</div>','myth':r'<aside class="box myth">.*?</aside>',
 'sorter':r'<div class="p8c45s2-sort".*?</ol>','shelf para':r'<div class="p8c45s2-shelfhead".*?</div>\s*</div>','spines+key':r'<div class="p8c45s2-shelf".*?<aside class="box epic"',
 'epic lead':r'<div class="p8c45s2-elead">.*?</div>','tiles':r'<div class="p8c45s2-doors">.*?</aside>','band1':r'<div class="p8c45s2-band"><span>1.*?</div>'}
tot=0
for k,r in parts.items():
    m=re.search(r,s,re.S); n=wc(m.group(0)) if m else 0; tot+=n; print(f'{k:12} {n}')
print('sum',tot,' all',wc(s))
