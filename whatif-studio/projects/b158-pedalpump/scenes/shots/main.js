// Pedal pump (1 unit = 1 m). Bank top y=0 (x>-6), river surface y=-2.6 (x<-6), field plateau y=1.8 (x>18). Ground plane dropped to y=-3.
// Bike along x (front +x) at origin, rear wheel lifted on a stand (line 3). Belt from rear tyre to pump pulley at (-1.35,0.22,0). Intake pipe down to river, hose up to field + barrels.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['dry_ground_rocks', 'dirty_concrete'], mod: ['shrub_03', 'shrub_04', 'boulder_01', 'wooden_bucket_02'] });
const RW = 0.33, PX = -1.35, PY = 0.22, LIFT = Math.atan2(0.1, 1.04), FY = 1.8, RY = -2.6;
const orient = (m, A, B) => { m.position.copy(A).lerp(B, 0.5); m.scale.set(1, Math.max(0.001, A.distanceTo(B)), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tube = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 120, r, 8), mat);
const INTAKE = [[PX - 0.1, PY - 0.05, -0.15], [-3, 0.08, -0.2], [-5.6, 0.08, -0.2], [-6.15, -0.8, -0.2], [-6.5, -2.2, -0.2], [-6.9, -3.0, -0.2]];
const HOSE = [[PX + 0.05, PY - 0.05, 0.22], [-1.0, 0.06, 0.9], [4, 0.06, 1.6], [12, 0.06, 2.5], [15, 0.95, 3], [18, FY + 0.06, 3.5], [21.4, FY + 0.06, 4], [22, FY + 1.05, 4]];

reel({
  env: { hdri: 'dry_meadow', sunI: 3.0, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 60, radius: 330, tint: '#8a7a58' },
  build(W) {
    const r = rngf(158); W.ground.position.y = -3;
    const land = W.pbr('dry_ground_rocks', { rep: 1, tint: '#a89070' }).clone(); ['map', 'normalMap', 'roughnessMap', 'aoMap'].forEach(k => { if (land[k]) { land[k] = land[k].clone(); land[k].wrapS = land[k].wrapT = THREE.RepeatWrapping; land[k].repeat.set(0.12, 0.12); land[k].needsUpdate = true; } });
    const sh = new THREE.Shape(); [[-6, -3.2], [-6, -0.3], [-5.6, 0], [12, 0], [15, 0.9], [18, FY], [90, FY], [90, -3.2]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    const lm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 120, bevelEnabled: false, UVGenerator: undefined }), land); lm.position.z = -60; lm.receiveShadow = true; W.add(lm);
    W.add(W.box(30, 3.2, 120, land, -50, -1.4, 0, 0.1)).receiveShadow = true;
    W.river = W.pool(30, 120, 0x3a6a78, 0.9, 6); W.river.position.set(-20, RY, 0); W.add(W.river);
    for (let i = 0; i < 30; i++) { const x = -4 + r() * 60, z = (r() < 0.5 ? -1 : 1) * (6 + r() * 30); W.place(i % 3 ? 'shrub_03' : 'boulder_01', x, z, 1 + r() * 1.5, r() * 6, x > 18 ? FY : x > 15 ? 0.9 : 0); }
    for (let i = 0; i < 12; i++) W.place('shrub_04', -42 + r() * 6, -30 + r() * 60, 2 + r() * 2, r() * 6, 0.2);
    // town far away
    for (let k = 0; k < 6; k++) { const g = new THREE.Group(); g.position.set(70 + (k % 3) * 8, FY, -14 + Math.floor(k / 3) * 10 + r() * 3); W.add(g); g.add(W.box(5, 3, 4, M([0xe8e0d0, 0xc8b090, 0xd8c8b8][k % 3], 0.8), 0, 1.5, 0, 0.02)); const s = new THREE.Shape(); s.moveTo(-2.7, 0); s.lineTo(2.7, 0); s.lineTo(0, 1.6); s.closePath(); const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 4.4, bevelEnabled: false }), M(0x8a3a2a, 0.7)); rf.position.set(0, 3, -2.2); g.add(rf); }
    // field crops + barrels
    W.crops = []; for (let row = 0; row < 8; row++) for (let k = 0; k < 14; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 6), M(0x5a8a3a, 0.8)); c.position.set(24 + k * 1, FY + 0.2, -6 + row * 1.1); W.add(c); W.crops.push(c); }
    W.add(W.box(15, 0.04, 9.5, M(0x5a4430, 1), 30.5, FY + 0.02, -2.2, 0.01));
    W.barrels = [0, 1, 2, 3].map(k => { const x = 22 + k * 0.9, g = new THREE.Group(); g.position.set(x, FY, 4.2 + (k % 2) * 0.1); W.add(g); const shl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 24, 1, true), M(0x2a5ab8, 0.5, 0.1)); shl.position.y = 0.45; shl.material.side = THREE.DoubleSide; g.add(shl); g.add(W.cyl(0.3, 0.3, 0.02, M(0x2a5ab8, 0.5), 0, 0.01, 0, 24)); const w = W.cyl(0.29, 0.29, 0.02, M(0x4a8aa8, 0.1, 0.2), 0, 0.05, 0, 24); g.add(w); g.userData.w = w; return g; });
    // bike
    const frameM = M(0xc83a2a, 0.35, 0.5), chrome = M(0xc8ccd0, 0.25, 0.9), tyre = M(0x1a1a1a, 0.8);
    const rod = (A, B, rad, mat, parent) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 1, 10), mat); orient(m, A, B); m.castShadow = true; parent.add(m); return m; };
    W.bike = new THREE.Group(); W.bike.position.set(0.52, 0, 0); W.add(W.bike); const B = new THREE.Group(); B.position.x = -0.52; W.bike.add(B);
    const S = V(-0.18, 0.86, 0), H = V(0.42, 0.84, 0), BB = V(0, 0.3, 0), R = V(-0.52, RW, 0), F = V(0.52, RW, 0);
    rod(BB, S, 0.018, frameM, B); rod(S, H, 0.018, frameM, B); rod(BB, H, 0.02, frameM, B); [-0.05, 0.05].forEach(z => { rod(R.clone().setZ(z), BB.clone().setZ(z * 0.6), 0.011, frameM, B); rod(R.clone().setZ(z), S, 0.011, frameM, B); rod(F.clone().setZ(z), H, 0.013, chrome, B); });
    B.add(W.box(0.22, 0.05, 0.1, M(0x1a1a1a, 0.7), S.x - 0.02, S.y + 0.06, 0, 0.02)); rod(S, V(S.x - 0.02, S.y + 0.05, 0), 0.012, chrome, B);
    rod(H, V(H.x - 0.03, H.y + 0.12, 0), 0.014, chrome, B); rod(V(H.x - 0.03, H.y + 0.12, -0.26), V(H.x - 0.03, H.y + 0.12, 0.26), 0.012, chrome, B); [-0.26, 0.26].forEach(z => rod(V(H.x - 0.03, H.y + 0.12, z), V(H.x - 0.03, H.y + 0.12, z * 0.75), 0.02, M(0x1a1a1a, 0.8), B));
    const wheel = c => { const g = new THREE.Group(); g.position.copy(c); B.add(g); g.add(new THREE.Mesh(new THREE.TorusGeometry(RW - 0.02, 0.024, 8, 48), tyre)); g.add(new THREE.Mesh(new THREE.TorusGeometry(RW - 0.05, 0.01, 6, 48), chrome)); g.add(W.cyl(0.03, 0.03, 0.1, chrome, 0, 0, 0, 10)).children; g.children[2].rotation.x = Math.PI / 2; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; rod(V(0, 0, (k % 2 ? 0.03 : -0.03)), V((RW - 0.05) * Math.cos(a), (RW - 0.05) * Math.sin(a), 0), 0.003, chrome, g); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
    W.wR = wheel(R); W.wF = wheel(F);
    W.crank = new THREE.Group(); W.crank.position.copy(BB); B.add(W.crank); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 32), chrome); ring.position.z = 0.07; W.crank.add(ring);
    [[0.09, 1], [-0.09, -1]].forEach(([z, s]) => { rod(V(0, 0, z), V(0, -0.17 * s, z), 0.012, chrome, W.crank); W.crank.add(W.box(0.1, 0.02, 0.07, M(0x2a2a2a, 0.7), 0, -0.17 * s, z + 0.04 * s, 0.005)); });
    rod(V(0, 0.1, 0.07), V(-0.52, RW + 0.04, 0.07).sub(BB).add(V(0, -RW + 0.3, 0)), 0.005, M(0x3a3a3a, 0.5, 0.7), B); // chain top (approx)
    rod(V(0.0, 0.2, 0.07), V(-0.52, RW - 0.04, 0.07), 0.005, M(0x3a3a3a, 0.5, 0.7), B);
    W.kick = rod(V(-0.05, 0.3, -0.08), V(-0.15, 0.02, -0.25), 0.01, chrome, B);
    // stand (world, under rear axle)
    W.stand = new THREE.Group(); W.add(W.stand); const stM = M(0x4a4a4a, 0.5, 0.7); [-1, 1].forEach(s => { W.stand.userData['r' + s] = rod(V(0, 0, 0), V(0, 1, 0), 0.016, stM, W.stand); });
    // pump
    W.pump = new THREE.Group(); W.add(W.pump); W.pump.add(W.box(0.5, 0.06, 0.5, M(0x7a5a3a, 0.8), PX, 0.03, -0.05, 0.01)); const body = W.cyl(0.1, 0.1, 0.18, M(0x2a6ac8, 0.4, 0.5), PX, PY, -0.14, 20); body.rotation.x = Math.PI / 2; W.pump.add(body);
    W.pump.add(W.box(0.08, PY - 0.03, 0.08, M(0x2a2a2a, 0.6, 0.5), PX, (PY) / 2 + 0.03, -0.14, 0.005));
    W.pul = new THREE.Group(); W.pul.position.set(PX, PY, 0); W.pump.add(W.pul); const pw = W.cyl(0.07, 0.07, 0.04, chrome, 0, 0, 0, 20); pw.rotation.x = Math.PI / 2; W.pul.add(pw); W.pul.add(W.box(0.12, 0.015, 0.045, M(0x2a2a2a, 0.5), 0, 0, 0, 0.002));
    W.beltA = rod(V(0, 0, 0), V(0, 1, 0), 0.008, M(0x1a1a1a, 0.8), W); W.beltB = rod(V(0, 0, 0), V(0, 1, 0), 0.008, M(0x1a1a1a, 0.8), W);
    // pipes
    W.intake = W.add(tube(INTAKE, 0.045, M(0x2a3a2a, 0.6))); W.hose = W.add(tube(HOSE, 0.04, M(0x3a8a3a, 0.55)));
    W.inFlow = W.add(W.flow([...INTAKE].reverse(), '#5ab8ff', 0.05, 5)); W.outFlow = W.add(W.flow(HOSE, '#5ab8ff', 0.05, 8));
    W.splash = W.smoke(22, FY + 1.0, 4, 0.12, 10, 0xcfe8ff, 9); W.add(W.splash);
    W.legs = [0, 1].map(k => W.add(W.flow([[0.2 - k * 0.1, 0.9, 0.2], [0.05, 0.45, 0.2], [0, 0.15, 0.2]], '#ffd24a', 0.02, 2)));
  },
  update(W, C, t) {
    const { LS } = C; W.ground.position.y = -3;
    const bk = sm(pr(t, LS[2] + 0.1, LS[2] + 1.0)); W.bike.visible = bk > 0.01; W.bike.position.y = (1 - bk) * 1.5;
    const lk = t < LS[11] ? sm(pr(t, LS[3] + 0.4, LS[3] + 1.8)) : 1 - sm(pr(t, LS[11], LS[11] + 1)); W.bike.rotation.z = -LIFT * lk; W.kick.visible = lk < 0.5;
    W.bike.updateMatrixWorld(true); const hub = W.wR.getWorldPosition(new THREE.Vector3());
    W.stand.visible = t > LS[3] && lk > 0.02; [-1, 1].forEach(s => orient(W.stand.userData['r' + s], V(hub.x, hub.y, s * 0.06), V(hub.x - 0.12, 0, s * 0.3)));
    W.pump.visible = t > LS[4]; const belt = t > LS[4] && lk > 0.5; W.beltA.visible = W.beltB.visible = belt;
    if (belt) { const P = V(PX, PY, 0); orient(W.beltA, V(hub.x, hub.y + RW, 0), V(P.x, P.y + 0.07, 0)); orient(W.beltB, V(hub.x, hub.y - RW, 0), V(P.x, P.y - 0.07, 0)); }
    const pumping = (t > LS[4] + 0.6 && t < LS[5]) || (t > LS[6] && t < LS[11]), speed = t > LS[9] && t < LS[10] ? 9 : 6;
    W._sp = (W._sp || 0); const ang = pumping ? (t - (t > LS[6] ? LS[6] : LS[4])) * speed : 0; W.wR.rotation.z = -ang; W.crank.rotation.z = -ang / 2.5; W.pul.rotation.z = -ang * 4.5; W.wF.rotation.z = 0;
    W.intake.visible = t > LS[5]; const ik = pr(t, LS[5] + 0.2, LS[5] + 1.8); W.intake.geometry.setDrawRange(0, Math.floor(W.intake.geometry.index.count * Math.max(0.001, ik)));
    W.hose.visible = t > LS[7]; const hk = pr(t, LS[7] + 0.2, LS[8] + 1.5); W.hose.geometry.setDrawRange(0, Math.floor(W.hose.geometry.index.count * Math.max(0.001, hk)));
    const flowing = t > LS[6] + 0.5 && t < LS[11]; W.inFlow.visible = flowing; W.inFlow.userData.speed = 1.6; W.outFlow.visible = flowing && t > LS[8]; W.outFlow.userData.speed = 2;
    W.splash.userData.update(t, flowing && t > LS[8] + 0.6 ? 1 : 0, 1.5);
    const grow = sm(pr(t, LS[8] + 0.5, LS[10])); W.crops.forEach((c, k) => { const s = 0.5 + 0.7 * grow * (0.7 + 0.3 * Math.sin(k)); c.scale.setScalar(s); c.position.y = FY + 0.22 * s; });
    W.barrels.forEach((b, k) => { const f = sm(pr(t, LS[10] + 0.3 + k * 0.6, LS[10] + 1.5 + k * 0.6)); b.userData.w.position.y = 0.05 + 0.8 * f; });
    W.legs.forEach(f => { f.visible = t > LS[9] + 0.5 && t < LS[10]; f.userData.speed = 1.5; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [3, 1.6, 6.5], l0 = [-6, -0.6, 0], a0 = inView(c0, l0, 3.6, 0, 0.45);
    sh(0, L(1), { cam: c0, cam2: [3.3, 1.7, 6.9], look: l0, fov: 62, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    const c1 = [a0[0] + 1.6, 1.4, a0[2] + 2.6];
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.15, 1.4, c1[2] + 0.2], look: [a0[0], 0.8, a0[2]], fov: 56, shadow: 10, focus: a0, robot: { at: a0, ry: face(a0, c1), anim: 'Idle', seq: [[0.2, 'No']] } });
    sh(L(2), L(3), { cam: [1.6, 1.2, 3], cam2: [1.4, 1.15, 2.8], look: [-0.2, 0.5, 0], fov: 56, shadow: 8, focus: a0, robot: { at: [1.3, 0, -1.4], ry: -0.6, anim: 'Idle', seq: [[0.3, 'ThumbsUp']] } });
    sh(L(3), L(4), { cam: [-0.9, 0.8, 2.2], cam2: [-1, 0.78, 2.05], look: [-0.5, 0.38, 0], fov: 54, shadow: 6 });
    sh(L(4), L(5), { cam: [-1.2, 0.75, 1.4], cam2: [-1.25, 0.72, 1.3], look: [-0.9, 0.3, 0], fov: 52, shadow: 5 });
    sh(L(5), L(6), { cam: [-2.5, 1.6, 6], cam2: [-2.8, 1.5, 5.6], look: [-5, -1.4, 0], fov: 58, shadow: 12 });
    sh(L(6), L(7), { cam: [-3.5, 0.5, 3.6], cam2: [-3.7, 0.45, 3.4], look: [-4.5, -0.8, 0], fov: 56, shadow: 10 });
    sh(L(7), L(8), { cam: [-0.4, 0.9, 2.4], cam2: [-0.3, 0.88, 2.3], look: [-1, 0.2, 0.5], fov: 54, shadow: 6 });
    sh(L(8), L(9), { cam: [8, 3.6, 11], cam2: [9, 3.8, 11.5], look: [19, 1.5, 2], fov: 58, shadow: 20 });
    sh(L(9), L(10), { cam: [0.9, 0.75, 1.6], cam2: [0.85, 0.75, 1.5], look: [0, 0.35, 0], fov: 54, shadow: 5 });
    sh(L(10), L(11), { cam: [23.6, 4.3, 6.9], cam2: [23.7, 4.2, 6.7], look: [23.3, 2.1, 4.1], fov: 56, shadow: 10 });
    const c11 = [3.2, 1.5, 4.2], a11 = [1.2, 0, 1.2];
    sh(L(11), L(12), { cam: c11, cam2: [3.4, 1.55, 4.5], look: [0.4, 0.7, 0.3], fov: 58, shadow: 10, focus: a11, robot: { at: a11, ry: face(a11, c11), anim: 'Idle', seq: [[0.3, 'ThumbsUp']] } });
    const cF = [3.6, 1.6, 6.5], lF = [-0.5, 0.9, 0], aF = inView(cF, lF, 3.8, 0, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [3.9, 1.65, 6.9], look: lF, fov: 62, shadow: 15, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['river', 0, 'THE RIVER IS FAR BELOW', 'n'], ['electricity', 1, 'NO POWER, NO FUEL', 'n'], ['bicycle', 2, 'AN OLD BICYCLE', 'n'], ['stand', 3, 'BACK WHEEL ON A STAND', 'n'], ['pump', 4, 'A BELT SPINS A PUMP', 'n'],
    ['river', 5, 'A PIPE INTO THE RIVER', 'n'], ['sucks', 6, 'WATER SUCKED UP', 'n'], ['hose', 7, 'OUT INTO A LONG HOSE', 'n'], ['field', 8, 'UP TO THE FIELD', 'ok'], ['stronger', 9, 'LEGS ARE STRONGER THAN ARMS', 'ok'],
    ['barrels', 10, 'MANY BIG BARRELS', 'ok'], ['town', 11, 'STILL A BIKE', 'ok'], ['pump', 12, 'PEDAL-POWERED WATER PUMP', 'ok']],
  pins: [],
}, AS);
