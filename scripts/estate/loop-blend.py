import numpy as np, os
from PIL import Image
os.makedirs('/tmp/up/loop', exist_ok=True)
for k in range(180):
    a=np.asarray(Image.open(f'/tmp/up/esr/f{282+k:04d}.png'),np.float32)
    if k<20:
        b=np.asarray(Image.open(f'/tmp/up/esr/f{462+k:04d}.png'),np.float32); t=k/20
        a=(1-t)*b+t*a
    Image.fromarray(np.clip(a+.5,0,255).astype(np.uint8)).crop((0,4,1920,1084)).save(f'/tmp/up/loop/l{k:04d}.png')
