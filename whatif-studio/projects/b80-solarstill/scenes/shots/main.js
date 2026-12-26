// Solar still — photoreal Three.js build reel. Beach at the origin (sea at z<-14), dirty well at (-4,0,3).
// Still: black basin (2 × 1.2 m) on a stand, a few cm of salty water, glass sloping from back (y=1.0) to front (y=0.58), gutter along the front → pipe → jug.
// "Cut" shots view from +x with the right side wall hidden: sun rays, warm water, vapour, salt/dirt/germs left behind, droplets sliding into the gutter.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['coast_sand_01', 'castle_wall_slates', 'weathered_brown_planks', 'metal_plate'], mod: ['ceramic_pot', 'boulder_01', 'rock_07', 'shrub_04', 'wooden_bucket_02', 'plastic_jerrycan'] });
const BY = 0.35, WT = 0.07, GB = [-0.6, 1.0], GF = [0.62, 0.58], cl = x => Math.max(0, Math.min(1, x));
const gY = z => lerp(GB[1], GF[1], (z - GB[0]) / (GF[0] - GB[0]));

reel({
  env: { hdri: 'goegap', sunI: 4.4, envI: 1.1 }, ground: { tex: 'coast_sand_01', rep: 3, radius: 200 },
  build(W) {
    const r = rngf(80);
    const wood = W.pbr('weathered_brown_planks', { rep: 1 }), stone = W.pbr('castle_wall_slates', { rep: 1 });
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), W.waterM('#2a6a88', 0.95, 40)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.set(0, 0.04, -164); W.add(W.sea);
    W.waves = [-20, -8, 4, 16].map(x => W.add(W.flow([[x - 10, 0.08, -14.2], [x, 0.08, -14.5], [x + 10, 0.08, -14.2]], '#ffffff', 0.08, 5)));
    // dirty well
    W.well = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.7, 28, 1, true), new THREE.MeshStandardMaterial({ map: stone.map, normalMap: stone.normalMap, roughness: 0.9, side: THREE.DoubleSide })); W.well.position.set(-4, 0.35, 3); W.add(W.well);
    W.murky = new THREE.Mesh(new THREE.CircleGeometry(0.88, 28), new THREE.MeshStandardMaterial({ color: 0x5a4a2a, roughness: 0.3 })); W.murky.rotation.x = -Math.PI / 2; W.murky.position.set(-4, 0.45, 3); W.add(W.murky);
    W.place('wooden_bucket_02', -2.9, 3.8, 1, 0.4, 0);
    const mk = (x0, main) => { const S = new THREE.Group(); S.position.x = x0; W.add(S); const blackM = new THREE.MeshStandardMaterial({ color: 0x6a6a6a, roughness: 0.6 }); const P = { S, blackM };
      [[-0.95, -0.55], [0.95, -0.55], [-0.95, 0.55], [0.95, 0.55]].forEach(([x, z]) => S.add(W.box(0.08, 0.3, 0.08, wood, x, 0.15, z, 0.001)));
      S.add(W.box(2.1, 0.05, 1.3, blackM, 0, 0.325, 0, 0.001)); P.back = W.box(2.1, 0.75, 0.05, blackM, 0, 0.35 + 0.37, -0.63, 0.001); S.add(P.back); P.front = W.box(2.1, 0.2, 0.05, blackM, 0, 0.45, 0.63, 0.001); S.add(P.front);
      const sideG = new THREE.Shape(); sideG.moveTo(-0.65, 0); sideG.lineTo(0.65, 0); sideG.lineTo(0.65, 0.25); sideG.lineTo(-0.65, 0.68); sideG.closePath();
      P.sides = [-1.05, 1.0].map(x => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sideG, { depth: 0.05, bevelEnabled: false }), blackM); m.rotation.y = Math.PI / 2; m.position.set(x, 0.35, 0); m.scale.x = -1; S.add(m); return m; });
      P.waterM = new THREE.MeshStandardMaterial({ color: 0x3a7a8a, transparent: true, opacity: 0.75, roughness: 0.05 }); P.water = W.box(2.0, WT, 1.2, P.waterM, 0, BY + WT / 2, 0, 0.001); S.add(P.water);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.14, Math.hypot(GF[0] - GB[0], GF[1] - GB[1])), new THREE.MeshPhysicalMaterial({ color: 0xe0f0ff, transparent: true, opacity: 0.22, roughness: 0.02, metalness: 0, side: THREE.DoubleSide, depthWrite: false }));
      gl.rotation.x = -Math.PI / 2 + Math.atan2(GB[1] - GF[1], GF[0] - GB[0]); gl.position.set(0, (GB[1] + GF[1]) / 2 + 0.02, (GB[0] + GF[0]) / 2); S.add(gl); P.glass = gl;
      P.gutter = W.box(2.1, 0.06, 0.12, new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.8, roughness: 0.3 }), 0, GF[1] - 0.05, 0.7, 0.001); S.add(P.gutter);
      return P; };
    W.st = mk(0, true); W.extra = [mk(-2.8), mk(2.8)];
    W.pipe = W.add(W.tube([[1.05, 0.53, 0.7], [1.3, 0.45, 0.85], [1.5, 0.42, 1.05]], 0.025, new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.6, roughness: 0.3 })));
    W.jug = W.place('ceramic_pot', 1.5, 1.05, 0.8, 0, 0); W.jugW = W.cyl(0.1, 0.1, 0.02, new THREE.MeshStandardMaterial({ color: 0x8ad0ff, roughness: 0.05 }), 1.5, 0.05, 1.05, 16); W.add(W.jugW);
    // pour, sun, rays, vapour, impurities, droplets, drips
    W.pourF = W.add(W.flow([[-0.3, 1.4, 0.2], [-0.2, 0.8, 0.1], [-0.1, 0.42, 0.0]], '#6ab0c0', 0.05, 3));
    W.sunS = W.sph(3, new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), 30, 55, -60); W.add(W.sunS);
    W.rays = [0, 1, 2, 3].map(i => W.add(W.flow([[-0.2 + i * 0.1, 3.2, -1.5 + i * 0.5], [-0.4 + i * 0.05, 1.0, -0.6 + i * 0.35], [-0.5, BY + 0.02, -0.5 + i * 0.35]], '#ffe880', 0.04, 3)));
    W.heat = [...Array(10)].map(() => { const m = W.sph(0.035, new THREE.MeshBasicMaterial({ color: 0xff7a3a }), 0, 0, 0); m.userData = { x: (r() - 0.5) * 1.8, z: -0.5 + r(), ph: r() }; W.add(m); return m; });
    W.vap = [...Array(40)].map(() => { const m = W.sph(0.016, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }), 0, 0, 0); m.userData = { x: -0.9 + r() * 1.4, z: -0.55 + r() * 1.1, ph: r() }; W.add(m); return m; });
    W.imp = [...Array(30)].map((_, i) => { const k = i % 3; const m = k === 0 ? W.box(0.03, 0.03, 0.03, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }), 0, 0, 0, 0.001) : W.sph(k === 1 ? 0.025 : 0.02, new THREE.MeshStandardMaterial({ color: k === 1 ? 0x5a3a1a : 0x4ad84a, emissive: k === 2 ? 0x0a3a0a : 0 }), 0, 0, 0); m.userData = { x: (r() - 0.5) * 1.8, z: -0.5 + r(), ph: r() }; W.add(m); return m; });
    W.drop = [...Array(36)].map(() => { const m = W.sph(0.014, new THREE.MeshStandardMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0.9, roughness: 0.02 }), 0, 0, 0); m.userData = { x: (r() - 0.5) * 1.9, z0: GB[0] + 0.05 + r() * 0.9, ph: r() }; W.add(m); return m; });
    W.drip = W.add(W.flow([[1.5, 0.43, 1.05], [1.5, 0.25, 1.05], [1.5, 0.1, 1.05]], '#8ad0ff', 0.02, 2));
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 8 + r() * 25; const z = Math.sin(a) * d; if (z < -12) continue; W.place(i % 3 ? 'rock_07' : 'shrub_04', Math.cos(a) * d, z, 0.8 + r(), r() * 6); }
    W.place('boulder_01', 4, -5, 1.4, 0.3, 0); W.place('plastic_jerrycan', -1.8, 1.6, 1, 0.8, 0);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.waves.forEach(f => fl(f, true, 1));
    const P = W.st; const bOn = t > Wt('basin', 2) - 0.5; P.S.visible = bOn; const paint = sm(pr(t, Wt('black', 2) - 0.6, LS[3] - 0.3)); P.blackM.color.setRGB(lerp(0.42, 0.04, paint), lerp(0.42, 0.04, paint), lerp(0.42, 0.045, paint));
    const wk = sm(pr(t, Wt('pours', 3) - 0.2, LS[4] - 0.4)); P.water.visible = wk > 0.01; P.water.scale.y = Math.max(0.01, wk); P.water.position.y = BY + WT * wk / 2; fl(W.pourF, t > Wt('pours', 3) - 0.3 && t < LS[4] - 0.4, 3);
    const gk = eo(pr(t, Wt('glass', 4) - 0.5, Wt('glass', 4) + 0.9)); P.glass.visible = gk > 0.01; P.glass.position.y = (GB[1] + GF[1]) / 2 + 0.02 + (1 - gk) * 1.5; P.gutter.visible = t > Wt('glass', 4) + 1; W.pipe.visible = P.gutter.visible;
    const cut = !!s.cut; P.sides[1].visible = !cut; P.front.visible = true;
    W.extra.forEach(E => { E.S.visible = t > LS[11] - 0.3; E.blackM.color.setRGB(0.04, 0.04, 0.045); });
    const warm = sm(pr(t, Wt('heats', 5) - 0.5, LS[6])); P.waterM.color.setRGB(lerp(0.23, 0.32, warm), lerp(0.48, 0.38, warm), lerp(0.54, 0.36, warm)); P.waterM.opacity = 0.55;
    W.rays.forEach(f => fl(f, t > Wt('sunlight', 5) - 0.6 && t < LS[8], 2));
    W.heat.forEach(m => { const u = m.userData, f = (t * 0.7 + u.ph) % 1; m.visible = t > Wt('heats', 5) - 0.3 && t < LS[6] + 1; m.position.set(u.x, BY + 0.01 + f * WT, u.z); });
    const vOn = t > Wt('evaporates', 6) - 0.4 && t < LS[11]; W.vap.forEach(m => { const u = m.userData, f = (t * 0.25 + u.ph) % 1; m.visible = vOn; const top = gY(u.z) - 0.04; m.position.set(u.x + Math.sin(t + u.ph * 9) * 0.03, lerp(BY + WT, top, f), u.z); m.material.opacity = 0.55 * Math.sin(f * Math.PI) + 0.1; });
    const iOn = t > Wt('salt', 7) - 0.4; W.imp.forEach((m, i) => { const u = m.userData; m.visible = iOn && P.water.visible; m.position.set(u.x, BY + 0.015 + 0.02 * Math.abs(Math.sin(t + u.ph * 9)), u.z); });
    const dOn = t > Wt('droplets', 9) - 0.6, run = t > Wt('slope', 10) - 0.5; W.drop.forEach(m => { const u = m.userData; m.visible = dOn; const grow = sm(pr(t, Wt('droplets', 9) - 0.6, LS[10])); m.scale.setScalar(0.4 + grow * 0.8); let z = u.z0; if (run) { const f = ((t - Wt('slope', 10)) * 0.18 + u.ph) % 1; z = lerp(u.z0, GF[0], cl(f * 1.3)); } m.position.set(u.x, gY(z) - 0.035, z); });
    const jOn = t > Wt('jug', 10) - 1; fl(W.drip, jOn, 2); const jk = cl((t - Wt('jug', 10) + 1) / 9); W.jugW.visible = jOn; W.jugW.position.y = 0.05 + jk * 0.35; W.jugW.scale.setScalar(1 + jk * 0.8);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [4, 1.8, 9], cam2: [3.4, 1.8, 8.2], look: [0, 1, -4], fov: 56, shadow: 30, focus: [1.5, 0, 4], robot: { at: [1.5, 0, 4], ry: 2.6, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [-1.2, 1.9, 6.2], cam2: [-1.6, 1.8, 5.6], look: [-4, 0.5, 3], fov: 52, shadow: 14, focus: [-4, 0.4, 3] });
    sh(L(2), L(4), { cam: [2.2, 2.0, 3.0], cam2: [1.8, 1.8, 2.6], look: [0, 0.4, 0], fov: 52, shadow: 10, focus: [0, 0.4, 0] });
    sh(L(4), L(5), { cam: [2.6, 1.7, 2.8], cam2: [2.3, 1.6, 2.4], look: [0, 0.7, 0], fov: 52, shadow: 10, focus: [0, 0.7, 0] });
    sh(L(5), L(8), { cam: [2.5, 0.85, 0.15], cam2: [2.2, 0.8, 0.1], look: [0, 0.6, 0], fov: 50, shadow: 10, focus: [0.5, 0.55, 0], cut: true });
    sh(L(8), L(10), { cam: [1.6, 0.78, 0.25], cam2: [1.45, 0.76, 0.2], look: [0.3, 0.68, -0.05], fov: 48, shadow: 8, focus: [0.5, 0.7, 0], cut: true });
    sh(L(10), L(11), { cam: [2.3, 0.9, 1.8], cam2: [2.1, 0.85, 1.6], look: [0.9, 0.5, 0.7], fov: 50, shadow: 8, focus: [1, 0.5, 0.8], cut: true });
    sh(L(11), L(12), { cam: [3.5, 3.2, 6.5], cam2: [2.6, 3, 5.8], look: [0, 0.4, 0], fov: 56, shadow: 20, focus: [0, 0.4, 0] });
    sh(L(12), D + 1, { cam: [4.6, 2.0, 7.6], cam2: [5.0, 2.2, 8.2], look: [0.3, 0.6, 0.3], fov: 54, shadow: 14, focus: [2.4, 0, 2.6], robot: { at: [2.4, 0, 2.6], ry: -0.3, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['drink', 0, 'NOT SAFE TO DRINK', 'p'], ['salt', 1, 'SALTY SEA, DIRTY WELL', 'p'], ['black', 2, 'BLACK BASIN', 'n'], ['salty', 3, 'A FEW CM OF SALT WATER', 'n'], ['glass', 4, 'SLOPING GLASS', 'n'], ['heats', 5, 'SUN HEATS THE WATER', 'n'],
    ['vapour', 6, 'INVISIBLE VAPOUR', 'n'], ['germs', 7, 'SALT, DIRT, GERMS STAY', 'ok'], ['cooler', 8, 'COOLER GLASS', 'n'], ['pure', 9, 'PURE WATER DROPLETS', 'ok'], ['gutter', 10, 'GUTTER → JUG', 'ok'], ['litres', 11, 'A FEW LITRES PER M² A DAY', 'ok'], ['still', 12, 'SOLAR STILL', 'ok']],
  pins: [],
}, AS);
