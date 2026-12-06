import sys, glob, os, torch, numpy as np
from PIL import Image
import torch.nn as nn, torch.nn.functional as F
class SRVGG(nn.Module):
    def __init__(s, nf=64, nc=32, up=4):
        super().__init__(); s.up=up
        b=[nn.Conv2d(3,nf,3,1,1), nn.PReLU(nf)]
        for _ in range(nc): b += [nn.Conv2d(nf,nf,3,1,1), nn.PReLU(nf)]
        b += [nn.Conv2d(nf,3*up*up,3,1,1)]
        s.body=nn.ModuleList(b); s.ps=nn.PixelShuffle(up)
    def forward(s,x):
        o=x
        for m in s.body: o=m(o)
        return s.ps(o)+F.interpolate(x,scale_factor=s.up,mode='nearest')
def load(p): d=torch.load(p,map_location='cpu',weights_only=True); return d.get('params',d)
dn=float(sys.argv[3]) # denoise strength 0..1
a=load('/tmp/up/realesr-general-x4v3.pth'); b=load('/tmp/up/realesr-general-wdn-x4v3.pth')
sd={k:(1-dn)*a[k]+dn*b[k] for k in a}
net=SRVGG(); net.load_state_dict(sd); net.eval()
torch.set_num_threads(4)
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
files=sorted(glob.glob(src+'/*.png'))
if len(sys.argv)>4: files=[f for f in files if os.path.basename(f) in sys.argv[4:]]
for f in files:
    o=os.path.join(out,os.path.basename(f))
    if os.path.exists(o): continue
    x=torch.from_numpy(np.asarray(Image.open(f).convert('RGB'),np.float32)/255).permute(2,0,1)[None]
    with torch.inference_mode(): y=net(x).clamp(0,1)
    im=Image.fromarray((y[0].permute(1,2,0).numpy()*255+.5).astype(np.uint8))
    im.resize((1920,1088),Image.LANCZOS).save(o)
    print(f, flush=True)
