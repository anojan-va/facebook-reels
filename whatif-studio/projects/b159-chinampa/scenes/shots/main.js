// Chinampa (1 unit = 1 m). Lake surface y=0, lakebed y=-1.2 (ground dropped). Hero island x in [-2,2], z in [-8,8], top y=0.5. Shore x<-26 (top 0.4).
// Stakes (line 2), woven reed bands (3), mud/plant fill layers (4, x-ray), crops (5), willows (6) + roots (7, x-ray), more islands + canoe (8), seepage (9, x-ray), harvest cycles (10), wide (11).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'farmland_overcast'], tex: ['dry_ground_rocks', 'brick_wall_02'], mod: ['shrub_03', 'shrub_04', 'wooden_bucket_02'] });
const BED = -1.2, TOP = 0.5, HW = 2, HL = 8, SHORE = -26;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tubeM = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 40, r, 6), mat);

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 3.0, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 60, radius: 330, tint: '#5a4a34' },
  build(W) {
    const r = rngf(159); W.ground.position.y = BED;
    W.lake = W.pool(220, 220, 0x4a7a6a, 0.82, 8); W.lake.position.set(20, 0, 0); W.add(W.lake);
    W.bed = W.add(W.box(80, 0.2, 80, M(0x4a3a28, 1), 0, BED - 0.1, 0, 0.01));
    const soil = W.pbr('dry_ground_rocks', { rep: 2, tint: '#5a4430' });
    W.add(W.box(80, 0.4 - BED, 120, W.pbr('dry_ground_rocks', { rep: 10, tint: '#9a8a68' }), SHORE - 40, (0.4 + BED) / 2, 0, 0.2));
    for (let i = 0; i < 20; i++) W.place(i % 2 ? 'shrub_03' : 'shrub_04', SHORE - 4 - r() * 30, -40 + r() * 80, 1 + r() * 1.5, r() * 6, 0.4);
    for (let k = 0; k < 5; k++) { const g = new THREE.Group(); g.position.set(SHORE - 14 - r() * 10, 0.4, -24 + k * 11); W.add(g); g.add(W.box(4, 2.6, 3.5, M(0xc8a880, 0.9), 0, 1.3, 0, 0.03)); g.add(W.box(4.4, 0.2, 3.9, M(0x8a6a44, 0.8), 0, 2.7, 0, 0.02)); }
    // stakes
    const stakeM = M(0x7a5a3a, 0.8); W.stakes = []; const per = []; for (let z = -HL; z <= HL + 0.01; z += 0.8) { per.push([-HW, z]); per.push([HW, z]); } for (let x = -HW + 0.8; x < HW - 0.01; x += 0.8) { per.push([x, -HL]); per.push([x, HL]); }
    per.sort((a, b) => a[1] - b[1]).forEach(([x, z], k) => { const m = W.cyl(0.05, 0.05, TOP + 0.3 - BED, stakeM, x, (TOP + 0.3 + BED) / 2, z, 6); W.add(m); m.userData.k = k / per.length; W.stakes.push(m); });
    // reeds
    W.reedM = M(0xb8a060, 0.9); W.reedG = seeThrough(0xd8c080, 0.2); W.reeds = [];
    for (let y = BED + 0.12, k = 0; y < TOP; y += 0.22, k++) { [-HW, HW].forEach(x => { const m = W.box(0.05, 0.16, 2 * HL, W.reedM, x, y, 0, 0.01); m.userData.k = k; W.add(m); W.reeds.push(m); }); [-HL, HL].forEach(z => { const m = W.box(2 * HW, 0.16, 0.05, W.reedM, 0, y, z, 0.01); m.userData.k = k; W.add(m); W.reeds.push(m); }); }
    W.NR = Math.max(...W.reeds.map(m => m.userData.k)) + 1;
    // fill layers
    const LH = (TOP - BED) / 5; W.layers = [0, 1, 2, 3, 4].map(k => { const m = W.box(2 * HW - 0.08, LH, 2 * HL - 0.08, k === 4 ? soil : M(k % 2 ? 0x5a5a2a : 0x3a2a1a, 1), 0, BED + LH / 2 + k * LH, 0, 0.005); m.receiveShadow = true; W.add(m); m.userData.y = BED + LH / 2 + k * LH; return m; });
    // crops
    W.crops = []; for (let row = 0; row < 4; row++) for (let k = 0; k < 14; k++) { const x = -1.35 + row * 0.9, z = -6.9 + k * 1.06; const corn = row % 2; const m = corn ? new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 7), M(0x6a9a3a, 0.8)) : new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), M(0x7ab84a, 0.8)); if (!corn) m.scale.y = 0.6; m.position.set(x, TOP, z); m.castShadow = true; m.userData.h = corn ? 0.45 : 0.12; W.add(m); W.crops.push(m); }
    // willows + roots
    const willow = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, TOP, z); W.add(g); g.add(W.cyl(0.08 * s, 0.14 * s, 3.2 * s, M(0x5a4a3a, 0.9), 0, 1.6 * s, 0, 7)); for (let k = 0; k < 7; k++) { const b = W.sph(0.7 * s, M(0x8aa84a, 0.85), (Math.cos(k) * 0.6) * s, (2.9 + (k % 3) * 0.35) * s, (Math.sin(k * 1.7) * 0.6) * s, 10); b.scale.y = 1.6; b.castShadow = true; g.add(b); } return g; };
    W.willows = [[-HW + 0.2, -HL + 0.2], [HW - 0.2, -HL + 0.2], [-HW + 0.2, HL - 0.2], [HW - 0.2, HL - 0.2]].map(([x, z]) => willow(x, z));
    const rootM = M(0xc8b090, 0.8); W.roots = []; W.willows.forEach(w => { for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, x = w.position.x, z = w.position.z; const m = tubeM([[x, 0.3, z], [x + 0.3 * Math.cos(a), -0.4, z + 0.3 * Math.sin(a)], [x + 0.5 * Math.cos(a), BED + 0.1, z + 0.5 * Math.sin(a)], [x + 0.9 * Math.cos(a), BED - 0.15, z + 0.9 * Math.sin(a)]], 0.045, rootM); W.add(m); W.roots.push(m); } });
    // other islands
    const island = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); W.add(g); g.add(W.box(2 * HW, TOP - BED, 2 * HL, soil, 0, (TOP + BED) / 2, 0, 0.02)); for (let k = 0; k < 4; k++) g.add(W.box(0.45, 0.3 + 0.2 * ((k + x) % 2), 2 * HL - 1.2, M(k % 2 ? 0x6a9a3a : 0x8ab84a, 0.85), -1.35 + k * 0.9, TOP + 0.15, 0, 0.1)); [[-1.8, -7.8], [1.8, 7.8]].forEach(([wx, wz]) => { g.add(W.cyl(0.1, 0.13, 3, M(0x5a4a3a, 0.9), wx, TOP + 1.5, wz, 6)); const c = W.sph(1.0, M(0x8aa84a, 0.85), wx, TOP + 3.2, wz, 10); c.scale.y = 1.6; g.add(c); }); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
    W.isl8 = [[-7, 0], [7, 0], [14, 0], [0, 19], [7, 19], [0, -19], [7, -19]].map(([x, z]) => island(x, z));
    W.isl11 = []; for (let xi = -3; xi <= 4; xi++) for (let zi = -2; zi <= 2; zi++) { const x = xi * 7, z = zi * 19; if (W.isl8.some(g => g.position.x === x && g.position.z === z) || (x === 0 && z === 0) || x < -21) continue; W.isl11.push(island(x, z)); }
    // canoe
    W.boat = new THREE.Group(); W.add(W.boat); const hull = W.sph(0.5, M(0x7a4a2a, 0.7), 0, 0, 0, 16); hull.scale.set(0.9, 0.5, 4.5); W.boat.add(hull); W.boat.add(W.box(0.5, 0.5, 0.7, M(0x3a6a9a, 0.7), 0, 0.35, 0.5, 0.05)); W.boat.add(W.sph(0.16, M(0xc89a7a, 0.7), 0, 0.75, 0.5, 10));
    const pole = W.cyl(0.025, 0.025, 3.2, M(0x8a6a44, 0.7), 0.35, 1.0, 0.2, 6); pole.rotation.x = 0.4; W.boat.add(pole);
    // seepage
    W.seep = []; for (let k = 0; k < 10; k++) { const x = -1.5 + (k % 5) * 0.75, z = -6 + Math.floor(k / 5) * 5 + (k % 2); W.seep.push(W.add(W.flow([[x + (x > 0 ? 1.2 : -1.2), -0.3, z], [x * 0.7, -0.2, z], [x * 0.5, 0.35, z + 0.2]], '#5ab8ff', 0.05, 2))); }
    W.xray = [W.bed];
  },
  update(W, C, t) {
    const { LS } = C, xr = !!W.shot?.xray; W.ground.position.y = BED;
    W.lake.visible = !xr; W.bed.visible = xr;
    W.stakes.forEach(m => { const ta = LS[2] + 0.2 + m.userData.k * 3.2, k = sm(pr(t, ta, ta + 0.3)); m.visible = k > 0.01 && !(xr && (m.position.x > HW - 0.01 || m.position.z > HL - 0.01)); m.position.y = (TOP + 0.3 + BED) / 2 + (1 - k) * 1.5; });
    W.reeds.forEach(m => { m.visible = t > LS[3] + 0.2 + (m.userData.k / W.NR) * 3.2 && !(xr && (m.position.x > HW - 0.01 || m.position.z > HL - 0.01)); m.material = W.reedM; });
    W.layers.forEach((m, k) => { const ta = LS[4] + 0.3 + k * 0.8, f = sm(pr(t, ta, ta + 0.7)); m.visible = f > 0.01; m.scale.y = Math.max(0.01, f); m.position.y = m.userData.y - (1 - f) * (TOP - BED) / 10; });
    W.layers.forEach(m => { m.material.transparent = xr && t > LS[7]; m.material.opacity = xr && t > LS[7] ? 0.5 : 1; m.material.depthWrite = !(xr && t > LS[7]); });
    const cycle = t > LS[10] && t < LS[11] ? ((t - LS[10]) / (LS[11] - LS[10]) * 3) % 1 : 1;
    W.crops.forEach((m, k) => { const g = sm(pr(t, LS[5] + 1 + (k % 14) * 0.08, LS[6] + 1.5)) * (t > LS[10] && t < LS[11] ? 0.25 + 0.75 * cycle : 1); m.visible = g > 0.02; m.scale.setScalar(Math.max(0.01, g)); if (m.geometry.type === 'SphereGeometry') m.scale.y = 0.6 * Math.max(0.01, g); m.position.y = TOP + m.userData.h * g; });
    W.willows.forEach((w, k) => { const g = sm(pr(t, LS[6] + 0.2 + k * 0.3, LS[7])); w.visible = g > 0.01; w.scale.setScalar(Math.max(0.01, g)); });
    const rk = pr(t, LS[7] + 0.3, LS[8] - 0.3); W.roots.forEach(m => { m.visible = xr && t > LS[7]; m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * Math.max(0.001, rk))); });
    W.isl8.forEach((g, k) => { const f = sm(pr(t, LS[8] + 0.2 + k * 0.25, LS[8] + 1 + k * 0.25)); g.visible = f > 0.01; g.position.y = (1 - f) * -1.8; });
    W.isl11.forEach((g, k) => { const f = sm(pr(t, LS[11] + (k % 12) * 0.15, LS[11] + 0.8 + (k % 12) * 0.15)); g.visible = f > 0.01; g.position.y = (1 - f) * -1.8; });
    W.boat.visible = t > LS[8]; W.boat.position.set(3.5, 0.08, lerp(-28, 30, pr(t, LS[8], LS[12])));
    W.seep.forEach(f => { f.visible = xr && t > LS[9] && t < LS[10]; f.userData.speed = 0.8; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [SHORE - 7.5, 2.0, 3], l0 = [SHORE + 2, 0.7, 0], a0 = inView(c0, l0, 3.8, 0.4, 0.45);
    sh(0, L(1), { cam: c0, cam2: [SHORE - 7.9, 2.05, 3.3], look: l0, fov: 62, shadow: 25, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    const c1 = [SHORE - 7, 1.8, -3.5], a1 = [SHORE - 3.3, 0.4, -2.1]; sh(L(1), L(2), { cam: c1, cam2: [SHORE - 6.8, 1.85, -3.6], look: [SHORE + 6, 0.2, 1], fov: 60, shadow: 20, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[0.3, 'Yes']] } });
    sh(L(2), L(3), { cam: [7, 3, 13], cam2: [6.5, 2.9, 12.5], look: [0, -0.2, 0], fov: 58, shadow: 20 });
    sh(L(3), L(4), { cam: [5, 1.4, 10.5], cam2: [4.7, 1.35, 10.2], look: [1, 0, 4], fov: 56, shadow: 12 });
    sh(L(4), L(5), { cam: [4.2, 0.2, 7], cam2: [4.0, 0.15, 6.7], look: [1.5, -0.4, 3], fov: 58, shadow: 15, xray: true });
    sh(L(5), L(6), { cam: [3, 1.7, 5.5], cam2: [2.8, 1.65, 5.2], look: [0, 0.5, 2.5], fov: 56, shadow: 10 });
    sh(L(6), L(7), { cam: [9, 3, 15], cam2: [9.5, 3.4, 15.5], look: [0, 2, 0], fov: 58, shadow: 20 });
    sh(L(7), L(8), { cam: [6, 0.4, 12.5], cam2: [5.8, 0.35, 12.2], look: [1.8, -0.5, 7.8], fov: 56, shadow: 12, xray: true });
    sh(L(8), L(9), { cam: [22, 14, 32], cam2: [20, 13, 30], look: [3, 0, 0], fov: 58, shadow: 50 });
    sh(L(9), L(10), { cam: [3.7, 0.5, 5.5], cam2: [3.65, 0.45, 5.2], look: [0, -0.35, 1.5], fov: 56, shadow: 12, xray: true });
    sh(L(10), L(11), { cam: [3, 1.9, 5.2], cam2: [2.9, 1.85, 5], look: [0, 0.6, 2], fov: 56, shadow: 10 });
    sh(L(11), L(12), { cam: [-32, 26, 52], cam2: [-28, 30, 56], look: [5, 0, 0], fov: 58, shadow: 80 });
    const cF = [-1.5, 1.9, 11.5], lF = [0, 1.2, 7.4], aF = [0, TOP, 7.4];
    sh(L(12), D + 1, { cam: cF, cam2: [-1.7, 1.95, 11.9], look: lF, fov: 62, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['lake', 0, 'NO MORE DRY LAND TO FARM', 'n'], ['farmland', 1, 'FARMLAND IN THE LAKE', 'n'], ['stakes', 2, 'STAKES IN THE LAKEBED', 'n'], ['reeds', 3, 'WOVEN REEDS', 'n'], ['mud', 4, 'LAYERS OF MUD AND PLANTS', 'n'],
    ['rich', 5, 'RICH SOIL FOR CROPS', 'ok'], ['willow', 6, 'WILLOWS AT THE CORNERS', 'n'], ['roots', 7, 'ROOTS ANCHOR THE ISLAND', 'ok'], ['canals', 8, 'CANALS FOR BOATS', 'n'], ['seeps', 9, 'WATER SEEPS UP', 'ok'],
    ['harvests', 10, 'SEVERAL HARVESTS A YEAR', 'ok'], ['gardens', 11, 'A LAKE OF GARDENS', 'ok'], ['chinampa', 12, 'CHINAMPA', 'ok']],
  pins: [],
}, AS);
