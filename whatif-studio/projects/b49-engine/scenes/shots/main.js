// Car engine — photoreal Three.js build reel. Engine group E at (0, 1.5, 0), scale S. Local units: cylinder axis = y, crank axis = z.
// Crank centre y -1, crank radius RC, rod LR. Cylinder k sits at local z = -k (k = 0 main; 1..3 join in line 11).
// Four-stroke phase φ = θ + OFF[k] (mod 4π): 0..π intake, π..2π compression, spark at 2π, 2π..3π power, 3π..4π exhaust.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['dirty_concrete', 'red_brick_03', 'weathered_brown_planks', 'metal_plate', 'rusty_metal_02'], mod: ['metal_jerrycan', 'barrel_03', 'wooden_crate_01'] });
const cl = x => Math.max(0, Math.min(1, x)), S = 0.6, EY = 1.5, RB = 0.4, RC = 0.35, LR = 1.1, CT = 0.85, TAU = Math.PI * 2, OFF = [0, 3 * Math.PI, Math.PI, 2 * Math.PI];
const pinY = a => -1 + RC * Math.cos(a) + Math.sqrt(LR * LR - (RC * Math.sin(a)) ** 2);
const mod = (a, m) => ((a % m) + m) % m;

reel({
  env: { hdri: 'dry_meadow', sunI: 2.0, envI: 0.8 }, ground: { tex: 'dirty_concrete', radius: 2 },
  build(W) {
    const r = rngf(49); W.ground.position.y = -60;
    const conc = W.pbr('dirty_concrete', { rep: 2, tint: '#b8b4ae' }), brick = W.pbr('red_brick_03', { rep: 1.5 }), wood = W.pbr('weathered_brown_planks', { rep: 1 }), plate = W.pbr('metal_plate', { rep: 0.8, tint: '#9aa0a6' });
    const alu = new THREE.MeshStandardMaterial({ color: 0xc4c8cc, metalness: 0.9, roughness: 0.32 }), steel = new THREE.MeshStandardMaterial({ color: 0x8a9096, metalness: 0.95, roughness: 0.28 }), iron = new THREE.MeshStandardMaterial({ color: 0x4a4e52, metalness: 0.6, roughness: 0.55 });
    const liner = new THREE.MeshStandardMaterial({ color: 0xa8aeb4, metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide }), dark = new THREE.MeshStandardMaterial({ color: 0x202224, metalness: 0.5, roughness: 0.5 }), ceramic = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.3 });
    // workshop
    W.add(W.box(30, 0.1, 30, conc, 0, -0.05, 0, 0.01)); W.add(W.box(30, 8, 0.4, brick, 0, 4, -6, 0.02)); W.add(W.box(0.4, 8, 30, brick, -8, 4, 0, 0.02));
    W.add(W.group(W.box(2.6, 0.08, 0.9, wood, -2.6, 0.92, -2.2, 0.01), ...[[-3.8, -2.6], [-1.4, -2.6], [-3.8, -1.8], [-1.4, -1.8]].map(([x, z]) => W.box(0.08, 0.9, 0.08, iron, x, 0.45, z, 0.01)), W.box(2.6, 1.8, 0.05, plate, -2.6, 1.9, -2.65, 0.01)));
    W.can = W.place('metal_jerrycan', -2.4, -2.2, 0.5, 0.4, 0.96); W.place('barrel_03', -6.5, -4.6, 1.1, 0.3, 0); W.place('barrel_03', -5.4, -5, 1.1, 1.3, 0); W.place('wooden_crate_01', 3.6, -4.8, 1.0, 0.2, 0); W.place('wooden_crate_01', 4.4, -4.4, 0.8, 0.9, 0);
    W.lamp = new THREE.PointLight(0xfff0dd, 6, 12, 2); W.lamp.position.set(0.5, 4.5, 1); W.scene.add(W.lamp);
    W.energyF = [0, 1, 2].map(i => W.add(W.flow([[-2.4, 1.3, -2.2], [-2.4 + Math.cos(i * 2.1) * 0.4, 1.9, -2.2 + Math.sin(i * 2.1) * 0.4], [-2.4, 2.6, -2.2]], '#ffb030', 0.06, 4)));
    // engine stand (world)
    W.stand = W.add(W.group(W.box(1.4, 0.08, 2.6, iron, 0, 0.04, -0.9, 0.02), W.box(0.12, 0.9, 0.12, iron, 0, 0.45, 0.45, 0.02), W.box(0.12, 0.9, 0.12, iron, 0, 0.45, -2.25, 0.02)));
    // engine group
    const E = new THREE.Group(); E.position.set(0, EY, 0); E.scale.setScalar(S); W.add(E); W.E = E;
    const cyl = (rt, rb, h, m, x, y, z, seg, rx) => { const c = W.cyl(rt, rb, h, m, x, y, z, seg); if (rx) c.rotation.x = Math.PI / 2; return c; };
    const loc = v => new THREE.Vector3(...v);
    W.cy = [0, 1, 2, 3].map(k => {
      const z = -k, o = { k, z };
      o.cut = new THREE.Group(); o.cut.position.z = z; E.add(o.cut);
      const lin = new THREE.Mesh(new THREE.CylinderGeometry(RB + 0.05, RB + 0.05, 1.0, 48, 1, true, Math.PI / 2, Math.PI), liner); lin.position.y = 0.35; o.cut.add(lin);
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(RB + 0.16, RB + 0.16, 1.0, 48, 1, true, Math.PI / 2, Math.PI), iron); wall.position.y = 0.35; o.cut.add(wall);
      [-1, 1].forEach(sg => o.cut.add(W.box(0.11, 1.0, 0.012, iron, sg * (RB + 0.105), 0.35, -0.006, 0.001)));
      o.cut.add(W.box(1.0, 0.4, 0.5, alu, 0, CT + 0.2, -0.25, 0.02)); const dome = new THREE.Mesh(new THREE.SphereGeometry(RB, 32, 12, 0, TAU, 0, 0.55), dark); dome.scale.y = 0.3; dome.rotation.x = Math.PI; dome.position.y = CT + 0.06; o.cut.add(dome); dome.visible = false;
      o.piston = new THREE.Group(); E.add(o.piston); o.piston.add(cyl(RB - 0.012, RB - 0.012, 0.42, alu, 0, 0.04, 0, 40)); [0.18, 0.12, 0.06].forEach(y => o.piston.add(new THREE.Mesh(new THREE.TorusGeometry(RB - 0.01, 0.012, 6, 40), dark))); o.piston.children.slice(1).forEach((m, i) => { m.position.y = [0.18, 0.12, 0.06][i]; m.rotation.x = Math.PI / 2; });
      o.piston.add(cyl(0.06, 0.06, 0.3, steel, 0, -0.1, 0, 16, true));
      o.rod = W.box(0.1, 1, 0.08, steel, 0, 0, 0, 0.02); E.add(o.rod);
      o.crank = new THREE.Group(); o.crank.position.set(0, -1, z); E.add(o.crank); [-0.13, 0.13].forEach(dz => { o.crank.add(W.box(0.22, RC + 0.22, 0.06, steel, 0, RC / 2, dz, 0.03)); const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 32, 1, false, Math.PI / 2, Math.PI), iron); cw.rotation.x = Math.PI / 2; cw.position.z = dz; o.crank.add(cw); }); o.crank.add(cyl(0.075, 0.075, 0.32, steel, 0, RC, 0, 16, true));
      o.valves = [-1, 1].map(sg => { const g = new THREE.Group(); g.position.set(sg * 0.17, CT, z); g.rotation.z = -sg * 0.18; E.add(g); const v = new THREE.Group(); g.add(v); v.add(cyl(0.12, 0.05, 0.04, steel, 0, 0.02, 0, 24), cyl(0.018, 0.018, 0.6, steel, 0, 0.32, 0, 8)); for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16), steel); sp.rotation.x = Math.PI / 2; sp.position.y = 0.42 + i * 0.03; v.add(sp); } return { g, v, sg }; });
      o.cams = [-1, 1].map(sg => { const g = new THREE.Group(); g.position.set(sg * 0.22, 1.58, z); E.add(g); g.add(cyl(0.085, 0.085, 0.12, steel, 0, 0, 0, 24, true), cyl(0.055, 0.055, 0.12, steel, 0, 0.06, 0, 18, true)); return g; });
      o.plug = new THREE.Group(); o.plug.position.set(0, CT, z); E.add(o.plug); o.plug.add(cyl(0.035, 0.035, 0.14, steel, 0, 0.07, 0, 12), cyl(0.05, 0.05, 0.22, ceramic, 0, 0.26, 0, 14), cyl(0.06, 0.06, 0.06, steel, 0, 0.17, 0, 6), cyl(0.02, 0.02, 0.06, steel, 0, 0.4, 0, 8));
      o.glow = cyl(RB - 0.02, RB - 0.02, 1, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.3, 0.3), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, z, 32); o.glow.geometry.translate(0, 0.5, 0); E.add(o.glow);
      o.fire = W.sph(0.2, new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.2, 0.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 0, CT - 0.08, z); E.add(o.fire);
      o.spark = W.sph(0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6, 8), transparent: true, opacity: 0, depthWrite: false }), 0, CT - 0.02, z); E.add(o.spark);
      o.light = new THREE.PointLight(0xff8a30, 0, 3, 2); o.light.position.set(0, CT - 0.2, z + 0.3); E.add(o.light);
      o.inP = W.tube([[-0.2, CT + 0.15, z], [-0.5, CT + 0.32, z], [-0.95, CT + 0.34, z]], 0.075, alu); E.add(o.inP); o.exP = W.tube([[0.2, CT + 0.15, z], [0.5, CT + 0.3, z], [0.95, CT + 0.2, z]], 0.075, W.pbr('rusty_metal_02', { rep: 0.5 })); E.add(o.exP);
      return o; });
    // mist / exhaust particles (main cylinder)
    W.mist = [...Array(46)].map(() => { const m = W.sph(0.022, new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.85 }), 0, 0, 0); m.userData = { a: r() * TAU, rr: Math.sqrt(r()) * (RB - 0.05), f: r(), sp: 0.5 + r() }; E.add(m); return m; });
    const L = (pts, col, rad, rep) => { const f = W.flow(pts, col, rad, rep); E.add(f); return f; };
    W.inF = L([[-1.0, CT + 0.34, 0.12], [-0.5, CT + 0.32, 0.12], [-0.2, CT + 0.1, 0.12], [-0.1, CT - 0.25, 0.12]], '#9fd8ff', 0.035, 4);
    W.exF = L([[0.1, CT - 0.25, 0.12], [0.2, CT + 0.1, 0.12], [0.5, CT + 0.3, 0.12], [1.0, CT + 0.2, 0.12]], '#9a9a9a', 0.04, 4);
    W.upF = L([[0.75, -0.1, 0.2], [0.75, 0.75, 0.2]], '#ffd24a', 0.03, 3); W.dnF = L([[0.85, 0.75, 0.2], [0.85, -0.1, 0.2]], '#ffd24a', 0.03, 3);
    // crankshaft main journal + front pulley, camshafts, timing belt
    W.journal = cyl(0.1, 0.1, 4.4, steel, 0, -1, -1.6, 20, true); E.add(W.journal); W.pulC = cyl(0.18, 0.18, 0.06, iron, 0, -1, 0.62, 32, true); E.add(W.pulC);
    W.camS = [-1, 1].map(sg => { const c = cyl(0.04, 0.04, 4.3, steel, sg * 0.22, 1.58, -1.55, 12, true); E.add(c); return c; }); W.pulK = [-1, 1].map(sg => { const c = cyl(0.26, 0.26, 0.06, iron, sg * 0.22, 1.58, 0.62, 32, true); E.add(c); return c; });
    const belt = [[0, -1.18, 0.62], [0.2, -1.1, 0.62], [0.47, 1.5, 0.62], [0.4, 1.8, 0.62], [0, 1.84, 0.62], [-0.4, 1.8, 0.62], [-0.47, 1.5, 0.62], [-0.2, -1.1, 0.62], [0, -1.18, 0.62]];
    W.belt = W.tube(belt, 0.025, dark); E.add(W.belt); W.beltF = L(belt, '#ffd24a', 0.03, 10);
    // wheel (line 8)
    W.wheel = new THREE.Group(); W.wheel.position.set(1.55, 0.55, 0.2); W.add(W.wheel); const tire = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.15, 16, 40), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.85 })); W.wheel.add(tire); W.wheel.add(cyl(0.28, 0.28, 0.16, alu, 0, 0, 0, 32, true));
    for (let i = 0; i < 5; i++) { const sp = W.box(0.05, 0.26, 0.05, alu, 0, 0.13, 0.09, 0.01); const g = new THREE.Group(); g.rotation.z = i * TAU / 5; g.add(sp); W.wheel.add(g); }
    W.spinF = W.add(W.flow([...Array(13)].map((_, i) => [1.55 + Math.cos(i / 12 * 5.5) * 0.7, 0.55 + Math.sin(i / 12 * 5.5) * 0.7, 0.45]), '#ffd24a', 0.025, 5));
    // finished engine shell (line 13)
    const red = new THREE.MeshStandardMaterial({ color: 0xa82222, metalness: 0.4, roughness: 0.35 });
    W.shell = new THREE.Group(); E.add(W.shell); W.shell.add(W.box(1.25, 1.05, 4.2, iron, 0, 0.32, -1.5, 0.05), W.box(1.15, 0.42, 4.1, alu, 0, CT + 0.2, -1.5, 0.04), W.box(1.0, 0.4, 4.0, red, 0, CT + 0.62, -1.5, 0.1), W.box(1.25, 0.45, 4.2, iron, 0, -0.42, -1.5, 0.05), W.box(1.05, 0.6, 3.8, dark, 0, -1.2, -1.5, 0.08));
    for (let i = 0; i < 7; i++) W.shell.add(W.box(0.9, 0.04, 0.05, red, 0, CT + 0.83, -0.1 - i * 0.48, 0.01));
    for (let k = 0; k < 4; k++) { W.shell.add(W.tube([[-0.6, CT + 0.15, -k], [-0.95, CT + 0.3, -k], [-1.1, CT + 0.6, -k + 0.0], [-1.05, CT + 0.95, -1.5]], 0.07, alu)); W.shell.add(W.tube([[0.6, CT + 0.1, -k], [0.9, CT + 0.05, -k], [1.0, -0.2, -1.5 + (k - 1.5) * 0.15]], 0.065, W.pbr('rusty_metal_02', { rep: 0.5 }))); W.shell.add(W.cyl(0.05, 0.05, 0.24, dark, 0, CT + 0.92, -k, 10)); }
    W.shell.add(W.cyl(0.2, 0.2, 2.6, alu, -1.05, CT + 0.95, -1.5, 24)); W.shell.children.slice(-1)[0].rotation.x = Math.PI / 2;
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, P = Math.PI;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // crank angle schedule
    let th;
    if (t < LS[2]) th = -TAU + TAU * sm(pr(t, LS[1] + 1.6, LS[2] - 0.3));
    else if (t < LS[3]) th = P * sm(pr(t, Wt('moves', 2) - 0.3, LS[3] - 0.3));
    else if (t < LS[5]) th = P + P * sm(pr(t, LS[3] + 0.2, Wt('tiny', 3) + 0.5));
    else if (t < LS[7]) th = TAU + P * sm(pr(t, LS[5] + 0.15, LS[5] + 1.2)) + P * sm(pr(t, Wt('comes', 6) - 0.2, LS[7] - 0.5));
    else if (t < LS[8]) th = 2 * TAU + 2 * TAU * pr(t, Wt('suck', 7) - 0.15, Wt('four', 7) + 0.1);
    else th = 4 * TAU + 2.5 * (Math.min(t, LS[11]) - LS[8]) + 6 * Math.max(0, Math.min(t, LS[12]) - LS[11]) + 24 * Math.max(0, Math.min(t, LS[13]) - LS[12]) + 2.5 * Math.max(0, t - LS[13]);
    const multi = t > Wt('three', 11) - 0.3, built = t > LS[13] - 0.2;
    const eOn = t > LS[1] - 0.3; W.E.visible = eOn; W.stand.visible = eOn;
    const crOn = t > Wt('crankshaft', 9) - 0.4, camOn = t > LS[10] - 0.3;
    W.journal.visible = W.pulC.visible = crOn; W.camS.forEach(c => { c.visible = camOn; }); W.pulK.forEach(c => { c.visible = camOn; }); W.belt.visible = camOn; fl(W.beltF, camOn && !built, 3 + (t > LS[12] ? 8 : 0));
    W.journal.scale.y = multi ? 1 : 0.2; W.journal.position.z = multi ? -1.6 : 0.2; W.camS.forEach(c => { c.scale.y = multi ? 1 : 0.2; c.position.z = multi ? -1.55 : 0.25; });
    // main-cylinder line-4/5 explosion
    const sparkK = Math.max(0, 1 - Math.abs(t - Wt('fires', 4)) / 0.18), fireK = sm(pr(t, Wt('explodes', 4) - 0.1, Wt('explodes', 4) + 0.45)) * (1 - pr(t, LS[5] + 0.3, LS[6] - 0.2));
    W.cy.forEach(o => {
      const on = eOn && (o.k === 0 || multi); const kIn = o.k === 0 ? eo(pr(t, LS[1] - 0.3, LS[1] + 1.0)) : eo(pr(t, Wt('three', 11) - 0.3 + o.k * 0.3, Wt('three', 11) + 0.4 + o.k * 0.3));
      const phi = mod(th + OFF[o.k], 2 * TAU), a = mod(phi, TAU), yp = pinY(a);
      [o.cut, o.piston, o.rod, o.crank, o.plug, o.glow, o.fire, o.spark, o.inP, o.exP, ...o.valves.map(v => v.g), ...o.cams].forEach(m => { m.visible = on && kIn > 0.01; });
      o.cut.visible = on && kIn > 0.01 && !built; o.cut.rotation.y = t > LS[11] - 0.2 ? Math.PI / 2 : 0; o.cut.scale.y = Math.max(0.01, kIn);
      o.piston.position.set(0, yp + 0.21, o.z); o.piston.scale.setScalar(Math.max(0.01, kIn));
      const cp = new THREE.Vector3(RC * Math.sin(a), -1 + RC * Math.cos(a), o.z), pp = new THREE.Vector3(0, yp, o.z), d = cp.clone().sub(pp); o.rod.position.copy(pp).add(cp).multiplyScalar(0.5); o.rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.rod.scale.y = d.length();
      o.rod.visible = o.rod.visible && crOn; o.crank.visible = o.crank.visible && crOn; o.crank.rotation.z = -a;
      const vOK = t > LS[2] - 0.2, li = vOK && phi < P ? 0.08 * Math.sin(phi) : 0, le = vOK && phi > 3 * P ? 0.08 * Math.sin(phi - 3 * P) : 0;
      o.valves.forEach(v => { v.g.visible = v.g.visible && t > LS[2] - 0.4; v.v.position.y = -(v.sg < 0 ? li : le); });
      o.cams.forEach((g, i) => { g.visible = g.visible && camOn; g.rotation.z = P - (phi / 2 - (i === 0 ? P / 4 : 1.75 * P)); });
      // flame
      let gk = 0, sk = 0; if (o.k === 0 && t < LS[7]) { gk = fireK; sk = sparkK; } else if (t > LS[7] - 0.1) { const f = phi - TAU; if (f >= 0 && f < 1.1) { gk = 1 - f / 1.1; sk = f < 0.25 ? 1 : 0; } }
      const top = yp + 0.42; o.glow.position.y = top; o.glow.scale.y = Math.max(0.01, CT - top); o.glow.material.opacity = 0.55 * gk; o.fire.material.opacity = 0.8 * gk * (o.k === 0 && t < LS[7] ? 1 : 0.6); o.fire.scale.setScalar(0.4 + gk * 1.4); o.spark.material.opacity = sk; o.light.intensity = 6 * gk + 3 * sk;
    });
    // particles: mist in (2), squeezed (3), burnt gas out (6)
    const o0 = W.cy[0], a0 = mod(th, TAU), top0 = pinY(a0) + 0.42; let n = 0, grey = false;
    if (t > LS[2] - 0.2 && t < LS[3]) n = cl(th / P); else if (t >= LS[3] && t < Wt('explodes', 4) - 0.05) n = 1; else if (t > LS[6] - 0.2 && t < LS[7]) { grey = true; n = 1 - cl(pr(th, 3 * P, 4 * P)); } else if (t > LS[5] && t < LS[6]) { grey = true; n = 1; }
    W.mist.forEach((m, i) => { const u = m.userData, vis = xr && i / W.mist.length < n; m.visible = vis; if (!vis) return; const y = top0 + 0.02 + u.f * (CT - top0 - 0.04); m.position.set(Math.cos(u.a + t * u.sp) * u.rr, y, Math.sin(u.a + t * u.sp) * u.rr); m.material.color.set(grey ? 0x8a8a8a : 0x9fd8ff); });
    fl(W.inF, xr && t > LS[2] - 0.2 && t < LS[3] - 0.2, 1.4); fl(W.exF, xr && t > Wt('exhaust', 6) - 1.2 && t < LS[7], 1.4);
    fl(W.upF, t > LS[8] - 0.2 && t < LS[9], 1); fl(W.dnF, t > LS[8] - 0.2 && t < LS[9], 1);
    W.wheel.visible = t > LS[8] - 0.2 && t < LS[9] + 0.3; W.wheel.rotation.z = -t * 3; fl(W.spinF, W.wheel.visible, 1.5);
    W.energyF.forEach(f => fl(f, t < LS[1], 1)); W.can.visible = true;
    const bk = eo(pr(t, LS[13] - 0.2, LS[13] + 1.2)); W.shell.visible = bk > 0.01; W.shell.scale.set(1, Math.max(0.01, bk), 1); W.shell.position.y = (1 - bk) * 1.2;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    const close = { xray: true, cam: [0.55, 1.95, 2.2], cam2: [0.45, 1.9, 2.0], look: [0, 1.78, 0], fov: 46, shadow: 4, focus: [0, 1.75, 0] };
    sh(0, L(1), { cam: [-1.5, 1.45, -0.2], cam2: [-1.7, 1.4, -0.6], look: [-2.45, 1.15, -2.2], fov: 46, shadow: 6, focus: [-2.4, 1.1, -2.2] });
    sh(L(1), L(2), { xray: true, cam: [1.0, 2.0, 3.4], cam2: [0.8, 1.9, 2.9], look: [0, 1.6, 0], fov: 46, shadow: 5, focus: [0, 1.6, 0] });
    sh(L(2), L(3), close); sh(L(3), L(4), { ...close, cam: [0.45, 1.9, 2.0], cam2: [0.35, 1.9, 1.85] }); sh(L(4), L(5), { ...close, cam: [0.3, 1.88, 1.7], cam2: [0.25, 1.86, 1.6] });
    sh(L(5), L(6), { ...close, cam: [0.7, 1.75, 2.4], cam2: [0.6, 1.7, 2.3], look: [0, 1.65, 0] }); sh(L(6), L(7), { ...close, cam: [0.8, 2.0, 2.2], cam2: [0.7, 2.0, 2.1] });
    sh(L(7), L(8), { xray: true, cam: [0.9, 1.7, 3.0], cam2: [0.8, 1.65, 2.7], look: [0, 1.6, 0], fov: 46, shadow: 5, focus: [0, 1.6, 0] });
    sh(L(8), L(9), { xray: true, cam: [1.2, 1.45, 4.1], cam2: [1.1, 1.45, 3.8], look: [0.7, 1.35, 0], fov: 48, shadow: 6, focus: [0.9, 1.2, 0] });
    sh(L(9), L(10), { xray: true, cam: [1.1, 1.3, 3.0], cam2: [0.9, 1.25, 2.7], look: [0, 1.2, 0], fov: 46, shadow: 5, focus: [0, 1.15, 0] });
    sh(L(10), L(11), { xray: true, cam: [1.3, 2.5, 2.6], cam2: [1.1, 2.4, 2.3], look: [0, 1.9, 0], fov: 46, shadow: 5, focus: [0, 1.9, 0] });
    sh(L(11), L(12), { xray: true, cam: [3.8, 2.0, 1.4], cam2: [3.6, 1.9, 1.0], look: [0, 1.55, -0.9], fov: 48, shadow: 6, focus: [0, 1.5, -0.9] });
    sh(L(12), L(13), { xray: true, cam: [3.0, 1.75, 0.4], cam2: [2.8, 1.7, 0.1], look: [0, 1.55, -0.9], fov: 48, shadow: 6, focus: [0, 1.5, -0.9] });
    sh(L(13), D + 1, { cam: [3.3, 1.7, 3.5], cam2: [3.8, 2.0, 4.1], look: [0.2, 1.3, -0.8], fov: 48, shadow: 8, focus: [1, 1, -0.3], robot: { at: [1.5, 0, -0.1], ry: 0.46, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['energy', 0, 'HUGE ENERGY', 'n'], ['cylinder', 1, 'CYLINDER', 'n'], ['piston', 1, 'PISTON', 'n'], ['sucks', 2, '1 · INTAKE', 'n'], ['squeezes', 3, '2 · COMPRESSION', 'n'], ['spark', 4, 'SPARK PLUG', 'n'], ['explodes', 4, '3 · BANG!', 'p'], ['slams', 5, 'POWER STROKE', 'ok'],
    ['exhaust', 6, '4 · EXHAUST', 'n'], ['four', 7, 'FOUR STROKES', 'ok'], ['spin', 8, 'WHEELS NEED TO SPIN', 'p'], ['crankshaft', 9, 'CRANKSHAFT', 'ok'], ['valves', 10, 'VALVES', 'n'], ['camshaft', 10, 'CAMSHAFT', 'n'], ['jerky', 11, 'ONE CYLINDER = JERKY', 'p'], ['three', 11, '4 CYLINDERS = SMOOTH', 'ok'],
    ['twenty', 12, '20 SPARKS A SECOND', 'ok'], ['car', 13, 'CAR ENGINE', 'ok']],
  pins: [],
}, AS);
