from PIL import Image
S='/tmp/claude-0/s/569447175945/scratchpad/w42s2/zoom/'
im=Image.open(S+'full3x.png'); W,H=im.size; print(W,H)
crops={'plan':(0.52,0.37,0.77,0.93),'tree':(0.75,0.26,0.98,0.50),'gods':(0.02,0.76,0.33,0.95),'rbot':(0.74,0.70,0.99,0.99),'ltext':(0.02,0.45,0.33,0.75),'rtext':(0.52,0.02,0.76,0.38)}
for k,(a,b,c,d) in crops.items():
    im.crop((int(a*W),int(b*H),int(c*W),int(d*H))).save(S+k+'.png')
