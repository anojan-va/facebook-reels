// Palm island — straight coast along x at z=0 (land z<0, y 2), sea z>0 (y 0.4). Palm built out to sea: trunk along +z (x 0, z 20..150),
// 17 fronds from the trunk end fanning out, crescent breakwater around it. Dredger sprays sand ("rainbowing"). Seabed sand rises.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['coast_sand_01', 'dirty_concrete', 'asphalt_02', 'aerial_rocks_02', 'rock_wall_10', 'metal_plate', 'white_plaster_02', 'leafy_grass'], mod: ['boulder_01', 'rock_07', 'shrub_03'] });
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const NF = 17, TZ0 = 14, TZ1 = 120, CR = 175;

reel({
  env: { hdri: 'goegap', sunI: 3.6, envI: 1.0, skyRadius: 360, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 12, radius: 700, tint: '#c8b898' },
  build(W) {
    const r = rngf(98), sand = W.pbr('coast_sand_01', { rep: 6, tint: '#e8d8b0' }), conc = W.pbr('dirty_concrete', { rep: 2 }), asph = W.pbr('asphalt_02', { rep: 4 }), rockM = W.pbr('aerial_rocks_02', { rep: 2, tint: '#a09080' });
    W.add(W.box(900, 2, 400, W.pbr('coast_sand_01', { rep: 30, tint: '#d8c8a0' }), 0, 1, -200, 0.5));
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), W.waterM('#2a8aa0', 0.9, 60)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.set(0, 0.6, 250); W.add(W.sea);
    // city on the coast
    for (let i = 0; i < 40; i++) { const h = 10 + r() * 60 * (i < 6 ? 2 : 1), x = -380 + r() * 760; if (Math.abs(x) < 30) continue; W.add(W.box(8 + r() * 6, h, 8 + r() * 6, W.pbr('white_plaster_02', { rep: 2, tint: ['#e8eef4', '#f4ecdc', '#c8dce8'][i % 3] }), x, 2 + h / 2, -40 - r() * 120, 0.1)); }
    W.beach = W.box(900, 0.2, 14, sand, 0, 2.05, -7, 0.01); W.add(W.beach);
    // palm geometry (sand) — grows in place by scale.y from below the water
    W.palm = new THREE.Group(); W.add(W.palm);
    const pm = W.pbr('coast_sand_01', { rep: 4, tint: '#ecdcb4' });
    W.trunk = W.box(16, 4, TZ1 - TZ0, pm, 0, 0.5, (TZ0 + TZ1) / 2, 0.8); W.palm.add(W.trunk);
    W.fronds = [...Array(NF)].map((_, i) => { const a = -Math.PI * 0.47 + i * Math.PI * 0.94 / (NF - 1), L = 54 - Math.abs(i - 8) * 1.3; const f = W.box(6, 4, L, pm, 0, 0.5, 0, 0.6); const g = new THREE.Group(); g.position.set(0, 0, TZ1 - 34); g.rotation.y = a; f.position.z = L / 2 + 6; g.add(f); W.palm.add(g); g.userData.L = L; return g; });
    // crescent breakwater (instanced rocks along an arc)
    const n = 380; W.crescent = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(3.2, 0), rockM, n); W.crescent.castShadow = true; W.crescent.frustumCulled = false; W.add(W.crescent); W.crPts = [];
    for (let i = 0; i < n; i++) { const a = -Math.PI * 0.62 + i / (n - 1) * Math.PI * 1.24; W.crPts.push([Math.sin(a) * CR + (r() - 0.5) * 2, TZ1 - 50 + Math.cos(a) * CR * 0.62 + (r() - 0.5) * 2, r()]); }
    // dredger + spray arc
    W.dred = new THREE.Group(); W.dred.add(W.box(12, 4, 40, W.pbr('metal_plate', { rep: 2, tint: '#c83a2e' }), 0, 1.6, 0, 0.3)); W.dred.add(W.box(10, 7, 8, W.mat.white, 0, 6, -14, 0.1)); W.dred.add(W.cyl(0.8, 0.8, 8, W.mat.yellow, 0, 6, 14, 10)); W.add(W.dred);
    W.spray = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xd8c8a0, size: 1.4, transparent: true, opacity: 0.85, depthWrite: false })); W.spray.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(900 * 3), 3)); W.add(W.spray);
    W.suck = W.add(W.flow([[0, -6, 60], [0, -2, 40], [0, 2, 30]], '#c8b080', 0.5, 4));
    // seabed (x-ray) layer showing suction pipe
    W.bed = W.box(500, 1, 400, sand, 0, -8, 200, 0.1); W.add(W.bed);
    // GPS markers
    W.gps = [...Array(NF)].map((_, i) => { const g = W.fronds[i]; const a = g.rotation.y, L = g.userData.L; const m = W.cyl(0.4, 0.4, 6, W.mat.yellow, Math.sin(a) * (L + 6), 3, TZ1 - 34 + Math.cos(a) * (L + 6), 8); W.add(m); return m; });
    W.sat = new THREE.Group(); W.sat.add(W.box(3, 3, 3, W.mat.steel, 0, 0, 0, 0.1)); [-1, 1].forEach(s => W.sat.add(W.box(8, 0.2, 3, W.mat.blue, s * 5.5, 0, 0, 0.02))); W.add(W.sat);
    W.beams = W.gps.map(m => W.add(W.line(new THREE.Vector3(0, 120, 40), new THREE.Vector3(m.position.x, 6, m.position.z), 0.08, new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.6 }))));
    // barge with crane placing rocks
    W.barge = new THREE.Group(); W.barge.add(W.box(14, 2, 24, W.mat.dark, 0, 0.6, 0, 0.1)); W.barge.add(W.box(1, 16, 1, W.mat.yellow, 0, 9, -6, 0.05)); const arm = W.box(1, 1, 16, W.mat.yellow, 0, 16, 2, 0.05); W.barge.add(arm); W.barge.add(W.box(3, 2.6, 3, rockM, 0, 11, 9, 0.5)); W.add(W.barge);
    // compaction rigs
    W.vibro = [...Array(4)].map((_, i) => { const g = new THREE.Group(); g.add(W.box(5, 2, 7, W.mat.yellow, 0, 1, 0, 0.2)); g.add(W.box(0.8, 14, 0.8, W.mat.dark, 0, 8, 3, 0.05)); W.add(g); return g; });
    W.vib = [...Array(4)].map((_, i) => W.add(W.flow([[0, 0, 0], [0, -6, 0]], '#ffd84a', 0.6, 3)));
    // villas, hotels, monorail
    W.villas = new THREE.Group(); W.add(W.villas);
    W.fronds.forEach((g, i) => { const a = g.rotation.y, L = g.userData.L; for (let k = 0; k < 7; k++) [-1, 1].forEach(s => { const d = 12 + k * (L - 6) / 7, cx = Math.sin(a) * d + Math.cos(a) * s * 2.2, cz = TZ1 - 34 + Math.cos(a) * d - Math.sin(a) * s * 2.2; const v = W.box(2.6, 1.8, 2.6, W.pbr('white_plaster_02', { rep: 1 }), cx, 3.4, cz, 0.05); v.rotation.y = a; W.villas.add(v); if (k % 2) { const pl = W.box(1.4, 0.05, 1.4, new THREE.MeshStandardMaterial({ color: 0x3ab8e0, roughness: 0.1 }), cx + Math.cos(a) * s * 1.7, 2.6, cz - Math.sin(a) * s * 1.7, 0.01); W.villas.add(pl); } }); });
    for (let k = 0; k < 6; k++) W.villas.add(W.box(9, 22 + k * 4, 9, W.pbr('white_plaster_02', { rep: 2, tint: '#dce8f0' }), (k % 2 ? 5 : -5), 2.5 + (22 + k * 4) / 2, TZ0 + 10 + k * 12, 0.1));
    const hot = W.box(40, 18, 10, W.pbr('white_plaster_02', { rep: 3, tint: '#f0e0c8' }), 0, 11, TZ1 - 50 + CR * 0.62, 0.3); W.villas.add(hot);
    W.villas.add(W.box(40, 2, 1.2, conc, 0, 1.6, 0, 0.1));
    W.rail = W.box(1.4, 1, TZ1 - TZ0 + 40, conc, 0, 9, (TZ0 + TZ1) / 2 - 20, 0.1); W.villas.add(W.rail);
    for (let z = -6; z < TZ1; z += 12) W.villas.add(W.box(1, 7, 1, conc, 0, 5.5, z, 0.05));
    W.train = W.box(1.6, 1.8, 14, W.mat.white, 0, 10.4, 0, 0.3); W.add(W.train);
    W.road = W.box(6, 0.1, TZ1 - TZ0, asph, 0, 2.55, (TZ0 + TZ1) / 2, 0.01); W.villas.add(W.road);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.sea.material.opacity = xr ? 0.35 : 0.9; W.bed.visible = xr;
    // GPS phase line 5, sand builds trunk + fronds lines 4-6
    const tk = eo(pr(t, LS[4] - 0.2, LS[6])), fp = pr(t, LS[6], LS[7] - 0.3) * NF;
    W.trunk.visible = t > LS[4] - 0.2; W.trunk.scale.set(1, 1, Math.max(0.01, tk)); W.trunk.position.z = TZ0 + (TZ1 - TZ0) * tk / 2; W.trunk.position.y = lerp(-1.5, 0.5, tk);
    W.fronds.forEach((g, i) => { const k = Math.max(0, Math.min(1, fp - Math.abs(i - 8) * 0.9 - (i < 8 ? 0 : 0.45))); g.visible = k > 0; g.scale.set(1, 1, Math.max(0.01, eo(k))); });
    const gpsOn = t > LS[5] - 0.3 && t < LS[7]; W.gps.forEach(m => m.visible = gpsOn); W.beams.forEach(b => b.visible = gpsOn && t < LS[6]);
    W.sat.visible = t > LS[5] - 0.3 && t < LS[6]; W.sat.position.set(0, 120, 40); W.sat.rotation.y = t * 0.3;
    // dredger
    const dOn = (t > LS[2] && t < LS[7]); W.dred.visible = dOn;
    const dz = t < LS[4] ? 80 : t < LS[6] ? lerp(70, TZ1 - 30, pr(t, LS[4], LS[6])) : TZ1 - 20; const dx = t < LS[6] ? 34 : 50; W.dred.position.set(dx, 0.4, dz); W.dred.rotation.y = 0.3;
    const sp = W.spray.geometry.attributes.position.array, spOn = dOn && t > LS[3] - 0.2; W.spray.visible = spOn;
    if (spOn) for (let i = 0; i < 900; i++) { const u = ((i / 900) + t * 0.6) % 1, j = (i * 7.31) % 1; const tx = dx - 28, tz = dz; sp[i * 3] = lerp(dx - 2, tx, u) + (j - 0.5) * 2; sp[i * 3 + 1] = 6 + Math.sin(u * Math.PI) * 26 + (j - 0.5) * 2; sp[i * 3 + 2] = lerp(dz + 12, tz, u) + ((i * 3.7) % 1 - 0.5) * 3; }
    W.spray.geometry.attributes.position.needsUpdate = true;
    fl(W.suck, xr && dOn); W.suck.position.set(dx, 0, dz - 30);
    // crescent placed one by one (line 8), barge
    const cp = t < LS[7] ? 0 : t > LS[9] ? 1 : pr(t, LS[7], LS[9] - 0.4), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
    const nOn = Math.floor(cp * W.crPts.length); W.crescent.count = Math.max(1, nOn); W.crescent.visible = nOn > 0;
    for (let i = 0; i < W.crPts.length; i++) { const [x, z, rr] = W.crPts[i]; const drop = i > nOn - 6 ? (nOn - i) / 6 : 1; pos.set(x, lerp(14, 1.4, Math.max(0, Math.min(1, drop))), z); e.set(rr * 3, rr * 5, rr * 2); q.setFromEuler(e); sc.setScalar(0.9 + rr * 0.6); m4.compose(pos, q, sc); W.crescent.setMatrixAt(i, m4); }
    W.crescent.instanceMatrix.needsUpdate = true;
    const last = W.crPts[Math.min(W.crPts.length - 1, Math.max(0, nOn))]; W.barge.visible = t > LS[7] && t < LS[9] + 0.3; W.barge.position.set(last[0] * 1.1, 0.4, last[1] + 10); W.barge.rotation.y = Math.atan2(last[0], last[1] - TZ1 + 50);
    // compaction (line 10)
    const vOn = t > LS[9] - 0.2 && t < LS[10]; W.vibro.forEach((g, i) => { const z = TZ0 + 15 + i * 22; g.visible = vOn; g.position.set(i % 2 ? 4 : -4, 2.5 + Math.sin(t * 40 + i) * 0.08, z); }); W.vib.forEach((f, i) => { fl(f, vOn && xr, 6); f.position.set(i % 2 ? 4 : -4, 3, TZ0 + 18 + i * 22); });
    // villas etc. line 11
    const vk = eo(pr(t, LS[10] - 0.2, LS[11] - 0.5)); W.villas.visible = t > LS[10] - 0.2; W.villas.scale.y = Math.max(0.01, vk);
    W.train.visible = t > LS[10] + 1; W.train.position.z = lerp(-10, TZ1 - 10, ((t - LS[10]) * 0.12) % 1);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [0, 110, 200], cam2: [0, 104, 186], look: [0, 0, -40], fov: 56, shadow: 300, focus: [0, 0, 0] });
    const a1 = [6, 2.2, -4], l1 = [30, 4, 120], c1 = rob(a1, l1, 8.5, 2.9);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] - 0.6, c1[1] + 0.2, c1[2] - 0.4], look: l1, fov: 56, shadow: 80, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [70, 40, 20], cam2: [66, 38, 26], look: [20, 0, 90], fov: 56, shadow: 200, focus: [30, 0, 80] });
    sh(L(3), L(4), { cam: [90, 10, 120], cam2: [86, 9, 116], look: [34, 2, 80], fov: 56, shadow: 120, focus: [34, 2, 80], xray: true });
    sh(L(4), L(5), { cam: [80, 22, 30], cam2: [72, 22, 34], look: [10, 10, 80], fov: 56, shadow: 200, focus: [20, 10, 80] });
    sh(L(5), L(6), { cam: [0, 220, 220], cam2: [0, 210, 205], look: [0, 0, 70], fov: 56, shadow: 300, focus: [0, 0, 70] });
    sh(L(6), L(7), { cam: [0, 260, 40], cam2: [0, 250, 44], look: [0, 0, 100], fov: 58, shadow: 320, focus: [0, 0, 100] });
    sh(L(7), L(8), { cam: [-130, 50, 240], cam2: [-122, 48, 232], look: [-40, 0, 160], fov: 56, shadow: 300, focus: [-60, 0, 180] });
    sh(L(8), L(9), { cam: [-120, 14, 230], cam2: [-115, 14, 224], look: [-90, 6, 190], fov: 56, shadow: 120, focus: [-95, 6, 190] });
    sh(L(9), L(10), { cam: [30, 14, 0], cam2: [26, 13, 6], look: [0, 2, 60], fov: 56, shadow: 120, focus: [0, 2, 50] });
    sh(L(10), L(11), { cam: [70, 40, 30], cam2: [62, 38, 36], look: [0, 6, 100], fov: 56, shadow: 260, focus: [0, 6, 90] });
    sh(L(11), L(12), { cam: [0, 330, 260], cam2: [0, 340, 230], look: [0, 0, 100], fov: 58, shadow: 360, focus: [0, 0, 100] });
    const aF = [10, 2.2, -4], cF = rob(aF, [0, 12, 90], 8, 3);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 1, cF[1] + 0.4, cF[2] - 1], look: [0, 12, 90], fov: 56, shadow: 160, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['short', 0, 'A SHORT, STRAIGHT COAST', 'n'], ['beaches', 1, 'NEED MORE BEACHES', 'n'], ['land', 2, 'MAKE NEW LAND', 'ok'], ['seabed', 3, 'SAND FROM THE SEABED', 'n'], ['rainbowing', 4, '"RAINBOWING"', 'n'],
    ['gps', 5, 'GPS GUIDES EVERY LOAD', 'n'], ['fronds', 6, 'A TRUNK + 17 FRONDS', 'ok'], ['wall', 7, 'A ROCK WALL STOPS THE WAVES', 'n'], ['millions', 8, 'MILLIONS OF ROCKS', 'p'], ['shake', 9, 'SHAKE THE SAND SOLID', 'n'],
    ['villas', 10, 'VILLAS, HOTELS, A TRAIN', 'ok'], ['space', 11, 'VISIBLE FROM SPACE', 'ok'], ['palm', 12, 'THE PALM ISLAND', 'ok']],
  pins: [],
}, AS);
