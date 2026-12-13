import os,subprocess
H=os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3',os.path.join(H,'gen_svgs.py')],check=True)
t=open(os.path.join(H,'template.html')).read()
t=t.replace('{{PLAN}}',open(os.path.join(H,'plan.svg')).read()).replace('{{STRIP}}',open(os.path.join(H,'strip.svg')).read())
open('/home/user/tune-whistler/greek-book/spreads/p6-c35-s2-leuctra.html','w').write(t)
