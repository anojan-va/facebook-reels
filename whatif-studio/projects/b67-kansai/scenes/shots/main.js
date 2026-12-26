// Kansai Airport — photoreal Three.js build reel. Coast/city at z>60, sea y=0, island x[-85,85] z[-140,-80] (top IY=3 after fill),
// seawall ring, earth-dumping barges, terminal (curved roof) at z≈-90, runway z≈-128, two-deck truss bridge at x=40 from the coast.
// Lab 1 (V1): seabed section — soft clay, block sinking, sand drains, water squeezed out. Lab 2 (V2): columns + jack + steel shim plate.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['coast_sand_01', 'rock_wall_10', 'dirty_concrete', 'asphalt_02', 'dry_ground_01', 'brick_wall_02', 'metal_plate', 'blue_metal_plate'], mod: ['shrub_03'] });
const IX = 85, IZ0 = -140, IZ1 = -80, IZC = -110, IY = 3, V1 = [0, 0, 900], V2 = [0, 0, 1200], cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.3, envI: 1.1 }, ground: { tex: 'coast_sand_01', radius: 2 },
  build(W) {
    const r = rngf(67); W.ground.position.y = -60;
    const conc = W.pbr('dirty_concrete', { rep: 0.5 }), rockM = W.pbr('rock_wall_10', { rep: 0.5, tint: '#8a8680' }), dirt = W.pbr('dry_ground_01', { rep: 2, tint: '#b8a080' }), asph = W.pbr('asphalt_02', { rep: 1 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.7, roughness: 0.35 }), white = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.4 });
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), W.waterM('#3a6a82', 0.95, 30)); W.sea.rotation.x = -Math.PI / 2; W.add(W.sea);
    // coast + city
    W.add(W.box(600, 6, 260, W.pbr('coast_sand_01', { rep: 1 }), 0, 0, 190, 0.02)); W.add(W.box(600, 3, 4, rockM, 0, 1.5, 61, 0.01));
    const bm = [W.pbr('brick_wall_02', { rep: 0.5 }), conc, W.pbr('blue_metal_plate', { rep: 0.5 })];
    for (let i = 0; i < 220; i++) { const x = -260 + r() * 520, z = 70 + r() * 180; if (Math.abs(x - 40) < 8) continue; const h = 4 + r() * (r() < 0.15 ? 40 : 14), w = 5 + r() * 8; W.add(W.box(w, h, w * (0.8 + r() * 0.5), bm[i % 3], x, 3 + h / 2, z, 0.02)); }
    // planes
    const plane = () => { const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 22, 6, 16), white); f.rotation.z = Math.PI / 2; g.add(f); g.add(W.box(5, 0.4, 30, white, 0, -0.2, 0, 0.01), W.box(3, 0.3, 10, white, -11, 0.6, 0, 0.01), W.box(3, 5, 0.3, new THREE.MeshStandardMaterial({ color: 0x1a3a8a }), -11.5, 2.8, 0, 0.01)); W.add(g); return g; };
    W.plane1 = plane(); W.plane2 = plane();
    W.noise = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.15, 6, 48), new THREE.MeshBasicMaterial({ color: 0xff4a2a, transparent: true })); m.rotation.x = Math.PI / 2; return W.add(m); });
    // island outline (ghost)
    W.outline = W.group(); [[0, IZ0, 170, 0.6], [0, IZ1, 170, 0.6], [-IX, IZC, 0.6, 60], [IX, IZC, 0.6, 60]].forEach(([x, z, w, d]) => W.outline.add(W.box(w, 0.2, d, new THREE.MeshBasicMaterial({ color: 0xffc040 }), x, 0.3, z, 0.001)));
    // seawall + fill + surface
    W.walls = [[0, IZ0 - 2, 176, 4], [0, IZ1 + 2, 176, 4], [-IX - 2, IZC, 4, 64], [IX + 2, IZC, 4, 64]].map(([x, z, w, d]) => W.add(W.box(w, 10, d, rockM, x, -2, z, 0.02)));
    W.fill = W.add(W.box(170, 10, 60, dirt, 0, -7, IZC, 0.02));
    W.isl = new THREE.Group(); W.add(W.isl); W.isl.add(W.box(150, 0.12, 9, asph, 0, IY + 0.06, -128, 0.002)); for (let x = -70; x <= 70; x += 8) W.isl.add(W.box(4, 0.02, 0.5, white, x, IY + 0.13, -128, 0.001)); W.isl.add(W.box(120, 0.1, 16, W.pbr('dirty_concrete', { rep: 1 }), 0, IY + 0.05, -108, 0.002));
    // terminal (long curved roof)
    W.term = new THREE.Group(); W.isl.add(W.term); W.term.add(W.box(120, 1, 16, conc, 0, IY + 0.5, -90, 0.01));
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 124, 48, 1, true, Math.PI / 2 - 0.2, 0.4), new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide })); roof.rotation.z = Math.PI / 2; roof.position.set(0, IY + 1 + 9 - 40, -90); W.term.add(roof);
    W.glass = W.box(120, 7, 0.3, new THREE.MeshStandardMaterial({ color: 0x6a9ac8, metalness: 0.6, roughness: 0.1, transparent: true, opacity: 0.75 }), 0, IY + 4.6, -82.3, 0.001); W.term.add(W.glass); for (let x = -60; x <= 60; x += 4) W.term.add(W.box(0.2, 7, 0.4, steel, x, IY + 4.6, -82.1, 0.001));
    // marker pole
    W.pole = W.group(); for (let k = 0; k < 8; k++) W.pole.add(W.box(0.6, 1, 0.6, new THREE.MeshStandardMaterial({ color: k % 2 ? 0xffffff : 0xd82a1a }), IX - 4, IY + 0.5 + k, IZ1 - 4, 0.001));
    W.refLine = W.add(W.box(14, 0.12, 0.12, new THREE.MeshBasicMaterial({ color: 0x40e0ff }), IX - 4, IY + 4, IZ1 - 4, 0.001));
    // barges + dumped earth
    W.barges = [0, 1, 2].map(i => { const g = new THREE.Group(); g.add(W.box(24, 3, 9, new THREE.MeshStandardMaterial({ color: 0x5a3a2a }), 0, 0.6, 0, 0.01), W.box(20, 1.5, 7, dirt, 0, 2.6, 0, 0.01)); g.userData.i = i; W.add(g); return g; });
    W.dump = [...Array(60)].map(() => { const m = W.sph(0.7, new THREE.MeshStandardMaterial({ color: 0x8a6a48 }), 0, 0, 0); m.userData = { b: Math.floor(r() * 3), ph: r(), dx: (r() - 0.5) * 16 }; return W.add(m); });
    // bridge (x=40, coast z=60 → island z=-80)
    W.bridge = new THREE.Group(); W.add(W.bridge); W.bridge.add(W.box(9, 1, 146, conc, 40, 9, -10, 0.01), W.box(9, 0.6, 146, conc, 40, 5, -10, 0.01));
    for (let z = -80; z <= 60; z += 10) { W.bridge.add(W.cyl(1.2, 1.2, 10, conc, 40, 0, z, 12)); [-4.5, 4.5].forEach(x => { W.bridge.add(W.line(new THREE.Vector3(40 + x, 5, z), new THREE.Vector3(40 + x, 9.5, z + 10), 0.18, steel)); W.bridge.add(W.line(new THREE.Vector3(40 + x, 9.5, z), new THREE.Vector3(40 + x, 9.5, z + 10), 0.2, steel)); }); }
    W.btrain = W.add(W.box(3, 2.6, 40, new THREE.MeshStandardMaterial({ color: 0xe8e8e8 }), 40, 6.6, 0, 0.01)); W.cars = [...Array(8)].map((_, i) => { const m = W.box(1.8, 1.2, 3.6, new THREE.MeshStandardMaterial({ color: [0xc82a2a, 0x2a4ac8, 0xe8e8e8, 0x2a2a2a][i % 4] }), 40 + (i % 2 ? 2 : -2), 10.1, 0, 0.01); m.userData = { ph: i / 8, dir: i % 2 ? 1 : -1 }; return W.add(m); });
    // ===== Lab 1: seabed section =====
    const A = W.lab1 = new THREE.Group(); A.position.set(...V1); W.add(A);
    A.add(W.box(70, 18, 8, new THREE.MeshStandardMaterial({ color: 0x3a6a8a, transparent: true, opacity: 0.5, depthWrite: false }), 0, -9, -4, 0.001));
    W.clayM = new THREE.MeshStandardMaterial({ color: 0x7a7266, roughness: 1 }); W.clay = W.box(70, 20, 8, W.clayM, 0, -28, -4, 0.001); A.add(W.clay); A.add(W.box(70, 12, 8, new THREE.MeshStandardMaterial({ color: 0xa89470, roughness: 1 }), 0, -44, -4, 0.001));
    W.block = W.box(14, 8, 5, conc, 0, 0, -1, 0.01); A.add(W.block);
    W.drains = []; for (let x = -24; x <= 24; x += 4) { const m = W.cyl(0.55, 0.55, 20, new THREE.MeshStandardMaterial({ color: 0xe0c890, roughness: 1 }), x, -28, -0.2, 12); A.add(m); W.drains.push(m); }
    W.upF = W.drains.map(m => { const f = W.flow([[m.position.x, -37, 0.6], [m.position.x, -28, 0.6], [m.position.x, -18.5, 0.6]], '#4ac8ff', 0.25, 4); A.add(f); return f; });
    W.sideF = W.drains.map(m => { const f = W.flow([[m.position.x + 1.9, -30, 0.5], [m.position.x + 0.6, -30, 0.5]], '#7ad8ff', 0.12, 2); A.add(f); return f; });
    // ===== Lab 2: columns + jack =====
    const B = W.lab2 = new THREE.Group(); B.position.set(...V2); W.add(B);
    B.add(W.box(40, 1, 10, dirt, 0, -0.5, 0, 0.01)); W.floor = W.box(34, 0.8, 7, conc, 0, 7.4, 0, 0.01); B.add(W.floor); B.add(W.box(34, 0.8, 0.6, steel, 0, 6.6, 0, 0.001));
    W.cols = [-12, -6, 0, 6, 12].map(x => { const g = new THREE.Group(); g.position.x = x; B.add(g); g.add(W.box(1.6, 0.8, 2.4, conc, 0, 0.4, 0, 0.01), W.box(1.1, 5.4, 1.1, conc, 0, 3.5, 0, 0.01), W.box(1.6, 0.2, 1.6, steel, 0, 6.3, 0, 0.001)); return g; });
    W.pad = W.box(5, 0.3, 9.6, new THREE.MeshStandardMaterial({ color: 0x6a5a48 }), 0, 0.02, 0, 0.001); B.add(W.pad);
    W.jack = W.cyl(0.45, 0.45, 1, new THREE.MeshStandardMaterial({ color: 0xd82a1a, metalness: 0.4, roughness: 0.4 }), 1.3, 6.0, 0, 16); B.add(W.jack);
    W.plate = W.box(1.5, 0.45, 1.5, new THREE.MeshStandardMaterial({ color: 0x5a6a7a, metalness: 0.9, roughness: 0.3 }), 0, 6.5, 0, 0.001); B.add(W.plate);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const lab = s.lab || 0; W.lab1.visible = lab === 1; W.lab2.visible = lab === 2; W.sea.visible = !lab;
    const pf = pr(t, 0.2, LS[1]); W.plane1.visible = t < LS[1]; W.plane1.position.set(lerp(-170, 170, pf), 20 - pf * 4, 110);
    W.noise.forEach((m, i) => { const f = (t * 0.6 + i / 3) % 1; m.visible = t < LS[1]; m.position.set(W.plane1.position.x, 4, 110); m.scale.setScalar(4 + f * 30); m.material.opacity = 1 - f; });
    W.outline.visible = t > Wt('island', 1) - 0.3 && t < LS[5] + 0.5;
    const wk = eo(pr(t, LS[5] - 0.2, LS[6] - 0.3)); W.walls.forEach(m => { m.visible = wk > 0.01; m.position.y = -6 + 5 * wk; });
    const fk = sm(pr(t, LS[6] + 0.5, LS[7] - 0.2)); const sink = 1.4 * sm(pr(t, LS[7], LS[8] - 0.3)); W.fill.visible = t > LS[6]; W.fill.position.y = lerp(-7.5, IY - 5, fk) - sink; W.walls.forEach(m => { if (t > LS[7]) m.position.y = -1 - sink; });
    W.isl.visible = t > LS[7] - 0.3; W.isl.position.y = -sink; W.term.visible = t > LS[8] - 0.4; W.pole.visible = W.refLine.visible = t > LS[7] - 0.3 && t < LS[8]; W.pole.position.y = -sink;
    W.barges.forEach((g, i) => { const f = pr(t, LS[6] - 0.5 + i * 0.4, LS[7] - 0.5 + i * 0.4); g.visible = t > LS[6] - 0.5 && t < LS[7]; g.position.set(-40 + i * 40, 0, lerp(IZ1 + 50, IZC + 10 - i * 10, sm(Math.min(1, f * 2)))); });
    W.dump.forEach(m => { const u = m.userData, b = W.barges[u.b], f = (t * 0.7 + u.ph) % 1; m.visible = b.visible && t > LS[6] + 1.2; m.position.set(b.position.x + u.dx, 2.5 - f * 7, b.position.z - 8 - f * 3); });
    W.bridge.visible = t > LS[10] - 0.4; const bt = pr(t, LS[10], LS[11] + 2); W.btrain.visible = W.bridge.visible; W.btrain.position.z = lerp(80, -80, bt % 1);
    W.cars.forEach(m => { const u = m.userData, f = (t * 0.08 + u.ph) % 1; m.visible = W.bridge.visible; m.position.z = u.dir > 0 ? lerp(60, -80, f) : lerp(-80, 60, f); });
    const lf = pr(t, LS[12] - 0.5, LS[12] + 5); W.plane2.visible = t > LS[12] - 0.5; W.plane2.position.set(lerp(-160, 30, lf), IY + 2.4 + Math.max(0, 26 * (1 - lf * 1.4)), -128); W.plane2.rotation.z = lf < 0.7 ? -0.06 : 0;
    const quake = t > Wt('earthquake', 11) - 0.2 && t < Wt('earthquake', 11) + 2.8; if (quake && W.camera) { W.camera.position.x += Math.sin(t * 43) * 0.6; W.camera.position.y += Math.sin(t * 57) * 0.4; }
    if (lab === 1) {
      const bk = pr(t, LS[2] + 0.6, LS[3] - 0.5); W.block.visible = t < LS[3] - 0.2; W.block.position.y = lerp(-3, -21, eo(Math.min(1, bk * 1.6))) - 4 * sm(bk);
      W.drains.forEach((m, i) => { const k = sm(pr(t, Wt('sand', 3) - 0.5 + i * 0.22, Wt('sand', 3) + 0.6 + i * 0.22)); m.visible = k > 0.01; m.scale.y = Math.max(0.01, k); m.position.y = -18 - 10 * k; });
      const wOn = t > Wt('drinking', 4) - 0.6; W.upF.forEach(f => fl(f, wOn, 2)); W.sideF.forEach(f => fl(f, wOn, 1.5));
      const ck = sm(pr(t, Wt('firms', 4) - 0.8, LS[5])); W.clay.scale.y = 1 - 0.08 * ck; W.clay.position.y = -38 + 10 * (1 - 0.08 * ck); W.clayM.color.setHex(ck > 0.5 ? 0x625a50 : 0x7a7266);
    }
    if (lab === 2) {
      const sk = sm(pr(t, LS[9] - 0.2, Wt('jacks', 9) - 0.2)) * 0.45; W.cols[2].position.y = -sk; W.pad.position.y = 0.02 - sk;
      const jOut = sm(pr(t, Wt('level', 9) - 0.4, Wt('level', 9) + 0.6)); W.jack.visible = t > Wt('jacks', 9) - 0.4 && jOut < 0.99; W.jack.position.set(1.3, 6.0 - sk * 0.5, 0);
      const pk = eo(pr(t, Wt('plates', 9) - 0.3, Wt('plates', 9) + 1.0)); W.plate.visible = t > Wt('plates', 9) - 0.4; W.plate.position.set(lerp(6, 0, pk), 6.4 - sk / 2 + 0.0, 0); W.plate.scale.y = Math.max(0.05, sk / 0.45);
    }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [70, 30, 10], cam2: [60, 28, 16], look: [0, 10, 115], fov: 54, shadow: 150, focus: [0, 6, 110] });
    sh(L(1), L(2), { cam: [32, 7, 86], cam2: [30, 7.5, 82], look: [0, 0, IZC], fov: 52, shadow: 80, focus: [28.5, 3, 69], robot: { at: [28.5, 3, 69], ry: 3.3, anim: 'Idle' } });
    sh(L(2), L(5), { cam: [V1[0] + 6, V1[1] - 14, V1[2] + 50], cam2: [V1[0] + 2, V1[1] - 20, V1[2] + 46], look: [V1[0], V1[1] - 24, V1[2]], fov: 54, shadow: 60, focus: [V1[0], V1[1] - 24, V1[2]], xray: true, lab: 1 });
    sh(L(5), L(6), { cam: [120, 30, -30], cam2: [112, 26, -40], look: [0, 0, IZC], fov: 54, shadow: 200, focus: [0, 0, IZC] });
    sh(L(6), L(7), { cam: [130, 40, -20], cam2: [120, 36, -26], look: [0, 0, IZC], fov: 54, shadow: 200, focus: [0, 0, IZC] });
    sh(L(7), L(8), { cam: [IX + 34, 20, IZ1 + 34], cam2: [IX + 30, 18, IZ1 + 30], look: [IX - 4, 3.5, IZ1 - 4], fov: 50, shadow: 40, focus: [IX - 4, 3, IZ1 - 4] });
    sh(L(8), L(10), { cam: [V2[0] + 14, V2[1] + 5, V2[2] + 24], cam2: [V2[0] + 8, V2[1] + 5, V2[2] + 18], look: [V2[0], V2[1] + 4, V2[2]], fov: 52, shadow: 40, focus: [V2[0], V2[1] + 5, V2[2]], xray: true, lab: 2 });
    sh(L(10), L(11), { cam: [95, 30, 70], cam2: [88, 28, 60], look: [40, 5, -20], fov: 54, shadow: 150, focus: [40, 8, -10] });
    sh(L(11), L(12), { cam: [-60, 24, -40], cam2: [-54, 22, -44], look: [0, 6, -95], fov: 54, shadow: 150, focus: [0, 6, -90] });
    sh(L(12), D + 1, { cam: [60, 6.5, -104], cam2: [62, 7.5, -100], look: [-20, 8, -126], fov: 54, shadow: 150, focus: [44, IY, -110], robot: { at: [44, IY, -110], ry: 1.2, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['room', 0, 'NO ROOM IN THE CITY', 'p'], ['noisy', 0, 'TOO NOISY', 'p'], ['island', 1, 'AN ISLAND AT SEA', 'n'], ['clay', 2, 'DEEP, SOFT CLAY', 'p'], ['sand', 3, '1 MILLION SAND DRAINS', 'n'], ['drinking', 4, 'WATER SQUEEZES OUT', 'ok'],
    ['seawall', 5, 'SEAWALL', 'n'], ['mountains', 6, 'EARTH FROM 3 MOUNTAINS', 'n'], ['sinking', 7, 'STILL SINKING', 'p'], ['adjustable', 8, 'ADJUSTABLE COLUMNS', 'n'], ['jacks', 9, 'JACKS LIFT IT', 'n'], ['plates', 9, 'STEEL PLATES SLIPPED IN', 'ok'],
    ['bridge', 10, 'BRIDGE TO THE MAINLAND', 'n'], ['window', 11, 'NOT ONE WINDOW BROKE', 'ok'], ['kansai', 12, 'KANSAI AIRPORT', 'ok']],
  pins: [],
}, AS);
