// Hydraulic excavator — photoreal Three.js build reel. Main: building site with a trench (along z at x 5..9), excavator at origin on dirt level y=1.5,
// dump truck at (0,1.5,-8). Kinematic arm: upper (swing) → boom → arm → bucket, with 3 hydraulic cylinders computed between anchors each frame.
// V1 (dark): Pascal demo — narrow and wide cylinders joined by oil. V2 (dark): engine → pump → hoses → cut-away cylinder whose piston slides out.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['dry_ground_rocks', 'mud_cracked_dry_03', 'metal_plate', 'rusty_metal_02', 'dirty_concrete'], mod: ['boulder_01', 'rock_07', 'barrel_03', 'wooden_crate_01'] });
const V1 = [0, 0, 700], V2 = [0, 0, 1000], SY = 1.5, cl = x => Math.max(0, Math.min(1, x));
const KEY = [[0.35, -1.3, -0.7], [-0.25, -1.4, -0.3], [-0.2, -2.1, -1.9], [0.55, -1.9, -2.1]];

reel({
  env: { hdri: 'goegap', sunI: 4, envI: 1.1 }, ground: { tex: 'mud_cracked_dry_03', rep: 3, radius: 200 },
  build(W) {
    const r = rngf(73);
    const dirt = W.pbr('dry_ground_rocks', { rep: 0.4 }), yel = new THREE.MeshStandardMaterial({ color: 0xe8a818, metalness: 0.35, roughness: 0.45 }), dark = new THREE.MeshStandardMaterial({ color: 0x222326, metalness: 0.4, roughness: 0.6 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xe0e4e8, metalness: 1, roughness: 0.12 }), glass = new THREE.MeshStandardMaterial({ color: 0x2a3a48, metalness: 0.4, roughness: 0.1, transparent: true, opacity: 0.7 });
    // site: dirt level with trench
    W.add(W.box(40, SY, 90, dirt, -15, SY / 2, 0, 0.02)); W.add(W.box(40, SY, 90, dirt, 29, SY / 2, 0, 0.02));
    for (let i = 0; i < 18; i++) { const z = -40 + r() * 80; W.place(i % 2 ? 'rock_07' : 'boulder_01', 5.5 + r() * 3, z, 0.4 + r() * 0.6, r() * 6, 0); }
    W.place('barrel_03', -6, 6, 1, 0, SY); W.place('wooden_crate_01', -7, 4.5, 1, 0.4, SY);
    W.spoil = new THREE.Mesh(new THREE.ConeGeometry(3, 1.6, 24), W.pbr('mud_cracked_dry_03', { rep: 1, tint: '#8a6a4a' })); W.spoil.position.set(14, SY + 0.8, 6); W.add(W.spoil);
    // excavator
    const X = W.exc = new THREE.Group(); X.position.set(0, SY, 0); W.add(X);
    W.tracks = new THREE.Group(); X.add(W.tracks); [-1.3, 1.3].forEach(z => { W.tracks.add(W.box(4.6, 0.9, 0.8, dark, 0, 0.45, z, 0.01)); for (let k = 0; k < 36; k++) W.tracks.add(W.box(0.12, 0.1, 0.86, new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.8 }), -2.2 + (k % 18) * 0.26, k < 18 ? 0.93 : 0.0, z, 0.001)); [-1.9, 1.9].forEach(x => { const m = W.cyl(0.42, 0.42, 0.82, yel, x, 0.45, z, 20); m.rotation.x = Math.PI / 2; W.tracks.add(m); }); });
    W.tracks.add(W.box(3, 0.5, 2, dark, 0, 0.7, 0, 0.01));
    W.turn = W.cyl(1, 1, 0.25, dark, 0, 1.05, 0, 32); X.add(W.turn);
    const U = W.upper = new THREE.Group(); U.position.y = 1.2; X.add(U);
    U.add(W.box(3.4, 1.1, 2.4, yel, -0.6, 0.6, 0, 0.01)); U.add(W.box(1.2, 1.1, 2.3, dark, -2.4, 0.55, 0, 0.01));
    U.add(W.box(1.32, 1.4, 1.02, glass, 0.6, 1.85, 0.65, 0.001)); U.add(W.box(1.4, 0.1, 1.1, yel, 0.6, 2.6, 0.65, 0.001)); [[-0.05, 0.15], [-0.05, 1.15], [1.25, 0.15], [1.25, 1.15]].forEach(([x, z]) => U.add(W.box(0.08, 1.4, 0.08, yel, x, 1.85, z, 0.001)));
    U.add(W.box(0.15, 0.6, 0.15, dark, -1.6, 1.4, -0.7, 0.001));
    W.levers = [-0.15, 0.15].map(dz => { const g = new THREE.Group(); g.position.set(0.6, 1.4, 0.65 + dz * 2); U.add(g); g.add(W.box(0.04, 0.4, 0.04, dark, 0, 0.2, 0, 0.001), W.sph(0.06, new THREE.MeshStandardMaterial({ color: 0xd82a1a }), 0, 0.42, 0)); return g; });
    const anc = (parent, x, y) => { const o = new THREE.Object3D(); o.position.set(x, y, 0); parent.add(o); return o; };
    W.boomP = new THREE.Group(); W.boomP.position.set(1.2, 1.0, -0.2); U.add(W.boomP);
    { const sh = new THREE.Shape(); sh.moveTo(0, -0.3); sh.lineTo(3.2, 0.25); sh.lineTo(5.6, -0.15); sh.lineTo(5.6, 0.25); sh.lineTo(3.2, 0.7); sh.lineTo(0, 0.3); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }), yel); m.position.z = -0.25; m.castShadow = true; W.boomP.add(m); }
    W.armP = new THREE.Group(); W.armP.position.set(5.6, 0.05, 0); W.boomP.add(W.armP);
    { const sh = new THREE.Shape(); sh.moveTo(-0.8, 0.2); sh.lineTo(3.2, 0.12); sh.lineTo(3.2, -0.12); sh.lineTo(-0.8, -0.35); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }), yel); m.position.z = -0.2; m.castShadow = true; W.armP.add(m); }
    W.bucketP = new THREE.Group(); W.bucketP.position.set(3.2, 0, 0); W.armP.add(W.bucketP);
    { const B = W.bucketP; const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.absarc(0.55, -0.35, 0.65, Math.PI * 0.8, Math.PI * 1.9, false); sh.lineTo(1.25, -0.25); const pts = sh.getPoints(20); const back = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p.x, p.y)).concat([new THREE.Vector2(1.1, -0.2), new THREE.Vector2(0.1, -0.05)])), { depth: 1.1, bevelEnabled: false }), dark); back.position.z = -0.55; B.add(back);
      W.teeth = []; for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 6), chrome); t.rotation.z = -Math.PI / 2 + 0.6; t.position.set(1.33, -0.1, -0.44 + k * 0.22); B.add(t); W.teeth.push(t); }
      W.load = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), W.pbr('dry_ground_rocks', { rep: 1 })); W.load.scale.set(1.1, 0.6, 1.1); W.load.position.set(0.6, -0.4, 0); B.add(W.load); }
    W.A = { bc0: anc(U, 1.6, 0.2), bc1: anc(W.boomP, 2.4, -0.15), ac0: anc(W.boomP, 3.2, 0.75), ac1: anc(W.armP, -0.7, 0.2), kc0: anc(W.armP, 0.4, 0.25), kc1: anc(W.bucketP, -0.25, 0.45) };
    W.cyls = [['bc0', 'bc1', 0.16, -0.0], ['ac0', 'ac1', 0.14, 0], ['kc0', 'kc1', 0.12, 0]].map(([a, b, rr]) => { const bar = W.cyl(rr, rr, 1, dark, 0, 0, 0, 16), rod = W.cyl(rr * 0.55, rr * 0.55, 1, chrome, 0, 0, 0, 12); const glow = W.cyl(rr * 1.25, rr * 1.25, 1, new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, 16); W.add(bar); W.add(rod); W.add(glow); return { a, b, bar, rod, glow }; });
    W.hoseF = W.cyls.map(() => { const f = W.flow([[0, 0, 0], [1, 0, 0]], '#ffb020', 0.05, 3); W.add(f); return f; });
    // truck
    W.truck = new THREE.Group(); W.truck.position.set(0.5, SY, -8); W.add(W.truck); const red = new THREE.MeshStandardMaterial({ color: 0xc82a1a, metalness: 0.3, roughness: 0.4 });
    W.truck.add(W.box(2.2, 1.8, 2.4, red, 4.2, 1.7, 0, 0.01), W.box(2.24, 0.7, 2.3, glass, 4.4, 2.2, 0, 0.001), W.box(7.5, 0.5, 2.3, dark, 1.2, 0.8, 0, 0.01));
    W.bed = new THREE.Group(); W.bed.position.set(-2.5, 1.05, 0); W.truck.add(W.bed); W.bed.add(W.box(5.2, 0.15, 2.4, red, 2.6, 0, 0, 0.01), W.box(5.2, 1.2, 0.1, red, 2.6, 0.6, 1.15, 0.01), W.box(5.2, 1.2, 0.1, red, 2.6, 0.6, -1.15, 0.01), W.box(0.1, 1.2, 2.4, red, 5.15, 0.6, 0, 0.01), W.box(0.1, 1.2, 2.4, red, 0.05, 0.6, 0, 0.01));
    W.bedDirt = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), W.pbr('dry_ground_rocks', { rep: 1 })); W.bedDirt.scale.set(2.3, 0.01, 1.05); W.bedDirt.position.set(2.6, 0.1, 0); W.bed.add(W.bedDirt);
    [-1.2, 1.2].forEach(z => [-1.5, 0.3, 4.2].forEach(x => { const m = W.cyl(0.55, 0.55, 0.4, dark, x, 0.55, z, 20); m.rotation.x = Math.PI / 2; W.truck.add(m); }));
    W.dust = [...Array(20)].map(() => { const m = W.sph(0.18, new THREE.MeshStandardMaterial({ color: 0x8a7a6a, transparent: true, opacity: 0.5, roughness: 1 }), 0, 0, 0); m.userData = { a: r() * 6.28, ph: r(), s: 0.5 + r() }; W.add(m); return m; });
    // ===== V1: Pascal =====
    const P = W.pas = new THREE.Group(); P.position.set(...V1); W.add(P); const gl = new THREE.MeshStandardMaterial({ color: 0xd8e8f0, transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), oil = new THREE.MeshStandardMaterial({ color: 0xe8a018, transparent: true, opacity: 0.85, roughness: 0.15, emissive: 0x2a1800 });
    P.add(W.cyl(0.35, 0.35, 4, gl, -3, 2, 0, 24), W.cyl(1.6, 1.6, 4, gl, 2.5, 2, 0, 40), W.box(6.5, 0.6, 0.6, gl, -0.2, -0.3, 0, 0.001));
    W.pipe = W.box(6.5, 0.5, 0.5, oil, -0.2, -0.3, 0, 0.001); P.add(W.pipe);
    W.oilS = W.cyl(0.33, 0.33, 1, oil, -3, 0, 0, 24); P.add(W.oilS); W.oilB = W.cyl(1.58, 1.58, 1, oil, 2.5, 0, 0, 40); P.add(W.oilB);
    W.pisS = W.group(W.cyl(0.34, 0.34, 0.2, chrome, 0, 0, 0, 24), W.cyl(0.06, 0.06, 2, chrome, 0, 1.1, 0, 8)); P.add(W.pisS); W.scene.remove(W.pisS);
    W.pisB = W.cyl(1.59, 1.59, 0.3, chrome, 2.5, 0, 0, 40); P.add(W.pisB);
    W.wt = W.place('boulder_01', 0, 0, 1.6, 0.3, 0); if (W.wt) { W.scene.remove(W.wt); P.add(W.wt); }
    W.hand = W.sph(0.25, new THREE.MeshStandardMaterial({ color: 0xe8b8a0 }), -3, 0, 0); P.add(W.hand);
    W.fS = W.flow([[-3, 3, 0.4], [-3, 1, 0.4]], '#ffffff', 0.05, 2); P.add(W.fS); W.fB = W.flow([[2.5, 2, 1.7], [2.5, 5, 1.7]], '#ffffff', 0.12, 2); P.add(W.fB);
    // ===== V2: engine → pump → hoses → cylinder =====
    const E = W.eng = new THREE.Group(); E.position.set(...V2); W.add(E);
    W.engine = W.group(W.box(2.2, 1.6, 1.6, new THREE.MeshStandardMaterial({ color: 0x3a3e44, metalness: 0.6, roughness: 0.4 }), -5, 0.8, 0, 0.01), W.box(2, 0.4, 1.2, dark, -5, 1.8, 0, 0.001)); E.add(W.engine); W.scene.remove(W.engine);
    W.shaft = W.cyl(0.12, 0.12, 1, chrome, -3.4, 0.8, 0, 12); W.shaft.rotation.z = Math.PI / 2; E.add(W.shaft); W.pump = W.cyl(0.5, 0.5, 0.9, new THREE.MeshStandardMaterial({ color: 0x2a5ad8, metalness: 0.6, roughness: 0.3 }), -2.5, 0.8, 0, 24); W.pump.rotation.z = Math.PI / 2; E.add(W.pump);
    W.tank = W.box(1.2, 1.4, 1.2, new THREE.MeshStandardMaterial({ color: 0x5a5e64, metalness: 0.5, roughness: 0.4 }), -2.5, 0.7, -1.8, 0.01); E.add(W.tank);
    const hose = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 }); const hp1 = [[-2, 0.9, 0], [-0.5, 1.6, 0], [1.2, 2.2, 0.4]], hp2 = [[-2, 0.7, -0.3], [0, 0.4, -0.6], [4.6, 2.0, 0.4]];
    W.hose1 = W.tube(hp1, 0.09, hose); E.add(W.hose1); W.hose2 = W.tube(hp2, 0.09, hose); E.add(W.hose2); W.hf1 = W.flow(hp1.map(([x, y, z]) => [x, y, z + 0.15]), '#ffb020', 0.06, 4); E.add(W.hf1);
    W.barrel = W.cyl(0.6, 0.6, 4, gl, 2.9, 2.2, 0, 32); W.barrel.rotation.z = Math.PI / 2; E.add(W.barrel); W.barrelEnd = W.cyl(0.62, 0.62, 0.2, dark, 0.9, 2.2, 0, 32); W.barrelEnd.rotation.z = Math.PI / 2; E.add(W.barrelEnd);
    W.cOil = W.cyl(0.57, 0.57, 1, oil, 0, 2.2, 0, 32); W.cOil.rotation.z = Math.PI / 2; E.add(W.cOil);
    W.piston = W.cyl(0.58, 0.58, 0.3, chrome, 0, 2.2, 0, 32); W.piston.rotation.z = Math.PI / 2; E.add(W.piston); W.prod = W.cyl(0.22, 0.22, 4, chrome, 0, 2.2, 0, 16); W.prod.rotation.z = Math.PI / 2; E.add(W.prod);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const set = s.set || 0; W.pas.visible = set === 1; W.eng.visible = set === 2;
    // excavator visibility and pose
    W.exc.visible = t > LS[6] - 0.5; W.truck.visible = t > LS[6] - 0.5;
    let b = 0.6, a = -1.5, k = -1.2, sw = 0, bed = 0;
    const cyc = (u) => { // dig cycle 0..1: reach → lower → curl → lift → swing → dump → back
      const seg = [[0, 0.12, 0, 1], [0.12, 0.27, 1, 2], [0.27, 0.4, 2, 3]]; let pose = KEY[0], swing = 0, dump = 0;
      for (const [u0, u1, i0, i1] of seg) if (u >= u0 && u < u1) { const f = sm((u - u0) / (u1 - u0)); pose = KEY[i0].map((v, j) => lerp(v, KEY[i1][j], f)); }
      if (u >= 0.4) { pose = KEY[3]; swing = sm(cl((u - 0.4) / 0.2)) - sm(cl((u - 0.82) / 0.18)); dump = sm(cl((u - 0.6) / 0.08)) * (1 - sm(cl((u - 0.75) / 0.08))); }
      return { p: [pose[0], pose[1], pose[2] + dump * 2.3], swing, full: u > 0.27 && u < 0.68 };
    };
    let full = false;
    if (t > LS[6]) {
      let u; if (t < LS[8]) u = 0.05 + 0.32 * (0.5 - 0.5 * Math.cos((t - LS[6]) * 0.6)); else if (t < LS[9]) u = lerp(0.1, 0.34, pr(t, LS[8], LS[9])); else if (t < LS[10]) u = lerp(0.36, 0.8, pr(t, LS[9], LS[10])); else u = ((t - LS[10]) / 7.5 + 0.9) % 1;
      const c = cyc(u); [b, a, k] = c.p; sw = c.swing; full = c.full;
    }
    W.boomP.rotation.z = b; W.armP.rotation.z = a; W.bucketP.rotation.z = k; W.upper.rotation.y = sw * Math.PI / 2; W.load.visible = full;
    const fill = cl((t - LS[9] - 3) / 14); W.bedDirt.scale.y = 0.01 + fill * 0.9; W.bedDirt.visible = fill > 0;
    // cylinders between anchors (world space)
    const pa = new THREE.Vector3(), pb = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); W.exc.updateMatrixWorld(true);
    const hl = s.hl || []; W.cyls.forEach((c, i) => { W.A[c.a].getWorldPosition(pa); W.A[c.b].getWorldPosition(pb); const d = pb.clone().sub(pa), L = d.length(); d.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(Y, d);
      const lb = Math.min(L * 0.62, 2.4 + i * -0.4); c.bar.quaternion.copy(q); c.bar.scale.set(1, lb, 1); c.bar.position.copy(pa).addScaledVector(d, lb / 2);
      c.rod.quaternion.copy(q); c.rod.scale.set(1, L - lb * 0.4, 1); c.rod.position.copy(pa).addScaledVector(d, lb * 0.4 + (L - lb * 0.4) / 2);
      const on = W.exc.visible; c.bar.visible = c.rod.visible = on; const g = hl.includes(i) || (t > LS[7] - 0.3 && t < LS[8]) ? 0.4 + 0.2 * Math.sin(t * 6) : 0; c.glow.visible = on && g > 0; c.glow.material.opacity = g; c.glow.quaternion.copy(q); c.glow.scale.set(1, lb, 1); c.glow.position.copy(c.bar.position);
      const f = W.hoseF[i]; f.visible = false; });
    W.levers.forEach((g, i) => g.rotation.x = t > LS[7] - 0.3 && t < LS[8] ? Math.sin(t * 2 + i * 1.7) * 0.4 : 0);
    W.dust.forEach(m => { const u = m.userData, f = (t * 0.4 + u.ph) % 1; const on = t > LS[8] && t < LS[9] + 0.5; m.visible = on; m.position.set(7 + Math.cos(u.a) * f * 1.6, 0.6 + f * 1.5, Math.sin(u.a) * f * 1.6); m.scale.setScalar(u.s * (0.5 + f)); m.material.opacity = 0.5 * (1 - f); });
    W.exc.position.x = t > LS[10] - 0.3 && t < LS[11] ? lerp(-1.5, 0, sm(pr(t, LS[10] - 0.3, LS[11] - 1))) : 0; W.tracks.children.forEach((m, i) => { if (m.geometry.parameters && m.geometry.parameters.width === 0.12) m.position.x = -2.2 + ((((i % 18) * 0.26) + (t > LS[10] && t < LS[11] ? (t - LS[10]) * 0.6 : 0)) % 4.6); });
    // V1
    if (set === 1) { const push = t > Wt('narrow', 3) - 0.3 ? sm(pr(t, Wt('narrow', 3), LS[4] - 1)) : 0; const ys = 3.2 - push * 2.4, yb = 0.8 + push * 2.4 * (0.35 * 0.35) / (1.6 * 1.6) * 6;
      const sq = t > LS[2] && t < LS[3] ? Math.max(0, Math.sin((t - LS[2]) * 4)) * 0.05 : 0; W.pisS.position.set(-3, ys - sq, 0); W.hand.position.set(-3, ys + 2.3 - sq, 0);
      W.oilS.scale.y = Math.max(0.01, ys - 0.1 + 0.05); W.oilS.position.y = (ys - 0.1) / 2 - 0.05; W.oilB.scale.y = yb; W.oilB.position.y = yb / 2 - 0.05; W.pisB.position.y = yb + 0.1; if (W.wt) W.wt.position.set(2.5, yb + 0.9, 0);
      fl(W.fS, push > 0 && push < 1, 2); fl(W.fB, push > 0.05 && push < 1, 2); }
    // V2
    if (set === 2) { const eOn = t > Wt('diesel', 4) - 0.4, pOn = t > Wt('pump', 4) - 0.4, hOn = t > Wt('hoses', 4) - 0.4, cOn = t > LS[5] - 0.3; W.engine.visible = eOn; W.engine.position.y = eOn ? Math.sin(t * 40) * 0.015 : 0; W.shaft.visible = W.pump.visible = W.tank.visible = pOn; W.shaft.rotation.x = t * 20;
      W.hose1.visible = W.hose2.visible = hOn; fl(W.hf1, hOn, 3); W.barrel.visible = W.barrelEnd.visible = W.cOil.visible = W.piston.visible = W.prod.visible = cOn;
      const ext = sm(pr(t, Wt('slides', 5) - 1, LS[6] - 0.3)); const px = 1.3 + ext * 3; W.cOil.scale.y = px - 1.0; W.cOil.position.x = (1.0 + px) / 2; W.piston.position.x = px; W.prod.position.x = px + 2; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(2), { cam: [-2, 3.5, 9], cam2: [-1.5, 3.3, 8.2], look: [4.5, 1.5, 0], fov: 56, shadow: 40, focus: [1.8, SY, 4], robot: { at: [1.8, SY, 4], ry: 1.5, anim: 'Idle' } });
    sh(L(2), L(4), { cam: [V1[0] - 0.3, V1[1] + 2.5, V1[2] + 15], cam2: [V1[0] + 0.3, V1[1] + 2.4, V1[2] + 13.5], look: [V1[0], V1[1] + 2, V1[2]], fov: 50, shadow: 14, focus: [V1[0], V1[1] + 2, V1[2]], xray: true, set: 1 });
    sh(L(5), L(6), { cam: [V2[0] + 4, V2[1] + 3.2, V2[2] + 14], cam2: [V2[0] + 4.2, V2[1] + 3, V2[2] + 13], look: [V2[0] + 3.8, V2[1] + 2, V2[2]], fov: 50, shadow: 14, focus: [V2[0] + 3.8, V2[1] + 2, V2[2]], xray: true, set: 2 });
    sh(L(4), L(5), { cam: [V2[0] + 6, V2[1] + 4.5, V2[2] + 9], cam2: [V2[0] + 5.5, V2[1] + 4, V2[2] + 8], look: [V2[0] - 1.2, V2[1] + 1.4, V2[2] - 0.3], fov: 50, shadow: 14, focus: [V2[0], V2[1] + 1.5, V2[2]], xray: true, set: 2 });
    sh(L(6), L(7), { cam: [3, 6, 15], cam2: [4, 5.5, 13.5], look: [3.5, 3.6, 0], fov: 54, shadow: 30, focus: [3, 3, 0] });
    sh(L(7), L(8), { cam: [3.6, 5.0, 4.4], cam2: [3.0, 4.9, 3.9], look: [0.6, 4.3, 0.65], fov: 54, shadow: 14, focus: [0.6, 3.4, 0.65] });
    sh(L(8), L(9), { cam: [10.5, 2.4, 5], cam2: [10, 2.2, 4.4], look: [7, 0.6, 0], fov: 52, shadow: 20, focus: [7, 0.6, 0] });
    sh(L(9), L(10), { cam: [-11, 9, 8], cam2: [-10, 8.5, 6], look: [1, 2.6, -4], fov: 56, shadow: 40, focus: [1, 2, -4] });
    sh(L(10), L(11), { cam: [-3.5, 2.6, 6], cam2: [-2.5, 2.4, 5.6], look: [0, 1.8, 1.3], fov: 50, shadow: 14, focus: [0, 2, 1.3] });
    sh(L(11), L(12), { cam: [-16, 14, 22], cam2: [-14, 13, 19], look: [3, 1, -2], fov: 56, shadow: 60, focus: [2, 2, 0] });
    sh(L(12), D + 1, { cam: [-9, 4.6, 13], cam2: [-9.8, 5, 14.2], look: [1.5, 3.4, -1], fov: 56, shadow: 30, focus: [-3, SY, 4.5], robot: { at: [-3, SY, 4.5], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['trench', 0, 'DIG A DEEP TRENCH', 'n'], ['weeks', 0, 'BY HAND: WEEKS', 'p'], ['oil', 2, 'OIL CAN\'T BE SQUASHED', 'n'], ['force', 3, 'SMALL PUSH → BIG FORCE', 'ok'], ['pump', 4, 'ENGINE DRIVES A PUMP', 'n'], ['piston', 5, 'PISTON SLIDES OUT', 'ok'],
    ['boom', 6, 'BOOM · ARM · BUCKET', 'n'], ['valves', 7, 'LEVERS OPEN VALVES', 'n'], ['teeth', 8, 'STEEL TEETH', 'n'], ['turntable', 9, 'TURNTABLE', 'n'], ['tracks', 10, 'CRAWLER TRACKS', 'n'], ['crew', 11, 'A DAY VS. WEEKS', 'ok'], ['excavator', 12, 'HYDRAULIC EXCAVATOR', 'ok']],
  pins: [],
}, AS);
