// Container ship — port quay along x (z < -15, top y 3). Ship hull along x at z 0 (x -82..80, deck y 7), bridge at x -54.
// Containers: instanced grid (18 bays x 9 rows x 9 tiers; 4 below deck). STS cranes on the quay. Labs at V (ballast section) and E (engine).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['dirty_concrete', 'asphalt_02', 'metal_plate', 'rusty_metal_02', 'corrugated_iron_02', 'blue_metal_plate'], mod: ['wooden_crate_01', 'barrel_03'] });
const V = [0, 0, -700], E = [120, 0, -700], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const NB = 18, NR = 9, NT = 9, DK = 7, CW = 2.5, CH = 2.6, CLN = 6;
const cx = i => -40 + i * 6.4, cz = k => -10 + k * CW, cy = j => j < 4 ? -3.7 + j * CH : DK + 0.5 + 1.3 + (j - 4) * CH;
const PAL = [0xc83a2e, 0x2a5aa8, 0x3a8a4a, 0xe8a83a, 0x8a8a90, 0xe0e0e0, 0x1a6a7a, 0xa85a2a, 0x6a3a8a];

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.1, skyRadius: 320, skyHeight: 8 }, ground: { tex: 'dirty_concrete', rep: 20, radius: 700, tint: '#8a8a88' },
  build(W) {
    const r = rngf(104), conc = W.pbr('dirty_concrete', { rep: 20, tint: '#b8b4ac' });
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), W.waterM('#2a5a6a', 0.97, 90)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.set(0, 0.2, 300); W.add(W.sea);
    W.port = new THREE.Group(); W.add(W.port); W.port.add(W.box(420, 3.2, 120, conc, 0, 1.6, -76, 0.05)); W.port.add(W.box(420, 0.6, 1, W.mat.yellow, 0, 3.3, -16.5, 0.01));
    // container yard on quay
    const yard = new THREE.InstancedMesh(new THREE.BoxGeometry(CLN, CH, CW), new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.2 }), 400); yard.frustumCulled = false; const m4 = new THREE.Matrix4(), col = new THREE.Color(); let n = 0;
    for (let i = 0; i < 20 && n < 400; i++) for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) { if (n >= 400) break; m4.makeTranslation(-120 + i * 6.6, 3.2 + 1.3 + j * CH, -50 - k * 2.6); yard.setMatrixAt(n, m4); yard.setColorAt(n, col.set(PAL[(i * 7 + k * 3 + j) % 9])); n++; } W.port.add(yard);
    // hull
    const hm = new THREE.MeshStandardMaterial({ color: 0x1a2a4a, roughness: 0.5, metalness: 0.3 }), rm = new THREE.MeshStandardMaterial({ color: 0x8a2a22, roughness: 0.6 });
    W.hull = new THREE.Group(); W.add(W.hull);
    const hs = new THREE.Shape(); hs.moveTo(-82, -12); hs.lineTo(62, -12); hs.quadraticCurveTo(84, -10, 92, 0); hs.quadraticCurveTo(84, 10, 62, 12); hs.lineTo(-82, 12); hs.quadraticCurveTo(-86, 0, -82, -12);
    const side = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 12, bevelEnabled: false }), hm); side.rotation.x = -Math.PI / 2; side.position.y = -5; W.hull.add(side); W.hullSide = side; const sideT = new THREE.Mesh(side.geometry, new THREE.MeshStandardMaterial({ color: 0x2a4a7a, roughness: 0.6, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); sideT.rotation.x = -Math.PI / 2; sideT.position.y = -5; sideT.visible = false; W.hull.add(sideT); W.hullSideT = sideT;
    const bot = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 3, bevelEnabled: false }), rm); bot.rotation.x = -Math.PI / 2; bot.position.y = -5.2; bot.scale.set(1.002, 1.002, 1); W.hull.add(bot);
    W.deck = W.box(150, 0.4, 23.6, W.pbr('rusty_metal_02', { rep: 10, tint: '#5a6a5a' }), -6, DK, 0, 0.02); W.hull.add(W.deck); W.holdF = W.box(148, 0.3, 22.8, W.pbr('rusty_metal_02', { rep: 10, tint: '#3a4a4a' }), -6, -3.85, 0, 0.02); W.hull.add(W.holdF);
    W.hull.add(W.box(1, 0.6, 24, W.mat.white, 85, DK + 0.6, 0, 0.01));
    // bridge
    W.bridge = new THREE.Group(); W.hull.add(W.bridge); W.bridge.add(W.box(10, 22, 18, W.mat.white, -54, DK + 11, 0, 0.3)); W.bridge.add(W.box(10.1, 1.6, 18.1, W.mat.black, -54, DK + 19.5, 0, 0.1)); W.bridge.add(W.box(6, 1, 34, W.mat.white, -51, DK + 21, 0, 0.1)); W.bridge.add(W.cyl(2, 2.4, 8, W.mat.red, -62, DK + 6, 0, 16));
    // cell guides
    W.cells = new THREE.Group(); W.hull.add(W.cells); for (let i = 0; i <= NB; i += 1) for (let k = 0; k <= NR; k += 3) W.cells.add(W.box(0.25, 11, 0.25, W.mat.yellow, cx(i) - 3.2, 1.5, cz(k) - CW / 2, 0.01));
    // containers (instanced)
    W.boxM = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.2 }); const N = NB * NR * NT; W.boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(CLN - 0.2, CH - 0.1, CW - 0.1), W.boxM, N); W.boxes.frustumCulled = false; W.boxes.castShadow = true; W.add(W.boxes);
    W.order = []; for (let j = 0; j < NT; j++) for (let i = 0; i < NB; i++) for (let k = 0; k < NR; k++) W.order.push([i, j, k]);
    W.order.forEach(([i, j, k], q) => { m4.makeTranslation(cx(i), cy(j) + 1.3, cz(k)); W.boxes.setMatrixAt(q, m4); W.boxes.setColorAt(q, col.set(PAL[(i * 5 + k * 7 + j * 3) % 9])); });
    W.colRand = W.boxes.instanceColor.array.slice();
    // twist locks (top of tier 6 near bay 9)
    W.tl = []; for (let k = 2; k < 6; k++) [-1, 1].forEach(s => { const g = W.box(0.5, 0.3, 0.4, W.mat.yellow, cx(9) + s * 2.9, cy(6) + CH + 0.05, cz(k) + 1.05, 0.02); W.add(g); W.tl.push(g); });
    // cranes
    W.cranes = [-14, 26].map((x, ci) => { const g = new THREE.Group(); g.position.set(x, 3.2, 0); W.port.add(g);
      [-20, -34].forEach(z => [-6, 6].forEach(o => g.add(W.box(1.2, 40, 1.2, W.mat.red, o, 20, z, 0.05)))); g.add(W.box(14, 1.4, 1.4, W.mat.red, 0, 30, -20, 0.05)); g.add(W.box(14, 1.4, 1.4, W.mat.red, 0, 30, -34, 0.05));
      [-6, 6].forEach(o => g.add(W.box(1.4, 1.6, 70, W.mat.red, o, 40, -10, 0.05))); g.add(W.box(10, 6, 8, W.mat.white, 0, 43, -32, 0.1));
      const tr = new THREE.Group(); g.add(tr); tr.add(W.box(5, 1.2, 3, W.mat.dark, 0, 39, 0, 0.05)); const cab = W.box(0.14, 1, 0.14, W.mat.dark, 0, 0, 0, 0.01); tr.add(cab); const sp = new THREE.Group(); tr.add(sp); sp.add(W.box(CLN, 0.5, CW, W.mat.yellow, 0, 0, 0, 0.02)); const cb = W.box(CLN - 0.2, CH - 0.1, CW - 0.1, new THREE.MeshStandardMaterial({ color: PAL[ci * 3 + 1], roughness: 0.6 }), 0, -1.6, 0, 0.02); sp.add(cb);
      return { g, tr, cab, sp, cb }; });
    // single box (line 0)
    W.one = new THREE.Group(); W.one.position.set(-30, 3.2, -26); W.add(W.one); W.one.add(W.box(CLN * 2, CH, CW, W.pbr('corrugated_iron_02', { rep: 2, tint: '#c83a2e' }), 0, CH / 2, 0, 0.02));
    W.doors = [-1, 1].map(s => { const d = W.box(0.1, CH - 0.1, CW / 2 - 0.05, new THREE.MeshStandardMaterial({ color: 0xb8342a, roughness: 0.6 }), 0, 0, 0, 0.01); const p = new THREE.Group(); p.position.set(CLN + 0.05, CH / 2, s * CW / 2); d.position.z = -s * CW / 4; p.add(d); W.one.add(p); return p; });
    for (let i = 0; i < 10; i++) W.one.add(W.box(0.8, 0.6, 0.7, new THREE.MeshStandardMaterial({ color: [0xc8a070, 0xe0e0e0, 0x3a6ab0][i % 3] }), CLN - 1 - (i % 3) * 0.9, 0.3 + Math.floor(i / 3) * 0.62, -0.6 + (i % 2) * 1.1, 0.05));
    // wake
    W.wake = [-1, 1].map(s => W.add(W.flow([[90, 0.4, s * 2], [60, 0.4, s * 14], [-80, 0.4, s * 18], [-200, 0.4, s * 30]], '#ffffff', 0.5, 12)));
    W.prop = W.add(W.flow([[-84, 0.4, 0], [-200, 0.4, 0]], '#ffffff', 0.9, 10));
    // crew
    W.crew = [...Array(5)].map((_, i) => { const g = new THREE.Group(); g.add(W.cyl(0.22, 0.25, 1.2, new THREE.MeshStandardMaterial({ color: 0xe86a1a }), 0, 0.6, 0, 8)); g.add(W.sph(0.2, new THREE.MeshStandardMaterial({ color: 0xd8a080 }), 0, 1.4, 0)); g.position.set(-50 + (i % 2) * 1.6, DK + 21.5, -14 + i * 2.2); W.add(g); return g; });
    // ballast section lab
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    const us = new THREE.Shape(); us.moveTo(-13, 14); us.lineTo(-13, -3); us.quadraticCurveTo(-13, -6, -10, -6); us.lineTo(10, -6); us.quadraticCurveTo(13, -6, 13, -3); us.lineTo(13, 14); us.lineTo(12, 14); us.lineTo(12, -2.5); us.lineTo(-12, -2.5); us.lineTo(-12, 14); us.closePath();
    W.sect = new THREE.Group(); LB.add(W.sect); W.sect.add(new THREE.Mesh(new THREE.ExtrudeGeometry(us, { depth: 2, bevelEnabled: false }), hm)); W.sect.add(W.box(26, 0.2, 2.2, W.mat.white, 0, 0.3, 1, 0.01));
    W.ballast = [-1, 1].map(s => { const b = W.box(10.5, 3, 2.1, new THREE.MeshStandardMaterial({ color: 0x3a9ae0, transparent: true, opacity: 0.8 }), s * 6, -4.3, 1, 0.05); W.sect.add(b); return b; });
    for (let j = 0; j < 8; j++) for (let k = 0; k < 9; k++) W.sect.add(W.box(CW - 0.1, CH - 0.1, 2, new THREE.MeshStandardMaterial({ color: j < 3 ? 0x8a2a22 : j < 6 ? 0xc87a2a : 0x8ad06a, roughness: 0.6 }), -10 + k * CW, -1.2 + j * CH + 1.3 + (j > 3 ? 0.8 : 0), 1, 0.02));
    W.lsea = W.box(60, 12, 1.6, new THREE.MeshStandardMaterial({ color: 0x2a6a90, transparent: true, opacity: 0.45, depthWrite: false }), 0, -6, -0.5, 0.01); LB.add(W.lsea);
    // engine lab
    const LE = new THREE.Group(); LE.position.set(...E); W.add(LE); W.eng = LE;
    LE.add(W.box(40, 0.4, 16, W.pbr('metal_plate', { rep: 4 }), 0, -0.2, 0, 0.02)); LE.add(W.box(16, 9, 6, new THREE.MeshStandardMaterial({ color: 0x3a6a4a, metalness: 0.5, roughness: 0.4 }), 0, 4.5, 0, 0.2));
    W.pist = []; for (let i = 0; i < 8; i++) { const p = W.cyl(0.8, 0.8, 1.6, W.mat.steel, -6.6 + i * 1.9, 9.6, 0, 16); LE.add(p); W.pist.push(p); }
    const shf = W.cyl(0.5, 0.5, 14, W.mat.steel, 15, 2.6, 0, 12); shf.rotation.z = Math.PI / 2; LE.add(shf);
    W.prp = new THREE.Group(); W.prp.position.set(22, 2.6, 0); LE.add(W.prp); W.prp.add(W.sph(0.9, W.mat.brass, 0, 0, 0)); for (let k = 0; k < 6; k++) { const b = W.box(0.3, 3.4, 1.4, W.mat.brass, 0, 0, 0, 0.2); b.geometry.translate(0, 2, 0); b.rotation.x = k * Math.PI / 3; b.rotation.y = 0.35; W.prp.add(b); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.lab.visible = xr && !s.eng; W.eng.visible = xr && !!s.eng;
    const atSea = t > LS[10] - 0.2; W.port.visible = !atSea;
    W.one.visible = t < LS[2]; W.doors.forEach((p, i) => p.rotation.y = (i ? -1 : 1) * 1.9 * eo(pr(t, 1.2, 3)));
    const hb = eo(pr(t, LS[2] - 0.2, LS[3] - 0.5)); W.hull.visible = t > LS[2] - 0.2; W.hull.scale.set(Math.max(0.01, hb), 1, 1);
    const cut = !!s.cut; W.hullSide.visible = !cut; W.hullSideT.visible = cut; W.deck.visible = !cut; W.holdF.visible = cut; W.sea.position.y = cut ? -4.2 : 0.2;
    W.cells.visible = t > LS[3] - 0.3 && t < LS[6];
    // number of boxes
    const below = NB * NR * 4, N = NB * NR * NT; let n = 0;
    if (t > LS[4] - 0.2) n = Math.floor(lerp(0, 40, pr(t, LS[4] - 0.2, LS[5])));
    if (t > LS[5]) n = Math.floor(lerp(40, below + 300, pr(t, LS[5], LS[6])));
    if (t > LS[6]) n = Math.floor(lerp(below + 300, N, pr(t, LS[6], LS[7] - 0.5)));
    W.boxes.count = Math.max(1, n); W.boxes.visible = n > 0;
    const heavy = t > LS[7] - 0.2 && t < LS[8]; const ca = W.boxes.instanceColor.array, c = new THREE.Color();
    if (heavy !== W._heavy) { W._heavy = heavy; W.order.forEach(([i, j, k], q) => { if (heavy) { c.set(j < 3 ? 0x8a2a22 : j < 6 ? 0xd88a2a : 0x8ad06a); ca[q * 3] = c.r; ca[q * 3 + 1] = c.g; ca[q * 3 + 2] = c.b; } else { ca[q * 3] = W.colRand[q * 3]; ca[q * 3 + 1] = W.colRand[q * 3 + 1]; ca[q * 3 + 2] = W.colRand[q * 3 + 2]; } }); W.boxes.instanceColor.needsUpdate = true; }
    W.tl.forEach((g, i) => { g.visible = t > LS[6] && t < LS[7]; g.rotation.y = Math.min(1, pr(t, Wt('twist', 6), Wt('twist', 6) + 0.8)) * Math.PI / 2; });
    // cranes cycle
    W.cranes.forEach(({ g, tr, cab, sp, cb }, ci) => { g.visible = t > LS[5] - 0.6; const on = t > LS[5] - 0.5 && t < LS[7]; const ph = ((t + ci * 1.4) % 4) / 4; let z, y, carry;
      if (ph < 0.25) { z = -27; y = lerp(36, 6.5, sm(ph / 0.25)); carry = false; } else if (ph < 0.45) { z = -27; y = lerp(6.5, 30, sm((ph - 0.25) / 0.2)); carry = true; } else if (ph < 0.7) { z = lerp(-27, cz(ci * 3 + 2), sm((ph - 0.45) / 0.25)); y = 30; carry = true; } else if (ph < 0.9) { z = cz(ci * 3 + 2); y = lerp(30, 17, sm((ph - 0.7) / 0.2)); carry = true; } else { z = cz(ci * 3 + 2); y = lerp(17, 36, (ph - 0.9) / 0.1); carry = false; }
      if (!on) { z = -10; y = 34; carry = false; } tr.position.z = z; sp.position.y = y - 3.2; cb.visible = carry; const len = Math.max(0.1, 38.4 - (y - 3.2)); cab.scale.y = len; cab.position.y = 38.4 - len / 2; });
    // ballast
    const bf = t > LS[8] ? sm(pr(t, LS[8], LS[8] + 2)) : 0; W.ballast.forEach(b => { b.scale.y = Math.max(0.05, bf); b.position.y = -5.8 + 1.5 * bf; }); W.sect.rotation.z = t > LS[8] ? Math.sin(t * 1.3) * 0.08 * (1 - bf * 0.85) : 0;
    W.prp.rotation.x = t * 3; W.pist.forEach((p, i) => p.position.y = 9.6 + Math.sin(t * 6 + i * 1.6) * 0.35);
    W.wake.forEach(f => fl(f, atSea, 10)); fl(W.prop, atSea, 10);
    W.crew.forEach(g => g.visible = t > LS[11] - 0.2);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-8, 7, -16], cam2: [-10, 6.6, -17], look: [-26, 4.5, -26], fov: 54, shadow: 40, focus: [-26, 4.5, -26] });
    const a1 = [-40, 3.2, -24], l1 = [20, 8, 0], c1 = rob(a1, l1, 8.5, 3);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] - 0.6, c1[1] + 0.2, c1[2] - 0.4], look: l1, fov: 56, shadow: 60, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [60, 50, 110], cam2: [50, 46, 100], look: [0, 2, 0], fov: 56, shadow: 200, focus: [0, 2, 0] });
    sh(L(3), L(4), { cam: [30, 30, 40], cam2: [26, 28, 36], look: [0, 2, 0], fov: 56, shadow: 120, focus: [0, 2, 0], cut: true });
    sh(L(4), L(5), { cam: [12, 22, 26], cam2: [8, 20, 22], look: [-10, 2, 0], fov: 54, shadow: 80, focus: [-10, 2, 0], cut: true });
    sh(L(5), L(6), { cam: [70, 26, 60], cam2: [62, 26, 54], look: [5, 18, -12], fov: 58, shadow: 200, focus: [5, 12, -10] });
    sh(L(6), L(7), { cam: [cx(9) + 9, cy(6) + 13, 27], cam2: [cx(9) + 7, cy(6) + 12, 24], look: [cx(9) + 2.9, cy(6) + 2.6, 2], fov: 50, shadow: 40, focus: [cx(9) + 2.9, cy(6) + 2.6, 2] });
    sh(L(7), L(8), { cam: [100, 26, 40], cam2: [94, 26, 36], look: [10, 12, 0], fov: 56, shadow: 200, focus: [10, 12, 0] });
    sh(L(8), L(9), { cam: [V[0], V[1] + 8, V[2] + 46], cam2: [V[0], V[1] + 8, V[2] + 42], look: [V[0], V[1] + 6, V[2]], fov: 54, shadow: 60, focus: [V[0], 6, V[2]], xray: true });
    const ae = [E[0] - 11, 0, E[2] + 8];
    sh(L(9), L(10), { cam: [E[0] + 2, E[1] + 10, E[2] + 42], cam2: [E[0] + 6, E[1] + 10, E[2] + 40], look: [E[0] + 7, E[1] + 4, E[2]], fov: 56, shadow: 60, focus: [E[0], 4, E[2]], xray: true, eng: true, robot: { at: ae, ry: face(ae, [E[0] - 16, 10, E[2] + 38]), anim: 'Idle' } });
    sh(L(10), L(11), { cam: [140, 80, 160], cam2: [130, 74, 150], look: [0, 6, 0], fov: 56, shadow: 260, focus: [0, 6, 0] });
    sh(L(11), L(12), { cam: [-36, 34, -30], cam2: [-38, 33, -27], look: [-52, 28, -6], fov: 54, shadow: 60, focus: [-50, 28, -6] });
    const aF = [-51, DK + 21.5, 15], lF = [40, 14, 0], cF = rob(aF, lF, 7, 2.2);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 1, cF[1] + 0.5, cF[2] + 1], look: lF, fov: 56, shadow: 100, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['box', 0, 'IT ALL CAME IN A BOX', 'n'], ['thousand', 1, '20,000 BOXES, ONE TRIP', 'n'], ['hull', 2, 'A 400 M STEEL HULL', 'n'], ['cells', 3, 'CELLS GUIDE EACH BOX', 'n'], ['blocks', 4, 'SAME SIZE, LIKE BLOCKS', 'ok'],
    ['cranes', 5, 'ONE BOX A MINUTE', 'n'], ['twist', 6, 'TWIST LOCKS HOLD THEM', 'ok'], ['heavy', 7, 'HEAVY BOTTOM, LIGHT TOP', 'p'], ['ballast', 8, 'BALLAST KEEPS IT STEADY', 'ok'], ['propeller', 9, 'ONE ENGINE, ONE PROPELLER', 'n'],
    ['slowly', 10, 'SLOW = LESS FUEL', 'n'], ['crew', 11, 'CREW OF ~25', 'ok'], ['container', 12, 'CONTAINER SHIP', 'ok']],
  pins: [],
}, AS);
