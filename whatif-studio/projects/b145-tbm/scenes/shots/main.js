// Tunnel boring machine, cut-away diorama (1 unit = 1 m). Tunnel axis along x at y=AY, radius R. Soil block behind the tunnel (face at z=-R-0.5) + soil ahead of the cutter.
// Street slab on top (y=0) with buildings and cars. TBM front at x=F(t): cutter head, open shield (z<0 half) with screw conveyor, erector, thrust rams; backup gantries + conveyor. Lining rings (half) behind.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough, car } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['dry_ground_rocks', 'mud_cracked_dry_03', 'asphalt_02', 'dirty_concrete', 'white_plaster_02', 'brick_wall_02', 'stone_tiles_02'], mod: [] });
const AY = -15, R = 3.5, RL = 1.5, X0 = -110, FZ = -R - 0.5;
const F = (t, LS) => { if (t < LS[3]) return 0; if (t < LS[9]) return 0.22 * (t - LS[3]); const base = 0.22 * (LS[9] - LS[3]), c = (t - LS[9]) / 3.2, k = Math.floor(c), f = c - k; return base + RL * (k + sm(Math.min(1, f * 2))); };

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.1, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 30, radius: 310, tint: '#5a4a3a' },
  build(W) {
    if (W.ground) W.ground.position.y = -42;
    const r = rngf(145), soil = W.pbr('dry_ground_rocks', { rep: 6, tint: '#8a7050' }), conc = W.pbr('dirty_concrete', { rep: 1, tint: '#b8b4ac' }), steel = M(0x5a6a7a, 0.4, 0.7), yel = M(0xe8b82a, 0.4, 0.5);
    // soil behind + strata, street slab
    W.add(W.box(400, 41, 60, soil, 0, -21.5, FZ - 30, 0.5)); [-6, -11, -24, -31].forEach((y, k) => W.add(W.box(400, 0.25, 0.1, M([0x6a5038, 0x9a8060, 0x5a4a3a, 0x7a6048][k], 0.9), 0, y, FZ + 0.06, 0.01)));
    W.add(W.box(400, 1, 90, W.pbr('asphalt_02', { rep: 40 }), 0, -0.5, -15, 0.5)); W.add(W.box(400, 0.15, 3, W.pbr('stone_tiles_02', { rep: 60 }), 0, 0.08, -6, 0.02)); W.add(W.box(400, 0.15, 3, W.pbr('stone_tiles_02', { rep: 60 }), 0, 0.08, 14, 0.02));
    for (let i = 0; i < 34; i++) { const x = -160 + i * 10 + r() * 3, h = 8 + r() * 26, d = 10 + r() * 10; const b = W.box(8 + r() * 2, h, d, r() < 0.5 ? W.pbr('white_plaster_02', { rep: 2, tint: '#e0dcd4' }) : W.pbr('brick_wall_02', { rep: 3 }), x, h / 2, -8 - d / 2 - 1, 0.1); b.castShadow = true; W.add(b); }
    W.cars = [...Array(10)].map((_, k) => { const c = car(W, [0xa8281e, 0x2a4a8a, 0xd8d8d8, 0x2a2a2a, 0xd8a82a][k % 5], 4.3); W.add(c); return c; });
    W.people = [...Array(8)].map((_, k) => { const g = new THREE.Group(); W.add(g); g.add(W.cyl(0.22, 0.22, 1.1, M([0x2a4a8a, 0xd84a2a, 0x3a3a3a, 0x6a8a4a][k % 4], 0.7), 0, 0.75, 0, 8)); g.add(W.sph(0.17, M(0xe8c8a8, 0.6), 0, 1.45, 0, 8)); return g; });
    // soil ahead of the cutter
    W.ahead = W.add(W.box(160, 2 * R + 3, 2 * R + 1, W.pbr('dry_ground_rocks', { rep: 6, tint: '#8a7050' }), 0, AY, FZ / 2 + 0.2, 0.2));
    // lining rings (half tubes, z<0)
    const rg = new THREE.CylinderGeometry(R, R, RL - 0.06, 28, 1, true, Math.PI / 2, Math.PI); rg.rotateZ(Math.PI / 2); const rm = W.pbr('dirty_concrete', { rep: 1, tint: '#c8c4bc' }); rm.side = THREE.DoubleSide;
    W.rings = []; for (let x = X0; x < 30; x += RL) { const m = new THREE.Mesh(rg, rm); m.position.set(x + RL / 2, AY, 0); m.receiveShadow = true; W.add(m); W.rings.push(m); }
    W.walk = W.add(W.box(200, 0.25, 2.4, M(0x6a6a6a, 0.6, 0.4), X0 + 100, AY - R + 0.8, -0.6, 0.01));
    // TBM group (local: front at x=0, body along -x)
    W.tbm = new THREE.Group(); W.add(W.tbm); W.tbm.position.set(0, AY, 0);
    W.head = new THREE.Group(); W.tbm.add(W.head); W.head.add(W.cyl(R + 0.05, R + 0.05, 0.7, yel, 0.35, 0, 0, 40).rotateZ(Math.PI / 2));
    for (let k = 0; k < 6; k++) { const sp = new THREE.Group(); sp.rotation.x = k / 6 * 6.28; W.head.add(sp); sp.add(W.box(0.5, R, 0.6, M(0xc8a02a, 0.4, 0.6), 0.75, R / 2, 0, 0.05)); for (let j = 1; j < 5; j++) sp.add(W.cyl(0.18, 0.18, 0.25, M(0x8a8e92, 0.3, 0.9), 1.05, j * R / 5, 0.15, 10).rotateZ(Math.PI / 2)); }
    W.head.add(W.cyl(0.5, 0.5, 0.4, M(0x8a8e92, 0.3, 0.9), 1.0, 0, 0, 12).rotateZ(Math.PI / 2));
    const sk = new THREE.CylinderGeometry(R, R, 10, 32, 1, true, Math.PI / 2, Math.PI); sk.rotateZ(Math.PI / 2); const skin = new THREE.Mesh(sk, M(0xd8a82a, 0.5, 0.5)); skin.material.side = THREE.DoubleSide; skin.position.x = -5; W.tbm.add(skin);
    W.tbm.add(W.cyl(R - 0.1, R - 0.1, 0.4, M(0x8a6a2a, 0.5, 0.5), -1.2, 0, 0, 32).rotateZ(Math.PI / 2)); // bulkhead
    // screw conveyor (inclined, with flights)
    W.screw = new THREE.Group(); W.screw.position.set(-1.5, -2.3, -0.6); W.screw.rotation.z = -0.28; W.tbm.add(W.screw); W.screw.add(W.cyl(0.55, 0.55, 9, seeThrough(0x9aa4ac, 0.35), -4.5, 0, 0, 16).rotateZ(Math.PI / 2));
    W.flights = new THREE.Group(); W.flights.position.x = -4.5; W.screw.add(W.flights); for (let k = 0; k < 18; k++) { const b = W.box(0.08, 0.9, 0.25, M(0xd8d8d8, 0.3, 0.8), -4.2 + k * 0.5, 0, 0, 0.01); b.rotation.x = k * 0.7; W.flights.add(b); }
    // erector (rotating arm) + segment piece
    W.erector = new THREE.Group(); W.erector.position.set(-8.3, 0, 0); W.tbm.add(W.erector); W.erector.add(W.cyl(0.6, 0.6, 1, steel, 0, 0, 0, 16).rotateZ(Math.PI / 2)); W.arm = W.box(0.5, R - 1.2, 0.5, M(0x3a6aaa, 0.4, 0.6), 0, (R - 1.2) / 2, 0, 0.03); W.erector.add(W.arm);
    const sg = new THREE.CylinderGeometry(R - 0.05, R - 0.05, RL - 0.1, 8, 1, true, 0, Math.PI / 3); sg.rotateZ(Math.PI / 2); W.seg = new THREE.Mesh(sg, rm); W.erector.add(W.seg);
    W.pieces = [...Array(6)].map((_, k) => { const m = new THREE.Mesh(sg, rm); m.rotation.x = k * Math.PI / 3; m.position.x = -9.2; W.tbm.add(m); return m; });
    // thrust rams (8 around, z<0 half visible)
    W.rams = [...Array(8)].map((_, k) => { const a = k / 8 * 6.28, g = new THREE.Group(); g.position.set(-9.9, Math.cos(a) * (R - 0.6), Math.sin(a) * (R - 0.6)); W.tbm.add(g); g.add(W.cyl(0.22, 0.22, 1.6, M(0x3a3a3a, 0.4, 0.7), 0.8, 0, 0, 10).rotateZ(Math.PI / 2)); const rod = W.cyl(0.12, 0.12, 1, M(0xe8e8e8, 0.2, 0.9), -0.5, 0, 0, 8); rod.rotation.z = Math.PI / 2; g.add(rod); g.userData.rod = rod; return g; });
    // backup gantries + belt
    for (let k = 0; k < 5; k++) { const x = -16 - k * 12; [-1, 1].forEach(s => { W.tbm.add(W.box(0.3, 4.6, 0.3, M(0xe8c82a, 0.4, 0.5), x + s * 5, -0.7, -1.9, 0.02)); W.tbm.add(W.box(0.3, 4.6, 0.3, M(0xe8c82a, 0.4, 0.5), x + s * 5, -0.7, 1.9, 0.02)); }); W.tbm.add(W.box(11, 0.3, 4, M(0xe8c82a, 0.4, 0.5), x, 1.6, 0, 0.02)); W.tbm.add(W.box(9, 1.6, 1.6, M(0x5a6a7a, 0.5, 0.5), x, 0.6, -1.2, 0.05)); }
    W.tbm.add(W.box(64, 0.12, 0.8, M(0x1a1a1a, 0.8), -42, 2.2, 0.6, 0.01));
    W.dirtF = [W.flow([[1, -2.6, -0.6], [-1.6, -2.5, -0.6], [-10, 0.1, -0.6], [-12, 2.35, 0.6], [-74, 2.35, 0.6]], '#8a6a4a', 0.32, 5)]; W.dirtF.forEach(f => W.tbm.add(f));
    W.outF = W.add(W.flow([[-74, AY + 2.35, 0.6], [X0 + 2, AY + 2.35, 0.6]], '#8a6a4a', 0.32, 5));
    W.grind = W.smoke(1.2, AY, 0, 2.5, 20, 0x9a8060, 91); W.add(W.grind);
    W.tbmLight = new THREE.PointLight(0xfff0d8, 120, 30, 1.4); W.tbmLight.position.set(-20, 1.5, 2); W.tbm.add(W.tbmLight);
    for (let k = 0; k < 8; k++) { const L = new THREE.PointLight(0xfff0d8, 40, 18, 1.5); L.position.set(X0 + 10 + k * 12, AY + R - 0.6, -1); W.add(L); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const fx = F(t, LS), face = !!W.shot?.face; W.tbm.visible = t > LS[2]; const intro = t > LS[2] ? sm(pr(t, LS[2], LS[3] - 0.5)) : 0; W.tbm.position.x = fx + (1 - intro) * -60;
    W.ahead.visible = !face; W.ahead.position.x = fx + 1.2 + 80;
    const turn = t > LS[3]; W.head.rotation.x = turn ? (t - LS[3]) * 0.9 : 0; W.grind.position.x = fx + 1.1; W.grind.userData.update(t, t > LS[4] - 0.5 && t < LS[11] ? 0.8 : 0, 1.5);
    W.flights.rotation.x = t > LS[5] ? t * 6 : 0; W.dirtF.forEach(f => fl(f, t > LS[5], 3)); fl(W.outF, t > LS[6], 3);
    const tail = W.tbm.position.x - 10; W.rings.forEach(m => m.visible = m.position.x + RL / 2 < tail + 0.05 || m.position.x < -60);
    // erector builds a ring from 6 pieces (line 7-8), repeating in lines 9-10
    const eb = t > LS[7] ? ((t - LS[7]) % 6.4) / 6.4 : -1, pk = eb < 0 ? -1 : Math.floor(eb * 6), pf = eb * 6 - pk;
    W.pieces.forEach((m, k) => m.visible = eb >= 0 && k < pk); W.seg.visible = eb >= 0; W.erector.rotation.x = eb < 0 ? 0 : pk * Math.PI / 3 + lerp(Math.PI, 0, sm(Math.min(1, pf * 1.6)));
    W.seg.position.y = 0; W.arm.visible = true;
    const push = t > LS[9] ? ((t - LS[9]) / 3.2) % 1 : 0, ext = t > LS[9] ? sm(Math.min(1, push * 2)) : 0; W.rams.forEach(g => { g.userData.rod.scale.y = 0.4 + ext * 1.5; g.userData.rod.position.x = -0.2 - ext * 0.75; });
    // street traffic + pedestrians
    W.cars.forEach((c, k) => { const dir = k % 2 ? 1 : -1, ph = ((t * 0.035 + k * 0.1) % 1); c.position.set(dir * lerp(-150, 150, ph), 0.05, dir > 0 ? 6 : 10); c.rotation.y = dir > 0 ? 0 : Math.PI; });
    W.people.forEach((p, k) => { const dir = k % 2 ? 1 : -1; p.position.set(dir * lerp(-60, 60, ((t * 0.012 + k * 0.13) % 1)) + (k - 4) * 5, 0.15, k % 3 ? -6 : 14); p.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [4, 1.9, 18.5], l0 = [-10, 6, -10], a0 = inView(c0, l0, 4, 0.15, 0.4);
    sh(0, L(1), { cam: c0, cam2: [4.5, 2, 18.8], look: l0, fov: 60, shadow: 30, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [30, 14, 40], cam2: [24, 13, 36], look: [0, 4, -10], fov: 58, shadow: 80 });
    sh(L(2), L(3), { cam: [-10, AY + 4, 34], cam2: [-16, AY + 4, 32], look: [-30, AY, 0], fov: 60, shadow: 60 });
    sh(L(3), L(4), { cam: [9, AY + 1.5, 7], cam2: [8, AY + 1.2, 6.5], look: [1, AY, 0], fov: 60, shadow: 20, face: true });
    sh(L(4), L(5), { cam: [8, AY + 2, 14], cam2: [9, AY + 2, 13], look: [1, AY, -1], fov: 60, shadow: 30 });
    sh(L(5), L(6), { cam: [-2, AY + 1, 11], cam2: [-3, AY + 1.2, 10.5], look: [-5, AY - 1, -1], fov: 60, shadow: 25 });
    sh(L(6), L(7), { cam: [-30, AY + 3, 16], cam2: [-36, AY + 3, 15], look: [-45, AY + 1, 0], fov: 60, shadow: 40 });
    sh(L(7), L(8), { cam: [-4, AY + 1, 9], cam2: [-4.5, AY + 1.2, 8.5], look: [-8, AY, -1], fov: 60, shadow: 20 });
    sh(L(8), L(9), { cam: [1.5, AY + 0.3, 8], cam2: [1, AY + 0.5, 7.6], look: [-3, AY, -1.5], fov: 62, shadow: 20 });
    sh(L(9), L(10), { cam: [1, AY + 1, 8.5], cam2: [1.5, AY + 1, 8.2], look: [-5, AY, -1], fov: 60, shadow: 20 });
    sh(L(10), L(11), { cam: [6, AY + 6, 30], cam2: [2, AY + 7, 29], look: [-14, AY, -2], fov: 58, shadow: 60 });
    sh(L(11), L(12), { cam: [18, 1.8, 20], cam2: [14, 1.9, 19], look: [-6, 2, 6], fov: 60, shadow: 40 });
    const cF = [-92, AY - R + 2.4, 1.8], lF = [-70, AY, -1], aF = inView(cF, lF, 4.2, AY - R + 0.93, 0);
    sh(L(12), D + 1, { cam: cF, cam2: [-92.5, AY - R + 2.5, 1.9], look: lF, fov: 62, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['tunnel', 0, 'A TUNNEL UNDER THE CITY', 'n'], ['move', 1, "BUILDINGS MUSTN'T MOVE", 'p'], ['machine', 2, 'A MACHINE AS LONG AS A TRAIN', 'n'], ['cutters', 3, 'A WHEEL OF CUTTERS', 'n'], ['grinds', 4, 'GRINDING SOIL AND ROCK', 'n'],
    ['screw', 5, 'A SCREW CARRIES DIRT BACK', 'n'], ['Conveyor', 6, 'CONVEYORS TAKE IT OUT', 'n'], ['robot', 7, 'A ROBOT ARM PLACES BLOCKS', 'n'], ['ring', 8, 'A COMPLETE RING', 'ok'], ['hydraulic', 9, 'HYDRAULIC LEGS PUSH', 'n'],
    ['again', 10, 'CUT, PUSH, RING, REPEAT', 'ok'], ['notices', 11, 'NOBODY NOTICES', 'ok'], ['boring', 12, 'TUNNEL BORING MACHINE', 'ok']],
  pins: [],
}, AS);
