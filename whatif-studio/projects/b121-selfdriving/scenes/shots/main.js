// Self-driving car on a city street along x (right lane z=-1.8, driving +x). Hero car waits at a crossing (x=14) until line 8, then rolls to x=H8, drives away on line 11.
// Sensors: 6 cameras with view cones, roof lidar (spinning beam + point cloud), bumper radar waves, boot computer (x-ray), detection boxes + predicted paths, planned path, HD map grid.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough, car, worker } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['asphalt_02', 'stone_tiles_02', 'clay_plaster', 'red_brick_03', 'white_plaster_02', 'brick_wall_02', 'corrugated_iron_02'], mod: ['shrub_03', 'potted_plant_02'] });
const HZ = -1.8, H8 = 9, XW = 14;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.0, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'stone_tiles_02', rep: 3, radius: 320, tint: '#8a8a84' },
  build(W) {
    const r = rngf(121);
    W.xray = []; W.hideInXray = [];
    W.add(W.box(300, 0.16, 12, W.pbr('asphalt_02', { rep: 5 }), 20, 0.08, 0, 0.01));
    for (let x = -100; x < 140; x += 6) W.add(W.box(3, 0.02, 0.15, glow(0xeeeeee, 0.9), x, 0.17, 0, 0.005));
    [-1, 1].forEach(s => W.add(W.box(300, 0.02, 0.15, glow(0xeeeeee, 0.9), 20, 0.17, s * 5.6, 0.005)));
    for (let i = 0; i < 7; i++) W.add(W.box(3.2, 0.02, 0.7, glow(0xf2f2f2, 0.95), XW, 0.17, -5 + i * 1.6 + 0.2, 0.005));
    W.add(W.box(0.4, 0.02, 5.6, glow(0xf2f2f2, 0.95), XW - 2.5, 0.17, -2.8, 0.005));
    [-1, 1].forEach(s => W.add(W.box(300, 0.3, 4, W.pbr('stone_tiles_02', { rep: 2, tint: '#b8b4aa' }), 20, 0.15, s * 8, 0.02)));
    const facade = ['clay_plaster', 'red_brick_03', 'white_plaster_02', 'brick_wall_02'];
    for (let s of [-1, 1]) for (let x = -90; x < 140; x += 14) { if (Math.abs(x - XW) < 8) continue; const h = 10 + r() * 18, w = 12.5;
      W.add(W.box(w, h, 10, W.pbr(facade[Math.floor(r() * 4)], { rep: 3 }), x, h / 2, s * 15, 0.1));
      for (let fl = 0; fl < Math.floor(h / 3.4) - 1; fl++) W.add(W.box(w - 2, 1.4, 0.1, M(0x1a2430, 0.08, 0.7), x, 3 + fl * 3.4, s * 9.96, 0.01)); }
    for (let x = -80; x < 130; x += 11) [-1, 1].forEach(s => W.place('shrub_03', x, s * 7.2, 2.2, r() * 6, 0.3));
    // traffic lights
    W.lights = [];
    [[XW - 3, -6.6, 0], [XW + 3, 6.6, Math.PI]].forEach(([x, z, ry]) => { W.add(W.cyl(0.08, 0.08, 4, W.mat.dark, x, 2.3, z, 10)); const hd = W.box(0.35, 1.0, 0.35, W.mat.black, x, 4.5, z, 0.03); W.add(hd);
      const red = W.sph(0.11, glow(0xff2a1a, 3), x - Math.cos(ry) * 0.18, 4.82, z, 12), grn = W.sph(0.11, glow(0x2aff6a, 3), x - Math.cos(ry) * 0.18, 4.18, z, 12); W.add(red); W.add(grn); W.lights.push({ red, grn }); });
    // hero car
    W.hero = car(W, 0xeeeeea); W.add(W.hero); W.heroOpaque = []; W.hero.children.forEach(m => { W.heroOpaque.push(m); W.hideInXray.push(m); });
    W.heroGhost = new THREE.Group(); W.hero.add(W.heroGhost); W.hero.children.slice(0, 3).forEach(m => { const c = new THREE.Mesh(m.geometry, seeThrough(0xdfe8f0, 0.12)); c.position.copy(m.position); W.heroGhost.add(c); }); W.xray.push(W.heroGhost);
    // passenger (visible line 11 through an open-window look)
    W.pass = worker(W, 0x3a6ab0); W.pass.scale.setScalar(0.62); W.pass.position.set(-0.3, 0.45, 0.4); W.hero.add(W.pass);
    // cameras
    W.cams = [[2.18, 0.95, 0, 0], [-2.18, 0.95, 0, Math.PI], [0.4, 1.35, 0.85, -Math.PI / 2], [0.4, 1.35, -0.85, Math.PI / 2], [0.9, 1.52, 0.5, 0], [0.9, 1.52, -0.5, 0]].map(([x, y, z, ry]) => {
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; W.hero.add(g); g.add(W.box(0.12, 0.08, 0.1, W.mat.black, 0, 0, 0, 0.02)); g.add(W.sph(0.03, M(0x2a4a8a, 0.05, 0.6), 0.06, 0, 0, 10));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x5ac8ff, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); cone.geometry.translate(0, -4.5, 0); cone.rotation.z = Math.PI / 2; g.add(cone); g.userData.cone = cone; return g; });
    // lidar
    W.lidar = new THREE.Group(); W.lidar.position.set(-0.25, 1.62, 0); W.hero.add(W.lidar); W.lidar.add(W.cyl(0.16, 0.18, 0.08, W.mat.dark, 0, 0, 0, 20)); const head = W.cyl(0.13, 0.13, 0.16, M(0x1a1a1a, 0.15, 0.6), 0, 0.12, 0, 20); W.lidar.add(head);
    W.beam = new THREE.Group(); W.beam.position.y = 0.12; W.lidar.add(W.beam); for (let k = 0; k < 8; k++) { const b = W.line([0, 0, 0], [26, -1.7 + k * 0.5, 0], 0.012, glow(0xff3a3a, 3)); W.beam.add(b); }
    const pts = [], cols = [], cc = new THREE.Color();
    const addP = (x, y, z) => { pts.push(x, y, z); const d = Math.hypot(x, z); cc.setHSL(0.6 - Math.min(d / 30, 1) * 0.6, 1, 0.55); cols.push(cc.r, cc.g, cc.b); };
    for (let ring = 0; ring < 14; ring++) { const rr = 3 + ring * 1.6; for (let a = 0; a < 6.28; a += 0.04) { const x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (Math.abs(z + HZ) < 10) addP(x, 0.2, z); } }
    for (let i = 0; i < 4000; i++) { const s = r() > 0.5 ? 1 : -1, x = -30 + r() * 60; addP(x, r() * 14, s * 9.9 - HZ); }
    const boxP = (cx, cz, w, h, d) => { for (let i = 0; i < 500; i++) { const f = Math.floor(r() * 3); const x = cx + (f === 0 ? -w / 2 : (r() - 0.5) * w), z = cz + (f === 1 ? -Math.sign(cz) * d / 2 : (r() - 0.5) * d), y = f === 2 ? h : r() * h; addP(x, y, z); } };
    boxP(11, 0, 4.3, 1.5, 1.8); boxP(-9, 3.6, 4.3, 1.5, 1.8); boxP(XW - 0, 4.5, 0.6, 1.8, 0.6); boxP(6, -3, 1.8, 1.7, 0.6);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    W.cloud = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, toneMapped: false })); W.cloud.position.set(0, 0, HZ); W.add(W.cloud);
    // radar waves front + back
    W.radar = [...Array(8)].map((_, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 40, 1, -0.5, 1.0), new THREE.MeshBasicMaterial({ color: 0x7aff9a, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; if (i >= 4) m.rotation.z = Math.PI; W.hero.add(m); m.position.set(i < 4 ? 2.2 : -2.2, 0.55, 0); return m; });
    // computer in the boot (x-ray)
    W.comp = new THREE.Group(); W.hero.add(W.comp); W.xray.push(W.comp); W.comp.add(W.box(0.8, 0.25, 1.1, M(0x2a2a2e, 0.3, 0.6), -1.7, 0.85, 0, 0.03)); W.comp.add(W.box(0.5, 0.02, 0.8, glow(0x3ac8ff, 2), -1.7, 0.985, 0, 0.005));
    W.wires = [[2.18, 0.95, 0], [0.9, 1.52, 0.5], [-0.25, 1.62, 0], [0.4, 1.35, 0.85], [2.2, 0.55, 0]].map(p => { const f = W.flow([p, [p[0] * 0.3, 1.0, p[2] * 0.5], [-1.7, 0.9, 0]], '#5ac8ff', 0.02, 0.4); W.hero.add(f); W.xray.push(f); return f; });
    // other road users
    W.oc = car(W, 0xa8281e); W.oc.rotation.y = Math.PI; W.add(W.oc);
    W.ahead = car(W, 0x2a6fb5); W.add(W.ahead);
    W.ped = worker(W, 0xd85a3a); W.add(W.ped);
    W.bike = new THREE.Group(); W.add(W.bike); [-0.55, 0.55].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 24), W.mat.rubber); w.position.set(x, 0.36, 0); W.bike.add(w); });
    W.bike.add(W.line([-0.55, 0.36, 0], [0.1, 0.85, 0], 0.025, M(0x2aa86a, 0.4, 0.5))); W.bike.add(W.line([0.55, 0.36, 0], [0.1, 0.85, 0], 0.025, M(0x2aa86a, 0.4, 0.5))); const rider = worker(W, 0x2a2a2a); rider.scale.setScalar(0.85); rider.position.set(-0.1, 0.4, 0); W.bike.add(rider);
    // detection boxes + predicted paths
    const mkBox = (w, h, d, col) => { const b = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: col, toneMapped: false })); b.geometry.translate(0, h / 2, 0); W.add(b); return b; };
    W.det = [[W.oc, mkBox(4.6, 1.7, 2.1, 0xffd24a), [-1, 0]], [W.ahead, mkBox(4.6, 1.7, 2.1, 0xffd24a), [1, 0]], [W.ped, mkBox(0.9, 2.0, 0.9, 0xff4a4a), [0, -1]], [W.bike, mkBox(2.0, 2.0, 0.9, 0x4ad8ff), [1, 0]]];
    W.pred = W.det.map(([o, b, [dx, dz]]) => { const f = W.flow([[0, 0.25, 0], [dx * 5, 0.25, dz * 5]], '#ffffff', 0.06, 0.6); W.add(f); return f; });
    W.path = W.flow([[2.5, 0.22, 0], [6, 0.22, 0], [12, 0.22, 0], [20, 0.22, 0]], '#4aff8a', 0.18, 0.8); W.hero.add(W.path);
    // HD map grid + location pin
    W.map = new THREE.Group(); W.add(W.map); for (let x = -30; x <= 60; x += 2) W.map.add(W.box(0.03, 0.01, 30, glow(0x3a8aff, 1.4), x, 0.2, 0, 0.002)); for (let z = -14; z <= 14; z += 2) W.map.add(W.box(90, 0.01, 0.03, glow(0x3a8aff, 1.4), 15, 0.2, z, 0.002));
    W.pin = new THREE.Group(); W.hero.add(W.pin); const pc = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 20), glow(0x3a8aff, 2.5)); pc.rotation.x = Math.PI; pc.position.y = 3.0; W.pin.add(pc); W.pin.add(W.sph(0.35, glow(0x3a8aff, 2.5), 0, 3.5, 0, 16));
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.75, 48), new THREE.MeshBasicMaterial({ color: 0x7ab8ff, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; W.pin.add(ring);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    const hx = t < LS[8] + 2 ? 0 : t < LS[11] ? H8 * sm(pr(t, LS[8] + 2, LS[9])) : H8 + 60 * Math.pow(pr(t, LS[11], LS[12] + 4), 1.4);
    W.hero.position.set(hx, 0.16, HZ); const moving = (t > LS[8] + 2 && t < LS[9]) || t > LS[11];
    W.hero.children.forEach(m => { if (m.isMesh && m.geometry.type === 'CylinderGeometry' && m.rotation.x) m.rotation.y = moving ? t * 8 : 0; });
    W.hero.visible = t > 0.2;
    // traffic lights: red for cars until the pedestrian is across
    const green = t > LS[8] + 1.8; W.lights.forEach(l => { l.red.visible = !green; l.grn.visible = green; });
    W.cams.forEach((g, i) => { g.visible = t > LS[2] + i * 0.35; g.userData.cone.visible = t > LS[2] + i * 0.35 && t < LS[3]; });
    W.lidar.visible = t > LS[3] - 0.1; W.lidar.children[1].rotation.y = t * 12; W.beam.rotation.y = t * 6; W.beam.visible = t > LS[3] && t < LS[5];
    const cl = pr(t, LS[3] + 1.5, LS[4] + 1.5); W.cloud.visible = t > LS[3] + 1.5 && t < LS[5]; W.cloud.geometry.setDrawRange(0, Math.floor(cl * W.cloud.geometry.attributes.position.count));
    W.radar.forEach((m, i) => { const f = ((t * 0.9 + (i % 4) / 4) % 1); m.visible = t > LS[5] && t < LS[6]; m.scale.setScalar(1 + f * 14); m.material.opacity = 0.7 * (1 - f); });
    W.wires.forEach(f => fl(f, t > LS[6], 1.2));
    // road users
    W.oc.position.set(30 - ((t * 7) % 70), 0.16, 1.8);
    const ax = t < LS[8] + 1.8 ? 20 : 20 + (t - LS[8] - 1.8) * 6; W.ahead.position.set(t > LS[11] ? 20 + hx * 0.98 : ax, 0.16, HZ); if (t > LS[9] && t < LS[11]) W.ahead.position.x = 20 + (LS[9] - LS[8] - 1.8) * 6 + (t - LS[9]) * 6;
    const pz = t < LS[7] ? 7 : lerp(7, -7.5, pr(t, LS[7], LS[8] + 1.6)); W.ped.position.set(XW, 0.16, pz); W.ped.rotation.y = Math.PI; W.ped.visible = t < LS[9] + 2;
    W.bike.position.set(-2 + t * 0.9, 0.16, -4.6);
    const dOn = t > LS[7] && t < LS[9]; W.det.forEach(([o, b], i) => { b.visible = dOn; b.position.copy(o.position); b.rotation.y = o.rotation.y; W.pred[i].visible = dOn && t > Wt('guesses', 7); W.pred[i].position.copy(o.position); W.pred[i].userData.speed = 1; });
    fl(W.path, t > LS[8] && t < LS[9] + 0.5, 1.5);
    W.map.visible = t > LS[10] && t < LS[11]; W.pin.visible = t > LS[10] + 0.5 && t < LS[11];
    W.pass.visible = t > LS[11] - 0.2; W.heroOpaque[2].visible = !(t > LS[11] && t < LS[12]);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [-7, 1.9, -7.6], a0 = inView(c0, [1, 1, HZ], 4.4, 0.3, -1.0);
    sh(0, L(1), { cam: c0, cam2: [-6.6, 1.95, -7.9], look: [1, 1, HZ], fov: 56, shadow: 12, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.3, 'Yes']] } });
    sh(L(1), L(2), { cam: [5, 1.3, -6], cam2: [4.6, 1.2, -5.6], look: [1.5, 1.1, HZ], fov: 50, shadow: 10, focus: [1, 1, HZ] });
    sh(L(2), L(3), { cam: [6, 7, -12], cam2: [4, 7.5, -11], look: [0, 0.8, HZ], fov: 54, shadow: 16, focus: [0, 1, HZ] });
    sh(L(3), L(4), { cam: [2.4, 2.6, -5.2], cam2: [1.8, 2.5, -5.0], look: [-0.25, 1.8, HZ], fov: 46, shadow: 8, focus: [0, 1.6, HZ] });
    sh(L(4), L(5), { cam: [-16, 13, -3], cam2: [-14, 14, -2], look: [4, 0, -1], fov: 56, shadow: 30, focus: [0, 0, 0] });
    sh(L(5), L(6), { cam: [8, 2.4, -7], cam2: [7.4, 2.4, -6.4], look: [2, 0.8, HZ], fov: 54, shadow: 14, focus: [2, 0.6, HZ], wx: 'drizzle' });
    sh(L(6), L(7), { cam: [-5, 2.6, -5], cam2: [-4.6, 2.5, -4.6], look: [-1.2, 1, HZ], fov: 52, shadow: 8, focus: [-1, 1, HZ], xray: true });
    sh(L(7), L(8), { cam: [-6, 8, -10], cam2: [-5, 8.5, -8.5], look: [10, 0.8, 0], fov: 56, shadow: 30, focus: [10, 0, 0] });
    sh(L(8), L(9), { cam: [-5, 4, -6], cam2: [-3, 4, -6], look: [8, 0.8, HZ], look2: [12, 0.8, HZ], fov: 54, shadow: 30, focus: [8, 0, HZ] });
    sh(L(9), L(10), { cam: [H8 + 4, 1.0, -5], cam2: [H8 + 3.6, 1.1, -4.6], look: [H8 + 1.2, 1.1, HZ], fov: 50, shadow: 10, focus: [H8, 1, HZ] });
    sh(L(10), L(11), { cam: [H8 - 12, 16, -14], cam2: [H8 - 10, 17, -12], look: [H8, 0, 0], fov: 54, shadow: 30, focus: [H8, 0, 0] });
    sh(L(11), L(12), { cam: [H8 + 7, 2.2, -9], cam2: [H8 + 15, 2.4, -9], look: [H8 + 2, 1, HZ], look2: [H8 + 12, 1, HZ], fov: 52, shadow: 20, focus: [H8 + 14, 0, HZ] });
    const cF = [XW + 6, 1.9, -9.5], aF = inView(cF, [XW + 40, 2, HZ], 3.8, 0.3, 0.3);
    sh(L(12), D + 1, { cam: cF, cam2: [XW + 6.4, 2, -9.8], look: [XW + 30, 2, HZ], fov: 56, shadow: 14, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['drive', 0, 'DRIVES ITSELF, SAFELY', 'n'], ['eyes', 1, 'FIRST: EYES', 'n'], ['cameras', 2, 'CAMERAS ALL AROUND', 'n'], ['laser', 3, 'A SPINNING LASER', 'n'], ['picture', 4, 'A 3D PICTURE OF EVERYTHING', 'ok'],
    ['radar', 5, 'RADAR SEES THROUGH RAIN', 'n'], ['computer', 6, 'A COMPUTER IN THE BOOT', 'n'], ['spots', 7, 'SPOTS CARS, BIKES, PEOPLE', 'ok'], ['plans', 8, 'PLANS A SAFE PATH', 'ok'], ['checks', 9, 'NEVER GETS TIRED', 'ok'],
    ['map', 10, 'A MAP, ACCURATE TO CENTIMETRES', 'n'], ['relaxes', 11, 'THE PASSENGER RELAXES', 'ok'], ['self', 12, 'SELF-DRIVING CAR', 'ok']],
  pins: [],
}, AS);
