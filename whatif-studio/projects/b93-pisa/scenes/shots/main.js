// Leaning Tower of Pisa — marble tower at origin leaning toward +x (soft clay side). X-ray shots show a soil cross-section under it
// (front half of the ground removed): sand + clay layers, soft pocket under +x, drill tubes from the -x side pulling soil out.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'farmland_overcast'], tex: ['marble_01', 'leafy_grass', 'stone_tiles_02', 'dirty_concrete', 'brown_planks_05', 'rusty_metal_02', 'white_plaster_02', 'red_brick_03'], mod: ['shrub_03', 'potted_plant_02'] });
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const R0 = 3.4, TH = 3.3, NT = 7, L0 = 0.105, L1 = 0.072; // lean in radians: before / after

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 3.2, envI: 1.0 }, ground: { tex: 'leafy_grass', rep: 6, radius: 260, tint: '#8a9a62' },
  build(W) {
    const r = rngf(93), mar = W.pbr('marble_01', { rep: 1.5, tint: '#f2eee6' }), marD = W.pbr('marble_01', { rep: 1, tint: '#d8d2c6' });
    // piazza paving and a cathedral block for context
    W.pave = W.box(70, 0.1, 18, W.pbr('stone_tiles_02', { rep: 3 }), -10, 0.05, 18, 0.01); W.add(W.pave);
    const cat = new THREE.Group(); cat.position.set(-46, 0, -6); W.add(cat); cat.add(W.box(40, 16, 14, mar, 0, 8, 0, 0.1)); cat.add(W.box(14, 24, 14, mar, 8, 12, 0, 0.1)); cat.add(W.cyl(5, 5, 6, mar, 8, 27, 0, 24)); cat.add(W.sph(5, marD, 8, 30, 0));
    for (let i = 0; i < 8; i++) cat.add(W.cyl(0.35, 0.35, 12, marD, -18 + i * 4.4, 6, 7.2, 12));
    for (let i = 0; i < 14; i++) W.place('shrub_03', -60 + r() * 120, 30 + r() * 30, 3 + r() * 2, r() * 6, 0);
    // tower group, pivot at base centre; leans about z toward +x
    const T = new THREE.Group(); W.add(T); W.tower = T;
    T.add(W.cyl(R0 + 0.4, R0 + 0.5, 1.2, marD, 0, 0.6, 0, 40));
    for (let k = 0; k < NT; k++) { const y = 1.2 + k * TH, rr = R0 - (k ? 0.25 : 0); T.add(W.cyl(rr - 0.6, rr - 0.6, TH, mar, 0, y + TH / 2, 0, 36)); T.add(W.cyl(rr + 0.15, rr + 0.15, 0.35, marD, 0, y + TH - 0.1, 0, 40));
      const n = k ? 24 : 15; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; T.add(W.cyl(0.13, 0.13, TH - 0.5, mar, Math.cos(a) * rr, y + TH / 2 - 0.05, Math.sin(a) * rr, 8)); } }
    const yb = 1.2 + NT * TH; T.add(W.cyl(R0 - 1.0, R0 - 1.0, 3, mar, 0, yb + 1.5, 0, 32)); T.add(W.cyl(R0 - 0.7, R0 - 0.7, 0.3, marD, 0, yb + 3, 0, 32));
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; T.add(W.cyl(0.12, 0.12, 2.5, mar, Math.cos(a) * (R0 - 0.8), yb + 1.5, Math.sin(a) * (R0 - 0.8), 8)); }
    // steel bands on the lower floors
    W.bands = [2.4, 3.6, 5.4, 6.6].map(y => { const b = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.22, 0.12, 8, 48), W.mat.steel); b.rotation.x = Math.PI / 2; b.position.y = y; T.add(b); return b; });
    // cables: from tower collar on the -x (north) side to anchors far away
    W.collar = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.3, 0.18, 8, 48), W.mat.dark); W.collar.rotation.x = Math.PI / 2; W.collar.position.y = 1.2 + 3 * TH; T.add(W.collar);
    W.anch = [-6, 6].map(z => { const a = W.box(3, 2, 3, W.pbr('dirty_concrete', { rep: 1 }), -34, 1, z, 0.1); W.add(a); return a; });
    W.cab = [-6, 6].map(z => { const c = W.line(new THREE.Vector3(-R0, 11, z * 0.25), new THREE.Vector3(-34, 2, z), 0.12, W.mat.galv); W.add(c); return c; });
    // soil cross-section (x-ray): front half removed, so we see the cut face at z=0
    const S = new THREE.Group(); W.add(S); W.soil = S;
    const lay = (h, y, col, x = 0, w = 80) => { const m = W.box(w, h, 30, new THREE.MeshStandardMaterial({ color: col, roughness: 1 }), x, y, -15, 0.01); S.add(m); return m; };
    lay(3, -1.5, 0xd8b878); lay(5, -5.5, 0x9a7448); lay(4, -10, 0xc8a870); lay(6, -15, 0x7a6448);
    W.soft = W.box(14, 4.6, 30.2, new THREE.MeshStandardMaterial({ color: 0x5e5446, roughness: 1 }), 6, -5.6, -15, 0.01); S.add(W.soft);
    S.add(W.box(80, 0.3, 30, W.pbr('leafy_grass', { rep: 4 }), 0, 0.1, -15, 0.01));
    W.tubes = [0, 1, 2].map(i => { const a = new THREE.Vector3(-16 + i * 0.6, 0.2, 0.3), b = new THREE.Vector3(-3.5 + i * 0.6, -3.2 - i * 0.6, 0.3); const c = W.line(a, b, 0.22, W.mat.steel); W.add(c); return [c, a, b]; });
    W.dig = W.tubes.map(([c, a, b]) => W.add(W.flow([[b.x, b.y, 0.6], [a.x, a.y, 0.6], [a.x - 2, a.y + 0.4, 0.6]], '#7a5a3a', 0.16, 3)));
    W.rig = W.box(4, 3, 3, W.mat.yellow, -17, 1.5, 0, 0.1); W.add(W.rig);
    W.sink = [-1, 1].map(s => W.add(W.flow([[s * 3 + 4, -2, 0.4], [s * 3 + 4, -6, 0.4]], '#ff8a3a', 0.2, 3)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.soil.visible = xr; W.pave.visible = !xr;
    // lean: slowly increases in line 0, straightens line 8-9
    const lean = t < LS[8] ? L0 + 0.004 * Math.min(1, t / LS[1]) : lerp(L0 + 0.004, L1, sm(pr(t, LS[8], LS[10] - 0.3)));
    W.tower.rotation.z = -lean;
    W.bands.forEach((b, i) => b.visible = t > LS[4] - 0.3 + i * 0.4);
    const cb = t > LS[5] - 0.2; W.collar.visible = cb; W.anch.forEach(a => a.visible = cb); W.cab.forEach(c => c.visible = cb && t < LS[11]);
    W.tubes.forEach(([c], i) => c.visible = t > LS[6] - 0.2 + i * 0.4 && t < LS[10]); W.rig.visible = t > LS[6] - 0.5 && t < LS[10];
    W.dig.forEach(f => fl(f, xr && t > Wt('pull', 7) - 0.3 && t < LS[9], 2));
    W.sink.forEach(f => fl(f, xr && t > LS[2] + 1 && t < LS[4], 2));
    const hl = xr && t > LS[2] && t < LS[4]; W.soft.material.color.setRGB(hl ? 0.45 + 0.08 * Math.sin(t * 5) : 0.32, hl ? 0.24 : 0.22, hl ? 0.14 : 0.14);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [4, 3, 46], cam2: [6, 4, 42], look: [2, 14, 0], fov: 56, shadow: 60, focus: [0, 14, 0] });
    const a1 = [6, 0, 20], l1 = [1, 6, 0], c1 = rob(a1, l1, 9.5, 3.4);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.4, c1[1] + 0.2, c1[2] - 0.4], look: l1, fov: 58, shadow: 60, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [0, 6, 46], cam2: [0, 5, 42], look: [0, 0, 0], fov: 56, shadow: 80, focus: [0, -4, 0], xray: true });
    sh(L(3), L(4), { cam: [2, 2, 36], cam2: [2, 1, 32], look: [2, -2, 0], fov: 56, shadow: 80, focus: [4, -4, 0], xray: true });
    sh(L(4), L(5), { cam: [10, 4, 12], cam2: [9, 4.6, 11], look: [0, 4, 0], fov: 54, shadow: 30, focus: [0, 4, 0] });
    sh(L(5), L(6), { cam: [-46, 9, 26], cam2: [-43, 9.5, 24], look: [-12, 9, 0], fov: 56, shadow: 70, focus: [-10, 6, 0] });
    sh(L(6), L(7), { cam: [-6, 3, 32], cam2: [-6, 2.5, 28], look: [-8, -2, 0], fov: 56, shadow: 60, focus: [-8, -2, 0], xray: true });
    sh(L(7), L(8), { cam: [-12, 2, 20], cam2: [-11, 1.6, 18], look: [-9, -1, 0], fov: 56, shadow: 40, focus: [-9, -1, 0], xray: true });
    sh(L(8), L(9), { cam: [0, 4, 40], cam2: [0, 3.5, 37], look: [0, 4, 0], fov: 56, shadow: 70, focus: [0, 0, 0], xray: true });
    sh(L(9), L(10), { cam: [0, 8, 56], cam2: [0, 9, 52], look: [1, 13, 0], fov: 54, shadow: 70, focus: [0, 13, 0] });
    sh(L(10), L(11), { cam: [22, 2, 34], cam2: [20, 2.5, 31], look: [0, 14, 0], fov: 56, shadow: 70, focus: [0, 14, 0] });
    sh(L(11), L(12), { cam: [30, 40, 50], cam2: [26, 38, 46], look: [0, 10, 0], fov: 54, shadow: 100, focus: [0, 10, 0] });
    const aF = [7, 0, 22], lF = [0, 6.5, 0], cF = rob(aF, lF, 10, 3.4);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 1, cF[1] + 0.5, cF[2] + 1.5], look: lF, fov: 58, shadow: 80, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['tilting', 0, 'IT LEANS MORE EVERY YEAR', 'n'], ['save', 1, 'SAVE IT!', 'n'], ['softer', 2, 'SOFTER CLAY ON ONE SIDE', 'p'], ['sank', 3, 'THAT SIDE SINKS', 'p'], ['steel', 4, 'STEEL BANDS', 'n'],
    ['cables', 5, 'STEEL CABLES HOLD IT', 'n'], ['drills', 6, 'DRILL UNDER THE HIGH SIDE', 'n'], ['pulls', 7, 'TAKE OUT A LITTLE SOIL', 'n'], ['settles', 8, 'HIGH SIDE SETTLES', 'ok'], ['straighten', 9, 'STRAIGHTER BY ~0.5 M', 'ok'],
    ['love', 10, 'BUT KEEP THE LEAN', 'ok'], ['safe', 11, 'SAFE FOR 200+ YEARS', 'ok'], ['pisa', 12, 'LEANING TOWER OF PISA', 'ok']],
  pins: [],
}, AS);
