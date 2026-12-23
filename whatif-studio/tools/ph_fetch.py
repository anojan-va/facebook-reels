# Download CC0 Poly Haven assets for the Three.js renderer.
# usage: ph_fetch.py OUTDIR hdri:<id>:<res> tex:<id>:<res> mod:<id>:<res> ...
import sys, os, json, urllib.request
UA = {'User-Agent': 'scene-builder/1.0'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120).read()
out = sys.argv[1]
for spec in sys.argv[2:]:
    kind, aid, res = spec.split(':')
    files = json.loads(get(f'https://api.polyhaven.com/files/{aid}'))
    d = os.path.join(out, kind, aid); os.makedirs(d, exist_ok=True)
    if kind == 'hdri':
        f = files['hdri'][res]['hdr']; open(os.path.join(d, f'{aid}_{res}.hdr'), 'wb').write(get(f['url']))
    elif kind == 'tex':
        for mp, key in (('Diffuse', 'diff'), ('nor_gl', 'nor_gl'), ('Rough', 'rough'), ('AO', 'ao'), ('arm', 'arm')):
            k = next((x for x in files if x.lower() == mp.lower()), None)
            if not k or res not in files[k]: continue
            fm = files[k][res].get('jpg') or files[k][res].get('png')
            open(os.path.join(d, f'{key}.jpg'), 'wb').write(get(fm['url']))
    elif kind == 'mod':
        g = files['gltf'][res]['gltf']; open(os.path.join(d, f'{aid}.gltf'), 'wb').write(get(g['url']))
        for rel, inc in g['include'].items():
            p = os.path.join(d, rel); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(get(inc['url']))
    print('ok', spec, flush=True)
