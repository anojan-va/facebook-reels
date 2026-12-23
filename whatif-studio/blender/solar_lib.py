# One-time: import the Poly Haven glTF models, drop heavy unused variants, save a compact library .blend.
import bpy, os
PH = '/home/user/whatif-studio/blender/assets/ph'
DROP = {'pine_tree_01': ['_b_LOD0', '_c_LOD0'], 'fir_tree_01': ['_c_LOD0'], 'pine_sapling_medium': ['_a_LOD0', '_b_LOD0']}
NAMES = ['pine_tree_01', 'fir_tree_01', 'fir_sapling', 'pine_sapling_medium', 'tree_stump_01', 'shrub_02', 'grass_medium_01', 'grass_medium_02',
         'boulder_01', 'rock_moss_set_01', 'portable_generator', 'metal_jerrycan', 'Lantern_01', 'wooden_crate_01', 'hatchet', 'power_box_01',
         'wooden_barrels_01', 'dead_tree_trunk']
bpy.ops.wm.read_factory_settings(use_empty=True)
for name in NAMES:
    before = set(bpy.data.objects.keys())
    bpy.ops.import_scene.gltf(filepath=os.path.join(PH, 'mod', name, name + '.gltf'))
    objs = [bpy.data.objects[k] for k in bpy.data.objects.keys() if k not in before]
    drop = [o for o in objs if any(d in o.name for d in DROP.get(name, []))]
    for o in drop:
        me = o.data; bpy.data.objects.remove(o)
        if me and me.users == 0: bpy.data.meshes.remove(me)
    objs = [o for o in objs if o not in drop]
    coll = bpy.data.collections.new('LIB_' + name); bpy.context.scene.collection.children.link(coll)
    for o in objs:
        for c in list(o.users_collection): c.objects.unlink(o)
        coll.objects.link(o)
    bpy.ops.outliner.orphans_purge(do_recursive=True) if False else None
    print('lib', name, len(objs), flush=True)
for im in bpy.data.images:
    if im.filepath: im.filepath = bpy.path.abspath(im.filepath)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(PH, 'lib.blend'), compress=False)
print('saved')
