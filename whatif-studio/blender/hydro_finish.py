# Finish the Blender hydro reel: upscale frames, draw label tags (no word captions), rain in the storm, mux voice + soft music + river ambience.
import json, os, sys, math, random, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

P = sys.argv[1] if len(sys.argv) > 1 else 'projects/hydro-pilot'
FPS = 24; W, H = 1080, 1920
WJ = json.load(open(f'{P}/timeline/words.json')); WORDS = WJ['words'] if isinstance(WJ, dict) else WJ
LINES = json.load(open(f'{P}/timeline/lines.json')); LS = [l['start'] for l in LINES]
DUR = json.load(open(f'{P}/config.json'))['duration']
ANCH = {int(k): v for k, v in json.load(open(f'{P}/build/anchors.json')).items()}
def Wt(word, line, nth=0):
    hits = [w for w in WORDS if w['line'] == line and w['word'].lower().strip('.,!?…').startswith(word.lower())]
    return hits[nth]['start']

# (word, line, text, kind)  kind: n = neutral black tag, p = orange problem tag, ok = check-mark tag
LAB = [('river', 0, 'FLOWING RIVER', 'n'), ('bill', 0, 'BILLS GOING UP', 'p'),
       ('idea', 1, 'AN IDEA', 'n'), ('paid', 1, 'FREE ENERGY?', 'n'),
       ('wheel', 2, 'WATER WHEEL', 'n'), ('barely', 2, 'PROBLEM', 'p'),
       ('enough', 3, 'NOT ENOUGH ENERGY', 'p'), ('height', 3, 'HEIGHT', 'n'), ('high', 3, 'HIGH  →  LOW', 'n'),
       ('upstream', 4, 'UPSTREAM', 'n'), ('higher', 4, 'A FEW METERS UP', 'n'),
       ('intake', 5, 'INTAKE', 'n'),
       ('pipe', 6, 'PENSTOCK', 'n'), ('pressure', 6, 'PRESSURE', 'n'),
       ('turbine', 7, 'TURBINE', 'n'), ('generator', 7, 'GENERATOR', 'n'), ('lights', 7, 'ELECTRICITY', 'ok'),
       ('leaves', 8, 'DEBRIS', 'p'), ('jams', 8, 'CLOG', 'p'),
       ('screen', 9, 'SCREEN', 'ok'),
       ('heater', 10, 'MORE LOAD', 'n'), ('flicker', 10, 'NOT STABLE', 'p'),
       ('controller', 11, 'CONTROLLER', 'n'), ('steady', 11, 'STABLE POWER', 'ok'),
       ('summer', 12, 'SUMMER', 'p'), ('enough', 12, 'LESS FLOW', 'p'),
       ('grid', 13, 'GRID BACKUP', 'ok'),
       ('storm', 14, 'FLOOD', 'p'), ('gate', 14, 'SAFE SHUTDOWN', 'ok'),
       ('river', 15, 'BACK TO THE RIVER', 'n'), ('burned', 15, 'NO FUEL', 'ok')]
TAGS = []
for i, (w, l, txt, k) in enumerate(LAB):
    t0 = Wt(w, l) - 0.1
    nxt_line = LS[l + 1] if l + 1 < len(LS) else DUR
    TAGS.append(dict(t0=t0, t1=min(t0 + 2.6, nxt_line - 0.15), txt=txt, kind=k))
# stack: a tag that starts while another is still showing goes in the second row
for i, a in enumerate(TAGS):
    a['row'] = 1 if any(b['t0'] < a['t0'] < b['t1'] and b.get('row', 0) == 0 for b in TAGS[:i]) else 0

F = ImageFont.truetype('/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf', 50)
FS = ImageFont.truetype('/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf', 34)
CHECK = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 46)
_cache = {}
def tag_img(txt, kind, small=False):
    key = (txt, kind, small)
    if key in _cache: return _cache[key]
    f = FS if small else F; pad = (22, 12) if small else (30, 16)
    tw = f.getbbox(txt)[2]; th = f.getbbox('HG')[3]
    cw = 52 if kind == 'ok' else 0
    w, h = tw + 2 * pad[0] + cw, th + 2 * pad[1]
    im = Image.new('RGBA', (w + 16, h + 16), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((8, 12, w + 8, h + 12), 12, fill=(0, 0, 0, 120)); sh = sh.filter(ImageFilter.GaussianBlur(5))
    im.alpha_composite(sh); d = ImageDraw.Draw(im)
    bg = (238, 102, 20, 255) if kind == 'p' else (16, 16, 18, 238)
    d.rounded_rectangle((8, 8, w + 8, h + 8), 12, fill=bg, outline=(255, 255, 255, 255) if kind != 'p' else (255, 190, 140, 255), width=3)
    x = 8 + pad[0]
    if kind == 'ok': d.text((x - 4, 8 + pad[1] - 8), '✓', font=CHECK, fill=(255, 255, 255)); x += cw
    d.text((x, 8 + pad[1] - f.getbbox('HG')[1]), txt, font=f, fill=(255, 255, 255) if kind != 'p' else (20, 10, 5))
    _cache[key] = im; return im

def paste_tag(fr, im, cx, cy, t_in, t, t_out=None):
    u = min(1.0, max(0.0, (t - t_in) / 0.22)); s = 0.6 + 0.4 * (1 - (1 - u) ** 3) + 0.08 * math.sin(min(1, u) * math.pi)
    a = u
    if t_out is not None and t > t_out - 0.2: a *= max(0.0, (t_out - t) / 0.2)
    if a <= 0: return
    w, h = im.size; im2 = im.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
    if a < 1: al = im2.getchannel('A').point(lambda v: int(v * a)); im2.putalpha(al)
    fr.alpha_composite(im2, (int(cx - im2.size[0] / 2), int(cy - im2.size[1] / 2)))

# storm window (line 14) for rain streaks
STORM = (LS[14] - 0.3, LS[15] - 0.2)
rnd = random.Random(7); DROPS = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(40, 90), rnd.uniform(1400, 2200)) for _ in range(260)]
def rain(fr, t):
    k = min(1, (t - STORM[0]) / 0.6, (STORM[1] - t) / 0.6)
    if k <= 0: return
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for x, y, L, v in DROPS:
        yy = (y + v * t) % (H + 100) - 50; xx = (x - 0.18 * v * t) % W
        d.line((xx, yy, xx - 0.18 * L, yy + L), fill=(210, 220, 235, int(90 * k)), width=2)
    fr.alpha_composite(lay)

def main():
    nfr = int(DUR * FPS); out = f'{P}/build/hydro_video.mp4'
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    last = None
    for f in range(nfr):
        fn = f'{P}/build/bframes/f_{f:05d}.png'
        if os.path.exists(fn): last = fn
        src = Image.open(last).convert('RGB').resize((W, H), Image.LANCZOS)
        fr = src.convert('RGBA'); t = f / FPS
        if STORM[0] <= t <= STORM[1]: rain(fr, t)
        shown = [a for a in TAGS if a['t0'] <= t < a['t1']]
        for a in shown:
            paste_tag(fr, tag_img(a['txt'], a['kind']), W / 2, 300 + a['row'] * 110, a['t0'], t, a['t1'])
        if f in ANCH:                                          # final overview: labels pinned to the parts
            t_end = LS[16]
            for i, (name, (x, y, front)) in enumerate(ANCH[f].items()):
                ti = t_end + 0.4 + i * 0.35
                if front and t >= ti and 0.05 < x < 0.95 and 0.05 < y < 0.95:
                    paste_tag(fr, tag_img(name, 'n', True), x * W, y * H - 50, ti, t)
        ff.stdin.write(fr.convert('RGB').tobytes())
        if f % 240 == 0: print('composed', f, '/', nfr, flush=True)
    ff.stdin.close(); ff.wait()
    # audio: voice + soft music (~-20 dB under) + river ambience + rain in the storm
    a = f'{P}/build/hydro_audio.wav'
    s0, s1 = STORM
    flt = (f"[1:a]volume=0.16,afade=t=in:d=1.5,afade=t=out:st={DUR-2.5}:d=2.5[m];"
           f"[2:a]lowpass=f=900,highpass=f=120,volume=0.11,volume='0.11+0.9*between(t,{s0},{s1})':eval=frame,afade=t=out:st={DUR-2}:d=2[r];"
           f"[3:a]highpass=f=1800,lowpass=f=8000,volume='0.13*between(t,{s0},{s1})':eval=frame[rn];"
           f"[m][0:a]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[md];"
           f"[0:a][md][r][rn]amix=inputs=4:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9[out]")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/input/voiceover.wav', '-i', f'{P}/build/music_h.wav',
                    '-f', 'lavfi', '-t', str(DUR), '-i', 'anoisesrc=color=brown:amplitude=0.6:seed=4',
                    '-f', 'lavfi', '-t', str(DUR), '-i', 'anoisesrc=color=white:amplitude=0.5:seed=5',
                    '-filter_complex', flt, '-map', '[out]', '-ar', '48000', '-ac', '2', a], check=True)
    os.makedirs(f'{P}/out', exist_ok=True)
    final = f'{P}/out/How a Home Hydro Station Works.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-i', a, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', final], check=True)
    print('FINAL', final)

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[2] == '--test':
        for t in [float(x) for x in sys.argv[3].split(',')]:
            f = int(t * FPS); fn = sorted([x for x in os.listdir(f'{P}/build/bframes')])
            src = Image.open(f'{P}/build/bframes/{fn[min(len(fn)-1, f)]}').convert('RGB').resize((W, H)); fr = src.convert('RGBA')
            if STORM[0] <= t <= STORM[1]: rain(fr, t)
            for a in [a for a in TAGS if a['t0'] <= t < a['t1']]: paste_tag(fr, tag_img(a['txt'], a['kind']), W / 2, 300 + a['row'] * 110, a['t0'], t, a['t1'])
            if f in ANCH:
                for i, (name, (x, y, front)) in enumerate(ANCH[f].items()):
                    if front: paste_tag(fr, tag_img(name, 'n', True), x * W, y * H - 50, 0, 9)
            fr.convert('RGB').resize((540, 960)).save(f'{P}/build/test_{t:.1f}.png')
    else:
        main()
