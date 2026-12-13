import numpy as np, math
from PIL import Image
import os
HERE=os.path.dirname(os.path.abspath(__file__))
Z=14; x0,x1,y0,y1=9549,9557,6694,6700
def load():
    H=(y1-y0+1)*256; W=(x1-x0+1)*256
    d=np.zeros((H,W),np.float32)
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            a=np.asarray(Image.open(f"{HERE}/tiles/{Z}_{x}_{y}.png").convert("RGB")).astype(np.float32)
            d[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return d
def lonlat2px(lon,lat):
    X=(lon+180)/360*2**Z*256 - x0*256
    r=math.radians(lat); Y=(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**Z*256 - y0*256
    return X,Y
