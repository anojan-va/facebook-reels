// Treadle pump — photoreal Three.js build reel at real scale. Field plateau y=FL for z<0, bank slopes to the river (water y=WY for z>3).
// Pump at (0,FL,PZ): two cylinders x=+-0.14 (y FL+0.12..FL+0.47), pistons on rods hung from two treadles pivoted at z=PZ+0.75 (y FL+0.6),
// foot ends toward -z. Rope over a pulley links the treadles. Suction pipe runs down the bank into the river; outlet to +x into a channel.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'hilly_terrain_01'], tex: ['dry_ground_01', 'leafy_grass', 'dirty_concrete', 'weathered_brown_planks', 'rusty_metal_02', 'forest_ground_04'], mod: ['wooden_bucket_02', 'metal_jerrycan', 'shrub_03', 'grass_medium_01'] });
const FL = 2.5, PZ = -1.2, WY = 0.5, TY = FL + 0.6, TZ = PZ + 0.75, TL = 1.6, A = 0.15, CY0 = FL + 0.12, CY1 = FL + 0.47, XS = [-0.14, 0.14];
const cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 3.0, envI: 1.0 }, ground: { tex: 'leafy_grass', rep: 3, radius: 120, tint: '#9aa870' },
  build(W) {
    const r = rngf(60);
    const soil = W.pbr('dry_ground_01', { rep: 2 }), conc = W.pbr('dirty_concrete', { rep: 1 }), wood = W.pbr('weathered_brown_planks', { rep: 1 }), rust = W.pbr('rusty_metal_02', { rep: 1 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x6a7480, metalness: 0.85, roughness: 0.35 }), blackP = new THREE.MeshStandardMaterial({ color: 0x1c1e20, roughness: 0.5 }), rubber = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.9 });
    // land: plateau + sloping bank + river
    W.add(W.box(60, FL, 40, soil, 0, FL / 2, -20, 0.01)); const sg = new THREE.PlaneGeometry(60, Math.hypot(4.5, FL)); metreUV(sg); const bank = new THREE.Mesh(sg, W.pbr('forest_ground_04', { rep: 2 })); bank.rotation.x = -Math.PI / 2 + Math.atan2(FL, 4.5); bank.position.set(0, FL / 2, 2.25); bank.receiveShadow = true; W.add(bank);
    W.riverM = W.waterM('#5a7a6a', 0.88, 6); W.river = new THREE.Mesh(new THREE.PlaneGeometry(200, 80), W.riverM); W.river.rotation.x = -Math.PI / 2; W.river.position.set(0, WY, 42); W.add(W.river);
    for (let i = 0; i < 18; i++) { const x = -16 + r() * 32, z = 0.6 + r() * 2.4; if (Math.abs(x) < 1.5) continue; W.place('grass_medium_01', x, z, 0.8 + r() * 0.5, r() * 6, FL * (1 - z / 4.5) - 0.05); }
    [-9, 8, 13].forEach((x, i) => W.place('shrub_03', x, -12 - i * 3, 1.4, i, FL));
    // crops (instanced), channel water
    W.crop = new THREE.InstancedMesh(new THREE.ConeGeometry(0.12, 0.35, 6), new THREE.MeshStandardMaterial({ color: 0x4a9a2a, roughness: 0.7 }), 600); W.crop.userData.p = []; for (let i = 0; i < 20; i++) for (let j = 0; j < 30; j++) W.crop.userData.p.push([1.6 + i * 0.5 - (i > 9 ? 12 : 0) * 0 + (i > 9 ? -12.2 : 0), -3 - j * 0.6 + (r() - 0.5) * 0.1, r()]); W.crop.count = 0; W.add(W.crop);
    W.chanBed = W.add(W.box(0.4, 0.02, 26, new THREE.MeshStandardMaterial({ color: 0x4a3a28, roughness: 1 }), 1.0, FL + 0.005, PZ - 13, 0.01));
    W.chan = W.add(W.box(0.36, 0.02, 1, W.waterM('#4a8ab0', 0.85, 1), 1.0, FL + 0.018, PZ, 0.002));
    W.chanF = W.add(W.flow([[1.0, FL + 0.04, PZ], [1.0, FL + 0.04, PZ - 25]], '#7ac8ff', 0.04, 14));
    W.chans = [-6, -11, -16].map(z => W.add(W.flow([[1.0, FL + 0.04, z], [-5, FL + 0.04, z]], '#7ac8ff', 0.03, 6)));
    // line 0-1 props
    W.buckets = [W.place('wooden_bucket_02', 1.8, -0.6, 1, 0.3, FL), W.place('wooden_bucket_02', 2.2, -0.3, 1, 1.2, FL), W.place('wooden_bucket_02', 1.2, 3.4, 1, 0.4, FL * (1 - 3.4 / 4.5) - 0.02)];
    W.path = W.add(W.box(0.7, 0.02, Math.hypot(4.5, FL), new THREE.MeshStandardMaterial({ color: 0x8a7458, roughness: 1 }), 1.6, FL / 2 + 0.02, 2.25, 0.01)); W.path.rotation.x = Math.atan2(FL, 4.5);
    W.can = W.place('metal_jerrycan', -1.4, -2.4, 1, 0.5, FL);
    // pump: slab, base box, cylinders, pistons, valves
    W.P = new THREE.Group(); W.add(W.P); const P = W.P;
    P.add(W.box(1.4, 0.06, 2.4, conc, 0, FL + 0.03, PZ - 0.2, 0.01)); W.base = W.box(0.5, 0.08, 0.3, blackP, 0, FL + 0.1, PZ, 0.01); P.add(W.base);
    W.cylM = new THREE.MeshStandardMaterial({ color: 0x3a4a5a, metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide, transparent: true, opacity: 1 });
    W.cyls = XS.map(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, CY1 - CY0, 32, 1, true), W.cylM); c.position.set(x, (CY0 + CY1) / 2, PZ); c.castShadow = true; P.add(c); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.008, 6, 32), steel); rim.rotation.x = Math.PI / 2; rim.position.set(x, CY1, PZ); P.add(rim); return c; });
    W.pist = XS.map(x => { const g = new THREE.Group(); g.position.set(x, 0, PZ); P.add(g); g.add(W.cyl(0.085, 0.085, 0.04, steel, 0, 0, 0, 24)); const s = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.01, 8, 32), rubber); s.rotation.x = Math.PI / 2; s.position.y = -0.012; g.add(s); const rod = W.cyl(0.012, 0.012, 0.3, steel, 0, 0.15, 0, 8); g.add(rod); return g; });
    W.col = XS.map(x => { const m = W.cyl(0.083, 0.083, 1, new THREE.MeshStandardMaterial({ color: 0x4aa0e0, roughness: 0.05, transparent: true, opacity: 0.6 }), x, 0, PZ, 24); P.add(m); return m; });
    W.flapIn = XS.map(x => { const h = new THREE.Group(); h.position.set(x - 0.05, CY0 + 0.005, PZ); P.add(h); const f = W.cyl(0.05, 0.05, 0.006, rubber, 0.05, 0, 0, 16); h.add(f); return h; });
    W.flapOut = XS.map((x, i) => { const h = new THREE.Group(); h.position.set(x + (i ? 0.12 : 0.26), FL + 0.1, PZ + 0.0); P.add(h); h.add(W.box(0.004, 0.06, 0.06, rubber, 0, -0.03, 0, 0.001)); h.visible = i === 1; return h; });
    // treadles, front stand, handrail frame, pulley, rope
    P.add(W.box(0.55, 0.6, 0.08, wood, 0, FL + 0.3, TZ + 0.04, 0.01)); const ax = W.cyl(0.015, 0.015, 0.6, steel, 0, TY, TZ, 8); ax.rotation.z = Math.PI / 2; P.add(ax);
    W.tread = XS.map(x => { const g = new THREE.Group(); g.position.set(x, TY, TZ); P.add(g); g.add(W.box(0.1, 0.05, TL, wood, 0, 0, -TL / 2, 0.005)); g.add(W.box(0.12, 0.012, 0.3, rubber, 0, 0.03, -TL + 0.2, 0.002)); return g; });
    const fz = PZ - 0.55; [-0.6, 0.6].forEach(x => P.add(W.cyl(0.03, 0.035, 1.75, wood, x, FL + 0.875, fz, 8))); const top = W.cyl(0.03, 0.03, 1.3, wood, 0, FL + 1.72, fz, 8); top.rotation.z = Math.PI / 2; P.add(top); [-0.6, 0.6].forEach(x => { const h = W.cyl(0.02, 0.02, 0.8, wood, x, FL + 1.1, fz - 0.3, 8); h.rotation.x = Math.PI / 2; P.add(h); });
    W.pul = new THREE.Group(); W.pul.position.set(0, FL + 1.6, fz); P.add(W.pul); const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 24), steel); wh.rotation.z = Math.PI / 2; W.pul.add(wh); W.pul.add(W.box(0.01, 0.12, 0.02, steel, 0.02, 0.06, 0, 0.002), W.box(0.01, 0.12, 0.02, steel, -0.02, 0.06, 0, 0.002)); W.pulW = wh;
    const ropeM = new THREE.MeshStandardMaterial({ color: 0xc8a870, roughness: 0.9 }); W.rope = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), ropeM); P.add(m); return m; });
    // pipes
    const pipeM = new THREE.MeshStandardMaterial({ color: 0x2a2e30, roughness: 0.5 });
    W.suc = [[0, FL + 0.08, PZ + 0.15], [0, FL + 0.05, PZ + 0.45], [0, FL + 0.08, -0.1], [0, FL * (1 - 1.5 / 4.5) + 0.06, 1.5], [0, 0.75, 3.6], [0, 0.18, 4.9]];
    W.sucP = W.add(W.tube(W.suc, 0.03, pipeM)); W.strain = W.group(W.cyl(0.05, 0.05, 0.14, new THREE.MeshStandardMaterial({ color: 0x8a9098, metalness: 0.7, roughness: 0.4, wireframe: true }), 0, 0.1, 5.0, 12));
    W.footV = new THREE.Group(); W.footV.position.set(0, 0.2, 4.93); W.add(W.footV); W.footV.add(W.cyl(0.035, 0.035, 0.08, steel, 0, 0, 0, 16)); W.footFl = new THREE.Group(); W.footFl.position.set(-0.03, -0.045, 0); W.footV.add(W.footFl); W.footFl.add(W.cyl(0.032, 0.032, 0.006, rubber, 0.03, 0, 0, 16));
    W.sucF = W.add(W.flow([...W.suc].reverse().map(p => [p[0] + 0.0, p[1] + 0.0, p[2]]), '#7ac8ff', 0.02, 8));
    W.outP = W.add(W.tube([[0.25, FL + 0.1, PZ], [0.7, FL + 0.1, PZ], [0.92, FL + 0.08, PZ]], 0.028, pipeM)); W.outF = W.add(W.flow([[0.25, FL + 0.1, PZ], [0.92, FL + 0.08, PZ]], '#7ac8ff', 0.022, 3));
    W.spout = W.add(W.cyl(0.02, 0.026, 0.08, new THREE.MeshStandardMaterial({ color: 0xc8e8ff, transparent: true, opacity: 0.7, roughness: 0.02 }), 0.97, FL + 0.05, PZ, 8));
    W.inF = XS.map(x => W.add(W.flow([[x, FL + 0.07, PZ + 0.1], [x, CY0, PZ], [x, CY0 + 0.15, PZ]], '#7ac8ff', 0.012, 2)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // treadle angle (left); right = -left
    let a = -A, rate = 0;
    if (t > LS[7] && t < LS[8]) a = lerp(-A, A, sm(pr(t, Wt('rises', 7), Wt('sucks', 7) + 0.6)));
    else if (t >= LS[8] && t < LS[9]) a = lerp(A, -A, sm(pr(t, Wt('steps', 8) - 0.2, Wt('pushes', 8) + 0.8)));
    else if (t >= LS[9]) { const amp = t < LS[12] ? 1 : 1 - sm(pr(t, LS[12], LS[12] + 1.2)); a = -A * Math.cos(2 * Math.PI * (t - LS[9]) / 1.5) * amp; }
    const a2 = -a; const da = (() => { const e = 0.03; let b; const tt = t - e; if (tt > LS[7] && tt < LS[8]) b = lerp(-A, A, sm(pr(tt, Wt('rises', 7), Wt('sucks', 7) + 0.6))); else if (tt >= LS[8] && tt < LS[9]) b = lerp(A, -A, sm(pr(tt, Wt('steps', 8) - 0.2, Wt('pushes', 8) + 0.8))); else if (tt >= LS[9]) { const amp = tt < LS[12] ? 1 : 1 - sm(pr(tt, LS[12], LS[12] + 1.2)); b = -A * Math.cos(2 * Math.PI * (tt - LS[9]) / 1.5) * amp; } else b = -A; return (a - b) / e; })();
    const angs = [a, a2], rates = [da, -da];
    // build stages
    const ck = eo(pr(t, LS[3] - 0.2, Wt('cylinders', 3) + 0.6)); W.P.visible = t > LS[3] - 0.3; W.cyls.forEach(c => { c.scale.y = Math.max(0.01, ck); c.position.y = CY0 + (CY1 - CY0) * ck / 2; });
    W.cylM.opacity = s.cut ? 0.18 : 1; W.cylM.depthWrite = !s.cut; W.base.material.transparent = !!s.cut; W.base.material.opacity = s.cut ? 0.35 : 1;
    const pOn = t > LS[4] - 0.3, tOn = t > LS[5] - 0.2; const tk = eo(pr(t, LS[5] - 0.2, Wt('treadles', 5) + 0.4));
    W.tread.forEach((g, i) => { g.visible = tOn; g.rotation.x = angs[i] * tk + (1 - tk) * 0.9; });
    W.pist.forEach((g, i) => { g.visible = pOn; const ry = TY + 0.75 * Math.sin(tOn ? angs[i] : -A) - 0.3; g.position.y = t < LS[5] ? lerp(CY1 + 0.25, TY - 0.75 * Math.sin(A) - 0.3, eo(pr(t, LS[4] - 0.3, LS[4] + 0.8))) : ry; g.children[2].visible = tOn; });
    const primed = t > LS[7] - 0.2; W.col.forEach((m, i) => { const top = W.pist[i].position.y - 0.02, h = Math.max(0.005, top - CY0); m.visible = primed && !!s.cut || (primed && t > LS[11] - 99 && false); m.scale.y = h; m.position.y = CY0 + h / 2; });
    W.flapIn.forEach((h, i) => { h.rotation.z = rates[i] > 0.02 ? 0.9 : 0; });
    W.flapOut[1].rotation.z = (rates[0] < -0.02 || rates[1] < -0.02) && t > LS[8] ? -0.8 : 0; W.footFl.rotation.z = (rates[0] > 0.02 || rates[1] > 0.02) && t > LS[7] ? 0.9 : 0;
    // rope + pulley
    const fzz = PZ - 0.55, pY = FL + 1.6; W.rope.forEach((m, i) => { const x = XS[i], y = TY + (TL - 0.8 + 0.25) * 0 + Math.sin(angs[i]) * (TZ - fzz) + 0, A3 = new THREE.Vector3(x, y + 0.03, fzz), B3 = new THREE.Vector3(Math.sign(x) * 0.075, pY, fzz); m.position.copy(A3).add(B3).multiplyScalar(0.5); m.scale.y = A3.distanceTo(B3); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B3.clone().sub(A3).normalize()); m.visible = t > LS[9] - 0.3; });
    W.pul.visible = t > LS[9] - 0.3; W.pulW.rotation.x = a * 8;
    // pipes + flows
    const sOn = t > LS[6] - 0.3; W.sucP.visible = W.strain.visible = W.footV.visible = sOn; W.outP.visible = t > LS[8] - 0.3;
    const sucking = t > LS[7] && (rates[0] > 0.02 || rates[1] > 0.02), pushing = t > LS[8] && (rates[0] < -0.02 || rates[1] < -0.02);
    fl(W.sucF, sucking, 1.6); W.inF.forEach((f, i) => fl(f, t > LS[7] && rates[i] > 0.02, 1)); fl(W.outF, pushing, 1.8); W.spout.visible = pushing || t > LS[9] && t < LS[12] + 1;
    const ch = sm(pr(t, Wt('pushes', 8), LS[12])); W.chan.visible = ch > 0.01; W.chan.scale.z = Math.max(0.01, ch * 25); W.chan.position.z = PZ - ch * 12.5; W.chanBed.visible = t > LS[8] - 0.3;
    fl(W.chanF, t > LS[11] - 0.3, 1.2); W.chans.forEach(f => fl(f, t > Wt('field', 11) - 0.5, 1));
    W.riverM.opacity = s.clear ? 0.35 : 0.88;
    // crops
    const ck2 = sm(pr(t, LS[11], LS[12] + 2)); const mm = new THREE.Matrix4(); let n = 0; W.crop.userData.p.forEach(([x, z, ph]) => { const k = cl(ck2 * 1.6 - ph * 0.6); if (k < 0.02) return; mm.compose(new THREE.Vector3(x, FL + 0.17 * k, z), new THREE.Quaternion(), new THREE.Vector3(k, k, k)); W.crop.setMatrixAt(n++, mm); }); W.crop.count = n; W.crop.instanceMatrix.needsUpdate = true;
    W.buckets.forEach(b => b && (b.visible = t < LS[3])); W.path.visible = t < LS[3]; if (W.can) W.can.visible = t > LS[1] - 0.3 && t < LS[3];
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [6.5, 3.8, 11.5], cam2: [5.8, 3.6, 10.5], look: [0.5, 1.8, -0.5], fov: 54, shadow: 14, focus: [1.5, 1.5, 1.5] });
    sh(L(1), L(2), { cam: [0.6, FL + 0.9, 0.4], cam2: [0.4, FL + 0.8, 0.0], look: [-1.4, FL + 0.25, -2.4], fov: 48, shadow: 4, focus: [-1.4, FL + 0.2, -2.4] });
    sh(L(2), L(3), { cam: [2.2, FL + 0.9, 1.4], cam2: [2.0, FL + 0.8, 1.2], look: [0.5, FL + 0.55, -1.0], fov: 48, shadow: 4, focus: [0.5, FL + 0.5, -1.0], robot: { at: [0.5, FL + 0.06, -1.0], ry: 0.6, anim: 'Idle' } });
    sh(L(3), L(4), { cam: [1.1, FL + 0.95, PZ + 1.3], cam2: [1.0, FL + 0.85, PZ + 1.15], look: [0, FL + 0.3, PZ], fov: 46, shadow: 3, focus: [0, FL + 0.3, PZ] });
    sh(L(4), L(5), { cam: [0.6, FL + 0.5, PZ + 0.75], cam2: [0.55, FL + 0.48, PZ + 0.68], look: [0, FL + 0.32, PZ], fov: 46, shadow: 2, focus: [0, FL + 0.3, PZ], cut: true });
    sh(L(5), L(6), { cam: [2.2, FL + 1.5, PZ + 1.6], cam2: [2.0, FL + 1.4, PZ + 1.4], look: [0, FL + 0.5, PZ - 0.3], fov: 50, shadow: 4, focus: [0, FL + 0.5, PZ - 0.3] });
    sh(L(6), Wt('valve', 6) - 0.8, { cam: [5.5, FL + 2.6, 6.5], cam2: [5.0, FL + 2.3, 6.8], look: [0, 1.4, 1.5], fov: 52, shadow: 6, focus: [0, 1.2, 2.2] });
    sh(Wt('valve', 6) - 0.8, L(7), { cam: [0.45, 0.75, 5.45], cam2: [0.4, 0.7, 5.35], look: [0, 0.2, 4.95], fov: 46, shadow: 2, focus: [0, 0.2, 4.95], clear: true });
    sh(L(7), L(8), { cam: [0.7, FL + 0.55, PZ + 0.85], cam2: [0.65, FL + 0.52, PZ + 0.8], look: [0, FL + 0.3, PZ], fov: 46, shadow: 2, focus: [0, FL + 0.3, PZ], cut: true });
    sh(L(8), L(9), { cam: [1.4, FL + 0.75, PZ + 1.2], cam2: [1.35, FL + 0.7, PZ + 1.1], look: [0.45, FL + 0.22, PZ], fov: 48, shadow: 3, focus: [0.45, FL + 0.2, PZ], cut: true });
    sh(L(9), L(10), { cam: [1.5, FL + 1.35, PZ + 0.9], cam2: [1.4, FL + 1.3, PZ + 0.8], look: [0, FL + 1.0, PZ - 0.5], fov: 48, shadow: 3, focus: [0, FL + 1.0, PZ - 0.5] });
    sh(L(10), L(11), { cam: [0.05, FL + 0.48, PZ + 0.85], cam2: [0.05, FL + 0.46, PZ + 0.78], look: [0, FL + 0.3, PZ], fov: 46, shadow: 2, focus: [0, FL + 0.3, PZ], cut: true });
    sh(L(11), L(12), { cam: [4.5, FL + 2.4, PZ + 4], cam2: [4.0, FL + 2.2, PZ + 3.5], look: [0.2, FL + 0.6, PZ - 2.5], fov: 52, shadow: 8, focus: [0, FL + 0.8, PZ - 0.6], robot: { at: [0, TY - 0.75 * 0 - 0.02, PZ - 0.6], ry: 0, anim: 'Walking' } });
    sh(L(12), D + 1, { cam: [3.4, FL + 1.6, PZ + 3.4], cam2: [3.8, FL + 1.8, PZ + 3.9], look: [0.3, FL + 0.6, PZ - 0.5], fov: 52, shadow: 6, focus: [1.2, FL + 0.5, PZ + 0.4], robot: { at: [1.2, FL + 0.06, PZ + 0.4], ry: -0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['buckets', 0, 'BUCKETS ALL DAY', 'p'], ['fuel', 1, 'NO FUEL PUMP', 'p'], ['electricity', 1, 'NO ELECTRICITY', 'p'], ['legs', 2, 'LEGS: STRONGEST MUSCLES', 'ok'], ['cylinders', 3, 'TWO CYLINDERS', 'n'], ['seal', 4, 'PISTON + RUBBER SEAL', 'n'], ['treadles', 5, 'TREADLES', 'n'],
    ['valve', 6, 'ONE-WAY VALVE', 'n'], ['sucks', 7, 'PISTON UP → SUCKS WATER IN', 'ok'], ['field', 8, 'PUSHED OUT TO THE FIELD', 'ok'], ['pulley', 9, 'ROPE OVER A PULLEY', 'n'], ['fills', 10, 'ONE PUSHES, ONE FILLS', 'ok'], ['walks', 11, 'JUST WALK IN PLACE', 'n'], ['pump', 12, 'TREADLE PUMP', 'ok']],
  pins: [],
}, AS);
