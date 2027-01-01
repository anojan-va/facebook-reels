// Floating (amphibious) house. Land top y=LY with a pit (PW x PD) at the origin; river along x at z<-24. Hollow concrete base sits in the pit;
// 4 steel guide posts; flexible coiled pipes. Flood water level WL(t) rises on lines 7-8 (house floats up), falls on line 10, rises again line 11-12.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['leafy_grass', 'dirty_concrete', 'white_plaster_02', 'corrugated_iron_02', 'weathered_brown_planks', 'forest_ground_04'], mod: ['shrub_03', 'shrub_04', 'potted_plant_02', 'wooden_crate_01'] });
const LY = 1.5, PW = 13, PD = 15, BH = 1.4, DRAFT = 0.9, WMAX = 3.6;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'forest_ground_04', rep: 4, radius: 420, tint: '#7a6a52' },
  build(W) {
    const r = rngf(125), grass = flat(W.pbr('leafy_grass', { rep: 6, tint: '#7a9a52' })), conc = W.pbr('dirty_concrete', { rep: 2 });
    // land blocks around the pit and the river channel
    const land = (x0, x1, z0, z1) => W.add(W.box(x1 - x0, LY, z1 - z0, grass, (x0 + x1) / 2, LY / 2, (z0 + z1) / 2, 0.05));
    land(-200, -PW / 2, -24, 200); land(PW / 2, 200, -24, 200); land(-PW / 2, PW / 2, PD / 2, 200); land(-PW / 2, PW / 2, -24, -PD / 2); land(-200, 200, -300, -62);
    W.add(W.box(PW, 0.1, PD, conc, 0, 0.05, 0, 0.01));
    W.river = W.add(W.pool(400, 38, '#4a6a62', 0.93, 20)); W.river.position.set(0, 0.35, -43);
    W.flood = W.add(W.pool(500, 500, '#5a6a5a', 0.9, 24)); W.flood.userData.flowDir = [0.08, 0.02];
    for (let i = 0; i < 30; i++) { const x = -90 + r() * 180, z = -20 + r() * 110; if (Math.abs(x) < 14 && z < 16) continue; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 2 + r() * 3, r() * 6, LY); }
    for (let i = 0; i < 6; i++) { const h = 7 + r() * 3; W.add(W.box(9, h, 9, W.pbr('white_plaster_02', { rep: 3, tint: ['#d8c8b0', '#c8d0d8', '#e0d8c8'][i % 3] }), -60 + i * 24, LY + h / 2 - 1.5, 44 + (i % 2) * 14, 0.1)); }
    // the house group (moves with the water)
    W.H = new THREE.Group(); W.add(W.H);
    W.base = W.box(11, BH, 13, conc, 0, BH / 2, 0, 0.1); W.H.add(W.base);
    W.baseT = new THREE.Group(); W.H.add(W.baseT); W.baseT.add(W.box(11.02, BH, 13.02, seeThrough(0xbab6ae, 0.25), 0, BH / 2, 0, 0.1)); W.baseT.add(W.box(10, 0.1, 12, seeThrough(0x9ad8ff, 0.5), 0, 0.2, 0, 0.01));
    W.house = new THREE.Group(); W.H.add(W.house);
    const wall = W.pbr('white_plaster_02', { rep: 2, tint: '#f0ece2' }), floorM = W.pbr('weathered_brown_planks', { rep: 2 });
    W.house.add(W.box(10, 0.2, 12, floorM, 0, BH + 0.1, 0, 0.02));
    W.wallFront = W.box(10, 3, 0.25, wall, 0, BH + 1.7, 5.9, 0.03); W.house.add(W.wallFront);
    W.house.add(W.box(10, 3, 0.25, wall, 0, BH + 1.7, -5.9, 0.03)); [-4.9, 4.9].forEach(x => W.house.add(W.box(0.25, 3, 12, wall, x, BH + 1.7, 0, 0.03)));
    const glassM = M(0x2a3a48, 0.05, 0.6);
    W.winF = [[-2.8, 6.04], [2.8, 6.04]].map(([x, z]) => { const w = W.box(1.8, 1.3, 0.06, glassM, x, BH + 2.0, z, 0.01); W.house.add(w); return w; }); W.door = W.box(1.1, 2.2, 0.06, M(0x6a4a2a, 0.6), 0, BH + 1.3, 6.04, 0.01); W.house.add(W.door);
    [-6.04, 6.04].forEach(z => [-2.8, 2.8].forEach(x => { if (z > 0) return; W.house.add(W.box(1.8, 1.3, 0.06, glassM, x, BH + 2.0, z, 0.01)); })); [-5.04, 5.04].forEach(x => [-2.5, 2.5].forEach(z => W.house.add(W.box(0.06, 1.3, 1.8, glassM, x, BH + 2.0, z, 0.01))));
    const roofM = W.pbr('corrugated_iron_02', { rep: 1.5, tint: '#8a3a2a' });
    W.roof = new THREE.Group(); W.house.add(W.roof); [-1, 1].forEach(s => { const p = W.box(6.2, 0.15, 13, roofM, s * 2.7, BH + 4.55, 0, 0.02); p.rotation.z = -s * 0.5; W.roof.add(p); });
    const gable = new THREE.Shape(); gable.moveTo(-5, 0); gable.lineTo(5, 0); gable.lineTo(0, 2.6); gable.closePath(); [-5.9, 5.9].forEach(z => { const g = new THREE.Mesh(new THREE.ShapeGeometry(gable), wall); g.material.side = THREE.DoubleSide; g.position.set(0, BH + 3.2, z); W.roof.add(g); });
    W.porch = W.box(10, 0.15, 2.2, floorM, 0, BH + 0.08, 7.1, 0.02); W.house.add(W.porch);
    // interior furniture (visible in the cut-away)
    W.furn = new THREE.Group(); W.house.add(W.furn); W.furn.add(W.box(2.6, 0.8, 1.0, M(0x3a5a8a, 0.8), -2.5, BH + 0.6, 2, 0.15)); W.furn.add(W.box(1.6, 0.08, 1.0, W.mat.wood, 2.2, BH + 0.95, 1, 0.02));
    [[1.5, 0.6], [2.9, 0.6], [1.5, 1.4], [2.9, 1.4]].forEach(([x, z]) => W.furn.add(W.cyl(0.04, 0.04, 0.75, W.mat.dark, x, BH + 0.55, z, 6)));
    W.furn.add(W.box(2.0, 1.9, 0.6, W.mat.woodDark, -3, BH + 1.15, -5.2, 0.03)); W.furn.add(W.box(1.4, 0.8, 0.1, M(0x0a0a0a, 0.1, 0.5), 2.5, BH + 1.9, -5.7, 0.01));
    W.lamp = W.sph(0.22, glow(0xffe0a0, 2), 0, BH + 2.9, 0, 12); W.furn.add(W.lamp);
    W.house.traverse(m => { if (m.isMesh) m.castShadow = true; });
    // guide posts + collars (collars move with the house)
    W.posts = [[-6.0, -7.0], [6.0, -7.0], [-6.0, 7.0], [6.0, 7.0]].map(([x, z]) => { const p = W.cyl(0.25, 0.25, 12, W.mat.galv, x, 4, z, 16); W.add(p); p.castShadow = true; return p; });
    W.collars = [[-6.0, -7.0], [6.0, -7.0], [-6.0, 7.0], [6.0, 7.0]].map(([x, z]) => { const g = new THREE.Group(); W.H.add(g); g.add(W.cyl(0.45, 0.45, 0.6, W.mat.steel, x, BH - 0.3, z, 16)); g.add(W.box(Math.abs(x) - 5.5 + 0.2, 0.3, 0.3, W.mat.steel, Math.sign(x) * (5.5 + (Math.abs(x) - 5.5) / 2), BH - 0.3, z, 0.02)); return g; });
    // flexible pipes: coils from the pit wall to the base
    W.coils = [['#2a6ac8', -2.5], ['#d8a020', 0], ['#5a5a5a', 2.5]].map(([c, x]) => { const pts = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 10; pts.push([x + Math.cos(a) * 0.3, k / 60, -7.2 + Math.sin(a) * 0.3]); }
      const g = new THREE.Group(); g.position.y = 0.1; W.add(g); g.add(W.tube(pts, 0.07, M(new THREE.Color(c).getHex(), 0.5), 0.5)); return g; });
    W.fFlood = [-6, 0, 6].map(z => W.add(W.flow([[-60, 0, z * 3], [60, 0, z * 3]], '#ffffff', 0.09, 1.2)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray;
    // house appears line 2
    const hb = eo(pr(t, LS[2], LS[2] + 1.5)); W.H.visible = t > LS[2]; W.house.visible = t > LS[2] + 1.2; W.base.scale.y = Math.max(0.01, hb);
    W.posts.forEach((p, i) => { p.visible = t > LS[4] + i * 0.35; p.position.y = lerp(14, 4, eo(pr(t, LS[4] + i * 0.35, LS[4] + i * 0.35 + 0.8))); });
    W.collars.forEach(c => c.visible = t > LS[5] - 0.3); W.coils.forEach(c => c.visible = t > LS[6] - 0.3);
    // water level
    let wl = 0.2; if (t > LS[7]) wl = lerp(0.2, LY, sm(pr(t, LS[7], LS[8]))); if (t > LS[8]) wl = lerp(LY, WMAX, sm(pr(t, LS[8], LS[9] - 0.5)));
    if (t > LS[10]) wl = lerp(WMAX, 0.2, sm(pr(t, LS[10], LS[11] - 0.2))); if (t > LS[11]) wl = lerp(0.2, WMAX, sm(pr(t, LS[11], LS[12])));
    W.flood.visible = wl > 0.25; W.flood.position.y = wl;
    const baseY = Math.max(0.1, wl - DRAFT); W.H.position.y = baseY;
    W.coils.forEach(c => c.scale.y = Math.max(0.6, baseY + BH * 0.5 - 0.1) * 1.0);
    W.base.visible = !xr; W.baseT.visible = xr; W.wallFront.visible = !xr; W.winF.forEach(w => w.visible = !xr); W.door.visible = !xr; W.roof.visible = !xr;
    W.fFlood.forEach(f => { fl(f, t > LS[11] + 1 || (t > LS[8] + 1 && t < LS[9]), 2); f.position.y = wl + 0.08; });
    W.lamp.visible = t > LS[9] - 0.5;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [14, LY + 2, 20], a0 = inView(c0, [0, 1, -30], 5, LY, 0.9);
    sh(0, L(1), { cam: c0, cam2: [13.5, LY + 2.1, 19.4], look: [0, 1, -30], fov: 56, shadow: 16, focus: a0, robot: { at: a0, ry: face(a0, [0, 0, -30]), anim: 'Idle' } });
    const c1 = [-10, LY + 2, 18], a1 = inView(c1, [4, 1, -4], 5, LY, -0.8);
    sh(L(1), L(2), { cam: c1, cam2: [-9.6, LY + 2.1, 17.5], look: [4, 1, -4], fov: 56, shadow: 16, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[0.8, 'No']] } });
    sh(L(2), L(3), { cam: [16, 9, 18], cam2: [14, 9.5, 16.5], look: [0, 1.5, 0], fov: 54, shadow: 24, focus: [0, 1, 0] });
    sh(L(3), L(4), { cam: [18, 4, 10], cam2: [17, 4.2, 9], look: [0, 1.6, 0], fov: 54, shadow: 24, focus: [0, 1.5, 0] });
    sh(L(4), L(5), { cam: [-16, 7, 16], cam2: [-15, 7.5, 15], look: [0, 3.5, 0], fov: 56, shadow: 24, focus: [0, 2, 0] });
    sh(L(5), L(6), { cam: [10.5, 3.2, 11.5], cam2: [10, 3.5, 11], look: [6, 1.6, 7], fov: 50, shadow: 12, focus: [6, 1.5, 7] });
    sh(L(6), L(7), { cam: [6.2, 2.4, -7.0], cam2: [5.8, 2.3, -7.0], look: [-1, 0.5, -7.1], fov: 50, shadow: 12, focus: [0, 1, -7] });
    sh(L(7), L(8), { cam: [20, 7, 16], cam2: [18, 7, 14.5], look: [0, 1.5, 0], fov: 54, shadow: 24, focus: [0, 1.5, 0] });
    sh(L(8), L(9), { cam: [-20, 5, 14], cam2: [-18, 6, 13], look: [0, 3.5, 0], fov: 54, shadow: 24, focus: [0, 3, 0] });
    sh(L(9), L(10), { cam: [3, 5.5, 16], cam2: [2.5, 5.5, 15], look: [0, 4.2, 0], fov: 54, shadow: 16, focus: [0, 4, 0], xray: true });
    sh(L(10), L(11), { cam: [18, 6, 14], cam2: [17, 5.8, 13], look: [0, 2.5, 0], fov: 54, shadow: 24, focus: [0, 2, 0] });
    sh(L(11), L(12), { cam: [-28, 12, 26], cam2: [-24, 11, 23], look: [0, 3, 0], fov: 54, shadow: 30, focus: [0, 3, 0] });
    const PY = WMAX - DRAFT + BH + 0.15, cF = [4.2, PY + 1.3, 11.8], aF = [1.8, PY, 7.4];
    sh(L(12), D + 1, { cam: cF, cam2: [4.5, PY + 1.4, 12.3], look: [0.5, PY + 1.2, 4], fov: 58, shadow: 16, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['floods', 0, 'FLOODS ALMOST EVERY YEAR', 'p'], ['move', 1, "DOESN'T WANT TO MOVE", 'n'], ['hollow', 2, 'A HOLLOW CONCRETE BASE', 'n'], ['pit', 3, 'SITS IN A SHALLOW PIT', 'n'], ['steel', 4, 'A STEEL POST AT EACH CORNER', 'n'],
    ['slide', 5, 'SLIDES UP, CAN\u2019T FLOAT AWAY', 'ok'], ['flexible', 6, 'FLEXIBLE PIPES STRETCH', 'n'], ['fills', 7, 'WATER FILLS THE PIT', 'n'], ['rises', 8, 'THE HOUSE RISES', 'ok'], ['dry', 9, 'INSIDE STAYS DRY', 'ok'],
    ['settles', 10, 'SETTLES BACK DOWN', 'ok'], ['underneath', 11, 'THE FLOOD PASSES UNDER', 'ok'], ['floating', 12, 'FLOATING HOUSE', 'ok']],
  pins: [],
}, AS);
