import sys, runpy, json
sys.argv = ['x', '--', '--project', 'projects/hydro-pilot']
g = runpy.run_path('blender/hydro_scene.py', run_name='lib')
import bpy
IX, RY, RW, SX, SY, gf = g['IX'], g['RY'], g['RW'], g['SX'], g['SY'], g['g']
pts = {'INTAKE': (IX, RY + RW + 1.0, gf(IX) + 0.8), 'PIPE': (25, RY + RW + 3.6, gf(25) + 0.9), 'TURBINE': (SX, SY, 2.6), 'HOME': (0, 7, 5.4)}
t0 = g['SHOTS'][-1][0]; out = {}
f = int(t0 * 24)
while f / 24 < g['DUR']:
    g['apply'](f / 24); bpy.context.view_layer.update(); out[f] = g['projected'](pts); f += 1
json.dump(out, open('projects/hydro-pilot/build/anchors.json', 'w'))
print('anchors', len(out))
