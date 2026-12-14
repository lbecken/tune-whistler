#!/usr/bin/env python3
"""Count registered images that the spreads really use, by source/holder.
Rerun: python3 /tmp/claude-0/s/569447175945/scratchpad/sources/images.py"""
import json, re, glob, collections
B='/home/user/tune-whistler/greek-book/'
reg=json.load(open(B+'assets/images.json'))
used=collections.OrderedDict()
for f in sorted(glob.glob(B+'spreads/*.html')):
    for i in re.findall(r'data-img="([^"]+)"', open(f).read()):
        used.setdefault(i, []).append(f.split('/')[-1][:6])
# map SVGs may embed registry rasters by id too
for f in glob.glob(B+'maps/*.json'):
    for i in re.findall(r'"img"\s*:\s*"([^"]+)"', open(f).read()):
        used.setdefault(i, []).append('map')
missing=[i for i in used if i not in reg]
def holder(e):
    o=e.get('origin'); a=(e.get('author') or ''); s=(e.get('source') or '')
    if o=='met' or 'metmuseum.org' in s: return 'The Metropolitan Museum of Art'
    if o=='cma' or 'clevelandart.org' in s: return 'Cleveland Museum of Art'
    if 'artic.edu' in s: return 'Art Institute of Chicago'
    if 'getty.edu' in s: return 'J. Paul Getty Museum'
    if 'walters' in s or 'thewalters' in s: return 'Walters Art Museum'
    if 'rijksmuseum' in s: return 'Rijksmuseum'
    if 'yale.edu' in s: return 'Yale University Art Gallery'
    if 'nasa.gov' in s: return 'NASA'
    if 'commons.wikimedia.org' in s: return 'Wikimedia Commons'
    return 'other: '+s[:60]
c=collections.Counter(); auth=collections.Counter(); lic=collections.Counter()
for i in used:
    if i in reg:
        e=reg[i]; h=holder(e); c[h]+=1; lic[e.get('license')]+=1
        if h=='Wikimedia Commons': auth[(e.get('author') or '?')[:50]]+=1
print('used ids:',len(used),' not in registry:',missing)
for k,v in c.most_common(): print(f'{v:4} {k}')
print('\nCommons authors/credits (top):')
for k,v in auth.most_common(60): print(f'{v:4} {k}')
print('\nlicences:',dict(lic))

# institutions named in the author/credit field of Commons-hosted images
inst=collections.Counter()
pat=re.compile(r'(Walters Art Museum|J\. Paul Getty Museum|Getty|Yale University Art Gallery|Library of Congress|NASA|Rijksmuseum|British Museum|Louvre|Metropolitan Museum|Cleveland|Art Institute|Minneapolis Institute of Art|Smithsonian|Brooklyn Museum|National Gallery|Penn|University of Pennsylvania|Museum of Fine Arts|Princeton|Harvard|Nationalmuseum|Statens|Staatliche|Antikensammlung|Musée|Museo|Vatican)', re.I)
for i in used:
    e=reg.get(i,{}); h=holder(e)
    if h!='Wikimedia Commons': continue
    txt=' '.join(str(e.get(k) or '') for k in ('author','credit'))
    for m in set(x for x in pat.findall(txt)): inst[m]+=1
print('\nInstitutions named as author/credit on Commons images:', inst.most_common())

# photographers of Commons images (counting "photograph by X" as X)
ph=collections.Counter()
for i in used:
    e=reg.get(i,{})
    if holder(e)!='Wikimedia Commons': continue
    a=e.get('author') or ''
    m=re.search(r'photograph(?:ed)? by ([^;,()]+)', a)
    if m: a=m.group(1)
    a=re.sub(r'\s*\(.*$','',a).strip()
    ph[a]+=1
print('\nPhotographers (>=3):', [(k,v) for k,v in ph.most_common() if v>=3])
