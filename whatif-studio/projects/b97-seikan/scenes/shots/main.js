// Seikan Tunnel — surface: two islands (land at |x|>130, top y 8) with a stormy strait between; ferry; tunnel portals at x=±150.
// Profile lab at P (x-ray): side section of sea + rock, tunnel path dipping deep under the seabed; pilot + service tunnels, leaks, grout, pumps.
// Interior lab at Q: inside the tunnel (tracks + bullet train) and an undersea station with escape signs.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['dirty_concrete', 'rock_wall_10', 'leafy_grass', 'forest_ground_04', 'metal_plate', 'brown_planks_05', 'rusty_metal_02', 'stone_tiles_02'], mod: ['shrub_03', 'shrub_04'] });
const P = [0, 0, 1500], Q = [0, 0, 2500], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const ty = x => Math.abs(x) >= 150 ? 4 : 4 - 64 * Math.pow(Math.cos(x / 150 * Math.PI / 2), 1.4);
const sb = x => Math.abs(x) >= 132 ? 8 : Math.abs(x) >= 118 ? lerp(-8, 8, (Math.abs(x) - 118) / 14) : -8 - 24 * Math.cos(x / 118 * Math.PI / 2);

reel({
  env: { hdri: 'farmland_overcast', sunI: 1.6, envI: 0.9, skyRadius: 300, skyHeight: 6 }, ground: { tex: 'forest_ground_04', rep: 10, radius: 600, tint: '#5a6048' },
  build(W) {
    const r = rngf(97), conc = W.pbr('dirty_concrete', { rep: 2, tint: '#d8d4cc' }), rock = W.pbr('rock_wall_10', { rep: 5 }), grass = W.pbr('leafy_grass', { rep: 8 });
    // surface
    [-1, 1].forEach(s => { W.add(W.box(300, 8, 600, rock, s * 280, 4, 0, 0.5)); W.add(W.box(300, 0.5, 600, grass, s * 280, 8.2, 0, 0.1)); });
    for (let i = 0; i < 80; i++) { const s = i % 2 ? -1 : 1; W.place(i % 3 ? 'shrub_03' : 'shrub_04', s * (150 + r() * 120), -280 + r() * 560, 4 + r() * 4, r() * 6, 8.4); }
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(280, 900, 60, 120), W.waterM('#2a4a58', 0.97, 40)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.y = 4; W.add(W.sea); W.seaPos = W.sea.geometry.attributes.position.array.slice();
    W.ferry = new THREE.Group(); W.ferry.add(W.box(8, 3, 30, W.mat.white, 0, 1, 0, 0.3)); W.ferry.add(W.box(7, 3, 12, W.mat.white, 0, 4, -4, 0.2)); W.ferry.add(W.box(8.1, 0.6, 30.1, W.mat.red, 0, -0.2, 0, 0.1)); W.ferry.add(W.cyl(0.8, 0.8, 3, W.mat.red, 0, 7, -6, 12)); W.add(W.ferry);
    W.portals = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 150, 8.4, 30); g.add(W.box(8, 9, 12, conc, 0, 4.5, 0, 0.1)); g.add(W.box(8.2, 6, 7, new THREE.MeshStandardMaterial({ color: 0x101214 }), 0, 3, 0, 0.05)); g.add(W.box(40, 0.3, 6, W.pbr('stone_tiles_02', { rep: 3 }), s * 22, 0.1, 0, 0.01)); [-1.2, 1.2].forEach(z => g.add(W.box(40, 0.15, 0.15, W.mat.steel, s * 22, 0.35, z, 0.01))); W.add(g); return g; });
    W.strain = new THREE.Group(); W.strain.add(W.box(28, 3.4, 3.4, W.mat.white, 0, 2.1, 0, 0.6)); W.strain.add(W.sph(1.7, W.mat.white, 14, 2.1, 0)); W.strain.add(W.box(28, 0.6, 3.5, W.mat.green, 0, 2.3, 0, 0.1)); W.add(W.strain);
    // profile lab (side section, viewed from +z)
    const LP = new THREE.Group(); LP.position.set(...P); W.add(LP); W.prof = LP;
    const rs = new THREE.Shape(); rs.moveTo(-210, -95); for (let x = -210; x <= 210; x += 4) rs.lineTo(x, sb(x)); rs.lineTo(210, -95); rs.closePath();
    LP.add(new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: 4, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x7a6a58, roughness: 1 })));
    const ws = new THREE.Shape(); ws.moveTo(-132, 2); for (let x = -132; x <= 132; x += 4) ws.lineTo(x, Math.min(2, sb(x))); ws.lineTo(132, 2); ws.closePath();
    const wm = new THREE.Mesh(new THREE.ExtrudeGeometry(ws, { depth: 4, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x2a6a90, roughness: 0.3, transparent: true, opacity: 0.75 })); LP.add(wm);
    const path = (off, dz) => { const pts = []; for (let x = -200; x <= 200; x += 5) pts.push(new THREE.Vector3(x, ty(x) + off, 4.2 + dz)); return new THREE.CatmullRomCurve3(pts); };
    const tm = (col) => new THREE.MeshBasicMaterial({ color: col });
    W.tMain = new THREE.Mesh(new THREE.TubeGeometry(path(0, 0.4), 300, 2.2, 10), tm(0xe8e4dc)); LP.add(W.tMain);
    W.tPil = new THREE.Mesh(new THREE.TubeGeometry(path(-6, 0.6), 300, 0.9, 8), tm(0xff8a3a)); LP.add(W.tPil);
    W.tSvc = new THREE.Mesh(new THREE.TubeGeometry(path(-3, 0.8), 300, 1.2, 8), tm(0x6ab0e0)); LP.add(W.tSvc);
    W.cracks = [-30, 10, 40].map(x => { const c = W.box(0.5, 18, 0.3, new THREE.MeshBasicMaterial({ color: 0x2a2018 }), x, ty(x) + 9, 4.3, 0.01); c.rotation.z = 0.4; LP.add(c); return [c, x]; });
    W.leaks = W.cracks.map(([c, x]) => W.add(W.flow([[P[0] + x + 3, ty(x) + 18, P[2] + 5], [P[0] + x, ty(x) + 3, P[2] + 5]], '#4ab0ff', 0.5, 3)));
    W.grout = [-30, 10, 40].map(x => { const g = W.sph(1, new THREE.MeshBasicMaterial({ color: 0xb0aaa0, transparent: true, opacity: 0.55, depthWrite: false }), x, ty(x), 4.1); LP.add(g); return g; });
    W.pumpF = W.add(W.flow([...Array(25)].map((_, i) => { const x = 20 - i * 9; return [P[0] + x, P[1] + ty(x) + 0.2, P[2] + 6]; }), '#4ab0ff', 0.4, 3));
    W.depth = W.box(0.4, 1, 0.4, tm(0xffd84a), 0, 0, 5, 0.01); LP.add(W.depth);
    W.stations = [-75, 75].map(x => { const st = W.box(14, 5, 1, tm(0x3ad07a), x, ty(x), 4.6, 0.3); LP.add(st); return st; });
    W.dot = W.box(10, 2.4, 1, tm(0xffffff), 0, 0, 5.4, 0.3); LP.add(W.dot);
    // interior lab
    const LQ = new THREE.Group(); LQ.position.set(...Q); W.add(LQ); W.inside = LQ;
    const tun = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 400, 32, 1, true, 0, Math.PI * 2), new THREE.MeshStandardMaterial({ color: 0x8a8680, roughness: 0.9, side: THREE.BackSide })); tun.rotation.z = Math.PI / 2; tun.position.y = 3; tun.scale.y = 325 / 400; tun.position.x = -37.5; LQ.add(tun);
    LQ.add(W.box(400, 0.4, 8, W.pbr('dirty_concrete', { rep: 4 }), 0, -1.2, 0, 0.01));
    [-0.75, 0.75].forEach(z => LQ.add(W.box(400, 0.18, 0.12, W.mat.steel, 0, -0.85, z, 0.01))); for (let i = 0; i < 160; i++) LQ.add(W.box(0.25, 0.12, 2.6, W.mat.woodDark, -200 + i * 2.5, -0.95, 0, 0.01));
    W.lamps = []; for (let i = 0; i < 40; i++) { const l = W.box(1.2, 0.15, 0.3, new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), -200 + i * 10, 6.6, -2.8, 0.01); LQ.add(l); }
    W.itrain = new THREE.Group(); W.itrain.add(W.box(50, 3.2, 3.2, W.mat.white, 0, 1, 0, 0.5)); const nose = W.sph(1.6, W.mat.white, 25, 0.9, 0); nose.scale.set(4, 1, 1); W.itrain.add(nose); W.itrain.add(W.box(50, 0.5, 3.25, W.mat.green, 0, 1.2, 0, 0.1)); for (let i = 0; i < 12; i++) W.itrain.add(W.box(1.6, 0.7, 3.26, W.mat.black, -22 + i * 3.8, 2.0, 0, 0.1)); LQ.add(W.itrain);
    // station chamber (x 120..170 of interior lab)
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 50, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xa8a49c, roughness: 0.8, side: THREE.BackSide })); ch.rotation.z = Math.PI / 2; ch.position.set(150, 4, 0); LQ.add(ch);
    LQ.add(W.box(50, 1, 5, W.pbr('stone_tiles_02', { rep: 3 }), 150, -0.5, 5, 0.02));
    W.signs = [135, 150, 165].map(x => { const s = W.box(3, 1.2, 0.2, new THREE.MeshBasicMaterial({ color: 0x2ad06a }), x, 5, 8.4, 0.05); LQ.add(s); return s; });
    LQ.add(W.box(4, 6, 0.4, new THREE.MeshStandardMaterial({ color: 0x2a6a3a }), 150, 2.5, 8.6, 0.02));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.prof.visible = xr && !s.inside; W.inside.visible = xr && !!s.inside;
    // stormy waves (strong at start, calmer later)
    const amp = t < LS[2] ? 1.4 : 0.5, pa = W.sea.geometry.attributes.position, o = W.seaPos;
    for (let i = 0; i < pa.count; i++) { const x = o[i * 3], y = o[i * 3 + 1]; pa.array[i * 3 + 2] = amp * (Math.sin(x * 0.09 + t * 1.8) + Math.cos(y * 0.07 - t * 1.3)); } pa.needsUpdate = true; W.sea.geometry.computeVertexNormals();
    W.ferry.visible = t < LS[2]; W.ferry.position.set(-20, 2.4 + Math.sin(t * 1.8) * amp * 0.8, -10 + t * 2); W.ferry.rotation.z = Math.sin(t * 1.4) * 0.16; W.ferry.rotation.x = Math.sin(t * 1.1) * 0.08;
    W.portals.forEach(p => p.visible = t > LS[9] || t < 0);
    // profile drawing
    const dr = (m, p) => { const n = m.geometry.index.count; m.geometry.setDrawRange(0, Math.floor(n * Math.max(0, Math.min(1, p)) / 6) * 6); };
    dr(W.tPil, t < LS[3] ? 0 : pr(t, LS[3], LS[4] - 0.5)); dr(W.tSvc, t < LS[4] ? 0 : pr(t, LS[4], LS[5])); dr(W.tMain, t < LS[5] ? 0 : t < LS[9] ? lerp(0.35, 0.62, pr(t, LS[5], LS[8])) : 1);
    W.cracks.forEach(([c]) => c.visible = t > LS[5] - 0.3); W.leaks.forEach((f, i) => fl(f, xr && !s.inside && t > LS[5] + i * 0.4 && t < LS[6] + 1.5 + i * 0.6, 4));
    W.grout.forEach((g, i) => { const k = pr(t, LS[6] + i * 0.6, LS[6] + 2 + i * 0.6); g.visible = t > LS[6]; g.scale.setScalar(1 + 9 * eo(k)); });
    fl(W.pumpF, xr && !s.inside && t > LS[7] && t < LS[8] + 1, 4);
    const dk = pr(t, LS[8], LS[8] + 1.5); W.depth.visible = t > LS[8] && t < LS[9]; W.depth.scale.y = Math.max(0.01, 62 * eo(dk)); W.depth.position.y = 2 - 31 * eo(dk);
    W.stations.forEach(st => st.visible = t > LS[10] - 0.3);
    const dp = pr(t, LS[11], LS[12] - 0.3), dx = lerp(-200, 200, dp); W.dot.visible = t > LS[11] && t < LS[12]; W.dot.position.set(dx, ty(dx), 5.4);
    W.itrain.visible = t < LS[10]; W.itrain.position.set(lerp(-160, 100, pr(t, LS[9] + 0.5, LS[10])), 0, 0);
    W.signs.forEach((g, i) => g.material.color.setRGB(0.1, 0.6 + 0.3 * Math.sin(t * 4 + i), 0.3));
    W.strain.visible = t > LS[12] - 0.5; W.strain.position.set(lerp(-150, -200, pr(t, LS[12], LS[12] + 6)), 8.5, 30);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [10, 10, 30], cam2: [6, 9, 26], look: [-20, 3, -6], fov: 56, shadow: 80, focus: [-20, 3, -6], skyDim: 0.6 });
    const a1 = [-136, 8.5, -20], l1 = [40, 6, 0], c1 = rob(a1, l1, 8.5, 3);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] - 0.5, c1[1] + 0.2, c1[2] - 0.5], look: l1, fov: 56, shadow: 80, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' }, skyDim: 0.7 });
    sh(L(2), L(3), { cam: [P[0], P[1] - 20, P[2] + 330], cam2: [P[0], P[1] - 20, P[2] + 310], look: [P[0], P[1] - 20, P[2]], fov: 56, shadow: 300, focus: [P[0], -20, P[2]], xray: true });
    sh(L(3), L(4), { cam: [P[0] - 120, P[1] - 10, P[2] + 150], cam2: [P[0] - 110, P[1] - 12, P[2] + 140], look: [P[0] - 100, P[1] - 20, P[2]], fov: 56, shadow: 200, focus: [P[0] - 100, -20, P[2]], xray: true });
    sh(L(4), L(5), { cam: [P[0] - 80, P[1] - 30, P[2] + 120], cam2: [P[0] - 72, P[1] - 32, P[2] + 112], look: [P[0] - 60, P[1] - 40, P[2]], fov: 56, shadow: 200, focus: [P[0] - 60, -40, P[2]], xray: true });
    sh(L(5), L(6), { cam: [P[0] + 5, P[1] - 50, P[2] + 90], cam2: [P[0] + 5, P[1] - 50, P[2] + 82], look: [P[0] + 5, P[1] - 50, P[2]], fov: 56, shadow: 200, focus: [P[0], -50, P[2]], xray: true });
    sh(L(6), L(7), { cam: [P[0] + 5, P[1] - 52, P[2] + 100], cam2: [P[0] + 5, P[1] - 52, P[2] + 94], look: [P[0] + 5, P[1] - 52, P[2]], fov: 56, shadow: 200, focus: [P[0], -52, P[2]], xray: true });
    sh(L(7), L(8), { cam: [P[0] - 50, P[1] - 40, P[2] + 150], cam2: [P[0] - 46, P[1] - 40, P[2] + 140], look: [P[0] - 40, P[1] - 40, P[2]], fov: 56, shadow: 200, focus: [P[0] - 40, -40, P[2]], xray: true });
    sh(L(8), L(9), { cam: [P[0], P[1] - 28, P[2] + 170], cam2: [P[0], P[1] - 28, P[2] + 160], look: [P[0], P[1] - 28, P[2]], fov: 56, shadow: 200, focus: [P[0], -28, P[2]], xray: true });
    sh(L(9), L(10), { cam: [Q[0] + 60, Q[1] + 2.2, Q[2] + 2.6], cam2: [Q[0] + 50, Q[1] + 2.0, Q[2] + 2.6], look: [Q[0] - 40, Q[1] + 1.4, Q[2]], fov: 60, shadow: 40, focus: [Q[0], 1, Q[2]], xray: true, inside: true });
    sh(L(10), L(11), { cam: [Q[0] + 128, Q[1] + 4, Q[2] - 4], cam2: [Q[0] + 132, Q[1] + 4, Q[2] - 4], look: [Q[0] + 150, Q[1] + 3, Q[2] + 6], fov: 60, shadow: 40, focus: [Q[0] + 150, 3, Q[2] + 6], xray: true, inside: true });
    sh(L(11), L(12), { cam: [P[0], P[1] - 25, P[2] + 360], cam2: [P[0], P[1] - 25, P[2] + 345], look: [P[0], P[1] - 25, P[2]], fov: 56, shadow: 300, focus: [P[0], -25, P[2]], xray: true });
    const aF = [-168, 8.6, 37], cF = [-175, 12, 50];
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 1.5, cF[1] + 0.5, cF[2] + 1], look: [-157, 9, 29], fov: 58, shadow: 100, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['stormy', 0, 'STORMY STRAIT, FERRIES SINK', 'p'], ['trains', 1, 'TRAINS, ANY WEATHER', 'n'], ['under', 2, 'GO UNDER THE SEA', 'ok'], ['pilot', 3, 'PILOT TUNNELS TEST THE ROCK', 'n'], ['service', 4, 'A SERVICE TUNNEL', 'n'],
    ['seawater', 5, 'SEAWATER BURSTS IN', 'p'], ['cement', 6, 'CEMENT SEALS THE CRACKS', 'ok'], ['pumps', 7, 'PUMPS RUN ALL DAY', 'n'], ['deepest', 8, '240 M BELOW THE WAVES', 'p'], ['tracks', 9, 'BULLET TRAINS FIT', 'ok'],
    ['stations', 10, 'TWO UNDERSEA STATIONS', 'ok'], ['half', 11, 'UNDER THE STRAIT IN 30 MIN', 'ok'], ['seikan', 12, 'SEIKAN TUNNEL', 'ok']],
  pins: [],
}, AS);
