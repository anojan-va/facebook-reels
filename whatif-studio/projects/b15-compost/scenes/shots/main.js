// Compost toilet (twin vault) — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow'], tex: ['dry_ground_01', 'leafy_grass', 'clay_plaster', 'red_brick_03', 'dirty_concrete', 'weathered_brown_planks', 'corrugated_iron_02', 'rusty_metal_02'],
  mod: ['wooden_bucket_02', 'nettle_plant', 'shrub_03', 'shrub_04', 'rock_07', 'metal_jerrycan'] });
const OL = [-6.0, 0, 1.6], CA = -0.65, CB = 0.65, CW = 1.2, CH = 0.9, CD = 1.2, SY = 1.0, PX = CA, PZ = -0.5, PT = 4.0, HEAP = [-1.0, 0, -2.4];

reel({
  env: { hdri: 'dry_orchard_meadow', sunDir: [0.5, 0.7, 0.5] }, ground: { tex: 'dry_ground_01', rep: 2 },
  build(W) {
    for (const [x, z, ry] of [[-10, -3, 0.5], [-4.5, -7, 0.1], [5.5, -6, -0.4], [7, 3.5, -1.2]]) W.hut(x, z, 4.2, 3.6, ry, { tint: '#e4d2b6' });
    W.place('shrub_03', 3.6, -1.6, 1.2, 0.3); W.place('shrub_04', -3, 3.8, 1.1, 1.2); W.place('rock_07', 2.8, 2.6, 0.7, 0.6); W.patch('leafy_grass', 3, 3, 4, { rep: 2, tint: '#b8c0a0' });
    // ---- old pit latrine: leaning tin shack, dark pit, flies ----
    const tin = W.pbr('corrugated_iron_02', { rep: 1, metal: 1, tint: '#8a6a4a' }), rust = W.pbr('rusty_metal_02', { rep: 0.8, metal: 1 });
    W.old = new THREE.Group(); W.old.position.set(...OL); W.old.rotation.set(0, 0.4, 0.06); W.add(W.old);
    W.old.add(W.box(1.1, 1.9, 0.03, tin, 0, 0.95, -0.55, 0.003), W.box(0.03, 1.9, 1.1, rust, -0.55, 0.95, 0, 0.003), W.box(0.03, 1.9, 1.1, tin, 0.55, 0.95, 0, 0.003), W.box(1.3, 0.03, 1.3, rust, 0, 1.95, 0, 0.003));
    const od = W.box(0.6, 1.7, 0.03, W.pbr('weathered_brown_planks', { rep: 0.6 }), -0.2, 0.87, 0.75, 0.003); od.rotation.y = -0.9; W.old.add(od);
    W.pit = W.patch('dry_ground_01', 1.1, OL[0], OL[2], { tint: '#3a2e22', rep: 1 });
    W.flies = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshStandardMaterial({ color: 0x111111 }), 40); W.flies.frustumCulled = false; W.add(W.flies);
    W.stink = [0, 1, 2].map(k => W.add(W.flow([[OL[0] + k * 0.3 - 0.3, 0.5, OL[2] + 0.4], [OL[0] + k * 0.3 - 0.1, 1.3, OL[2] + 0.7], [OL[0] + k * 0.3 - 0.4, 2.1, OL[2] + 0.5], [OL[0] + k * 0.3, 2.9, OL[2] + 0.8]], '#9ad84a', 0.012, 4)));
    W.spread = [[-10, -3], [-4.5, -7], [5.5, -6]].map(([x, z]) => W.add(W.flow([[OL[0], 1.2, OL[2]], [(OL[0] + x) / 2, 2.4, (OL[2] + z) / 2], [x, 1.3, z + 1.9]], '#c86a3a', 0.012, 8)));
    // ---- twin brick chambers (front walls hidden in cut views) ----
    const brick = W.pbr('red_brick_03', { rep: 0.9 }), conc = W.pbr('dirty_concrete', { rep: 0.6 }); W.cutHide = [];
    const chamber = (cx) => { const g = new THREE.Group(); W.add(g); const t = 0.1; const back = W.box(CW, CH, t, brick, cx, CH / 2, -CD / 2 + t / 2, 0.01), front = W.box(CW, CH, t, brick, cx, CH / 2, CD / 2 - t / 2, 0.01);
      g.add(back, front, W.box(t, CH, CD, brick, cx - CW / 2 + t / 2, CH / 2, 0, 0.01), W.box(t, CH, CD, brick, cx + CW / 2 - t / 2, CH / 2, 0, 0.01), W.box(CW, 0.06, CD, conc, cx, 0.03, 0, 0.01)); W.cutHide.push(front);
      const waste = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x4a3622, roughness: 0.9, normalMap: W.rip, normalScale: new THREE.Vector2(1.5, 1.5) })); waste.position.set(cx, 0.06, -0.05); waste.scale.set(1, 0.01, 1); g.add(waste);
      const dust = new THREE.Mesh(new THREE.SphereGeometry(0.52, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc8a878, roughness: 1, normalMap: W.rip, normalScale: new THREE.Vector2(2.5, 2.5) })); dust.position.copy(waste.position); g.add(dust);
      return { g, back, front, waste, dust }; };
    W.A = chamber(CA); W.B = chamber(CB);
    W.slab = W.box(2.7, 0.1, 1.4, conc, 0, CH + 0.05, 0, 0.01); W.add(W.slab); W.steps = W.group(); for (let i = 0; i < 3; i++) W.steps.add(W.box(0.9, 0.33 * (i + 1), 0.3, conc, 0.0, 0.33 * (i + 1) / 2, 1.15 - i * 0.3 + 0.3, 0.01));
    // ---- wooden shelter on the slab ----
    const planks = W.pbr('weathered_brown_planks', { rep: 0.55, tint: '#c8a27a' }), SH = 2.1, Y0 = SY;
    W.shelter = W.group(W.box(2.6, SH, 0.06, planks, 0, Y0 + SH / 2, -0.67, 0.01), W.box(0.06, SH, 1.34, planks, -1.3, Y0 + SH / 2, 0, 0.01), W.box(0.06, SH, 1.34, planks, 1.3, Y0 + SH / 2, 0, 0.01));
    const rf = W.box(3.0, 0.04, 1.9, W.pbr('corrugated_iron_02', { rep: 1, metal: 1, tint: '#a8a49c' }), 0, Y0 + SH + 0.12, 0, 0.004); rf.rotation.x = 0.12; W.shelter.add(rf);
    W.sFront = W.group(W.box(0.95, SH, 0.06, planks, -0.82, Y0 + SH / 2, 0.67, 0.01), W.box(0.95, SH, 0.06, planks, 0.82, Y0 + SH / 2, 0.67, 0.01), W.box(0.7, 0.3, 0.06, planks, 0, Y0 + SH - 0.15, 0.67, 0.01));
    W.doorP = new THREE.Group(); W.doorP.position.set(-0.35, Y0, 0.7); W.add(W.doorP); W.doorP.add(W.box(0.7, SH - 0.32, 0.04, W.mat.woodDark, 0.35, (SH - 0.32) / 2, 0, 0.008));
    // seat bench with two holes and lids
    W.bench = W.box(2.5, 0.45, 0.55, planks, 0, Y0 + 0.225, -0.36, 0.01); W.add(W.bench);
    const hole = x => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), new THREE.MeshBasicMaterial({ color: 0x070605 })); m.rotation.x = -Math.PI / 2; m.scale.set(1, 1.25, 1); m.position.set(x, Y0 + 0.452, -0.34); W.add(m); return m; };
    W.holeA = hole(CA); W.holeB = hole(CB);
    const lid = x => { const m = W.cyl(0.19, 0.19, 0.03, W.mat.wood, x, Y0 + 0.465, -0.34, 32); m.scale.z = 1.2; W.add(m); return m; }; W.lidA = lid(CA); W.lidB = lid(CB);
    W.sealA = W.box(0.5, 0.02, 0.08, W.mat.red, CA, Y0 + 0.49, -0.34, 0.004); W.sealA.rotation.y = 0.6; W.add(W.sealA);
    W.bucket = W.place('wooden_bucket_02', 0.0, -0.3, 0.75, 0.3, Y0 + 0.45); W.dustTop = W.cyl(0.1, 0.1, 0.02, new THREE.MeshStandardMaterial({ color: 0xd2b080, roughness: 1 }), 0.0, Y0 + 0.45 + 0.24, -0.3, 20); W.add(W.dustTop);
    W.scoop = W.group(W.cyl(0.05, 0.04, 0.06, W.mat.steel, 0, 0, 0, 16), W.cyl(0.008, 0.008, 0.18, W.mat.woodDark, 0.09, 0.02, 0, 6)); W.scoop.children[1].rotation.z = Math.PI / 2;
    W.pour = W.stream(0.02, 0.5, 0xd2b080, 0.9); W.pour.material.opacity = 0.85; W.add(W.pour);
    // vent pipe + fly screen
    W.pipe = W.cyl(0.065, 0.065, PT - CH, new THREE.MeshPhysicalMaterial({ color: 0x141414, roughness: 0.4, clearcoat: 0.4 }), PX, (CH + PT) / 2, PZ - 0.25, 20); W.add(W.pipe);
    W.screen = W.group(W.cyl(0.09, 0.09, 0.14, new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 0.8, roughness: 0.4, transparent: true, opacity: 0.55, side: THREE.DoubleSide }), PX, PT + 0.07, PZ - 0.25, 24, true), W.cyl(0.095, 0.095, 0.01, W.mat.galv, PX, PT + 0.145, PZ - 0.25, 24));
    W.ventF = [0, 1].map(k => W.add(W.flow([[CA + (k - 0.5) * 0.3, 0.4, 0], [PX, 0.8, PZ - 0.25], [PX, PT, PZ - 0.25], [PX + 0.2 + k * 0.2, PT + 0.8, PZ - 0.25 - 0.3]], '#9ad84a', 0.012, 10)));
    W.warm = W.add(W.flow([[PX + 0.09, CH + 0.6, PZ - 0.25], [PX + 0.09, PT - 0.3, PZ - 0.25], [PX + 0.12, PT + 0.6, PZ - 0.3]], '#ff8a3a', 0.008, 8));
    W.smellIn = [0, 1, 2].map(k => W.add(W.flow([[CA - 0.3 + k * 0.3, 0.45, 0.1], [CA - 0.2 + k * 0.2, 0.75, -0.2], [CA, Y0 + 0.5, -0.34], [CA + (k - 1) * 0.3, Y0 + 1.4, 0.2]], '#9ad84a', 0.01, 4)));
    W.sun = [0, 1, 2].map(k => W.add(W.flow([[PX + 3, PT + 3, PZ + 2.5 + k * 0.4], [PX + 1.2, PT + 1, PZ + 0.8], [PX + 0.07, 2.4 + k * 0.5, PZ - 0.2]], '#ffe07a', 0.008, 4)));
    // compost: back access door of chamber A + rich heap with seedlings
    W.access = new THREE.Group(); W.access.position.set(CA - 0.45, 0.12, -CD / 2 - 0.02); W.add(W.access); W.access.add(W.box(0.9, 0.6, 0.04, W.mat.woodDark, 0.45, 0.3, 0, 0.008));
    const hg = new THREE.SphereGeometry(0.7, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2); metreUV(hg); W.heap = new THREE.Mesh(hg, W.pbr('dry_ground_01', { rep: 1, tint: '#6a4c34', normal: 1.5 })); W.heap.scale.y = 0.45; W.heap.position.set(...HEAP); W.heap.receiveShadow = W.heap.castShadow = true; W.add(W.heap);
    W.sprouts = [...Array(7)].map((_, i) => W.place('nettle_plant', HEAP[0] + Math.cos(i * 0.9) * 0.35, HEAP[2] + Math.sin(i * 0.9) * 0.3, 1.4, i, 0.18 + 0.1 * Math.cos(i)));
    W.can = W.place('metal_jerrycan', HEAP[0] + 1.0, HEAP[2] - 0.3, 0.8, 0.4);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, cut = !!s.cut, inside = !!s.inside, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    // old latrine + flies (until line 2); flies return around the vent top at line 7
    const oldOn = t < LS[2] + 0.5; W.flies.visible = oldOn || (t > LS[7] - 0.5 && t < LS[8]);
    if (W.flies.visible) { const r = rngf(5); const atPipe = !oldOn; for (let i = 0; i < 40; i++) { const a = r() * 6.28, sp = 2 + r() * 3, rr = (atPipe ? 0.2 : 0.4) + r() * (atPipe ? 0.25 : 0.7), tt = t * sp + a; const c = atPipe ? [PX, PT + 0.25, PZ - 0.25] : [OL[0], 0.9, OL[2]];
      const out = atPipe ? 0 : Math.max(0, Math.sin(t * 0.5 + i)) * (t > LS[1] ? 1.5 : 0); m4.compose(v.set(c[0] + Math.cos(tt) * (rr + out), c[1] + Math.sin(tt * 1.7) * 0.2 + r() * 0.5 + out * 0.4, c[2] + Math.sin(tt) * (rr + out)), q, one); W.flies.setMatrixAt(i, m4); } W.flies.instanceMatrix.needsUpdate = true; }
    W.stink.forEach(f => { f.visible = oldOn; f.userData.speed = 0.6; }); W.spread.forEach(f => { f.visible = t > Wt('disease', 1) - 0.3 && t < LS[2]; f.userData.speed = 1.0; });
    // build: chamber A + slab + shelter (line 2), chamber B (line 9)
    const bA = eo(pr(t, Wt('sealed', 2) - 0.5, Wt('chamber', 2) + 0.4)), bS = eo(pr(t, Wt('shelter', 2) - 0.4, Wt('raised', 2) + 0.2)), bB = eo(pr(t, Wt('second', 9) - 0.4, Wt('chamber', 9) + 0.5));
    const show = (o, k) => { o.visible = k > 0; o.scale.y = Math.max(0.01, k); };
    W.A.g.children.forEach((o, i) => { if (i < 5) { o.visible = bA > 0 && !(cut && o === W.A.front); } }); W.A.g.position.y = 0; W.A.g.scale.y = Math.max(0.01, bA);
    W.B.g.children.forEach((o, i) => { if (i < 5) o.visible = bB > 0 && !(cut && o === W.B.front); }); W.B.g.scale.y = Math.max(0.01, bB);
    show(W.slab, bS); W.steps.visible = bS > 0.5 && !cut; [W.shelter, W.bench, W.holeA, W.holeB, W.lidB, W.doorP, W.bucket, W.dustTop].forEach(o => { o.visible = bS > 0.99; }); W.sFront.visible = bS > 0.99 && !inside && !cut;
    W.shelter.position.y = W.sFront.position.y = (1 - bS) * 2;
    W.doorP.rotation.y = inside || s.doorOpen ? -1.7 : 0; W.doorP.visible = bS > 0.99 && !cut;
    W.lidB.visible = bS > 0.99 && t < Wt('second', 9) + 1.0; W.lidA.visible = t > Wt('sealed', 10) - 0.3; W.sealA.visible = t > Wt('sealed', 10) + 0.2;
    // waste + sawdust growth
    const gA = lerp(0.12, 0.7, sm(pr(t, LS[3], LS[9]))), gB = sm(pr(t, Wt('other', 10), C.DUR)) * 0.35; const compost = t > Wt('turned', 11) - 0.3;
    W.A.waste.scale.y = Math.max(0.01, gA * 2.0 * (compost ? 0.9 : 1)); W.A.waste.material.color.set(compost ? 0x2a1e14 : 0x4a3622); W.A.dust.visible = t > Wt('sawdust', 3) && !compost; W.A.dust.scale.y = W.A.waste.scale.y + 0.06;
    W.B.waste.visible = gB > 0.01; W.B.waste.scale.y = Math.max(0.01, gB * 2.0); W.B.dust.visible = gB > 0.02; W.B.dust.scale.y = W.B.waste.scale.y + 0.05; W.B.waste.scale.x = W.B.waste.scale.z = W.B.dust.scale.x = W.B.dust.scale.z = 0.8;
    // sawdust scoop pour (line 3)
    const pourOn = t > Wt('scoop', 3) - 0.2 && t < LS[4]; W.scoop.visible = W.pour.visible = pourOn; W.scoop.position.set(CA + 0.05, SY + 0.75, -0.3); W.scoop.rotation.z = -0.9; W.pour.position.set(CA, SY + 0.72, -0.32);
    // smell inside (line 5), vent pipe + flows (line 6), screen (line 7)
    W.smellIn.forEach(f => { f.visible = t > LS[5] - 0.2 && t < Wt('vent', 6); f.userData.speed = 0.6; });
    const pK = eo(pr(t, Wt('vent', 6) - 0.4, Wt('pipe', 6) + 0.4)); W.pipe.visible = pK > 0; W.pipe.scale.y = Math.max(0.01, pK); W.pipe.position.y = CH + (PT - CH) * pK / 2;
    W.ventF.forEach(f => { f.visible = t > Wt('rises', 6) - 0.4 && t < LS[8]; f.userData.speed = 1.2; }); W.warm.visible = t > Wt('heats', 6) - 0.2 && t < LS[8]; W.warm.userData.speed = 1.4; W.sun.forEach(f => { f.visible = t > Wt('sun', 6) - 0.3 && t < Wt('warm', 6) + 1; f.userData.speed = 1.2; });
    W.screen.visible = t > Wt('screen', 7) - 0.4; W.screen.position.y = (1 - eo(pr(t, Wt('screen', 7) - 0.4, Wt('screen', 7) + 0.3))) * 0.6;
    // compost reveal
    W.access.visible = bA > 0.99; W.access.rotation.y = compost && t < LS[12] ? 1.4 : 0; W.heap.visible = compost; W.sprouts.forEach(p => { p.visible = compost; }); W.can.visible = compost;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), M = [0, 1.4, 0], O = [OL[0], 1.0, OL[2]];
    sh(0, L(1), { cam: [-3.8, 1.5, 5.2], cam2: [-4.2, 1.4, 4.6], look: O, fov: 42, shadow: 5, focus: O, robot: { at: [-4.0, 0, 3.0], ry: -2.4, anim: 'Idle', seq: [[2.4, 'No']] } });
    sh(L(1), L(2), { cam: [-1.2, 3.6, 9.0], cam2: [-1.6, 4.4, 8.4], look: [-5.4, 1.2, -1.5], fov: 48, shadow: 12, focus: O });
    sh(L(2), L(3), { cam: [3.6, 2.2, 4.8], cam2: [3.2, 2.0, 4.2], look: [0, 1.1, 0], fov: 44, shadow: 6, focus: M, robot: { at: [2.2, 0, 1.6], ry: -1.8, anim: 'Idle', seq: [[2.6, 'Yes']] } });
    sh(L(3), L(4), { inside: true, cam: [0.25, 2.0, 2.4], cam2: [0.2, 1.9, 2.0], look: [-0.4, 1.3, -0.3], fov: 42, shadow: 3, focus: [-0.4, 1.4, -0.3] });
    sh(L(4), L(6), { cut: true, cam: [-1.3, 0.95, 3.2], cam2: [-1.2, 0.9, 2.8], look: [-0.6, 0.5, 0], fov: 44, shadow: 3, focus: [-0.6, 0.5, 0] });
    sh(L(6), Wt('screen', 7) - 0.5, { cam: [3.0, 2.8, -3.6], cam2: [2.6, 3.1, -3.2], look: [-0.5, 2.5, -0.7], fov: 46, shadow: 6, focus: [-0.4, 2.4, -0.6] });
    sh(Wt('screen', 7) - 0.5, L(8), { cam: [0.9, PT + 0.25, 0.9], cam2: [0.8, PT + 0.2, 0.7], look: [PX, PT + 0.05, PZ - 0.25], fov: 40, shadow: 2, focus: [PX, PT, PZ - 0.25] });
    sh(L(8), L(9), { cut: true, cam: [-1.3, 0.95, 3.2], look: [-0.6, 0.5, 0], fov: 44, shadow: 3, focus: [-0.6, 0.5, 0] });
    sh(L(9), L(10), { cam: [3.6, 1.4, 3.6], cam2: [3.2, 1.3, 3.2], look: [0.6, 0.6, 0], fov: 42, shadow: 5, focus: [0.6, 0.5, 0], robot: { at: [2.0, 0, -0.9], ry: -1.4, anim: 'Idle', seq: [[1.4, 'Yes']] } });
    sh(L(10), L(11), { inside: true, cam: [0.15, 2.35, 2.5], cam2: [0.1, 2.25, 2.2], look: [0, 1.3, -0.35], fov: 52, shadow: 3, focus: [0, 1.4, -0.3] });
    sh(L(11), L(12), { cam: [-2.8, 1.3, -4.6], cam2: [-2.5, 1.2, -4.2], look: [-0.8, 0.4, -1.6], fov: 42, shadow: 5, focus: HEAP, robot: { at: [-2.9, 0, -1.9], ry: 1.6, anim: 'Idle', seq: [[2.0, 'ThumbsUp']] } });
    sh(L(12), L(13), { doorOpen: true, cam: [4.4, 1.8, 5.6], cam2: [3.9, 1.7, 5.0], look: [0, 1.4, 0], fov: 44, shadow: 7, focus: M });
    sh(L(13), C.DUR + 1, { cam: [5.2, 2.4, 6.8], cam2: [7.0, 3.8, 9.2], look: [0, 1.6, 0], fov: 46, shadow: 9, focus: M, robot: { at: [1.9, 0, 2.2], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sewer', 0, 'NO SEWER', 'p'], ['smells', 0, 'TERRIBLE SMELL', 'p'], ['flies', 1, 'FLIES', 'p'], ['disease', 1, 'SPREAD DISEASE', 'p'], ['shelter', 2, 'WOODEN SHELTER', 'n'], ['sealed', 2, 'SEALED CHAMBER', 'n'],
    ['sawdust', 3, 'DRY SAWDUST', 'n'], ['disappears', 4, 'SMELL ALMOST GONE', 'ok'], ['collects', 5, 'SMELL COLLECTS', 'p'], ['vent', 6, 'BLACK VENT PIPE', 'n'], ['rises', 6, 'WARM AIR RISES', 'ok'], ['screen', 7, 'FLY SCREEN', 'n'],
    ['fills', 8, 'FULL IN A YEAR', 'p'], ['second', 9, 'SECOND CHAMBER', 'n'], ['rest', 10, 'SEALED TO REST', 'n'], ['compost', 11, 'SAFE, RICH COMPOST', 'ok'], ['smell', 12, 'NO SMELL', 'ok'], ['toilet', 13, 'COMPOST TOILET', 'ok']],
  pins: [['VENT PIPE', [PX, PT + 0.4, PZ - 0.25]], ['TWIN CHAMBERS', [0.9, 0.5, 0.65]], ['SHELTER', [0.9, 2.6, 0.7]]],
}, AS);
