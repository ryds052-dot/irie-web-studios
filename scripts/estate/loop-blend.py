# Loop body = source frames 24..167 (t = 30.3-36.3 s at 23.976 fps, mirrored, source cut starts at 29.3 s).
# Last 24 frames cross-fade into frames 0..23 (t = 29.3-30.3 s), so the wrap lands on frame 24 seamlessly.
import numpy as np, os, subprocess
from PIL import Image
os.makedirs('./loop2', exist_ok=True)
N=144; X=24
for k in range(N):
    a=np.asarray(Image.open(f'./esr2/f{24+k:04d}.png'),np.float32)
    if k>=N-X:
        w=(k-(N-X)+1)/(X+1)
        b=np.asarray(Image.open(f'./esr2/f{k-(N-X):04d}.png'),np.float32)
        a=(1-w)*a+w*b
    im=Image.fromarray(np.clip(a+.5,0,255).astype(np.uint8))
    # no reframe: keep the wide view
    W,H=im.size; cw,ch=W,H; x=int((W-cw)*0.55); y=int((H-ch)*0.5)
    im.crop((x,y,x+cw,y+ch)).resize((1920,1080),Image.LANCZOS).save(f'./loop2/l{k:04d}.png')
