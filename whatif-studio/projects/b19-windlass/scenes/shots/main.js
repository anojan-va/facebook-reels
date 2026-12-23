// Well windlass — photoreal Three.js build reel (library/build3d.js). Well at the origin; drum axis along x.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['dry_ground_01', 'dry_ground_rocks', 'castle_brick_07', 'weathered_brown_planks', 'brown_planks_05', 'clay_plaster', 'corrugated_iron_02', 'dirty_concrete'],
  mod: ['wooden_bucket_02', 'rock_07', 'rock_09', 'shrub_03', 'dead_tree_trunk_02', 'ceramic_pot', 'plastic_jerrycan'] });
const RO = 0.78, RI = 0.6, RH = 0.72, DEP = 6, WL = -5.4, PX = 0.98, PH = 2.35, DY = 1.05, DR = 0.12, BOT = -4.9, TOP = 0.25, HB = 0.34;

reel({
  env: { hdri: 'goegap' }, ground: { tex: 'dry_ground_01', rep: 2, holes: [[0, 0, RI]] },
  build(W) {
    const r = rngf(9), stoneM = W.pbr('castle_brick_07', { rep: 0.5, tint: '#c8b8a0' }), wood = W.pbr('weathered_brown_planks', { rep: 0.4 }), dk = W.pbr('brown_planks_05', { rep: 0.3, tint: '#7a6048' });
    W.hut(-4.6, -3.2, 3.6, 3.0, 0.5, { tint: '#e8d8c0' }); W.place('dead_tree_trunk_02', 4.4, -3.8, 1.2, 0.6); W.place('shrub_03', -3.4, 3.2, 1.0, 0.4); W.place('rock_07', 2.8, 2.6, 0.6, 1); W.place('rock_09', -2.2, -1.4, 0.5, 2);
    W.place('ceramic_pot', -1.4, 0.9, 1.0, 0.3); W.jerry = W.place('plastic_jerrycan', 1.3, -0.9, 1.0, 0.8);
    // well: stone ring (front half hidden in cut views), cap, shaft lining, water
    const half = (rt, h, y, a0, mat, open) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rt, h, 40, 1, open, a0, Math.PI), mat); m.position.y = y; m.castShadow = m.receiveShadow = true; W.add(m); return m; };
    W.ringB = half(RO, RH, RH / 2, Math.PI / 2, stoneM, true); W.ringF = half(RO, RH, RH / 2, -Math.PI / 2, stoneM, true);
    const inner = stoneM.clone(); inner.side = THREE.BackSide; W.inB = half(RI, RH, RH / 2, Math.PI / 2, inner, true); W.inF = half(RI, RH, RH / 2, -Math.PI / 2, inner, true);
    const cap = new THREE.Mesh(new THREE.RingGeometry(RI, RO + 0.02, 40), W.pbr('dirty_concrete', { rep: 0.5, tint: '#b0a898' })); cap.rotation.x = -Math.PI / 2; cap.position.y = RH; cap.receiveShadow = true; W.add(cap);
    const shaftM = new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 1, side: THREE.BackSide, normalMap: W.rip }); W.shaft = new THREE.Mesh(new THREE.CylinderGeometry(RI, RI, DEP, 32, 1, true), shaftM); W.shaft.position.y = -DEP / 2; W.add(W.shaft);
    W.wat = W.disc(RI, '#2a3a38', 0.95); W.wat.position.y = WL; W.add(W.wat); W.shaftL = new THREE.PointLight(0xffe8c8, 0, 8, 1.2); W.shaftL.position.set(0, -1.5, 0); W.add(W.shaftL);
    W.scuff = W.add(W.flow([[RI - 0.05, RH + 0.02, -0.12], [RO, RH + 0.04, 0], [RI - 0.05, RH + 0.02, 0.12]], '#ff6a3a', 0.01, 4));
    // frame: two posts + cross beam
    W.frame = new THREE.Group(); W.add(W.frame); for (const s of [-1, 1]) { W.frame.add(W.box(0.12, PH, 0.12, dk, s * PX, PH / 2, 0, 0.01), W.box(0.1, 0.1, 0.7, dk, s * PX, 0.05, 0, 0.01)); const br = W.box(0.06, 0.8, 0.06, dk, s * (PX - 0.0), 0.4, 0.22, 0.005); br.rotation.x = -0.5; W.frame.add(br); const br2 = br.clone(); br2.position.z = -0.22; br2.rotation.x = 0.5; W.frame.add(br2); }
    W.frame.add(W.box(2 * PX + 0.3, 0.12, 0.14, dk, 0, PH - 0.06, 0, 0.01));
    // pulley under the beam (rotates about x)
    W.pulley = new THREE.Group(); W.pulley.position.set(0, PH - 0.32, 0); W.add(W.pulley); const pw = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 28), W.mat.wood); pw.rotation.y = Math.PI / 2; W.pulley.add(pw, Object.assign(W.cyl(0.11, 0.11, 0.04, dk, 0, 0, 0, 24), {}));
    W.pulley.children[1].rotation.z = Math.PI / 2; for (let k = 0; k < 4; k++) { const sp = W.box(0.05, 0.2, 0.02, W.mat.woodDark, 0, 0, 0, 0.002); sp.rotation.x = k * Math.PI / 4; W.pulley.add(sp); }
    W.hanger = W.group(W.box(0.03, 0.26, 0.02, W.mat.steel, 0.04, PH - 0.22, 0, 0.002), W.box(0.03, 0.26, 0.02, W.mat.steel, -0.04, PH - 0.22, 0, 0.002));
    // windlass drum + crank (rotate about x)
    W.drum = new THREE.Group(); W.drum.position.set(0, DY, 0); W.add(W.drum); { const d = W.cyl(DR, DR, 1.7, wood, 0, 0, 0, 20); d.rotation.z = Math.PI / 2; W.drum.add(d); const ax = W.cyl(0.03, 0.03, 2.5, W.mat.steel, 0.05, 0, 0, 10); ax.rotation.z = Math.PI / 2; W.drum.add(ax); }
    W.crank = new THREE.Group(); W.crank.position.set(PX + 0.18, DY, 0); W.add(W.crank); W.crank.add(W.box(0.05, 0.5, 0.06, W.mat.steel, 0, 0.23, 0, 0.004)); { const g = W.cyl(0.03, 0.03, 0.26, W.mat.woodDark, 0.13, 0.46, 0, 10); g.rotation.z = Math.PI / 2; W.crank.add(g); }
    W.brg = W.group(W.box(0.16, 0.1, 0.18, W.mat.woodDark, PX, DY, 0, 0.005), W.box(0.16, 0.1, 0.18, W.mat.woodDark, -PX, DY, 0, 0.005));
    // coils of rope on the drum
    const ropeM = new THREE.MeshStandardMaterial({ color: 0xa88e62, roughness: 0.95, normalMap: W.rip }); W.ropeM = ropeM;
    W.coil1 = W.cyl(DR + 0.018, DR + 0.018, 1, ropeM, 0, DY, 0, 20); W.coil1.rotation.z = Math.PI / 2; W.add(W.coil1); W.coil2 = W.coil1.clone(); W.add(W.coil2);
    // ratchet wheel (on the drum, -x end) + pawl on the left post
    W.ratchet = new THREE.Group(); W.ratchet.position.set(-PX + 0.16, 0, 0); W.drum.add(W.ratchet); { const d = W.cyl(0.2, 0.2, 0.05, W.mat.steel, 0, 0, 0, 32); d.rotation.z = Math.PI / 2; W.ratchet.add(d); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, tth = W.box(0.05, 0.07, 0.05, W.mat.steel, 0, Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.002); tth.rotation.x = -a - 0.5; W.ratchet.add(tth); } }
    W.pawl = new THREE.Group(); W.pawl.position.set(-PX + 0.16, DY + 0.32, -0.12); W.add(W.pawl); { const p = W.box(0.04, 0.04, 0.2, W.mat.steel, 0, 0, 0.09, 0.002); p.rotation.x = 0.5; W.pawl.add(p); W.pawl.add(W.cyl(0.025, 0.025, 0.08, W.mat.steel, 0, 0, 0, 8)); W.pawl.children[1].rotation.z = Math.PI / 2; }
    // little roof
    W.roof = new THREE.Group(); W.add(W.roof); for (const s of [-1, 1]) { const rf = W.box(2 * PX + 0.6, 0.04, 0.95, W.pbr('corrugated_iron_02', { rep: 0.5, tint: '#9a8a78', metal: 0.5 }), 0, PH + 0.18, s * 0.38, 0.003); rf.rotation.x = s * 0.5; W.roof.add(rf); }
    W.roof.add(W.box(0.08, 0.5, 0.08, dk, PX, PH + 0.2, 0, 0.004), W.box(0.08, 0.5, 0.08, dk, -PX, PH + 0.2, 0, 0.004), W.box(2 * PX + 0.6, 0.08, 0.08, dk, 0, PH + 0.42, 0, 0.004));
    // buckets + rope segments
    W.b1 = W.place('wooden_bucket_02', 0, 0, 0.9, 0); W.b2 = W.place('wooden_bucket_02', 0, 0, 0.9, 1.4);
    const seg = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 6), ropeM); m.castShadow = true; W.add(m); return m; };
    W.rope1 = [seg(), seg(), seg()]; W.rope2 = [seg()];
    W.leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.04), new THREE.MeshStandardMaterial({ color: 0xa8742a, roughness: 0.9, side: THREE.DoubleSide }), 40); W.leaves.frustumCulled = false; W.add(W.leaves);
    W.floatL = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.04), new THREE.MeshStandardMaterial({ color: 0x7a5a22, roughness: 0.9, side: THREE.DoubleSide }), 14); W.floatL.frustumCulled = false; W.add(W.floatL);
    W.water1 = W.disc(0.13, '#5a7a80', 0.8);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, cut = !!s.cut, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
    const setSeg = (m, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); m.visible = l > 0.01; m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(1, Math.max(0.01, l), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); };
    W.ringF.visible = W.inF.visible = !cut; W.shaftL.intensity = s.shaftLight ? 6 : 0;
    // phases: A hand pull (0..L2), B pulley (L3..L5), C windlass (L5..L9), D two buckets (L9..)
    const frameOn = t > Wt('frame', 2) - 0.3, fk = eo(pr(t, Wt('frame', 2) - 0.3, LS[3] - 0.3)); W.frame.visible = frameOn; W.frame.scale.y = Math.max(0.01, fk);
    const pullOn = t > Wt('pulley', 3) - 0.3 && t < LS[5]; W.pulley.visible = W.hanger.visible = pullOn; const winOn = t > Wt('windlass', 5) - 0.4; W.drum.visible = W.crank.visible = W.brg.visible = winOn;
    W.drum.scale.setScalar(Math.max(0.01, eo(pr(t, Wt('windlass', 5) - 0.4, Wt('drum', 5) + 0.2)))); W.crank.scale.setScalar(Math.max(0.01, eo(pr(t, Wt('crank', 5) - 0.4, Wt('handle', 5) + 0.2))));
    W.ratchet.visible = t > Wt('ratchet', 8) - 0.4; W.pawl.visible = W.ratchet.visible; W.roof.visible = t > Wt('roof', 11) - 0.4; W.roof.position.y = (1 - eo(pr(t, Wt('roof', 11) - 0.4, Wt('roof', 11) + 0.5))) * 1.2;
    let y1 = BOT, y2 = null, x1 = 0, z1 = 0, mode = 'A';
    if (t < LS[2]) { y1 = lerp(BOT, TOP - 0.15, sm(pr(t, 0.6, LS[2] - 0.6))); x1 = RI - 0.17; }
    else if (t < LS[3]) { y1 = null; }
    else if (t < LS[5]) { mode = 'B'; y1 = lerp(BOT, TOP, sm(pr(t, Wt('rolls', 4) - 0.6, Wt('heavy', 4) + 0.5))); z1 = 0.13; }
    else if (t < LS[9]) { mode = 'C'; x1 = 0.3; z1 = DR + 0.01;
      if (t < LS[6]) y1 = BOT; else if (t < LS[7]) y1 = lerp(BOT, TOP, sm(pr(t, LS[6] + 0.3, LS[7] - 0.3))); else if (t < LS[8]) y1 = lerp(TOP, BOT, Math.pow(pr(t, Wt('go', 7) + 0.1, Wt('go', 7) + 1.4), 2)); else y1 = lerp(BOT, -0.9, sm(pr(t, Wt('ratchet', 8), LS[9] - 0.4))); }
    else { mode = 'D'; x1 = 0.3; z1 = DR + 0.01; const k = t < LS[10] ? 0 : t < LS[12] ? sm(pr(t, LS[10] + 0.3, LS[11] - 0.3)) : 1 - sm(pr(t, LS[12] + 0.2, LS[13] - 0.4)); y1 = lerp(BOT, TOP, k); y2 = lerp(TOP, BOT, k); }
    // buckets
    W.b1.visible = y1 !== null; if (y1 !== null) W.b1.position.set(x1, y1, z1); W.b2.visible = y2 !== null; if (y2 !== null) W.b2.position.set(-0.3, y2, -DR - 0.01);
    // ropes
    W.rope1.forEach(m => { m.visible = false; }); W.rope2[0].visible = false; const by = y1 + HB;
    if (mode === 'A') { const hand = [RO + 0.62, 0.92, 0.0]; setSeg(W.rope1[0], [x1, by, 0], [RI + 0.02, RH + 0.02, 0]); setSeg(W.rope1[1], [RI + 0.02, RH + 0.02, 0], [RO + 0.05, RH + 0.03, 0]); setSeg(W.rope1[2], [RO + 0.05, RH + 0.03, 0], hand); }
    else if (mode === 'B') { const pt = PH - 0.32; setSeg(W.rope1[0], [0, by, 0.13], [0, pt, 0.13]); setSeg(W.rope1[1], [0, pt + 0.13, 0], [0, pt, -0.13]); setSeg(W.rope1[2], [0, pt, -0.13], [0, 0.95, -1.35]); W.pulley.rotation.x = -(y1 - BOT) / 0.12; }
    else if (y1 !== null) { setSeg(W.rope1[0], [x1, by, z1], [x1, DY, z1]); if (y2 !== null) setSeg(W.rope2[0], [-0.3, y2 + HB, -z1], [-0.3, DY, -z1]); }
    const ang = mode === 'C' || mode === 'D' ? (y1 - BOT) / DR : 0; W.drum.rotation.x = -ang; W.crank.rotation.x = -ang; W.pawl.rotation.x = W.ratchet.visible ? 0.15 * Math.abs(Math.sin(ang * 7)) : 0;
    const wound1 = mode === 'C' || mode === 'D' ? (y1 - BOT) / (TOP - BOT) : 0; W.coil1.visible = winOn && wound1 > 0.02; W.coil1.scale.y = Math.max(0.01, 0.06 + wound1 * 0.32); W.coil1.position.set(x1, DY, 0);
    const wound2 = y2 !== null ? (y2 - BOT) / (TOP - BOT) : 0; W.coil2.visible = y2 !== null && wound2 > 0.02; W.coil2.scale.y = Math.max(0.01, 0.06 + wound2 * 0.32); W.coil2.position.set(-0.3, DY, 0);
    W.scuff.visible = mode === 'A' && t > LS[1]; W.scuff.userData.speed = 1.5;
    // leaves drifting into the open well (line 11) — after the roof they land on it
    const lf = t > LS[11] - 0.4 && t < LS[12] + 1; W.leaves.visible = lf; if (lf) { const r = rngf(17), roofT = Wt('roof', 11) + 0.5; for (let i = 0; i < 40; i++) { const ph = (t * 0.25 + r()) % 1, x = (r() - 0.5) * 1.6 + Math.sin(t + i) * 0.2, z = (r() - 0.5) * 1.6; let y = 3.4 - ph * 3.6; if (t > roofT && y < PH + 0.4 && Math.abs(x) < PX + 0.3 && Math.abs(z) < 0.8) y = PH + 0.32 + (0.38 - Math.abs(z)) * 0.5; q.setFromEuler(new THREE.Euler(t * 2 + i, t + i, 0)); m4.compose(v.set(x, y, z), q, one); W.leaves.setMatrixAt(i, m4); } W.leaves.instanceMatrix.needsUpdate = true; }
    W.floatL.visible = t < LS[11]; if (W.floatL.visible) { const r = rngf(19); for (let i = 0; i < 14; i++) { const a = r() * 6.28, rr = r() * (RI - 0.1); q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, r() * 6)); m4.compose(v.set(Math.cos(a) * rr, WL + 0.01, Math.sin(a) * rr), q, one); W.floatL.setMatrixAt(i, m4); } W.floatL.instanceMatrix.needsUpdate = true; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), WT = [0, 0.8, 0];
    sh(0, L(1), { cam: [3.3, 1.6, 2.6], cam2: [3.0, 1.5, 2.3], look: [1.0, 0.6, 0], fov: 44, shadow: 4, focus: WT, robot: { at: [RO + 0.95, 0, 0.1], ry: -Math.PI / 2, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [1.3, 1.25, 1.3], cam2: [1.2, 1.15, 1.15], look: [0.7, 0.72, 0], fov: 40, shadow: 2, focus: [RO, RH, 0], robot: { at: [RO + 0.95, 0, 0.1], ry: -Math.PI / 2, anim: 'Idle', seq: [[2.6, 'No']] } });
    sh(L(2), L(3), { cam: [3.2, 1.9, 3.6], cam2: [2.9, 2.0, 3.2], look: [0, 1.1, 0], fov: 44, shadow: 5, focus: [0, 1.0, 0], robot: { at: [-1.7, 0, 1.0], ry: 2.2, anim: 'Idle', seq: [[1.2, 'Yes']] } });
    sh(L(3), L(4), { cam: [1.6, 2.3, 1.9], cam2: [1.4, 2.2, 1.7], look: [0, PH - 0.4, 0], fov: 40, shadow: 3, focus: [0, PH - 0.3, 0] });
    sh(L(4), L(5), { cam: [2.6, 1.6, 2.6], cam2: [2.4, 1.5, 2.3], look: [0, 1.1, -0.2], fov: 46, shadow: 4, focus: WT, robot: { at: [0, 0, -1.7], ry: 0, anim: 'Idle' } });
    sh(L(5), L(7), { cam: [3.0, 1.6, 2.3], cam2: [2.7, 1.5, 2.0], look: [0.8, 1.0, 0], fov: 44, shadow: 4, focus: [0.5, DY, 0], robot: { at: [PX + 0.62, 0, -0.35], ry: -0.9, anim: 'Idle', seq: [[3.5, 'Yes']] } });
    sh(L(7), L(8), { shaftLight: true, cam: [0.25, 2.4, 0.75], cam2: [0.2, 2.2, 0.65], look: [0.1, -3.2, 0], fov: 50, shadow: 3, focus: [0.3, -2, 0] });
    sh(L(8), L(9), { cam: [-1.8, 1.4, 1.3], cam2: [-1.6, 1.35, 1.15], look: [-PX + 0.16, DY + 0.05, 0], fov: 38, shadow: 3, focus: [-PX, DY, 0] });
    sh(L(9), L(11), { shaftLight: true, cam: [0.0, 2.3, 0.55], cam2: [0.0, 2.1, 0.5], look: [0, -3.0, 0], fov: 52, shadow: 4, focus: [0, -0.5, 0] });
    sh(L(11), L(12), { cam: [3.0, 2.8, 3.4], cam2: [2.8, 2.6, 3.0], look: [0, 1.7, 0], fov: 46, shadow: 5, focus: [0, PH, 0] });
    sh(L(12), L(13), { cam: [3.0, 1.5, 2.4], cam2: [2.7, 1.45, 2.1], look: [0.8, 0.9, 0], fov: 44, shadow: 4, focus: WT, robot: { at: [PX + 0.62, 0, -0.35], ry: -0.9, anim: 'Idle', seq: [[1.4, 'ThumbsUp']] } });
    sh(L(13), C.DUR + 1, { cam: [3.6, 2.2, 4.8], cam2: [5.0, 3.4, 6.8], look: [0, 1.0, 0], fov: 46, shadow: 8, focus: [0, 1, 0], robot: { at: [1.6, 0, 1.3], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['deep', 0, 'DEEP WELL', 'n'], ['heavy', 0, 'HEAVY BUCKETS', 'p'], ['rough', 1, 'ROUGH EDGE', 'p'], ['raw', 1, 'HANDS RUBBED RAW', 'p'], ['frame', 2, 'WOODEN FRAME', 'n'], ['pulley', 3, 'PULLEY WHEEL', 'n'],
    ['rolls', 4, 'ROPE ROLLS', 'ok'], ['heavy', 4, 'STILL HEAVY', 'p'], ['windlass', 5, 'WINDLASS DRUM', 'n'], ['crank', 5, 'LONG CRANK', 'n'], ['easier', 6, 'MUCH EASIER', 'ok'], ['drops', 7, 'IT DROPS', 'p'],
    ['ratchet', 8, 'RATCHET', 'n'], ['way', 8, 'ONE WAY ONLY', 'ok'], ['second', 9, 'SECOND BUCKET', 'n'], ['balances', 10, 'WEIGHT BALANCES', 'ok'], ['roof', 11, 'LITTLE ROOF', 'n'], ['child', 12, 'EASY FOR A CHILD', 'ok'], ['windlass', 13, 'WELL WINDLASS', 'ok']],
  pins: [['CRANK', [PX + 0.4, DY + 0.6, 0]], ['RATCHET', [-PX, DY + 0.45, 0]], ['ROOF', [0, PH + 0.7, 0]]],
}, AS);
