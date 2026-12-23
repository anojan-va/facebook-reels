// Biogas digester (floating-drum type) — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow'], tex: ['dry_ground_rocks', 'dry_ground_01', 'clay_plaster', 'corrugated_iron_02'],
  mod: ['rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'wooden_bucket_02', 'nettle_plant', 'planter_box_01', 'dead_tree_trunk_02', 'barrel_03'] });
const TR = 1.25, TD = 2.2, RIM = 0.35, DR = 1.08, INL = [-2.4, 0, 0.5], OUT = [2.3, 0, 0.2], STOVE = [-2.6, 0, -3.0], TRAP = [0.95, 0.06, -1.3], DUNG = [-4.6, 0, 2.2];

reel({
  env: { hdri: 'dry_meadow' }, ground: { tex: 'dry_ground_rocks', holes: [[0, 0, TR + 0.12]] },
  build(W) {
    W.kitchen = W.hut(-3.0, -5.3, 4.2, 3.4, 0.15, { tint: '#e6d4bc' }); W.shed = W.hut(-6.2, 4.2, 4.0, 3.2, 1.0, { tint: '#d8c2a0' });
    W.place('shrub_03', 4.6, -2.6, 1.3, 0.4); W.place('shrub_04', -6.8, -0.6, 1.2, 1.1); W.place('dead_tree_trunk_02', 5.5, -6, 1, 0.3); W.place('rock_07', 3.6, 4.4, 0.8, 0.2); W.place('barrel_03', -1.2, -3.6, 1, 0.4);
    // dung heap
    const dungM = W.pbr('dry_ground_01', { rep: 0.8, tint: '#5a4028', normal: 2.0 });
    const dg = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2); metreUV(dg); { const p = dg.attributes.position, r = rngf(3); for (let i = 0; i < p.count; i++) { const k = 1 + (r() - 0.5) * 0.12; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } dg.computeVertexNormals(); }
    W.dung = new THREE.Mesh(dg, dungM); W.dung.scale.set(1.3, 0.75, 1.1); W.dung.position.set(...DUNG); W.dung.castShadow = W.dung.receiveShadow = true; W.add(W.dung);
    W.flies = new THREE.InstancedMesh(new THREE.SphereGeometry(0.008, 6, 4), new THREE.MeshStandardMaterial({ color: 0x111111 }), 24); W.flies.frustumCulled = false; W.add(W.flies);
    W.energy = [...Array(5)].map((_, i) => W.add(W.flow([[DUNG[0] + (i - 2) * 0.35, 0.3, DUNG[1]], [DUNG[0] + (i - 2) * 0.3, 1.0, DUNG[1] + 0.1], [DUNG[0] + (i - 2) * 0.4, 1.8, DUNG[1]]], '#ffcf5a', 0.007, 3)));
    // firewood + smoky cooking fire by the kitchen
    W.wood = W.group(); for (let i = 0; i < 14; i++) { const l = W.cyl(0.04, 0.045, 1.0, W.pbr('dry_ground_01', { rep: 0.5, tint: '#6a5038' }), 0, 0.05 + Math.floor(i / 5) * 0.08, (i % 5) * 0.09 - 0.18, 10); l.rotation.z = Math.PI / 2; W.wood.add(l); } W.wood.position.set(STOVE[0] + 1.3, 0, STOVE[2] + 0.4);
    for (let i = 0; i < 3; i++) W.place('rock_09', STOVE[0] - 0.5 + Math.cos(i * 2.1) * 0.22, STOVE[2] + 0.8 + Math.sin(i * 2.1) * 0.22, 0.22, i);
    W.fire0 = W.fire(STOVE[0] - 0.5, 0.04, STOVE[2] + 0.8, 0.3, 12, 2); W.smoke0 = W.smoke(STOVE[0] - 0.5, 0.5, STOVE[2] + 0.8, 0.3, 10, 0x6e6a66, 3);
    // digester tank: concrete shell in two halves (front half hidden in cut views), rim above ground
    const conc = W.mat.concrete.clone(); conc.side = THREE.DoubleSide;
    const half = (t0) => { const g = new THREE.CylinderGeometry(TR, TR, TD + RIM, 64, 1, true, t0, Math.PI); metreUV(g); const m = new THREE.Mesh(g, conc); m.position.y = (RIM - TD) / 2; m.castShadow = m.receiveShadow = true; return m; };
    W.tankBack = half(Math.PI / 2); W.tankFront = half(-Math.PI / 2); W.add(W.tankBack, W.tankFront);
    W.rim = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.06, 0.08, 10, 64), W.mat.concrete); W.rim.rotation.x = Math.PI / 2; W.rim.position.y = RIM; W.rim.castShadow = true; W.add(W.rim);
    W.tankBot = W.cyl(TR, TR, 0.1, W.mat.concrete, 0, -TD, 0, 48); W.add(W.tankBot);
    // slurry inside + bacteria + bubbles
    W.slurM = new THREE.MeshPhysicalMaterial({ color: 0x4a3620, roughness: 0.35, clearcoat: 0.3, normalMap: W.rip, normalScale: new THREE.Vector2(0.3, 0.3) });
    W.slurry = W.cyl(TR - 0.02, TR - 0.02, 1, W.slurM, 0, 0, 0, 48); W.slurry.geometry.translate(0, 0.5, 0); W.add(W.slurry);
    const dots = (n, c, r) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ color: c }), n); m.frustumCulled = false; m.userData.noAO = true; W.add(m); return m; };
    W.bact = dots(120, new THREE.Color(0.5, 2.2, 0.4), 0.018); W.bub = dots(80, new THREE.Color(1.6, 1.8, 2.0), 0.03);
    // inlet pit + pipe, outlet channel
    W.inlet = W.group(W.box(0.9, 0.5, 0.9, W.mat.concrete, INL[0], 0.25, INL[2], 0.02)); W.inletSlur = W.box(0.74, 0.02, 0.74, W.slurM, INL[0], 0.42, INL[2], 0.005); W.add(W.inletSlur);
    W.inPipe = W.tube([[INL[0] + 0.3, 0.1, INL[2]], [INL[0] + 0.9, -0.4, INL[2] * 0.6], [-TR + 0.05, -1.2, 0.2]], 0.1, W.mat.pvc, 0.05); W.add(W.inPipe);
    W.pail = W.place('wooden_bucket_02', INL[0] - 0.1, INL[2] + 0.7, 0.8, 0.3); W.pourJ = W.stream(0.03, 0.4, 0x6a4e30, 0.8); W.add(W.pourJ);
    W.outCh = W.group(); { const dx = OUT[0] + 2.2 - (TR + 0.1), len = Math.hypot(dx, 1.4), ang = Math.atan2(dx, 1.4); W.outCh.position.set(TR + 0.1, 0, OUT[2]); W.outCh.rotation.y = ang;
      W.outCh.add(W.box(0.4, 0.06, len, W.mat.concrete, 0, 0.03, len / 2, 0.01), W.box(0.06, 0.16, len, W.mat.concrete, -0.2, 0.08, len / 2, 0.01), W.box(0.06, 0.16, len, W.mat.concrete, 0.2, 0.08, len / 2, 0.01));
      W.outSlur = W.pool(0.3, len, '#4a3620', 0.95, 1); W.outSlur.position.set(0, 0.075, len / 2); W.outSlur.userData.flowDir = [0, -0.4]; W.outCh.add(W.outSlur); W.outLen = len; }
    W.field = W.patch('dry_ground_01', 1.8, OUT[0] + 2.6, OUT[2] + 1.9, { tint: '#5a4636', rep: 2 });
    W.crops = []; for (let i = 0; i < 9; i++) { const p = W.place('nettle_plant', OUT[0] + 1.8 + (i % 3) * 0.6, OUT[2] + 1.2 + Math.floor(i / 3) * 0.6, 1.3, i); W.crops.push(p); }
    // floating gas drum + guide frame
    const drumM = new THREE.MeshPhysicalMaterial({ color: 0x2b3a46, metalness: 0.5, roughness: 0.45, roughnessMap: W.rough, clearcoat: 0.3 });
    W.drum = W.group(W.cyl(DR, DR, 1.0, drumM, 0, 0.5, 0, 64, true), W.cyl(DR, DR, 0.03, drumM, 0, 1.0, 0, 64)); W.drum.children[0].material = drumM.clone(); W.drum.children[0].material.side = THREE.DoubleSide;
    W.drum.add(W.cyl(0.06, 0.06, 0.25, W.mat.galv, 0.35, 1.12, 0, 16)); for (let k = 0; k < 4; k++) W.drum.add(W.cyl(DR + 0.008, DR + 0.008, 0.03, W.mat.galv, 0, 0.15 + k * 0.25, 0, 64));
    W.guide = W.cyl(0.05, 0.05, 3.2, W.mat.galv, 0, -0.4, 0, 16); W.add(W.guide);
    W.gasIn = W.box(DR * 1.8, 0.01, DR * 1.8, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.4, 0.6), transparent: true, opacity: 0.0, depthWrite: false }), 0, 0, 0, 0.005);
    // gas pipe: drum valve -> down -> lowest point (trap) -> kitchen burner
    const gp = [[0.35, 1.25, 0], [0.7, 1.45, -0.2], [0.95, 0.9, -0.8], [TRAP[0], TRAP[1] + 0.05, TRAP[2]], [-0.4, 0.15, -2.2], [STOVE[0] + 0.25, 0.15, STOVE[2] + 0.1], [STOVE[0] + 0.1, 0.62, STOVE[2]]];
    W.gasPM = new THREE.MeshPhysicalMaterial({ color: 0xd4b44a, roughness: 0.4, clearcoat: 0.4 }); W.gasP = W.tube(gp, 0.025, W.gasPM, 0.5, 200); W.add(W.gasP);
    W.gasF = W.add(W.flow(gp, '#9cffb0', 0.022, 9)); W.gasF.material.opacity = 0.5;
    W.blob = W.cyl(0.024, 0.024, 0.14, new THREE.MeshPhysicalMaterial({ color: 0x8fc8ff, roughness: 0.05, transparent: true, opacity: 0.85 }), TRAP[0], TRAP[1] + 0.05, TRAP[2], 16); W.blob.rotation.x = Math.PI / 2; W.add(W.blob);
    W.trap = W.group(W.cyl(0.05, 0.05, 0.3, W.mat.pvc, TRAP[0], TRAP[1] - 0.08, TRAP[2], 20), W.cyl(0.03, 0.03, 0.06, W.mat.brass, TRAP[0], TRAP[1] - 0.26, TRAP[2], 16)); W.trapPit = W.box(0.4, 0.04, 0.4, W.mat.concrete, TRAP[0], 0.02, TRAP[2], 0.01); W.trap.add(W.trapPit);
    W.drips = [0, 1, 2].map(i => { const d = W.sph(0.012, W.blob.material, TRAP[0], 0, TRAP[2]); W.add(d); return d; });
    // kitchen: table + burner + valve + hose, blue flame, pot
    W.table = W.box(0.8, 0.6, 0.6, W.mat.woodDark, STOVE[0], 0.3, STOVE[2], 0.01); W.add(W.table);
    W.burner = W.group(W.cyl(0.11, 0.12, 0.05, W.mat.dark, STOVE[0], 0.625, STOVE[2], 24), W.cyl(0.07, 0.07, 0.02, W.mat.brass, STOVE[0], 0.66, STOVE[2], 24));
    for (const a of [0, 2.1, 4.2]) W.burner.add(W.box(0.12, 0.02, 0.02, W.mat.dark, STOVE[0] + Math.cos(a) * 0.1, 0.69, STOVE[2] + Math.sin(a) * 0.1, 0.004));
    W.valve = W.box(0.08, 0.03, 0.02, W.mat.red, STOVE[0] + 0.12, 0.66, STOVE[2] + 0.02, 0.004); W.add(W.valve);
    W.pot = W.cyl(0.13, 0.11, 0.15, W.mat.steel, STOVE[0], 0.9, STOVE[2], 32); W.add(W.pot);
    W.blue = W.fire(STOVE[0], 0.68, STOVE[2], 0.14, 16, 8); W.blue.children.forEach(m => { if (m.material) m.material.color = new THREE.Color(0.5, 1.1, 4.2); }); W.blue.children.forEach(o => { if (o.isPointLight) o.color.set(0x6aa0ff); });
    // escaping gas from the open tank (greenish haze) + smell lines
    W.leak = W.smoke(0, 0.3, 0, 0.6, 12, 0x9aa88a, 31);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, cut = !!s.cut, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    W.flies.visible = t < LS[3]; if (W.flies.visible) { const r = rngf(5); for (let i = 0; i < 24; i++) { const a = r() * 6.28, sp = 2 + r() * 3, rr = 0.4 + r() * 0.6, tt = t * sp + a; m4.compose(v.set(DUNG[0] + Math.cos(tt) * rr, 0.5 + Math.sin(tt * 1.7) * 0.15 + r() * 0.3, DUNG[1] + Math.sin(tt) * rr * 0.8), q, sc); W.flies.setMatrixAt(i, m4); } W.flies.instanceMatrix.needsUpdate = true; }
    W.energy.forEach(f => { f.visible = false; f.userData.speed = 0.9; });
    const fire0 = t > LS[1] - 0.2 && t < LS[2]; W.fire0.userData.update(t, fire0 ? 1 : 0); W.smoke0.userData.update(t, fire0 ? 1 : 0, 2.5);
    W.dung.scale.y = 0.6 * (t < LS[3] ? 1 : 1 - 0.5 * sm(pr(t, LS[3], LS[4])));
    // tank build
    const tK = pr(t, LS[3] - 0.4, LS[3] + 0.6); [W.tankBack, W.tankFront, W.rim, W.tankBot].forEach(o => { o.visible = tK > 0; }); W.tankFront.visible = tK > 0 && !cut; W.slurM.transparent = cut; W.slurM.opacity = cut ? 0.45 : 1; W.slurM.depthWrite = !cut;
    W.rim.scale.setScalar(Math.max(0.01, eo(tK)));
    const fill = sm(pr(t, Wt('pours', 3), LS[4] + 0.5)); W.slurry.visible = fill > 0.01; W.slurry.position.y = -TD + 0.05; W.slurry.scale.y = Math.max(0.01, (TD - 0.15) * fill);
    W.inlet.visible = W.inPipe.visible = t > Wt('mixes', 3) - 0.3; W.inletSlur.visible = t > Wt('mixes', 3) && t < LS[5];
    const pour = t > Wt('mixes', 3) && t < LS[4]; W.pail.visible = W.pourJ.visible = pour; W.pail.position.set(INL[0] - 0.05, 0.75, INL[2] + 0.3); W.pail.rotation.set(-0.9, 0, 0); W.pourJ.position.set(INL[0] - 0.05, 0.72, INL[2] + 0.12);
    // bacteria + bubbles in cut views
    const bact = cut && t > LS[4] - 0.2; W.bact.visible = bact; W.bub.visible = cut && t > LS[5] - 0.2;
    const top = -TD + 0.05 + (TD - 0.15) * fill;
    if (bact) { const r = rngf(11); for (let i = 0; i < 120; i++) { const a = r() * Math.PI - Math.PI / 2 + Math.PI / 2, rr = r() * (TR - 0.15); m4.compose(v.set(Math.cos(a + Math.PI / 2) * rr * 0 + (r() - 0.5) * 2 * (TR - 0.15), -TD + 0.15 + r() * (top + TD - 0.25) + Math.sin(t * 3 + i) * 0.01, -r() * 0.9), q, sc); W.bact.setMatrixAt(i, m4); } W.bact.instanceMatrix.needsUpdate = true; }
    if (W.bub.visible) { const r = rngf(12), dt = W.drum.visible ? W.drum.position.y + 0.9 : 0.6; for (let i = 0; i < 80; i++) { const f = (t * (0.25 + r() * 0.2) + r()) % 1; const y = -TD + 0.2 + f * (top + TD - 0.15); sc.setScalar(0.6 + f * 0.6); m4.compose(v.set((r() - 0.5) * 2 * (TR - 0.2), y, -r() * 0.8), q, sc); W.bub.setMatrixAt(i, m4); } W.bub.instanceMatrix.needsUpdate = true; sc.setScalar(1); }
    // open top leak (line 6)
    const leak = t > LS[6] - 0.2 && t < Wt('floating', 7); W.leak.userData.update(t, leak ? 0.8 : 0, 2.4);
    // floating drum: lowered in, then rises with gas
    const dK = pr(t, Wt('floating', 7) - 0.3, Wt('drum', 7) + 0.8), rise = sm(pr(t, Wt('rises', 7), LS[8] + 0.4)) - 0.35 * sm(pr(t, Wt('pushes', 8), LS[9])) + 0.35 * sm(pr(t, LS[11], LS[12]));
    W.drum.visible = W.guide.visible = dK > 0; W.drum.position.y = -0.85 + rise * 0.75 + (1 - eo(dK)) * 2.5;
    W.gasP.visible = t > Wt('pipe', 8) - 0.6; const flowOn = (t > Wt('pushes', 8) && t < Wt('blocks', 9)) || t > LS[11]; W.gasF.visible = flowOn && W.gasP.visible; W.gasF.userData.speed = 1.2;
    const blocked = t > Wt('collects', 9) - 0.3 && t < Wt('drain', 10); W.blob.visible = blocked; W.gasPM.transparent = !!s.glass; W.gasPM.opacity = s.glass ? 0.35 : 1; W.gasPM.depthWrite = !s.glass; W.blob.scale.y = blocked ? 0.4 + 0.6 * sm(pr(t, Wt('collects', 9), Wt('blocks', 9))) : 0.01;
    W.trap.visible = t > Wt('trap', 10) - 0.4; W.trap.position.y = (1 - eo(pr(t, Wt('trap', 10) - 0.4, Wt('trap', 10) + 0.4))) * 1.2;
    W.drips.forEach((d, i) => { const f = ((t * 0.9 + i / 3) % 1); d.visible = t > Wt('drain', 10) && t < LS[11] + 2; d.position.set(TRAP[0], TRAP[1] - 0.3 - f * 0.25 + 0.3, TRAP[2]); d.position.y = TRAP[1] - 0.29 - f * 0.0; d.scale.setScalar(f < 0.5 ? 0.4 + f : 0.001); });
    const flame = t > Wt('blue', 11) - 0.3; W.blue.userData.update(t, flame ? 1 : 0); W.valve.rotation.y = flame ? Math.PI / 2 : 0; W.pot.visible = t > LS[11];
    W.outSlur.visible = t > Wt('slurry', 12) - 0.2; W.outCh.visible = t > LS[12] - 0.4; W.outSlur.scale.y = Math.max(0.01, sm(pr(t, Wt('slurry', 12) - 0.2, Wt('flows', 12) + 1)));
    W.crops.forEach(c => c.scale.setScalar(1.3 * (0.6 + 0.4 * sm(pr(t, LS[12], LS[13] + 1)))));
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), T = [0, 0.3, 0];
    sh(0, L(1), { cam: [DUNG[0] + 0.9, 1.8, DUNG[1] + 4.2], cam2: [DUNG[0] + 0.6, 1.5, DUNG[1] + 3.6], look: [DUNG[0], 0.3, DUNG[1]], fov: 42, shadow: 5, focus: DUNG, robot: { at: [DUNG[0] + 1.6, 0, DUNG[1] + 0.2], ry: -1.2, anim: 'Idle', seq: [[1.5, 'No']] } });
    sh(L(1), L(2), { cam: [STOVE[0] + 2.4, 1.3, STOVE[2] + 3.2], look: [STOVE[0] + 0.2, 0.4, STOVE[2] + 0.6], fov: 40, shadow: 4, focus: [STOVE[0], 0.3, STOVE[2] + 0.6], robot: { at: [STOVE[0] + 1.8, 0, STOVE[2] + 1.6], ry: -2.2, anim: 'Idle' } });
    sh(L(2), L(3), { cam: [DUNG[0] + 1.6, 0.9, DUNG[1] + 1.8], look: [DUNG[0], 0.5, DUNG[1]], fov: 40, shadow: 3, focus: DUNG });
    sh(L(3), L(4), { cam: [-1.0, 2.2, 4.0], cam2: [-0.6, 2.0, 3.6], look: [-1.0, 0.2, 0.3], fov: 42, shadow: 5, focus: [-1, 0, 0.3], robot: { at: [INL[0] + 0.2, 0, INL[2] + 0.9], ry: 2.8, anim: 'Idle' } });
    sh(L(4), L(6), { cut: true, xray: true, cam: [0, -0.4, 6.2], cam2: [0, -0.6, 5.6], look: [0, -1.0, 0], fov: 46, shadow: 4, focus: [0, -1, 0] });
    sh(L(6), L(7), { cam: [2.2, 1.9, 3.2], look: [0, 0.6, 0], fov: 42, shadow: 4, focus: T, robot: { at: [-1.7, 0, 1.2], ry: 2.4, anim: 'No' } });
    sh(L(7), L(8), { cam: [3.2, 2.3, 3.6], cam2: [2.8, 2.0, 3.2], look: [0, 0.4, 0], fov: 42, shadow: 5, focus: T });
    sh(L(8), L(9), { cam: [2.4, 1.3, 1.8], cam2: [2.0, 1.0, 0.4], look: [0.5, 0.5, -1.0], look2: [-1.0, 0.3, -2.4], fov: 44, shadow: 5, focus: [0, 0.3, -1.4] });
    sh(L(9), L(10), { glass: true, cam: [TRAP[0] + 0.55, 0.32, TRAP[2] + 0.5], look: [TRAP[0], 0.1, TRAP[2]], fov: 36, shadow: 1.5, focus: TRAP });
    sh(L(10), L(11), { cam: [TRAP[0] + 0.8, 0.45, TRAP[2] + 0.7], cam2: [TRAP[0] + 0.7, 0.5, TRAP[2] + 0.9], look: [TRAP[0], 0.0, TRAP[2]], fov: 38, shadow: 1.5, focus: TRAP, robot: { at: [TRAP[0] - 0.7, 0, TRAP[2] + 0.3], ry: 1.3, anim: 'Idle', seq: [[1.4, 'Yes']] } });
    sh(L(11), L(12), { cam: [STOVE[0] + 0.9, 1.05, STOVE[2] + 0.9], look: [STOVE[0], 0.7, STOVE[2]], fov: 38, shadow: 2, focus: STOVE, robot: { at: [STOVE[0] - 0.9, 0, STOVE[2] + 0.55], ry: 1.6, anim: 'Idle', seq: [[1.6, 'ThumbsUp']] } });
    sh(L(12), L(13), { cam: [OUT[0] - 0.6, 1.3, OUT[2] + 2.6], look: [OUT[0] + 1.0, 0.1, OUT[2] + 0.8], fov: 42, shadow: 5, focus: [OUT[0] + 1.4, 0, OUT[2] + 1] });
    sh(L(13), C.DUR + 1, { cam: [3.8, 2.6, 5.4], cam2: [4.8, 4.2, 7.0], look: [-0.4, 0.4, -0.6], fov: 44, shadow: 8, focus: [-0.4, 0.3, -0.6], robot: { at: [1.9, 0, 1.5], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['cows', 0, '3 COWS', 'n'], ['dung', 0, 'MOUNTAIN OF DUNG', 'p'], ['firewood', 1, 'HOURS OF FIREWOOD', 'p'], ['energy', 2, 'HIDDEN ENERGY', 'ok'], ['water', 3, 'DUNG + WATER', 'n'], ['sealed', 3, 'DIGESTER TANK', 'n'],
    ['bacteria', 4, 'BACTERIA', 'n'], ['methane', 5, 'METHANE GAS', 'ok'], ['escapes', 6, 'GAS ESCAPES', 'p'], ['smell', 6, 'TERRIBLE SMELL', 'p'], ['floating', 7, 'FLOATING GAS DRUM', 'n'], ['rises', 7, 'RISES WITH GAS', 'ok'],
    ['pushes', 8, 'DRUM WEIGHT = PRESSURE', 'ok'], ['blocks', 9, 'WATER BLOCKS PIPE', 'p'], ['trap', 10, 'WATER TRAP', 'n'], ['blue', 11, 'BLUE FLAME', 'ok'], ['fertilizer', 12, 'FREE FERTILIZER', 'ok'], ['biogas', 13, 'BIOGAS DIGESTER', 'ok']],
  pins: [['GAS DRUM', [0, 1.5, 0]], ['INLET', [INL[0], 0.7, INL[2]]], ['GAS PIPE', [-0.4, 0.4, -2.2]], ['SLURRY OUTLET', [OUT[0] + 0.6, 0.3, OUT[2] + 0.6]]],
}, AS);
