import math, os, subprocess, sys
Z=14
W,S,E,N=15.17,36.985,15.37,37.145
def tx(lon): return (lon+180)/360*2**Z
def ty(lat):
    r=math.radians(lat); return (1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**Z
x0,x1=int(tx(W)),int(tx(E)); y0,y1=int(ty(N)),int(ty(S))
print(x0,x1,y0,y1,(x1-x0+1)*(y1-y0+1))
for x in range(x0,x1+1):
    for y in range(y0,y1+1):
        f=f"tiles/{Z}_{x}_{y}.png"
        if os.path.exists(f): continue
        subprocess.run(["curl","-sSfL","-o",f,f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png"],check=True)
