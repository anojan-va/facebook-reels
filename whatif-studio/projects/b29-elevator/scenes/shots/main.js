// Elevator — photoreal Three.js build reel. 20-floor glass tower, central shaft x∈[-0.8,0.8] z∈[-0.8,0.8]; "cut" shots remove the +x facade and +x shaft wall.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['alps_field'], tex: ['dirty_concrete', 'metal_plate', 'leafy_grass', 'clay_plaster'], mod: ['shrub_03', 'shrub_04', 'painted_wooden_bench', 'potted_plant_02'] });
const NF = 20, FH = 0.62, TOP = NF * FH, SY = 12.95, SZ = -0.2, SR = 0.35, CZ = 0.15, WZ = -0.55, PIT = -0.9;
const cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'alps_field', sunI: 2.4 }, ground: { tex: 'leafy_grass', radius: 1, center: [0, -40, 0] },
  build(W) {
    const r = rngf(29), conc = W.pbr('dirty_concrete', { rep: 0.7, tint: '#d4d2cc' }), concD = W.pbr('dirty_concrete', { rep: 0.7, tint: '#9a9892' });
    // plaza with a hole for the pit
    const gs = new THREE.Shape(); gs.moveTo(-40, -40); gs.lineTo(40, -40); gs.lineTo(40, 40); gs.lineTo(-40, 40); gs.lineTo(-40, -40); const hole = new THREE.Path(); hole.moveTo(-0.8, -0.8); hole.lineTo(-0.8, 0.8); hole.lineTo(0.8, 0.8); hole.lineTo(0.8, -0.8); hole.lineTo(-0.8, -0.8); gs.holes.push(hole);
    const gg = new THREE.ShapeGeometry(gs); gg.rotateX(-Math.PI / 2); { const p = gg.attributes.position, uv = gg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 4, p.getZ(i) / 4); }
    W.plaza = new THREE.Mesh(gg, W.pbr('clay_plaster', { rep: 1, tint: '#cfc9bc' })); W.plaza.receiveShadow = true; W.add(W.plaza);
    W.lawn = W.box(30, 0.02, 30, W.pbr('leafy_grass', { rep: 1 }), 0, 0.005, -22, 0.002); W.add(W.lawn);
    // floors (slab ring around the shaft)
    W.slabs = []; for (let k = 0; k <= NF; k++) { const y = k * FH; const g = W.group(W.box(2.2, 0.08, 3, conc, -1.9, y, 0, 0.01), W.box(2.2, 0.08, 3, conc, 1.9, y, 0, 0.01), W.box(1.6, 0.08, 0.7, conc, 0, y, 1.15, 0.01), W.box(1.6, 0.08, 0.7, conc, 0, y, -1.15, 0.01)); g.children.forEach(c => { c.castShadow = c.receiveShadow = true; }); W.slabs.push(g); }
    // facade
    W.glassM = new THREE.MeshPhysicalMaterial({ color: 0x9ab8c8, metalness: 0.6, roughness: 0.08, transparent: true, opacity: 0.42, envMapIntensity: 1.6, depthWrite: false });
    W.facade = { front: W.box(6, TOP, 0.04, W.glassM, 0, TOP / 2, 1.5, 0.001), back: W.box(6, TOP, 0.04, W.glassM, 0, TOP / 2, -1.5, 0.001), mx: W.box(0.04, TOP, 3, W.glassM, -3, TOP / 2, 0, 0.001), px: W.box(0.04, TOP, 3, W.glassM, 3, TOP / 2, 0, 0.001) };
    W.mull = []; for (let i = 0; i <= 6; i++) W.mull.push(W.box(0.05, TOP, 0.06, W.mat.dark, -3 + i, TOP / 2, 1.52, 0.004)); for (let k = 0; k <= NF; k++) W.mull.push(W.box(6.1, 0.05, 0.06, W.mat.dark, 0, k * FH, 1.52, 0.004));
    W.mullX = []; for (let i = 0; i <= 3; i++) W.mullX.push(W.box(0.06, TOP, 0.05, W.mat.dark, 3.02, TOP / 2, -1.5 + i, 0.004)); for (let k = 0; k <= NF; k++) W.mullX.push(W.box(0.06, 0.05, 3.05, W.mat.dark, 3.02, k * FH, 0, 0.004));
    W.roof = W.box(6.1, 0.14, 3.1, conc, 0, TOP + 0.07, 0, 0.01); [...Object.values(W.facade), ...W.mull, ...W.mullX, W.roof].forEach(m => W.add(m));
    // stairs (problem shot) at -x
    W.stairs = []; for (let k = 0; k < NF; k++) for (let j = 0; j < 4; j++) { const st = W.box(0.5, 0.06, 0.3, conc, -2.4 + (k % 2 ? -0.0 : 0.0), k * FH + (j + 1) * FH / 4.5, (k % 2 ? -1 : 1) * (-0.9 + j * 0.42), 0.005); W.stairs.push(st); W.add(st); }
    // shaft
    W.shB = W.box(1.7, TOP - PIT + 1.0, 0.1, concD, 0, (TOP + PIT + 1.0) / 2, -0.85, 0.01); W.shMX = W.box(0.1, TOP - PIT + 1.0, 1.7, concD, -0.85, (TOP + PIT + 1.0) / 2, 0, 0.01); W.shPX = W.box(0.1, TOP - PIT + 1.0, 1.7, concD, 0.85, (TOP + PIT + 1.0) / 2, 0, 0.01);
    W.add(W.shB, W.shMX, W.shPX); W.pitF = W.box(1.7, 0.1, 1.7, concD, 0, PIT - 0.05, 0, 0.01); W.add(W.pitF);
    // landing doors on the front shaft wall (z=0.85)
    W.doors = []; for (let k = 0; k < NF; k++) { const y = k * FH; const g = new THREE.Group(); g.position.set(0, y, 0.85); W.add(g); g.add(W.box(0.45, FH, 0.1, concD, -0.62, FH / 2, 0, 0.01), W.box(0.45, FH, 0.1, concD, 0.62, FH / 2, 0, 0.01), W.box(0.8, FH - 0.48, 0.1, concD, 0, 0.48 + (FH - 0.48) / 2, 0, 0.01));
      const l = W.box(0.4, 0.46, 0.03, W.mat.steel, -0.2, 0.25, 0.04, 0.005), rr = W.box(0.4, 0.46, 0.03, W.mat.steel, 0.2, 0.25, 0.04, 0.005); g.add(l, rr);
      const lm = new THREE.MeshStandardMaterial({ color: 0x220000, emissive: new THREE.Color(1, 0.1, 0.05), emissiveIntensity: 2 }); const lamp = W.sph(0.03, lm, 0, 0.53, 0.07, 10); g.add(lamp); g.userData = { l, r: rr, lm }; W.doors.push(g); }
    // machine room: sheave + motor
    W.mroom = W.group(W.box(1.8, 0.9, 0.1, conc, 0, TOP + 0.65, -0.9, 0.01), W.box(0.1, 0.9, 1.8, conc, -0.9, TOP + 0.65, 0, 0.01));
    W.sheave = W.cyl(SR, SR, 0.36, W.mat.steel, -0.12, SY, SZ, 32); W.sheave.rotation.z = Math.PI / 2; W.add(W.sheave); for (let i = 0; i < 4; i++) W.sheave.add(W.box(0.05, SR * 1.8, 0.38, W.mat.dark, 0, 0, 0, 0.005).rotateY(0).rotateX(i * Math.PI / 4));
    W.motor = W.group(W.cyl(0.24, 0.24, 0.45, W.mat.blue, -0.56, SY, SZ, 24).rotateZ(Math.PI / 2), W.box(0.5, 0.2, 0.5, W.mat.dark, -0.56, SY - 0.32, SZ, 0.02));
    W.motorGlow = new THREE.PointLight(0xff5020, 0, 3, 2); W.motorGlow.position.set(-0.3, SY + 0.3, SZ + 0.3); W.add(W.motorGlow);
    // cabin
    W.cab = new THREE.Group(); W.add(W.cab); const cabM = new THREE.MeshPhysicalMaterial({ color: 0xc8ccd0, metalness: 0.85, roughness: 0.25 }), inM = new THREE.MeshStandardMaterial({ color: 0xf2e6cc, emissive: new THREE.Color(1, 0.9, 0.7), emissiveIntensity: 0.5 });
    W.cab.add(W.box(1.0, 0.05, 0.9, W.mat.dark, 0, 0.025, CZ, 0.01), W.box(1.0, 0.05, 0.9, cabM, 0, 0.53, CZ, 0.01), W.box(0.04, 0.5, 0.9, cabM, -0.48, 0.28, CZ, 0.005), W.box(0.04, 0.5, 0.9, cabM, 0.48, 0.28, CZ, 0.005), W.box(1.0, 0.5, 0.04, cabM, 0, 0.28, CZ - 0.43, 0.005), W.box(0.9, 0.46, 0.02, inM, 0, 0.28, CZ - 0.4, 0.005));
    W.cabDoor = W.box(0.9, 0.47, 0.03, W.mat.steel, 0, 0.28, CZ + 0.44, 0.005); W.cab.add(W.cabDoor); W.cabLight = new THREE.PointLight(0xfff0d0, 0, 1.6, 2); W.cabLight.position.set(0, 0.45, CZ); W.cab.add(W.cabLight);
    W.cab.add(W.box(1.1, 0.06, 0.12, W.mat.dark, 0, 0.62, CZ, 0.01), W.box(0.12, 0.62, 0.12, W.mat.dark, -0.55, 0.31, CZ, 0.01), W.box(0.12, 0.62, 0.12, W.mat.dark, 0.55, 0.31, CZ, 0.01));
    W.wedges = [-1, 1].map(s => { const m = W.box(0.08, 0.12, 0.1, W.mat.red, s * 0.6, 0.06, CZ, 0.01); W.cab.add(m); return m; });
    W.people = [...Array(2)].map((_, i) => { const g = W.group(W.cyl(0.05, 0.06, 0.22, i ? W.mat.blue : W.mat.green, 0, 0.16, 0, 10), W.sph(0.05, new THREE.MeshPhysicalMaterial({ color: 0xc89a78 }), 0, 0.33, 0, 12)); W.cab.add(g); g.position.set(-0.15 + i * 0.3, 0.04, CZ); return g; });
    // counterweight
    W.cw = W.group(W.box(0.5, 0.9, 0.18, W.pbr('metal_plate', { rep: 0.4, tint: '#7a7a78' }), 0, 0.45, WZ, 0.01)); for (let i = 0; i < 6; i++) W.cw.add(W.box(0.52, 0.02, 0.2, W.mat.dark, 0, 0.1 + i * 0.14, WZ, 0.002));
    // rails
    W.rails = [-0.64, 0.64].map(x => { const g = W.group(W.box(0.04, TOP - PIT, 0.08, W.mat.steel, x, (TOP + PIT) / 2, CZ, 0.004), W.box(0.1, TOP - PIT, 0.02, W.mat.steel, x + Math.sign(x) * 0.04, (TOP + PIT) / 2, CZ, 0.004)); return g; });
    W.cwRails = [-0.3, 0.3].map(x => W.add(W.box(0.03, TOP - PIT, 0.05, W.mat.steel, x, (TOP + PIT) / 2, WZ, 0.004)));
    // ropes: unit cylinders hanging from the sheave tangent
    const rg = new THREE.CylinderGeometry(0.012, 0.012, 1, 8); rg.translate(0, -0.5, 0); const rm = new THREE.MeshPhysicalMaterial({ color: 0x5a5a5a, metalness: 0.9, roughness: 0.35 });
    W.ropeC = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(rg, rm); m.position.set(-0.24 + i * 0.08, SY, SZ + SR); W.add(m); return m; }); W.ropeW = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(rg, rm); m.position.set(-0.24 + i * 0.08, SY, SZ - SR); W.add(m); return m; });
    // buffers
    W.buffers = [-0.25, 0.25].map(x => { const g = new THREE.Group(); g.position.set(x, PIT, CZ); W.add(g); g.add(W.cyl(0.1, 0.12, 0.08, W.mat.dark, 0, 0.04, 0, 16)); const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(41)].map((_, i) => new THREE.Vector3(Math.cos(i * 0.94) * 0.08, 0.08 + i * 0.011, Math.sin(i * 0.94) * 0.08))), 160, 0.014, 6), W.mat.yellow); g.add(coil); const cap = W.cyl(0.1, 0.1, 0.04, W.mat.dark, 0, 0.56, 0, 16); g.add(cap); g.userData = { coil, cap }; return g; });
    // flows
    W.strainF = W.add(W.flow([[0, 0, 0], [0, -0.6, 0], [0, -1.4, 0]], '#ff8a3a', 0.06, 3));
    W.diffF = [W.add(W.flow([[0, 0, 0], [0, -0.5, 0], [0, -1.1, 0]], '#ffd24a', 0.06, 3)), W.add(W.flow([[0, 0, 0], [0, -0.5, 0], [0, -1.1, 0]], '#ffd24a', 0.06, 3))];
    W.sparks = [-1, 1].map(s => W.add(W.flow([[s * 0.62, 0.1, CZ], [s * 0.75, -0.25, CZ + 0.1], [s * 0.85, -0.6, CZ + 0.2]], '#ffb040', 0.025, 3)));
    W.fallF = W.add(W.flow([[0.7, 0, 0.72], [0.7, -0.8, 0.72], [0.7, -1.6, 0.72]], '#ff5a3a', 0.06, 3));
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 5 + r() * 10; W.place(i % 2 ? 'shrub_03' : 'shrub_04', Math.cos(a) * d + 2, Math.sin(a) * d * 0.5 + 6, 1.2 + r(), r() * 6); }
    W.place('painted_wooden_bench', 4.4, 3.6, 1, -0.6); W.place('potted_plant_02', 3.6, 2.4, 1.2, 0);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, cut = !!s.cut;
    W.facade.px.visible = !cut; W.mullX.forEach(m => { m.visible = !cut; }); W.shPX.visible = !cut; W.facade.front.visible = !s.noFront && !cut; W.mull.forEach(m => { m.visible = !s.noFront && !cut; });
    W.stairs.forEach(st => { st.visible = t < LS[1]; }); W.roof.visible = !cut; W.slabs.forEach(g => { g.children[1].visible = g.children[2].visible = !cut; });
    // cabin height
    const FL = k => k * FH + 0.04; let cy = FL(0), shake = 0;
    if (t > LS[2] && t < LS[3]) { cy = lerp(FL(0), FL(1) + 0.15, sm(pr(t, Wt('struggles', 2) - 0.5, LS[3]))); shake = 1; }
    else if (t >= LS[3] && t < LS[4]) cy = FL(1) + 0.15;
    else if (t >= LS[4] && t < Wt('broke', 7)) cy = lerp(FL(1) + 0.15, FL(10), sm(pr(t, Wt('lifts', 4) - 0.3, LS[7])));
    else if (t >= Wt('broke', 7) && t < LS[9]) { const g = pr(t, Wt('broke', 7), Wt('grip', 8) + 0.2); cy = FL(10) - 3.2 * g * g; if (t > Wt('grip', 8) + 0.2) cy = FL(10) - 3.2; }
    else if (t >= LS[9] && t < LS[10]) cy = lerp(FL(10) - 3.2, PIT + 0.42, sm(pr(t, LS[9], Wt('softly', 9) + 0.2))) - 0.12 * sm(pr(t, Wt('softly', 9) - 0.2, Wt('softly', 9) + 0.6));
    else if (t >= LS[10]) cy = lerp(PIT + 0.3, FL(8), sm(pr(t, LS[10], Wt('unless', 10))));
    W.cab.position.set(0, cy + (shake ? Math.sin(t * 22) * 0.012 : 0), 0); const sway = t < LS[5] && t > LS[1] ? 1 : t < Wt('steady', 5) + 0.3 ? 1 - pr(t, LS[5], Wt('steady', 5) + 0.3) : 0; W.cab.rotation.z = Math.sin(t * 2.2) * 0.05 * sway; W.cab.position.x = Math.sin(t * 2.2) * 0.08 * sway;
    W.cabLight.intensity = 1.2;
    // counterweight + ropes
    const cwOn = t > Wt('counterweight', 3) - 0.4, cwDrop = eo(pr(t, Wt('counterweight', 3) - 0.4, Wt('other', 3))); const broken = t > Wt('broke', 7) && t < LS[9];
    const cwY = Math.max(PIT + 0.1, (SY - 0.9 - 0.3) - (cy - FL(0))) + (1 - cwDrop) * 0; W.cw.visible = cwOn; W.cw.position.y = cwY - (1 - cwDrop) * -0.6;
    const nR = t < Wt('several', 6) - 0.2 ? 1 : 1 + Math.floor(3.99 * cl(pr(t, Wt('several', 6) - 0.2, Wt('alone', 6)))); const ropeOn = t > LS[1] - 0.3 && !broken;
    W.ropeC.forEach((m, i) => { m.visible = ropeOn && i < nR; m.scale.y = Math.max(0.01, SY - (W.cab.position.y + 0.62)); });
    W.ropeW.forEach((m, i) => { m.visible = ropeOn && cwOn && i < nR; m.scale.y = Math.max(0.01, SY - (W.cw.position.y + 0.9)); });
    W.sheave.rotation.x = -cy * 3;
    W.motorGlow.intensity = t > Wt('struggles', 2) - 0.3 && t < LS[3] + 0.4 ? 6 + Math.sin(t * 30) * 2 : 0;
    W.strainF.visible = t > Wt('heavy', 2) - 0.3 && t < LS[3]; W.strainF.position.set(0.7, cy + 0.4, 0.72); W.strainF.userData.speed = 1.6;
    W.diffF.forEach((f, i) => { f.visible = t > Wt('difference', 4) - 0.6 && t < LS[5]; f.position.set(i ? 0 : 0, i ? W.cw.position.y + 0.9 : cy + 0.6, i ? WZ : CZ); f.position.x = i ? -0.55 : 0.7; if (!i) f.position.z = 0.72; f.userData.speed = 1.2; });
    // rails grow (line 5)
    const rK = eo(pr(t, Wt('guide', 5) - 0.3, Wt('rails', 5) + 0.6)); W.rails.forEach(g => { g.visible = t > Wt('guide', 5) - 0.3; g.scale.y = Math.max(0.01, rK); g.position.y = (1 - rK) * PIT; }); W.cwRails.forEach(m => { m.visible = t > Wt('guide', 5) - 0.3; });
    // brake (line 8)
    const grip = t > Wt('grip', 8) - 0.1 && t < LS[9]; W.wedges.forEach((m, i) => { m.visible = t > Wt('safety', 8) - 0.4; m.material.emissive = new THREE.Color(grip ? 0.6 : 0, 0, 0); m.position.x = (i ? 1 : -1) * (grip ? 0.6 : 0.56); });
    W.sparks.forEach(f => { f.visible = t > Wt('grip', 8) - 0.1 && t < Wt('stops', 8) + 0.4; f.position.set(0, cy, 0); f.userData.speed = 3; });
    W.fallF.visible = t > Wt('broke', 7) && t < Wt('grip', 8); W.fallF.position.y = cy + 0.6; W.fallF.userData.speed = 2.5;
    // buffers compress
    const comp = t > LS[9] && t < LS[10] ? sm(pr(t, Wt('softly', 9) - 0.2, Wt('softly', 9) + 0.6)) : 0; W.buffers.forEach(b => { b.visible = t > Wt('buffers', 9) - 0.6; b.userData.coil.scale.y = 1 - 0.25 * comp; b.userData.cap.position.y = 0.56 - 0.12 * comp; });
    // landing doors + locks (line 10)
    const atK = Math.round((cy - 0.04) / FH), here = t > Wt('unless', 10) && Math.abs(cy - FL(atK)) < 0.03; W.doors.forEach((g, k) => { const open = here && k === atK ? sm(pr(t, Wt('unless', 10), Wt('right', 10) + 0.4)) : 0; g.userData.l.position.x = -0.2 - 0.38 * open; g.userData.r.position.x = 0.2 + 0.38 * open; g.userData.lm.emissive.setRGB(k === atK && here ? 0.1 : 1, k === atK && here ? 1 : 0.1, 0.05); g.userData.lm.emissiveIntensity = t > Wt('doors', 10) - 0.3 ? 2.2 : 0.2; });
    W.cabDoor.position.x = here ? -0.38 * sm(pr(t, Wt('unless', 10), Wt('right', 10) + 0.4)) : 0;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [-8, 1.4, 9], cam2: [-7.5, 2.4, 8.4], look: [-1.5, 6.5, 0], fov: 52, shadow: 16, focus: [-2, 2, 1.5], robot: { at: [-3.4, 0, 3.4], ry: 0.6, anim: 'Idle', seq: [[2.4, 'No']] } });
    sh(L(1), L(2), { cut: true, cam: [6.7, TOP - 1.0, 0.45], cam2: [6.7, 2.2, 0.45], look: [0, TOP - 1.6, 0], look2: [0, 0.6, 0], fov: 48, shadow: 8, focus: [0, 4, 0] });
    sh(L(2), L(3), { cut: true, cam: [4.7, 1.4, 0.45], cam2: [4.4, 1.5, 0.45], look: [0, 0.8, 0], fov: 48, shadow: 6, focus: [0, 0.6, 0] });
    sh(L(3), L(4), { cut: true, cam: [5.1, TOP - 1.4, 0.45], cam2: [4.7, TOP - 1.8, 0.45], look: [0, TOP - 1.3, -0.3], fov: 48, shadow: 6, focus: [0, TOP - 1.3, 0] });
    sh(L(4), L(5), { cut: true, cam: [9.4, 6.4, 0.45], cam2: [8.9, 6.8, 0.45], look: [0, 6.2, 0], fov: 52, shadow: 14, focus: [0, 6, 0] });
    sh(L(5), L(6), { cut: true, cam: [4.0, 2.0, 0.45], cam2: [4.0, 3.1, 0.45], look: [0, 1.8, 0], look2: [0, 2.9, 0], fov: 48, shadow: 6, focus: [0, 2.4, 0] });
    sh(L(6), L(7), { cut: true, cam: [3.2, TOP + 0.95, 0.45], cam2: [2.9, TOP + 0.85, 0.4], look: [0, TOP + 0.55, -0.2], fov: 50, shadow: 6, focus: [0, TOP + 0.6, -0.2] });
    sh(L(7), L(8), { cut: true, cam: [5.0, FH * 10 + 1.2, 0.45], cam2: [5.0, FH * 8, 0.45], look: [0, FH * 10, 0], look2: [0, FH * 7, 0], fov: 50, shadow: 8, focus: [0, FH * 9, 0] });
    sh(L(8), L(9), { cut: true, cam: [3.5, FH * 5 + 1.0, 0.45], cam2: [3.3, FH * 5 + 0.9, 0.45], look: [0, FH * 5 + 0.6, 0], fov: 50, shadow: 6, focus: [0, FH * 5 + 0.5, 0] });
    sh(L(9), L(10), { cut: true, cam: [3.0, -0.3, 0.45], cam2: [2.8, -0.4, 0.45], look: [0, PIT + 0.45, 0], fov: 50, shadow: 6, focus: [0, PIT + 0.3, 0] });
    sh(L(10), L(11), { noFront: true, cam: [0.9, FH * 8 + 0.4, 3.2], cam2: [0.5, FH * 8 + 0.35, 2.6], look: [0, FH * 8 + 0.3, 0.85], fov: 50, shadow: 6, focus: [0, FH * 8 + 0.3, 0.85] });
    sh(L(11), C.DUR + 1, { cut: true, cam: [10, 5.5, 13], cam2: [12, 6.5, 16], look: [0, 6.4, 0], fov: 52, shadow: 20, focus: [0, 6, 0], robot: { at: [2.4, 0, 3.6], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['twenty', 0, '20 FLOORS', 'n'], ['exhausted', 0, 'EXHAUSTING STAIRS', 'p'], ['cabin', 1, 'CABIN ON A STEEL ROPE', 'n'], ['motor', 1, 'MOTOR AT THE TOP', 'n'], ['struggles', 2, 'MOTOR STRUGGLES', 'p'],
    ['counterweight', 3, 'COUNTERWEIGHT', 'ok'], ['difference', 4, 'LIFTS ONLY THE DIFFERENCE', 'ok'], ['guide', 5, 'GUIDE RAILS', 'ok'], ['several', 6, 'SEVERAL ROPES', 'ok'], ['broke', 7, 'ALL ROPES BREAK?', 'p'],
    ['safety', 8, 'SAFETY BRAKE', 'ok'], ['wedges', 8, 'WEDGES GRIP THE RAILS', 'n'], ['buffers', 9, 'PIT BUFFERS', 'ok'], ['locked', 10, 'DOORS STAY LOCKED', 'ok'], ['elevator', 11, 'ELEVATOR', 'ok']],
  pins: [['MOTOR', [0.4, TOP + 0.9, -0.2]], ['COUNTERWEIGHT', [0, 2.4, -0.55]], ['CABIN', [0, FH * 8 + 0.9, 0.2]]],
}, AS);
