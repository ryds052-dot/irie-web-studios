# Loop body = source frames 24..167 (t = 24.0-30.0 s at 23.976 fps, source cut starts at 23 s).
# Last 24 frames cross-fade into frames 0..23 (t = 23-24 s), so the wrap lands on frame 24 seamlessly.
import numpy as np, os, subprocess
from PIL import Image
os.makedirs('./loop', exist_ok=True)
N=144; X=24
for k in range(N):
    a=np.asarray(Image.open(f'./esr/f{24+k:04d}.png'),np.float32)
    if k>=N-X:
        w=(k-(N-X)+1)/(X+1)
        b=np.asarray(Image.open(f'./esr/f{k-(N-X):04d}.png'),np.float32)
        a=(1-w)*a+w*b
    im=Image.fromarray(np.clip(a+.5,0,255).astype(np.uint8))
    # gentle reframe: 8% in, toward the stream
    W,H=im.size; cw,ch=int(W/1.08),int(H/1.08); x=int((W-cw)*0.55); y=int((H-ch)*0.5)
    im.crop((x,y,x+cw,y+ch)).resize((1920,1080),Image.LANCZOS).save(f'./loop/l{k:04d}.png')
