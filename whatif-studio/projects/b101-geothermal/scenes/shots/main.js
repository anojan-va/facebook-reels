// Geothermal power plant — surface plant on dry ground; x-ray section (plane z≈-1) shows rock layers to y -64 with hot cracked rock,
// production well at x -20, injection well at x 34. Turbine hall lab at V. Cooling towers at z -50.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['dry_ground_rocks', 'dirty_concrete', 'metal_plate', 'corrugated_iron_02', 'rusty_metal_02', 'asphalt_02'], mod: ['shrub_03', 'rock_07', 'boulder_01'] });
const V = [0, 0, 600], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const PX = -20, IX = 34, DEP = -60;

reel({
  env: { hdri: 'goegap', sunI: 3.4, envI: 1.0, skyRadius: 300, skyHeight: 8 }, ground: { tex: 'dry_ground_rocks', rep: 16, radius: 700, tint: '#a89880' },
  build(W) {
    const r = rngf(101), conc = W.pbr('dirty_concrete', { rep: 3, tint: '#e0dcd4' }), plate = W.pbr('metal_plate', { rep: 3, tint: '#d8dce0' });
    for (let i = 0; i < 30; i++) W.place(i % 3 ? 'rock_07' : 'shrub_03', -150 + r() * 300, -150 + r() * 140, 1 + r() * 2, r() * 6, 0);
    // section block (x-ray)
    const S = new THREE.Group(); W.add(S); W.sec = S;
    const lay = [[0, -8, 0x8a6a48], [-8, -26, 0xb89a70], [-26, -38, 0x7a7670], [-38, -66, 0xb0482a]];
    lay.forEach(([a, b, c], i) => S.add(W.box(180, a - b, 2, new THREE.MeshStandardMaterial({ color: c, roughness: 1, emissive: i === 3 ? 0x5a1000 : 0x000000 }), 10, (a + b) / 2, -3, 0.01)));
    W.glow = W.box(180, 14, 2.1, new THREE.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: 0.35, depthWrite: false }), 10, -59, -2.9, 0.01); S.add(W.glow);
    W.cracks = []; for (let i = 0; i < 26; i++) { const c = W.box(0.35, 4 + r() * 8, 0.2, new THREE.MeshBasicMaterial({ color: 0x2a0c04 }), -60 + r() * 140, -44 - r() * 18, -1.8, 0.01); c.rotation.z = (r() - 0.5) * 1.6; S.add(c); W.cracks.push(c); }
    W.cw = W.cracks.slice(0, 14).map(c => W.add(W.flow([[c.position.x - 2, c.position.y - 3, -1.5], [c.position.x + 2, c.position.y + 3, -1.5]], '#5ab8ff', 0.25, 2)));
    // wells (section tubes)
    W.pw = W.tube([new THREE.Vector3(PX, 0.5, -1.4), new THREE.Vector3(PX, DEP, -1.4)], 0.9, new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.6, roughness: 0.4 })); S.add(W.pw);
    W.iw = W.tube([new THREE.Vector3(IX, 0.5, -1.4), new THREE.Vector3(IX, DEP, -1.4)], 0.9, new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.6, roughness: 0.4 })); S.add(W.iw);
    W.drill = new THREE.Group(); S.add(W.drill); W.drill.add(W.box(0.6, 1, 0.6, W.mat.dark, 0, -0.5, 0, 0.01)); W.bit = W.cyl(1.2, 0.3, 2, W.mat.yellow, 0, -1, 0, 12); W.drill.add(W.bit); W.drill.position.set(PX, 0, -1.2);
    W.upW = W.add(W.flow([[PX, DEP, -0.2], [PX, -24, -0.2]], '#ff8a3a', 0.4, 4)); W.upS = W.add(W.flow([[PX, -24, -0.2], [PX, 2, -0.2]], '#ffffff', 0.5, 6));
    W.down = W.add(W.flow([[IX, 2, -0.2], [IX, DEP, -0.2]], '#5ab8ff', 0.4, 4));
    W.loop = W.add(W.flow([[IX, DEP - 1, -0.2], [IX - 15, -55, -0.2], [PX + 15, -55, -0.2], [PX, DEP - 1, -0.2]], '#ff6a2a', 0.4, 3));
    W.therm = new THREE.Group(); W.therm.position.set(PX + 10, -56, -0.8); S.add(W.therm); W.therm.add(W.cyl(0.6, 0.6, 10, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }), 0, 5, 0, 12)); W.therm.add(W.sph(1.1, new THREE.MeshBasicMaterial({ color: 0xff2a1a }), 0, 0, 0)); W.tf = W.cyl(0.42, 0.42, 1, new THREE.MeshBasicMaterial({ color: 0xff2a1a }), 0, 0.5, 0, 10); W.therm.add(W.tf);
    // rig
    W.rig = new THREE.Group(); W.rig.position.set(PX, 0, 0); W.add(W.rig); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = W.line(new THREE.Vector3(a * 3.4, 0, b * 3.4), new THREE.Vector3(a * 0.6, 26, b * 0.6), 0.25, W.mat.red); W.rig.add(l); });
    for (let k = 1; k < 6; k++) { const w = 3.4 - k * 0.55; W.rig.add(W.box(w * 2, 0.2, 0.2, W.mat.red, 0, k * 4.3, w, 0.01)); W.rig.add(W.box(w * 2, 0.2, 0.2, W.mat.red, 0, k * 4.3, -w, 0.01)); }
    W.rig.add(W.box(8, 1.2, 8, W.mat.dark, 0, 0.6, 0, 0.05));
    // wellheads
    W.wh = [PX, IX].map(x => { const g = new THREE.Group(); g.position.set(x, 0, 0); g.add(W.cyl(1, 1, 3, W.mat.green, 0, 1.5, 0, 12)); g.add(W.cyl(1.6, 1.6, 0.4, W.mat.dark, 0, 3, 0, 16)); W.add(g); return g; });
    // powerhouse + pipes
    W.plant = new THREE.Group(); W.add(W.plant);
    W.plant.add(W.box(24, 12, 14, W.pbr('corrugated_iron_02', { rep: 3, tint: '#e8ecf0' }), 0, 6, -25, 0.1)); W.plant.add(W.box(24.2, 0.8, 0.2, new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), 0, 8, -17.9, 0.01));
    W.plant.add(W.tube([new THREE.Vector3(PX, 3, 0), new THREE.Vector3(PX, 4, -6), new THREE.Vector3(PX + 6, 4, -24), new THREE.Vector3(-12, 5, -25)], 0.7, W.mat.steel));
    W.plant.add(W.tube([new THREE.Vector3(12, 4, -25), new THREE.Vector3(26, 3, -36), new THREE.Vector3(40, 2.5, -44)], 0.6, W.mat.steel));
    W.plant.add(W.tube([new THREE.Vector3(48, 2, -42), new THREE.Vector3(42, 2, -16), new THREE.Vector3(IX, 3, 0)], 0.6, W.mat.blue));
    for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.position.set(-60 + k * 30, 0, -70); [-1, 1].forEach(s => g.add(W.box(0.4, 22, 0.4, W.mat.galv, s * 2, 11, 0, 0.01))); g.add(W.box(7, 0.4, 0.4, W.mat.galv, 0, 21, 0, 0.01)); W.plant.add(g); }
    W.sfl = W.add(W.flow([[PX, 4.6, 0], [PX, 5, -6], [PX + 6, 5, -24], [-12, 6, -25]], '#ffffff', 0.35, 6));
    // cooling towers
    const prof = []; for (let i = 0; i <= 20; i++) { const y = i / 20 * 26; prof.push(new THREE.Vector2(6 + 4.2 * Math.pow((y - 17) / 17, 2), y)); }
    W.towers = [44, 64].map(x => { const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.9, side: THREE.DoubleSide })); m.position.set(x, 0, -50); m.castShadow = m.receiveShadow = true; W.add(m); return m; });
    W.plumes = [[44, 26, -50, 5], [64, 26, -50, 5], [PX, 5, 0, 1.2]].map(([x, y, z, rr]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(900 * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: rr * 0.55, transparent: true, opacity: 0.22, depthWrite: false })); p.userData = { x, y, z, rr }; W.add(p); return p; });
    // lab: turbine + generator
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    LB.add(W.box(40, 0.4, 14, conc, 0, -0.2, 0, 0.02));
    W.casing = W.box(14, 7, 0.2, new THREE.MeshStandardMaterial({ color: 0x8a9aa8, transparent: true, opacity: 0.25, depthWrite: false }), -6, 4.5, -3.6, 0.01); LB.add(W.casing);
    W.trot = new THREE.Group(); W.trot.position.set(-6, 4.5, 0); LB.add(W.trot); const sh = W.cyl(0.5, 0.5, 30, W.mat.steel, 0, 0, 0, 12); sh.rotation.z = Math.PI / 2; sh.position.x = 6; W.trot.add(sh);
    for (let d = 0; d < 6; d++) { const x = -5 + d * 2, R = 1.6 + d * 0.35; for (let k = 0; k < 16; k++) { const b = W.box(0.3, R, 0.5, W.mat.brass, x, 0, 0, 0.02); b.geometry.translate(0, R / 2 + 0.4, 0); b.rotation.x = k * Math.PI / 8; b.rotation.y = 0.4; W.trot.add(b); } }
    W.gen = W.cyl(3, 3, 7, new THREE.MeshStandardMaterial({ color: 0x5a6a7a, metalness: 0.6, roughness: 0.4, emissive: 0x000000 }), 10, 4.5, 0, 32); W.gen.rotation.z = Math.PI / 2; LB.add(W.gen);
    W.lst = [-1.5, 0, 1.5].map(o => W.add(W.flow([[V[0] - 18, V[1] + 4.5 + o, V[2] + 1], [V[0] - 12, V[1] + 4.5 + o, V[2] + 1], [V[0], V[1] + 4.5 + o * 1.8, V[2] + 1], [V[0], V[1] - 1, V[2] + 1]], '#ffffff', 0.25, 5)));
    W.lpw = W.add(W.flow([[V[0] + 14, V[1] + 6, V[2]], [V[0] + 18, V[1] + 12, V[2]], [V[0] + 30, V[1] + 14, V[2]]], '#ffd84a', 0.35, 5));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.sec.visible = xr && !s.lab; W.lab.visible = !!s.lab;
    const dp = pr(t, LS[2] + 0.3, LS[3] - 0.2); W.drill.visible = t > LS[2] && t < LS[3]; W.drill.scale.y = 1; W.drill.children[0].scale.y = Math.max(0.01, -DEP * dp); W.drill.children[0].position.y = DEP * dp / 2; W.bit.position.y = DEP * dp - 1; W.bit.rotation.y = t * 10;
    W.pw.visible = t > LS[3] - 0.3; W.iw.visible = t > LS[9] - 0.3;
    W.rig.visible = t > LS[2] - 0.3 && t < LS[4]; W.wh[0].visible = t > LS[3]; W.wh[1].visible = t > LS[9] - 0.3;
    W.cw.forEach(f => fl(f, xr && t > LS[3] - 0.2, 2));
    W.therm.visible = t > LS[4] - 0.2 && t < LS[5] + 0.5; W.tf.scale.y = 1 + 8.5 * eo(pr(t, LS[4], LS[4] + 2.5)); W.tf.position.y = W.tf.scale.y / 2;
    fl(W.upW, xr && t > LS[5]); fl(W.upS, xr && t > LS[5] + 0.8, 6); fl(W.down, xr && t > LS[9]); fl(W.loop, xr && t > LS[10] - 0.3);
    W.glow.material.opacity = 0.28 + 0.1 * Math.sin(t * 2);
    W.plant.visible = t > LS[6] - 0.3; W.towers.forEach(m => { m.visible = t > LS[8] - 0.3; m.scale.y = Math.max(0.01, eo(pr(t, LS[8] - 0.3, LS[8] + 1.4))); });
    fl(W.sfl, t > LS[6] && !xr, 6);
    W.plumes.forEach((p, k) => { const on = k < 2 ? t > LS[8] + 0.6 : t > LS[5] + 1 && t < LS[6] + 0.5; p.visible = on && !xr; if (!p.visible) return; const a = p.geometry.attributes.position.array, { x, y, z, rr } = p.userData;
      for (let i = 0; i < 900; i++) { const u = ((i / 900) + t * 0.08) % 1, j = (i * 9.137) % 1, q = (i * 4.71) % 1; a[i * 3] = x + (j - 0.5) * rr * (1 + u * 2) + u * 6; a[i * 3 + 1] = y + u * rr * 5; a[i * 3 + 2] = z + (q - 0.5) * rr * (1 + u * 2); } p.geometry.attributes.position.needsUpdate = true; });
    const tr = t > LS[6] - 0.3; W.trot.rotation.x = tr ? -(t - LS[6]) * 9 : 0; W.lst.forEach(f => fl(f, !!s.lab && tr, 6));
    const gOn = t > Wt('generator', 7); W.gen.material.emissive.setRGB(gOn ? 0.35 : 0, gOn ? 0.25 : 0, 0); fl(W.lpw, !!s.lab && gOn, 5);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const X = { xray: true };
    sh(0, L(1), { cam: [10, -10, 150], cam2: [10, -16, 130], look: [10, -30, 0], fov: 56, shadow: 200, focus: [10, -30, 0], ...X });
    const a1 = [PX + 6, 0, 10], l1 = [PX, 4, -40], c1 = rob(a1, l1, 8.5, 2.9);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.6, c1[1] + 0.2, c1[2] - 0.4], look: l1, fov: 56, shadow: 60, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [PX + 30, -10, 80], cam2: [PX + 26, -20, 72], look: [PX, -20, 0], fov: 56, shadow: 160, focus: [PX, -20, 0], ...X });
    sh(L(3), L(4), { cam: [PX + 10, -50, 40], cam2: [PX + 8, -52, 34], look: [PX + 4, -52, 0], fov: 54, shadow: 80, focus: [PX, -52, 0], ...X });
    sh(L(4), L(5), { cam: [PX + 8, -50, 30], cam2: [PX + 7, -51, 26], look: [PX + 6, -52, 0], fov: 54, shadow: 80, focus: [PX + 6, -52, 0], ...X });
    sh(L(5), L(6), { cam: [PX + 22, -26, 64], cam2: [PX + 18, -22, 60], look: [PX, -26, 0], fov: 56, shadow: 120, focus: [PX, -26, 0], ...X });
    sh(L(6), L(7), { cam: [V[0] - 14, V[1] + 9, V[2] + 16], cam2: [V[0] - 10, V[1] + 9, V[2] + 15], look: [V[0] - 4, V[1] + 4.5, V[2]], fov: 52, shadow: 40, focus: [V[0] - 5, 4.5, V[2]], xray: true, lab: true });
    sh(L(7), L(8), { cam: [V[0] + 16, V[1] + 9, V[2] + 18], cam2: [V[0] + 12, V[1] + 9, V[2] + 17], look: [V[0] + 6, V[1] + 5, V[2]], fov: 52, shadow: 40, focus: [V[0] + 8, 5, V[2]], xray: true, lab: true });
    sh(L(8), L(9), { cam: [20, 14, 20], cam2: [16, 16, 16], look: [54, 18, -50], fov: 56, shadow: 160, focus: [54, 10, -50] });
    sh(L(9), L(10), { cam: [IX + 20, -24, 64], cam2: [IX + 16, -28, 60], look: [IX, -28, 0], fov: 56, shadow: 120, focus: [IX, -28, 0], ...X });
    sh(L(10), L(11), { cam: [8, -24, 130], cam2: [8, -26, 120], look: [8, -26, 0], fov: 56, shadow: 200, focus: [8, -26, 0], ...X });
    sh(L(11), L(12), { cam: [-40, 24, 60], cam2: [-34, 22, 54], look: [20, 8, -30], fov: 56, shadow: 200, focus: [20, 8, -30], night: true });
    const aF = [-6, 0, 12], lF = [40, 12, -40], cF = rob(aF, lF, 8.5, 3);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 1, cF[1] + 0.5, cF[2] + 1], look: lF, fov: 56, shadow: 120, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['boiling', 0, 'HOTTER THAN BOILING WATER', 'p'], ['electricity', 1, 'HEAT → ELECTRICITY?', 'n'], ['drills', 2, 'DRILL MORE THAN 2 KM', 'n'], ['cracked', 3, 'HOT WATER IN CRACKED ROCK', 'n'], ['pressure', 4, '200°C — BUT NO BOILING', 'p'],
    ['steam', 5, 'PRESSURE DROPS → STEAM', 'ok'], ['turbine', 6, 'STEAM SPINS A TURBINE', 'n'], ['generator', 7, 'GENERATOR MAKES POWER', 'ok'], ['towers', 8, 'COOLED BACK TO WATER', 'n'], ['pumps', 9, 'PUMPED BACK DOWN', 'n'],
    ['cycle', 10, 'THE CYCLE NEVER STOPS', 'ok'], ['night', 11, 'DAY AND NIGHT', 'ok'], ['geothermal', 12, 'GEOTHERMAL POWER PLANT', 'ok']],
  pins: [],
}, AS);
