# Home hydro station reel: Blender (Cycles) world + per-frame timeline.
# Run:  bvenv/bin/python blender/hydro_scene.py -- --project projects/hydro-pilot --start 0 --end 99999 [--still t1,t2,...]
import bpy, bmesh, math, json, os, sys, random
from mathutils import Vector, Euler
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
PROJ = arg('--project', 'projects/hydro-pilot')
FPS = int(arg('--fps', 24)); RES = (int(arg('--w', 576)), int(arg('--h', 1024))); SAMPLES = int(arg('--samples', 12))
ASSETS = arg('--assets', '/home/user/whatif-studio/blender/assets')
OUT = os.path.join(PROJ, 'build', 'bframes'); os.makedirs(OUT, exist_ok=True)

# ---------- timeline from the voiceover ----------
WJ = json.load(open(os.path.join(PROJ, 'timeline', 'words.json'))); WORDS = WJ['words'] if isinstance(WJ, dict) else WJ
LINES = json.load(open(os.path.join(PROJ, 'timeline', 'lines.json')))
DUR = json.load(open(os.path.join(PROJ, 'config.json')))['duration']
LS = [l['start'] for l in LINES]
def W(word, line, nth=0):
    hits = [w for w in WORDS if w['line'] == line and w['word'].lower().strip('.,!?…').startswith(word.lower())]
    return hits[nth]['start']

def g(x, y=0.0):                       # ground height: flat by the house, rising upstream (+x)
    h = 0.0
    if x > 8: h = 0.16 * (x - 8) if x < 52 else 0.16 * 44
    return h
RY = -8.0; RW = 4.2                    # river centre line (y) and half width

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
C = bpy.data.collections

# ---------- materials ----------
def principled(name, col, rough=0.6, metal=0.0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 0.0
    return m
def textured(name, c1, c2, scale=8.0, rough=0.8, bump=0.25, kind='noise', detail=4.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    if kind == 'noise':
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; out = n.outputs['Fac']
    elif kind == 'wave':
        n = nt.nodes.new('ShaderNodeTexWave'); n.inputs['Scale'].default_value = scale; n.bands_direction = 'Z'; n.inputs['Distortion'].default_value = 0.0; out = n.outputs['Fac']
    elif kind == 'voronoi':
        n = nt.nodes.new('ShaderNodeTexVoronoi'); n.inputs['Scale'].default_value = scale; out = n.outputs['Distance']
    elif kind == 'brick':
        n = nt.nodes.new('ShaderNodeTexBrick'); n.inputs['Scale'].default_value = scale; n.inputs['Color1'].default_value = (1, 1, 1, 1); n.inputs['Color2'].default_value = (0.7, 0.7, 0.7, 1); n.inputs['Mortar'].default_value = (0.2, 0.2, 0.2, 1); out = n.outputs['Fac']
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*c1, 1); r.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(out, r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    if bump:
        bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = bump; nt.links.new(out, bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    return m

M = {}
M['grass'] = textured('grass', (0.055, 0.14, 0.025), (0.12, 0.24, 0.045), 3.0, 0.95, 0.15)
M['gravel'] = textured('gravel', (0.2, 0.18, 0.15), (0.42, 0.39, 0.34), 60, 0.9, 0.6, 'voronoi')
M['bed'] = textured('bed', (0.18, 0.16, 0.12), (0.35, 0.32, 0.26), 25, 0.9, 0.4, 'voronoi')
M['siding'] = textured('siding', (0.50, 0.48, 0.43), (0.64, 0.62, 0.56), 9, 0.7, 0.12, 'wave')
M['roof'] = textured('roof', (0.16, 0.15, 0.15), (0.32, 0.30, 0.29), 14, 0.85, 0.3, 'brick')
M['trim'] = principled('trim', (0.7, 0.7, 0.68), 0.5)
M['door'] = principled('door', (0.42, 0.04, 0.02), 0.4)
M['window'] = principled('window', (0.08, 0.10, 0.12), 0.15, emit=(1.0, 0.55, 0.18))
M['concrete'] = textured('concrete', (0.34, 0.33, 0.31), (0.48, 0.47, 0.45), 30, 0.85, 0.3)
M['wood'] = textured('wood', (0.25, 0.14, 0.07), (0.42, 0.26, 0.13), 6, 0.8, 0.3, 'wave')
M['bark'] = textured('bark', (0.20, 0.12, 0.06), (0.32, 0.20, 0.10), 20, 0.9, 0.5)
M['leaf'] = textured('leaf', (0.03, 0.12, 0.02), (0.09, 0.24, 0.04), 6, 0.8, 0.3)
M['rock'] = textured('rock', (0.18, 0.18, 0.19), (0.36, 0.35, 0.34), 6, 0.85, 0.5)
M['pipe'] = principled('pipe', (0.24, 0.38, 0.27), 0.45, 0.2)
M['steel'] = principled('steel', (0.62, 0.64, 0.66), 0.3, 0.9)
M['dark'] = principled('dark', (0.05, 0.05, 0.05), 0.5)
M['orange'] = principled('orange', (0.95, 0.35, 0.03), 0.4, emit=(1.0, 0.35, 0.03))
M['blue'] = principled('blue', (0.05, 0.25, 0.75), 0.4)
M['red'] = principled('red', (0.8, 0.05, 0.03), 0.5)
M['yellow'] = principled('yellow', (0.95, 0.7, 0.05), 0.5)
M['green'] = principled('green', (0.1, 0.7, 0.2), 0.5)
M['screenglow'] = principled('screenglow', (0.05, 0.4, 0.1), 0.3, emit=(0.2, 1.0, 0.3))
M['white'] = principled('white', (0.9, 0.9, 0.9), 0.4)
M['foam'] = principled('foam', (0.95, 0.97, 1.0), 0.5)

# water: animated noise normals + foam streaks; mapping offset moves with time
def water_mat():
    m = bpy.data.materials.new('water'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.04; b.inputs['IOR'].default_value = 1.33
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.name = 'flow'
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); mp.inputs['Scale'].default_value = (0.35, 1.0, 1.0)
    n1 = nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.6; n1.inputs['Detail'].default_value = 6; n1.inputs['Roughness'].default_value = 0.6
    nt.links.new(mp.outputs['Vector'], n1.inputs['Vector'])
    n1.noise_dimensions = '4D'; n1.name = 'n1'
    bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 0.55; bm.inputs['Distance'].default_value = 0.3
    nt.links.new(n1.outputs['Fac'], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    # colour: deep teal with lighter crests, foam where noise is high
    r = nt.nodes.new('ShaderNodeValToRGB'); r.name = 'foamramp'
    r.color_ramp.elements[0].position = 0.0; r.color_ramp.elements[0].color = (0.02, 0.14, 0.18, 1)
    r.color_ramp.elements[1].position = 0.62; r.color_ramp.elements[1].color = (0.08, 0.32, 0.36, 1)
    e = r.color_ramp.elements.new(0.72); e.color = (0.85, 0.92, 0.95, 1)
    nt.links.new(n1.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs['From Min'].default_value = 0.6; rr.inputs['From Max'].default_value = 0.75
    rr.inputs['To Min'].default_value = 0.04; rr.inputs['To Max'].default_value = 0.5
    nt.links.new(n1.outputs['Fac'], rr.inputs['Value']); nt.links.new(rr.outputs['Result'], b.inputs['Roughness'])
    return m
M['water'] = water_mat()

def link(o, coll=None):
    (coll or sc.collection).objects.link(o); return o
def mesh_obj(name, verts, faces, mat):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); link(o); o.data.materials.append(mat); return o
def prim(kind, mat, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), name=None, **kw):
    getattr(bpy.ops.mesh, 'primitive_%s_add' % kind)(location=loc, rotation=rot, **kw)
    o = bpy.context.object; o.scale = scale
    if name: o.name = name
    o.data.materials.append(mat); return o
def smooth(o, bevel=None, sub=None):
    if bevel:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 2
    if sub:
        md = o.modifiers.new('sub', 'SUBSURF'); md.levels = sub; md.render_levels = sub
    for p in o.data.polygons: p.use_smooth = True
    return o
def group(name, objs, origin=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); link(e); e.location = origin
    bpy.context.view_layer.update()
    for o in objs:
        mw = o.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted(); o.matrix_world = mw
    return e

# ---------- terrain ----------
def terrain():
    X0, X1, Y0, Y1, st = -45, 70, -40, 45, 1.0
    nx, ny = int((X1 - X0) / st) + 1, int((Y1 - Y0) / st) + 1
    rnd = random.Random(3); verts, faces = [], []
    for j in range(ny):
        for i in range(nx):
            x, y = X0 + i * st, Y0 + j * st
            d = abs(y - RY)
            z = g(x)
            if d < RW + 2.2:                              # river channel + gravel bank
                k = max(0.0, 1 - max(0.0, d - RW) / 2.2)
                z -= 0.9 * (1 - (min(d, RW) / RW) ** 2) * 1.0 + 0.35 * k
            z += 0.06 * math.sin(x * 0.7 + y * 0.3) + (rnd.random() - 0.5) * 0.04
            if y > 25: z += (y - 25) * 0.25                 # back hill
            verts.append((x, y, z))
    for j in range(ny - 1):
        for i in range(nx - 1):
            a = j * nx + i; faces.append((a, a + 1, a + nx + 1, a + nx))
    o = mesh_obj('ground', verts, faces, M['grass']); o.data.materials.append(M['gravel']); o.data.materials.append(M['bed'])
    for p in o.data.polygons:
        c = p.center; d = abs(c.y - RY)
        p.material_index = 2 if d < RW - 0.3 else (1 if d < RW + 2.0 else 0)
        p.use_smooth = True
    return o

def water():
    X0, X1, st = -45, 70, 1.0; verts, faces = [], []
    ys = [RY - RW - 0.6 + k * (2 * RW + 1.2) / 8 for k in range(9)]
    xs = [X0 + i * st for i in range(int((X1 - X0) / st) + 1)]
    for x in xs:
        for y in ys: verts.append((x, y, g(x) - 0.42))
    n = len(ys)
    for i in range(len(xs) - 1):
        for j in range(n - 1):
            a = i * n + j; faces.append((a, a + n, a + n + 1, a + 1))
    o = mesh_obj('water', verts, faces, M['water'])
    for p in o.data.polygons: p.use_smooth = True
    return o

def tree(x, y, s=1.0, seed=0):
    r = random.Random(seed); z = g(x)
    t = prim('cylinder', M['bark'], (x, y, z + 1.6 * s), (0.22 * s, 0.22 * s, 1.6 * s), vertices=10)
    parts = [t]
    for k in range(4):
        b = prim('ico_sphere', M['leaf'], (x + r.uniform(-0.8, 0.8) * s, y + r.uniform(-0.8, 0.8) * s, z + (3.4 + r.uniform(0, 1.4)) * s),
                 (r.uniform(1.2, 1.7) * s,) * 3, subdivisions=3)
        d = b.modifiers.new('d', 'DISPLACE'); tx = bpy.data.textures.new('tx%d_%d' % (seed, k), 'CLOUDS'); tx.noise_scale = 0.6; d.texture = tx; d.strength = 0.5
        smooth(b); parts.append(b)
    return parts

def rock(x, y, s, seed):
    r = random.Random(seed)
    o = prim('ico_sphere', M['rock'], (x, y, g(x) - 0.55 + s * 0.3), (s * r.uniform(0.9, 1.4), s * r.uniform(0.8, 1.2), s * r.uniform(0.5, 0.8)), subdivisions=2)
    d = o.modifiers.new('d', 'DISPLACE'); tx = bpy.data.textures.new('rk%d' % seed, 'CLOUDS'); tx.noise_scale = 0.4; d.texture = tx; d.strength = 0.25 * s
    o.rotation_euler[2] = r.uniform(0, 6.28); return o

# ---------- house ----------
def house(x=0.0, y=7.0):
    P = []
    P.append(prim('cube', M['siding'], (x, y, 1.6), (4.2, 3.0, 1.6)))
    P.append(prim('cube', M['concrete'], (x, y, 0.12), (4.35, 3.15, 0.14)))
    roof = mesh_obj('roof', [(x-4.7,y-3.5,3.1),(x+4.7,y-3.5,3.1),(x+4.7,y+3.5,3.1),(x-4.7,y+3.5,3.1),(x-4.7,y,5.1),(x+4.7,y,5.1)],
                    [(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)], M['roof'])
    sol = roof.modifiers.new('s','SOLIDIFY'); sol.thickness = 0.15
    P.append(roof)
    P.append(mesh_obj('gable', [(x-4.2,y-3.0,3.2),(x-4.2,y+3.0,3.2),(x-4.2,y,4.85),(x+4.2,y-3.0,3.2),(x+4.2,y+3.0,3.2),(x+4.2,y,4.85)], [(0,1,2),(3,5,4)], M['siding']))
    P.append(prim('cube', M['concrete'], (x + 2.5, y + 1.0, 5.0), (0.35, 0.35, 0.9)))      # chimney
    P.append(prim('cube', M['door'], (x - 1.2, y - 3.02, 1.15), (0.55, 0.04, 1.05)))
    P.append(prim('cube', M['trim'], (x - 1.2, y - 3.0, 1.15), (0.65, 0.03, 1.13)))
    wins = []
    for wx in (0.9, 2.9, -3.2):
        P.append(prim('cube', M['trim'], (x + wx, y - 3.0, 1.75), (0.72, 0.03, 0.62)))
        wn = prim('cube', M['window'], (x + wx, y - 3.03, 1.75), (0.6, 0.03, 0.5)); P.append(wn); wins.append(wn)
        P.append(prim('cube', M['trim'], (x + wx, y - 3.06, 1.75), (0.03, 0.02, 0.5)))
        P.append(prim('cube', M['trim'], (x + wx, y - 3.06, 1.75), (0.6, 0.02, 0.03)))
    for wy in (-1.2, 1.2):
        P.append(prim('cube', M['trim'], (x - 4.2, y + wy, 1.75), (0.03, 0.62, 0.55)))
        wn = prim('cube', M['window'], (x - 4.23, y + wy, 1.75), (0.03, 0.52, 0.45)); P.append(wn); wins.append(wn)
    for k in range(3):
        P.append(prim('cube', M['concrete'], (x - 1.2, y - 3.25 - k * 0.32, 0.12 + 0.12 * (2 - k)), (0.9, 0.18 + k * 0.0, 0.12 * (3 - k))))
    lamp = prim('cube', M['window'], (x - 0.35, y - 3.06, 2.05), (0.08, 0.05, 0.14)); P.append(lamp); wins.append(lamp)
    return P, wins

# ---------- hydro parts ----------
IX = 42.0                                # intake x
def intake():
    z = g(IX); P = []
    P.append(prim('cube', M['concrete'], (IX, RY + RW - 0.2, z - 0.35), (1.4, 1.6, 0.55)))           # mouth block on the bank
    P.append(prim('cube', M['concrete'], (IX - 0.95, RY + RW + 0.9, z - 0.1), (0.15, 1.3, 0.6)))
    P.append(prim('cube', M['concrete'], (IX + 0.95, RY + RW + 0.9, z - 0.1), (0.15, 1.3, 0.6)))
    P.append(prim('cube', M['concrete'], (IX, RY + RW + 2.15, z - 0.1), (1.1, 0.15, 0.6)))
    P.append(prim('cube', M['concrete'], (IX + 1.2, RY + 0.5, z - 0.6), (0.25, RW - 0.4, 0.35)))      # weir wall into the river
    wat = prim('cube', M['water'], (IX, RY + RW + 0.9, z + 0.25), (0.8, 1.2, 0.02)); P.append(wat)
    return group('intake', P, (IX, RY + RW, z - 0.6))
def screen():
    z = g(IX); P = [prim('cube', M['steel'], (IX, RY + RW - 0.4, z + 0.55), (1.0, 0.04, 0.05))]
    for k in range(13):
        P.append(prim('cylinder', M['steel'], (IX - 0.9 + k * 0.15, RY + RW - 0.4, z + 0.1), (0.02, 0.02, 0.45), vertices=6))
    P.append(prim('cube', M['steel'], (IX, RY + RW - 0.4, z - 0.35), (1.0, 0.04, 0.04)))
    return group('screen', P, (IX, RY + RW - 0.4, z))
def gate():
    z = g(IX); P = []
    P.append(prim('cube', M['dark'], (IX - 1.05, RY + RW + 2.6, z + 0.9), (0.08, 0.08, 1.2)))
    P.append(prim('cube', M['dark'], (IX + 1.05, RY + RW + 2.6, z + 0.9), (0.08, 0.08, 1.2)))
    P.append(prim('cube', M['dark'], (IX, RY + RW + 2.6, z + 2.1), (1.15, 0.1, 0.08)))
    plate = prim('cube', M['steel'], (IX, RY + RW + 2.6, z + 1.2), (0.95, 0.05, 0.55), name='gateplate');
    P.append(prim('torus', M['red'], (IX, RY + RW + 2.6, z + 2.45), (1, 1, 1), rot=(math.pi / 2, 0, 0), major_radius=0.3, minor_radius=0.04))
    g_ = group('gate', P, (IX, RY + RW + 2.6, z)); return g_, plate

PIPE_PTS = []
def penstock():
    pts = []
    x = IX; y0 = RY + RW + 2.9
    pts.append((IX, y0, g(IX) + 0.2))
    pts.append((IX - 1.2, y0 + 0.6, g(IX - 1.2) + 0.55))
    xx = IX - 2.5
    while xx > 8.5:
        pts.append((xx, y0 + 0.7, g(xx) + 0.55)); xx -= 2.5
    pts.append((7.4, y0 + 0.7, 0.6)); pts.append((SX + 1.6, SY - 0.3, 0.53)); pts.append((SX + 1.0, SY - 0.3, 0.53))
    PIPE_PTS[:] = pts
    cu = bpy.data.curves.new('pipe', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.22; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new('penstock', cu); link(o); o.data.materials.append(M['pipe'])
    sup = []
    for q in pts[2:-2:1]:
        sup.append(prim('cube', M['concrete'], (q[0], q[1], q[2] - 0.38), (0.32, 0.38, 0.22)))
        sup.append(prim('cube', M['pipe'], (q[0] + 0.0, q[1], q[2]), (0.06, 0.25, 0.25)))     # flange ring look
    return o, sup

SX, SY = 5.0, -1.4                       # turbine shed
def shed():
    P = []; z = 0.0
    P.append(prim('cube', M['concrete'], (SX, SY, 0.1), (1.7, 1.5, 0.12)))
    back = prim('cube', M['wood'], (SX, SY + 1.4, 1.2), (1.6, 0.06, 1.1)); P.append(back)
    left = prim('cube', M['wood'], (SX + 1.55, SY, 1.2), (0.06, 1.45, 1.1)); P.append(left)
    right = prim('cube', M['wood'], (SX - 1.55, SY, 1.2), (0.06, 1.45, 1.1)); P.append(right)
    roof = prim('cube', M['dark'], (SX, SY, 2.36), (1.75, 1.6, 0.06)); P.append(roof)
    front = prim('cube', M['wood'], (SX, SY - 1.42, 1.2), (1.6, 0.06, 1.1), name='shedfront')
    return group('shed', P, (SX, SY, 0)), front
def turbine():
    P = []; cx, cy, cz = SX - 0.2, SY - 0.3, 1.15
    hub = prim('cylinder', M['steel'], (0, 0, 0), (0.5, 0.5, 0.1), rot=(math.pi / 2, 0, 0), vertices=40); P.append(hub)
    for k in range(18):
        a = k * 2 * math.pi / 18
        c = prim('uv_sphere', M['steel'], (0.6 * math.cos(a), 0, 0.6 * math.sin(a)), (0.12, 0.1, 0.17), segments=12, ring_count=8)
        c.rotation_euler = (0, -a, 0); smooth(c); P.append(c)
    cap = prim('cylinder', M['blue'], (0, -0.12, 0), (0.18, 0.18, 0.05), rot=(math.pi / 2, 0, 0), vertices=24); P.append(cap)
    wheel = group('turbine', P, (0, 0, 0)); wheel.location = (cx, cy, cz)
    gen = smooth(prim('cylinder', M['blue'], (cx, cy + 0.95, cz), (0.42, 0.42, 0.4), rot=(math.pi / 2, 0, 0), vertices=32))
    shaft = prim('cylinder', M['steel'], (cx, cy + 0.4, cz), (0.06, 0.06, 0.35), rot=(math.pi / 2, 0, 0))
    base = prim('cube', M['dark'], (cx, cy + 0.6, 0.5), (0.55, 0.75, 0.38))
    noz = prim('cone', M['steel'], (cx + 0.95, cy, cz - 0.62), (1, 1, 1), radius1=0.15, radius2=0.06, depth=0.45, rot=(0, -math.pi / 2, 0))
    jet = prim('cylinder', M['foam'], (cx + 0.55, cy, cz - 0.62), (0.05, 0.05, 0.25), rot=(0, math.pi / 2, 0), name='jet')
    spray = prim('ico_sphere', M['foam'], (cx + 0.25, cy, cz - 0.6), (0.16, 0.16, 0.12), subdivisions=2, name='spray')
    tail = prim('cube', M['concrete'], (cx, SY - 2.6, -0.15), (0.4, 1.3, 0.12))
    tw = prim('cube', M['water'], (cx, SY - 2.6, -0.02), (0.3, 1.3, 0.02))
    return wheel, gen, [shaft, base, noz, tail, tw], jet, spray

def controller():
    x, y = SX - 1.65, SY + 0.3
    box = prim('cube', M['white'], (x, y, 1.3), (0.05, 0.35, 0.45))
    scr = prim('cube', M['screenglow'], (x - 0.06, y + 0.08, 1.38), (0.01, 0.14, 0.16))
    btn = prim('cylinder', M['red'], (x - 0.06, y - 0.2, 1.05), (0.05, 0.05, 0.02), rot=(0, math.pi / 2, 0))
    return [box, scr, btn], scr
def gauge():                               # close-up dial: face + coloured arc + needle (placed on the shed back wall inside)
    x, y, z = SX - 1.2, SY + 1.3, 1.75
    face = prim('cylinder', M['white'], (x, y, z), (0.28, 0.28, 0.02), rot=(math.pi / 2, 0, 0), vertices=48)
    arcs = []
    for k, (col, a0, a1) in enumerate([(M['red'], 150, 115), (M['yellow'], 115, 100), (M['green'], 100, 80), (M['yellow'], 80, 65), (M['red'], 65, 30)]):
        for s in range(6):
            a = math.radians(a0 + (a1 - a0) * (s + 0.5) / 6)
            arcs.append(prim('cube', col, (x + 0.2 * math.cos(a), y - 0.025, z + 0.2 * math.sin(a) - 0.06), (0.025, 0.005, 0.04), rot=(0, -a + math.pi / 2, 0)))
    needle = prim('cube', M['red'], (0, 0, 0.09), (0.012, 0.006, 0.12))
    piv = group('needle', [needle], (0, 0, 0)); piv.location = (x, y - 0.035, z - 0.06)
    hub = prim('cylinder', M['dark'], (x, y - 0.04, z - 0.06), (0.03, 0.03, 0.01), rot=(math.pi / 2, 0, 0))
    return [face, hub] + arcs, piv

def tank():
    t = smooth(prim('cylinder', M['white'], (3.4, 3.6, 0.85), (0.45, 0.45, 0.8), vertices=32))
    c = prim('cylinder', M['dark'], (3.4, 3.6, 1.68), (0.47, 0.47, 0.05), vertices=32)
    return [t, c]
def cable():
    pts = [(SX - 1.6, SY + 0.6, 0.9), (SX - 2.1, SY + 1.2, 0.05), (2.6, 2.0, 0.05), (1.8, 3.4, 0.05), (1.8, 3.95, 0.6)]
    cu = bpy.data.curves.new('cable', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.035
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for p, q in zip(sp.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('cable', cu); link(o); o.data.materials.append(M['dark']); return o
def gridpole():
    P = [prim('cylinder', M['wood'], (-6.5, 3.0, 3.5), (0.13, 0.13, 3.5), vertices=10),
         prim('cube', M['wood'], (-6.5, 3.0, 6.6), (0.9, 0.07, 0.07))]
    for dx in (-0.7, 0.7): P.append(prim('cylinder', M['white'], (-6.5 + dx, 3.0, 6.75), (0.05, 0.05, 0.1)))
    cu = bpy.data.curves.new('wire', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.02
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
    for p, q in zip(sp.bezier_points, [(-5.8, 3.0, 6.8), (-4.9, 4.3, 5.6), (-4.25, 5.2, 3.6)]): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    w = bpy.data.objects.new('wire', cu); link(w); w.data.materials.append(M['dark']); P.append(w)
    sp2 = cu.splines.new('BEZIER'); sp2.bezier_points.add(1)
    for p, q in zip(sp2.bezier_points, [(-7.2, 3.0, 6.8), (-30, 3.0, 6.0)]): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    return group('gridpole', P, (-6.5, 3.0, 0))
def waterwheel():
    P = []; x, y, z = -3.0, RY + RW - 0.9, g(-3) - 0.25
    hub = prim('cylinder', M['wood'], (0, 0, 0), (0.12, 0.12, 0.5), rot=(math.pi / 2, 0, 0)); P.append(hub)
    for k in range(8):
        a = k * math.pi / 4; p = prim('cube', M['wood'], (0.45 * math.cos(a), 0, 0.45 * math.sin(a)), (0.32, 0.36, 0.03)); p.rotation_euler = (0, -a, 0); P.append(p)
    ww = group('wheel', P, (0, 0, 0)); ww.location = (x, y, z)
    fr = [prim('cube', M['wood'], (x, y - 0.5, z - 0.1), (0.05, 0.05, 0.7)), prim('cube', M['wood'], (x, y + 0.5, z - 0.1), (0.05, 0.05, 0.7)),
          prim('cube', M['orange'], (x, y + 1.0, z + 0.55), (0.25, 0.25, 0.2))]
    return ww, fr
def branches():
    B = []
    for k in range(5):
        r = random.Random(40 + k)
        b = prim('cylinder', M['bark'], (0, 0, 0), (0.05, 0.05, r.uniform(0.5, 0.9)), rot=(math.pi / 2, 0, r.uniform(0, 3)), vertices=8)
        l1 = prim('ico_sphere', M['leaf'], (0, r.uniform(-0.4, 0.4), 0.05), (0.18, 0.18, 0.06), subdivisions=1)
        l2 = prim('ico_sphere', M['leaf'], (0.1, r.uniform(-0.4, 0.4), 0.05), (0.15, 0.15, 0.05), subdivisions=1)
        gb = group('branch%d' % k, [b, l1, l2], (0, 0, 0)); gb.scale = (1.8, 1.8, 1.8); B.append(gb)
    return B
def arrow(name):
    s = prim('cylinder', M['orange'], (0, 0, 0.5), (0.06, 0.06, 0.5), vertices=12)
    h1 = prim('cone', M['orange'], (0, 0, 1.08), (1, 1, 1), radius1=0.2, depth=0.35, vertices=16)
    h2 = prim('cone', M['orange'], (0, 0, -0.08), (1, 1, 1), radius1=0.2, depth=0.35, vertices=16, rot=(math.pi, 0, 0))
    return group(name, [s, h1, h2], (0, 0, 0))
def flag(x, y, col):
    z = g(x); p = prim('cylinder', M['white'], (x, y, z + 1.0), (0.03, 0.03, 1.0))
    f = prim('cube', col, (x + 0.3, y, z + 1.8), (0.3, 0.01, 0.18))
    return [p, f]

# ---------- robot ----------
def robot():
    before = set(bpy.data.objects.keys())
    bpy.ops.import_scene.gltf(filepath=os.path.join(ASSETS, 'RobotExpressive.glb'))
    objs = [bpy.data.objects[k] for k in bpy.data.objects.keys() if k not in before]
    arm = [o for o in objs if o.type == 'ARMATURE'][0]; root = arm
    while root.parent: root = root.parent
    for o in objs:
        if o.name.startswith('Icosphere') and o.parent is None: o.hide_render = True; o.hide_viewport = True
    if arm.animation_data:
        for tr in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(tr)
    bpy.context.view_layer.update()
    zs = [ (o.matrix_world @ Vector(c)).z for o in objs if o.type == 'MESH' and not o.name.startswith('Icosphere') for c in o.bound_box]
    h = max(zs) - min(zs); s = 1.45 / h; root.scale = (s * root.scale[0], s * root.scale[1], s * root.scale[2])
    return root, arm

# ---------- build ----------
GROUND = terrain(); WATER = water()
FAR = prim('plane', M['grass'], (0, 0, -1.2), (1, 1, 1), size=3000, name='farground')
HOUSE, WINS = house()
for i, (x, y, s) in enumerate([(-9, 11, 1.1), (8, 13, 1.0), (-13, 4, 0.9), (13, 6, 1.0), (-18, 14, 1.2), (20, 9, 1.1), (26, 14, 1.0), (36, 13, 1.2),
                               (47, 9, 1.0), (50, 8, 1.1), (-24, 6, 1.0), (16, 16, 1.2), (24, 18, 1.0), (-4, 18, 1.1), (30, 12, 0.9), (-30, -22, 1.2), (5, -21, 1.0), (25, -19, 1.1)]):
    tree(x, y, s, i)
ROCKS = []
for i in range(70):
    r = random.Random(100 + i); x = r.uniform(-40, 65); side = r.choice([-1, 1]); y = RY + side * r.uniform(RW - 1.2, RW + 1.6)
    ROCKS.append(rock(x, y, r.uniform(0.25, 0.7), 100 + i))
MID = []
for i in range(22):
    r = random.Random(300 + i); x = r.uniform(-30, 60); y = RY + r.uniform(-RW + 0.8, RW - 0.8)
    MID.append(rock(x, y, r.uniform(0.35, 0.8), 300 + i))
INTAKE = intake(); SCREEN = screen(); GATE, GATEPLATE = gate()
PIPE, PIPESUP = penstock()
SHED, SHEDFRONT = shed(); TURB, GEN, TPARTS, JET, SPRAY = turbine()
CTRL, CTRLSCR = controller(); GAUGE, NEEDLE = gauge()
TANK = tank(); CABLE = cable(); POLE = gridpole()
WHEEL, WFRAME = waterwheel(); BRANCHES = branches()
HARROW = arrow('harrow'); FLAGS = flag(IX - 3, RY + RW + 2.4, M['orange']) + flag(-2, RY + RW + 2.4, M['orange'])
ROBOT, ARM = robot()

# sky + sun
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
SKY = wd.node_tree.nodes.new('ShaderNodeTexSky')
for t in ('MULTIPLE_SCATTERING', 'NISHITA'):
    try: SKY.sky_type = t; break
    except Exception: pass
try: SKY.sun_elevation = math.radians(38); SKY.sun_rotation = math.radians(200)
except Exception: pass
BG = wd.node_tree.nodes['Background']; MIXS = wd.node_tree.nodes.new('ShaderNodeMix'); MIXS.data_type = 'RGBA'; MIXS.inputs['B'].default_value = (0.35, 0.37, 0.4, 1)
wd.node_tree.links.new(SKY.outputs['Color'], MIXS.inputs['A']); wd.node_tree.links.new(MIXS.outputs['Result'], BG.inputs['Color']); BG.inputs['Strength'].default_value = 0.05
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(48), 0, math.radians(-35))); SUN = bpy.context.object
SUN.data.energy = 1.15; SUN.data.angle = math.radians(4); SUN.data.color = (1.0, 0.95, 0.86)

bpy.ops.object.light_add(type='POINT', location=(SX - 0.9, SY - 1.2, 1.6)); SHEDLIGHT = bpy.context.object; SHEDLIGHT.data.energy = 25; SHEDLIGHT.data.shadow_soft_size = 0.5
bpy.ops.object.camera_add(); CAM = bpy.context.object; sc.camera = CAM
CAM.data.dof.use_dof = True; CAM.data.dof.aperture_fstop = 2.4; CAM.data.sensor_width = 30; CAM.data.sensor_fit = 'HORIZONTAL'

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2
sc.render.resolution_x, sc.render.resolution_y = RES; sc.render.fps = FPS
sc.view_settings.view_transform = arg('--vt', 'Standard')
for look in ('AgX - Medium High Contrast', 'AgX - Punchy', 'Medium High Contrast'):
    try: sc.view_settings.look = look; break
    except Exception: pass
sc.view_settings.exposure = float(arg('--ev', 0.0))
sc.render.image_settings.file_format = 'PNG'

# ---------- timeline ----------
def ss(a, b, t):
    if b <= a: return 1.0 if t >= b else 0.0
    u = min(1, max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u)
def lerp(a, b, u): return tuple(x + (y - x) * u for x, y in zip(a, b))
def vis(o, on):
    objs = [o] + list(o.children_recursive) if hasattr(o, 'children_recursive') else [o]
    for q in objs: q.hide_render = (not on) or q.name.startswith('Icosphere')
def visl(lst, on):
    for o in lst: vis(o, on)

E = {}                                     # event times from the words
E['barely'] = W('barely', 2); E['height'] = W('height', 3); E['high'] = W('high', 3); E['intake'] = W('intake', 5)
E['pipe'] = W('pipe', 6); E['pressure'] = W('pressure', 6); E['slams'] = W('slams', 7); E['lights7'] = W('lights', 7)
E['leaves'] = W('leaves', 8); E['jams'] = W('jams', 8); E['screen'] = W('screen', 9); E['junk'] = W('junk', 9)
E['heater'] = W('heater', 10); E['flicker'] = W('flicker', 10); E['controller'] = W('controller', 11); E['steady'] = W('steady', 11)
E['summer'] = W('summer', 12); E['shrinks'] = W('shrinks', 12); E['grid'] = W('grid', 13); E['storm'] = W('storm', 14); E['gate'] = W('gate', 14)
E['shut'] = W('slams', 14); E['drop'] = W('drop', 15); E['congrats'] = W('Congratulations', 16)

T_INTAKE = E['intake'] - 0.6; T_PIPE0 = LS[6]; T_PIPE1 = LS[6] + 3.2; T_TURB = LS[7] - 0.4
def state(t):
    s = {}
    s['wheel'] = LS[2] + 0.8 <= t < LS[3]
    s['intake'] = ss(T_INTAKE, T_INTAKE + 1.2, t)
    s['pipe'] = ss(T_PIPE0, T_PIPE1, t)
    s['shed'] = t >= T_TURB
    s['screen'] = ss(E['screen'] - 0.3, E['screen'] + 0.6, t)
    s['ctrl'] = t >= E['controller'] - 0.5
    s['tank'] = t >= LS[11] + 1.5
    s['pole'] = ss(LS[13] - 0.2, LS[13] + 1.0, t)
    s['storm'] = ss(LS[14] - 0.3, LS[14] + 0.8, t) * (1 - ss(LS[15] - 0.2, LS[15] + 0.8, t))
    s['summer'] = ss(LS[12], LS[12] + 2.5, t) * (1 - ss(LS[13] + 1.5, LS[13] + 3.0, t))
    s['gate'] = ss(E['shut'] - 0.2, E['shut'] + 0.25, t) * (1 - ss(LS[15] + 0.5, LS[15] + 1.5, t))
    # turbine speed (rev/s) and window light
    spin = 0.0; light = 0.0
    if t >= E['slams']: spin = 3.0
    if E['jams'] <= t < E['screen'] + 0.8: spin = 3.0 * (1 - ss(E['jams'], E['jams'] + 0.6, t))
    if LS[10] <= t < E['steady']: spin = 3.0 * (0.75 + 0.25 * math.sin(t * 7.0))
    if s['summer'] > 0: spin = 3.0 * (1 - 0.75 * s['summer'])
    if s['gate'] > 0.5: spin = 0.0
    s['spin'] = spin
    if E['barely'] <= t < LS[3]: light = 0.12 + 0.1 * math.sin(t * 23)
    if t >= E['lights7']: light = 1.0
    if E['jams'] <= t < E['junk']: light = max(0.0, 1 - ss(E['jams'], E['jams'] + 0.5, t))
    if LS[10] <= t < E['steady']: light = 0.65 + 0.35 * math.sin(t * 9) * math.sin(t * 3.3)
    if s['summer'] > 0 and t < LS[13] + 1.0: light = 1 - 0.7 * s['summer']
    s['light'] = max(0.0, light)
    s['gaugeang'] = 90 + (40 * math.sin(t * 2.5) if LS[10] <= t < E['steady'] else 0) + (-45 if (s['summer'] > 0.5 and t < LS[13]) else 0)
    s['branches'] = E['leaves'] - 1.5 <= t < LS[10]
    s['harrow'] = E['height'] - 0.3 <= t < LS[4]
    s['flags'] = E['high'] - 0.8 <= t < LS[4] + 0.2
    return s

# ---------- shots ----------
# each: (t0, t1, cam_from, cam_to, tgt_from, tgt_to, lens, robot(pos, yaw_deg, action) or None, extra)
H = (0, 7, 2)                              # house centre-ish
def RIV(x): return (x, RY, g(x) - 0.4)
SHOTS = [
 (0.0, 4.2, (-14, -26, 13), (-10, -22, 10.5), (1, 3, 1.5), (0, 4, 1.8), 30, ((1.5, 1.6), 'cam', 'Idle'), {}),
 (4.2, 8.3, (-8, RY - 1.5, g(-8) + 0.15), (-5, RY - 2.0, g(-5) + 0.3), RIV(4), (0, 5, 1.6), 22, ((1.5, 1.6), 'cam', 'Idle'), {}),
 (8.3, 12.1, (4.5, -3.5, 1.6), (3.6, -2.4, 1.5), (1.5, 1.6, 0.95), (1.5, 1.6, 1.0), 40, ((1.5, 1.6), 'cam', 'Idle', 'ThumbsUp', 9.6), {}),
 (12.1, 14.7, (-0.8, RY + RW + 3.6, 1.5), (-1.4, RY + RW + 3.0, 1.2), (-3.0, RY + RW - 0.9, -0.3), (-3.0, RY + RW - 0.9, -0.3), 26, ((-4.6, RY + RW + 0.9), (-3.0, RY + RW - 0.9), 'Standing'), {}),
 (14.7, 17.5, (-1.0, -4.5, 1.9), (-0.6, -3.4, 1.8), (0.4, 4.0, 1.8), (0.4, 4.0, 1.8), 24, ((-3.6, 1.2), 'cam', 'No'), {}),
 (17.5, 20.6, (-4, RY - 3.5, g(-4) + 0.6), (2, RY - 3.5, g(2) + 0.6), RIV(4), RIV(9), 28, None, {}),
 (20.6, 24.7, (-8, RY + RW + 2.6, 2.2), (-6, RY + RW + 2.4, 2.4), (30, RY + RW + 2.0, 3.6), (32, RY + RW + 2.0, 3.8), 26, None, {}),
 (24.7, 29.4, (14, -1, 3.2), (34, -0.5, g(34) + 2.6), (18, RY + RW + 1.8, 1.2), (38, RY + RW + 1.8, g(38) + 0.8), 30, ('walk', (16, RY + RW + 2.0), (38, RY + RW + 2.0)), {}),
 (29.4, 34.1, (IX - 6, RY + RW + 6, g(IX) + 2.8), (IX - 4.5, RY + RW + 5.5, g(IX) + 2.3), (IX, RY + RW + 0.6, g(IX) - 0.2), (IX, RY + RW + 0.6, g(IX) - 0.2), 28, ((IX - 2.2, RY + RW + 2.6), 'cam', 'Yes'), {}),
 (34.1, 37.1, (IX - 4, RY + RW + 9, g(IX) + 4), (22, RY + RW + 9, g(22) + 3.5), (IX - 3, RY + RW + 3.5, g(IX - 3)), (20, RY + RW + 3.5, g(20)), 30, None, {}),
 (37.1, 40.1, (18, RY + RW + 6.5, g(18) + 1.0), (16, RY + RW + 6.5, g(16) + 1.0), (14, RY + RW + 3.6, g(14) + 0.55), (12, RY + RW + 3.6, g(12) + 0.55), 30, None, {}),
 (40.1, 43.1, (SX - 2.4, SY - 3.2, 1.3), (SX - 1.9, SY - 2.6, 1.15), (SX - 0.3, SY - 0.2, 1.0), (SX - 0.3, SY - 0.2, 1.0), 30, None, {'nofront': True}),
 (43.1, 46.3, (-1.5, -2.5, 1.8), (-0.6, -1.5, 1.6), (0, 4, 1.6), (0.5, 4, 1.4), 32, ((1.2, 1.4), 'cam', 'ThumbsUp'), {}),
 (46.3, 49.1, (IX - 12, RY - 2, g(IX - 12) + 1.4), (IX - 7, RY - 1, g(IX - 7) + 1.2), RIV(IX - 2), RIV(IX), 30, None, {}),
 (49.1, 52.1, (SX - 2.0, SY - 2.6, 1.25), (SX - 1.7, SY - 2.2, 1.15), (SX - 0.3, SY - 0.1, 1.05), (SX - 0.3, SY - 0.1, 1.05), 34, None, {'nofront': True, 'jam': True}),
 (52.1, 57.9, (IX - 5, RY + RW - 3.2, g(IX) + 1.4), (IX - 3.5, RY + RW - 2.5, g(IX) + 1.0), (IX, RY + RW - 0.4, g(IX) + 0.1), (IX, RY + RW - 0.4, g(IX) + 0.1), 30, ((IX - 1.6, RY + RW + 0.8), (IX, RY + RW - 0.4), 'Standing'), {'screenpile': True}),
 (57.9, 61.1, (-1.0, -4.0, 1.9), (-0.4, -3.2, 1.8), (0.4, 4.0, 1.8), (0.6, 4.0, 1.8), 24, None, {}),
 (61.1, 64.6, (SX - 1.2, SY - 0.2, 1.75), (SX - 1.2, SY + 0.2, 1.75), (SX - 1.2, SY + 1.3, 1.7), (SX - 1.2, SY + 1.3, 1.7), 40, None, {'nofront': True, 'gauge': True}),
 (64.6, 68.1, (SX - 4.5, SY + 2.6, 1.6), (SX - 4.0, SY + 2.0, 1.5), (SX - 1.7, SY + 0.3, 1.25), (SX - 1.7, SY + 0.3, 1.25), 32, ((SX - 2.6, SY + 0.9), (SX - 1.7, SY + 0.3), 'Yes'), {}),
 (68.1, 71.9, (SX - 1.2, SY - 0.1, 1.75), (SX - 1.2, SY + 0.3, 1.75), (SX - 1.2, SY + 1.3, 1.7), (SX - 1.2, SY + 1.3, 1.7), 40, None, {'nofront': True, 'gauge': True}),
 (71.9, 76.7, (-6, RY - 6, 3.2), (2, RY - 6, 3.0), RIV(2), RIV(8), 28, None, {}),
 (76.7, 81.4, (-11, -3.5, 2.6), (-10, -2.0, 2.4), (-5.5, 4.0, 3.8), (-5.0, 4.0, 3.6), 30, ((-5.0, 2.0), 'cam', 'Wave'), {}),
 (81.4, 84.6, (IX - 10, RY - 5, g(IX - 10) + 2.0), (IX - 7, RY - 4, g(IX - 7) + 1.8), RIV(IX - 2), RIV(IX), 28, None, {}),
 (84.6, 87.8, (IX - 3.6, RY + RW + 0.6, g(IX) + 1.7), (IX - 3.0, RY + RW + 1.0, g(IX) + 1.5), (IX, RY + RW + 2.6, g(IX) + 0.9), (IX, RY + RW + 2.6, g(IX) + 0.9), 30, None, {}),
 (87.8, 93.7, (SX - 4, SY - 7.5, 2.4), (SX - 1.5, SY - 7.5, 2.4), (SX - 0.3, SY - 3.4, 0.0), (SX + 1, SY - 4.5, 0.0), 30, ((SX - 2.8, SY - 1.2), (SX - 0.3, SY - 3.5), 'Idle'), {}),
 (93.7, 99.6, (-10, -22, 16), (-8, -26, 21), (18, -2, 2), (20, -2, 2.5), 22, ((1.2, 1.4), 'cam', 'Wave'), {}),
]
ACT = {a.name: a for a in bpy.data.actions}
def set_robot(spec, t, t0, t1, fr):
    if spec is None: vis(ROBOT, False); return
    vis(ROBOT, True)
    if spec[0] == 'walk':
        _, a, b = spec; u = (t - t0) / (t1 - t0); x = a[0] + (b[0] - a[0]) * u; y = a[1] + (b[1] - a[1]) * u
        ROBOT.location = (x, y, g(x) - 0.02); ROBOT.rotation_euler = (math.pi / 2, 0, math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2) if False else ROBOT.rotation_euler
        yaw = math.degrees(math.atan2(b[0] - a[0], -(b[1] - a[1]))); action = 'Walking'; t_act = t - t0
    else:
        pos, yaw, action = spec[0], spec[1], spec[2]; t_act = t - t0
        if len(spec) > 3 and t >= spec[4]: action = spec[3]; t_act = t - spec[4]
        ROBOT.location = (pos[0], pos[1], g(pos[0]) + (0.0 if g(pos[0]) == 0 else -0.02))
        if yaw == 'cam' or isinstance(yaw, tuple):
            q = CAM.location if yaw == 'cam' else Vector((*yaw, 0)); yaw = math.degrees(math.atan2(q[0] - pos[0], -(q[1] - pos[1])))
    ROBOT.rotation_euler = (ROBOT.rotation_euler[0], ROBOT.rotation_euler[1], math.radians(yaw))
    a = ACT.get(action) or ACT['Idle']
    ARM.animation_data.action = a
    try:
        if a.slots: ARM.animation_data.action_slot = a.slots[0]
    except Exception: pass
    f0, f1 = a.frame_range; L = max(1.0, f1 - f0)
    loop = action in ('Idle', 'Walking', 'Running', 'Dance', 'Standing')
    f = t_act * 24.0 * (1.0 if action != 'Walking' else 1.0)
    f = f0 + (f % L if loop else min(f, L))
    sc.frame_set(int(f), subframe=f - int(f))

def apply(t):
    s = state(t)
    shot = [S for S in SHOTS if S[0] <= t < S[1]] or [SHOTS[-1]]; S = shot[0]
    t0, t1, ca, cb, ta, tb, lens = S[:7]; u = ss(t0, t1, t) * 0.85 + (t - t0) / (t1 - t0) * 0.15
    c = Vector(lerp(ca, cb, u)); tg = Vector(lerp(ta, tb, u))
    CAM.location = c; CAM.rotation_euler = (tg - c).to_track_quat('-Z', 'Y').to_euler(); CAM.data.lens = lens
    CAM.data.dof.focus_distance = (tg - c).length
    ex = S[8]
    # props
    vis(WHEEL, s['wheel']); visl(WFRAME, s['wheel']); WHEEL.rotation_euler = (0, t * 1.2, 0)
    vis(INTAKE, s['intake'] > 0); INTAKE.scale = (1, 1, max(0.001, s['intake']))
    vis(PIPE, s['pipe'] > 0); PIPE.data.bevel_factor_end = max(0.001, s['pipe']); PIPE.data.bevel_factor_mapping_end = 'SPLINE'
    n = len(PIPESUP) // 2
    for k in range(n):
        on = s['pipe'] > (k + 0.5) / n
        PIPESUP[2 * k].hide_render = not on; PIPESUP[2 * k + 1].hide_render = not on
    SHEDLIGHT.hide_render = not s['shed']
    vis(SHED, s['shed']); SHEDFRONT.hide_render = (not s['shed']) or ex.get('nofront', False)
    for o in [TURB, GEN] + TPARTS: vis(o, s['shed'])
    TURB.rotation_euler = (0, -t * s['spin'] * 2 * math.pi if (s['spin'] > 0 and not ex.get('jam')) else TURB.rotation_euler[1], 0)
    JET.hide_render = not (s['shed'] and s['spin'] > 0.2); SPRAY.hide_render = JET.hide_render
    SPRAY.scale = (0.16 * (1 + 0.15 * math.sin(t * 40)),) * 3
    vis(SCREEN, s['screen'] > 0); SCREEN.location.z = g(IX) + 1.5 * (1 - s['screen'])
    visl(CTRL, s['ctrl']); visl(GAUGE, s['shed']); vis(NEEDLE, s['shed'])
    NEEDLE.rotation_euler = (0, math.radians(90 - s['gaugeang']), 0)
    visl(TANK, s['tank']); vis(CABLE, t >= E['lights7'] - 1.0)
    vis(POLE, s['pole'] > 0); POLE.scale = (1, 1, max(0.001, s['pole']))
    vis(GATE, s['intake'] >= 1); GATEPLATE.hide_render = not (s['intake'] >= 1)
    GATEPLATE.location.z = g(IX) + 1.2 - 1.05 * s['gate']
    vis(HARROW, s['harrow']); HARROW.location = (0.5, RY + RW + 2.4, 0.05); HARROW.scale = (1, 1, max(0.01, g(IX) * 0.98) * ss(E['height'] - 0.3, E['height'] + 0.5, t))
    visl(FLAGS, s['flags'])
    # debris drifting downstream toward the intake / piled on the screen
    for k, b in enumerate(BRANCHES):
        vis(b, s['branches'])
        if ex.get('jam'):
            b.location = (SX - 0.2 + 0.55 * math.cos(k * 1.3 - 1.2), SY - 0.5, 1.15 + 0.55 * math.sin(k * 1.3 - 1.2)); continue
        if ex.get('screenpile'):
            b.location = (IX - 0.8 + k * 0.4, RY + RW - 0.7, g(IX) - 0.3); continue
        x = IX - 10 + ((t * 1.6 + k * 2.3) % 12); b.location = (x, RY + RW - 1.0 - 0.4 * k, g(x) - 0.38); b.rotation_euler[2] = k + t * 0.3
    # windows
    for w in WINS:
        b = w.data.materials[0].node_tree.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value = 6.0 * s['light']
    # water level / speed / storm
    lvl = -0.25 * s['summer'] + 0.35 * s['storm']
    WATER.location.z = lvl
    for o in MID: o.hide_render = False
    nt = M['water'].node_tree; nt.nodes['flow'].inputs['Location'].default_value = (t * (1.1 + 1.5 * s['storm'] - 0.6 * s['summer']), 0, 0)
    nt.nodes['n1'].inputs['W'].default_value = t * 0.25
    BG.inputs['Strength'].default_value = 0.05 * (1 - 0.4 * s['storm']); MIXS.inputs['Factor'].default_value = 0.92 * s['storm']
    SUN.data.energy = 1.15 * (1 - 0.85 * s['storm']) + 0.2 * s['summer']; SUN.data.color = (1.0, 0.95 - 0.08 * s['summer'], 0.86 - 0.15 * s['summer'])
    M['grass'].node_tree.nodes['Color Ramp'].color_ramp.elements[1].color = lerp((0.12, 0.24, 0.045, 1), (0.26, 0.25, 0.08, 1), s['summer'])
    set_robot(S[7], t, t0, t1, None)
    return S

def projected(names_pts):
    out = {}
    for k, p in names_pts.items():
        v = world_to_camera_view(sc, CAM, Vector(p)); out[k] = (round(v.x, 4), round(1 - v.y, 4), v.z > 0)
    return out

if __name__ == '__main__':
    stills = arg('--still'); anchors = {}
    times = [float(x) for x in stills.split(',')] if stills else [f / FPS for f in range(int(arg('--start', 0)), min(int(arg('--end', 99999)), int(DUR * FPS)))]
    for t in times:
        fn = os.path.join(OUT if not stills else os.path.join(PROJ, 'build', 'bstills'), ('s_%06.2f.png' % t) if stills else ('f_%05d.png' % round(t * FPS)))
        os.makedirs(os.path.dirname(fn), exist_ok=True)
        if not stills and os.path.exists(fn): continue
        apply(t); sc.render.filepath = fn
        bpy.ops.render.render(write_still=True)
        print('frame', fn, flush=True)
