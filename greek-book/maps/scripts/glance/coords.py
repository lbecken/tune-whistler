import json,glob,re,sys
names=sys.argv[1:]
for f in sorted(glob.glob('/home/user/tune-whistler/greek-book/maps/*.json')):
    try: d=json.load(open(f))
    except Exception as e: continue
    def walk(o):
        if isinstance(o,dict):
            if 'text' in o and 'lon' in o:
                t=o['text'].replace('\n',' ')
                for n in names:
                    if n.lower() in t.lower():
                        print(f"{n:14s} {o['lon']:>8} {o['lat']:>8} {o.get('kind',''):8s} sym={o.get('symbol','')} {f.split('/')[-1]} | {t} | {o.get('sub','')}")
            for v in o.values(): walk(v)
        elif isinstance(o,list):
            for v in o: walk(v)
    walk(d)
