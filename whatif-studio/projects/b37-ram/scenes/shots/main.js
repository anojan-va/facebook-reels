// Hydraulic ram pump — photoreal Three.js build reel. Stream along x at z≈6.5 (upper reach on a rock ledge y=6 for x>22), pump at (3,0.25,3) along x, delivery pipe climbs the hill (sphere, centre (0,-20,-40)) to the farm tank at (0,12.4,-37).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['alps_field'], tex: ['leafy_grass', 'aerial_rocks_02', 'dirty_concrete', 'metal_plate', 'brown_planks_05', 'clay_plaster', 'corrugated_iron_02', 'weathered_brown_planks'], mod: ['shrub_03', 'shrub_04'] });
const cl = x => Math.max(0, Math.min(1, x)), hy = (x, z) => { const d = 1600 - x * x - (z + 40) ** 2; return Math.max(0, d > 0 ? -20 + 0.8 * Math.sqrt(d) : 0); };

reel({
  env: { hdri: 'alps_field', sunI: 2.4 }, ground: { tex: 'leafy_grass', rep: 6, radius: 120 },
  build(W) {
    const r = rngf(37), grass = W.pbr('leafy_grass', { rep: 10 });
    { const g = new THREE.PlaneGeometry(72, 72, 120, 120); g.rotateX(-Math.PI / 2); g.translate(0, 0, -40); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const h = hy(a.getX(i), a.getZ(i)); a.setY(i, h > 0 ? h : -0.06); } g.computeVertexNormals(); W.hill = new THREE.Mesh(g, W.pbr('leafy_grass', { rep: 70 })); W.hill.receiveShadow = true; W.add(W.hill); }
    W.ledge = W.add(W.box(22, 6, 14, W.pbr('aerial_rocks_02', { rep: 5, tint: '#a8a090' }), 33, 3, 6, 0.3));
    W.streamLo = W.pool(48, 2.2, '#4a6a66', 0.9, 6); W.streamLo.position.set(-2, 0.05, 6.5); W.add(W.streamLo); W.streamHi = W.pool(20, 2.2, '#4a6a66', 0.9, 4); W.streamHi.position.set(33, 6.05, 6.5); W.add(W.streamHi);
    W.fall = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 6), W.waterM('#dfeef0', 0.8, 2)); W.fall.rotation.y = Math.PI / 2; W.fall.position.set(21.95, 3.05, 6.5); W.add(W.fall); W.fallF = [6.0, 6.5, 7.0].map(z => W.add(W.flow([[22.05, 6.05, z], [21.95, 3, z], [21.9, 0.1, z]], '#ffffff', 0.06, 5)));
    W.bankStones = [...Array(40)].map(() => { const s = W.sph(0.15 + r() * 0.3, W.pbr('aerial_rocks_02', { rep: 0.2 }), -24 + r() * 46, 0.05, 6.5 + (r() < 0.5 ? -1.2 : 1.2) + (r() - 0.5) * 0.3, 10); s.scale.y = 0.5; W.add(s); return s; });
    for (let i = 0; i < 50; i++) { const x = -40 + r() * 80, z = 9 + r() * 20; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 1.2 + r() * 1.4, r() * 6); }
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = 6 + r() * 18, x = Math.cos(a) * d, z = -40 + Math.sin(a) * d; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 1.4 + r(), r() * 6, hy(x, z) - 0.1); }
    // farm on the hill
    W.farm = [W.hut(-4, -41, 4.2, 3.4, 0.2, { tint: '#e8dcc8', h: 2.6 }), W.hut(3.8, -44, 3.2, 2.6, -0.3, { tint: '#d8c8b0', h: 2.2 })]; W.farm.forEach(h => { h.position.y = hy(h.position.x, h.position.z) - 0.05; });
    W.fields = [[-9, -32], [8, -33], [-6, -26]].map(([x, z], i) => { const f = W.box(5, 0.05, 3.5, W.pbr('brown_planks_05', { rep: 1, tint: i ? '#7a5a3a' : '#6a8a3a' }), x, hy(x, z) + 0.05, z, 0.01); f.rotation.x = 0.25; W.add(f); return f; });
    W.tank = W.add(W.cyl(0.7, 0.7, 1.3, W.mat.galv, 0, 12.0 + 0.65, -37, 32)); W.tankW = W.add(W.cyl(0.66, 0.66, 0.02, W.waterM('#5a8a90', 0.9, 1), 0, 12.1, -37, 32)); W.tank.material = W.tank.material.clone(); W.tank.material.side = THREE.DoubleSide;
    W.tankTop = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.3, 32, 1, true), W.tank.material); W.remove = 0;
    W.buckets = [[1.1, 8.3], [1.45, 8.5]].map(([x, z]) => W.add(W.cyl(0.14, 0.11, 0.28, W.pbr('metal_plate', { rep: 0.3, tint: '#a0a6aa' }), x, 0.14, z, 18)));
    W.pathF = W.add(W.flow([[-1.5, 0.2, 7.6], [-1.2, 0.3, 0], [-0.8, 2.2, -11], [-0.4, 8.2, -20.5], [0, 11.5, -30], [0, 12.4, -36]], '#ffd24a', 0.12, 8));
    // intake + drive pipe
    const galv = W.mat.galv, iron = new THREE.MeshPhysicalMaterial({ color: 0x2f5a46, metalness: 0.5, roughness: 0.45, transparent: true, opacity: 1 });
    W.intake = W.add(W.box(1.4, 0.9, 1.6, W.pbr('dirty_concrete', { rep: 0.5 }), 23.4, 5.7, 5.4, 0.04));
    const dp = [[23.4, 5.6, 5.2], [21.0, 5.2, 4.9], [12, 2.6, 3.8], [5, 0.4, 3.05], [3.85, 0.25, 3]]; W.drive = W.add(W.tube(dp, 0.1, galv, 0.1, 80)); W.driveF = W.add(W.flow(dp, '#8fd8ff', 0.07, 14));
    W.posts = [19, 16, 13, 10, 7].map(x => { const c = W.drive.userData.curve, p = new THREE.Vector3(); let best = 0; for (let k = 0; k <= 100; k++) { c.getPointAt(k / 100, p); if (Math.abs(p.x - x) < Math.abs(best - x) || k === 0) best = p.x; } c.getPointAt(cl((23.4 - x) / 19.6), p); return W.add(W.cyl(0.04, 0.04, p.y, galv, p.x, p.y / 2, p.z, 8)); });
    // pump (cut = transparent iron so the inside shows)
    W.ironM = iron; const hcyl = (rr, h, x, y, z, horiz) => { const m = W.cyl(rr, rr, h, iron, x, y, z, 32); if (horiz) m.rotation.z = Math.PI / 2; W.add(m); return m; };
    W.body = hcyl(0.13, 1.45, 3.1, 0.25, 3, true); W.wasteH = hcyl(0.1, 0.42, 3.35, 0.46, 3, false); W.seat = W.add(W.cyl(0.11, 0.11, 0.025, W.mat.brass, 3.35, 0.62, 3, 24)); W.riser = hcyl(0.055, 0.3, 2.65, 0.47, 3, false);
    W.base = W.add(W.box(1.8, 0.1, 0.7, W.pbr('dirty_concrete', { rep: 0.4 }), 3.1, 0.05, 3, 0.02));
    W.wDisc = W.add(W.group(W.cyl(0.085, 0.085, 0.025, W.mat.dark, 0, 0, 0, 24), W.cyl(0.012, 0.012, 0.4, W.mat.steel, 0, 0.2, 0, 8), W.cyl(0.04, 0.04, 0.05, W.mat.brass, 0, 0.38, 0, 12))); W.wDisc.position.set(3.35, 0.5, 3);
    W.dFlap = W.add(W.cyl(0.05, 0.05, 0.015, W.mat.copper, 2.65, 0.37, 3, 18));
    W.chamber = hcyl(0.17, 0.95, 2.65, 0.88, 3, false); W.chTop = W.add(W.sph(0.17, iron, 2.65, 1.355, 3, 24)); W.chTop.scale.y = 0.6;
    W.chWater = W.add(W.cyl(0.155, 0.155, 1, new THREE.MeshPhysicalMaterial({ color: 0x3a8ab0, transparent: true, opacity: 0.7, roughness: 0.1 }), 2.65, 0.6, 3, 24)); W.chAir = W.add(W.cyl(0.155, 0.155, 1, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1, emissive: new THREE.Color(0.3, 0.3, 0.35) }), 2.65, 1.1, 3, 24));
    const up = [[2.65, 0.62, 2.85], [2.6, 0.62, 2.4], [2.0, 0.2, 0.2], [1.5, hy(1.5, -6) + 0.15, -6], [1.0, hy(1, -10) + 0.15, -10], [0.8, hy(0.8, -15) + 0.15, -15], [0.5, hy(0.5, -20) + 0.15, -20], [0.3, hy(0.3, -25) + 0.15, -25], [0.2, hy(0.2, -30) + 0.15, -30], [0.05, 12.9, -35.5], [0, 13.4, -36.6]];
    W.del = W.add(W.tube(up, 0.045, galv, 0.2, 200)); W.upF = W.add(W.flow(up, '#8fd8ff', 0.04, 40));
    // flows in the pump
    const F = (p, c, rr, rep) => W.add(W.flow(p, c, rr, rep));
    W.bodyF = F([[3.85, 0.25, 3], [3.5, 0.25, 3], [3.35, 0.3, 3], [3.35, 0.66, 3]], '#8fd8ff', 0.05, 4); W.delF = F([[3.3, 0.22, 3], [2.9, 0.22, 3], [2.65, 0.3, 3], [2.65, 0.6, 3]], '#ffd24a', 0.04, 3);
    W.retF = F([[3.35, 0.1, 3.3], [3.4, 0.06, 4.6], [3.5, 0.05, 5.6]], '#8fd8ff', 0.05, 3);
    W.pulse = W.add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 40).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a2a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))); W.pulse.position.set(3.2, 0.25, 3);
    W.bang = W.add(W.sph(0.3, new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 2.3, 0.4, 2.2, 16));
    W.spray = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: 0, transmission: 0.5, transparent: true, opacity: 0.8 }), 70); W.spray.frustumCulled = false; W.add(W.spray); W.sprayD = [...Array(70)].map(() => [r(), r() * 6.283, r()]);
    W.inSpout = F([[0, 13.4, -36.6], [0, 13.35, -36.85], [0, 12.6, -37]], '#8fd8ff', 0.03, 3);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3();
    const pipeOn = t > Wt('pipe', 2) - 1.0, pumpOn = t > LS[3] - 0.3; W.drive.visible = W.intake.visible = pipeOn; W.posts.forEach(p => { p.visible = pipeOn; });
    [W.body, W.wasteH, W.seat, W.riser, W.base, W.wDisc, W.dFlap].forEach(m => { m.visible = pumpOn; }); W.del.visible = t > Wt('second', 6) - 0.6;
    const chOn = t > Wt('chamber', 9) - 0.4; [W.chamber, W.chTop].forEach(m => { m.visible = chOn; }); W.chWater.visible = W.chAir.visible = chOn && !!s.cut;
    W.ironM.opacity = s.cut ? 0.28 : 1; W.ironM.depthWrite = !s.cut; W.ironM.needsUpdate = true; W.buckets.forEach(b => { b.visible = t < LS[2]; }); W.pathF.visible = t > Wt('hours', 1) - 1.5 && t < LS[2]; W.pathF.userData.speed = 0.8;
    // valve cycle
    const s0 = Wt('slams', 4) - 0.15, c0 = Wt('drops', 7) - 0.1; let open, push = 0, ph = -1;
    if (t < s0) open = 1; else if (t < c0) { open = 0; push = t > Wt('pushes', 6) - 0.3 && t < LS[7] ? 1 : 0; } else { ph = ((t - c0) % 1 + 1) % 1; open = ph < 0.55 ? 1 : 0; push = ph > 0.58 && ph < 0.8 ? 1 : 0; }
    const shutK = t < c0 ? sm(pr(t, s0, s0 + 0.08)) : (ph < 0.08 ? 1 - ph / 0.08 : ph < 0.55 ? 0 : sm(cl((ph - 0.55) / 0.04)));
    W.wDisc.position.y = lerp(0.5, 0.6, t < s0 ? 0 : shutK); W.dFlap.position.y = 0.37 + 0.04 * push;
    const hit = t >= s0 && t < c0 ? 1 - cl((t - Wt('pressure', 5)) / 1.2) * 0 : 0, blow = t < c0 ? (t > Wt('jumps', 5) - 0.2 && t < LS[6] ? Math.exp(-((t - Wt('hammer', 5)) ** 2) * 3) : 0) : (ph > 0.55 && ph < 0.75 ? 1 - (ph - 0.55) / 0.2 : 0);
    W.pulse.visible = pumpOn && blow > 0.02; W.pulse.material.opacity = blow; W.pulse.scale.setScalar(1 + 1.2 * (1 - blow));
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const accel = t < s0 ? sm(pr(t, LS[3] - 0.3, s0)) : ph >= 0 ? (open ? ph / 0.55 : 0) : 0; fl(W.driveF, pipeOn && (t < s0 || open || ph < 0), t < LS[3] ? 1.6 : 0.8 + 2.4 * accel); fl(W.bodyF, pumpOn && open && !!s.cut, 1 + 2 * accel);
    fl(W.delF, pumpOn && push && !!s.cut, 2.2); fl(W.retF, pumpOn && open, 1.4); W.fallF.forEach(f => fl(f, true, 2.4));
    const steady = chOn; fl(W.upF, W.del.visible && (steady || push || (ph >= 0 && ph < 0.95)), steady ? 1.2 : push ? 2.4 : 0.6); fl(W.inSpout, t > LS[10] - 0.3 && (steady || push), 1.4);
    // spray from the open waste valve
    W.spray.visible = pumpOn && open && shutK < 0.5; if (W.spray.visible) { W.sprayD.forEach(([a, b, c], i) => { const k = (t * 1.8 + a) % 1, sp = 0.6 + accel * 0.8; v.set(3.35 + Math.cos(b) * k * 0.5 * sp, 0.64 + k * 0.9 * sp - k * k * 1.2 * sp, 3 + Math.sin(b) * k * 0.5 * sp); m4.compose(v, q, new THREE.Vector3(1, 1, 1).multiplyScalar(0.6 + c)); W.spray.setMatrixAt(i, m4); }); W.spray.instanceMatrix.needsUpdate = true; }
    // kick + bang (line 8) before the air chamber
    const kick = !chOn && t > LS[8] - 0.5 && ph > 0.55 && ph < 0.75 ? Math.sin((ph - 0.55) * 60) * (0.75 - ph) * 0.4 : 0; W.del.position.set(kick, kick * 0.5, 0); W.bang.material.opacity = t > LS[8] - 0.3 && !chOn && ph > 0.55 && ph < 0.65 ? 0.7 : 0;
    // air chamber spring: level bobs with each blow
    const lev = 0.42 + (chOn ? 0.06 * Math.exp(-(((ph < 0 ? 0.3 : ph) - 0.62) ** 2) * 60) : 0); W.chWater.scale.y = lev; W.chWater.position.y = 0.45 + lev / 2; W.chAir.scale.y = 0.9 - lev; W.chAir.position.y = 0.45 + lev + (0.9 - lev) / 2;
    const tf = cl(pr(t, LS[10] - 0.3, C.DUR) * 0.8 + 0.1); W.tankW.position.y = 12.05 + tf * 1.15;
  },
  shots(C) {
    const { L } = C, sh = shotList();
    sh(0, L(1), { cam: [16, 6, 22], cam2: [14, 7, 20], look: [0, 8, -30], fov: 50, shadow: 40, focus: [0, 8, -30] });
    sh(L(1), L(2), { cam: [2.6, 1.4, 12.6], cam2: [2.2, 1.5, 12.2], look: [-1.0, 1.8, -6], fov: 50, shadow: 20, focus: [-1.5, 1, 7], robot: { at: [1.9, 0, 8.7], ry: 2.8, anim: 'Idle', seq: [[0.5, 'ThumbsUp']] } });
    sh(L(2), L(3), { cam: [11, 9.5, 19], cam2: [9, 4, 11], look: [21, 5, 5], look2: [4, 0.5, 3], fov: 50, shadow: 20, focus: [19, 4.5, 5] });
    sh(L(3), L(4), { cut: true, cam: [4.3, 1.15, 5.1], cam2: [4.2, 1.1, 4.9], look: [3.25, 0.45, 3], fov: 46, shadow: 3, focus: [3.3, 0.45, 3] });
    sh(L(4), L(5), { cut: true, cam: [3.8, 0.95, 4.5], cam2: [3.75, 0.92, 4.4], look: [3.35, 0.55, 3], fov: 44, shadow: 2, focus: [3.35, 0.55, 3] });
    sh(L(5), L(6), { cut: true, cam: [3.4, 0.85, 4.8], cam2: [3.3, 0.82, 4.7], look: [3.1, 0.3, 3], fov: 46, shadow: 2, focus: [3.1, 0.3, 3] });
    sh(L(6), L(7), { cut: true, cam: [2.6, 0.95, 4.6], cam2: [2.55, 1.05, 4.8], look: [2.8, 0.42, 3], look2: [2.3, 0.8, 1.5], fov: 46, shadow: 3, focus: [2.7, 0.4, 3] });
    sh(L(7), L(8), { cut: true, cam: [3.6, 1.1, 4.8], cam2: [3.5, 1.0, 4.6], look: [3.05, 0.4, 3], fov: 46, shadow: 3, focus: [3.1, 0.4, 3] });
    sh(L(8), L(9), { cam: [5.5, 1.8, 6.5], cam2: [5.2, 1.7, 6.2], look: [2.4, 0.5, 1.5], fov: 48, shadow: 6, focus: [2.6, 0.4, 2] });
    sh(L(9), L(10), { cut: true, cam: [3.3, 1.15, 4.3], cam2: [3.2, 1.1, 4.15], look: [2.65, 0.85, 3], fov: 44, shadow: 3, focus: [2.65, 0.85, 3] });
    sh(L(10), L(11), { cam: [2.8, 14.8, -33.5], cam2: [2.4, 14.4, -34], look: [0, 12.8, -37], fov: 46, shadow: 6, focus: [0, 12.5, -37] });
    sh(L(11), C.DUR + 1, { cam: [12, 9, 16], cam2: [14, 11, 19], look: [2, 4, -12], fov: 52, shadow: 40, focus: [2, 3, -10], robot: { at: [4.5, 0, 3.6], ry: -0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['electricity', 0, 'NO ELECTRICITY', 'p'], ['hours', 1, 'HOURS OF CARRYING', 'p'], ['steep', 2, 'LONG STEEP PIPE', 'n'], ['open', 3, 'OPEN VALVE', 'n'], ['slams', 4, 'FLOW SLAMS IT SHUT', 'n'], ['hammer', 5, 'PRESSURE JUMP', 'p'],
    ['one-way', 6, 'ONE-WAY VALVE', 'ok'], ['hill', 6, 'WATER GOES UP', 'ok'], ['repeats', 7, 'REPEATS EVERY SECOND', 'ok'], ['bang', 8, 'PIPE KICKS + BANGS', 'p'], ['chamber', 9, 'AIR CHAMBER', 'ok'], ['steady', 9, 'STEADY FLOW', 'ok'],
    ['never', 10, 'NEVER STOPS', 'ok'], ['fuel', 10, 'NO FUEL, NO POWER', 'ok'], ['ram', 11, 'HYDRAULIC RAM PUMP', 'ok']],
  pins: [['FARM TANK', [0, 14.2, -37]], ['RAM PUMP', [3.1, 1.6, 3]]],
}, AS);
