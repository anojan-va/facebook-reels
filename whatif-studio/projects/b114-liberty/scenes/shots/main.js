// Statue of Liberty at 1:2 — island (top y=1.5), star fort + stone pedestal up to SB=23, figure on top (head top ≈ SB+17, torch ≈ SB+23).
// Skin = bands (opaque + see-through clones for the x-ray lines), iron pylon + flat-bar web inside, copper turns green at the end.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, ship, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['stone_wall', 'castle_wall_slates', 'leafy_grass', 'brown_planks_05', 'stone_tiles_02'], mod: ['shrub_03', 'wooden_crate_01'] });
const SB = 23, RAD = [[0, 4.4], [3, 4.1], [6, 3.7], [9, 3.3], [12, 2.9], [14.5, 2.9], [15.6, 2.2], [16.2, 0.9], [16.6, 0.9]];
const rad = y => { for (let i = 0; i < RAD.length - 1; i++) if (y <= RAD[i + 1][0]) return lerp(RAD[i][1], RAD[i + 1][1], (y - RAD[i][0]) / (RAD[i + 1][0] - RAD[i][0])); return 0.9; };
const HM = [26, 14, 16]; // hammering set-piece

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.3, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'stone_tiles_02', rep: 8, radius: 400, tint: '#6a7a7a' },
  build(W) {
    const r = rngf(114);
    W.cop = new THREE.MeshPhysicalMaterial({ color: 0xb87333, metalness: 1, roughness: 0.42, side: THREE.DoubleSide });
    W.copT = new THREE.MeshPhysicalMaterial({ color: 0xe0a070, metalness: 0, roughness: 0.9, envMapIntensity: 0.15, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide });
    W.xray = []; W.hideInXray = [];
    const sea = W.add(W.pool(900, 900, '#355f70', 0.93, 40)); sea.position.y = 0.5;
    const isl = W.add(W.cyl(44, 46, 1.6, W.pbr('leafy_grass', { rep: 6, tint: '#7a8a5a' }), 0, 0.8, 0, 64)); flat(isl.material);
    const stone = W.pbr('stone_wall', { rep: 3, tint: '#c8bca8' }), gran = W.pbr('castle_wall_slates', { rep: 3, tint: '#b8b0a4' });
    // star fort (two rotated squares) + pedestal
    [0, Math.PI / 4].forEach(a => { const b = W.box(22, 3, 22, stone, 0, 3, 0, 0.2); b.rotation.y = a; W.add(b); });
    W.add(W.box(14, 4, 14, gran, 0, 6.5, 0, 0.2)); W.add(W.box(11, 11, 11, gran, 0, 14, 0, 0.2)); W.add(W.box(12, 1.2, 12, gran, 0, 20, 0, 0.1)); W.add(W.box(9.5, 2.4, 9.5, gran, 0, 21.8, 0, 0.1));
    // robe bands: lathe with folds, split into bands
    const bands = [[0, 3], [3, 6], [6, 9], [9, 12], [12, 14.5], [14.5, 16.6]];
    const lathe = (y0, y1) => { const pts = []; for (let k = 0; k <= 8; k++) { const y = lerp(y0, y1, k / 8); pts.push(new THREE.Vector2(rad(y), y)); } const g = new THREE.LatheGeometry(pts, 72); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), f = 1 + 0.045 * Math.sin(a * 11 + y * 0.35) * (y < 14 ? 1 : 0.3); p.setX(i, x * f); p.setZ(i, z * f); } g.computeVertexNormals(); return g; };
    W.parts = []; const part = (geo, y0, pos = [0, 0, 0], rot = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(pos[0], SB + pos[1], pos[2]); g.rotation.set(...rot); const o = new THREE.Mesh(geo, W.cop), tr = new THREE.Mesh(geo, W.copT); o.castShadow = o.receiveShadow = true; g.add(o, tr); W.add(g); W.parts.push({ g, o, tr, y0 }); return g; };
    bands.forEach(([a, b]) => part(lathe(a, b), a));
    part(new THREE.SphereGeometry(1.35, 32, 24), 16.6, [0, 17.9, 0.1]);
    W.spikes = [...Array(7)].map((_, i) => { const a = -1.2 + i * 0.4; const c = new THREE.ConeGeometry(0.18, 2.2, 8); c.translate(0, 1.1, 0); const g = part(c, 17.5, [Math.sin(a) * 1.2, 18.6, Math.cos(a) * 0.6 + 0.2], [Math.cos(a) * 0.9 * 0.6, 0, -Math.sin(a) * 0.9]); return g; });
    const arm = new THREE.CylinderGeometry(0.55, 0.75, 6.2, 16); arm.translate(0, 3.1, 0); part(arm, 15, [1.9, 14.8, 0.1], [0.08, 0, -0.18]);
    const cupG = new THREE.CylinderGeometry(0.9, 0.5, 1.0, 20); part(cupG, 21, [3.05, 21.2, 0.6]);
    const tab = new THREE.BoxGeometry(2.3, 3.4, 0.5); part(tab, 10, [-2.6, 11.6, 0.9], [0.2, 0.3, 0.35]);
    const larm = new THREE.CylinderGeometry(0.5, 0.6, 4, 14); larm.translate(0, -2, 0); part(larm, 11, [-2.3, 15, 0.2], [0.5, 0, -0.25]);
    W.flame = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.9, 16), new THREE.MeshStandardMaterial({ color: 0xffd070, metalness: 1, roughness: 0.2, emissive: 0xffa030, emissiveIntensity: 0.6 })); W.flame.position.set(3.05, SB + 22.6, 0.6); W.add(W.flame);
    // iron pylon + web (x-ray only)
    const iron = M(0x3a3e44, 0.5, 0.7), bar = M(0x5a4a3a, 0.5, 0.6);
    W.pylon = new THREE.Group(); W.pylon.position.y = SB; W.add(W.pylon); W.xray.push(W.pylon);
    const P = (i, j, y) => [i * lerp(1.6, 0.7, y / 16), y, j * lerp(1.6, 0.7, y / 16)];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], q, A) => { W.pylon.add(W.line(P(i, j, 0), P(i, j, 16), 0.12, iron)); for (let y = 0; y < 16; y += 2) { const [i2, j2] = A[(q + 1) % 4]; W.pylon.add(W.line(P(i, j, y), P(i2, j2, y + 2), 0.05, iron)); W.pylon.add(W.line(P(i, j, y), P(i2, j2, y), 0.05, iron)); } });
    W.web = new THREE.Group(); W.web.position.y = SB; W.add(W.web); W.xray.push(W.web);
    for (let y = 1.5; y < 15.5; y += 1.5) for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28, rr = rad(y) * 0.95, p = P(Math.cos(a) > 0 ? 1 : -1, Math.sin(a) > 0 ? 1 : -1, y); W.web.add(W.line(p, [Math.cos(a) * rr, y + 0.3, Math.sin(a) * rr], 0.035, bar)); }
    W.armSpine = W.line([1.2, 14, 0], [3, 21, 0.5], 0.12, iron); W.pylon.add(W.armSpine); W.armSpine.position.y -= 0;
    // wind
    W.wind = [0, 1, 2].map(i => W.add(W.flow([[-80, SB + 4 + i * 6, 20 - i * 10], [0, SB + 6 + i * 6, 10 - i * 8], [80, SB + 4 + i * 6, 0 - i * 6]], '#cfe8ff', 0.3, 10)));
    W.loose = [0, 1, 2, 3].map(i => { const a = i * 1.57 + 0.4; return W.add(W.flow([[Math.cos(a) * 1.6, SB + 8, Math.sin(a) * 1.6], [Math.cos(a) * 3.6, SB + 8.3, Math.sin(a) * 3.6]], '#ffd24a', 0.12, 3)); });
    // hammering set-piece: wooden mould + copper sheet + coins
    W.hm = new THREE.Group(); W.hm.position.set(...HM); W.add(W.hm); W.hm.position.y = 1.6;
    W.hm.add(W.box(3.2, 0.8, 2.2, W.mat.woodDark, 0, 0.4, 0, 0.03)); const sh = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.0, 24, 1, true, 0, 2.2), W.cop); sh.rotation.z = Math.PI / 2; sh.position.set(0, 0.5, 0); sh.castShadow = true; W.hm.add(sh); W.sheet = sh;
    W.coins = [0, 1].map(i => { const c = W.cyl(0.12, 0.12, 0.012, M(0xb89040, 0.3, 1), 1.9, 0.82 + i * 0.013, 0.6, 24); W.hm.add(c); return c; }); W.hm.add(W.box(0.6, 0.02, 0.4, W.cop, 1.9, 0.81, 0.15, 0.002));
    // cargo ship with crates
    W.boat = ship(W, { len: 40, boxes: false, hull: 0x2a2a2a }); W.add(W.boat); W.crates = [];
    for (let i = 0; i < 24; i++) { const c = W.place('wooden_crate_01', 0, 0, 2.2, 0, 0); W.scene.remove(c); c.position.set(-12 + (i % 8) * 3.2, 3.9 + Math.floor(i / 8) * 1.6, -2 + (Math.floor(i / 8) % 2) * 1.5); W.boat.add(c); }
    for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = 25 + r() * 15; W.place('shrub_03', Math.cos(a) * d, Math.sin(a) * d, 3 + r() * 2, r() * 6, 1.6); }
    // city skyline far
    for (let i = 0; i < 24; i++) { const h = 20 + r() * 80; W.add(W.box(12, h, 12, M([0x8a9098, 0x6a7480, 0xa8a49a][i % 3], 0.4, 0.3), 180 + r() * 60, h / 2, -200 + i * 16, 0.2)); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; }, xr = !!W.shot?.xray;
    // assembly: hidden until line 9 except x-ray lines (show see-through skin) and the opening/closing
    const ak = pr(t, LS[9], LS[10] - 0.3); const show = t < LS[3] || t > LS[9];
    W.parts.forEach(p => { const on = t > LS[10] || (t > LS[9] && ak > p.y0 / 22) || t < LS[3] - 0.1 && false; p.g.visible = on || xr; p.o.visible = !xr; p.tr.visible = xr; });
    W.flame.visible = t > LS[10] - 0.3 || (t > LS[9] && ak > 0.95);
    const gk = sm(pr(t, LS[10] + 0.3, LS[11])); W.cop.color.setHex(0xb87333).lerp(new THREE.Color(0x6fa894), gk); W.cop.metalness = lerp(1, 0.25, gk); W.cop.roughness = lerp(0.42, 0.75, gk);
    W.web.children.forEach((b, i) => b.visible = t > LS[6] + (i % 90) * 0.02);
    W.wind.forEach(f => fl(f, t > LS[1] && t < LS[2], 10)); W.loose.forEach(f => fl(f, t > LS[7] && t < LS[8], 2));
    W.hm.visible = t > LS[2] - 0.2 && t < LS[5]; W.coins.forEach(c => c.visible = t < LS[3] + 0.2);
    const bt = pr(t, LS[8], LS[9]); W.boat.visible = t > LS[8] - 0.2 && t < LS[9]; W.boat.position.set(lerp(140, 60, bt), 0.5, 40); W.boat.rotation.y = Math.PI;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const a0 = [14, 1.6, 24], c0 = rob(a0, [0, 14, 0], 7, 2.6);
    sh(0, L(1), { cam: [60, 30, 70], cam2: [54, 28, 62], look: [0, 14, 0], fov: 54, shadow: 60, focus: [0, 10, 0] });
    sh(L(1), L(2), { cam: c0, cam2: [c0[0] + 1, c0[1] + 0.3, c0[2] - 0.6], look: [4, 7, 8], fov: 56, shadow: 30, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.4, 'Yes']] } });
    const hm = [HM[0], 2.4, HM[2]];
    sh(L(2), L(3), { cam: [HM[0] + 3.2, 3.2, HM[2] + 2.4], cam2: [HM[0] + 2.8, 3.0, HM[2] + 2.0], look: [HM[0] + 1.6, 2.3, HM[2] + 0.4], fov: 44, shadow: 6, focus: hm });
    const a3 = [HM[0] - 0.4, 1.6, HM[2] + 1.6];
    sh(L(3), L(4), { cam: [HM[0] + 4, 3.4, HM[2] + 4], cam2: [HM[0] + 3.6, 3.3, HM[2] + 3.6], look: hm, fov: 48, shadow: 8, focus: hm, robot: { at: a3, ry: Math.PI * 0.95, anim: 'Punch', seq: [[0.8, 'Punch'], [1.6, 'Punch'], [2.4, 'Punch']] } });
    sh(L(4), L(5), { cam: [HM[0] + 2.4, 3.6, HM[2] + 3], cam2: [HM[0] + 2.2, 3.2, HM[2] + 2.6], look: hm, fov: 46, shadow: 6, focus: hm });
    sh(L(5), L(6), { cam: [26, SB + 10, 30], cam2: [22, SB + 12, 26], look: [0, SB + 8, 0], fov: 54, shadow: 40, focus: [0, SB + 8, 0], xray: true });
    sh(L(6), L(7), { cam: [12, SB + 9, 14], cam2: [10, SB + 10, 12], look: [0, SB + 8, 0], fov: 54, shadow: 30, focus: [0, SB + 8, 0], xray: true });
    sh(L(7), L(8), { cam: [7, SB + 8.6, 8], cam2: [6.5, SB + 8.4, 7.4], look: [0, SB + 8, 0], fov: 54, shadow: 20, focus: [0, SB + 8, 0], xray: true });
    sh(L(8), L(9), { cam: [120, 16, 86], cam2: [112, 14, 80], look: [100, 4, 40], fov: 52, shadow: 60, focus: [70, 4, 40] });
    sh(L(9), L(10), { cam: [40, 30, 44], cam2: [36, 38, 40], look: [0, SB + 6, 0], look2: [0, SB + 12, 0], fov: 56, shadow: 50, focus: [0, SB + 8, 0] });
    sh(L(10), L(11), { cam: [-34, 36, 40], cam2: [-30, 40, 36], look: [0, SB + 10, 0], fov: 56, shadow: 50, focus: [0, SB + 10, 0] });
    sh(L(11), L(12), { cam: [5, SB + 17.5, 7.5], cam2: [4.6, SB + 17.4, 6.8], look: [0, SB + 16, 0], fov: 50, shadow: 12, focus: [0, SB + 12, 0] });
    const aF = [11.1, 1.6, 24.2], cF = [16, 3.4, 34];
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 0.8, cF[1] + 0.3, cF[2] + 1.2], look: [2, 13, 6], fov: 75, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['giant', 0, 'TALLER THAN 15 FLOORS', 'n'], ['winds', 1, 'STRONG SEA WINDS', 'p'], ['copper', 2, 'COPPER: THICK AS 2 COINS', 'n'], ['hammer', 3, 'HAMMERED OVER MOULDS', 'n'], ['thin', 4, 'TOO THIN TO STAND', 'p'],
    ['iron', 5, 'AN IRON TOWER SPINE', 'ok'], ['web', 6, 'A WEB OF IRON BARS', 'ok'], ['loosely', 7, 'HELD LOOSELY: IT CAN MOVE', 'ok'], ['three', 8, '350 PIECES BY SHIP', 'n'], ['rivet', 9, 'RIVETED ON A STONE BASE', 'n'],
    ['green', 10, 'BROWN TO GREEN', 'n'], ['protects', 11, 'GREEN LAYER PROTECTS', 'ok'], ['liberty', 12, 'STATUE OF LIBERTY', 'ok']],
  pins: [],
}, AS);
