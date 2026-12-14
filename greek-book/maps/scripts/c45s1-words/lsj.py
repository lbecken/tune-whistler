import json,sys,urllib.parse,urllib.request,re,html,unicodedata
words=sys.argv[1:]
for w in words:
    w=unicodedata.normalize('NFC',w)
    u="https://anastrophe.uchicago.edu/logeion-api/detail?type=normal&w="+urllib.parse.quote(w)
    try:
        d=json.load(urllib.request.urlopen(u,timeout=30))
        ds=d['detail']['dicos']
        out=[]
        for dc in ds:
            if dc['dname'] in ('LSJ','Middle Liddell'):
                e=dc['es'][0]
                e=re.sub(r'<[^>]+>','',e); e=html.unescape(e)
                out.append(dc['dname']+': '+e[:110].replace('\n',' '))
        print(w,'||',' ## '.join(out) if out else 'NO LSJ: '+','.join(x['dname'] for x in ds))
    except Exception as ex:
        print(w,'|| ERR',ex)
