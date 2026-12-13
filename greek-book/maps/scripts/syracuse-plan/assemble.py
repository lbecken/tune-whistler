s=open('tpl.html').read().replace('@@FLEET@@', open('fleet.svg').read())
open('/home/user/tune-whistler/greek-book/spreads/p6-c33-s3-sicily.html','w').write(s)
