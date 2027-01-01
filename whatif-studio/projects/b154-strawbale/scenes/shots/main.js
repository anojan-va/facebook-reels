// Straw bale house (1 unit = 1 m). Stone base 0.5 high; 6 courses of bales (0.9 x 0.45 x 0.36). Front wall z=+2.2 (window + door openings), back z=-2.2, sides x=+-2.97.
// Bales instanced; plaster = second instanced layer (slightly bigger) growing in line 8. Ghost bales + stakes in x-ray (line 5).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'farmland_overcast'], tex: ['dry_ground_rocks', 'white_plaster_02', 'rock_wall_10', 'brick_wall_02'], mod: ['shrub_03', 'wooden_bucket_02', 'wooden_crate_01'] });
const B0 = 0.5, CH = 0.45, NC = 6, WT = B0 + NC * CH;
const strawTex = (bands = true) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rngf(5); g.fillStyle = '#c8a050'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { g.strokeStyle = ['#e8c870', '#a88038', '#d8b060', '#8a6a2a'][Math.floor(r() * 4)]; g.lineWidth = 1 + r() * 1.5; const x = r() * 256, y = r() * 256, a = (r() - 0.5) * 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 22); g.stroke(); } if (bands) { g.fillStyle = '#5a4a2a'; g.fillRect(0, 80, 256, 5); g.fillRect(0, 170, 256, 5); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 3.0, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 50, radius: 330, tint: '#b8a070' },
  build(W) {
    const r = rngf(154), st = strawTex(), strawM = new THREE.MeshStandardMaterial({ map: st, roughness: 0.95 }), wood = M(0x7a5a3a, 0.7, 0.05);
    // field of straw
    const ft = strawTex(false); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(90, 90); const fm = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ map: ft, roughness: 1, transparent: true, opacity: 0.9, depthWrite: false })); fm.rotation.x = -Math.PI / 2; fm.position.y = 0.03; W.add(fm);
    for (let i = 0; i < 20; i++) W.place('shrub_03', -60 + r() * 120, -40 - r() * 30, 2 + r() * 2, r() * 6);
    // field bales (line 2)
    W.fbales = [...Array(8)].map((_, k) => { const m = W.box(0.9, 0.45, 0.36, strawM, -4 + k * 1.6 + r() * 0.3, 0.225, 8 + r() * 1.2, 0.03); m.rotation.y = r() * 0.6; m.castShadow = true; W.add(m); return m; });
    // stone base ring
    const stone = W.pbr('rock_wall_10', { rep: 2, tint: '#b8aa98' }); W.base = new THREE.Group(); W.add(W.base);
    [[0, 2.2, 6.6, 0.5], [0, -2.2, 6.6, 0.5]].forEach(([x, z, w, d]) => W.base.add(W.box(w, B0, d, stone, x, B0 / 2, z, 0.05))); [-2.97, 2.97].forEach(x => W.base.add(W.box(0.5, B0, 3.9, stone, x, B0 / 2, 0, 0.05)));
    W.base.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    // bale positions
    const P = []; const tile = (a, b, odd, f) => { let x = a, len = odd ? 0.45 : 0.9; while (x < b - 1e-3) { const l = Math.min(len, b - x); f(x + l / 2, l / 0.9); x += l; len = 0.9; } };
    const opens = c => [...(c >= 2 && c <= 3 ? [[-1.8, -0.9]] : []), ...(c <= 3 ? [[0.9, 1.8]] : [])];
    for (let c = 0; c < NC; c++) { const y = B0 + CH / 2 + c * CH, odd = c % 2; let a = -3.15; [...opens(c), [3.15, 3.15]].forEach(([o0, o1]) => { tile(a, o0, odd && a === -3.15, (x, sx) => P.push([x, y, 2.2, 0, sx])); a = o1; });
      tile(-3.15, 3.15, odd, (x, sx) => P.push([x, y, -2.2, 0, sx])); [-2.97, 2.97].forEach(x => tile(-1.8, 1.8, odd, (z, sx) => P.push([x, y, z, Math.PI / 2, sx]))); }
    W.P = P; W.NB = P.length; const bg = new THREE.BoxGeometry(0.9, CH - 0.01, 0.36);
    W.bales = new THREE.InstancedMesh(bg, strawM, W.NB); W.ghost = new THREE.InstancedMesh(bg, seeThrough(0xe8c870, 0.2), W.NB); W.plas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.92, CH + 0.005, 0.44), W.pbr('white_plaster_02', { rep: 1, tint: '#ece4d4' }), W.NB);
    [W.bales, W.plas].forEach(m => { m.castShadow = m.receiveShadow = true; W.add(m); }); W.add(W.ghost); W._m = new THREE.Matrix4();
    W.stakes = []; for (let x = -2.7; x <= 2.71; x += 0.9) [2.2, -2.2].forEach(z => W.stakes.push(W.add(W.cyl(0.025, 0.025, WT - B0 + 0.2, M(0xa87a4a, 0.7), x, (WT + B0) / 2, z, 6))));
    [-2.97, 2.97].forEach(x => [-0.9, 0, 0.9].forEach(z => W.stakes.push(W.add(W.cyl(0.025, 0.025, WT - B0 + 0.2, M(0xa87a4a, 0.7), x, (WT + B0) / 2, z, 6)))));
    W.xray = [W.ghost, ...W.stakes];
    // frames
    W.frames = new THREE.Group(); W.add(W.frames); const fr = (x0, x1, y0, y1) => { [[x0, (y0 + y1) / 2, 0.08, y1 - y0], [x1, (y0 + y1) / 2, 0.08, y1 - y0], [(x0 + x1) / 2, y0, x1 - x0, 0.08], [(x0 + x1) / 2, y1, x1 - x0, 0.08]].forEach(([x, y, w, h]) => W.frames.add(W.box(w, h, 0.4, wood, x, y, 2.2, 0.01))); };
    fr(-1.8, -0.9, B0 + 2 * CH, B0 + 4 * CH); fr(0.9, 1.8, B0, B0 + 4 * CH); W.frames.add(W.box(0.9, 0.9, 0.04, seeThrough(0xcfe8f0, 0.3), -1.35, B0 + 3 * CH, 2.2, 0.005)); W.door = W.box(0.86, 1.78, 0.06, M(0x5a3a22, 0.6), 1.35, B0 + 0.89, 2.25, 0.01); W.frames.add(W.door);
    // top beam
    W.beam = new THREE.Group(); W.add(W.beam); W.beam.add(W.box(6.5, 0.2, 0.4, wood, 0, WT + 0.1, 2.2, 0.02)); W.beam.add(W.box(6.5, 0.2, 0.4, wood, 0, WT + 0.1, -2.2, 0.02)); [-2.97, 2.97].forEach(x => W.beam.add(W.box(0.4, 0.2, 4.8, wood, x, WT + 0.1, 0, 0.02)));
    W.beam.traverse(o => o.castShadow = true);
    // roof
    W.roof = new THREE.Group(); W.add(W.roof); const RH = 1.5, half = 3.4, len = Math.hypot(half, RH), ang = Math.atan2(RH, half);
    [-1, 1].forEach(s => { const p = W.box(8, 0.12, len, M(0x6a3a2a, 0.7, 0.05), 0, WT + 0.2 + RH / 2, s * half / 2, 0.02); p.rotation.x = s * ang; p.castShadow = true; W.roof.add(p); });
    const gab = new THREE.Shape(); gab.moveTo(-2.4, 0); gab.lineTo(2.4, 0); gab.lineTo(0, RH * 2.4 / half); gab.closePath(); [-2.97, 2.97].forEach(x => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(gab, { depth: 0.1, bevelEnabled: false }), wood); m.rotation.y = Math.PI / 2; m.position.set(x, WT + 0.2, 0); W.roof.add(m); });
    // heat comparison samples
    W.samp = new THREE.Group(); W.add(W.samp); W.samp.add(W.box(1.2, 2, 0.45, new THREE.MeshStandardMaterial({ map: st, roughness: 0.95 }), 6.8, 1, 6, 0.02)); W.samp.add(W.box(1.24, 2.02, 0.5, seeThrough(0xece4d4, 0.25), 6.8, 1, 6, 0.01)); W.samp.add(W.box(1.2, 2, 0.1, W.pbr('brick_wall_02', { rep: 1 }), 9, 1, 6, 0.01));
    W.hThick = [0.6, 1.0, 1.4].map(y => W.add(W.flow([[6.8, y, 4.6], [6.8, y, 5.7], [6.8, y + 0.15, 4.8]], '#ff8a3a', 0.1, 3))); W.hThin = [0.6, 1.0, 1.4].map(y => W.add(W.flow([[9, y, 4.6], [9, y, 7.6]], '#ff8a3a', 0.1, 3)));
    for (let i = 0; i < 3; i++) W.place('wooden_crate_01', 5 + i * 0.9, -1 - i * 0.5, 1, r() * 3);
  },
  update(W, C, t) {
    const { LS } = C, xr = !!W.shot?.xray, fl = (f, on) => { f.visible = on; f.userData.speed = 1.5; };
    W.fbales.forEach((m, k) => { const kk = eo(pr(t, LS[2] + 0.2 + k * 0.25, LS[2] + 0.8 + k * 0.25)); m.visible = kk > 0.01 && t < LS[4]; m.scale.setScalar(Math.max(0.01, kk)); });
    const bk = sm(pr(t, LS[3] + 0.2, LS[3] + 1.8)); W.base.visible = bk > 0.01; W.base.scale.y = Math.max(0.01, bk);
    const ns = t < LS[4] ? 0 : Math.floor(W.NB * pr(t, LS[4] + 0.1, LS[5] - 0.2)), np = t < LS[8] ? 0 : Math.floor(W.NB * pr(t, LS[8] + 0.2, LS[9] - 0.3));
    const v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), z0 = new THREE.Vector3(1e-5, 1e-5, 1e-5);
    W.P.forEach((p, i) => { q.setFromEuler(e.set(0, p[3], 0)); v.set(p[0], p[1], p[2]); const sc = new THREE.Vector3(p[4], 1, 1); W._m.compose(v, q, i < ns && !xr ? sc : z0); W.bales.setMatrixAt(i, W._m); W._m.compose(v, q, i < ns ? sc : z0); W.ghost.setMatrixAt(i, W._m); W._m.compose(v, q, i < np && !xr ? sc : z0); W.plas.setMatrixAt(i, W._m); });
    W.bales.instanceMatrix.needsUpdate = W.ghost.instanceMatrix.needsUpdate = W.plas.instanceMatrix.needsUpdate = true;
    W.stakes.forEach((s, k) => { s.visible = xr && t > LS[5] + 0.3 + (k % 10) * 0.12; });
    const fk = sm(pr(t, LS[6] + 0.2, LS[6] + 1.5)); W.frames.visible = fk > 0.01; W.frames.scale.setScalar(Math.max(0.01, fk)); W.frames.position.set(0, 0, 2.2 * (1 - fk));
    const bm = sm(pr(t, LS[7] + 0.2, LS[7] + 1.6)); W.beam.visible = bm > 0.01; W.beam.position.y = (1 - bm) * 3;
    const rf = sm(pr(t, LS[7] + 1.8, LS[8] - 0.3)); W.roof.visible = rf > 0.01; W.roof.position.y = (1 - rf) * 4;
    const sOn = t > LS[10] && t < LS[11]; W.samp.visible = sOn; W.hThick.forEach(f => fl(f, sOn)); W.hThin.forEach(f => fl(f, sOn));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [5, 1.6, 9], l0 = [0, 1, 0], a0 = inView(c0, l0, 3.8, 0, 0.45);
    sh(0, L(1), { cam: c0, cam2: [5.3, 1.65, 9.4], look: l0, fov: 60, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [-9, 2.2, 14], cam2: [-8, 2.1, 13], look: [5, 0, 2], fov: 58, shadow: 30 });
    sh(L(2), L(3), { cam: [5, 1.4, 12.5], cam2: [4.5, 1.35, 12.2], look: [0, 0.3, 8.5], fov: 58, shadow: 15 });
    sh(L(3), L(4), { cam: [6, 3.5, 7.5], cam2: [5.5, 3.4, 7], look: [0, 0.3, 0], fov: 58, shadow: 15 });
    sh(L(4), L(5), { cam: [7, 3.8, 8], cam2: [6.5, 3.9, 7.6], look: [0, 1.4, 0], fov: 58, shadow: 15 });
    sh(L(5), L(6), { cam: [4.5, 3.4, 5.5], cam2: [4.2, 3.3, 5.2], look: [0, 1.8, 1], fov: 58, shadow: 12, xray: true });
    sh(L(6), L(7), { cam: [1.5, 1.8, 6.5], cam2: [1.3, 1.75, 6.2], look: [-0.3, 1.5, 2.2], fov: 58, shadow: 12 });
    sh(L(7), L(8), { cam: [6, 5, 7], cam2: [6.5, 5.5, 7.5], look: [0, 3.4, 0], fov: 58, shadow: 15 });
    sh(L(8), L(9), { cam: [6.5, 2.2, 7.5], cam2: [6, 2.1, 7], look: [0, 1.6, 0], fov: 58, shadow: 15 });
    sh(L(9), L(10), { cam: [2.8, 1.6, 4.8], cam2: [2.6, 1.55, 4.6], look: [0, 1.5, 2.2], fov: 58, shadow: 10, wx: 'drizzle' });
    sh(L(10), L(11), { cam: [8, 1.6, 9.8], cam2: [7.9, 1.6, 9.5], look: [7.9, 1.1, 6], fov: 58, shadow: 10 });
    sh(L(11), L(12), { cam: [9, 3, 11], cam2: [8.5, 2.9, 10.5], look: [0, 2.2, 0], fov: 58, shadow: 20, wx: 'drizzle' });
    const cF = [3.6, 1.6, 8.2], lF = [0, 1.9, 2], aF = inView(cF, lF, 3.8, 0, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [3.9, 1.65, 8.6], look: lF, fov: 62, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['warm', 0, 'A WARM HOUSE FROM WASTE', 'n'], ['straw', 1, 'LEFTOVER STRAW', 'n'], ['bales', 2, 'TIGHT, HEAVY BALES', 'n'], ['stone', 3, 'A RAISED STONE BASE', 'n'], ['bricks', 4, 'STACKED LIKE BRICKS', 'n'],
    ['stakes', 5, 'WOODEN STAKES HOLD THEM', 'n'], ['windows', 6, 'WINDOW AND DOOR FRAMES', 'n'], ['beam', 7, 'A BEAM SPREADS THE WEIGHT', 'n'], ['plaster', 8, 'THICK LIME PLASTER', 'n'], ['rain', 9, 'NO RAIN, INSECTS OR FIRE', 'ok'],
    ['heat', 10, 'HEAT STAYS IN', 'ok'], ['roof', 11, 'A WIDE ROOF', 'ok'], ['straw', 12, 'STRAW BALE HOUSE', 'ok']],
  pins: [],
}, AS);
