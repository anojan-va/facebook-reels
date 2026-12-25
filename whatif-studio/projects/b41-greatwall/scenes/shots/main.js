// Great Wall — photoreal Three.js build reel. A grassy mountain ridge runs along x; its crest winds at z = CZ(x).
// Mountains for x < 14 (brick wall), flat plain for x > 20 (rammed-earth wall). North is -z. Farms + huts on the plain at z ≈ +16.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['leafy_grass', 'castle_brick_07', 'clay_plaster', 'corrugated_iron_02', 'weathered_brown_planks', 'dry_ground_01', 'stone_wall', 'rocky_terrain_02'], mod: ['shrub_03', 'shrub_04', 'rock_07'] });
const cl = x => Math.max(0, Math.min(1, x));
const RH = x => { const m = x < 14 ? 1 : x > 22 ? 0 : 1 - sm((x - 14) / 8); return 0.4 + m * (7 + 2.6 * Math.sin(x * 0.16 + 1) + 1.6 * Math.sin(x * 0.41)); };
const CZ = x => 2.2 * Math.sin(x * 0.07);
const H = (x, z) => { const d = (z - CZ(x)) / (8 + 0.4 * RH(x)); return RH(x) * Math.exp(-d * d) + 0.25 * Math.sin(x * 0.9 + z * 0.6) * Math.sin(z * 0.37); };
const WH = 3.2, WW = 3.0, X0 = -60, X1 = 46, DX = 1.0;

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.0, envI: 0.9 }, ground: { tex: 'leafy_grass', radius: 2 },
  build(W) {
    const r = rngf(41); W.ground.position.y = -50;
    // terrain
    const g = new THREE.PlaneGeometry(240, 160, 240, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i)));
    g.computeVertexNormals(); metreUV(g); W.terrain = W.add(new THREE.Mesh(g, W.pbr('leafy_grass', { rep: 5, tint: '#c4cca8' }))); W.terrain.receiveShadow = true;
    // farms on the plain (south side)
    const field = (x, z, w, d, c) => { const m = W.box(w, 0.04, d, new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }), x, H(x, z) + 0.03, z, 0.01); m.receiveShadow = true; return W.add(m); };
    [[26, 15, 6, 5, '#7a8a3a'], [33, 16, 5, 6, '#a59a4a'], [27, 22, 7, 4, '#5f7a34'], [36, 23, 5, 5, '#8a7a3a'], [20, 20, 4, 5, '#6d8a3c']].forEach(a => field(...a));
    [[30, 11, 0.2], [23, 14, -0.3], [38, 18, 0.5]].forEach(([x, z, ry]) => { const h = W.hut(x, z, 3.4, 3, ry, { tint: '#ddc9a8' }); h.position.y = H(x, z); });
    for (let i = 0; i < 40; i++) { const x = X0 + r() * (X1 - X0), z = (r() < 0.5 ? -1 : 1) * (6 + r() * 30); W.place(i % 3 ? 'shrub_03' : 'rock_07', x, z, 1.2 + r() * 2.2, r() * 6, H(x, z) - 0.1); }
    // wall segments along the crest
    const brick = W.pbr('castle_brick_07', { rep: 0.9, tint: '#c9bba4' }), earth = W.pbr('dry_ground_01', { rep: 0.8, tint: '#c8a77c' }), stoneM = W.pbr('stone_wall', { rep: 0.8, tint: '#b0a898' });
    W.segs = []; W.merl = []; W.cap = [];
    for (let x = X0; x < X1; x += DX) {
      const a = new THREE.Vector3(x, H(x, CZ(x)), CZ(x)), b = new THREE.Vector3(x + DX, H(x + DX, CZ(x + DX)), CZ(x + DX)), len = a.distanceTo(b) + 0.06;
      const rammed = x > 18, grp = new THREE.Group(); grp.position.copy(a).add(b).multiplyScalar(0.5); grp.lookAt(b.x, grp.position.y, b.z); W.add(grp);
      const body = W.box(WW, WH + 2.4, len, rammed ? earth : brick, 0, WH / 2 - 1.2, 0, 0.02); grp.add(body);
      const road = W.box(WW - 0.5, 0.06, len, stoneM, 0, WH + 0.02, 0, 0.005); grp.add(road);
      const mer = W.box(0.35, 0.7, len * 0.5, rammed ? earth : brick, -WW / 2 + 0.17, WH + 0.35, 0, 0.01); grp.add(mer);
      const par = W.box(0.3, 0.45, len, rammed ? earth : brick, WW / 2 - 0.15, WH + 0.22, 0, 0.01); grp.add(par);
      grp.userData = { x, rammed, body, road, mer, par }; W.segs.push(grp);
    }
    // watchtowers
    W.towers = [-44, -28, -12, 4, 30].map(x => { const y = H(x, CZ(x)), t = new THREE.Group(); t.position.set(x, y, CZ(x)); W.add(t);
      t.add(W.box(5, WH + 3.6, 5, x > 18 ? earth : brick, 0, (WH + 3.6) / 2 - 0.8, 0, 0.03)); for (let i = 0; i < 4; i++) for (let j = -2; j <= 2; j += 2) { const s = i % 2 ? 1 : -1, m = W.box(i < 2 ? 0.7 : 0.4, 0.8, i < 2 ? 0.4 : 0.7, brick, i < 2 ? j : s * 2.3, WH + 3.2, i < 2 ? s * 2.3 : j, 0.01); t.add(m); }
      const f = W.fire(x, y + WH + 3.0, CZ(x), 0.9, 16, Math.round(x + 70)), s = W.smoke(x, y + WH + 3.6, CZ(x), 1.6, 12, 0x6a6560, Math.round(x + 90)); return { x, t, f, s }; });
    // rammed-earth build rig (plains, line 3): two board walls + earth layers + rammer pole
    const RX = 32, RY = H(RX, CZ(RX)), RZ = CZ(RX); W.rig = new THREE.Group(); W.rig.position.set(RX, RY, RZ); W.rig.rotation.y = Math.PI / 2; W.add(W.rig);
    const boardM = W.pbr('weathered_brown_planks', { rep: 1 });
    [-1, 1].forEach(s => { for (let k = 0; k < 4; k++) W.rig.add(W.box(0.08, 0.32, 3.4, boardM, s * (WW / 2 + 0.05), 0.2 + k * 0.36, 0, 0.01)); [-1.5, 1.5].forEach(z => W.rig.add(W.box(0.12, 1.8, 0.12, boardM, s * (WW / 2 + 0.16), 0.9, z, 0.01))); });
    W.layers = [...Array(7)].map((_, i) => { const m = W.box(WW, 0.18, 3.3, W.pbr('dry_ground_01', { rep: 0.8, tint: ['#c8a77c', '#b8946a', '#d0b088'][i % 3] }), 0, 0.09 + i * 0.19, 0, 0.005); W.rig.add(m); return m; });
    W.rammer = new THREE.Group(); W.rig.add(W.rammer); W.rammer.add(W.box(0.06, 1.6, 0.06, W.mat.wood, 0, 0.8, 0, 0.01), W.cyl(0.16, 0.18, 0.22, stoneM, 0, 0.05, 0, 16));
    // brick kiln + stone pile (mountains, line 4)
    const KX = -8, KZ = CZ(KX) + 5.5, KY = H(KX, KZ); W.kiln = new THREE.Group(); W.kiln.position.set(KX, KY, KZ); W.add(W.kiln);
    W.kiln.add(W.cyl(1.2, 1.5, 2.0, W.pbr('castle_brick_07', { rep: 1, tint: '#a8644a' }), 0, 1.0, 0, 20)); W.kiln.add(W.box(0.7, 0.8, 0.3, W.mat.black, 0, 0.4, 1.45, 0.02));
    W.kfire = W.fire(KX, KY + 0.1, KZ + 1.55, 0.45, 12, 7); W.ksmoke = W.smoke(KX, KY + 2.1, KZ, 0.9, 10, 0x6a6560, 8);
    W.bricks = []; for (let i = 0; i < 18; i++) { const m = W.box(0.42, 0.12, 0.2, W.pbr('castle_brick_07', { rep: 0.4, tint: '#b8785a' }), KX + 2 + (i % 3) * 0.44, KY + 0.06 + Math.floor(i / 6) * 0.13, KZ - 0.6 + Math.floor(i / 3) % 2 * 0.22, 0.01); W.bricks.push(W.add(m)); }
    W.blocks = []; for (let i = 0; i < 6; i++) { const m = W.box(0.8, 0.45, 0.5, stoneM, KX - 2.6 + (i % 3) * 0.85, KY + 0.22 + Math.floor(i / 3) * 0.46, KZ - 0.5, 0.03); W.blocks.push(W.add(m)); }
    // mortar close-up wall (line 5): a brick panel with white mortar lines
    W.panel = new THREE.Group(); W.panel.position.set(-20, H(-20, CZ(-20) + 9) , CZ(-20) + 9); W.add(W.panel); const bm = W.pbr('castle_brick_07', { rep: 0.35, tint: '#b07a5c' }), mort = new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.9 });
    W.panel.add(W.box(3.0, 1.6, 0.18, mort, 0, 0.8, -0.02, 0.005)); W.pb = []; for (let row = 0; row < 11; row++) for (let c = 0; c < 6; c++) { const m = W.box(0.46, 0.12, 0.2, bm, -1.25 + c * 0.5 + (row % 2) * 0.25 - 0.12, 0.08 + row * 0.145, 0, 0.008); W.panel.add(m); W.pb.push({ m, row }); }
    W.rice = [...Array(30)].map((_, i) => { const m = W.sph(0.025, new THREE.MeshStandardMaterial({ color: 0xf7f4ea, roughness: 0.6 }), -1.3 + (i % 10) * 0.28, 1.75 + Math.floor(i / 10) * 0.05, 0.1, 8); m.scale.set(1, 0.6, 0.6); W.panel.add(m); return m; });
    // local material piles (line 2)
    W.pile = new THREE.Group(); const PX = -9, PZ = 8; W.pile.position.set(PX, H(PX, PZ) - 0.1, PZ); W.add(W.pile);
    const heap = W.sph(1.4, W.pbr('dry_ground_01', { rep: 1, tint: '#b8946a' }), -2.2, 0, 0); heap.scale.set(1, 0.45, 1); W.pile.add(heap);
    for (let i = 0; i < 9; i++) W.pile.add(W.box(0.8, 0.45, 0.5, stoneM, 0.6 + (i % 3) * 0.85, 0.22 + Math.floor(i / 3) * 0.46, -0.2 + (i % 2) * 0.1, 0.03));
    for (let i = 0; i < 6; i++) { const l = W.cyl(0.12, 0.12, 2.6, W.pbr('weathered_brown_planks', { rep: 1 }), 3.8, 0.12 + Math.floor(i / 3) * 0.24, -0.4 + (i % 3) * 0.25, 10); l.rotation.x = Math.PI / 2; W.pile.add(l); }
    // raiders (riders) and soldiers
    const horse = new THREE.MeshPhysicalMaterial({ color: 0x3a2a20, roughness: 0.6 }), cloth = new THREE.MeshPhysicalMaterial({ color: 0x5a1a14, roughness: 0.7 });
    W.raiders = [...Array(9)].map((_, i) => { const g2 = new THREE.Group(); g2.add(W.box(0.45, 0.45, 1.3, horse, 0, 0.9, 0, 0.1), W.box(0.16, 0.5, 0.3, horse, 0, 1.25, 0.65, 0.05), W.cyl(0.13, 0.15, 0.6, cloth, 0, 1.45, -0.05, 10), W.sph(0.12, cloth, 0, 1.85, -0.05)); [-0.4, 0.4].forEach(z => [-0.15, 0.15].forEach(x => g2.add(W.cyl(0.05, 0.05, 0.7, horse, x, 0.35, z, 6)))); g2.userData = { x: 24 + (i % 3) * 2.4 + r(), z0: -34 - Math.floor(i / 3) * 2.5 - r() * 2, ph: r() * 6 }; return W.add(g2); });
    W.raidF = [-1, 0, 1].map(k => W.add(W.flow([[29 + k * 3, 2.5, -30], [29 + k * 3.4, 2.5, -10], [28 + k * 3, 2, 10]], '#ff6a3a', 0.12, 4)));
    W.pathF = W.add(W.flow([...Array(25)].map((_, i) => { const x = X0 + i * (X1 - X0) / 24; return [x, H(x, CZ(x)) + 5.5, CZ(x)]; }), '#ffd24a', 0.18, 10));
    W.signalF = W.add(W.flow(W.towers.map(o => [o.x, H(o.x, CZ(o.x)) + WH + 6, CZ(o.x)]).reverse(), '#ff8a3a', 0.16, 6));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // wall growth: before line 3 none; plains section (x>18) only during line 3; mountains grow along the ridge in line 6
    const gx = t < LS[6] ? -10 : lerp(-10, X1 + 2, sm(pr(t, Wt('ridgelines', 6) - 0.6, LS[7] - 0.4)));
    const gxM = t < LS[6] ? -26 : lerp(-26, X0 - 2, sm(pr(t, Wt('ridgelines', 6) - 0.6, LS[7] - 0.4))); // mountain growth west
    const plain = t > LS[3] - 0.2;
    W.segs.forEach(g => { const { x, rammed } = g.userData; let on = false, k = 1;
      if (rammed) { on = (plain && x > 24 && x < 40 && !(W.rig.visible && x > 30 && x < 33.5)) || (t > Wt('ridgelines', 6) - 0.6 && x < gx); if (on && t < LS[6]) k = sm(pr(t, Wt('layer', 3) - 1.5 + (x - 24) * 0.08, Wt('layer', 3) + 0.8 + (x - 24) * 0.08)); }
      else { on = t > LS[4] - 0.2 && x > gxM && x < (t < LS[6] ? -10 : gx); if (on && t < LS[6]) k = sm(pr(t, LS[4] + (x + 26) * 0.12, LS[4] + 1.6 + (x + 26) * 0.12)); }
      g.visible = on && k > 0.01; g.scale.y = Math.max(0.02, k); const top = t > Wt('notches', 8) - 0.3; g.userData.mer.visible = top; g.userData.par.visible = t > LS[7] - 0.3; });
    W.towers.forEach((o, i) => { const k = eo(pr(t, Wt('watchtower', 9) - 0.5 + i * 0.25, Wt('watchtower', 9) + 0.5 + i * 0.25)); o.t.visible = k > 0.01; o.t.scale.set(1, Math.max(0.01, k), 1);
      const fk = t > Wt('signal', 10) - 0.2 + i * 0.7 ? 1 : 0; o.f.userData.update(t, fk); o.s.userData.update(t, fk, 6); });
    fl(W.signalF, t > Wt('smoke', 10) - 0.2 && t < LS[11], 1.6);
    // rammed earth rig
    W.rig.visible = t > LS[3] - 0.3 && t < LS[4]; W.layers.forEach((m, i) => { m.visible = t > Wt('packs', 3) + i * 0.6; }); const n = Math.max(0, W.layers.filter(m => m.visible).length);
    W.rammer.position.set(0.5 * Math.sin(t * 1.3), 0.2 + n * 0.19 + Math.abs(Math.sin(t * 6)) * 0.5, 0.8 * Math.cos(t * 0.9));
    // kiln + bricks
    W.pile.visible = t > LS[2] - 0.2 && t < LS[3]; W.kiln.visible = t > LS[4] - 0.3 && t < LS[7]; W.kfire.userData.update(t, t > Wt('fires', 4) - 0.3 && t < LS[6] ? 1 : 0); W.ksmoke.userData.update(t, t > Wt('fires', 4) && t < LS[6] ? 1 : 0, 3);
    W.bricks.forEach((m, i) => { m.visible = t > Wt('bricks', 4) + i * 0.08 && t < LS[7]; }); W.blocks.forEach((m, i) => { m.visible = t > Wt('cuts', 4) + i * 0.15 && t < LS[7]; });
    // mortar panel
    W.panel.visible = t > LS[5] - 0.3 && t < LS[6]; W.pb.forEach(({ m, row }) => { m.visible = t > LS[5] + row * 0.25; }); W.rice.forEach((m, i) => { m.visible = t > Wt('sticky', 5) - 0.1 + i * 0.03; m.position.y = 1.85 - sm(pr(t, Wt('sticky', 5) + i * 0.03, Wt('sticky', 5) + 0.8 + i * 0.03)) * (0.2 + (i % 5) * 0.25); });
    // raiders (line 0, and again in line 10 stopped by the wall)
    const rOn = t < LS[1] + 0.1 || (t > Wt('raiders', 10) - 0.3 && t < Wt('signal', 10) + 2.5);
    W.raiders.forEach(g => { const u = g.userData; g.visible = rOn; const tt = t < LS[2] ? t : t - Wt('raiders', 10) + 0.3; const z = t < LS[2] ? u.z0 + tt * 4.2 : Math.min(u.z0 + 14 + tt * 3.5, -6.5 - (u.z0 + 34) * -0.2); g.position.set(u.x, H(u.x, z) + Math.abs(Math.sin(t * 9 + u.ph)) * 0.12, z); g.rotation.y = 0; });
    W.raidF.forEach(f => fl(f, t < LS[1], 1.6)); fl(W.pathF, t > Wt('thousands', 1) - 0.3 && t < LS[2] + 0.5, 1.4);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), y = (x, z) => H(x, z);
    sh(0, L(1), { cam: [40, 9, 34], cam2: [37, 8, 30], look: [29, 1.5, -6], fov: 50, shadow: 40, focus: [29, 1, 0] });
    sh(L(1), L(2), { cam: [64, 34, 62], cam2: [56, 30, 56], look: [-6, 4, 0], fov: 52, shadow: 70, focus: [0, 4, 0] });
    sh(L(2), L(3), { cam: [-4, y(-4, 16) + 3.2, 16], cam2: [-5, y(-5, 15) + 2.8, 14.6], look: [-8.5, y(-9, 8) + 0.6, 8], fov: 48, shadow: 14, focus: [-9, y(-9, 8), 8] });
    sh(L(3), L(4), { cam: [37, 3.4, 9], cam2: [36, 3.0, 7.6], look: [32, 1.6, CZ(32)], fov: 48, shadow: 10, focus: [32, 1.2, CZ(32)], robot: { at: [31, y(31, 4.3), 4.3], ry: 0.4, anim: 'Idle', seq: [[0.8, 'Punch'], [2.4, 'Punch'], [4.0, 'Yes']] } });
    sh(L(4), L(5), { cam: [-1, y(-1, 13) + 3.4, 13], cam2: [-2.5, y(-2.5, 12) + 3, 12], look: [-8, y(-8, 6) + 1.6, CZ(-8) + 3], fov: 48, shadow: 14, focus: [-8, y(-8, 6), 5] });
    sh(L(5), L(6), { cam: [-19, y(-20, 13) + 1.1, 13.4], cam2: [-19.6, y(-20, 12.4) + 1.0, 12.6], look: [-20, y(-20, CZ(-20) + 9) + 0.9, CZ(-20) + 9], fov: 44, shadow: 5, focus: [-20, y(-20, 9) + 1, 9] });
    sh(L(6), L(7), { cam: [30, 30, 46], cam2: [20, 28, 44], look: [-12, 5, 0], fov: 52, shadow: 70, focus: [-10, 5, 0] });
    sh(L(7), L(8), { cam: [-4.5, y(-9, CZ(-9)) + WH + 1.8, CZ(-9) + 6.5], cam2: [-5, y(-9, CZ(-9)) + WH + 1.6, CZ(-9) + 6], look: [-9.5, y(-9.5, CZ(-9.5)) + WH + 0.7, CZ(-9.5)], fov: 46, shadow: 12, focus: [-9, y(-9, CZ(-9)) + WH, CZ(-9)], robot: { at: [-7, y(-7, CZ(-7)) + WH + 0.08, CZ(-7) + 0.3], to: [-11, y(-11, CZ(-11)) + WH + 0.08, CZ(-11) + 0.3], dur: 4.5, ry: -1.5, anim: 'Walking' } });
    sh(L(8), L(9), { cam: [-4, y(-9, CZ(-9)) + WH + 2.6, CZ(-9) - 8.5], cam2: [-4.8, y(-9, CZ(-9)) + WH + 2.4, CZ(-9) - 7.8], look: [-9.5, y(-9.5, CZ(-9.5)) + WH + 0.4, CZ(-9.5)], fov: 46, shadow: 14, focus: [-9, y(-9, CZ(-9)) + WH, CZ(-9)] });
    sh(L(9), L(10), { cam: [14, 22, 34], cam2: [10, 20, 32], look: [-14, 7, 0], fov: 50, shadow: 50, focus: [-12, 6, 0] });
    sh(L(10), L(11), { cam: [42, 14, 26], cam2: [38, 15, 24], look: [8, 8, -4], fov: 52, shadow: 60, focus: [10, 6, 0] });
    sh(L(11), L(12), { cam: [70, 46, 70], cam2: [82, 56, 84], look: [-10, 4, 0], fov: 52, shadow: 90, focus: [0, 4, 0] });
    sh(L(12), C.DUR + 1, { cam: [-4.5, y(-5, CZ(-5)) + WH + 4.5, 11], cam2: [-4, y(-5, CZ(-5)) + WH + 8, 17], look: [-6, y(-5, CZ(-5)) + WH + 0.6, -1], fov: 54, shadow: 40, focus: [-5, y(-5, CZ(-5)) + WH, CZ(-5)], robot: { at: [-5, y(-5, CZ(-5)) + WH + 0.08, CZ(-5) + 0.4], ry: 0.05, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['raiders', 0, 'RAIDERS FROM THE NORTH', 'p'], ['farms', 0, 'UNDEFENDED FARMS', 'p'], ['thousands', 1, 'THOUSANDS OF KM', 'n'], ['close', 2, 'USE LOCAL MATERIALS', 'ok'],
    ['packs', 3, 'RAMMED EARTH', 'n'], ['cuts', 4, 'CUT STONE', 'n'], ['fires', 4, 'FIRED BRICKS', 'n'], ['lime', 5, 'LIME MORTAR', 'n'], ['sticky', 5, '+ STICKY RICE', 'ok'],
    ['ridgelines', 6, 'FOLLOW THE RIDGES', 'ok'], ['road', 7, 'ROAD ON TOP', 'n'], ['notches', 8, 'BATTLEMENTS', 'n'], ['watchtower', 9, 'WATCHTOWERS', 'n'], ['signal', 10, 'SIGNAL FIRES', 'ok'],
    ['twenty', 11, '20,000+ KM', 'ok'], ['great', 12, 'GREAT WALL OF CHINA', 'ok']],
  pins: [],
}, AS);
