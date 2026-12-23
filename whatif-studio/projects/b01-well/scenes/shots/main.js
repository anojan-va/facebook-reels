// Village hand-pump well — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, drop, pop, pr, sm, eo, lerp, cl, rngf, canvasTexture } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow'], tex: ['dry_ground_rocks', 'dry_ground_01', 'clay_plaster', 'corrugated_iron_02', 'rocky_terrain_02'],
  mod: ['plastic_jerrycan', 'wooden_bucket_02', 'rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'planter_box_01', 'nettle_plant', 'dead_tree_trunk_02', 'barrel_03'] });
const HR = 0.45, DEPTH = 10, GARDEN = [4.8, 1.8];

reel({
  env: { hdri: 'dry_meadow' }, ground: { tex: 'dry_ground_rocks', holes: [[0, 0, HR]] },
  build(W, C) {
    const { THREE: _ } = { THREE };
    W.hut(-6.5, -4.5, 4.2, 3.6, 0.45); W.hut(5.5, -6.5, 4.6, 3.6, -0.35, { wallTex: 'clay_plaster', tint: '#dcc8ae' }); W.hut(-8.5, 4.5, 3.6, 3.2, 1.25);
    W.place('dead_tree_trunk_02', -3.5, -8, 1.0, 0.6); W.place('shrub_03', 3.2, -3.2, 1.2, 0.2); W.place('shrub_04', -4.2, 2.2, 1.1, 1.0); W.place('rock_07', 2.8, 4.8, 0.8, 0.4); W.place('rock_09', -2.6, -2.8, 0.6, 1.2); W.place('barrel_03', -5.0, -2.2, 1, 0.3);
    // dig: pit wall, wet bottom, soil heap, falling clods
    const dirtM = W.pbr('dry_ground_01', { rep: 1.2, tint: '#8a6e52', side: THREE.BackSide });
    W.pit = W.cyl(HR, HR, 3.2, dirtM, 0, -1.6, 0, 48, true); W.add(W.pit);
    W.pitBot = new THREE.Mesh(new THREE.CircleGeometry(HR, 48), W.pbr('dry_ground_01', { rep: 1, tint: '#5a4636' })); W.pitBot.rotation.x = -Math.PI / 2; W.add(W.pitBot);
    W.pitWater = W.disc(HR - 0.01, '#3b3a30', 0.95); W.pitWater.position.set(0, -3.1, 0); W.add(W.pitWater);
    W.heap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.7, 48, 6), W.pbr('dry_ground_01', { rep: 1.0, tint: '#a3836a' })); W.heap.castShadow = W.heap.receiveShadow = true; W.heap.position.set(1.7, 0, -1.0); W.add(W.heap);
    { const p = W.heap.geometry.attributes.position; const r = rngf(3); for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > -0.34) { p.setX(i, p.getX(i) * (0.9 + r() * 0.2)); p.setZ(i, p.getZ(i) * (0.9 + r() * 0.2)); } } W.heap.geometry.computeVertexNormals(); }
    const clodM = W.pbr('dry_ground_01', { rep: 1, tint: '#8f7358' });
    W.clods = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), clodM, 40); W.clods.userData.b = Array.from({ length: 40 }, (_, i) => { const r = rngf(70 + i); return [r() * 6.28, r(), 0.6 + r() * 0.8]; }); W.clods.castShadow = true; W.add(W.clods);
    // steel casing
    W.casing = W.group(W.cyl(HR - 0.02, HR - 0.02, 4, W.mat.galv, 0, -1.7, 0, 48, true)); W.casing.children[0].material = W.mat.galv.clone(); W.casing.children[0].material.side = THREE.DoubleSide;
    W.casing.add(new THREE.Mesh(new THREE.TorusGeometry(HR - 0.02, 0.02, 10, 48), W.mat.galv)); W.casing.children[1].rotation.x = Math.PI / 2; W.casing.children[1].position.y = 0.3;
    // bucket on rope
    W.bucket = W.place('wooden_bucket_02', 0, 0, 0.8, 0.3); W.rope = W.line([0, 0.3, 0], [0, 2.0, 0], 0.008, W.mat.wood); W.add(W.rope);
    W.bucketWater = W.disc(0.12, '#6a5236', 0.95); W.add(W.bucketWater);
    // hand pump (India Mark II style) on a cap plate
    const paint = new THREE.MeshPhysicalMaterial({ color: 0x47708a, metalness: 0.35, roughness: 0.42, roughnessMap: W.rough, clearcoat: 0.35, envMapIntensity: 1 });
    const pump = W.pump = W.group();
    pump.add(W.cyl(0.55, 0.55, 0.03, W.mat.steel, 0, 0.33, 0, 48), W.cyl(0.07, 0.09, 0.5, paint, 0, 0.6, 0), W.cyl(0.11, 0.11, 0.06, paint, 0, 0.86, 0), W.cyl(0.1, 0.1, 0.55, paint, 0, 1.15, 0), W.box(0.26, 0.14, 0.26, paint, 0, 1.48, 0, 0.02));
    const sp = W.tube([[0, 0.98, 0.08], [0, 0.98, 0.3], [0, 0.93, 0.42], [0, 0.82, 0.46]], 0.03, paint); pump.add(sp);
    W.handle = new THREE.Group(); W.handle.position.set(-0.13, 1.5, 0); W.handle.add(W.box(1.25, 0.045, 0.045, paint, -0.62, 0, 0, 0.012), W.cyl(0.03, 0.03, 0.3, W.mat.rubber, -1.22, 0, 0)); W.handle.children[1].rotation.x = Math.PI / 2; pump.add(W.handle);
    for (const a of [0, 2.1, 4.2]) { const b = W.box(0.03, 0.03, 0.03, W.mat.steel, Math.cos(a) * 0.48, 0.36, Math.sin(a) * 0.48, 0.005); pump.add(b); }
    W.spoutJet = W.stream(0.022, 0.55); W.spoutJet.position.set(0, 0.82, 0.46); W.add(W.spoutJet);
    W.place('wooden_bucket_02', 0, 0.0, 0.85, 0.3).position.set(0.02, 0.12, 0.55); W.catchB = W.scene.children[W.scene.children.length - 1];
    // mud, apron, drain, garden
    W.mud = W.disc(1, '#3a2f24', 0.94); W.mud.position.set(0.2, 0.012, 0.5); W.mud.material.roughness = 0.06; W.add(W.mud);
    const apronG = new THREE.CylinderGeometry(1.05, 1.15, 0.14, 64); W.apron = new THREE.Mesh(apronG, W.mat.concrete); W.apron.castShadow = W.apron.receiveShadow = true; W.apron.position.y = 0.07; W.add(W.apron);
    { const p = apronG.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, 0.07 - r * 0.05); } apronG.computeVertexNormals(); }
    W.rim = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.05, 10, 64), W.mat.concrete); W.rim.rotation.x = Math.PI / 2; W.rim.position.y = 0.1; W.rim.castShadow = true; W.add(W.rim);
    const dir = new THREE.Vector3(GARDEN[0] - 0.9, 0, GARDEN[1] - 0.35); const len = dir.length(), ang = Math.atan2(dir.x, dir.z);
    W.drain = W.group(); W.drain.position.set(0.85, 0, 0.35); W.drain.rotation.y = ang;
    W.drain.add(W.box(0.36, 0.06, len, W.mat.concrete, 0, 0.03, len / 2, 0.01), W.box(0.06, 0.16, len, W.mat.concrete, -0.18, 0.08, len / 2, 0.01), W.box(0.06, 0.16, len, W.mat.concrete, 0.18, 0.08, len / 2, 0.01));
    W.drainWater = W.pool(0.26, len, '#4a5a5c', 0.85, 1); W.drainWater.position.set(0, 0.075, len / 2); W.drainWater.userData.flowDir = [0, -0.6]; W.drain.add(W.drainWater);
    W.patch('dry_ground_01', 1.7, GARDEN[0] + 0.4, GARDEN[1] + 0.4, { tint: '#7d6550', rep: 2.5 });
    W.place('planter_box_01', GARDEN[0] + 0.3, GARDEN[1] + 0.2, 1.3, 0.5); W.place('nettle_plant', GARDEN[0] + 0.9, GARDEN[1] + 0.9, 1.3, 0.2); W.place('nettle_plant', GARDEN[0] - 0.4, GARDEN[1] + 1.0, 1.1, 1.4); W.place('shrub_03', GARDEN[0] + 1.6, GARDEN[1] - 0.2, 0.7, 0.3);
    W.cans = [W.place('plastic_jerrycan', -0.9, 1.3, 1, 0.2), W.place('plastic_jerrycan', -1.3, 1.0, 1, 1.1), W.place('plastic_jerrycan', -0.6, 1.8, 1, -0.4), W.place('plastic_jerrycan', 1.4, 1.6, 1, 0.8)];
    // ---- cut-away: soil section, aquifer, rising main, rod, piston, foot valve, water column ----
    const secT = (() => { const c = document.createElement('canvas'); c.width = 700; c.height = 1024; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 1024);
      [[0, '#8e7356'], [0.12, '#7a5f45'], [0.35, '#6b5340'], [0.55, '#5e4a3a'], [0.78, '#4a4236'], [0.82, '#34434a'], [1, '#2a3a42']].forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, 700, 1024);
      const r = rngf(9); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,22,16' : '170,150,120'},${0.15 + r() * 0.25})`; g.beginPath(); g.arc(r() * 700, r() * 1024, 0.6 + r() * 2.2, 0, 7); g.fill(); } return canvasTexture(c, { srgb: true }); })();
    const sec = new THREE.Mesh(new THREE.PlaneGeometry(7, DEPTH + 0.5), new THREE.MeshStandardMaterial({ map: secT, roughness: 1 })); sec.position.set(0, -DEPTH / 2 - 0.25, -0.5); sec.receiveShadow = true;
    const secTop = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.2), W.pbr('dry_ground_rocks', { rep: 2.4, tint: '#d8c8b0' })); secTop.rotation.x = -Math.PI / 2; secTop.position.set(0, 0.0, 0.1);
    const wet = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.8), new THREE.MeshPhysicalMaterial({ color: 0x5f8fa8, roughness: 0.15, transparent: true, opacity: 0.35, depthWrite: false })); wet.position.set(0, -DEPTH + 0.6, -0.45);
    const main = W.cyl(0.07, 0.07, DEPTH, W.mat.glass, 0, -DEPTH / 2 + 0.3, 0.05, 32, true); main.renderOrder = 6;
    W.col = W.cyl(0.062, 0.062, 1, new THREE.MeshPhysicalMaterial({ color: 0x6fa8c8, roughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0, 0.05); W.col.geometry.translate(0, 0.5, 0); W.col.renderOrder = 5;
    W.rod = W.cyl(0.012, 0.012, DEPTH - 0.6, W.mat.steel, 0, 0, 0.05); W.rod.geometry.translate(0, -(DEPTH - 0.6) / 2, 0);
    W.piston = W.group(W.cyl(0.062, 0.062, 0.22, W.mat.brass, 0, 0, 0.05), W.cyl(0.064, 0.064, 0.04, W.mat.rubber, 0, -0.08, 0.05));
    W.flap = new THREE.Group(); W.flap.position.set(-0.06, -DEPTH + 0.35, 0.05); W.flap.add(W.box(0.12, 0.015, 0.12, W.mat.rubber, 0.06, 0, 0, 0.004));
    const seat = W.cyl(0.075, 0.075, 0.05, W.mat.brass, 0, -DEPTH + 0.33, 0.05);
    W.seep = [0, 1, 2].map(i => { const f = W.flow([[0.4 + i * 0.25, 0.02, 0.15], [0.32 + i * 0.1, -2, 0.15], [0.15, -5, 0.12], [0.1, -DEPTH + 1, 0.1]], '#b07a3a', 0.025, 6); W.add(f); return f; });
    W.lift = [W.flow([[0, -DEPTH + 0.4, 0.05], [0, -5, 0.05], [0, 0.9, 0.05]], '#8fd0ff', 0.03, 10)];
    W.add(sec, secTop, wet, main, W.col, W.rod, W.piston, W.flap, seat, ...W.lift); W.xray = [sec, secTop, wet, main, W.col, W.rod, W.piston, W.flap, seat, ...W.lift];
  },
  update(W, C, t) {
    const { Wt, L, LS } = C, xr = !!W.shot.xray;
    const dig = pr(t, LS[2], Wt('ten', 2) + 1.5), casK = pr(t, Wt('lowers', 4) - 0.2, Wt('casing', 4) + 1.0), pumpK = pr(t, Wt('fits', 7) - 0.2, Wt('pump', 7) + 0.6);
    W.pit.visible = !xr; W.pit.scale.y = Math.max(0.01, dig); W.pit.position.y = -1.6 * Math.max(0.01, dig); W.pitBot.visible = !xr; W.pitBot.position.y = -3.2 * Math.max(0.01, dig) + 0.005;
    W.pitWater.visible = t > Wt('wet', 2) - 0.8 && t < LS[7] && !xr; W.heap.visible = t > LS[2]; W.heap.scale.set(0.3 + 0.7 * dig, 0.15 + 0.85 * dig, 0.3 + 0.7 * dig);
    const crum = t > LS[3] && t < Wt('lowers', 4); W.clods.visible = crum;
    if (crum) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1); W.clods.userData.b.forEach(([a, ph, v], i) => { const f = (ph + (t - LS[3]) * v) % 1; m4.compose(new THREE.Vector3(Math.cos(a) * (HR - 0.06), 0.05 - f * 3, Math.sin(a) * (HR - 0.06)), q, s); W.clods.setMatrixAt(i, m4); }); W.clods.instanceMatrix.needsUpdate = true; }
    W.casing.visible = casK > 0 && !xr; W.casing.position.y = (1 - eo(casK)) * 4.2;
    const bk = t > LS[6] - 0.1 && t < LS[7]; W.bucket.visible = W.rope.visible = W.bucketWater.visible = bk && !xr;
    if (bk) { const y = lerp(-1.4, 0.55, sm(pr(t, LS[6] + 0.3, LS[7] - 0.6))); W.bucket.position.set(0, y, 0); W.rope.position.set(0, y + 1.25, 0); W.rope.scale.y = 1.4; W.bucketWater.position.set(0, y + 0.24, 0); }
    W.pump.visible = pumpK > 0; W.pump.position.y = (1 - eo(pumpK)) * 2.5;
    const pumping = t > LS[7] + 1.5; const ph = pumping ? (t - LS[7]) * 2.2 : 0, stroke = Math.sin(ph * Math.PI * 2);
    W.handle.rotation.z = pumping ? 0.22 * stroke : 0.12;
    const up = Math.max(0, -Math.sin(ph * Math.PI * 2)); // handle down -> piston up
    W.piston.position.y = -DEPTH + 1.3 + 0.3 * (1 - stroke) * 0.5; W.rod.position.y = 1.3 - 0.15 * (stroke + 1) + 0.3; W.rod.position.y = W.piston.position.y + DEPTH - 0.6;
    W.flap.rotation.z = pumping ? -0.7 * Math.max(0, Math.cos(ph * Math.PI * 2)) : 0;
    const fill = sm(pr(t, Wt('push', 7), LS[8] + 1.0)); W.col.position.y = -DEPTH + 0.35; W.col.scale.y = Math.max(0.01, (DEPTH + 0.6) * fill);
    W.lift.forEach(f => { f.material.opacity = 0.85 * fill; f.userData.speed = 1.2; });
    const gush = t > Wt('gushes', 9) - 0.3; W.spoutJet.visible = gush && !xr && (t < LS[11] || t > LS[12] - 0.3); W.spoutJet.material.opacity = 0.55 + 0.25 * up;
    W.catchB.visible = gush && t > LS[13] - 0.1;
    const mudK = sm(pr(t, Wt('spilled', 9), Wt('mud', 9) + 0.8)) * (1 - pr(t, LS[11] + 0.6, LS[11] + 1.6)); W.mud.visible = mudK > 0.01 && !xr; W.mud.scale.setScalar(0.3 + 1.3 * mudK);
    W.seep.forEach(f => { f.visible = xr && t > LS[10] - 0.2 && t < LS[11]; f.userData.speed = -0.9; });
    const apK = pr(t, Wt('pours', 11) - 0.2, Wt('apron', 11) + 0.4); W.apron.visible = W.rim.visible = apK > 0 && !xr; W.apron.scale.set(1, Math.max(0.01, eo(apK)), 1); W.rim.scale.setScalar(Math.max(0.01, eo(apK)));
    const drK = pr(t, Wt('drain', 12) - 0.3, Wt('channel', 12) + 0.4); W.drain.visible = drK > 0 && !xr; W.drain.scale.z = Math.max(0.01, eo(drK)); W.drainWater.visible = t > Wt('carries', 12);
    W.cans.forEach((c, i) => { c.visible = t < LS[5] || t > LS[13] - 0.1 || i === 3; });
    if (W.shot.pumpRobot) W.robot.lookAt(0, W.robot.position.y, 0);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(); const rbPump = { at: [-1.75, 0, 0.12], ry: Math.PI / 2, anim: 'Idle' };
    sh(0, L(1), { cam: [-7.5, 2.4, 10.5], cam2: [-5.8, 2.0, 8.2], look: [0, 0.8, 0], fov: 40, shadow: 10, robot: { at: [0.4, 0, 1.6], ry: -0.6, anim: 'Idle' } });
    sh(L(1), L(2), { xray: true, cam: [0, 0.8, 8], cam2: [0, -6.5, 8], look: [0, 0.2, 0], look2: [0, -8, 0], fov: 50, shadow: 8, focus: [0, -4, 0] });
    sh(L(2), Wt('ten', 2), { cam: [2.8, 1.9, 3.4], look: [0, 0.1, 0], fov: 40, shadow: 5, robot: { at: [0.75, 0, 0.75], ry: -2.4, anim: 'Punch', seq: [[0, 'Punch'], [0.9, 'Punch'], [1.8, 'Punch'], [2.7, 'Punch']] } });
    sh(Wt('ten', 2), L(4), { cam: [0.25, 2.3, 0.55], cam2: [0.2, 1.8, 0.45], look: [0, -2.6, 0], fov: 46, shadow: 3, focus: [0, -1, 0] });
    sh(L(4), L(5), { cam: [3.0, 1.7, 3.6], cam2: [2.6, 1.5, 3.2], look: [0, 0.6, 0], fov: 40, shadow: 5, robot: { at: [-0.9, 0, 0.9], ry: 2.2, anim: 'Idle', seq: [[1.2, 'Yes']] } });
    sh(L(5), L(6), { cam: [0.2, 1.7, 0.5], look: [0, -3, 0], fov: 44, shadow: 3, focus: [0, -1, 0] });
    sh(L(6), L(7), { cam: [2.3, 1.3, 2.4], look: [0, 0.45, 0], fov: 40, shadow: 4, robot: { at: [-0.75, 0, -0.35], ry: 1.1, anim: 'Idle' } });
    sh(L(7), Wt('push', 7), { cam: [2.6, 1.5, 3.0], look: [0, 0.8, 0], fov: 40, shadow: 4 });
    sh(Wt('push', 7), L(8), { xray: true, cam: [0, -4.2, 11.5], look: [0, -4.6, 0], fov: 52, shadow: 8, focus: [0, -4, 0], robot: rbPump });
    sh(L(8), L(9), { xray: true, cam: [0.7, -8.6, 1.9], cam2: [0.5, -8.9, 1.5], look: [0, -9.4, 0], fov: 40, shadow: 3, focus: [0, -9.4, 0] });
    sh(L(9), Wt('spilled', 9), { cam: [1.1, 0.95, 1.6], look: [0.1, 0.65, 0.3], fov: 42, shadow: 2.5, focus: [0, 0.6, 0.3], robot: rbPump });
    sh(Wt('spilled', 9), L(10), { cam: [2.6, 1.5, 3.2], look: [0.2, 0.2, 0.4], fov: 40, shadow: 4, robot: rbPump });
    sh(L(10), L(11), { xray: true, cam: [0, -3.4, 10.5], look: [0, -4.0, 0], fov: 52, shadow: 8, focus: [0, -3, 0] });
    sh(L(11), L(12), { cam: [2.5, 2.4, 3.0], cam2: [2.2, 2.1, 2.7], look: [0, 0.1, 0.2], fov: 40, shadow: 4, robot: { at: [-1.6, 0, 1.0], ry: 2.0, anim: 'Idle', seq: [[1.0, 'ThumbsUp']] } });
    sh(L(12), L(13), { cam: [6.6, 1.6, 4.6], cam2: [6.2, 1.4, 4.0], look: [2.8, 0.1, 1.0], fov: 40, shadow: 5, focus: [2.8, 0, 1.0] });
    sh(L(13), L(14), { cam: [3.8, 1.5, 4.8], look: [-0.3, 0.7, 0.2], fov: 38, shadow: 4, robot: rbPump });
    sh(L(14), C.DUR + 1, { cam: [5.2, 2.2, 6.0], cam2: [3.2, 5.0, 8.4], look: [1.0, 0.5, 0.6], fov: 40, shadow: 7, robot: rbPump });
    return sh.list;
  },
  labels: [['village', 0, 'NO TAP', 'p'], ['river', 0, 'RIVER: HALF A DAY AWAY', 'p'], ['water', 1, 'GROUNDWATER', 'ok'],
    ['digging', 2, 'DIGGING', 'n'], ['wet', 2, 'WATER LAYER', 'ok'], ['crumbling', 3, 'WALLS COLLAPSE', 'p'], ['casing', 4, 'STEEL CASING', 'n'],
    ['lift', 5, 'HOW TO LIFT IT?', 'p'], ['bucket', 6, 'SLOW', 'p'], ['dirty', 6, 'DIRTY HANDS', 'p'], ['pump', 7, 'HAND PUMP', 'n'], ['piston', 7, 'PISTON', 'n'],
    ['one-way', 8, 'ONE-WAY VALVE', 'n'], ['gushes', 9, 'WATER!', 'ok'], ['mud', 9, 'MUD', 'p'], ['seep', 10, 'CONTAMINATION', 'p'],
    ['apron', 11, 'CONCRETE APRON', 'n'], ['sloping', 11, 'SLOPES AWAY', 'ok'], ['drain', 12, 'DRAIN CHANNEL', 'n'], ['garden', 12, 'WATERS THE GARDEN', 'ok'],
    ['clean', 13, 'CLEAN WATER', 'ok'], ['hand-pump', 14, 'HAND-PUMP WELL', 'ok']],
  pins: [['HAND PUMP', [0, 1.6, 0]], ['CONCRETE APRON', [0.6, 0.15, 0.9]], ['DRAIN CHANNEL', [2.8, 0.15, 1.2]], ['GARDEN', [GARDEN[0] + 0.3, 0.6, GARDEN[1] + 0.2]]],
}, AS);
