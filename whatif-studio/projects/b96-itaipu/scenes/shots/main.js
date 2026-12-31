// Itaipu Dam — wide border river along z (flows to -z) between low banks (y 12) at |x|>55. Concrete hollow-buttress dam across x -55..55
// (height 34) with 20 penstocks on its downstream face + powerhouse; earth embankments continue the dam on both banks; stepped spillway
// on +x bank. Diversion channel on -x bank. Lab at V: hollow block section + generator.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['dirty_concrete', 'leafy_grass', 'forest_ground_04', 'rock_wall_10', 'metal_plate', 'brown_planks_05', 'rusty_metal_02', 'coast_sand_01'], mod: ['shrub_03', 'shrub_04'] });
const V = [0, 0, 900], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const DH = 34, BY = 12, NP = 20;

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.2, envI: 1.0, skyRadius: 330, skyHeight: 8 }, ground: { tex: 'forest_ground_04', rep: 10, radius: 600, tint: '#6a7050' },
  build(W) {
    const r = rngf(96), conc = W.pbr('dirty_concrete', { rep: 3, tint: '#ece8de' }), grass = W.pbr('leafy_grass', { rep: 10 }), rock = W.pbr('rock_wall_10', { rep: 5 });
    [-1, 1].forEach(s => { W.add(W.box(400, BY, 700, rock, s * 255, BY / 2, 0, 0.5)); W.add(W.box(400, 0.5, 700, grass, s * 255, BY + 0.2, 0, 0.1)); });
    for (let i = 0; i < 90; i++) { const s = i % 2 ? -1 : 1; W.place(i % 3 ? 'shrub_03' : 'shrub_04', s * (70 + r() * 190), -320 + r() * 640, 4 + r() * 5, r() * 6, BY + 0.4); }
    // border markers: coloured poles on each bank
    [[-60, 0xc83a2e], [60, 0x2e7a3a]].forEach(([x, c]) => { W.add(W.cyl(0.2, 0.2, 10, W.mat.white, x, BY + 5, -70, 8)); W.add(W.box(4, 2.4, 0.1, new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide }), x + Math.sign(x) * -2, BY + 8.6, -70, 0.01)); });
    // water
    W.down = new THREE.Mesh(new THREE.PlaneGeometry(110, 340), W.waterM('#5a6a4c', 0.95, 20)); W.down.rotation.x = -Math.PI / 2; W.down.position.set(0, 2, -176); W.add(W.down);
    W.lake = new THREE.Mesh(new THREE.PlaneGeometry(700, 360), W.waterM('#4a6a5c', 0.95, 30)); W.lake.rotation.x = -Math.PI / 2; W.lake.position.set(0, 2, 184); W.add(W.lake);
    W.gap = new THREE.Mesh(new THREE.PlaneGeometry(110, 12), W.waterM('#5a6a4c', 0.95, 4)); W.gap.rotation.x = -Math.PI / 2; W.gap.position.set(0, 2, 0); W.add(W.gap);
    // diversion channel cut through the -x bank
    W.chan = W.box(15, 0.3, 200, new THREE.MeshStandardMaterial({ color: 0x4a4436, roughness: 1 }), -68, BY + 0.5, 0, 0.05); W.add(W.chan);
    W.chanW = new THREE.Mesh(new THREE.PlaneGeometry(13, 160), W.waterM('#5a6a4c', 0.95, 8)); W.chanW.rotation.x = -Math.PI / 2; W.chanW.position.set(-68, BY + 0.75, 0); W.add(W.chanW);
    // dam: hollow buttress blocks (each shows as a front slab + rear wall + two webs)
    W.blocks = []; for (let i = 0; i < 11; i++) { const g = new THREE.Group(); g.position.set(-50 + i * 10, 0, 0); g.add(W.box(9.8, DH, 2.4, conc, 0, DH / 2, 2, 0.05)); g.add(W.box(9.8, DH * 0.6, 2, conc, 0, DH * 0.3, -9, 0.05)); [-1, 1].forEach(s => { const w = W.box(1.2, DH, 12, conc, s * 4.3, DH / 2, -3.5, 0.05); g.add(w); }); g.add(W.box(9.8, 1.4, 12, conc, 0, DH + 0.2, -3.5, 0.05)); W.add(g); W.blocks.push(g); }
    // penstocks on the downstream face
    W.pens = []; for (let i = 0; i < NP; i++) { const x = -48 + i * 5.05; const p = W.tube([new THREE.Vector3(x, DH - 2, -1), new THREE.Vector3(x, DH - 6, -10), new THREE.Vector3(x, 8, -19), new THREE.Vector3(x, 4, -22)], 1.1, W.mat.steel); W.add(p); W.pens.push(p); }
    W.ph = W.box(112, 12, 12, W.pbr('metal_plate', { rep: 3, tint: '#d8dcdc' }), 0, 6, -27, 0.1); W.add(W.ph);
    // earth embankments on both banks
    W.emb = [-1, 1].map(s => { const sh = new THREE.Shape(); sh.moveTo(-22, 0); sh.lineTo(-3, 22); sh.lineTo(3, 22); sh.lineTo(22, 0); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 190, bevelEnabled: false }), W.pbr('leafy_grass', { rep: 3 })); m.rotation.y = s * Math.PI / 2; m.position.set(s * 55, BY, -3.5); m.castShadow = m.receiveShadow = true; W.add(m); return m; });
    // stepped spillway (+x bank)
    W.spill = new THREE.Group(); W.add(W.spill); for (let k = 0; k < 10; k++) W.spill.add(W.box(24, 2.4, 8, conc, 120, BY + 22 - k * 2.6, -4 - k * 7, 0.05)); W.spill.add(W.box(1, 30, 80, conc, 107.5, BY + 8, -36, 0.02)); W.spill.add(W.box(1, 30, 80, conc, 132.5, BY + 8, -36, 0.02));
    W.sflow = [114, 120, 126].map(x => W.add(W.flow([[x, BY + 24, 6], [x, BY + 22.5, -4], [x, BY + 2, -66], [x, 3, -90], [x - 40, 2.4, -120]], '#e8f4ff', 0.6, 6)));
    W.rflow = [-36, -18, 0, 18, 36].map(x => W.add(W.flow([[x, 2.3, 150], [x, 2.3, -200]], '#e8f4ff', 0.4, 8)));
    W.cflow = [-71, -65].map(x => W.add(W.flow([[x, BY + 1, 90], [x, BY + 1, -90]], '#e8f4ff', 0.4, 6)));
    W.tflow = [-30, 0, 30].map(x => W.add(W.flow([[x, 3, -33], [x, 2.4, -90]], '#e8f4ff', 0.5, 6)));
    // power lines both ways
    W.pyl = [[-90, -60], [-150, -80], [90, -60], [150, -80]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, BY + 0.4, z); [-1, 1].forEach(s => g.add(W.box(0.5, 24, 0.5, W.mat.galv, s * 2, 12, 0, 0.01))); g.add(W.box(8, 0.5, 0.5, W.mat.galv, 0, 23, 0, 0.01)); W.add(g); return g; });
    W.pw = [W.flow([[-30, 12, -33], [-90, 35, -60], [-150, 35, -80], [-220, 35, -100]], '#ffd84a', 0.45, 8), W.flow([[30, 12, -33], [90, 35, -60], [150, 35, -80], [220, 35, -100]], '#ffd84a', 0.45, 8)].map(f => W.add(f));
    // lab: one hollow block section + generator
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    LB.add(W.box(4, 0.6, 50, new THREE.MeshStandardMaterial({ color: 0x5a5048, roughness: 1 }), 0, -0.3, 0, 0.02));
    LB.add(W.box(3, DH, 2.4, conc, 0, DH / 2, 8, 0.05)); LB.add(W.box(3, DH * 0.6, 2, conc, 0, DH * 0.3, -3, 0.05)); LB.add(W.box(3, 1.4, 12, conc, 0, DH + 0.2, 2.5, 0.05));
    W.hollow = W.box(2.6, DH - 4, 8.6, new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.25, depthWrite: false }), 0, DH / 2, 2.6, 0.01); LB.add(W.hollow);
    LB.add(W.box(2.6, 1, 20, new THREE.MeshStandardMaterial({ color: 0x3a8ab0, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0, 20, 0.01)).children;
    W.lw = W.box(2.6, DH - 3, 18, new THREE.MeshStandardMaterial({ color: 0x3a8ab0, transparent: true, opacity: 0.45, depthWrite: false }), 0, (DH - 3) / 2, 18.4, 0.01); LB.add(W.lw);
    W.lp = W.tube([new THREE.Vector3(0, DH - 4, 9.2), new THREE.Vector3(0, DH - 7, 4), new THREE.Vector3(0, 8, -8), new THREE.Vector3(0, 4, -12)], 1.1, new THREE.MeshStandardMaterial({ color: 0x3a8ab0, transparent: true, opacity: 0.5, depthWrite: false })); LB.add(W.lp);
    W.rot = new THREE.Group(); W.rot.position.set(0, 4, -14); LB.add(W.rot); for (let i = 0; i < 8; i++) { const p = new THREE.Group(); p.rotation.y = i * Math.PI / 4; p.add(W.box(0.3, 1.2, 2.2, W.mat.brass, 1.2, 0, 0, 0.05)); W.rot.add(p); }
    W.gen = W.cyl(3.4, 3.4, 4, new THREE.MeshStandardMaterial({ color: 0x8a8a90, metalness: 0.7, roughness: 0.3, emissive: 0x000000 }), 0, 8, -14, 40); LB.add(W.gen);
    W.lf = [0.4, -0.4].map(o => W.add(W.flow([[V[0] + 1.6, DH - 4 + o, V[2] + 9.2], [V[0] + 1.6, DH - 7 + o, V[2] + 4], [V[0] + 1.6, 8 + o, V[2] - 8], [V[0] + 1.6, 4, V[2] - 12], [V[0] + 1.6, 2, V[2] - 24]], '#e8f4ff', 0.18, 4)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.lab.visible = xr;
    const chv = t > LS[2] - 0.3 && t < LS[6]; W.chan.visible = W.chanW.visible = t > LS[2] - 0.3; W.chanW.material.opacity = 0.95 * sm(pr(t, Wt('moves', 2), LS[3]));
    W.cflow.forEach(f => fl(f, chv && t > Wt('moves', 2)));
    W.rflow.forEach(f => fl(f, t < LS[3]));
    const bp = pr(t, LS[3], LS[5]) * 11; W.blocks.forEach((g, i) => { const k = Math.max(0, Math.min(1, bp - i)); g.visible = k > 0; g.scale.y = Math.max(0.01, eo(k)); });
    W.gap.visible = t < LS[3] + 1;
    W.emb.forEach(m => { m.visible = t > LS[5] - 0.3; m.scale.y = Math.max(0.01, eo(pr(t, LS[5] - 0.3, LS[6] - 0.5))); });
    W.lake.position.y = t < LS[6] ? 2 : lerp(2, DH - 3, sm(pr(t, LS[6], LS[7] - 0.3)));
    W.spill.visible = t > LS[7] - 0.3; W.sflow.forEach(f => fl(f, t > LS[7] && t < LS[8] + 0.5, 5));
    W.pens.forEach((p, i) => p.visible = t > LS[8] - 0.4 + i * 0.05); W.ph.visible = t > LS[5];
    W.tflow.forEach(f => fl(f, t > LS[8] + 0.5));
    W.pyl.forEach(g => g.visible = t > LS[10] - 0.4); W.pw.forEach(f => fl(f, t > LS[10] - 0.2, 4));
    const run = xr && t > LS[8]; W.rot.rotation.y = run ? t * 5 : 0; W.lf.forEach(f => fl(f, run));
    W.gen.material.emissive.setRGB(run && t > Wt('spins', 9) ? 0.3 : 0, run && t > Wt('spins', 9) ? 0.22 : 0, 0);
    W.hollow.visible = xr && t < LS[5]; W.lp.visible = W.rot.visible = W.gen.visible = t > LS[8] - 0.3;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [0, 40, -150], cam2: [0, 36, -130], look: [0, 2, 0], fov: 56, shadow: 160, focus: [0, 2, -70] });
    const a1 = [58, BY + 0.4, -96], l1 = [-10, 6, 10], c1 = rob(a1, l1, 8.5, 3);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.5, c1[1] + 0.2, c1[2] - 0.5], look: l1, fov: 56, shadow: 80, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [-40, 40, -110], cam2: [-44, 39, -100], look: [-68, 12, 10], fov: 56, shadow: 160, focus: [-68, 12, 0] });
    sh(L(3), L(4), { cam: [40, 36, -90], cam2: [36, 34, -84], look: [0, 10, 0], fov: 56, shadow: 160, focus: [0, 10, 0] });
    sh(L(4), L(5), { cam: [V[0] + 60, V[1] + 18, V[2] + 2], cam2: [V[0] + 54, V[1] + 18, V[2] + 2], look: [V[0], V[1] + 17, V[2] + 2], fov: 50, shadow: 60, focus: [V[0], 17, V[2]], xray: true });
    sh(L(5), L(6), { cam: [0, 80, -140], cam2: [0, 76, -130], look: [0, 10, 10], fov: 56, shadow: 260, focus: [0, 10, 0] });
    sh(L(6), L(7), { cam: [30, 70, -60], cam2: [26, 72, -50], look: [0, 10, 120], fov: 56, shadow: 260, focus: [0, 20, 60] });
    sh(L(7), L(8), { cam: [120, 40, -118], cam2: [120, 38, -110], look: [120, 24, 0], fov: 56, shadow: 160, focus: [120, 20, -30] });
    sh(L(8), L(9), { cam: [24, 22, -64], cam2: [20, 22, -60], look: [0, 18, -10], fov: 56, shadow: 120, focus: [0, 18, -10] });
    sh(L(9), L(10), { cam: [V[0] + 56, V[1] + 16, V[2] - 4], cam2: [V[0] + 50, V[1] + 15, V[2] - 4], look: [V[0], V[1] + 14, V[2] - 4], fov: 50, shadow: 60, focus: [V[0], 10, V[2]], xray: true });
    sh(L(10), L(11), { cam: [0, 70, -170], cam2: [0, 66, -160], look: [0, 20, -40], fov: 58, shadow: 260, focus: [0, 20, -40] });
    sh(L(11), L(12), { cam: [-60, 90, -150], cam2: [-50, 86, -140], look: [0, 10, 40], fov: 56, shadow: 260, focus: [0, 10, 0] });
    const aF = [60, BY + 0.4, -100], lF = [-10, 14, 0], cF = rob(aF, lF, 9, 3.2);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 2, cF[1] + 0.6, cF[2] - 1.5], look: lF, fov: 56, shadow: 160, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['border', 0, 'A RIVER BETWEEN TWO COUNTRIES', 'n'], ['clean', 1, 'CLEAN POWER FOR BOTH', 'n'], ['channel', 2, 'MOVE THE RIVER ASIDE', 'n'], ['dam', 3, 'A GIANT CONCRETE DAM', 'n'], ['hollow', 4, 'HOLLOW BLOCKS: LESS CONCRETE', 'ok'],
    ['earth', 5, '~8 KM WITH EARTH WALLS', 'p'], ['lake', 6, 'A 170 KM LAKE', 'p'], ['spillway', 7, 'SPILLWAY FOR FLOODS', 'n'], ['pipes', 8, '20 HUGE STEEL PIPES', 'n'], ['generator', 9, 'TURBINE + GENERATOR', 'ok'],
    ['half', 10, 'HALF FOR EACH COUNTRY', 'ok'], ['lights', 11, 'POWER FOR MILLIONS', 'ok'], ['itaipu', 12, 'ITAIPU DAM', 'ok']],
  pins: [],
}, AS);
