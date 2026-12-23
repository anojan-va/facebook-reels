# Real-ESRGAN (ncnn, CPU) upscaler with tiling.  usage: esrgan_up.py MODEL SCALE IN_DIR OUT_DIR [--threads N] [--final WxH] [--only f1,f2]
import sys, os, numpy as np, ncnn
from PIL import Image
model, scale, src, dst = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
a = sys.argv[5:]; th = int(a[a.index('--threads') + 1]) if '--threads' in a else 4
final = tuple(int(v) for v in a[a.index('--final') + 1].split('x')) if '--final' in a else None
only = a[a.index('--only') + 1].split(',') if '--only' in a else None
net = ncnn.Net(); net.opt.use_vulkan_compute = False; net.opt.num_threads = th
net.load_param(model + '.param'); net.load_model(model + '.bin')
os.makedirs(dst, exist_ok=True)
T, PAD = 192, 12
def run(arr):
    ex = net.create_extractor()
    m = ncnn.Mat(np.ascontiguousarray(arr.transpose(2, 0, 1)).astype(np.float32) / 255.0)
    ex.input('data', m); r, out = ex.extract('output'); return np.clip(np.array(out).transpose(1, 2, 0), 0, 1)
fs = sorted(os.listdir(src)) if not only else only
for f in fs:
    o = os.path.join(dst, f)
    if os.path.exists(o): continue
    im = np.array(Image.open(os.path.join(src, f)).convert('RGB')); H, W, _ = im.shape
    out = np.zeros((H * scale, W * scale, 3), np.float32)
    for y in range(0, H, T):
        for x in range(0, W, T):
            y0, x0 = max(0, y - PAD), max(0, x - PAD); y1, x1 = min(H, y + T + PAD), min(W, x + T + PAD)
            r = run(im[y0:y1, x0:x1])
            oy, ox = (y - y0) * scale, (x - x0) * scale; hh, ww = (min(H, y + T) - y) * scale, (min(W, x + T) - x) * scale
            out[y * scale:y * scale + hh, x * scale:x * scale + ww] = r[oy:oy + hh, ox:ox + ww]
    img = Image.fromarray((out * 255 + 0.5).astype(np.uint8))
    if final and img.size != final: img = img.resize(final, Image.LANCZOS)
    img.save(o + '.tmp.png'); os.replace(o + '.tmp.png', o); print('up', f, flush=True)
