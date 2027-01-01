// Dujiangyan — river flows from -z to +z (water y=WL). Fish-mouth island x -2..6 from z=-40 splits it: inner channel (west, x -20..-2) and outer (east, x 6..30).
// Mountain west of the inner channel; the Bottle-Neck cut (x -60..-20, z 14..26) is opened on lines 7-9 with fire + cold water; farms further west (x<-60).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView } from '/library/kit110.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['rock_wall_10', 'leafy_grass', 'forest_ground_04', 'stone_wall', 'dry_ground_rocks'], mod: ['shrub_03', 'shrub_04', 'wooden_bucket_02', 'boulder_01'] });
const WL = 0.6;

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.0, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 8, radius: 420, tint: '#8a8070' },
  build(W) {
    const r = rngf(118), rock = W.pbr('rock_wall_10', { rep: 22, tint: '#7a7a6a' }), grass = flat(W.pbr('leafy_grass', { rep: 12, tint: '#7a9a52' })), stone = W.pbr('stone_wall', { rep: 2, tint: '#a89c88' });
    const wm = (w, d, x, z) => { const p = W.add(W.pool(w, d, '#5a7a6a', 0.92, 8)); p.position.set(x, WL, z); return p; };
    W.wMain = wm(50, 170, 5, -125); W.wOut = wm(24, 250, 18, 85); W.wIn = wm(18, 60, -11, -10); W.wNeck = wm(42, 12, -39, 20); W.wFarm = wm(8, 200, -64, 20);
    W.wFarm.visible = false;
    // banks: east bank + mountain west
    W.add(W.box(300, 4, 500, grass, 180, 2, 0, 0.5));
    W.add(W.box(40, 24, 150, rock, -40, 12, -85, 1)); W.add(W.box(40, 22, 24, rock, -40, 11, 2, 1)); W.add(W.box(40, 20, 60, rock, -40, 10, 56, 1));
    const hillM = flat(W.pbr('leafy_grass', { rep: 14, tint: '#5a7a42' })); [[-42, 24, -120, 30], [-44, 22, -60, 26], [-40, 20, 60, 24], [-46, 22, 0, 18]].forEach(([x, y, z, rr]) => { const g = new THREE.IcosahedronGeometry(rr, 4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const n = 1 + 0.18 * Math.sin(v.x * 0.3 + v.z * 0.2) * Math.cos(v.y * 0.25 + v.x * 0.1); p.setXYZ(i, v.x * n, v.y * n * 0.55, v.z * n); } g.computeVertexNormals(); const m = new THREE.Mesh(g, hillM); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; W.add(m); });
    W.neckRock = [...Array(6)].map((_, i) => W.add(W.box(7, 18, 12, rock, -23.5 - i * 7, 9, 20, 0.5)));
    W.add(W.box(20, 4, 200, grass, -30, 2, 160, 0.4));
    // farmland west
    W.add(W.box(300, 0.4, 500, grass, -210, 0.2, 0, 0.1));
    W.fields = []; for (let i = 0; i < 10; i++) { const f = W.add(W.box(30, 0.08, 16, flat(W.pbr('leafy_grass', { rep: 8, tint: ['#8aaa4a', '#6a9a3a', '#a8b050', '#5a8a3a'][i % 4] })), -90 - (i % 2) * 34, 0.45, -60 + Math.floor(i / 2) * 22, 0.01)); W.fields.push(f); }
    W.ditches = [...Array(5)].map((_, i) => { const d = W.add(W.pool(70, 1.5, '#5a8aa0', 0.9, 2)); d.position.set(-100, 0.48, -49 + i * 22); return d; });
    // fish-mouth island (with the low spillway weir gap at z -6..6)
    const isl = (z0, z1) => W.add(W.box(8, 2.2, z1 - z0, stone, 2, 1.1, (z0 + z1) / 2, 0.3));
    isl(-40, -6); isl(6, 14); W.weir = W.add(W.box(8, 0.9, 12, stone, 2, 0.45, 0, 0.05));
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 2.2, 3), stone); nose.rotation.y = Math.PI / 2 + Math.PI / 6; nose.scale.z = 2.4; nose.position.set(2, 1.1, -42); W.add(nose); W.islandParts = [nose];
    for (let i = 0; i < 24; i++) W.place(i % 2 ? 'shrub_03' : 'shrub_04', -40 + r() * 30, -150 + r() * 200, 4 + r() * 3, r() * 6, 24);
    for (let i = 0; i < 20; i++) W.place('shrub_04', 40 + r() * 80, -150 + r() * 300, 4 + r() * 3, r() * 6, 4);
    // flows
    W.fIn = [-15, -10, -6].map(x => W.add(W.flow([[x + 10, WL + 0.3, -80], [x, WL + 0.3, -40], [x, WL + 0.3, 12], [-24, WL + 0.3, 20], [-60, WL + 0.3, 20]], '#cfefff', 0.35, 14)));
    W.fOut = [12, 18, 24].map(x => W.add(W.flow([[x - 4, WL + 0.3, -80], [x, WL + 0.3, -40], [x, WL + 0.3, 100]], '#cfefff', 0.35, 14)));
    W.fWeir = [-3, 0, 3].map(z => W.add(W.flow([[-8, WL + 0.6, z], [2, 1.3, z], [10, WL + 0.4, z + 3]], '#ffe07a', 0.3, 4)));
    W.fNeck = W.add(W.flow([[-15, WL + 0.5, 20], [-62, WL + 0.5, 20]], '#ffd24a', 0.6, 6));
    // fire + splash at the rock face during line 8
    W.fires = [0, 1, 2].map(i => W.fire(-18.6, 1.0, 16 + i * 4, 1.2, 14, 7 + i)); W.steam = W.smoke(-18.5, 2, 20, 2.2, 12, 0xdedede, 9);
    W.cracks = [...Array(8)].map((_, i) => { const c = W.line([-19.9, 2 + i * 1.6, 14.5 + (i % 3) * 3], [-19.9, 3.4 + i * 1.6, 17 + (i % 3) * 3], 0.06, W.mat.black); W.add(c); return c; });
    W.bucket = W.place('wooden_bucket_02', -17, 14, 1, 0, 0); W.bucket.visible = false;
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    // line 0: summer flood then winter low
    const lvl = t < LS[1] ? lerp(2.6, 0.3, sm(pr(t, Wt('dries', 0) - 0.5, LS[1]))) : t > LS[5] && t < LS[6] ? 1.6 : WL;
    [W.wMain, W.wOut, W.wIn, W.wNeck].forEach(p => p.position.y = lvl);
    W.islandParts.forEach(p => p.visible = t > LS[2] - 0.2); W.weir.visible = t > LS[10] - 0.3;
    W.wIn.visible = t > LS[2]; W.wNeck.visible = t > LS[8] + 2; W.wFarm.visible = false;
    const winter = t > LS[4] && t < LS[5], flood = t > LS[5] && t < LS[6];
    W.fIn.forEach((f, i) => { fl(f, (t > LS[3] && t < LS[4]) || (winter) || (flood && i === 0) || t > LS[9] && t < LS[10], 6); });
    W.fOut.forEach((f, i) => fl(f, (t > LS[3] && t < LS[4]) || (winter && i === 0) || flood, flood ? 10 : 6));
    W.fWeir.forEach(f => fl(f, t > LS[10] + 0.3 && t < LS[11], 4)); fl(W.fNeck, t > LS[9] + 0.3 && t < LS[10], 6);
    // cutting the neck: rock blocks removed one by one during lines 8-9
    const ck = pr(t, LS[8], LS[9] - 0.3); W.neckRock.forEach((b, i) => b.visible = ck < (i + 1) / 6);
    const fire = t > LS[7] && t < Wt('splashes', 7); W.fires.forEach(f => f.userData.update(t, fire ? 1 : 0)); W.steam.userData.update(t, t > Wt('splashes', 7) && t < LS[8] + 2 ? 1 : 0, 6);
    W.cracks.forEach((c, i) => c.visible = t > Wt('cracks', 7) + i * 0.1 && t < LS[8] + 1);
    const grow = sm(pr(t, LS[9] + 1, LS[12])); W.fields.forEach(f => f.scale.y = 1 + grow * 3); W.ditches.forEach(d => d.visible = t > LS[9] + 1);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [60, 50, -140], cam2: [56, 48, -130], look: [-20, 0, 0], fov: 56, shadow: 150, focus: [-20, 0, -20] });
    const c1 = [46, 6.4, -50], a1 = inView(c1, [0, 1, -20], 6, 4, 0.6);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.5, c1[1] + 0.2, c1[2] - 0.6], look: [0, 1, -20], fov: 54, shadow: 30, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[1.2, 'Yes']] } });
    sh(L(2), L(3), { cam: [30, 20, -80], cam2: [26, 18, -72], look: [2, 1, -38], fov: 54, shadow: 60, focus: [2, 1, -38] });
    sh(L(3), L(4), { cam: [50, 40, -70], cam2: [46, 42, -64], look: [0, 0, -10], fov: 56, shadow: 100, focus: [0, 0, -10] });
    sh(L(4), L(5), { cam: [-10, 50, -90], cam2: [-8, 48, -82], look: [-8, 0, -10], fov: 56, shadow: 100, focus: [-8, 0, -10] });
    sh(L(5), L(6), { cam: [40, 30, -100], cam2: [40, 30, -92], look: [10, 0, -10], fov: 56, shadow: 100, focus: [10, 0, -10] });
    const c7 = [2, 4.4, -26], a7 = inView(c7, [-30, 8, 20], 5, 2.2, 0.4);
    sh(L(6), L(7), { cam: c7, cam2: [c7[0] + 0.4, c7[1], c7[2] - 0.4], look: [-30, 8, 20], fov: 54, shadow: 30, focus: a7, robot: { at: a7, ry: face(a7, c7), anim: 'Idle', seq: [[1.2, 'No']] } });
    sh(L(7), L(8), { cam: [-6, 6, 30], cam2: [-7, 6, 28], look: [-22, 4, 18], fov: 54, shadow: 25, focus: [-22, 4, 18] });
    sh(L(8), L(9), { cam: [10, 34, 50], cam2: [6, 32, 46], look: [-38, 4, 20], fov: 56, shadow: 80, focus: [-38, 4, 20] });
    sh(L(9), L(10), { cam: [0, 40, 50], cam2: [-4, 38, 46], look: [-40, 0, 20], fov: 56, shadow: 80, focus: [-40, 0, 20] });
    sh(L(10), L(11), { cam: [26, 14, 22], cam2: [24, 13, 18], look: [2, 1, 0], fov: 54, shadow: 40, focus: [2, 1, 0] });
    sh(L(11), L(12), { cam: [-40, 60, -100], cam2: [-50, 58, -90], look: [-80, 0, 0], fov: 56, shadow: 150, focus: [-80, 0, 0] });
    const cF = [-84, 2.6, 17], aF = inView(cF, [-20, 4, 20], 6, 0.4, -1.8);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 0.8, cF[1] + 0.3, cF[2] + 0.8], look: [-20, 4, 20], fov: 60, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['floods', 0, 'FLOODS IN SUMMER, DRY IN WINTER', 'p'], ['dam', 1, 'NO DAM ALLOWED', 'n'], ['fish', 2, "A 'FISH MOUTH' ISLAND", 'n'], ['splits', 3, 'INNER + OUTER CHANNEL', 'n'], ['winter', 4, 'WINTER: WATER TO THE FARMS', 'ok'],
    ['floods', 5, 'FLOODS: WATER TURNS AWAY', 'ok'], ['mountain', 6, 'A CHANNEL THROUGH A MOUNTAIN', 'n'], ['explosives', 6, 'NO EXPLOSIVES', 'p'], ['fire', 7, 'FIRE, THEN COLD WATER', 'n'], ['bottle', 8, "THE 'BOTTLE NECK'", 'ok'], ['squeeze', 9, 'ONLY SO MUCH GETS THROUGH', 'ok'],
    ['spills', 10, 'SPILLS EXTRA WATER + SAND', 'ok'], ['thousand', 11, '2,000+ YEARS LATER', 'ok'], ['dujiangyan', 12, 'DUJIANGYAN', 'ok']],
  pins: [],
}, AS);
