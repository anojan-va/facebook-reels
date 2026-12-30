// Large Hadron Collider — photoreal Three.js build reel (compressed). Countryside surface at y=0; ring tunnel (radius R) at y=RY underground, seen in x-ray shots.
// Lab at V (x-ray): hydrogen bottle, atom stripping, linear accelerator. Ring: concrete tunnel (torus), two beam pipes, blue dipole magnets, four detectors.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['alps_field', 'farmland_overcast'], tex: ['dirty_concrete', 'leafy_grass', 'metal_plate', 'white_plaster_02', 'corrugated_iron_02'], mod: ['shrub_03', 'boulder_01'] });
const R = 60, RY = -20, V = [0, 0, 600], NM = 72, cl = x => Math.max(0, Math.min(1, x));
const P = (a, r = R, y = RY) => [Math.cos(a) * r, y, Math.sin(a) * r];
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const DA = [0.35, 0.35 + Math.PI / 2, 0.35 + Math.PI, 0.35 + 1.5 * Math.PI];

reel({
  env: { hdri: 'alps_field', sunI: 3.2, envI: 1.0 }, ground: { tex: 'leafy_grass', rep: 6, radius: 400 },
  build(W) {
    const r = rngf(85);
    const conc = W.pbr('dirty_concrete', { rep: 2 }), white = W.pbr('white_plaster_02', { rep: 2 }), corr = W.pbr('corrugated_iron_02', { rep: 2, metal: 1, tint: '#c8ccd0' });
    const steel = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.85, roughness: 0.3 });
    // surface: lab buildings + fields
    W.surf = new THREE.Group(); W.add(W.surf);
    [[20, 14, 16, 8, 70, 0.2], [-14, 22, 20, 10, 58, -0.4], [50, -30, 14, 7, 12, 0.7]].forEach(([x, z, w, h, d, ry]) => { const b = W.box(w, h, d / 4, white, x, h / 2, z, 0.05); b.rotation.y = ry; W.surf.add(b); });
    DA.forEach(a => { const p = P(a); const b = W.box(12, 10, 12, white, p[0], 5, p[2], 0.05); W.surf.add(b); const sh = W.cyl(3, 3, 0.4, conc, p[0] + 8, 0.2, p[2], 24); W.surf.add(sh); });
    for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = 20 + r() * 200; W.surf.add(W.place('shrub_03', Math.cos(a) * d, Math.sin(a) * d, 3 + r() * 3, r() * 6) || new THREE.Group()); }
    W.ringGlow = new THREE.Mesh(new THREE.TorusGeometry(R, 0.6, 8, 256), new THREE.MeshBasicMaterial({ color: 0x5ac8ff, transparent: true, opacity: 0.85 })); W.ringGlow.rotation.x = -Math.PI / 2; W.ringGlow.position.y = 0.3; W.add(W.ringGlow);
    // ---- underground ring ----
    W.ring = new THREE.Group(); W.add(W.ring);
    W.tun = new THREE.Mesh(new THREE.TorusGeometry(R, 2.0, 16, 400), new THREE.MeshStandardMaterial({ color: 0xcfcfc8, roughness: 0.85, side: THREE.DoubleSide, transparent: true, opacity: 1 })); W.tun.rotation.x = -Math.PI / 2; W.tun.position.y = RY; W.ring.add(W.tun);
    W.floor = new THREE.Mesh(new THREE.RingGeometry(R - 1.8, R + 1.8, 256), new THREE.MeshStandardMaterial({ color: 0x8a8a86, roughness: 0.9, side: THREE.DoubleSide })); W.floor.rotation.x = -Math.PI / 2; W.floor.position.y = RY - 1.2; W.ring.add(W.floor);
    W.pipes = [-0.3, 0.3].map(dr => { const m = new THREE.Mesh(new THREE.TorusGeometry(R + dr, 0.12, 8, 400), steel); m.rotation.x = -Math.PI / 2; m.position.y = RY; W.ring.add(m); return m; });
    W.mag = []; for (let i = 0; i < NM; i++) { const a = (i + 0.5) / NM * Math.PI * 2, p = P(a), L = 2 * Math.PI * R / NM * 0.78; const m = W.cyl(0.55, 0.55, L, new THREE.MeshStandardMaterial({ color: 0x2a5ab8, metalness: 0.4, roughness: 0.35 }), 0, 0, 0, 20); m.rotation.set(Math.PI / 2, 0, 0); const g = new THREE.Group(); g.add(m); g.position.set(p[0], RY, p[2]); g.rotation.y = -a; W.ring.add(g); W.mag.push(g); }
    W.lamps = [...Array(10)].map((_, i) => { const a = -0.15 + i * 0.07, p = P(a, R + 1.2, RY + 1.6); const l = new THREE.PointLight(0xfff4e0, 30, 14, 2); l.position.set(...p); W.ring.add(l); return l; });
    // air molecules inside the pipe (vacuum), protons
    W.air = [...Array(50)].map(() => { const m = W.sph(0.05, new THREE.MeshBasicMaterial({ color: 0xcccccc }), 0, 0, 0); m.userData = { a: -0.02 + r() * 0.16, dr: (r() < 0.5 ? -0.3 : 0.3) + (r() - 0.5) * 0.14, dy: (r() - 0.5) * 0.14 }; W.ring.add(m); return m; });
    W.beams = [0, 1].map(b => [...Array(24)].map((_, i) => { const m = W.sph(0.11, new THREE.MeshBasicMaterial({ color: b ? new THREE.Color(1.6, 0.4, 0.3) : new THREE.Color(0.4, 0.9, 2.0) }), 0, 0, 0); m.userData = { b, ph: i / 24 }; W.ring.add(m); return m; }));
    // detectors
    W.det = DA.map((a, i) => { const g = new THREE.Group(); const p = P(a); g.position.set(p[0], RY, p[2]); g.rotation.y = -a; W.ring.add(g); const s = i % 2 ? 0.7 : 1;
      const cav = new THREE.Mesh(new THREE.SphereGeometry(14 * s, 24, 16), new THREE.MeshStandardMaterial({ color: 0x9a9a96, roughness: 0.95, side: THREE.BackSide })); g.add(cav);
      const outer = W.cyl(7 * s, 7 * s, 12 * s, new THREE.MeshStandardMaterial({ color: [0xc8302a, 0x8a8a90, 0x2a6ab0, 0xd8a020][i], metalness: 0.5, roughness: 0.4 }), 0, 0, 0, 8); outer.rotation.x = Math.PI / 2; g.add(outer);
      for (let k = 0; k < 3; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry((5.5 - k * 1.5) * s, 0.35 * s, 8, 8), new THREE.MeshStandardMaterial({ color: [0xd8d8d0, 0xe8b81a, 0x5a5a60][k], metalness: 0.7, roughness: 0.3 })); ring.position.z = 6.05 * s; g.add(ring); }
      const core = W.cyl(1.2 * s, 1.2 * s, 12.2 * s, new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0, 0, 16); core.rotation.x = Math.PI / 2; g.add(core);
      g.userData.burst = [...Array(30)].map(() => { const len = (2 + r() * 6) * s, m = W.box(0.06, len, 0.06, new THREE.MeshBasicMaterial({ color: [0xffe060, 0x60ff90, 0xff70d0, 0x70d0ff][Math.floor(r() * 4)] }), 0, 0, 0, 0.001); const d = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); m.position.copy(d.clone().multiplyScalar(len / 2 + 0.3)); m.userData.d = d; m.userData.len = len; g.add(m); return m; });
      g.userData.flash = W.sph(0.8 * s, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1.6) }), 0, 0, 0); g.add(g.userData.flash); g.userData.outer = outer; return g; });
    // ---- lab (x-ray) ----
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    LB.add(W.box(30, 0.4, 14, new THREE.MeshStandardMaterial({ color: 0x4a4e54, roughness: 0.6 }), 0, -0.2, 0, 0.02));
    W.bottle = new THREE.Group(); LB.add(W.bottle); W.bottle.position.set(-9, 0, 0); W.bottle.add(W.cyl(0.9, 0.9, 4.2, new THREE.MeshStandardMaterial({ color: 0xc8202a, metalness: 0.5, roughness: 0.3 }), 0, 2.1, 0, 32)); W.bottle.add(W.sph(0.9, new THREE.MeshStandardMaterial({ color: 0xc8202a, metalness: 0.5, roughness: 0.3 }), 0, 4.2, 0)); W.bottle.add(W.cyl(0.25, 0.25, 0.8, steel, 0, 5.3, 0, 16));
    W.bottle.add(W.tube([[0, 5.6, 0], [1.5, 6, 0], [4, 3.2, 0], [6, 3.2, 0]], 0.08, steel));
    W.prot = W.sph(0.5, new THREE.MeshStandardMaterial({ color: 0xff4a3a, emissive: 0x501008, roughness: 0.3 }), -3, 3.2, 0); LB.add(W.prot);
    W.elec = W.sph(0.18, new THREE.MeshStandardMaterial({ color: 0x3a8aff, emissive: 0x0a2a80 }), 0, 0, 0); LB.add(W.elec);
    W.orbit = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.02, 6, 64), new THREE.MeshBasicMaterial({ color: 0x7ab0ff, transparent: true, opacity: 0.5 })); W.orbit.position.set(-3, 3.2, 0); LB.add(W.orbit);
    W.linac = new THREE.Group(); LB.add(W.linac); W.linac.add(W.cyl(0.35, 0.35, 22, steel, 0, 0, 0, 16)); W.linac.children[0].rotation.z = Math.PI / 2; W.linac.position.set(8, 3.2, 0);
    W.cav = [...Array(9)].map((_, i) => { const m = W.cyl(0.9, 0.9, 1, new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.9, roughness: 0.3, emissive: 0x000000 }), -8 + i * 2.2, 0, 0, 24); m.rotation.z = Math.PI / 2; W.linac.add(m); return m; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, labOn = !!s.lab;
    W.surf.visible = !xr; W.ring.visible = xr && !labOn; W.lab.visible = labOn;
    W.ringGlow.visible = !xr && t > LS[12] - 0.3; W.ringGlow.material.opacity = 0.85 * eo(pr(t, LS[12] - 0.3, Wt('built', 12)));
    // ring build (line 4): tunnel drawn around
    const rk = sm(pr(t, Wt('ring', 4) - 0.4, Wt('underground', 4) + 0.4)); const draw = (m, k) => { m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * k / 6) * 6); };
    draw(W.tun, t < LS[5] ? rk : 1); draw(W.floor, t < LS[5] ? rk : 1);
    W.tun.material.opacity = s.see ? 0.22 : 1; W.tun.material.depthWrite = !s.see;
    W.pipes.forEach(m => { m.visible = t > Wt('pipe', 5) - 0.6; });
    const mk = pr(t, Wt('magnets', 6) - 0.8, Wt('magnets', 6) + 1.2); W.mag.forEach((g, i) => { g.visible = t > LS[6] - 0.2 && (i / NM < mk * 1.0 + 0.0 || t > LS[7]); });
    const cold = sm(pr(t, Wt('cooled', 7) - 0.4, Wt('cooled', 7) + 1.6)); W.mag.forEach(g => { const m = g.children[0].material; m.color.setRGB(lerp(0.16, 0.7, cold), lerp(0.35, 0.86, cold), lerp(0.72, 1, cold)); m.emissive.setRGB(0.05 * cold, 0.12 * cold, 0.2 * cold); });
    W.det.forEach(g => { g.visible = t > Wt('detectors', 10) - 1.2 || t > LS[9] - 0.3; });
    // air molecules vanish (line 5)
    const vac = pr(t, Wt('emptied', 5) - 0.2, Wt('emptied', 5) + 1.6); W.air.forEach((m, i) => { const u = m.userData, p = P(u.a + Math.sin(t * 3 + i) * 0.003, R + u.dr, RY + u.dy); m.position.set(...p); m.visible = t > LS[5] - 0.2 && i / W.air.length > vac; });
    // beams
    const b0On = t > Wt('bend', 6) - 0.6, b1On = t > Wt('beams', 8) - 0.5, sp = lerp(0.25, 1.4, pr(t, LS[6], LS[8]));
    W.beams.forEach(arr => arr.forEach(m => { const u = m.userData; const a = u.b ? -(t * sp + u.ph * 6.283) : t * sp + u.ph * 6.283; m.position.set(...P(a, R + (u.b ? 0.3 : -0.3))); m.visible = u.b ? b1On : b0On; }));
    // collisions (line 9 onwards), Higgs (line 11)
    const higgs = t > Wt('higgs', 11) - 0.5 && t < LS[12];
    W.det.forEach((g, i) => { const on = t > Wt('crash', 9) - 0.3 && t < LS[12] - 0.2; const ph = ((t * 1.3 + i * 0.37) % 1); const k = higgs && i === 0 ? 1 : (ph < 0.45 ? ph / 0.45 : 0);
      g.userData.burst.forEach(m => { m.visible = on && k > 0; m.scale.y = Math.max(0.01, k); m.position.copy(m.userData.d.clone().multiplyScalar(m.userData.len * k / 2 + 0.3)); });
      g.userData.flash.visible = on && k > 0 && k < 0.35 || (higgs && i === 0); g.userData.flash.scale.setScalar(higgs && i === 0 ? 1.6 + Math.sin(t * 12) * 0.3 : 1);
      g.userData.outer.visible = !s.cutDet; });
    // lab: atom stripping (line 2), linac push (line 3)
    const strip = sm(pr(t, Wt('strips', 2) - 0.2, Wt('protons', 2))); const ea = t * 5;
    W.elec.position.set(-3 + Math.cos(ea) * 1.6 + strip * 5, 3.2 + Math.sin(ea) * 1.6 * (1 - strip) + strip * 3, strip * 2); W.elec.visible = strip < 0.98; W.orbit.visible = strip < 0.2;
    const push = pr(t, Wt('push', 3) - 0.3, LS[4] - 0.2); W.prot.position.set(-3 + 22 * push * push, 3.2, 0);
    W.cav.forEach((m, i) => { const x = -8 + i * 2.2 + 8; const near = Math.abs(W.prot.position.x - x) < 1.4 && t > LS[3]; m.material.emissive.setRGB(near ? 0.6 : 0, near ? 0.3 : 0, near ? 0.05 : 0); });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [120, 50, 160], cam2: [100, 44, 140], look: [0, 0, 0], fov: 56, shadow: 200, focus: [0, 0, 0] });
    const c1 = [34, 2.6, 118], l1 = [0, 6, 0], a1 = [30.6, 0, 106.5];
    sh(L(1), L(2), { cam: c1, cam2: [33, 2.8, 115], look: l1, fov: 52, shadow: 40, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [V[0] - 5, V[1] + 5, V[2] + 15], cam2: [V[0] - 5, V[1] + 4.6, V[2] + 13], look: [V[0] - 5, V[1] + 3.4, V[2]], fov: 50, shadow: 20, focus: [V[0] - 5, 3, V[2]], xray: true, lab: true });
    sh(L(3), L(4), { cam: [V[0] + 10, V[1] + 8, V[2] + 22], cam2: [V[0] + 8, V[1] + 7, V[2] + 20], look: [V[0] + 6, V[1] + 3, V[2]], fov: 52, shadow: 30, focus: [V[0] + 4, 3, V[2]], xray: true, lab: true });
    sh(L(4), L(5), { cam: [30, 150, 170], cam2: [24, 140, 150], look: [0, RY, 0], fov: 54, shadow: 200, focus: [0, RY, 0], xray: true });
    const a5 = 0.05, cp = P(a5, R + 1.0, RY + 0.7), lp = P(a5 + 0.12, R - 0.2, RY);
    sh(L(5), L(6), { cam: cp, cam2: P(a5 + 0.02, R + 1.0, RY + 0.7), look: lp, look2: P(a5 + 0.14, R - 0.2, RY), fov: 56, shadow: 20, focus: P(a5 + 0.06), xray: true });
    sh(L(6), L(7), { cam: P(0.1, R - 1.3, RY + 1.1), cam2: P(0.12, R - 1.3, RY + 1.1), look: P(0.22, R + 0.2, RY), fov: 56, shadow: 20, focus: P(0.15), xray: true });
    sh(L(7), L(8), { cam: P(-0.02, R - 1.3, RY + 1.2), cam2: P(0, R - 1.3, RY + 1.1), look: P(0.1, R + 0.2, RY - 0.2), fov: 54, shadow: 20, focus: P(0.05), xray: true });
    sh(L(8), L(9), { cam: [0, 110, 120], cam2: [0, 100, 100], look: [0, RY, 0], fov: 54, shadow: 200, focus: [0, RY, 0], xray: true, see: true });
    const d0 = P(DA[0]), dOut = P(DA[0] - 0.42, R + 22, RY + 6);
    sh(L(9), L(10), { cam: dOut, cam2: P(DA[0] - 0.38, R + 20, RY + 5), look: d0, fov: 54, shadow: 40, focus: d0, xray: true, see: true });
    sh(L(10), L(11), { cam: P(DA[0] + 0.3, R + 22, RY + 2), cam2: P(DA[0] + 0.27, R + 22, RY + 4), look: [d0[0], RY + 2, d0[2]], fov: 56, shadow: 40, focus: d0, xray: true, see: true });
    sh(L(11), L(12), { cam: P(DA[0] - 0.16, R + 3, RY + 2), cam2: P(DA[0] - 0.145, R + 3, RY + 2), look: d0, fov: 52, shadow: 30, focus: d0, xray: true, see: true, cutDet: true });
    const cF = [46, 5, 132], lF = [0, 2, 0], aF = [41, 0, 117.5];
    sh(L(12), D + 1, { cam: cF, cam2: [50, 9, 142], look: lF, fov: 56, shadow: 200, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['atoms', 0, 'SMALLER THAN ATOMS', 'p'], ['light', 1, 'NEAR THE SPEED OF LIGHT', 'n'], ['protons', 2, 'BARE PROTONS', 'n'], ['push', 3, 'ELECTRIC PUSH', 'n'], ['seven', 4, '27 KM RING, 100 M DOWN', 'n'],
    ['emptier', 5, 'EMPTIER THAN SPACE', 'ok'], ['magnets', 6, 'MAGNETS BEND THE BEAM', 'n'], ['seventy', 7, '−271 °C', 'ok'], ['eleven', 8, '11,000 LAPS A SECOND', 'ok'], ['crash', 9, 'COLLISIONS', 'p'],
    ['detectors', 10, 'GIANT DETECTORS', 'n'], ['higgs', 11, 'HIGGS BOSON', 'ok'], ['collider', 12, 'LARGE HADRON COLLIDER', 'ok']],
  pins: [],
}, AS);
