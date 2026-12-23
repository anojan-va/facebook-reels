# Finish the Blender solar-cabin reel: (AI-upscaled) frames, label tags (no word captions), light snowfall in winter, mux voice + soft music + forest air.
import json, os, sys, math, random, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

P = sys.argv[1] if len(sys.argv) > 1 else 'projects/solar-cabin'
FPS = 24; W, H = 1080, 1920
WJ = json.load(open(f'{P}/timeline/words.json')); WORDS = WJ['words'] if isinstance(WJ, dict) else WJ
LINES = json.load(open(f'{P}/timeline/lines.json')); LS = [l['start'] for l in LINES]
DUR = json.load(open(f'{P}/config.json'))['duration']
ANCH = {int(round(a['t'] * FPS)): a['p'] for a in json.load(open(f'{P}/build/anchors.json'))}
FR = f'{P}/build/bframes_up' if os.path.isdir(f'{P}/build/bframes_up') and len(os.listdir(f'{P}/build/bframes_up')) > 100 else f'{P}/build/bframes'
def Wt(word, line, nth=0):
    hits = [w for w in WORDS if w['line'] == line and w['word'].lower().strip('.,!?…').startswith(word.lower())]
    return hits[nth]['start']

# (word, line, text, kind)  kind: n = neutral black tag, p = orange problem tag, ok = check-mark tag
LAB = [('cabin', 0, 'CABIN IN THE WOODS', 'n'), ('miles', 0, 'NO POWER LINE', 'p'),
       ('wires', 1, 'NO WIRES', 'n'), ('bills', 1, 'NO BILLS', 'ok'), ('lights', 1, 'NO LIGHTS', 'p'),
       ('sun', 2, 'SUNLIGHT', 'n'), ('free', 2, 'FREE ENERGY', 'ok'),
       ('panels', 3, 'SOLAR PANELS', 'n'), ('barely', 3, 'PROBLEM', 'p'), ('anything', 3, 'BARELY ANY POWER', 'p'),
       ('face', 4, 'FACE THE SUN', 'n'), ('angle', 4, 'RIGHT ANGLE', 'n'),
       ('tilts', 5, 'TILTED 35°', 'n'), ('south', 5, 'FACING SOUTH', 'n'), ('jumps', 5, 'MORE POWER', 'ok'),
       ('tree', 6, 'PROBLEM', 'p'), ('shadow', 6, 'SHADE', 'p'), ('drops', 6, 'OUTPUT DROPS', 'p'),
       ('trims', 7, 'TRIM BRANCHES', 'n'), ('sunlight', 7, 'FULL SUN', 'ok'),
       ('work', 8, 'LIGHTS ON', 'ok'), ('sets', 8, 'SUNSET', 'n'), ('dark', 8, 'NO POWER AT NIGHT', 'p'),
       ('batteries', 9, 'BATTERY BANK', 'n'), ('night', 9, 'POWER AT NIGHT', 'ok'),
       ('problem', 10, 'PROBLEM', 'p'), ('overcharge', 10, 'OVERCHARGING', 'p'), ('overheat', 10, 'OVERHEATING', 'p'),
       ('controller', 11, 'CHARGE CONTROLLER', 'n'), ('full', 11, 'PROTECTED', 'ok'),
       ('fridge', 12, 'FRIDGE + LAMPS', 'n'), ('house', 12, 'NEED HOUSE POWER', 'p'),
       ('inverter', 13, 'INVERTER', 'n'), ('electricity', 13, 'DC  →  AC', 'n'), ('socket', 13, 'WALL-SOCKET POWER', 'ok'),
       ('winter', 14, 'WINTER', 'p'), ('clouds', 14, 'CLOUDY WEEK', 'p'), ('low', 14, 'BATTERIES LOW', 'p'),
       ('generator', 15, 'BACKUP GENERATOR', 'ok'), ('darkest', 15, 'DARKEST DAYS ONLY', 'n'),
       ('off', 16, 'OFF-GRID', 'ok')]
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

# winter window (lines 14-15): gentle snowfall, soft flakes at three depths
STORM = (LS[14] + 0.1, LS[16] - 0.1)
rnd = random.Random(7); DROPS = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.choice([2, 3, 3, 4, 6]), rnd.uniform(60, 160), rnd.uniform(0, 6.28)) for _ in range(420)]
def rain(fr, t):
    k = min(1, (t - STORM[0]) / 0.8, (STORM[1] - t) / 0.5)
    if k <= 0: return
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for x, y, r, v, ph in DROPS:
        yy = (y + v * t * (r / 3)) % (H + 40) - 20; xx = (x + 25 * math.sin(t * 0.9 + ph) + 12 * t) % W
        d.ellipse((xx - r, yy - r, xx + r, yy + r), fill=(240, 244, 250, int((110 + 25 * r) * k)))
    lay = lay.filter(ImageFilter.GaussianBlur(1.2)); fr.alpha_composite(lay)

def main():
    nfr = int(DUR * FPS); out = f'{P}/build/solar_video.mp4'
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    last = None
    for f in range(nfr):
        fn = f'{FR}/f_{f:05d}.png'
        if os.path.exists(fn): last = fn
        src = Image.open(last).convert('RGB')
        if src.size != (W, H): src = src.resize((W, H), Image.LANCZOS)
        fr = src.convert('RGBA'); t = f / FPS
        if STORM[0] <= t <= STORM[1]: rain(fr, t)
        shown = [a for a in TAGS if a['t0'] <= t < a['t1']]
        for a in shown:
            paste_tag(fr, tag_img(a['txt'], a['kind']), W / 2, 300 + a['row'] * 110, a['t0'], t, a['t1'])
        if f in ANCH:                                          # final overview: labels pinned to the parts
            t_end = LS[16]
            for i, (name, (x, y, front)) in enumerate(ANCH[f].items()):
                ti = t_end + 0.4 + i * 0.35
                if front and t >= ti and 0.08 < x < 0.92 and 0.25 < y < 0.95:
                    paste_tag(fr, tag_img(name, 'n', True), x * W, y * H - 50, ti, t)
        ff.stdin.write(fr.convert('RGB').tobytes())
        if f % 240 == 0: print('composed', f, '/', nfr, flush=True)
    ff.stdin.close(); ff.wait()
    # audio: voice + soft music (~-20 dB under) + river ambience + rain in the storm
    a = f'{P}/build/solar_audio.wav'
    s0, s1 = STORM
    flt = (f"[1:a]volume=0.16,afade=t=in:d=1.5,afade=t=out:st={DUR-2.5}:d=2.5[m];"
           f"[2:a]lowpass=f=500,highpass=f=80,volume=0.05,volume='1+1.2*between(t,{s0},{s1})':eval=frame,afade=t=in:d=1,afade=t=out:st={DUR-2}:d=2[r];"
           f"[m][0:a]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[md];"
           f"[0:a][md][r]amix=inputs=3:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9[out]")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/input/voiceover.wav', '-i', f'{P}/build/music_s.wav',
                    '-f', 'lavfi', '-t', str(DUR), '-i', 'anoisesrc=color=brown:amplitude=0.6:seed=4',
                    '-filter_complex', flt, '-map', '[out]', '-ar', '48000', '-ac', '2', a], check=True)
    os.makedirs(f'{P}/out', exist_ok=True)
    final = f'{P}/out/How an Off-Grid Solar Cabin Works.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-i', a, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', final], check=True)
    print('FINAL', final)

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[2] == '--test':
        for t in [float(x) for x in sys.argv[3].split(',')]:
            f = int(t * FPS); fn = sorted([x for x in os.listdir(FR)])
            src = Image.open(f'{FR}/{fn[min(len(fn)-1, f)]}').convert('RGB').resize((W, H)); fr = src.convert('RGBA')
            if STORM[0] <= t <= STORM[1]: rain(fr, t)
            for a in [a for a in TAGS if a['t0'] <= t < a['t1']]: paste_tag(fr, tag_img(a['txt'], a['kind']), W / 2, 300 + a['row'] * 110, a['t0'], t, a['t1'])
            if f in ANCH:
                for i, (name, (x, y, front)) in enumerate(ANCH[f].items()):
                    if front: paste_tag(fr, tag_img(name, 'n', True), x * W, y * H - 50, 0, 9)
            fr.convert('RGB').resize((540, 960)).save(f'{P}/build/test_{t:.1f}.png')
    else:
        main()
