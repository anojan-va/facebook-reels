// Solar food dryer — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['dry_ground_rocks', 'dry_ground_01', 'clay_plaster', 'corrugated_iron_02'],
  mod: ['wooden_crate_01', 'rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'ceramic_pot', 'painted_wooden_bench', 'dead_tree_trunk_02', 'wooden_bucket_02'] });
const BL = 1.6, ZF = 0.45, ZB = -0.45, Y0 = 0.6, HF = 0.55, HB = 0.95, TY = Y0 + 0.16, CH = [0, Y0 + HB - 0.05, -0.3];
const roofY = z => Y0 + HF + (HB - HF) * (ZF - z) / (ZF - ZB);
const MAT = [-2.4, 1.6]; // open-air drying mat

reel({
  env: { hdri: 'goegap', sunI: 3.2 }, ground: { tex: 'dry_ground_rocks', tint: '#f0dcc4' },
  build(W) {
    W.hut(-4.5, -4.5, 4.4, 3.6, 0.5, { tint: '#e3cfb2' }); W.place('shrub_03', 3.6, -3.2, 1.4, 0.3); W.place('shrub_04', -5.4, 2.0, 1.3, 1.0); W.place('rock_07', 3.0, 3.2, 0.8, 0.4); W.place('dead_tree_trunk_02', 4.5, -6, 1, 0.2);
    // mango crates
    const mm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.45, clearcoat: 0.15 });
    W.crates = [[-1.4, -1.2, 0.2], [-0.9, -1.6, 1.1], [-1.9, -1.8, 0.6]].map(([x, z, ry]) => { const c = W.place('wooden_crate_01', x, z, 1, ry); return c; });
    const mg = new THREE.SphereGeometry(0.05, 16, 12); mg.scale(1, 0.8, 1.3);
    W.mangos = new THREE.InstancedMesh(mg, mm, 90); W.mangos.castShadow = true; { const r = rngf(8), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
      const cb = new THREE.Box3().setFromObject(W.crates[0]); const ch = cb.max.y; for (let i = 0; i < 90; i++) { const cr = W.crates[i % 3]; q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)); m4.compose(new THREE.Vector3(cr.position.x + (r() - 0.5) * 0.36, ch - 0.02 + r() * 0.08, cr.position.z + (r() - 0.5) * 0.28), q, s); W.mangos.setMatrixAt(i, m4); W.mangos.setColorAt(i, c.setHSL(0.07 + r() * 0.05, 1.0, 0.33).lerp(new THREE.Color(0.25, 0.35, 0.05), r() * 0.3)); } }
    W.add(W.mangos); W.mangoBase = W.mangos.instanceColor.array.slice();
    // open-air drying mat + slices + flies + dust
    W.mat0 = W.box(1.4, 0.01, 1.0, W.pbr('brown_planks_05', { rep: 0.4, tint: '#c8b08a' }), MAT[0], 0.005, MAT[1], 0.002); W.add(W.mat0);
    const slG = new THREE.CylinderGeometry(0.04, 0.04, 0.008, 14); slG.scale(1, 1, 1.6);
    const slM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.4, clearcoat: 0.2 });
    W.slices0 = new THREE.InstancedMesh(slG, slM, 60); { const r = rngf(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), c = new THREE.Color(); for (let i = 0; i < 60; i++) { q.setFromEuler(new THREE.Euler(0, r() * 3, 0)); m4.compose(new THREE.Vector3(MAT[0] - 0.6 + (i % 10) * 0.13, 0.015, MAT[1] - 0.4 + Math.floor(i / 10) * 0.16), q, s); W.slices0.setMatrixAt(i, m4); W.slices0.setColorAt(i, c.setHSL(0.09, 1.0, 0.36)); } } W.add(W.slices0);
    const dot = (n, col, r = 0.008) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 6, 4), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }), n); m.frustumCulled = false; m.scale.set(1, 1, 1); W.add(m); return m; };
    W.flies = dot(26, 0x0c0c0c, 0.007);
    W.dust = W.smoke(MAT[0] + 1.2, 0.05, MAT[1] - 0.4, 0.5, 10, 0xc9ad88, 12);
    // the dryer: legs, trapezoid side walls, front (with vent holes) and back walls, sloped clear roof
    const wood = W.mat.wood, D = W.dry = W.group();
    for (const [x, z] of [[-BL / 2 + 0.05, ZF - 0.05], [BL / 2 - 0.05, ZF - 0.05], [-BL / 2 + 0.05, ZB + 0.05], [BL / 2 - 0.05, ZB + 0.05]]) D.add(W.box(0.07, Y0, 0.07, wood, x, Y0 / 2, z, 0.008));
    D.add(W.box(BL, 0.03, ZF - ZB, wood, 0, Y0 + 0.015, 0, 0.005));
    const side = new THREE.Shape([new THREE.Vector2(ZF, 0), new THREE.Vector2(ZB, 0), new THREE.Vector2(ZB, HB), new THREE.Vector2(ZF, HF)]);
    for (const sx of [-1, 1]) { const g = new THREE.ExtrudeGeometry(side, { depth: 0.03, bevelEnabled: false }); g.rotateY(-Math.PI / 2); metreUV(g); const m = new THREE.Mesh(g, wood); m.position.set(sx * BL / 2 + (sx < 0 ? 0.03 : 0), Y0, 0); m.castShadow = m.receiveShadow = true; D.add(m); }
    const front = new THREE.Shape([new THREE.Vector2(-BL / 2, 0), new THREE.Vector2(BL / 2, 0), new THREE.Vector2(BL / 2, HF), new THREE.Vector2(-BL / 2, HF)]);
    W.ventX = [-0.5, 0, 0.5]; W.ventsFront = W.ventX.map(x => { const h = new THREE.Path(); h.moveTo(x - 0.17, 0.05); h.lineTo(x + 0.17, 0.05); h.lineTo(x + 0.17, 0.13); h.lineTo(x - 0.17, 0.13); h.lineTo(x - 0.17, 0.05); return h; });
    const fg = s => { const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }); metreUV(g); const m = new THREE.Mesh(g, wood); m.castShadow = m.receiveShadow = true; return m; };
    W.frontSolid = fg(front); W.frontSolid.position.set(0, Y0, ZF - 0.03); D.add(W.frontSolid);
    const fh = front.clone(); fh.holes = W.ventsFront; W.frontVent = fg(fh); W.frontVent.position.set(0, Y0, ZF - 0.03); D.add(W.frontVent);
    const back = new THREE.Shape([new THREE.Vector2(-BL / 2, 0), new THREE.Vector2(BL / 2, 0), new THREE.Vector2(BL / 2, HB), new THREE.Vector2(-BL / 2, HB)]); const bw = fg(back); bw.position.set(0, Y0, ZB); D.add(bw);
    W.roof = new THREE.Group(); const rl = Math.hypot(ZF - ZB, HB - HF), ang = Math.atan2(HB - HF, ZF - ZB);
    W.roofG = W.box(BL + 0.06, 0.008, rl + 0.06, W.mat.glass.clone(), 0, 0, 0, 0.002); W.roofG.material.opacity = 0.07; W.roofG.material.envMapIntensity = 0.15; W.roofG.material.specularIntensity = 0.3; W.roofG.renderOrder = 7; W.roofG.castShadow = false;
    W.roof.add(W.roofG, W.box(BL + 0.08, 0.035, 0.04, wood, 0, 0.01, rl / 2, 0.005), W.box(BL + 0.08, 0.035, 0.04, wood, 0, 0.01, -rl / 2, 0.005), W.box(0.04, 0.035, rl, wood, 0, 0.01, 0, 0.005));
    W.roof.position.set(0, (roofY(ZF) + roofY(ZB)) / 2 + 0.01, 0); W.roof.rotation.x = ang; D.add(W.roof);
    // black absorber
    W.absorb = W.box(BL - 0.08, 0.006, ZF - ZB - 0.08, new THREE.MeshPhysicalMaterial({ color: 0x0f0f10, roughness: 0.55, metalness: 0.5 }), 0, Y0 + 0.035, 0, 0.002); W.add(W.absorb);
    // chimney
    W.chim = W.group(); const cw = 0.24, chH = 0.85; for (const [x, z, w, d] of [[0, cw / 2, cw, 0.025], [0, -cw / 2, cw, 0.025], [cw / 2, 0, 0.025, cw], [-cw / 2, 0, 0.025, cw]]) W.chim.add(W.box(w, chH, d, W.mat.woodDark, x, chH / 2, z, 0.004));
    W.chimCap = W.box(cw + 0.12, 0.025, cw + 0.12, W.mat.galv, 0, chH + 0.12, 0, 0.004); W.chim.add(W.chimCap); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) W.chim.add(W.box(0.015, 0.12, 0.015, W.mat.galv, x * cw / 2, chH + 0.06, z * cw / 2, 0.002));
    W.chim.position.set(...CH);
    // trays + slices inside
    const meshT = (rx, ry) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 1.5; for (let i = 0; i < 64; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
    const trayM = W.mat.steel.clone(); trayM.alphaMap = meshT(30, 16); trayM.alphaTest = 0.4; trayM.side = THREE.DoubleSide;
    W.tray = new THREE.Group(); const tp = new THREE.Mesh(new THREE.PlaneGeometry(BL - 0.12, ZF - ZB - 0.12), trayM); tp.rotation.x = -Math.PI / 2; W.tray.add(tp, W.box(BL - 0.1, 0.025, 0.02, wood, 0, 0, (ZF - ZB) / 2 - 0.06, 0.004), W.box(BL - 0.1, 0.025, 0.02, wood, 0, 0, -(ZF - ZB) / 2 + 0.06, 0.004)); W.tray.position.y = TY; W.add(W.tray);
    W.slices = new THREE.InstancedMesh(slG, slM.clone(), 70); { const r = rngf(10), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), c = new THREE.Color(); for (let i = 0; i < 70; i++) { q.setFromEuler(new THREE.Euler(0, r() * 3, 0)); m4.compose(new THREE.Vector3(-0.66 + (i % 14) * 0.1, TY + 0.006, -0.28 + Math.floor(i / 14) * 0.14), q, s); W.slices.setMatrixAt(i, m4); W.slices.setColorAt(i, c.setHSL(0.09, 1.0, 0.36)); } } W.add(W.slices);
    // fine mesh covers on vents + chimney top
    const scr = new THREE.MeshStandardMaterial({ color: 0x9aa0a4, metalness: 0.6, roughness: 0.4, alphaMap: meshT(24, 6), alphaTest: 0.4, side: THREE.DoubleSide });
    W.screens = W.ventX.map(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.1), scr); m.position.set(x, Y0 + 0.09, ZF + 0.004); W.add(m); return m; });
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(cw, cw), scr); m.rotation.x = -Math.PI / 2; m.position.set(CH[0], CH[1] + chH + 0.002, CH[2]); W.add(m); W.screens.push(m); }
    // air: hot inside, cool in at vents, warm out the chimney; moisture swirls
    W.hot = [...Array(4)].map((_, i) => W.add(W.flow([[-0.6 + i * 0.4, Y0 + 0.07, 0.3], [-0.55 + i * 0.4, Y0 + 0.4, 0.0], [-0.6 + i * 0.4, Y0 + 0.7, -0.3]], '#ff7a2a', 0.012, 3)));
    W.inAir = W.ventX.map(x => W.add(W.flow([[x, Y0 + 0.08, ZF + 0.8], [x, Y0 + 0.09, ZF + 0.05], [x * 0.8, Y0 + 0.3, 0.05], [x * 0.3, Y0 + 0.7, -0.22], [0, CH[1] + 0.5, CH[2]], [0, CH[1] + 1.4, CH[2]]], '#7fc8ff', 0.014, 6)));
    W.outAir = [W.add(W.flow([[0, CH[1] + 0.3, CH[2]], [0, CH[1] + 1.0, CH[2]], [0.15, CH[1] + 1.6, CH[2] - 0.05]], '#ffb070', 0.02, 4))];
    W.moist = [...Array(5)].map((_, i) => W.add(W.flow([[-0.6 + i * 0.3, TY + 0.05, 0.2], [-0.5 + i * 0.3, TY + 0.25, -0.1], [-0.7 + i * 0.3, TY + 0.2, -0.2], [-0.6 + i * 0.3, TY + 0.1, 0.1]], '#e8f4ff', 0.01, 3)));
    // product: jars of dried mango on the bench
    W.add(W.box(0.9, 0.5, 0.55, W.mat.woodDark, 1.9, 0.25, 0.95, 0.01)); W.jars = [0, 1, 2].map(i => { const g = W.group(W.cyl(0.07, 0.07, 0.18, W.mat.plastic, 0, 0, 0, 24), W.cyl(0.072, 0.072, 0.03, W.mat.yellow, 0, 0.1, 0, 24), W.cyl(0.062, 0.062, 0.14, new THREE.MeshStandardMaterial({ color: 0x7a3006, roughness: 0.8 }), 0, -0.015, 0, 20)); g.position.set(1.9 - 0.25 + i * 0.25, 0.59, 0.95); return g; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
    // rotting mangoes (line 1)
    const rot = sm(pr(t, LS[1], LS[2] - 0.5)) * (t < LS[3] ? 1 : 0); const ca = W.mangos.instanceColor.array, b = W.mangoBase; for (let i = 0; i < ca.length; i += 3) { const k = ((i / 3) % 3 === 0) ? 0 : rot; ca[i] = lerp(b[i], 0.05, k); ca[i + 1] = lerp(b[i + 1], 0.03, k); ca[i + 2] = lerp(b[i + 2], 0.01, k); } W.mangos.instanceColor.needsUpdate = true;
    const open = t > LS[2] - 0.2 && t < LS[3]; W.mat0.visible = W.slices0.visible = open; W.dust.userData.update(t, open && t > Wt('dust', 2) - 0.3 ? 0.7 : 0, 0.8);
    // flies: around mat (line 2), at the vents (line 10)
    const fl = open ? [MAT[0], 0.25, MAT[1]] : (t > LS[10] - 0.2 && t < LS[12]) ? [0, Y0 + 0.12, ZF + 0.12] : null; W.flies.visible = !!fl;
    if (fl) { const r = rngf(4); const blocked = t > Wt('mesh', 11) + 0.3; for (let i = 0; i < 26; i++) { const a = r() * 6.28, sp = 2 + r() * 3, rr = 0.15 + r() * 0.35; const tt = t * sp + a; const push = blocked ? 0.25 : 0; v.set(fl[0] + Math.cos(tt) * rr * (open ? 1.6 : 1.1), fl[1] + Math.sin(tt * 1.7) * 0.08 + r() * 0.15, fl[2] + Math.sin(tt) * rr * (open ? 1 : 0.3) + push); m4.compose(v, q, sc); W.flies.setMatrixAt(i, m4); } W.flies.instanceMatrix.needsUpdate = true; }
    // build sequence
    const bK = pr(t, Wt('wooden', 3) - 0.3, Wt('box', 3) + 0.6), rK = pr(t, Wt('clear', 3) - 0.3, Wt('roof', 3) + 0.6);
    W.dry.visible = bK > 0; W.dry.scale.y = Math.max(0.01, eo(bK)); W.roof.visible = rK > 0; W.roof.position.y = (roofY(ZF) + roofY(ZB)) / 2 + 0.01 + (1 - eo(rK)) * 1.0;
    const vent = t > Wt('vents', 7) - 0.2; W.frontVent.visible = vent; W.frontSolid.visible = !vent;
    const abK = pr(t, Wt('black', 4) - 0.3, Wt('sheet', 4) + 0.4); W.absorb.visible = abK > 0; W.absorb.position.y = Y0 + 0.035 + (1 - eo(abK)) * 0.8;
    const chK = pr(t, Wt('chimney', 7) - 0.2, Wt('chimney', 7) + 0.8); W.chim.visible = chK > 0; W.chim.position.y = CH[1] + (1 - eo(chK)) * 1.2;
    const tray = t > LS[4] + 1; W.tray.visible = W.slices.visible = tray;
    // mould / drying colour of slices
    const mould = sm(pr(t, Wt('mould', 6) - 1.0, Wt('mould', 6) + 0.6)) * (1 - sm(pr(t, LS[8], LS[9])));
    const dried = sm(pr(t, LS[9], LS[13]));
    const ia = W.slices.instanceColor.array; for (let i = 0; i < 70; i++) { col.setHSL(0.09, 1.0, 0.36); if (i % 3 === 0) col.lerp(new THREE.Color(0.35, 0.42, 0.32), mould); col.lerp(new THREE.Color(0.3, 0.09, 0.01), dried); ia[i * 3] = col.r; ia[i * 3 + 1] = col.g; ia[i * 3 + 2] = col.b; } W.slices.instanceColor.needsUpdate = true;
    W.hot.forEach(f => { f.visible = t > LS[5] - 0.2 && t < LS[7]; f.userData.speed = 0.5; });
    W.moist.forEach(f => { f.visible = t > LS[6] && t < LS[7] + 0.5; f.userData.speed = 0.25; f.material.opacity = 0.45; });
    W.inAir.forEach(f => { f.visible = t > LS[8] - 0.2 && t < LS[10]; f.userData.speed = 0.9; });
    W.outAir.forEach(f => { f.visible = t > LS[8] - 0.2 && t < LS[10]; f.userData.speed = 0.9; });
    const scK = t > Wt('mesh', 11) - 0.2; W.screens.forEach(m => { m.visible = scK; });
    W.jars.forEach((j, i) => { j.visible = t > LS[13] - 0.2 + i * 0.3; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), F = [0, Y0 + 0.4, 0];
    sh(0, L(1), { cam: [0.2, 1.1, 1.0], cam2: [-0.3, 0.95, 0.6], look: [-1.4, 0.35, -1.5], fov: 40, shadow: 3, focus: [-1.4, 0.2, -1.5], robot: { at: [-0.4, 0, -1.0], ry: -1.2, anim: 'Idle', seq: [[2.0, 'Yes']] } });
    sh(L(1), L(2), { cam: [-0.9, 0.95, -0.4], look: [-1.4, 0.3, -1.5], fov: 38, shadow: 2.5, focus: [-1.4, 0.2, -1.5] });
    sh(L(2), L(3), { wx: 'sun', cam: [MAT[0] + 1.4, 1.0, MAT[1] + 1.6], cam2: [MAT[0] + 1.2, 0.8, MAT[1] + 1.2], look: [MAT[0], 0.1, MAT[1]], fov: 40, shadow: 3, focus: [MAT[0], 0, MAT[1]] });
    sh(L(3), L(4), { cam: [2.2, 1.6, 2.6], cam2: [2.0, 1.5, 2.3], look: F, fov: 40, shadow: 3.5, focus: F, robot: { at: [-1.25, 0, 0.6], ry: 1.0, anim: 'Idle', seq: [[2.0, 'Yes']] } });
    sh(L(4), L(6), { cam: [0.5, 2.1, 1.3], look: [0, Y0, 0], fov: 40, shadow: 2.5, focus: F });
    sh(L(6), L(7), { cam: [0.35, 1.6, 0.85], look: [0, TY, -0.05], fov: 38, shadow: 2, focus: F });
    sh(L(7), L(8), { cam: [2.0, 1.3, 2.4], cam2: [1.8, 1.6, 2.2], look: [0, Y0 + 0.5, 0], fov: 40, shadow: 3.5, focus: F, robot: { at: [1.55, 0, 0.1], ry: -1.2, anim: 'Idle' } });
    sh(L(8), L(10), { cam: [2.6, 1.4, 1.6], cam2: [2.4, 1.6, 1.9], look: [0, Y0 + 0.6, -0.1], fov: 42, shadow: 3.5, focus: F });
    sh(L(10), L(11), { cam: [0.3, Y0 + 0.2, ZF + 0.9], look: [0, Y0 + 0.1, ZF], fov: 38, shadow: 2, focus: [0, Y0, ZF] });
    sh(L(11), L(12), { cam: [0.4, Y0 + 0.3, ZF + 0.8], cam2: [0.2, Y0 + 0.5, ZF + 1.1], look: [0, Y0 + 0.12, ZF], fov: 38, shadow: 2, focus: [0, Y0, ZF] });
    sh(L(12), L(13), { cam: [0.3, 1.7, 0.9], cam2: [0.2, 1.6, 0.7], look: [0, TY, -0.05], fov: 38, shadow: 2, focus: F });
    sh(L(13), L(14), { cam: [2.2, 1.0, 2.1], look: [1.9, 0.62, 0.95], fov: 38, shadow: 2, focus: [1.9, 0.5, 0.9], robot: { at: [2.75, 0, 0.55], ry: -0.9, anim: 'Idle', seq: [[1.2, 'ThumbsUp']] } });
    sh(L(14), C.DUR + 1, { cam: [2.6, 1.5, 3.0], cam2: [3.4, 2.6, 4.2], look: [0.4, Y0 + 0.4, 0], fov: 40, shadow: 5, focus: F, robot: { at: [1.3, 0, 0.9], ry: -0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['mangoes', 0, 'TOO MANY MANGOES', 'n'], ['rot', 1, 'ROTTING IN A WEEK', 'p'], ['flies', 2, 'FLIES', 'p'], ['dust', 2, 'DUST', 'p'], ['rain', 2, 'RAIN', 'p'],
    ['wooden', 3, 'WOODEN BOX', 'n'], ['clear', 3, 'CLEAR SLOPING ROOF', 'n'], ['black', 4, 'BLACK ABSORBER', 'n'], ['heats', 5, 'HOT AIR', 'ok'], ['moisture', 6, 'MOISTURE', 'p'], ['mould', 6, 'MOULD', 'p'],
    ['vents', 7, 'AIR VENTS', 'n'], ['chimney', 7, 'CHIMNEY', 'n'], ['rises', 8, 'WARM AIR OUT', 'ok'], ['dry', 8, 'DRY AIR IN', 'ok'], ['moisture', 9, 'MOISTURE REMOVED', 'ok'],
    ['insects', 10, 'INSECTS', 'p'], ['mesh', 11, 'FINE MESH', 'n'], ['trays', 12, 'MESH TRAYS', 'n'], ['months', 13, 'KEEPS FOR MONTHS', 'ok'], ['dryer', 14, 'SOLAR FOOD DRYER', 'ok']],
  pins: [['CHIMNEY', [0, CH[1] + 1.0, CH[2]]], ['CLEAR ROOF', [0.4, roofY(0.1) + 0.05, 0.1]], ['MESH VENTS', [0, Y0 + 0.1, ZF]], ['DRIED MANGO', [1.9, 0.8, 0.95]]],
}, AS);
