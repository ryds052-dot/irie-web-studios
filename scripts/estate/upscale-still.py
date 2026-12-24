import sys, torch, numpy as np
from PIL import Image
import importlib.util
spec=importlib.util.spec_from_file_location('e',__import__('os').path.join(__import__('os').path.dirname(__file__),'esr_net.py')); e=importlib.util.module_from_spec(spec); spec.loader.exec_module(e)
net=e.build(float(sys.argv[3])); torch.set_num_threads(4)
im=np.asarray(Image.open(sys.argv[1]).convert('RGB'),np.float32)/255
H,W,_=im.shape; T=400; P=16; out=np.zeros((H*4,W*4,3),np.float32)
for y in range(0,H,T):
  for x in range(0,W,T):
    y0,x0=max(0,y-P),max(0,x-P); y1,x1=min(H,y+T+P),min(W,x+T+P)
    t=torch.from_numpy(im[y0:y1,x0:x1]).permute(2,0,1)[None]
    with torch.inference_mode(): r=net(t).clamp(0,1)[0].permute(1,2,0).numpy()
    yy,xx=min(H,y+T),min(W,x+T)
    out[y*4:yy*4,x*4:xx*4]=r[(y-y0)*4:(y-y0+yy-y)*4,(x-x0)*4:(x-x0+xx-x)*4]
Image.fromarray((out*255+.5).astype(np.uint8)).resize((W*2,H*2),Image.LANCZOS).save(sys.argv[2])
