// Noria — photoreal Three.js build reel. River along x (surface y=0) between a low north bank (y=2, z>8) and a high south bank (y=8, z<-8) with fields + town.
// Wheel in the xy-plane at x=0, axle along z at y=6.5, radius 7.2 (dips into the river). Buckets on the -z side; trough at the top feeds a stone aqueduct running -z.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'goegap'], tex: ['sandstone_blocks_08', 'brown_planks_05', 'leafy_grass', 'rocky_terrain_02', 'clay_plaster', 'coast_sand_01'], mod: ['shrub_03', 'shrub_04', 'potted_plant_02', 'boulder_01'] });
const CY = 6.5, R = 7.2, NP = 24, TY = 12.9, cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 4, envI: 1.1 }, ground: { tex: 'leafy_grass', radius: 2 },
  build(W) {
    const r = rngf(77); W.ground.position.y = -60;
    const sand = W.pbr('sandstone_blocks_08', { rep: 0.25 }), wood = W.pbr('brown_planks_05', { rep: 1 }), grass = W.pbr('leafy_grass', { rep: 0.35, tint: '#7a9a50' }), rock = W.pbr('rocky_terrain_02', { rep: 0.15 });
    // banks, river
    W.add(W.box(300, 11, 120, rock, 0, 2.5, -68, 0.01)); W.add(W.box(300, 0.1, 120, grass, 0, 8.02, -68, 0.01));
    W.add(W.box(300, 5, 120, rock, 0, -0.5, 68, 0.01)); W.add(W.box(300, 0.1, 120, grass, 0, 2.02, 68, 0.01));
    W.add(W.box(300, 0.3, 16, W.pbr('coast_sand_01', { rep: 0.2 }), 0, -3, 0, 0.01));
    W.river = new THREE.Mesh(new THREE.PlaneGeometry(300, 16), W.waterM('#3a6a6a', 0.9, 20)); W.river.rotation.x = -Math.PI / 2; W.add(W.river);
    W.current = [-5, -2, 2, 5].map(z => W.add(W.flow([[-60, 0.08, z], [0, 0.08, z + 0.5], [60, 0.08, z]], '#d8f0f0', 0.08, 14)));
    // pillars + axle
    [-1.9, 1.9].forEach(z => W.add(W.box(1.2, CY + 3.5, 1.2, sand, 0, (CY - 3) / 2 + 0.2, z, 0.01)));
    // wheel
    const Wh = W.wheel = new THREE.Group(); Wh.position.set(0, CY, 0); W.add(Wh); const wm = new THREE.MeshStandardMaterial({ map: wood.map, normalMap: wood.normalMap, color: 0x9a7a5a, roughness: 0.8 });
    W.rims = [-0.6, 0.6].map(z => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, 0.16, 8, 72), wm); m.position.z = z; m.castShadow = true; Wh.add(m); return m; });
    W.spokes = []; for (let k = 0; k < 16; k++) [-0.6, 0.6].forEach(z => { const a = k / 16 * Math.PI * 2; const m = W.box(0.18, R, 0.18, wm, Math.cos(a) * R / 2, Math.sin(a) * R / 2, z, 0.001); m.rotation.z = a - Math.PI / 2; Wh.add(m); W.spokes.push(m); });
    W.hub = W.cyl(0.6, 0.6, 2.4, wm, 0, 0, 0, 16); W.hub.rotation.x = Math.PI / 2; Wh.add(W.hub); W.axle = W.cyl(0.18, 0.18, 4.2, new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.6 }), 0, CY, 0, 10); W.axle.rotation.x = Math.PI / 2; W.add(W.axle);
    W.paddles = [...Array(NP)].map((_, k) => { const a = (k + 0.5) / NP * Math.PI * 2; const m = W.box(0.08, 1.1, 1.5, wm, Math.cos(a) * (R + 0.35), Math.sin(a) * (R + 0.35), 0, 0.001); m.rotation.z = a - Math.PI / 2; Wh.add(m); return m; });
    W.buckets = [...Array(NP)].map((_, k) => { const a = k / NP * Math.PI * 2; const g = new THREE.Group(); g.position.set(Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1), -0.98); g.rotation.z = a; Wh.add(g);
      g.add(W.box(0.08, 0.55, 0.6, wm, 0.3, 0, 0, 0.001), W.box(0.6, 0.55, 0.08, wm, 0, 0, -0.3, 0.001), W.box(0.6, 0.55, 0.08, wm, 0, 0, 0.3, 0.001), W.box(0.6, 0.08, 0.6, wm, 0, -0.27, 0, 0.001));
      const w = W.box(0.5, 0.35, 0.5, new THREE.MeshStandardMaterial({ color: 0x4a8a9a, transparent: true, opacity: 0.85, roughness: 0.05 }), 0, -0.08, 0, 0.001); g.add(w); g.userData = { a, w }; return g; });
    W.pour = [...Array(3)].map((_, i) => { const f = W.flow([[0, 0, 0], [0, -1, 0]], '#9ad8e8', 0.1, 3); W.add(f); return f; });
    W.splash = [...Array(16)].map(() => { const m = W.sph(0.08, new THREE.MeshBasicMaterial({ color: 0xe0f4ff, transparent: true, opacity: 0.8 }), 0, 0, 0); m.userData = { a: r() * 6.28, ph: r() }; W.add(m); return m; });
    // trough + aqueduct
    const chan = (x0, z0, z1, y) => { const L = Math.abs(z1 - z0), zc = (z0 + z1) / 2; return [W.box(1.6, 0.25, L, sand, x0, y - 0.45, zc, 0.01), W.box(0.25, 0.7, L, sand, x0 - 0.7, y - 0.1, zc, 0.01), W.box(0.25, 0.7, L, sand, x0 + 0.7, y - 0.1, zc, 0.01)]; };
    W.trough = W.group(W.box(4.4, 0.25, 1.2, sand, 0.4, TY - 0.45, -1.75, 0.01), W.box(4.4, 0.7, 0.2, sand, 0.4, TY - 0.1, -1.25, 0.01));
    W.aq = W.group(...chan(2.6, -1.2, -48, TY), W.box(1.4, TY + 3, 1.4, sand, 2.6, (TY - 3) / 2 - 0.6, -5, 0.01)); for (let z = -10; z >= -46; z -= 4.5) { W.aq.add(W.box(1.2, TY - 8 - 0.6, 1.2, sand, 2.6, 8 + (TY - 8.6) / 2, z, 0.01)); }
    W.aqW = W.box(1.15, 0.12, 46.6, new THREE.MeshStandardMaterial({ color: 0x4a8a9a, roughness: 0.05, transparent: true, opacity: 0.85 }), 2.6, TY - 0.2, -24.6, 0.001); W.add(W.aqW);
    W.aqF = W.add(W.flow([[0.4, TY - 0.15, -1.75], [2.6, TY - 0.1, -2.5], [2.6, TY - 0.1, -47]], '#c8f0ff', 0.1, 12));
    // fields + town
    W.fields = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const m = W.box(9, 0.1, 7, new THREE.MeshStandardMaterial({ color: 0x8a7a50, roughness: 1 }), -18 + i * 10 + (j % 2) * 2, 8.08, -16 - j * 8, 0.001); W.add(m); W.fields.push(m); }
    W.canalF = W.add(W.flow([[2.6, TY - 0.2, -47], [2.6, 8.3, -50], [-25, 8.2, -50], [-25, 8.2, -12]], '#9ad8e8', 0.15, 8));
    const plaster = W.pbr('clay_plaster', { rep: 0.5 }); for (let i = 0; i < 14; i++) { const x = -20 + (i % 7) * 7 + r() * 2, z = -56 - Math.floor(i / 7) * 8 - r() * 2, h = 3 + r() * 3; W.add(W.box(5, h, 5, plaster, x, 8 + h / 2, z, 0.01)); }
    for (let i = 0; i < 20; i++) W.place(i % 2 ? 'shrub_03' : 'shrub_04', -60 + r() * 120, i < 10 ? -12 - r() * 40 : 12 + r() * 30, 1.5 + r(), r() * 6, i < 10 ? 8 : 2);
    
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.current.forEach(f => fl(f, true, 2));
    // build order
    const wk = sm(pr(t, Wt('wheel', 2) - 1, LS[3] - 0.5)); W.rims.forEach(m => m.visible = wk > 0.05); W.spokes.forEach((m, i) => m.visible = i / W.spokes.length < wk); W.hub.visible = W.axle.visible = wk > 0.02;
    W.paddles.forEach((m, i) => m.visible = t > Wt('paddles', 3) - 0.5 + i * 0.06); W.buckets.forEach((g, i) => g.visible = t > Wt('boxes', 5) - 0.5 + i * 0.06);
    // rotation (rad/s), integrates from line 4
    const t0 = Wt('pushes', 4) - 0.3, w = 0.16, ang = t > t0 ? w * (t - t0) - w * 0.8 * (1 - Math.exp(-(t - t0) / 0.8)) : 0; W.wheel.rotation.z = ang;
    // buckets fill at the bottom, spill near the top
    let pours = [];
    W.buckets.forEach(g => { const a = (g.userData.a + ang) % (Math.PI * 2); const deg = a * 180 / Math.PI; const full = deg > 262 || deg < 80; g.userData.w.visible = full && t > Wt('scoops', 6) - 0.6 && g.visible; if (g.visible && deg > 80 && deg < 115 && t > Wt('tip', 8) - 3) pours.push(a); });
    W.pour.forEach((f, i) => { const a = pours[i]; if (a === undefined || t < Wt('scoops', 6)) { f.visible = false; return; } const x = Math.cos(a) * (R - 0.1), y = CY + Math.sin(a) * (R - 0.1); const pts = [[x, y, -0.98], [lerp(x, 0.4, 0.5), TY + 0.2, -1.4], [0.4 + (x * 0.3), TY - 0.2, -1.75]]; const p = f.geometry; f.visible = true; f.userData.speed = 3; if (f.userData.pts) { } W.scene.remove(f); W.pour[i] = W.add(W.flow(pts, '#9ad8e8', 0.1, 3)); W.pour[i].visible = true; f.geometry.dispose(); });
    W.splash.forEach(m => { const u = m.userData, f = (t * 1.5 + u.ph) % 1; m.visible = t > t0 + 1; m.position.set(Math.cos(u.a) * 0.6 + 6.9 * Math.cos(-Math.PI / 2 + 0.15), 0.1 + f * 0.8 * (1 - f) * 3, Math.sin(u.a) * 1.2); });
    const tr = t > Wt('trough', 8) - 0.5; W.trough.visible = t > LS[8] - 1.5 || t > LS[2] + 0.1 && t >= LS[8] - 1.5;
    const aqOn = t > Wt('aqueduct', 9) - 0.8; W.aq.visible = aqOn; W.aqW.visible = aqOn && t > Wt('aqueduct', 9); fl(W.aqF, tr, 2.5); fl(W.canalF, t > Wt('fields', 9) - 0.6, 3);
    const green = sm(pr(t, Wt('fields', 9), LS[10] + 2)); W.fields.forEach(m => m.material.color.setRGB(lerp(0.36, 0.18, green), lerp(0.28, 0.38, green), lerp(0.16, 0.1, green)));
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [26, 7, 40], cam2: [22, 7.5, 36], look: [0, 6, -12], fov: 56, shadow: 60, focus: [0, 5, -8] });
    sh(L(1), L(2), { cam: [12, 11, -22], cam2: [11, 11.2, -20], look: [0, 6, 2], fov: 54, shadow: 30, focus: [6, 8, -10], robot: { at: [6, 8, -10], ry: 2.6, anim: 'Idle' } });
    sh(L(2), L(3), { cam: [22, 8, 28], cam2: [19, 8, 25], look: [0, 6, 0], fov: 56, shadow: 40, focus: [0, 6, 0] });
    sh(L(3), L(4), { cam: [11, 1.8, 6.5], cam2: [10, 1.6, 6], look: [0, 0.6, 0], fov: 52, shadow: 20, focus: [0, 0, 0] });
    sh(L(4), L(5), { cam: [24, 6, 22], cam2: [22, 6, 19], look: [0, 5.5, 0], fov: 56, shadow: 40, focus: [0, 6, 0] });
    sh(L(5), L(7), { cam: [7.5, 3.6, -6.8], cam2: [6.5, 3.4, -6.5], look: [1.5, 1.2, -0.9], fov: 52, shadow: 20, focus: [0, 0, -1] });
    sh(L(7), L(8), { cam: [14, 10.5, -19], cam2: [13, 10.5, -17], look: [2, 6.5, -1], fov: 56, shadow: 40, focus: [2, 6, -1] });
    sh(L(8), L(9), { cam: [7, 16, -9], cam2: [6.2, 15.6, -8], look: [0.6, 12.8, -1.4], fov: 54, shadow: 20, focus: [0.5, 13, -1.5] });
    sh(L(9), L(10), { cam: [32, 24, -12], cam2: [28, 23, -14], look: [-2, 9, -30], fov: 56, shadow: 60, focus: [0, 9, -28] });
    sh(L(10), L(11), { cam: [-26, 8, 26], cam2: [-22, 8.5, 23], look: [0, 6, 0], fov: 56, shadow: 40, focus: [0, 6, 0] });
    sh(L(11), L(12), { cam: [12, 2.6, 15], cam2: [11, 2.7, 13.5], look: [0, 8, 0], fov: 60, shadow: 40, focus: [0, 7, 0] });
    sh(L(12), D + 1, { cam: [-14, 12, -24], cam2: [-15, 12.5, -26], look: [0, 8, -2], fov: 56, shadow: 30, focus: [-4, 8, -11], robot: { at: [-4, 8, -11], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['fields', 0, 'FIELDS HIGH ON THE BANK', 'p'], ['engine', 1, 'NO ENGINE, NO ANIMALS', 'n'], ['wheel', 2, 'GIANT WOODEN WHEEL', 'n'], ['paddles', 3, 'PADDLES IN THE CURRENT', 'n'], ['turns', 4, 'THE RIVER TURNS IT', 'ok'],
    ['boxes', 5, 'WOODEN BOXES', 'n'], ['scoops', 6, 'SCOOP UP WATER', 'n'], ['rise', 7, 'RISE FULL', 'n'], ['trough', 8, 'TIP INTO A TROUGH', 'ok'], ['aqueduct', 9, 'STONE AQUEDUCT', 'n'], ['night', 10, 'DAY AND NIGHT', 'ok'], ['twenty', 11, '20 M TALL, CENTURIES OLD', 'ok'], ['noria', 12, 'NORIA', 'ok']],
  pins: [],
}, AS);
