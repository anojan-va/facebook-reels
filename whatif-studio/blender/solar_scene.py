# Off-grid solar cabin reel: photo-real Blender (Cycles) world built from CC0 Poly Haven assets + per-frame timeline.
# Run:  bvenv/bin/python blender/solar_scene.py -- --project projects/solar-cabin --start 0 --end 99999 [--still t1,t2,...] [--nograss]
import bpy, math, json, os, sys, random
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
PROJ = arg('--project', 'projects/solar-cabin')
FPS = int(arg('--fps', 24)); RES = (int(arg('--w', 1080)), int(arg('--h', 1920))); SAMPLES = int(arg('--samples', 32))
PH = '/home/user/whatif-studio/blender/assets/ph'; ASSETS = '/home/user/whatif-studio/blender/assets'
NOGRASS = '--nograss' in argv; NOTREES = '--notrees' in argv
OUT = os.path.join(PROJ, 'build', 'bframes'); os.makedirs(OUT, exist_ok=True)

# ---------- timeline from the voiceover ----------
WJ = json.load(open(os.path.join(PROJ, 'timeline', 'words.json'))); WORDS = WJ['words'] if isinstance(WJ, dict) else WJ
LINES = json.load(open(os.path.join(PROJ, 'timeline', 'lines.json')))
DUR = json.load(open(os.path.join(PROJ, 'config.json')))['duration']
LS = [l['start'] for l in LINES] + [DUR]
def W(word, line, nth=0):
    hits = [w for w in WORDS if w['line'] == line and w['word'].lower().strip('.,!?…').startswith(word.lower())]
    return hits[nth]['start']

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- materials ----------
def img(path, colour=True):
    im = bpy.data.images.load(path, check_existing=True)
    if not colour: im.colorspace_settings.name = 'Non-Color'
    return im
def texfile(folder, kind):
    for ext in ('jpg', 'png', 'exr'):
        p = os.path.join(PH, 'tex', folder, kind + '.' + ext)
        if os.path.exists(p): return p
    return None
def pbr(name, folder, size=2.0, rot=0.0, tint=None, normal=1.0, rough_mul=1.0, snow=False, blend=0.25):
    """Photo-scanned PBR material, box-projected in object space (objects keep meter-scale local coords)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / size,) * 3; mp.inputs['Rotation'].default_value = (0, 0, rot)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    def tex(kind, colour):
        p = texfile(folder, kind)
        if not p: return None
        t = N.new('ShaderNodeTexImage'); t.image = img(p, colour); t.projection = 'BOX'; t.projection_blend = blend
        L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    d = tex('Diffuse', True); r = tex('Rough', False); n = tex('nor_gl', False); ao = tex('AO', False)
    col = d.outputs['Color']
    if ao:
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 0.6
        L.new(col, mx.inputs['A']); L.new(ao.outputs['Color'], mx.inputs['B']); col = mx.outputs['Result']
    if tint:
        mt = N.new('ShaderNodeMix'); mt.data_type = 'RGBA'; mt.blend_type = 'MULTIPLY'; mt.inputs['Factor'].default_value = 1.0
        mt.inputs['B'].default_value = (*tint, 1); L.new(col, mt.inputs['A']); col = mt.outputs['Result']
    rough = r.outputs['Color'] if r else None
    if r and rough_mul != 1.0:
        mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = rough_mul; L.new(r.outputs['Color'], mm.inputs[0]); rough = mm.outputs[0]
    if snow:                                   # winter: white on up-facing surfaces, driven by the 'snow' value node
        sv = N.new('ShaderNodeValue'); sv.name = 'snow'; sv.outputs[0].default_value = 0.0
        geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sep.inputs['Vector'])
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.5; L.new(mp.outputs['Vector'], nz.inputs['Vector'])
        f1 = N.new('ShaderNodeMath'); f1.operation = 'MULTIPLY'; L.new(sep.outputs['Z'], f1.inputs[0]); L.new(nz.outputs['Fac'], f1.inputs[1])
        f2 = N.new('ShaderNodeMapRange'); f2.inputs['From Min'].default_value = 0.25; f2.inputs['From Max'].default_value = 0.45
        L.new(f1.outputs[0], f2.inputs['Value'])
        f3 = N.new('ShaderNodeMath'); f3.operation = 'MULTIPLY'; L.new(f2.outputs['Result'], f3.inputs[0]); L.new(sv.outputs[0], f3.inputs[1])
        ms = N.new('ShaderNodeMix'); ms.data_type = 'RGBA'; L.new(f3.outputs[0], ms.inputs['Factor']); L.new(col, ms.inputs['A'])
        ms.inputs['B'].default_value = (0.85, 0.88, 0.92, 1); col = ms.outputs['Result']
        if rough is not None:
            mr = N.new('ShaderNodeMix'); mr.data_type = 'FLOAT'; L.new(f3.outputs[0], mr.inputs['Factor']); L.new(rough, mr.inputs['A']); mr.inputs['B'].default_value = 0.6; rough = mr.outputs['Result']
    L.new(col, b.inputs['Base Color'])
    if rough is not None: L.new(rough, b.inputs['Roughness'])
    if n:
        nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = normal
        L.new(n.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m
def principled(name, col, rough=0.5, metal=0.0, emit=None, coat=0.0, spec=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 0.0
    return m
def emis(m, v):
    m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = v

M = {}
M['siding'] = pbr('siding', 'weathered_plank_siding', 2.4, tint=(0.9, 0.82, 0.72))
M['roof'] = pbr('roof', 'corrugated_iron_02', 2.0, rot=math.pi / 2, snow=True, rough_mul=1.6)
M['found'] = pbr('found', 'concrete_moss', 2.0)
M['deck'] = pbr('deck', 'brown_planks_05', 2.0, snow=True)
M['trim'] = pbr('trim', 'brown_planks_05', 1.2, rot=math.pi / 2, tint=(0.75, 0.7, 0.65))
M['door'] = pbr('door', 'brown_planks_05', 1.4, rot=math.pi / 2, tint=(0.62, 0.38, 0.25))
M['ply'] = pbr('ply', 'brown_planks_05', 1.0, tint=(1.0, 0.92, 0.75))
M['rust'] = pbr('rust', 'rusty_metal_02', 1.0)
M['gravel'] = pbr('gravel', 'gravel_floor', 2.0, snow=True)
M['bark'] = pbr('bark', 'bark_brown_02', 1.0)
M['glass'] = principled('glass', (0.004, 0.005, 0.006), 0.07, emit=(1.0, 0.62, 0.3))
M['glass'].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.15
M['alu'] = principled('alu', (0.78, 0.79, 0.8), 0.32, 1.0)
M['steel'] = principled('steel', (0.55, 0.56, 0.58), 0.35, 1.0)
M['blackplastic'] = principled('blackplastic', (0.025, 0.025, 0.027), 0.45)
M['battcase'] = principled('battcase', (0.06, 0.065, 0.07), 0.42, emit=(1.0, 0.12, 0.02))
M['battlid'] = principled('battlid', (0.14, 0.15, 0.16), 0.5)
M['label'] = principled('label', (0.75, 0.78, 0.8), 0.4)
M['red'] = principled('red', (0.55, 0.02, 0.02), 0.35)
M['ccase'] = principled('ccase', (0.08, 0.18, 0.36), 0.35, coat=0.4)
M['invcase'] = principled('invcase', (0.72, 0.73, 0.72), 0.38, coat=0.3)
M['lcd'] = principled('lcd', (0.01, 0.03, 0.03), 0.15, emit=(0.25, 0.9, 1.0))
M['ledg'] = principled('ledg', (0.0, 0.05, 0.0), 0.3, emit=(0.1, 1.0, 0.15))
M['ledr'] = principled('ledr', (0.05, 0.0, 0.0), 0.3, emit=(1.0, 0.05, 0.02))
M['cable'] = principled('cable', (0.012, 0.012, 0.012), 0.55)
M['cabler'] = principled('cabler', (0.4, 0.015, 0.01), 0.45)
M['backsheet'] = principled('backsheet', (0.82, 0.83, 0.84), 0.6)
M['ground_far'] = pbr('ground_far', 'forest_ground_04', 3.0, snow=True)

def solar_mat():
    m = bpy.data.materials.new('cells'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['UV'], sp.inputs['Vector'])
    def op(o, a, bb=None, v=None):
        n = N.new('ShaderNodeMath'); n.operation = o
        if isinstance(a, float): n.inputs[0].default_value = a
        else: L.new(a, n.inputs[0])
        if bb is not None:
            if isinstance(bb, float): n.inputs[1].default_value = bb
            else: L.new(bb, n.inputs[1])
        return n.outputs[0]
    fu = op('FRACT', op('MULTIPLY', sp.outputs['X'], 6.0)); fv = op('FRACT', op('MULTIPLY', sp.outputs['Y'], 10.0))
    du = op('MINIMUM', fu, op('SUBTRACT', 1.0, fu)); dv = op('MINIMUM', fv, op('SUBTRACT', 1.0, fv))
    gap = op('MAXIMUM', op('LESS_THAN', du, 0.022), op('LESS_THAN', dv, 0.03))
    fb = op('FRACT', op('MULTIPLY', fu, 3.0)); bus = op('LESS_THAN', op('ABSOLUTE', op('SUBTRACT', fb, 0.5)), 0.018)
    fing = op('LESS_THAN', op('ABSOLUTE', op('SUBTRACT', op('FRACT', op('MULTIPLY', fv, 40.0)), 0.5)), 0.03)
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; L.new(tc.outputs['UV'], nz.inputs['Vector'])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.006, 0.009, 0.022, 1); cr.color_ramp.elements[1].color = (0.014, 0.02, 0.05, 1)
    L.new(nz.outputs['Fac'], cr.inputs['Fac'])
    m1 = N.new('ShaderNodeMix'); m1.data_type = 'RGBA'; L.new(op('MULTIPLY', fing, 0.25), m1.inputs['Factor']); L.new(cr.outputs['Color'], m1.inputs['A']); m1.inputs['B'].default_value = (0.25, 0.26, 0.28, 1)
    m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; L.new(bus, m2.inputs['Factor']); L.new(m1.outputs['Result'], m2.inputs['A']); m2.inputs['B'].default_value = (0.6, 0.62, 0.65, 1)
    m3 = N.new('ShaderNodeMix'); m3.data_type = 'RGBA'; L.new(gap, m3.inputs['Factor']); L.new(m2.outputs['Result'], m3.inputs['A']); m3.inputs['B'].default_value = (0.75, 0.77, 0.8, 1)
    L.new(m3.outputs['Result'], b.inputs['Base Color'])
    L.new(op('ADD', op('MULTIPLY', bus, 0.7), 0.0), b.inputs['Metallic'])
    b.inputs['Roughness'].default_value = 0.3; b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.02
    return m
M['cells'] = solar_mat()

# ---------- object helpers ----------
def link(o, coll=None):
    (coll or sc.collection).objects.link(o); return o
def mesh_obj(name, verts, faces, mat, uv=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); link(o); o.data.materials.append(mat); return o
def prim(kind, mat, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), name=None, apply=True, **kw):
    getattr(bpy.ops.mesh, 'primitive_%s_add' % kind)(location=loc, rotation=rot, **kw)
    o = bpy.context.object; o.scale = scale
    if apply: bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if name: o.name = name
    o.data.materials.append(mat); return o
def box(mat, x0, x1, y0, y1, z0, z1, name=None):
    return prim('cube', mat, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), ((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2), name=name)
def bevel(o, w=0.01, seg=2):
    md = o.modifiers.new('bv', 'BEVEL'); md.width = w; md.segments = seg; md.limit_method = 'ANGLE'; return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def group(name, objs, origin=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); link(e); e.location = origin
    bpy.context.view_layer.update()
    for o in objs:
        mw = o.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted(); o.matrix_world = mw
    return e
def curve(name, pts, r, mat, kind='BEZIER'):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True
    if kind == 'BEZIER':
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
        for p, q in zip(sp.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    else:
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for p, q in zip(sp.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new(name, cu); link(o); o.data.materials.append(mat); return o

# ---------- Poly Haven model library ----------
LIBS = {}
LIBFILE = os.path.join(PH, 'lib.blend')            # built once by blender/solar_lib.py (heavy variants already dropped)
def lib(name):
    if name in LIBS: return LIBS[name]
    with bpy.data.libraries.load(LIBFILE, link=False) as (src, dst):
        dst.collections = ['LIB_' + name]
    coll = dst.collections[0]
    objs = sorted([o for o in coll.all_objects if o.type == 'MESH'], key=lambda o: o.name)
    for o in objs:                                   # glTF import maps a texture channel into Metallic: foliage turns black in shade
        for m in o.data.materials:
            if m and m.use_nodes and 'Principled BSDF' in m.node_tree.nodes:
                b = m.node_tree.nodes['Principled BSDF']
                for l in list(b.inputs['Metallic'].links): m.node_tree.links.remove(l)
                b.inputs['Metallic'].default_value = 0.0
    LIBS[name] = (coll, objs); return LIBS[name]
def place(name, loc, yaw=0.0, s=1.0, variant=None, parts=None):
    """Linked duplicate of a library model (all parts, or one variant) standing on loc."""
    coll, objs = lib(name)
    src = [objs[variant]] if variant is not None else [o for o in objs if (parts is None or any(p in o.name for p in parts))]
    if variant is not None:
        base = src[0].matrix_world.translation.copy()
    else:
        base = Vector((0, 0, 0))
    out = []
    for o in src:
        d = bpy.data.objects.new(o.name + '_i', o.data); link(d)
        Mw = Matrix.Translation(Vector(loc)) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Scale(s, 4) @ Matrix.Translation(-base) @ o.matrix_world
        d.matrix_world = Mw; out.append(d)
    return out

# ---------- terrain ----------
def zground(x, y):
    r = math.hypot(x - 2, y + 3)
    k = min(1.0, max(0.0, (r - 26) / 15))
    return k * (0.4 * math.sin(x * 0.11) * math.cos(y * 0.09) + 0.25 * math.sin(x * 0.23 + 1.3)) + 0.03 * math.sin(x * 1.7) * math.sin(y * 1.3)
def ground():
    X0, X1, Y0, Y1, st = -60, 64, -66, 58, 1.0
    nx, ny = int((X1 - X0) / st) + 1, int((Y1 - Y0) / st) + 1
    verts, faces = [], []
    for j in range(ny):
        for i in range(nx):
            x, y = X0 + i * st, Y0 + j * st; verts.append((x, y, zground(x, y)))
    for j in range(ny - 1):
        for i in range(nx - 1):
            a = j * nx + i; faces.append((a, a + 1, a + nx + 1, a + nx))
    me = bpy.data.meshes.new('ground'); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new('ground', me); link(o)
    pa = me.attributes.new('path', 'FLOAT', 'POINT'); fo = me.attributes.new('forest', 'FLOAT', 'POINT'); vg = o.vertex_groups.new(name='dens')
    for v in me.vertices:
        x, y = v.co.x, v.co.y
        path = max(0.0, 1 - abs(x + 0.8 - 0.25 * math.sin(y * 0.3)) / 1.1) if y < -4.6 else 0.0
        path = max(path, max(0.0, 1 - math.hypot(x - 6.2, y + 3.0) / 3.0) * 0.8)       # trodden patch by the lean-to
        pa.data[v.index].value = min(1.0, path * 1.6)
        fo.data[v.index].value = min(1.0, max(0.0, (math.hypot(x - 2, y + 3) - 28) / 6))
        d = 1.0 - min(1.0, path * 2.2)
        if -3.6 < x < 5.9 and -5.4 < y < 2.9: d = 0.0                                     # cabin, deck, lean-to
        if 6.6 < x < 10.6 and -9.0 < y < -6.0: d *= 0.35                                    # rack footprint
        d *= min(1.0, max(0.0, (33 - math.hypot(x - 2, y + 3)) / 5))                         # grass only in the clearing
        vg.add([v.index], max(0.0, d), 'REPLACE')
    for p in me.polygons: p.use_smooth = True
    # material: forest floor / grass mix + gravel path + snow
    m = bpy.data.materials.new('groundmat'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; Lk = nt.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    def layer(folder, size):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / size,) * 3; Lk.new(tc.outputs['Object'], mp.inputs['Vector'])
        out = {}
        for kind, colour in (('Diffuse', True), ('Rough', False), ('nor_gl', False)):
            p = texfile(folder, kind)
            if p:
                t = N.new('ShaderNodeTexImage'); t.image = img(p, colour); Lk.new(mp.outputs['Vector'], t.inputs['Vector']); out[kind] = t.outputs['Color']
        return out
    A = layer('leafy_grass', 2.2); B = layer('forest_ground_04', 2.6); P = layer('gravel_floor', 1.8)
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.09; nz.inputs['Detail'].default_value = 3; Lk.new(tc.outputs['Object'], nz.inputs['Vector'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['From Min'].default_value = 0.42; rr.inputs['From Max'].default_value = 0.6; Lk.new(nz.outputs['Fac'], rr.inputs['Value'])
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'path'
    def mix(dt, f, a, bb):
        x = N.new('ShaderNodeMix'); x.data_type = dt; Lk.new(f, x.inputs['Factor']); Lk.new(a, x.inputs['A']); Lk.new(bb, x.inputs['B']); return x.outputs['Result']
    def mixv(f, a, bb):
        x = N.new('ShaderNodeMix'); x.data_type = 'VECTOR'; Lk.new(f, x.inputs['Factor']); Lk.new(a, x.inputs[4]); Lk.new(bb, x.inputs[5]); return x.outputs[1]
    gt = N.new('ShaderNodeMix'); gt.data_type = 'RGBA'; gt.blend_type = 'MULTIPLY'; gt.inputs['Factor'].default_value = 1.0
    Lk.new(A['Diffuse'], gt.inputs['A']); gt.inputs['B'].default_value = (0.62, 0.85, 0.45, 1)
    bt_ = N.new('ShaderNodeMix'); bt_.data_type = 'RGBA'; bt_.blend_type = 'MULTIPLY'; bt_.inputs['Factor'].default_value = 1.0
    Lk.new(B['Diffuse'], bt_.inputs['A']); bt_.inputs['B'].default_value = (0.42, 0.38, 0.32, 1)
    af = N.new('ShaderNodeAttribute'); af.attribute_name = 'forest'
    fmx = N.new('ShaderNodeMath'); fmx.operation = 'MAXIMUM'; Lk.new(rr.outputs['Result'], fmx.inputs[0]); Lk.new(af.outputs['Fac'], fmx.inputs[1])
    rr_out = fmx.outputs[0]
    col = mix('RGBA', rr_out, gt.outputs['Result'], bt_.outputs['Result']); col = mix('RGBA', at.outputs['Fac'], col, P['Diffuse'])
    ro = mix('RGBA', rr_out, A['Rough'], B['Rough']); ro = mix('RGBA', at.outputs['Fac'], ro, P['Rough'])
    nr = mixv(rr_out, A['nor_gl'], B['nor_gl']); nr = mixv(at.outputs['Fac'], nr, P['nor_gl'])
    sv = N.new('ShaderNodeValue'); sv.name = 'snow'
    sn = N.new('ShaderNodeTexNoise'); sn.inputs['Scale'].default_value = 0.8; Lk.new(tc.outputs['Object'], sn.inputs['Vector'])
    sm = N.new('ShaderNodeMapRange'); sm.inputs['From Min'].default_value = 0.35; sm.inputs['From Max'].default_value = 0.55; Lk.new(sn.outputs['Fac'], sm.inputs['Value'])
    sf = N.new('ShaderNodeMath'); sf.operation = 'MULTIPLY'; Lk.new(sm.outputs['Result'], sf.inputs[0]); Lk.new(sv.outputs[0], sf.inputs[1])
    white = N.new('ShaderNodeRGB'); white.outputs[0].default_value = (0.82, 0.85, 0.9, 1)
    col = mix('RGBA', sf.outputs[0], col, white.outputs[0])
    Lk.new(col, b.inputs['Base Color']); Lk.new(ro, b.inputs['Roughness'])
    nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 1.0; Lk.new(nr, nm.inputs['Color']); Lk.new(nm.outputs['Normal'], b.inputs['Normal'])
    o.data.materials.append(m); M['groundmat'] = m
    return o
GROUND = ground()
FAR = prim('plane', pbr('farfloor', 'forest_ground_04', 3.0, tint=(0.3, 0.28, 0.24)), (0, 0, -0.35), size=1, scale=(700, 700, 1), name='farground')
for _m in (bpy.data.materials['farfloor'], M['groundmat']):
    _m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.15

def scatter(target, items, density, seed, smin=0.8, smax=1.3, name='scatter'):
    """Geometry-nodes instancing of library variants over the ground, weighted by the 'dens' vertex group."""
    coll = bpy.data.collections.new('SC_' + name)
    for nm, idxs in items:
        c, objs = lib(nm)
        for i in idxs:
            d = bpy.data.objects.new(objs[i].name + '_s', objs[i].data); coll.objects.link(d)     # at origin = its base
    ng = bpy.data.node_groups.new(name, 'GeometryNodeTree')
    ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    N = ng.nodes; Lk = ng.links
    gi = N.new('NodeGroupInput'); go = N.new('NodeGroupOutput')
    dist = N.new('GeometryNodeDistributePointsOnFaces'); dist.distribute_method = 'RANDOM'
    na = N.new('GeometryNodeInputNamedAttribute'); na.data_type = 'FLOAT'; na.inputs['Name'].default_value = 'dens'
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = density
    Lk.new(na.outputs['Attribute'], mul.inputs[0]); Lk.new(mul.outputs[0], dist.inputs['Density']); dist.inputs['Seed'].default_value = seed
    Lk.new(gi.outputs[0], dist.inputs['Mesh'])
    ci = N.new('GeometryNodeCollectionInfo'); ci.inputs['Collection'].default_value = coll; ci.inputs['Separate Children'].default_value = True; ci.inputs['Reset Children'].default_value = True
    iop = N.new('GeometryNodeInstanceOnPoints'); iop.inputs['Pick Instance'].default_value = True
    ri = N.new('FunctionNodeRandomValue'); ri.data_type = 'INT'; ri.inputs['Min'].default_value = 0; ri.inputs['Max'].default_value = len(coll.objects) - 1; ri.inputs['Seed'].default_value = seed + 1
    rr = N.new('FunctionNodeRandomValue'); rr.data_type = 'FLOAT_VECTOR'; rr.inputs['Min'].default_value = (0, 0, 0); rr.inputs['Max'].default_value = (0, 0, 6.283); rr.inputs['Seed'].default_value = seed + 2
    rs = N.new('FunctionNodeRandomValue'); rs.data_type = 'FLOAT'; rs.inputs['Min'].default_value = smin; rs.inputs['Max'].default_value = smax; rs.inputs['Seed'].default_value = seed + 3
    Lk.new(dist.outputs['Points'], iop.inputs['Points']); Lk.new(ci.outputs[0], iop.inputs['Instance'])
    Lk.new(ri.outputs[0], iop.inputs['Instance Index']); Lk.new(rr.outputs[0], iop.inputs['Rotation']); Lk.new(rs.outputs[0], iop.inputs['Scale'])
    Lk.new(iop.outputs[0], go.inputs[0])
    holder = bpy.data.objects.new(name, target.data); link(holder)        # shares the ground mesh, renders only instances
    md = holder.modifiers.new(name, 'NODES'); md.node_group = ng
    return holder

# ---------- cabin ----------
K = 0.12                                   # mono-pitch roof slope (falls toward +y / north)
def zroof(y): return 3.30 - K * (y + 3.0)  # top surface of the roof sheet
ROOF_ANG = math.atan(K)
def cabin():
    P = []
    P.append(bevel(box(M['found'], -3.1, 3.1, -2.6, 2.6, 0.0, 0.42), 0.02))
    v = [(-3, -2.5, 0.42), (3, -2.5, 0.42), (3, 2.5, 0.42), (-3, 2.5, 0.42), (-3, -2.5, 3.12), (3, -2.5, 3.12), (3, 2.5, 2.52), (-3, 2.5, 2.52)]
    walls = mesh_obj('walls', v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)], M['siding']); P.append(walls)
    # roof sheet + fascia
    rv = [(-3.4, -3.0, zroof(-3.0)), (3.4, -3.0, zroof(-3.0)), (3.4, 3.0, zroof(3.0)), (-3.4, 3.0, zroof(3.0))]
    rv += [(x, y, z - 0.07) for x, y, z in rv]
    roof = mesh_obj('roof', rv, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], M['roof']); P.append(roof)
    fa = mesh_obj('fascia', [(-3.42, -3.02, zroof(-3.0) - 0.22), (3.42, -3.02, zroof(-3.0) - 0.22), (3.42, -3.02, zroof(-3.0) + 0.01), (-3.42, -3.02, zroof(-3.0) + 0.01)], [(0, 1, 2, 3)], M['trim']); P.append(fa)
    # corner boards
    for x in (-3.04, 3.04):
        for y in (-2.54, 2.54):
            P.append(box(M['trim'], x - 0.07, x + 0.07, y - 0.07, y + 0.07, 0.42, 3.1 - K * (y + 2.5)))
    # door + windows (front, -y)
    P.append(box(M['trim'], -1.62, -0.48, -2.58, -2.5, 0.42, 2.58))
    door = box(M['door'], -1.5, -0.6, -2.62, -2.55, 0.44, 2.46); P.append(door)
    P.append(prim('uv_sphere', M['steel'], (-0.72, -2.66, 1.45), (0.04, 0.04, 0.04), segments=12, ring_count=8))
    wins = []
    def window(cx, cy, cz, w, h, axis='y', sgn=-1):
        if axis == 'y':
            P.append(box(M['trim'], cx - w / 2 - 0.09, cx + w / 2 + 0.09, cy - 0.06, cy + 0.02, cz - h / 2 - 0.09, cz + h / 2 + 0.09))
            g = box(M['glass'], cx - w / 2, cx + w / 2, cy - 0.075, cy - 0.06, cz - h / 2, cz + h / 2)
            P.append(box(M['trim'], cx - 0.025, cx + 0.025, cy - 0.095, cy - 0.06, cz - h / 2, cz + h / 2))
            P.append(box(M['trim'], cx - w / 2, cx + w / 2, cy - 0.095, cy - 0.06, cz - 0.025, cz + 0.025))
            P.append(box(M['trim'], cx - w / 2 - 0.12, cx + w / 2 + 0.12, cy - 0.16, cy - 0.04, cz - h / 2 - 0.13, cz - h / 2 - 0.08))
        else:
            P.append(box(M['trim'], cx - 0.02 * sgn - 0.04, cx + 0.04, cy - w / 2 - 0.09, cy + w / 2 + 0.09, cz - h / 2 - 0.09, cz + h / 2 + 0.09))
            g = box(M['glass'], cx - 0.07, cx - 0.055, cy - w / 2, cy + w / 2, cz - h / 2, cz + h / 2)
            P.append(box(M['trim'], cx - 0.09, cx - 0.055, cy - 0.025, cy + 0.025, cz - h / 2, cz + h / 2))
        P.append(g); wins.append(g)
    window(1.35, -2.5, 1.75, 1.3, 1.05)
    window(-2.35, -2.5, 1.75, 0.7, 0.9)
    window(-3.0, 0.4, 1.7, 1.1, 0.95, axis='x')
    # stove pipe
    P.append(smooth(prim('cylinder', M['rust'], (-1.9, 1.4, zroof(1.4) + 0.55), (0.1, 0.1, 0.6), vertices=24)))
    P.append(smooth(prim('cone', M['rust'], (-1.9, 1.4, zroof(1.4) + 1.25), (1, 1, 1), radius1=0.2, radius2=0.03, depth=0.16, vertices=24)))
    # porch deck + steps + posts
    P.append(box(M['deck'], -3.0, 3.0, -4.3, -2.6, 0.3, 0.42))
    for k in range(3):
        P.append(box(M['deck'], -1.6, 0.0, -4.65 - 0.32 * k, -4.3 - 0.32 * k, 0.0, 0.29 - 0.1 * k))
    for x in (-2.9, 2.9):
        P.append(box(M['trim'], x - 0.06, x + 0.06, -4.24, -4.12, 0.0, 0.32))
    return P, wins, door
CABIN, WINS, DOOR = cabin()
LANTERN = place('Lantern_01', (-0.25, -2.72, 2.05))
for o in LANTERN:
    if 'glass' in o.name:
        LGLASS = o
LANTERN_MAT = principled('lanternglow', (1.0, 0.75, 0.4), 0.2, emit=(1.0, 0.62, 0.25))
LGLOW = prim('uv_sphere', LANTERN_MAT, (-0.25, -2.72, 2.15), (0.025, 0.025, 0.04), segments=12, ring_count=8)
bpy.ops.object.light_add(type='POINT', location=(-0.25, -2.85, 2.2)); PORCH = bpy.context.object; PORCH.data.energy = 0; PORCH.data.color = (1.0, 0.65, 0.3); PORCH.data.shadow_soft_size = 0.05
bpy.ops.object.light_add(type='AREA', location=(0.0, -0.5, 1.6)); INTERIOR = bpy.context.object; INTERIOR.data.size = 3.0; INTERIOR.data.color = (1.0, 0.62, 0.3); INTERIOR.data.energy = 0
INTERIOR.rotation_euler = (math.radians(90), 0, 0)
place('wooden_crate_01', (2.2, -3.4, 0.42), yaw=0.3)
STUMP = place('tree_stump_01', (-4.6, -5.2, 0.0), yaw=1.0)
place('hatchet', (-4.45, -5.1, 0.42), yaw=0.8)
BARREL = place('wooden_barrels_01', (-3.5, 1.9, 0.0), parts=['barrel01'])

# ---------- lean-to (battery shed) on the +x side ----------
LX0, LX1, LY0, LY1 = 3.0, 5.4, -1.6, 1.6
def zlean(x): return 2.62 - 0.17 * (x - 3.0)
def leanto():
    P = [bevel(box(M['deck'], LX0, LX1 + 0.1, LY0, LY1 + 0.05, 0.0, 0.1), 0.01)]
    v = [(LX0, LY1 - 0.06, 0.1), (LX1, LY1 - 0.06, 0.1), (LX1, LY1, 0.1), (LX0, LY1, 0.1),
         (LX0, LY1 - 0.06, zlean(LX0)), (LX1, LY1 - 0.06, zlean(LX1)), (LX1, LY1, zlean(LX1)), (LX0, LY1, zlean(LX0))]
    F = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)]
    P.append(mesh_obj('leanback', v, F, M['siding']))
    v2 = [(LX1 - 0.06, LY0 + 0.6, 0.1), (LX1, LY0 + 0.6, 0.1), (LX1, LY1, 0.1), (LX1 - 0.06, LY1, 0.1),
          (LX1 - 0.06, LY0 + 0.6, zlean(LX1)), (LX1, LY0 + 0.6, zlean(LX1)), (LX1, LY1, zlean(LX1)), (LX1 - 0.06, LY1, zlean(LX1))]
    P.append(mesh_obj('leanside', v2, F, M['siding']))
    rv = [(LX0, LY0 - 0.35, zlean(LX0) + 0.02), (LX1 + 0.35, LY0 - 0.35, zlean(LX1 + 0.35)), (LX1 + 0.35, LY1 + 0.3, zlean(LX1 + 0.35)), (LX0, LY1 + 0.3, zlean(LX0) + 0.02)]
    rv += [(x, y, z - 0.06) for x, y, z in rv]
    P.append(mesh_obj('leanroof', rv, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], M['roof']))
    P.append(box(M['trim'], LX1 - 0.1, LX1 + 0.02, LY0 - 0.02, LY0 + 0.1, 0.1, zlean(LX1)))       # front post
    P.append(box(M['ply'], 3.25, 5.2, LY1 - 0.1, LY1 - 0.065, 0.75, 2.2))                             # equipment board
    P.append(box(M['trim'], 3.3, 5.15, 0.85, 1.42, 0.1, 0.2))                                         # battery pallet
    return P
LEAN = leanto()
place('power_box_01', (4.98, LY1 - 0.15, 1.08))

def battery(x, y):
    P = [bevel(box(M['battcase'], x - 0.17, x + 0.17, y - 0.1, y + 0.1, 0.2, 0.44), 0.012),
         bevel(box(M['battlid'], x - 0.175, x + 0.175, y - 0.105, y + 0.105, 0.44, 0.47), 0.008),
         box(M['label'], x - 0.12, x + 0.12, y - 0.106, y - 0.101, 0.27, 0.38)]
    for dx, mat in ((-0.11, M['red']), (0.11, M['blackplastic'])):
        P.append(smooth(prim('cylinder', mat, (x + dx, y, 0.49), (0.028, 0.028, 0.025), vertices=16)))
        P.append(smooth(prim('cylinder', M['steel'], (x + dx, y, 0.52), (0.012, 0.012, 0.015), vertices=12)))
    return P
BATTS = []
for k in range(4):
    BATTS.append(group('batt%d' % k, battery(3.55 + k * 0.42, 1.13), (3.55 + k * 0.42, 1.13, 0.2)))
BLINKS = [curve('blink%d' % k, [(3.66 + k * 0.42, 1.13, 0.53), (3.86 + k * 0.42, 1.13, 0.6), (4.08 + k * 0.42, 1.13, 0.53)], 0.012, M['cabler' if k % 2 else 'cable']) for k in range(3)]
BLED = prim('cube', M['ledr'], (3.4, 1.022, 0.35), (0.012, 0.004, 0.012), name='battled')
# charge controller
CCX, CCY, CCZ = 3.72, LY1 - 0.1, 1.62
def controller():
    P = [bevel(box(M['ccase'], CCX - 0.14, CCX + 0.14, CCY - 0.07, CCY, CCZ - 0.19, CCZ + 0.19), 0.015),
         box(M['blackplastic'], CCX - 0.12, CCX + 0.12, CCY - 0.073, CCY - 0.069, CCZ - 0.18, CCZ - 0.08)]
    lcd = box(M['lcd'], CCX - 0.075, CCX + 0.075, CCY - 0.074, CCY - 0.07, CCZ + 0.02, CCZ + 0.1); P.append(lcd)
    led = box(M['ledg'], CCX + 0.09, CCX + 0.105, CCY - 0.075, CCY - 0.07, CCZ + 0.12, CCZ + 0.135); P.append(led)
    for k in range(4):
        P.append(smooth(prim('cylinder', M['steel'], (CCX - 0.09 + k * 0.06, CCY - 0.075, CCZ - 0.14), (0.012, 0.012, 0.006), rot=(math.pi / 2, 0, 0), vertices=12)))
    return group('controller', P, (CCX, CCY, CCZ))
CTRL = controller()
IVX, IVY, IVZ = 4.55, LY1 - 0.1, 1.62
def inverter():
    P = [bevel(box(M['invcase'], IVX - 0.27, IVX + 0.27, IVY - 0.16, IVY, IVZ - 0.17, IVZ + 0.17), 0.02)]
    for k in range(9):
        z = IVZ - 0.15 + k * 0.0375
        P.append(box(M['alu'], IVX - 0.30, IVX - 0.27, IVY - 0.15, IVY - 0.01, z, z + 0.012))
        P.append(box(M['alu'], IVX + 0.27, IVX + 0.30, IVY - 0.15, IVY - 0.01, z, z + 0.012))
    P.append(box(M['blackplastic'], IVX - 0.2, IVX + 0.2, IVY - 0.163, IVY - 0.159, IVZ - 0.02, IVZ + 0.13))
    lcd = box(M['lcd'], IVX - 0.12, IVX - 0.0, IVY - 0.165, IVY - 0.161, IVZ + 0.03, IVZ + 0.1); P.append(lcd)
    P.append(box(M['ledg'], IVX + 0.08, IVX + 0.1, IVY - 0.166, IVY - 0.161, IVZ + 0.06, IVZ + 0.08))
    P.append(bevel(box(M['label'], IVX + 0.04, IVX + 0.18, IVY - 0.166, IVY - 0.16, IVZ - 0.14, IVZ - 0.06), 0.005))
    P.append(box(M['blackplastic'], IVX + 0.07, IVX + 0.09, IVY - 0.168, IVY - 0.165, IVZ - 0.12, IVZ - 0.08))
    P.append(box(M['blackplastic'], IVX + 0.13, IVX + 0.15, IVY - 0.168, IVY - 0.165, IVZ - 0.12, IVZ - 0.08))
    return group('inverter', P, (IVX, IVY, IVZ))
INV = inverter()
CC_CABLES = [curve('ccc0', [(CCX - 0.05, CCY - 0.06, CCZ - 0.2), (CCX - 0.05, CCY - 0.08, 0.9), (3.55, 1.13, 0.6), (3.44, 1.13, 0.52)], 0.012, M['cabler']),
             curve('ccc1', [(CCX + 0.05, CCY - 0.06, CCZ - 0.2), (CCX + 0.08, CCY - 0.08, 0.85), (3.4, 1.4, 1.2), (3.2, 1.45, 2.3)], 0.014, M['cable'])]
INV_CABLES = [curve('ivc0', [(IVX - 0.1, IVY - 0.08, IVZ - 0.17), (IVX - 0.1, IVY - 0.1, 0.9), (4.75, 1.13, 0.62), (4.82, 1.13, 0.52)], 0.014, M['cable']),
              curve('ivc1', [(IVX - 0.27, IVY - 0.08, IVZ + 0.1), (3.6, IVY - 0.09, 2.0), (3.06, 1.0, 2.0)], 0.012, M['cable'])]
WORKLIGHT_MAT = principled('worklight', (1, 0.9, 0.7), 0.3, emit=(1.0, 0.85, 0.6))
WL = prim('cylinder', WORKLIGHT_MAT, (4.2, 0.6, zlean(4.2) - 0.1), (0.05, 0.05, 0.03), vertices=16)
bpy.ops.object.light_add(type='POINT', location=(4.2, 0.4, zlean(4.2) - 0.2)); WORK = bpy.context.object; WORK.data.energy = 0; WORK.data.color = (1.0, 0.8, 0.55); WORK.data.shadow_soft_size = 0.08
bpy.ops.object.light_add(type='AREA', location=(4.2, -1.2, 1.4)); LEANFILL = bpy.context.object; LEANFILL.data.size = 1.5; LEANFILL.data.energy = 0
LEANFILL.rotation_euler = (math.radians(80), 0, 0)

GEN = place('portable_generator', (6.25, -0.55, 0.0), yaw=-0.25)
CAN = place('metal_jerrycan', (6.95, -0.2, 0.0), yaw=0.6)
GEN_CABLE = curve('gencable', [(6.0, -0.35, 0.35), (5.75, -0.6, 0.03), (5.5, -1.3, 0.03), (5.0, -1.2, 0.12), (4.9, 1.3, 0.9)], 0.014, M['cable'])

# ---------- solar panels ----------
PW, PL = 1.0, 1.7
def panel(name):
    P = [box(M['cells'], -PW / 2 + 0.03, PW / 2 - 0.03, 0.03, PL - 0.03, 0.035, 0.04)]
    P.append(box(M['backsheet'], -PW / 2 + 0.03, PW / 2 - 0.03, 0.03, PL - 0.03, 0.0, 0.01))
    for x0, x1, y0, y1 in ((-PW / 2, PW / 2, 0, 0.03), (-PW / 2, PW / 2, PL - 0.03, PL), (-PW / 2, -PW / 2 + 0.03, 0, PL), (PW / 2 - 0.03, PW / 2, 0, PL)):
        P.append(bevel(box(M['alu'], x0, x1, y0, y1, 0.0, 0.045), 0.004))
    P.append(box(M['blackplastic'], -0.1, 0.1, PL * 0.75, PL * 0.75 + 0.12, -0.03, 0.0))
    # cells plane needs UVs over the full panel: rebuild a simple plane for the cells
    P.pop(0)
    me = bpy.data.meshes.new(name + '_c'); x0, x1, y0, y1 = -PW / 2 + 0.03, PW / 2 - 0.03, 0.03, PL - 0.03
    me.from_pydata([(x0, y0, 0.038), (x1, y0, 0.038), (x1, y1, 0.038), (x0, y1, 0.038)], [], [(0, 1, 2, 3)]); me.update()
    uv = me.uv_layers.new(name='UVMap')
    for li, (u, v) in zip(range(4), [(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[li].uv = (u, v)
    c = bpy.data.objects.new(name + '_cells', me); link(c); c.data.materials.append(M['cells']); P.append(c)
    return group(name, P, (0, 0, 0))
ROOFP = []; ROOFLEGS = []
for k in range(3):
    p = panel('rp%d' % k); x = -1.15 + k * 1.15; y = -2.2
    p.location = (x, y, zroof(y) + 0.05); p.rotation_euler = (-ROOF_ANG, 0, 0); ROOFP.append(p)
    legs = []
    for dx in (-0.4, 0.4):
        legs.append(prim('cylinder', M['alu'], (0, 0, 0.5), (0.018, 0.018, 0.5), vertices=10, name='leg'))
    ROOFLEGS.append(legs)
RACK_Y, RACK_Z, RACK_ANG = -8.2, 0.62, math.radians(35)
RACKP = []; RACKPARTS = []
for k in range(3):
    p = panel('kp%d' % k); p.location = (7.35 + k * 1.08, RACK_Y, RACK_Z); p.rotation_euler = (RACK_ANG, 0, 0); RACKP.append(p)
yN = RACK_Y + PL * 0.92 * math.cos(RACK_ANG); zN = RACK_Z + PL * 0.92 * math.sin(RACK_ANG)
for x in (6.95, 8.43, 9.91):
    RACKPARTS.append(box(M['alu'], x - 0.025, x + 0.025, RACK_Y + 0.1 - 0.025, RACK_Y + 0.1 + 0.025, 0.08, RACK_Z + 0.03))
    RACKPARTS.append(box(M['alu'], x - 0.025, x + 0.025, yN - 0.025, yN + 0.025, 0.08, zN))
    rail = curve('rail', [(x, RACK_Y - 0.05, RACK_Z - 0.02), (x, yN + 0.15, zN + 0.08)], 0.022, M['alu'], kind='POLY'); RACKPARTS.append(rail)
    RACKPARTS.append(curve('brace', [(x, RACK_Y + 0.1, 0.1), (x, yN, zN - 0.1)], 0.015, M['alu'], kind='POLY'))
    for yy in (RACK_Y + 0.1, yN):
        RACKPARTS.append(bevel(box(M['found'], x - 0.17, x + 0.17, yy - 0.17, yy + 0.17, -0.05, 0.1), 0.015))
for z_off in (0.25, 1.35):
    yy = RACK_Y + z_off * math.cos(RACK_ANG); zz = RACK_Z + z_off * math.sin(RACK_ANG) - 0.04
    RACKPARTS.append(curve('purlin', [(6.75, yy, zz), (10.15, yy, zz)], 0.02, M['alu'], kind='POLY'))
RACK_CABLE = curve('rackcable', [(8.4, RACK_Y + 0.9, 0.9), (8.2, RACK_Y + 1.0, 0.05), (7.2, -5.0, 0.03), (6.0, -2.0, 0.03), (5.45, -0.6, 0.05), (5.4, 1.0, 0.8), (5.3, 1.45, 2.0), (3.9, 1.45, 2.0), (CCX, CCY - 0.04, CCZ + 0.19)], 0.016, M['cable'])
ROOF_CABLE = curve('roofcable', [(1.2, -1.2, zroof(-1.2) + 0.08), (2.9, -0.8, zroof(-0.8) + 0.05), (3.3, -0.6, zlean(3.3) + 0.05), (3.5, 1.2, 2.2)], 0.014, M['cable'])

# trimmed branches pile (appears when the tree is trimmed)
CUT = place('dead_tree_trunk', (-6.6, -4.2, 0.02), yaw=0.4, s=0.8) + place('dead_tree_trunk', (-6.2, -3.7, 0.05), yaw=1.2, s=0.65)
CUT += place('shrub_02', (-7.0, -4.0, -0.2), yaw=1.0, s=0.45, variant=1)

# ---------- forest ----------
TREES = []
SHADE_TREE_POS = (-6.6, -5.2)
if not NOTREES:
    TREES += place('fir_tree_01', (*SHADE_TREE_POS, zground(*SHADE_TREE_POS) - 0.1), yaw=0.7, s=1.15, variant=0)
    rnd = random.Random(11); n = 0
    while n < 190:
        a = rnd.uniform(0, 2 * math.pi); r = 27 + 26 * rnd.random() ** 1.4; x, y = 2 + r * math.cos(a), -3 + r * math.sin(a)
        if math.hypot(x - SHADE_TREE_POS[0], y - SHADE_TREE_POS[1]) < 6: continue
        nm, var = rnd.choice([('pine_tree_01', 0), ('pine_tree_01', 0), ('fir_tree_01', 0), ('fir_tree_01', 1)])
        TREES += place(nm, (x, y, zground(x, y) - 0.1), yaw=rnd.uniform(0, 6.28), s=rnd.uniform(0.95, 1.25) * (1.15 if nm == 'fir_tree_01' else 1.0), variant=var); n += 1
    for i in range(90):
        a = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(55, 110); x, y = 2 + r * math.cos(a), -3 + r * math.sin(a)
        TREES += place(rnd.choice(['pine_tree_01', 'fir_tree_01']), (x, y, -0.3), yaw=rnd.uniform(0, 6.28), s=rnd.uniform(1.0, 1.4), variant=0)
    for i in range(60):
        a = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(23, 34); x, y = 2 + r * math.cos(a), -3 + r * math.sin(a)
        nm = rnd.choice(['pine_sapling_medium', 'fir_sapling', 'shrub_02', 'shrub_02'])
        cnt = len(lib(nm)[1]); s = rnd.uniform(0.6, 1.0) if nm == 'pine_sapling_medium' else (rnd.uniform(1.5, 2.4) if nm == 'fir_sapling' else rnd.uniform(0.8, 1.3))
        TREES += place(nm, (x, y, zground(x, y) - 0.05), yaw=rnd.uniform(0, 6.28), s=s, variant=rnd.randrange(cnt))
    for i, (x, y, s) in enumerate([(-7, 6, 0.8), (12, 4, 0.6), (-13, -14, 0.7), (15, -15, 0.5), (-2, 12, 0.6)]):
        TREES += place('boulder_01', (x, y, zground(x, y) - 0.25), yaw=i * 1.7, s=s)
    TREES += place('rock_moss_set_01', (-14, 8, zground(-14, 8) - 0.1), yaw=0.5, s=0.6, variant=1)
    TREES += place('tree_stump_01', (9, 7, 0), yaw=2.0, s=0.9)
if not NOGRASS:
    GRASS = scatter(GROUND, [('grass_medium_01', [0, 1, 2, 5, 6, 7, 11, 12, 13]), ('grass_medium_02', range(0, 5))], 16.0, 5, 1.2, 2.0, 'grass')
    FERNS = scatter(GROUND, [('fir_sapling', range(0, 3))], 0.025, 9, 0.8, 1.6, 'ferns')

def shade_canopy():
    rx, rz = math.radians(47), math.radians(-58)
    d = Vector((-math.sin(rz) * math.sin(rx), math.cos(rz) * math.sin(rx), -math.cos(rx)))
    c = Vector((0.0, -1.2, 3.3)) - d * (6.8 / -d.z)
    m = bpy.data.materials.new('canopy'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; Lk = nt.links
    out = N['Material Output']; tr = N.new('ShaderNodeBsdfTransparent'); df = N.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (0.02, 0.05, 0.01, 1)
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.4; nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = 0.65
    tc = N.new('ShaderNodeTexCoord'); Lk.new(tc.outputs['Object'], nz.inputs['Vector'])
    gr = N.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; Lk.new(tc.outputs['Object'], gr.inputs['Vector'])
    mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; Lk.new(nz.outputs['Fac'], mm.inputs[0]); Lk.new(gr.outputs['Fac'], mm.inputs[1])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['From Min'].default_value = 0.05; rr.inputs['From Max'].default_value = 0.1; Lk.new(mm.outputs[0], rr.inputs['Value'])
    mx = N.new('ShaderNodeMixShader'); Lk.new(rr.outputs['Result'], mx.inputs['Fac']); Lk.new(tr.outputs[0], mx.inputs[1]); Lk.new(df.outputs[0], mx.inputs[2]); Lk.new(mx.outputs[0], out.inputs['Surface'])
    o = prim('plane', m, tuple(c), size=1, scale=(8.0, 8.0, 1), apply=False, name='canopy')
    o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False; o.visible_transmission = False; o.visible_volume_scatter = False
    return o
CANOPY = shade_canopy()

# ---------- robot host ----------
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
    zs = [(o.matrix_world @ Vector(c)).z for o in objs if o.type == 'MESH' and not o.name.startswith('Icosphere') for c in o.bound_box]
    h = max(zs) - min(zs); s = 1.3 / h; root.scale = (s * root.scale[0], s * root.scale[1], s * root.scale[2])
    for o in objs:                                   # give the toy robot a painted-metal finish so it sits in a real world
        if o.type == 'MESH':
            for m in o.data.materials:
                if m and m.use_nodes and 'Principled BSDF' in m.node_tree.nodes:
                    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 0.35; b.inputs['Coat Weight'].default_value = 0.5
    return root, arm
ROBOT, ARM = robot()

# ---------- world: HDRI light + visible forest background ----------
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; N = wd.node_tree.nodes; Lk = wd.node_tree.links
tcw = N.new('ShaderNodeTexCoord'); mpw = N.new('ShaderNodeMapping'); Lk.new(tcw.outputs['Generated'], mpw.inputs['Vector']); mpw.name = 'hdrimap'
def envtex(name):
    t = N.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(os.path.join(PH, 'hdri', name + '_4k.hdr')); Lk.new(mpw.outputs['Vector'], t.inputs['Vector']); return t
E_DAY = envtex('forest_slope'); E_OVC = envtex('kloofendal_overcast')
mixw = N.new('ShaderNodeMix'); mixw.data_type = 'RGBA'; mixw.name = 'winter'
Lk.new(E_DAY.outputs['Color'], mixw.inputs['A']); Lk.new(E_OVC.outputs['Color'], mixw.inputs['B'])
# camera rays always see the forest HDRI (grey/dim in winter/night); lighting rays mix day/overcast
grey = N.new('ShaderNodeHueSaturation'); grey.name = 'bgsat'; Lk.new(E_DAY.outputs['Color'], grey.inputs['Color'])
tint = N.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.blend_type = 'MULTIPLY'; tint.name = 'bgtint'; tint.inputs['Factor'].default_value = 1.0
Lk.new(grey.outputs['Color'], tint.inputs['A']); tint.inputs['B'].default_value = (1, 1, 1, 1)
ltint = N.new('ShaderNodeMix'); ltint.data_type = 'RGBA'; ltint.blend_type = 'MULTIPLY'; ltint.name = 'ltint'; ltint.inputs['Factor'].default_value = 1.0
Lk.new(mixw.outputs['Result'], ltint.inputs['A']); ltint.inputs['B'].default_value = (1, 1, 1, 1)
lp = N.new('ShaderNodeLightPath'); sel = N.new('ShaderNodeMix'); sel.data_type = 'RGBA'
Lk.new(lp.outputs['Is Camera Ray'], sel.inputs['Factor']); Lk.new(ltint.outputs['Result'], sel.inputs['A']); Lk.new(tint.outputs['Result'], sel.inputs['B'])
BG = N['Background']; Lk.new(sel.outputs['Result'], BG.inputs['Color']); BG.inputs['Strength'].default_value = 1.0

bpy.ops.object.light_add(type='SUN'); SUN = bpy.context.object; SUN.data.energy = 3.2; SUN.data.angle = math.radians(1.2); SUN.data.color = (1.0, 0.93, 0.82)
bpy.ops.object.light_add(type='SUN'); MOON = bpy.context.object; MOON.data.energy = 0.0; MOON.data.color = (0.55, 0.65, 1.0); MOON.rotation_euler = (math.radians(50), 0, math.radians(140)); MOON.data.angle = math.radians(2)
bpy.ops.object.camera_add(); CAM = bpy.context.object; sc.camera = CAM
CAM.data.dof.use_dof = True; CAM.data.dof.aperture_fstop = 4.0; CAM.data.sensor_width = 30; CAM.data.sensor_fit = 'HORIZONTAL'; CAM.data.clip_end = 3000

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.05
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2; sc.cycles.transparent_max_bounces = 8
try: sc.cycles.use_light_tree = False
except Exception: pass
sc.cycles.sample_clamp_indirect = 8.0
sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y = RES; sc.render.fps = FPS
sc.view_settings.view_transform = arg('--vt', 'AgX')
try: sc.view_settings.look = arg('--look', 'AgX - Medium High Contrast')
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

E = {}
E['panels'] = W('panels', 3); E['barely'] = W('barely', 3); E['tilts'] = W('tilts', 5); E['jumps'] = W('jumps', 5)
E['tree'] = W('tree', 6); E['shadow'] = W('shadow', 6); E['drops'] = W('drops', 6); E['trims'] = W('trims', 7); E['moves'] = W('moves', 7)
E['lights8'] = W('lights', 8); E['sets'] = W('sets', 8); E['dark'] = W('dark', 8)
E['bank'] = W('bank', 9); E['night'] = W('night', 9); E['sunny'] = W('sunny', 10); E['overcharge'] = W('overcharge', 10); E['overheat'] = W('overheat', 10)
E['controller'] = W('controller', 11); E['stops'] = W('stops', 11); E['fridge'] = W('fridge', 12); E['inverter'] = W('inverter', 13); E['socket'] = W('socket', 13)
E['winter'] = W('winter', 14); E['low'] = W('low', 14); E['generator'] = W('generator', 15); E['congrats'] = W('Congratulations', 16)

def state(t):
    s = {}
    s['roofp'] = [ss(E['panels'] - 0.3 + 0.35 * k, E['panels'] + 0.35 + 0.35 * k, t) for k in range(3)]
    s['roof_on'] = E['panels'] - 0.3 <= t < E['moves'] + 0.2
    s['tilt'] = ss(E['tilts'], E['tilts'] + 1.4, t)
    s['rack'] = [ss(E['moves'] - 0.1 + 0.3 * k, E['moves'] + 0.6 + 0.3 * k, t) for k in range(3)]
    s['rack_on'] = t >= E['moves'] - 0.6
    s['cut'] = t >= E['trims'] + 0.2
    s['batt'] = [ss(E['bank'] - 0.2 + 0.25 * k, E['bank'] + 0.35 + 0.25 * k, t) for k in range(4)]
    s['ctrl'] = ss(E['controller'] - 0.3, E['controller'] + 0.35, t)
    s['inv'] = ss(E['inverter'] - 0.3, E['inverter'] + 0.35, t)
    s['gen'] = ss(E['generator'] - 0.35, E['generator'] + 0.3, t)
    s['heat'] = ss(E['overcharge'] - 0.2, E['overheat'] + 0.6, t) * (1 - ss(E['stops'] - 0.3, E['stops'] + 0.9, t))
    # time of day: day -> (tree afternoon sun swing) -> sunset -> night -> day ... winter overcast -> summer finale
    sunset = ss(E['sets'] - 1.8, E['sets'] + 0.4, t); night = ss(E['sets'] + 0.2, E['dark'] + 0.3, t) * (1 - ss(LS[10] - 0.05, LS[10] + 0.05, t))
    s['sunset'] = sunset * (1 - ss(LS[10] - 0.05, LS[10] + 0.05, t)); s['night'] = night
    s['winter'] = ss(LS[14] - 0.05, LS[14] + 0.05, t) * (1 - ss(LS[16] - 0.05, LS[16] + 0.05, t))
    s['swing'] = ss(E['tree'] - 0.3, E['shadow'] + 0.8, t) * (1 - ss(LS[8] - 0.05, LS[8] + 0.05, t))
    # cabin lights (power level)
    light = 0.0
    if E['barely'] <= t < LS[5]: light = 0.02 + 0.015 * math.sin(t * 19)
    if t >= E['jumps']: light = 1.0
    if t >= E['drops']: light = 0.25 + 0.75 * ss(E['moves'] + 0.6, E['moves'] + 1.4, t)
    if t >= LS[8]: light = 1.0
    if t >= E['dark'] - 0.15: light = 0.0
    if t >= E['night'] - 0.6: light = 1.0
    if LS[10] <= t < LS[13]: light = 0.6
    if t >= E['socket'] - 0.4: light = 1.0
    if LS[14] <= t < LS[15]: light = 0.6 * (1 - ss(E['low'] - 0.4, E['low'] + 0.4, t)) + 0.08
    if t >= E['generator']: light = 1.0
    s['light'] = light
    s['work'] = 1.0 if (LS[9] <= t < LS[10]) else 0.0
    s['bled'] = (0.5 + 0.5 * math.sin(t * 12)) if (s['heat'] > 0.3 or (E['low'] - 0.3 <= t < E['generator'])) else 0.0
    s['genrun'] = t >= E['generator'] + 0.4 and t < LS[16]
    s['snow'] = 0.8 * s['winter']
    return s

# ---------- shots ----------
# (t0, t1, cam_from, cam_to, tgt_from, tgt_to, lens, robot_spec, extra)
#   robot_spec: ((x, y[, z]), yaw: 'cam' | (x, y) | degrees, action[, action2, t_switch]) or ('walk', (x, y), (x2, y2)) or None
ZR = zroof(0.4)
SHOTS = [
 (0.0, LS[1], (-12, -24, 15), (-8, -17.5, 7.5), (1.5, -1.5, 1.5), (0.5, -1.5, 1.8), 28, ((-0.9, -4.9), 'cam', 'Idle'), {}),
 (LS[1], LS[2], (3.8, -12.5, 1.5), (2.6, -9.8, 1.6), (-0.2, -2.5, 1.7), (-0.2, -2.5, 1.75), 32, None, {}),
 (LS[2], LS[3], (-0.2, -8.6, 0.45), (-0.4, -8.2, 0.55), (-0.9, -4.6, 1.9), (-0.6, -2.0, 3.9), 22, ((-0.9, -5.2), (-0.2, -0.5), 'Idle', 'Yes', W('looks', 2) + 0.4), {}),
 (LS[3], E['barely'] - 0.25, (-5.5, -8.0, 7.6), (-4.6, -7.0, 7.0), (0.0, -1.2, 3.2), (0.0, -1.0, 3.1), 30, ((2.3, 0.6, ZR - 0.06), (0.0, -1.5), 'Punch'), {}),
 (E['barely'] - 0.25, LS[4], (2.6, -8.0, 1.5), (2.3, -7.3, 1.55), (0.6, -2.5, 1.8), (0.6, -2.5, 1.8), 30, ((2.4, -4.9), (1.35, -2.5), 'No'), {}),
 (LS[4], LS[5] + 2.3, (-9.0, -1.0, 4.3), (-8.4, -2.0, 4.6), (0.0, -1.6, 3.4), (0.0, -1.8, 3.5), 32, ((2.4, 0.8, ZR - 0.08), 'cam', 'No', 'ThumbsUp', E['jumps'] + 0.2), {}),
 (LS[5] + 2.3, LS[6], (-3.5, -10.5, 1.8), (-2.8, -9.5, 1.9), (0.5, -2.5, 1.9), (0.5, -2.5, 2.0), 30, None, {}),
 (LS[6], LS[7], (6.5, -17.0, 6.0), (5.5, -15.5, 6.8), (-4.0, -3.0, 4.5), (-2.0, -1.0, 3.2), 24, None, {}),
 (LS[7], E['moves'] - 0.15, (-2.6, -9.6, 2.2), (-3.0, -9.0, 2.0), (-6.4, -4.2, 0.6), (-6.4, -4.2, 0.6), 30, ((-5.0, -5.8), (-6.4, -4.0), 'Punch'), {}),
 (E['moves'] - 0.15, LS[8], (12.0, -14.2, 2.0), (12.8, -12.8, 2.0), (8.5, -7.6, 1.0), (8.5, -7.6, 1.0), 30, ((6.3, -8.9), 'cam', 'Idle', 'ThumbsUp', W('full', 7)), {}),
 (LS[8], LS[9], (-7.5, -13.5, 1.7), (-5.5, -11.0, 1.8), (0.3, -1.5, 1.8), (0.6, -1.5, 1.9), 28, ((-1.6, -5.4), 'cam', 'Idle'), {}),
 (LS[9], E['night'] - 1.3, (4.35, -2.6, 1.15), (4.25, -2.1, 1.0), (4.2, 1.1, 0.4), (4.2, 1.1, 0.4), 30, None, {}),
 (E['night'] - 1.3, LS[10], (-6.0, -12.5, 1.5), (-4.6, -10.8, 1.6), (0.5, -2.0, 2.0), (0.5, -2.0, 2.0), 28, None, {}),
 (LS[10], W('batteries', 10) - 0.2, (5.5, -14.5, 1.3), (6.5, -13.5, 1.4), (8.5, -7.5, 1.3), (8.5, -7.5, 1.3), 30, None, {}),
 (W('batteries', 10) - 0.2, LS[11], (4.75, -1.2, 0.85), (4.5, -0.85, 0.75), (4.1, 1.12, 0.35), (4.1, 1.12, 0.35), 30, None, {}),
 (LS[11], LS[12], (CCX - 0.15, -0.35, 1.7), (CCX - 0.1, -0.05, 1.68), (CCX, CCY, CCZ - 0.15), (CCX, CCY, CCZ - 0.1), 34, None, {}),
 (LS[12], LS[13], (-2.2, -8.0, 1.45), (-1.7, -7.1, 1.45), (-0.6, -2.7, 1.7), (-0.6, -2.7, 1.7), 30, ((-0.9, -3.4, 0.42), 'cam', 'No'), {}),
 (LS[13], E['socket'] - 1.6, (IVX + 0.5, -0.55, 1.62), (IVX + 0.35, -0.25, 1.62), (IVX - 0.3, IVY, IVZ - 0.05), (IVX - 0.25, IVY, IVZ - 0.05), 32, None, {}),
 (E['socket'] - 1.6, LS[14], (1.5, -7.2, 1.5), (1.0, -6.6, 1.55), (-0.25, -2.7, 2.0), (-0.25, -2.7, 2.0), 32, ((0.9, -3.5, 0.42), 'cam', 'ThumbsUp'), {}),
 (LS[14], E['low'] - 0.6, (-13.0, -17.5, 4.2), (-11.0, -15.5, 3.8), (2.0, -2.0, 1.5), (2.5, -2.0, 1.4), 28, None, {}),
 (E['low'] - 0.6, LS[15], (4.6, -1.0, 0.8), (4.45, -0.8, 0.75), (4.0, 1.12, 0.35), (4.0, 1.12, 0.35), 30, None, {}),
 (LS[15], LS[16], (9.6, -3.9, 1.4), (8.9, -3.3, 1.25), (6.25, -0.55, 0.4), (6.25, -0.55, 0.45), 30, ((8.0, -0.4), (6.25, -0.55), 'Idle', 'Yes', E['generator'] + 0.5), {}),
 (LS[16], DUR + 0.1, (-7.0, -17.0, 5.0), (-11.0, -21.5, 13.0), (3.0, -3.0, 1.3), (3.0, -3.5, 0.8), 26, ((0.4, -5.0), 'cam', 'Wave'), {}),
]
ACT = {a.name: a for a in bpy.data.actions}
def set_robot(spec, t, t0, t1):
    if spec is None: vis(ROBOT, False); return
    vis(ROBOT, True)
    if spec[0] == 'walk':
        _, a, b = spec; u = (t - t0) / (t1 - t0); x = a[0] + (b[0] - a[0]) * u; y = a[1] + (b[1] - a[1]) * u
        ROBOT.location = (x, y, 0.0); yaw = math.degrees(math.atan2(b[0] - a[0], -(b[1] - a[1]))); action = 'Walking'; t_act = t - t0
    else:
        pos, yaw, action = spec[0], spec[1], spec[2]; t_act = t - t0
        if len(spec) > 3 and t >= spec[4]: action = spec[3]; t_act = t - spec[4]
        z = pos[2] if len(pos) > 2 else 0.0
        ROBOT.location = (pos[0], pos[1], z)
        if yaw == 'cam' or isinstance(yaw, tuple):
            q = CAM.location if yaw == 'cam' else Vector((*yaw, 0)); yaw = math.degrees(math.atan2(q[0] - pos[0], -(q[1] - pos[1])))
    ROBOT.rotation_euler = (ROBOT.rotation_euler[0], ROBOT.rotation_euler[1], math.radians(yaw))
    a = ACT.get(action) or ACT['Idle']
    ARM.animation_data.action = a
    try:
        if a.slots: ARM.animation_data.action_slot = a.slots[0]
    except Exception: pass
    f0, f1 = a.frame_range; L = max(1.0, f1 - f0)
    loop = action in ('Idle', 'Walking', 'Running', 'Dance', 'Standing', 'Punch')
    f = t_act * 24.0
    f = f0 + (f % L if loop else min(f, L))
    sc.frame_set(int(f), subframe=f - int(f))

SNOWMATS = [m for m in bpy.data.materials if m.use_nodes and 'snow' in m.node_tree.nodes]
def place_leg(leg, p_world, zbase):
    top = p_world; h = max(0.01, top.z - zbase)
    leg.location = (top.x, top.y, zbase + h / 2); leg.scale = (1, 1, h)
def apply(t):
    s = state(t)
    shot = [S for S in SHOTS if S[0] <= t < S[1]] or [SHOTS[-1]]; S = shot[0]
    t0, t1, ca, cb, ta, tb, lens = S[:7]; u = ss(t0, t1, t) * 0.8 + (t - t0) / (t1 - t0) * 0.2
    c = Vector(lerp(ca, cb, u)); tg = Vector(lerp(ta, tb, u))
    CAM.location = c; CAM.rotation_euler = (tg - c).to_track_quat('-Z', 'Y').to_euler(); CAM.data.lens = lens
    CAM.data.dof.focus_distance = (tg - c).length
    CAM.data.dof.aperture_fstop = 2.8 if (tg - c).length < 4 else 5.6
    # roof panels: drop in, then tilt toward the south on legs
    bpy.context.view_layer.update()
    for k, p in enumerate(ROOFP):
        on = s['roof_on'] and s['roofp'][k] > 0
        vis(p, on); x = -1.15 + k * 1.15; y = -2.2
        p.location = (x, y, zroof(y) + 0.05 + 1.2 * (1 - s['roofp'][k]))
        ang = -ROOF_ANG + (ROOF_ANG + math.radians(32)) * s['tilt']
        p.rotation_euler = (ang, 0, 0)
        legs = ROOFLEGS[k]
        for j, dx in enumerate((-0.4, 0.4)):
            q = Vector((x + dx, y + PL * 0.9 * math.cos(ang), p.location.z + PL * 0.9 * math.sin(ang) - 0.01))
            place_leg(legs[j], q, zroof(q.y)); legs[j].hide_render = not (on and s['tilt'] > 0.05)
    for k, p in enumerate(RACKP):
        vis(p, s['rack_on'] and s['rack'][k] > 0); p.location = (7.35 + k * 1.08, RACK_Y, RACK_Z + 1.5 * (1 - s['rack'][k]))
    visl(RACKPARTS, s['rack_on']); vis(RACK_CABLE, s['rack_on'] and t >= E['moves'] + 1.0)
    vis(ROOF_CABLE, s['roof_on'] and t >= E['barely'] - 0.3)
    visl(CUT, s['cut'])
    for k, b in enumerate(BATTS):
        vis(b, s['batt'][k] > 0); b.location.z = 0.2 + 0.8 * (1 - s['batt'][k])
    visl(BLINKS, s['batt'][3] >= 1); BLED.hide_render = not (s['batt'][0] >= 1)
    emis(M['ledr'], 6.0 * s['bled'])
    emis(M['battcase'], 0.18 * s['heat'] * (0.85 + 0.15 * math.sin(t * 9)))
    vis(CTRL, s['ctrl'] > 0); CTRL.location = (CCX, CCY - 0.6 * (1 - s['ctrl']), CCZ)
    visl(CC_CABLES, s['ctrl'] >= 1)
    vis(INV, s['inv'] > 0); INV.location = (IVX, IVY - 0.6 * (1 - s['inv']), IVZ)
    visl(INV_CABLES, s['inv'] >= 1)
    emis(M['lcd'], 3.0 if (s['ctrl'] > 0.5 or s['inv'] > 0.5) else 0.0); emis(M['ledg'], 4.0 if s['ctrl'] > 0.5 else 0.0)
    gen_on = s['gen'] > 0
    for o in GEN:
        o.hide_render = not gen_on
    for o in CAN: o.hide_render = not gen_on
    GEN_CABLE.hide_render = not (s['gen'] >= 1)
    if gen_on:
        jig = 0.004 * math.sin(t * 90) if s['genrun'] else 0.0
        base = Matrix.Translation(Vector((6.25, -0.55, 0.9 * (1 - s['gen']) + abs(jig))))
        for o, src in zip(GEN, LIBS['portable_generator'][1]):
            o.matrix_world = base @ Matrix.Rotation(-0.25, 4, 'Z') @ src.matrix_world
    # lights
    L = s['light']
    emis(M['glass'], 2.2 * L * (1 + 3.0 * s['night'])); INTERIOR.data.energy = 120 * L
    emis(LANTERN_MAT, 25 * L * (0.4 + 0.6 * max(s['night'], s['winter']))); PORCH.data.energy = 12 * L * (0.3 + 0.7 * max(s['night'], s['winter']))
    WORK.data.energy = 18 * s['work']; emis(WORKLIGHT_MAT, 30 * s['work'])
    LEANFILL.data.energy = 70 * (1 - s['night']) if S[8].get('fill', True) else 0
    # sun / sky
    rz = math.radians(18 + (-76) * s['swing'])
    rx = math.radians(42 + 5 * s['swing'] + 40 * s['sunset'])
    SUN.rotation_euler = (rx, 0, rz)
    day = 1 - s['night']
    SUN.data.energy = 3.2 * day * (1 - 0.7 * s['sunset']) * (1 - 0.9 * s['winter'])
    SUN.data.color = lerp((1.0, 0.93, 0.82), (1.0, 0.55, 0.28), s['sunset'])
    MOON.data.energy = 0.45 * s['night']
    nt = wd.node_tree.nodes
    nt['winter'].inputs['Factor'].default_value = s['winter']
    lt = lerp((1, 1, 1), (1.0, 0.7, 0.5), s['sunset']); lt = lerp(lt, (0.012, 0.016, 0.035), s['night'])
    nt['ltint'].inputs['B'].default_value = (*lt, 1)
    bt = lerp((1, 1, 1), (0.9, 0.62, 0.45), s['sunset']); bt = lerp(bt, (0.008, 0.012, 0.03), s['night']); bt = lerp(bt, (0.7, 0.74, 0.8), s['winter'])
    nt['bgtint'].inputs['B'].default_value = (*bt, 1)
    nt['bgsat'].inputs['Saturation'].default_value = 1.0 - 0.75 * s['winter']
    BG.inputs['Strength'].default_value = 1.0 + 0.3 * s['winter']
    for m in SNOWMATS: m.node_tree.nodes['snow'].outputs[0].default_value = s['snow']
    M['groundmat'].node_tree.nodes['snow'].outputs[0].default_value = s['snow']
    sc.view_settings.exposure = float(arg('--ev', 0.0)) + 1.2 * s['night'] + 0.2 * s['winter']
    set_robot(S[7], t, t0, t1)
    return S

ANCHORS = {'PANELS': (8.5, -7.3, 1.6), 'BATTERIES': (4.2, 1.1, 0.4), 'CONTROLLER': (CCX, CCY, CCZ), 'INVERTER': (IVX, IVY, IVZ), 'GENERATOR': (6.25, -0.55, 0.6)}
def projected(names_pts):
    out = {}
    for k, p in names_pts.items():
        v = world_to_camera_view(sc, CAM, Vector(p)); out[k] = (round(v.x, 4), round(1 - v.y, 4), v.z > 0)
    return out

if __name__ == '__main__':
    stills = arg('--still')
    if '--anchors' in argv:
        A = []
        for f in range(int(LS[16] * FPS), int(DUR * FPS) + 1):
            apply(f / FPS); bpy.context.view_layer.update(); A.append({'t': f / FPS, 'p': projected(ANCHORS)})
        json.dump(A, open(os.path.join(PROJ, 'build', 'anchors.json'), 'w')); print('anchors', len(A)); sys.exit(0)
    times = [float(x) for x in stills.split(',')] if stills else [f / FPS for f in range(int(arg('--start', 0)), min(int(arg('--end', 99999)), int(DUR * FPS)))]
    for t in times:
        fn = os.path.join(OUT if not stills else os.path.join(PROJ, 'build', 'bstills'), ('s_%06.2f.png' % t) if stills else ('f_%05d.png' % round(t * FPS)))
        os.makedirs(os.path.dirname(fn), exist_ok=True)
        if not stills and os.path.exists(fn): continue
        apply(t); sc.render.filepath = fn
        bpy.ops.render.render(write_still=True)
        print('frame', fn, flush=True)
