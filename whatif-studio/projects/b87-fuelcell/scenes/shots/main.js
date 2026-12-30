// Hydrogen fuel cell car — photoreal Three.js build reel. Parking lot; car at the origin pointing +x (4.6 × 1.8 m). See-through shots fade the body.
// Lab at V (x-ray): one cell in cross-section — anode | membrane | cathode, wire over the top with a bulb; H2, protons, electrons, O2 and water animate.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['asphalt_02', 'dirty_concrete', 'white_plaster_02', 'metal_plate', 'brick_wall_02'], mod: ['shrub_03', 'potted_plant_02', 'planter_box_01'] });
const V = [0, 0, 600], cl = x => Math.max(0, Math.min(1, x));
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const wireP = [[-1.3, 2.8], [-1.3, 6.4], [1.3, 6.4], [1.3, 2.8]];
const along = (pts, k) => { const segs = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(l); tot += l; } let d = k * tot; for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const f = d / segs[i]; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } d -= segs[i]; } return pts[pts.length - 1]; };

reel({
  env: { hdri: 'dry_meadow', sunI: 3.4, envI: 1.0 }, ground: { tex: 'asphalt_02', rep: 3, radius: 80, tint: '#cfcfcf' },
  build(W) {
    const r = rngf(87);
    // lot: lines, building, charger post, kerb
    for (let i = -3; i <= 3; i++) W.add(W.box(0.12, 0.01, 5, new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.6 }), i * 3, 0.01, -0.5, 0.001));
    W.add(W.box(40, 8, 6, W.pbr('brick_wall_02', { rep: 2 }), 0, 4, -9, 0.05)); W.add(W.box(40, 0.25, 1, W.pbr('dirty_concrete', { rep: 2 }), 0, 0.12, -5.5, 0.02));
    W.post = new THREE.Group(); W.post.position.set(-1.6, 0, -3.4); W.add(W.post); W.post.add(W.box(0.45, 1.5, 0.3, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4 }), 0, 0.75, 0, 0.04));
    W.post.add(W.box(0.32, 0.5, 0.02, new THREE.MeshStandardMaterial({ color: 0x101418 }), 0, 1.1, 0.16, 0.01)); W.bar = W.box(0.24, 0.08, 0.02, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.6, 0.4) }), 0, 0.9, 0.175, 0.001); W.post.add(W.bar);
    W.cable = W.add(W.tube([[-1.6, 0.9, -3.25], [-1.8, 0.2, -2.2], [-1.6, 0.7, -0.95]], 0.025, new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 })));
    for (let i = 0; i < 6; i++) W.place(i % 2 ? 'planter_box_01' : 'potted_plant_02', -12 + i * 5, -5.8, 1, 0);
    // ---- car ----
    const CAR = new THREE.Group(); W.add(CAR); W.car = CAR;
    W.paint = new THREE.MeshPhysicalMaterial({ color: 0x2a4e8a, metalness: 0.6, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 1 });
    W.glass = new THREE.MeshPhysicalMaterial({ color: 0x1a2028, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.85 });
    W.body = new THREE.Group(); CAR.add(W.body);
    W.body.add(W.box(4.6, 0.62, 1.8, W.paint, 0, 0.62, 0, 0.18)); W.body.add(W.box(1.2, 0.22, 1.7, W.paint, 1.65, 0.98, 0, 0.1));
    const cab = W.box(2.5, 0.62, 1.62, W.glass, -0.35, 1.22, 0, 0.22); W.body.add(cab); W.body.add(W.box(2.3, 0.06, 1.5, W.paint, -0.45, 1.55, 0, 0.03));
    [[2.25, 0.62, 0.62], [2.25, 0.62, -0.62]].forEach(([x, y, z]) => W.body.add(W.box(0.05, 0.12, 0.34, new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 2, 1.8) }), x + 0.06, y + 0.12, z, 0.01)));
    [[-2.25, 0.7, 0.6], [-2.25, 0.7, -0.6]].forEach(([x, y, z]) => W.body.add(W.box(0.05, 0.1, 0.3, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 0.1, 0.1) }), x - 0.06, y, z, 0.01)));
    W.wheels = []; [[1.45, 0.86], [1.45, -0.86], [-1.45, 0.86], [-1.45, -0.86]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0.34, z); g.add(W.cyl(0.34, 0.34, 0.24, new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 }), 0, 0, 0, 28)); g.add(W.cyl(0.22, 0.22, 0.25, new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.9, roughness: 0.25 }), 0, 0, 0, 10)); g.children.forEach(m => m.rotation.x = Math.PI / 2); CAR.add(g); W.wheels.push(g); });
    W.exh = W.cyl(0.04, 0.04, 0.2, new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 0.9 }), -2.35, 0.28, 0.5, 12); W.exh.rotation.z = Math.PI / 2; CAR.add(W.exh);
    // internals
    const cf = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.3, roughness: 0.35 });
    W.tanks = [[0.1, 0.48, 0, 1.7, 0.17, 'x'], [-1.05, 0.55, 0, 1.3, 0.22, 'z']].map(([x, y, z, l, rr, ax]) => { const g = new THREE.Group(); g.position.set(x, y, z); const c = W.cyl(rr, rr, l, cf, 0, 0, 0, 24); g.add(c); [-1, 1].forEach(s => g.add(W.sph(rr, cf, 0, s * l / 2, 0))); if (ax === 'x') g.rotation.z = Math.PI / 2; else g.rotation.x = Math.PI / 2; CAR.add(g); return g; });
    W.stack = new THREE.Group(); W.stack.position.set(1.55, 0.72, 0); CAR.add(W.stack); for (let i = 0; i < 16; i++) W.stack.add(W.box(0.03, 0.34, 0.7, new THREE.MeshStandardMaterial({ color: i % 2 ? 0x5a5a60 : 0xd8b030, metalness: 0.6, roughness: 0.4 }), -0.24 + i * 0.032, 0, 0, 0.002)); W.stack.add(W.box(0.06, 0.4, 0.76, new THREE.MeshStandardMaterial({ color: 0x8a8a90, metalness: 0.7 }), -0.29, 0, 0, 0.01)); W.stack.add(W.box(0.06, 0.4, 0.76, new THREE.MeshStandardMaterial({ color: 0x8a8a90, metalness: 0.7 }), 0.27, 0, 0, 0.01));
    W.motor = W.cyl(0.2, 0.2, 0.5, new THREE.MeshStandardMaterial({ color: 0x8a5a2a, metalness: 0.8, roughness: 0.3, emissive: 0x000000 }), -1.45, 0.34, 0, 20); W.motor.rotation.x = Math.PI / 2; CAR.add(W.motor);
    W.batt = W.box(0.5, 0.18, 0.7, new THREE.MeshStandardMaterial({ color: 0x3a8a4a, metalness: 0.3, roughness: 0.4, emissive: 0x000000 }), -1.7, 0.95, 0, 0.02); CAR.add(W.batt);
    W.h2f = W.add(W.flow([[0.95, 0.5, 0], [1.2, 0.55, 0], [1.3, 0.72, 0]], '#9fd4ff', 0.03, 3)); CAR.add(W.h2f);
    W.ef = [W.flow([[1.3, 0.9, 0.2], [0, 0.95, 0.4], [-1.4, 0.5, 0.2]], '#ffd84a', 0.03, 3), W.flow([[-1.7, 0.85, -0.2], [-1.6, 0.6, -0.2], [-1.45, 0.45, -0.1]], '#7aff8a', 0.03, 3)]; W.ef.forEach(f => CAR.add(f));
    W.drips = [...Array(10)].map(() => { const m = W.sph(0.022, new THREE.MeshStandardMaterial({ color: 0xcfefff, roughness: 0.02, transparent: true, opacity: 0.9 }), 0, 0, 0); m.userData.ph = r(); CAR.add(m); return m; });
    W.vap = W.smoke(-2.55, 0.3, 0.5, 0.07, 6, 0xeef4f8, 5);
    // ---- lab ----
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.xray = [LB];
    LB.add(W.box(16, 0.3, 6, new THREE.MeshStandardMaterial({ color: 0x40444a, roughness: 0.7 }), 0, -0.15, 0, 0.02));
    LB.add(W.box(0.36, 5, 4, new THREE.MeshStandardMaterial({ color: 0xe8d890, roughness: 0.3, transparent: true, opacity: 0.75 }), 0, 2.6, 0, 0.02));
    W.pt = [-1, 1].map(s => { const m = W.box(0.16, 5, 4.05, new THREE.MeshStandardMaterial({ color: 0x5a5c60, metalness: 0.9, roughness: 0.3 }), s * 0.28, 2.6, 0, 0.01); LB.add(m); return m; });
    [-1, 1].forEach(s => LB.add(W.box(0.2, 5.2, 4.2, new THREE.MeshStandardMaterial({ color: 0x3a3a40, metalness: 0.6, roughness: 0.4 }), s * 4.6, 2.6, 0, 0.02)));
    const wm = new THREE.MeshStandardMaterial({ color: 0xc87a3a, metalness: 0.9, roughness: 0.3 }); W.wire = new THREE.Group(); LB.add(W.wire); for (let i = 0; i < 3; i++) { const a = wireP[i], b = wireP[i + 1]; W.wire.add(W.line([a[0], a[1], 1.2], [b[0], b[1], 1.2], 0.06, wm)); }
    W.bulb = W.sph(0.4, new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0x000000, roughness: 0.2 }), 0, 6.4, 1.2); LB.add(W.bulb); W.bulbL = new THREE.PointLight(0xffe0a0, 0, 10); W.bulbL.position.set(0, 6.4, 2); LB.add(W.bulbL);
    const mk = (rad, col, emi) => W.sph(rad, new THREE.MeshStandardMaterial({ color: col, emissive: emi || 0, roughness: 0.3 }), 0, 0, 0);
    W.trk = [...Array(10)].map((_, i) => { const o = { ph: i / 10, y: 0.9 + (i % 5) * 0.85, z: (i % 2 ? -0.8 : 0.8) };
      o.h = [mk(0.18, 0xf4f4f4), mk(0.18, 0xf4f4f4)]; o.p = [mk(0.16, 0xff8a3a, 0x401800), mk(0.16, 0xff8a3a, 0x401800)]; o.e = [mk(0.09, 0x3a8aff, 0x0a2a90), mk(0.09, 0x3a8aff, 0x0a2a90)]; o.o = mk(0.26, 0xe02020); o.w = [mk(0.26, 0x2a7ae0), mk(0.14, 0xf4f4f4), mk(0.14, 0xf4f4f4)];
      [...o.h, ...o.p, ...o.e, o.o, ...o.w].forEach(m => LB.add(m)); return o; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const see = !!s.see; W.paint.opacity = see ? 0.18 : 1; W.paint.depthWrite = !see; W.glass.opacity = see ? 0.15 : 0.85;
    // car moves in line 11
    const drive = sm(pr(t, LS[11] + 0.3, LS[12] - 0.2)); W.car.position.x = t > LS[12] - 0.2 ? 0 : 26 * drive * drive; W.wheels.forEach(g => g.rotation.z = -W.car.position.x / 0.34);
    // charger (line 1)
    const ch = pr(t, LS[1], LS[2]); W.post.visible = W.cable.visible = t > LS[1] - 0.2 && t < LS[2]; W.bar.scale.x = Math.max(0.05, 0.08 + ch * 0.25); W.bar.position.x = -0.12 + 0.12 * W.bar.scale.x;
    // internals
    W.tanks.forEach((g, i) => { const k = eo(pr(t, Wt('tanks', 2) - 0.6 + i * 0.4, Wt('tanks', 2) + 0.3 + i * 0.4)); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)); });
    const sk = eo(pr(t, Wt('stack', 3) - 0.6, Wt('stack', 3) + 0.6)); W.stack.visible = sk > 0.01; W.stack.scale.set(1, Math.max(0.01, sk), 1);
    fl(W.h2f, t > Wt('flows', 3) - 0.4, 2);
    const mot = t > Wt('motor', 10) - 0.5; W.motor.visible = t > LS[10] - 0.3; W.motor.material.emissive.setRGB(mot ? 0.4 : 0, mot ? 0.25 : 0, 0); W.batt.visible = t > Wt('battery', 10) - 0.6; W.batt.material.emissive.setRGB(0, t > Wt('battery', 10) ? 0.35 : 0, 0);
    fl(W.ef[0], mot && t < LS[11], 3); fl(W.ef[1], t > Wt('speeding', 10) - 0.3 && t < LS[11], 3);
    // exhaust water (line 9 onwards)
    const wOn = t > Wt('drips', 9) - 1.2; W.drips.forEach(m => { const f = (t * 0.9 + m.userData.ph) % 1; m.visible = wOn; m.position.set(-2.47 - f * 0.05, 0.27 - f * 0.27, 0.5); }); W.vap.visible = false;
    // lab
    const st = [LS[4] + 1.5, Wt('splits', 5) - 0.3, Wt('pass', 6) - 0.3, Wt('electrons', 7) - 0.3, Wt('oxygen', 8) - 0.3, Wt('water', 9) - 0.6];
    const on = i => t > st[i];
    W.pt.forEach(m => { m.material.emissive = new THREE.Color(t > Wt('platinum', 4) - 0.3 ? 0x202428 : 0); });
    W.wire.visible = t > LS[7] - 0.2; W.bulb.visible = W.wire.visible; const lit = on(3); W.bulb.material.emissive.setRGB(lit ? 1.4 : 0, lit ? 1.1 : 0, lit ? 0.5 : 0); W.bulbL.intensity = lit ? 25 : 0;
    W.trk.forEach(o => { const f = (t * 0.16 + o.ph) % 1, y = o.y, z = o.z; const hide = a => a.forEach(m => m.visible = false); hide([...o.h, ...o.p, ...o.e, o.o, ...o.w]);
      if (t < LS[4] - 0.2) return;
      if (f < 0.3 || !on(1)) { const k = on(1) ? f / 0.3 : (f % 0.3) / 0.3; const x = lerp(-4.3, -0.55, k); o.h[0].position.set(x, y + 0.13, z); o.h[1].position.set(x, y - 0.13, z); o.h.forEach(m => m.visible = true); return; }
      // split: protons and electrons
      const k2 = (f - 0.3) / 0.7; // 0..1 over the rest of the cycle
      const pk = on(2) ? cl(k2 / 0.35) : 0; o.p[0].position.set(lerp(-0.5, 0.75, pk), y + 0.15, z); o.p[1].position.set(lerp(-0.5, 0.75, pk), y - 0.15, z);
      const ek = on(3) ? cl(k2 / 0.6) : 0; const ep = along(wireP, ek); const eoff = ek > 0 ? 0 : 0.35; o.e[0].position.set(ep[0] - (ek ? 0 : 0.75) - eoff, ek ? ep[1] : y + 0.3, 1.2 * (ek ? 1 : 0) + (ek ? 0 : z)); o.e[1].position.set(o.e[0].position.x - (ek ? 0 : 0.3), ek ? ep[1] - 0.25 : y - 0.3, o.e[0].position.z);
      const joined = on(5) && k2 > 0.7; o.p.forEach(m => m.visible = !joined); o.e.forEach(m => m.visible = !joined && !(ek >= 1));
      if (on(4) && k2 > 0.35 && !joined) { const ok = cl((k2 - 0.35) / 0.35); o.o.position.set(lerp(4.3, 1.0, ok), y, z); o.o.visible = true; }
      if (joined) { const wk = (k2 - 0.7) / 0.3; const x = lerp(1.0, 4.2, wk), yy = lerp(y, 0.5, wk); o.w[0].position.set(x, yy, z); o.w[1].position.set(x - 0.22, yy + 0.18, z); o.w[2].position.set(x + 0.22, yy + 0.18, z); o.w.forEach(m => m.visible = true); } });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    const c0 = [6.5, 1.6, 6.8], l0 = [0, 0.8, 0], a0 = [2.9, 0, 3.2];
    sh(0, L(1), { cam: c0, cam2: [6.2, 1.55, 6.4], look: l0, fov: 50, shadow: 12, focus: [1.5, 0.5, 1.5], robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [0.4, 1.3, -1.25], cam2: [0.2, 1.3, -1.35], look: [-1.6, 0.9, -3.3], fov: 48, shadow: 8, focus: [-1.6, 0.8, -3] });
    sh(L(2), L(3), { cam: [2.6, 2.6, 4.2], cam2: [2.2, 2.4, 3.7], look: [-0.4, 0.5, 0], fov: 50, shadow: 8, focus: [-0.4, 0.5, 0], see: true });
    sh(L(3), L(4), { cam: [3.6, 1.6, 2.4], cam2: [3.3, 1.5, 2.1], look: [1.4, 0.65, 0], fov: 46, shadow: 6, focus: [1.5, 0.7, 0], see: true });
    sh(L(4), L(5), { cam: [V[0], V[1] + 3.4, V[2] + 17], cam2: [V[0], V[1] + 3.2, V[2] + 15], look: [V[0], V[1] + 3, V[2]], fov: 50, shadow: 12, focus: [V[0], 3, V[2]], xray: true });
    sh(L(5), L(7), { cam: [V[0] - 1.6, V[1] + 3.2, V[2] + 10.5], cam2: [V[0] - 1.2, V[1] + 3.2, V[2] + 9.6], look: [V[0] - 1.2, V[1] + 3, V[2]], fov: 50, shadow: 12, focus: [V[0] - 1, 3, V[2]], xray: true });
    sh(L(7), L(8), { cam: [V[0], V[1] + 4.4, V[2] + 15], cam2: [V[0], V[1] + 4.6, V[2] + 13.5], look: [V[0], V[1] + 4, V[2]], fov: 50, shadow: 12, focus: [V[0], 4, V[2]], xray: true });
    sh(L(8), L(9), { cam: [V[0] + 1.6, V[1] + 3.2, V[2] + 10.5], cam2: [V[0] + 1.2, V[1] + 3.2, V[2] + 9.6], look: [V[0] + 1.6, V[1] + 3, V[2]], fov: 50, shadow: 12, focus: [V[0] + 1.5, 3, V[2]], xray: true });
    sh(L(9), L(10), { cam: [-4.2, 0.55, 1.9], cam2: [-3.9, 0.5, 1.6], look: [-2.45, 0.32, 0.5], fov: 42, shadow: 5, focus: [-2.45, 0.3, 0.5] });
    sh(L(10), L(11), { cam: [-3.6, 2.6, 4.8], cam2: [-3.2, 2.4, 4.4], look: [-0.6, 0.6, 0], fov: 50, shadow: 8, focus: [-0.8, 0.6, 0], see: true });
    sh(L(11), L(12), { cam: [-3, 1.4, 7.5], cam2: [6, 1.6, 8.5], look: [0, 0.7, 0], look2: [20, 0.7, 0], fov: 50, shadow: 30, focus: [10, 0.5, 0] });
    const cF = [6.8, 1.7, 7.4], lF = [0, 0.8, 0], aF = [3.1, 0, 3.5];
    sh(L(12), D + 1, { cam: cF, cam2: [7.6, 2, 8.4], look: lF, fov: 50, shadow: 14, focus: [1.5, 0.5, 1.5], robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['smoke', 0, 'ZERO SMOKE', 'p'], ['charge', 1, 'BATTERIES: SLOW TO CHARGE', 'p'], ['carbon', 2, 'CARBON FIBRE H₂ TANKS', 'n'], ['stack', 3, 'STACK OF THIN CELLS', 'n'], ['platinum', 4, 'PLASTIC SHEET + PLATINUM', 'n'],
    ['splits', 5, 'H₂ → PROTONS + ELECTRONS', 'n'], ['pass', 6, 'ONLY PROTONS PASS', 'ok'], ['electricity', 7, 'ELECTRON FLOW = ELECTRICITY', 'ok'], ['oxygen', 8, 'OXYGEN FROM THE AIR', 'n'], ['water', 9, 'ONLY WATER COMES OUT', 'ok'],
    ['motor', 10, 'ELECTRIC MOTOR + SMALL BATTERY', 'n'], ['five', 11, '5 MIN FILL, ~500 KM', 'ok'], ['hydrogen', 12, 'HYDROGEN FUEL CELL CAR', 'ok']],
  pins: [],
}, AS);
