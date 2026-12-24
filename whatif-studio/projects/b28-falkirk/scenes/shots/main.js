// Falkirk Wheel — photoreal Three.js build reel. Axle along x at y=3, arm radius R=3; lower basin water y=0, upper aqueduct water y=6 running +x into the ridge.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01'], tex: ['leafy_grass', 'dirty_concrete', 'clay_plaster', 'metal_plate', 'castle_brick_07'], mod: ['shrub_03', 'shrub_04', 'grass_medium_01', 'rock_07'] });
const R = 3, AY = 3, GL = 6.0, ss = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
const hY = (x, z) => { let h = 0.35 + 5.4 * ss(cl((x - 11.5) / 3.5)); const bz = 1 - ss(cl((Math.abs(z) - 4) / 0.8)), bx = 1 - ss(cl((x - 4.4) / 0.8)) * 1; const bxl = ss(cl((x + 19) / 0.8));
  h = lerp(h, -1.8, bz * bx * bxl); return h + 0.12 * Math.sin(x * 0.4 + z * 0.3) * ss(cl((Math.abs(z) - 5) / 4)); };
const LOCKS = 9, lockX = k => -16 + k * 3.1, lockH = k => 6 * k / (LOCKS - 1);

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.4 }, ground: { tex: 'leafy_grass', radius: 1, center: [0, -40, 0] },
  build(W) {
    const r = rngf(28);
    const tg = new THREE.PlaneGeometry(100, 70, 300, 210); tg.rotateX(-Math.PI / 2);
    { const p = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hY(x, z)); uv.setXY(i, x / 5, z / 5); } tg.computeVertexNormals(); }
    W.terr = new THREE.Mesh(tg, W.pbr('leafy_grass', { rep: 1 })); W.terr.receiveShadow = true; W.add(W.terr);
    const conc = W.pbr('dirty_concrete', { rep: 0.6, tint: '#d8d6d0' }), paint = new THREE.MeshPhysicalMaterial({ color: 0xd2d7db, metalness: 0.55, roughness: 0.32, clearcoat: 0.3 });
    W.basin = W.pool(23, 8.6, '#4f6a6e', 0.92, 6); W.basin.position.set(-7.2, 0, 0); W.add(W.basin);
    W.quay = [-1, 1].map(s => W.box(23, 0.5, 0.3, conc, -7.2, 0.1, s * 4.35, 0.02));
    // wheel
    W.wheel = new THREE.Group(); W.wheel.position.set(0, AY, 0); W.add(W.wheel);
    const L = R + 1.3, off = y => 0.9 * Math.sin(Math.PI * y / L), wd = y => 0.28 + 0.5 * (1 - (y / L) ** 2);
    const sh = new THREE.Shape(); const N = 40; for (let i = 0; i <= N; i++) { const y = -L + 2 * L * i / N; i ? sh.lineTo(off(y) + wd(y), y) : sh.moveTo(off(y) + wd(y), y); } for (let i = N; i >= 0; i--) { const y = -L + 2 * L * i / N; sh.lineTo(off(y) - wd(y), y); }
    const ag = new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); ag.translate(0, 0, -0.12); ag.rotateY(Math.PI / 2);
    W.arms = [-3.35, 3.35].map(x => { const m = new THREE.Mesh(ag, paint); m.position.x = x; m.castShadow = true; W.wheel.add(m); for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 12, 40), paint); ring.rotation.y = Math.PI / 2; ring.position.set(x, s * R, 0); ring.castShadow = true; W.wheel.add(ring); } return m; });
    W.axle = W.cyl(0.42, 0.42, 9.6, W.mat.steel, 0, 0, 0, 24); W.axle.rotation.z = Math.PI / 2; W.wheel.add(W.axle);
    W.piers = [1].map(s => W.group(W.box(1.2, AY + 2.2, 1.6, conc, s * 5.0, (AY - 1.8) / 2 + 0.2, 0, 0.05), W.cyl(0.6, 0.6, 0.9, W.mat.dark, s * 4.5, AY, 0, 24).rotateZ(Math.PI / 2)));
    // gondolas (stay level)
    const tub = () => { const g = new THREE.Group(); const glassS = new THREE.MeshPhysicalMaterial({ color: 0xaab4ba, metalness: 0.7, roughness: 0.3 });
      g.add(W.box(GL, 0.12, 1.5, glassS, 0, -0.6, 0, 0.02), W.box(GL, 0.85, 0.1, glassS, 0, -0.17, 0.75, 0.02), W.box(GL, 0.85, 0.1, glassS, 0, -0.17, -0.75, 0.02)); g.children.forEach(c => { c.castShadow = true; });
      const gA = W.box(0.1, 0.85, 1.5, W.mat.dark, -GL / 2, -0.17, 0, 0.01), gB = W.box(0.1, 0.85, 1.5, W.mat.dark, GL / 2, -0.17, 0, 0.01); g.add(gA, gB); g.userData.gates = [gA, gB];
      const w = new THREE.Mesh(new THREE.PlaneGeometry(GL - 0.1, 1.38), W.waterM('#5a7c80', 0.88, 2)); w.rotation.x = -Math.PI / 2; w.position.y = 0; w.renderOrder = 4; g.add(w); return g; };
    W.gonA = tub(); W.gonB = tub(); W.gonA.position.set(0, -R, 0); W.gonB.position.set(0, R, 0); W.wheel.add(W.gonA, W.gonB);
    // gear train on the -x face: fixed sun, 2 idlers, 2 gondola gears
    const gear = (rad, n) => { const g = new THREE.Group(); const d = W.cyl(rad - 0.06, rad - 0.06, 0.1, W.mat.brass, 0, 0, 0, 40); d.rotation.z = Math.PI / 2; g.add(d); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, tth = W.box(0.1, 0.1, 0.12, W.mat.brass, 0, Math.cos(a) * rad, Math.sin(a) * rad, 0.01); tth.rotation.x = -a; g.add(tth); } g.add(W.cyl(0.1, 0.1, 0.14, W.mat.dark, 0, 0, 0, 12).rotateZ(Math.PI / 2)); return g; };
    W.gears = [gear(0.7, 22), gear(0.65, 20), gear(0.65, 20), gear(1.0, 30), gear(1.0, 30)]; const gp = [0, 1.35, -1.35, R, -R]; W.gears.forEach((g, i) => { g.position.set(-3.62, gp[i], 0); W.wheel.add(g); });
    W.motors = [1].map(s => W.box(0.5, 0.4, 0.5, W.mat.blue, s * 4.5, AY - 0.75, 0.6, 0.03));
    // aqueduct to upper canal (+x)
    W.aq = W.group(W.box(12, 0.18, 1.8, conc, 9.8, 5.36, 0, 0.02), W.box(12, 0.8, 0.14, conc, 9.8, 5.85, 0.9, 0.02), W.box(12, 0.8, 0.14, conc, 9.8, 5.85, -0.9, 0.02));
    for (const x of [6.4, 9.6, 12.8]) W.aq.add(W.box(0.7, 5.4, 0.9, conc, x, 2.7, 0, 0.04));
    W.aqW = W.pool(12, 1.66, '#5a7c80', 0.9, 3); W.aqW.position.set(9.8, 6.0, 0); W.add(W.aqW);
    W.upC = W.group(W.box(26, 0.7, 0.14, conc, 28.8, 5.95, 0.9, 0.02), W.box(26, 0.7, 0.14, conc, 28.8, 5.95, -0.9, 0.02)); W.upW = W.pool(26, 1.66, '#5a7c80', 0.9, 6); W.upW.position.set(28.8, 6.0, 0); W.add(W.upW);
    W.aqGate = W.box(0.1, 0.8, 1.66, W.mat.dark, 3.78, 5.85, 0, 0.01); W.add(W.aqGate);
    // old staircase of locks (z = -11)
    const brick = W.pbr('castle_brick_07', { rep: 0.8, tint: '#a89880' }); W.locks = [];
    for (let k = 0; k < LOCKS; k++) { const x = lockX(k), h = lockH(k), base = Math.min(hY(x - 1.5, -11), hY(x + 1.5, -11)) - 0.3; const g = W.group(W.box(3.0, h - base + 0.3, 2.0, brick, x, (h + 0.3 + base) / 2, -11, 0.03), W.box(0.18, 0.9, 1.5, W.mat.woodDark, x - 1.5, h + 0.1, -11, 0.01));
      const w = W.pool(2.8, 1.4, '#566e70', 0.9, 2); w.position.set(x, h + 0.25, -11); W.add(w); g.add(w); W.locks.push(g); }
    // boats
    const boat = (col) => { const g = new THREE.Group(); const hull = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.45, clearcoat: 0.6 }); g.add(W.box(3.4, 0.32, 0.62, W.mat.dark, 0, -0.08, 0, 0.05), W.box(2.4, 0.42, 0.56, hull, -0.25, 0.28, 0, 0.04), W.box(2.5, 0.04, 0.6, W.mat.red, -0.25, 0.5, 0, 0.01), W.box(0.5, 0.1, 0.5, W.mat.wood, 1.3, 0.12, 0, 0.01));
      for (let i = 0; i < 5; i++) g.add(W.box(0.22, 0.14, 0.58, W.mat.glass, -1.2 + i * 0.45, 0.33, 0, 0.01)); const nose = W.cyl(0.0, 0.31, 0.5, W.mat.dark, 1.95, -0.08, 0, 3); nose.rotation.z = -Math.PI / 2; g.add(nose); g.children.forEach(c => { c.castShadow = true; }); W.add(g); return g; };
    W.boat = boat(0x1f5a3a); W.oldBoat = boat(0x8a2a22);
    // flows
    W.balF = [W.add(W.flow([[0, 0, 0], [0, -0.8, 0], [0, -1.6, 0]], '#ffd24a', 0.07, 3)), W.add(W.flow([[0, 0, 0], [0, -0.8, 0], [0, -1.6, 0]], '#ffd24a', 0.07, 3))];
    W.qF = W.add(W.flow([[0, 0, 0], [0, -0.8, 0], [0, -1.8, 0]], '#ff8a3a', 0.09, 3));
    W.outF = [0, 1, 2].map(i => W.add(W.flow([[-2.9, -0.05, -0.4 + i * 0.4], [-4.2, -0.05, -0.6 + i * 0.6], [-6.0, -0.05, -1 + i]], '#bfe8ff', 0.04, 4)));
    W.powF = W.add(W.flow([[4.5, AY - 0.55, 0.6], [4.5, AY - 0.2, 0.3], [4.3, AY, 0]], '#ffd24a', 0.05, 3));
    W.levelsF = [W.add(W.flow([[-4.0, 0, -1.4], [-4.0, 0, 0], [-4.0, 0, 1.4]], '#7cff9a', 0.05, 4)), W.add(W.flow([[-4.0, 0, -1.4], [-4.0, 0, 0], [-4.0, 0, 1.4]], '#7cff9a', 0.05, 4))];
    for (let i = 0; i < 60; i++) { const x = -30 + r() * 60, z = (r() < 0.5 ? -1 : 1) * (5.5 + r() * 18); if (z < -9 && z > -13 && x > -18 && x < 12) continue; W.place(['shrub_03', 'shrub_04', 'grass_medium_01', 'rock_07'][i % 4], x, z, 1.2 + r() * 1.3, r() * 6, hY(x, z) - 0.05); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const bK = eo(pr(t, Wt('builds', 2) - 0.2, Wt('tub', 2) + 0.6)), wheelOn = t > Wt('builds', 2) - 0.2;
    W.wheel.visible = wheelOn; W.wheel.scale.setScalar(Math.max(0.01, bK)); W.piers.forEach(p => { p.visible = wheelOn; p.scale.y = Math.max(0.01, bK); });
    W.gonA.visible = W.gonB.visible = t > Wt('tub', 2) - 0.3;
    // wheel angle: wobble question (line 5), turn 0→π (lines 7-9)
    const th = Math.PI * sm(pr(t, Wt('turn', 7) - 0.2, LS[10] - 0.4)) + (t > LS[5] && t < LS[6] ? 0.0 : 0);
    W.wheel.rotation.x = th; W.gonA.rotation.x = W.gonB.rotation.x = -th;
    const gs = [-th, th * 1.08, th * 1.08, -th, -th]; W.gears.forEach((g, i) => { g.rotation.x = gs[i]; g.visible = !!s.gears; });
    W.motors.forEach(m => { m.visible = wheelOn; }); W.powF.visible = t > Wt('power', 7) - 0.4 && t < LS[8]; W.powF.userData.speed = 1.4;
    // gondola world positions
    const gA = new THREE.Vector3(0, AY - R * Math.cos(th), -R * Math.sin(th)), gB = new THREE.Vector3(0, AY + R * Math.cos(th), R * Math.sin(th));
    // gates: A's -x gate lowered while the boat enters (line 4); A's +x gate lowered at the top (line 10)
    const [aIn, aOut] = W.gonA.userData.gates; aIn.position.y = -0.17 - 0.9 * (t > Wt('sails', 4) - 0.8 && t < LS[5] ? 1 : 0); aOut.position.y = -0.17 - 0.9 * (t > LS[10] - 0.2 ? 1 : 0); W.aqGate.position.y = 5.85 - 0.9 * (t > LS[10] - 0.2 ? 1 : 0);
    // boat path: basin → gondola A (line 4) → ride → aqueduct (line 10)
    const ent = sm(pr(t, Wt('sails', 4) - 0.6, LS[5] - 0.3)), ex = sm(pr(t, Wt('sails', 10) - 0.3, Wt('journey', 10) + 0.8)); let bp;
    if (t < LS[10]) bp = new THREE.Vector3(lerp(-8.5, 0.2, ent), gA.y, gA.z); else bp = new THREE.Vector3(lerp(0.2, 16, ex), 6.0, 0);
    W.boat.position.set(bp.x, bp.y + 0.12, bp.z); W.boat.visible = t > LS[3] + 0.6;
    W.oldBoat.visible = t > LS[1] - 0.3 && t < LS[2]; { const k = Math.min(LOCKS - 1, Math.floor(pr(t, LS[1], LS[2]) * 3)); W.oldBoat.position.set(lockX(k), lockH(k) + 0.37, -11); }
    // balance flows (line 3, line 6), question (line 5), displaced water (line 6)
    const bal = (t > Wt('balance', 3) - 0.3 && t < LS[4]) || (t > Wt('both', 6) - 0.3 && t < LS[7]); W.balF.forEach((f, i) => { f.visible = bal; f.position.copy(i ? gB : gA).add(new THREE.Vector3(0, -0.1, 0)); f.userData.speed = 1.4; });
    W.qF.visible = t > Wt('heavier', 5) - 0.5 && t < LS[6]; W.qF.position.copy(gA); W.qF.userData.speed = 1.6;
    W.outF.forEach(f => { f.visible = t > Wt('pushes', 6) - 0.3 && t < Wt('both', 6); f.userData.speed = 1.4; });
    W.levelsF.forEach((f, i) => { f.visible = t > Wt('level', 8) - 0.4 && t < LS[9]; f.position.copy(i ? gB : gA).add(new THREE.Vector3(0, 0.05, 0)); f.userData.speed = 1.2; });
    W.locks.forEach(g => { g.visible = t < LS[3]; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [-14, 9, 20], cam2: [-12, 9.5, 18], look: [6, 3, 0], fov: 50, shadow: 24, focus: [4, 3, 0] });
    sh(L(1), L(2), { cam: [-22, 3.4, -2.5], cam2: [-20, 3.8, -3.2], look: [-10, 2.2, -11], fov: 50, shadow: 18, focus: [-12, 2, -11] });
    sh(L(2), L(3), { cam: [-15, 3.6, 9], cam2: [-14, 4.0, 8], look: [0, 3, 0], fov: 50, shadow: 16, focus: [0, 3, 0], robot: { at: [-7.2, 0.35, 4.9], ry: 0.6, anim: 'Idle', seq: [[1.4, 'Wave']] } });
    sh(L(3), L(4), { cam: [-16, 3.2, 0.5], cam2: [-15.5, 3.2, 1.5], look: [0, 3, 0], fov: 50, shadow: 16, focus: [0, 3, 0] });
    sh(L(4), L(5), { cam: [-9, 2.4, 7.5], cam2: [-6, 2.2, 7.0], look: [-5, 0.2, 0], look2: [-1.5, 0.1, 0], fov: 46, shadow: 12, focus: [-3, 0, 0] });
    sh(L(5), L(6), { cam: [-2.4, 2.2, 5.6], cam2: [-2.0, 2.0, 5.0], look: [0, 0.2, 0], fov: 46, shadow: 10, focus: [-1, 0, 0] });
    sh(L(6), L(7), { cam: [-12.5, 3.6, 1.2], cam2: [-13, 3.8, 0.6], look: [0, 2.4, 0], fov: 50, shadow: 14, focus: [0, 2, 0] });
    sh(L(7), L(8), { cam: [9.2, 3.0, 6.2], cam2: [8.4, 3.2, 5.6], look: [4.5, 2.8, 0.2], fov: 46, shadow: 10, focus: [4.5, 3, 0] });
    sh(L(8), L(9), { gears: true, cam: [-8.2, 3.6, 3.8], cam2: [-7.6, 3.4, 3.4], look: [-3.6, 3, 0], fov: 50, shadow: 10, focus: [-3.6, 3, 0] });
    sh(L(9), L(10), { cam: [-17, 4, 8], cam2: [-16, 4.4, 7], look: [0, 3.2, 0], fov: 50, shadow: 16, focus: [0, 3, 0] });
    sh(L(10), L(11), { cam: [-1.5, 8.2, 4.8], cam2: [3, 8.0, 4.4], look: [5, 6, 0], look2: [10, 6, 0], fov: 48, shadow: 14, focus: [7, 6, 0] });
    sh(L(11), C.DUR + 1, { cam: [-16, 6, 18], cam2: [-20, 8, 22], look: [3, 3.4, 0], fov: 50, shadow: 26, focus: [2, 3, 0], robot: { at: [-6.4, 0.35, 5.0], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['twenty', 0, '24 m HIGHER', 'p'], ['locks', 1, 'STAIRCASE OF LOCKS', 'n'], ['day', 1, 'MOST OF A DAY', 'p'], ['wheel', 2, 'GIANT WHEEL', 'ok'], ['gondolas', 3, 'GONDOLAS', 'n'], ['seesaw', 3, 'LIKE A SEESAW', 'n'],
    ['boat', 4, 'BOAT SAILS IN', 'n'], ['heavier', 5, 'HEAVIER?', 'p'], ['pushes', 6, 'WATER PUSHED OUT', 'n'], ['same', 6, 'SAME WEIGHT', 'ok'], ['little', 7, 'VERY LITTLE POWER', 'ok'],
    ['gears', 8, 'GEARS KEEP IT LEVEL', 'ok'], ['four', 9, '~4 MINUTES', 'n'], ['aqueduct', 10, 'ONTO THE AQUEDUCT', 'ok'], ['falkirk', 11, 'FALKIRK WHEEL', 'ok']],
  pins: [['GONDOLA', [-3.0, 0.8, 1.4]], ['AQUEDUCT', [10, 6.8, 0]], ['GEARS', [-3.8, 3.8, 0.4]]],
}, AS);
