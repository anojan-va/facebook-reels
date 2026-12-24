// Electric car — photoreal Three.js build reel. Car along x (front = -x), on a road at z=0; body ghosts to show the battery, inverter and motor. Garage + charger at x=-14.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01'], tex: ['dirty_concrete', 'leafy_grass', 'clay_plaster', 'metal_plate', 'red_brick_03'], mod: ['shrub_03', 'shrub_04', 'potted_plant_02'] });
const WR = 0.34, AX = 1.4, TZ = 0.8, cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.4 }, ground: { tex: 'leafy_grass', rep: 4, radius: 80 },
  build(W) {
    const r = rngf(32);
    W.road = W.box(120, 0.03, 4.2, W.pbr('dirty_concrete', { rep: 0.4, tint: '#4a4a4c' }), 10, 0.015, 0, 0.004); W.add(W.road);
    for (let i = 0; i < 40; i++) W.add(W.box(1.4, 0.005, 0.1, W.mat.white, -40 + i * 3, 0.034, -1.0, 0.001));
    // car
    W.car = new THREE.Group(); W.add(W.car);
    const frame = W.mat.galv; W.frame = W.group(W.box(3.6, 0.08, 0.08, frame, 0, 0.3, 0.62, 0.01), W.box(3.6, 0.08, 0.08, frame, 0, 0.3, -0.62, 0.01), ...[-1.6, -0.6, 0.4, 1.6].map(x => W.box(0.08, 0.08, 1.3, frame, x, 0.3, 0, 0.01))); W.car.add(W.frame);
    const tyre = new THREE.MeshPhysicalMaterial({ color: 0x1a1a1a, roughness: 0.85 }), rim = new THREE.MeshPhysicalMaterial({ color: 0xc8ccd0, metalness: 1, roughness: 0.2 });
    W.wheels = []; for (const x of [-AX, AX]) for (const z of [-TZ, TZ]) { const g = new THREE.Group(); g.position.set(x, WR, z); W.car.add(g); const t = new THREE.Mesh(new THREE.TorusGeometry(WR - 0.09, 0.09, 16, 40), tyre); t.scale.z = 1.4; g.add(t); const rm = W.cyl(WR - 0.12, WR - 0.12, 0.16, rim, 0, 0, 0, 28); rm.rotation.x = Math.PI / 2; g.add(rm); for (let i = 0; i < 5; i++) { const sp = W.box(0.05, WR - 0.14, 0.04, W.mat.dark, 0, 0, Math.sign(z) * 0.08, 0.005); sp.geometry.translate(0, (WR - 0.14) / 2, 0); sp.rotation.z = i * 1.2566; g.add(sp); }
      const disc = W.cyl(0.18, 0.18, 0.03, new THREE.MeshPhysicalMaterial({ color: 0x777777, metalness: 0.9, roughness: 0.4, emissive: new THREE.Color(1, 0.25, 0.05), emissiveIntensity: 0 }), 0, 0, -Math.sign(z) * 0.06, 24); disc.rotation.x = Math.PI / 2; g.add(disc); g.userData.disc = disc; W.wheels.push(g); }
    // battery pack: tray + cells + lid
    W.pack = new THREE.Group(); W.pack.position.y = 0.2; W.car.add(W.pack); W.pack.add(W.box(2.5, 0.05, 1.3, W.mat.dark, -0.15, 0, 0, 0.01));
    const cellM = new THREE.MeshPhysicalMaterial({ color: 0x3a6ea8, metalness: 0.5, roughness: 0.35 }); const nC = 40 * 22; W.cells = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.07, 12), cellM, nC); { const m4 = new THREE.Matrix4(); let n = 0; for (let i = 0; i < 40; i++) for (let j = 0; j < 22; j++) { m4.makeTranslation(-1.33 + i * 0.06 + (j % 2) * 0.03, 0.06, -0.6 + j * 0.056); W.cells.setMatrixAt(n++, m4); } } W.cells.castShadow = true; W.pack.add(W.cells);
    W.lid = W.box(2.5, 0.03, 1.3, W.pbr('metal_plate', { rep: 1.2, tint: '#8a9098' }), -0.15, 0.115, 0, 0.005); W.pack.add(W.lid);
    // drive unit (rear): motor + gear + half-shafts, inverter + orange HV cables
    W.motor = W.group(); W.car.add(W.motor); const mot = W.cyl(0.17, 0.17, 0.42, new THREE.MeshPhysicalMaterial({ color: 0x9aa0a8, metalness: 0.85, roughness: 0.3 }), AX - 0.32, WR, 0, 28); mot.rotation.x = Math.PI / 2; W.motor.add(mot);
    for (let i = 0; i < 10; i++) { const fin = W.cyl(0.18, 0.18, 0.012, W.mat.dark, AX - 0.32, WR, -0.18 + i * 0.04, 28); fin.rotation.x = Math.PI / 2; W.motor.add(fin); }
    W.gearA = W.cyl(0.07, 0.07, 0.05, W.mat.brass, AX - 0.32, WR, 0.26, 18); W.gearA.rotation.x = Math.PI / 2; W.gearB = W.cyl(0.15, 0.15, 0.05, W.mat.brass, AX, WR, 0.26, 32); W.gearB.rotation.x = Math.PI / 2; W.motor.add(W.gearA, W.gearB);
    W.gearT = [W.gearA, W.gearB].map((g, k) => { const tt = new THREE.Group(); tt.position.copy(g.position); W.motor.add(tt); const rr = k ? 0.15 : 0.07, n = k ? 22 : 10; for (let i = 0; i < n; i++) { const b = W.box(0.025, 0.025, 0.05, W.mat.brass, Math.cos(i / n * 6.283) * rr, Math.sin(i / n * 6.283) * rr, 0, 0.002); b.rotation.z = i / n * 6.283; tt.add(b); } return tt; });
    W.halfs = [-1, 1].map(s => { const h = W.cyl(0.03, 0.03, TZ - 0.1, W.mat.steel, AX, WR, s * TZ / 2, 12); h.rotation.x = Math.PI / 2; W.motor.add(h); return h; });
    W.inv = W.group(W.box(0.42, 0.14, 0.34, W.pbr('metal_plate', { rep: 0.4, tint: '#c0c4c8' }), AX - 0.32, WR + 0.27, 0, 0.02), W.box(0.1, 0.05, 0.08, W.mat.yellow, AX - 0.45, WR + 0.36, 0.1, 0.005)); W.car.add(W.inv);
    const hv = new THREE.MeshPhysicalMaterial({ color: 0xff7a1a, roughness: 0.5 }); W.hvA = W.tube([[1.1, 0.3, 0.3], [1.0, 0.45, 0.2], [AX - 0.5, WR + 0.25, 0.12]], 0.025, hv, 0.3, 24); W.hvB = W.tube([[AX - 0.32, WR + 0.2, -0.1], [AX - 0.32, WR + 0.12, -0.15], [AX - 0.32, WR + 0.1, -0.12]], 0.022, hv, 0.3, 12); W.car.add(W.hvA, W.hvB);
    // cooling loop
    const cool = new THREE.MeshPhysicalMaterial({ color: 0x3a8ad8, roughness: 0.4 }); W.coolP = W.tube([[-1.6, 0.26, 0.5], [-1.9, 0.45, 0.4], [-2.0, 0.5, 0], [-1.9, 0.45, -0.4], [-1.6, 0.26, -0.5], [1.0, 0.26, -0.5], [1.05, 0.26, 0.5], [-1.6, 0.26, 0.5]], 0.025, cool, 0.3, 80); W.car.add(W.coolP);
    W.radiator = W.box(0.08, 0.32, 0.9, W.pbr('metal_plate', { rep: 2, tint: '#a0a6ac' }), -2.02, 0.42, 0, 0.01); W.car.add(W.radiator);
    // body (side profile extruded) + glass
    const pf = [[-2.25, 0.32], [-2.28, 0.55], [-2.1, 0.72], [-1.2, 0.86], [-0.55, 1.32], [0.6, 1.36], [1.45, 1.0], [2.2, 0.92], [2.26, 0.6], [2.2, 0.32]]; const bs = new THREE.Shape(); pf.forEach(([x, y], i) => i ? bs.lineTo(x, y) : bs.moveTo(x, y)); bs.lineTo(-2.25, 0.32);
    [[-AX, 0.34], [AX, 0.34]].forEach(([x, y]) => { const h = new THREE.Path(); h.absarc(x, y, WR + 0.05, 0, Math.PI, false); });
    const bg = new THREE.ExtrudeGeometry(bs, { depth: 1.7, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4 }); bg.translate(0, 0, -0.85);
    W.paint = new THREE.MeshPhysicalMaterial({ color: 0x1d4f8a, metalness: 0.6, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 1 }); W.body = new THREE.Mesh(bg, W.paint); W.body.castShadow = true; W.car.add(W.body);
    const gs = new THREE.Shape(); [[-1.05, 0.9], [-0.5, 1.28], [0.55, 1.31], [1.3, 0.98]].forEach(([x, y], i) => i ? gs.lineTo(x, y) : gs.moveTo(x, y)); gs.lineTo(-1.05, 0.9);
    const gg = new THREE.ExtrudeGeometry(gs, { depth: 1.86, bevelEnabled: false }); gg.translate(0, 0.01, -0.93); W.glassM = new THREE.MeshPhysicalMaterial({ color: 0x10161c, metalness: 0.4, roughness: 0.05, transparent: true, opacity: 1 }); W.glass = new THREE.Mesh(gg, W.glassM); W.car.add(W.glass);
    W.lights = [-1, 1].map(s => { const m = W.box(0.04, 0.06, 0.4, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(1.5, 1.5, 1.4) }), -2.33, 0.68, s * 0.55, 0.01); W.car.add(m); return m; });
    // petrol car (line 0)
    W.old = new THREE.Group(); W.old.position.set(0, 0, 0); W.add(W.old); const ob = new THREE.Mesh(bg, new THREE.MeshPhysicalMaterial({ color: 0x8a2a22, metalness: 0.5, roughness: 0.3, clearcoat: 1 })); W.old.add(ob, new THREE.Mesh(gg, W.glassM.clone()));
    for (const x of [-AX, AX]) for (const z of [-TZ, TZ]) { const t = new THREE.Mesh(new THREE.TorusGeometry(WR - 0.09, 0.09, 16, 40), tyre); t.position.set(x, WR, z); t.scale.z = 1.4; W.old.add(t); }
    W.engHeat = W.add(W.flow([[-1.7, 1.0, 0], [-1.7, 1.6, 0.3], [-1.6, 2.3, 0]], '#ff6a3a', 0.08, 3)); W.heatF2 = W.add(W.flow([[-1.3, 1.0, 0.2], [-1.2, 1.6, -0.1], [-1.25, 2.2, 0.2]], '#ff6a3a', 0.06, 3));
    W.smoke = [...Array(10)].map((_, i) => { const p = W.sph(0.15, new THREE.MeshStandardMaterial({ color: 0x5a5a5a, transparent: true, opacity: 0.5, depthWrite: false, roughness: 1 }), 0, 0, 0, 12); p.userData.k = i / 10; W.add(p); return p; });
    // flows: DC (straight yellow) → inverter → AC (wavy), power to wheels, regen (green), coolant (blue), charging
    const F = (pts, col, rr, rep) => { const f = W.flow(pts, col, rr, rep); W.car.add(f); return f; };
    W.dcF = F([[-0.4, 0.38, 0.25], [0.5, 0.42, 0.22], [1.0, 0.48, 0.2], [AX - 0.5, WR + 0.3, 0.12]], '#ffd24a', 0.03, 6);
    W.acF = F([...Array(16)].map((_, i) => [AX - 0.32 + Math.sin(i * 1.2) * 0.07, WR + 0.25 - i * 0.008, -0.02 + i * 0.0]), '#9aff6a', 0.022, 5);
    W.drvF = [-1, 1].map(s => F([[AX - 0.32, WR, 0.0], [AX, WR, s * 0.35], [AX, WR, s * 0.72]], '#ffd24a', 0.035, 4));
    W.regF = [-1, 1].map(s => F([[AX, WR, s * 0.72], [AX - 0.3, WR + 0.1, s * 0.3], [0.6, 0.38, 0.0], [-0.4, 0.38, 0]], '#7cff9a', 0.035, 6));
    W.coolF = F([[-1.6, 0.27, 0.5], [-1.9, 0.46, 0.4], [-2.0, 0.51, 0], [-1.9, 0.46, -0.4], [-1.6, 0.27, -0.5], [1.0, 0.27, -0.5], [1.05, 0.27, 0.5], [-1.6, 0.27, 0.5]], '#7fd8ff', 0.035, 10);
    W.steadyF = F([[0, 0.25, -1.3], [0, -0.05, -1.3], [0, -0.35, -1.3]], '#ffd24a', 0.06, 3);
    // garage + charger (x=-14)
    const wall = W.pbr('red_brick_03', { rep: 1 }); W.house = W.group(W.box(6, 3.2, 0.2, wall, -14, 1.6, -3.4, 0.02), W.box(0.2, 3.2, 4, wall, -17, 1.6, -1.5, 0.02), W.box(6.4, 0.25, 4.4, W.pbr('metal_plate', { rep: 1, tint: '#444a50' }), -14, 3.3, -1.5, 0.02), W.box(1.2, 0.9, 0.06, new THREE.MeshStandardMaterial({ color: 0x302010, emissive: new THREE.Color(1.6, 1.1, 0.6), emissiveIntensity: 1 }), -12.2, 1.6, -3.28, 0.01));
    W.charger = W.group(W.box(0.32, 0.5, 0.14, W.mat.white, -15.6, 1.2, -3.22, 0.03), W.box(0.12, 0.04, 0.02, new THREE.MeshStandardMaterial({ color: 0x103010, emissive: new THREE.Color(0.2, 1.6, 0.4) }), -15.6, 1.34, -3.14, 0.002));
    W.cable = W.add(W.tube([[-15.6, 1.0, -3.15], [-15.6, 0.3, -2.6], [-15.2, 0.2, -1.6], [-14.4 + 2.0, 0.8, -0.95]], 0.03, W.mat.black, 0.3, 40)); W.chgF = W.add(W.flow([[-15.6, 1.0, -3.12], [-15.6, 0.32, -2.58], [-15.2, 0.22, -1.58], [-12.4, 0.82, -0.93]], '#ffd24a', 0.04, 6));
    W.lampL = new THREE.PointLight(0xffd8a0, 0, 10, 2); W.lampL.position.set(-14, 2.9, -1.4); W.add(W.lampL);
    W.drive = W.box(4.5, 0.02, 4.4, W.pbr('dirty_concrete', { rep: 0.6 }), -14, 0.01, -1.3, 0.004); W.add(W.drive);
    for (let i = 0; i < 40; i++) { const x = -40 + r() * 80, z = (r() < 0.5 ? -1 : 1) * (4 + r() * 18); if (x > -19 && x < -9 && z < 2 && z > -6) continue; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 1.2 + r(), r() * 6); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    W.old.visible = t < LS[1]; W.car.visible = t > LS[1] - 0.2; W.old.position.x = lerp(-4, 2, pr(t, 0, LS[1]));
    W.smoke.forEach(p => { const k = (t * 0.5 + p.userData.k) % 1; p.visible = W.old.visible; p.position.set(W.old.position.x + 2.4 + k * 1.6, 0.25 + k * 0.9, 0.55 + Math.sin(k * 6) * 0.2); p.scale.setScalar(1 + k * 3); p.material.opacity = 0.5 * (1 - k); });
    W.engHeat.visible = W.heatF2.visible = W.old.visible && t > Wt('heat', 0) - 0.6; W.engHeat.position.x = W.heatF2.position.x = W.old.position.x; W.engHeat.userData.speed = W.heatF2.userData.speed = 1.2;
    // build steps
    const on = (w, l, d = 0.4) => t > Wt(w, l) - d;
    W.wheels.forEach(w => { w.visible = on('wheels', 1); }); W.frame.visible = t > LS[1] - 0.2; W.pack.visible = on('battery', 2); W.pack.position.y = 0.2 - 0.5 * (1 - eo(pr(t, Wt('battery', 2) - 0.4, Wt('flat', 2) + 0.4)));
    W.lid.visible = !s.cells; W.cells.visible = !!s.cells || t > Wt('cells', 2) - 0.4;
    W.motor.visible = on('motor', 4) || t > LS[6]; W.inv.visible = on('inverter', 5); W.hvA.visible = W.hvB.visible = W.inv.visible; W.coolP.visible = W.radiator.visible = on('cooling', 10);
    const ghost = !!s.ghost, bodyOn = t > LS[7] - 0.3; W.body.visible = W.glass.visible = bodyOn || !!s.body; W.paint.opacity = ghost ? 0.14 : 1; W.paint.depthWrite = !ghost; W.glassM.opacity = ghost ? 0.12 : 1; W.lights.forEach(l => { l.visible = W.body.visible; });
    // driving (line 7 accel, line 8-9 braking) along +x… car front is -x, so drive toward -x
    let x = 0, vel = 0; const a0 = LS[7], a1 = LS[8], b1 = LS[10];
    if (t > a0 && t < b1) { const ta = Math.min(t, a1) - a0; x = -1.6 * ta * ta; vel = 3.2 * ta; if (t > a1) { const tb = t - a1, vb = 3.2 * (a1 - a0), dec = vb / 4.5; const tt = Math.min(tb, vb / dec); x = -1.6 * (a1 - a0) ** 2 - (vb * tt - 0.5 * dec * tt * tt); vel = Math.max(0, vb - dec * tb); } } else if (t >= b1) { x = W.car.userData.xEnd || 0; }
    if (t < b1) W.car.userData.xEnd = x; let park = 0; if (t > LS[11] - 0.1) { park = 1; } W.car.position.set(park ? -12.4 : x, 0, park ? -1.0 : 0);
    const spinA = t > a0 ? (W.car.userData.prevA || 0) : 0; W.wheels.forEach(w => { w.rotation.z = -x / WR; }); W.gearA.rotation.z = W.gearT[0].rotation.z = -x / WR * 2.1; W.gearB.rotation.z = W.gearT[1].rotation.z = x / WR;
    if (t > LS[6] && t < LS[7]) { const k = (t - LS[6]) * 6; W.wheels.forEach(w => { w.rotation.z = -k; }); W.gearA.rotation.z = W.gearT[0].rotation.z = -k * 2.1; W.gearB.rotation.z = W.gearT[1].rotation.z = k; }
    const braking = t > a1 && t < LS[9]; W.wheels.forEach(w => { w.userData.disc.material.emissiveIntensity = braking ? 2.5 * sm(pr(t, a1, Wt('heat', 8) + 0.3)) : t > LS[9] && t < LS[10] ? 2.5 * (1 - sm(pr(t, LS[9], Wt('backwards', 9) + 0.5))) : 0; });
    const fl = (f, v, sp) => { f.visible = v; f.userData.speed = sp; };
    fl(W.dcF, (t > Wt('direct', 4) - 0.3 && t < LS[6]) || (t > Wt('pedal', 7) - 0.2 && t < LS[8]), 2.0); fl(W.acF, t > Wt('changes', 5) - 0.3 && t < LS[6], 2.0); W.drvF.forEach(f => fl(f, (t > Wt('drives', 6) - 0.3 && t < LS[7]) || (t > Wt('instantly', 7) - 0.4 && t < LS[8]), 2.2));
    W.regF.forEach(f => fl(f, t > Wt('generator', 9) - 0.4 && t < LS[10], 2.0)); fl(W.coolF, t > Wt('cooling', 10) - 0.2 && t < LS[11], 1.6); fl(W.steadyF, t > Wt('steady', 3) - 0.3 && t < LS[4], 1.2);
    fl(W.chgF, t > Wt('plugs', 11) && t < C.DUR + 1, 1.6); W.cable.visible = t > Wt('plugs', 11) - 0.3; W.lampL.intensity = t > LS[11] - 0.2 ? 14 : 0;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [4.5, 1.4, 5.2], cam2: [5.0, 1.3, 4.8], look: [0.5, 0.9, 0], fov: 48, shadow: 8, focus: [1, 0.8, 0] });
    sh(L(1), L(2), { cam: [-4.2, 2.4, 4.6], cam2: [-3.6, 2.2, 4.0], look: [0, 0.3, 0], fov: 48, shadow: 8, focus: [0, 0.3, 0], robot: { at: [-1.4, 0, 2.1], ry: 0.6, anim: 'Idle', seq: [[0.8, 'ThumbsUp']] } });
    sh(L(2), L(3), { cells: true, cam: [-1.6, 1.8, 2.0], cam2: [-0.8, 1.2, 1.4], look: [-0.4, 0.2, 0], look2: [-0.3, 0.25, 0], fov: 46, shadow: 6, focus: [-0.4, 0.25, 0] });
    sh(L(3), L(4), { body: true, ghost: true, cam: [-0.4, 0.55, 5.2], cam2: [0.2, 0.6, 4.8], look: [0, 0.4, 0], fov: 46, shadow: 8, focus: [0, 0.4, 0] });
    sh(L(4), L(5), { cam: [0.4, 1.4, 1.9], cam2: [0.7, 1.3, 1.7], look: [0.6, 0.35, 0], fov: 46, shadow: 6, focus: [0.6, 0.4, 0] });
    sh(L(5), L(6), { cam: [1.1, 1.25, 1.2], cam2: [1.2, 1.2, 1.1], look: [1.08, 0.55, 0], fov: 46, shadow: 5, focus: [1.08, 0.6, 0] });
    sh(L(6), L(7), { cam: [2.2, 0.9, 1.6], cam2: [2.1, 0.85, 1.4], look: [1.2, 0.35, 0.2], fov: 46, shadow: 5, focus: [1.2, 0.35, 0.2] });
    sh(L(7), L(8), { cam: [3.5, 1.0, 5.2], cam2: [-11, 1.2, 5.4], look: [0, 0.6, 0], look2: [-16, 0.6, 0], fov: 48, shadow: 10, focus: [-12, 0.5, 0] });
    sh(L(8), L(9), { cam: [-18, 0.8, 3.0], cam2: [-35, 0.8, 2.8], look: [-22, 0.35, 0.8], look2: [-38.5, 0.35, 0.8], fov: 46, shadow: 8, focus: [-29, 0.35, 0.8] });
    sh(L(9), L(10), { ghost: true, cam: [-36.0, 1.8, 3.6], cam2: [-36.5, 1.6, 3.2], look: [-38.1, 0.35, 0], fov: 48, shadow: 8, focus: [-34.5, 0.4, 0] });
    sh(L(10), L(11), { ghost: true, cam: [-38.6, 2.2, 2.6], cam2: [-39.0, 2.0, 2.3], look: [-40.8, 0.35, 0], fov: 48, shadow: 8, focus: [-35.8, 0.4, 0] });
    sh(L(11), L(12), { wx: 'cloud', cam: [-9.6, 1.8, 4.4], cam2: [-10.2, 1.7, 4.0], look: [-13.8, 0.9, -1.6], fov: 48, shadow: 10, focus: [-13.4, 0.8, -1.4] });
    sh(L(12), C.DUR + 1, { wx: 'cloud', cam: [-8.0, 1.6, 6.0], cam2: [-7.0, 2.0, 7.2], look: [-13, 1.0, -1.4], fov: 48, shadow: 12, focus: [-13, 0.8, -1.2], robot: { at: [-10.4, 0, 0.8], ry: 0.3, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['noisy', 0, 'NOISY + SMOKY', 'p'], ['heat', 0, 'FUEL WASTED AS HEAT', 'p'], ['frame', 1, 'FRAME + 4 WHEELS', 'n'], ['battery', 2, 'FLAT BATTERY', 'n'], ['thousands', 2, 'THOUSANDS OF CELLS', 'n'], ['steady', 3, 'LOW = STEADY', 'ok'],
    ['direct', 4, 'BATTERY: DC', 'n'], ['alternating', 4, 'MOTOR NEEDS AC', 'p'], ['inverter', 5, 'INVERTER', 'ok'], ['single', 6, 'MOTOR + SINGLE GEAR', 'n'], ['instantly', 7, 'INSTANT POWER', 'ok'],
    ['heat', 8, 'BRAKING = WASTED HEAT', 'p'], ['generator', 9, 'MOTOR → GENERATOR', 'ok'], ['charges', 9, 'BRAKING CHARGES IT', 'ok'], ['cooling', 10, 'BATTERY COOLING', 'ok'], ['plugs', 11, 'PLUG IN + CHARGE', 'ok'], ['electric', 12, 'ELECTRIC CAR', 'ok']],
  pins: [['BATTERY', [-12.6, 0.3, -0.2]], ['MOTOR', [-11.0, 0.5, -0.6]], ['CHARGER', [-15.6, 1.6, -3.1]]],
}, AS);
