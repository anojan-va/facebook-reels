// Bullet train brakes — the train stays at the origin (nose at x 0, cars to x -200) and the scenery scrolls by S(t).
// Catenary wire overhead, second track at z 6. Station platform arrives at the end. X-ray lab at V: wheel, motor, disc, pads, sensor.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['dirty_concrete', 'leafy_grass', 'asphalt_02', 'metal_plate', 'stone_tiles_02', 'brown_planks_05', 'aerial_rocks_02', 'white_plaster_02'], mod: ['shrub_03', 'shrub_04'] });
const V = [0, 0, 600], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const V0 = 83, NC = 8, CL = 25;
let T1 = 0, T2 = 1;
const S = t => t < T1 ? V0 * t : t < T2 ? V0 * T1 + V0 * (t - T1) - 0.5 * V0 / (T2 - T1) * (t - T1) ** 2 : V0 * T1 + 0.5 * V0 * (T2 - T1);
const vel = t => t < T1 ? V0 : t < T2 ? V0 * (1 - (t - T1) / (T2 - T1)) : 0;
const wrap = (x, L) => ((x % L) + L) % L - L / 2;

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.2, envI: 1.0, skyRadius: 300, skyHeight: 8 }, ground: { tex: 'leafy_grass', rep: 16, radius: 700, tint: '#7a8a58' },
  build(W) {
    const r = rngf(100), conc = W.pbr('dirty_concrete', { rep: 20, tint: '#b8b4ac' });
    // track beds + rails (static)
    [0, 6].forEach(z => { W.add(W.box(1200, 0.6, 4.6, W.pbr('aerial_rocks_02', { rep: 60, tint: '#8a8478' }), 0, 0.3, z, 0.05)); [-0.75, 0.75].forEach(o => W.add(W.box(1200, 0.18, 0.14, W.mat.steel, 0, 0.95, z + o, 0.01))); });
    W.add(W.box(1200, 0.4, 0.3, W.mat.dark, 0, 7.6, 0, 0.01)); W.add(W.box(1200, 0.4, 0.3, W.mat.dark, 0, 7.6, 6, 0.01));
    // scrolling sleepers (instanced), poles, buildings
    const NS = 400; W.sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.2, 2.6), W.mat.concrete, NS * 2); W.sl.frustumCulled = false; W.add(W.sl);
    W.poles = [...Array(30)].map(() => { const g = new THREE.Group(); g.add(W.box(0.5, 9, 0.5, W.mat.galv, 0, 4.5, -3.4, 0.01)); g.add(W.box(0.3, 0.3, 11, W.mat.galv, 0, 8.4, 2.2, 0.01)); W.add(g); return g; });
    W.bld = [...Array(24)].map((_, i) => { const h = 6 + r() * 26; const b = W.box(10 + r() * 14, h, 10 + r() * 10, W.pbr('white_plaster_02', { rep: 2, tint: ['#e8e0d4', '#d8dce4', '#f0e8dc'][i % 3] }), 0, h / 2, (i % 2 ? -1 : 1) * (40 + r() * 80) + 3, 0.1); b.userData.x = r() * 1600; W.add(b); return b; });
    W.trees = [...Array(60)].map((_, i) => { const g = new THREE.Group(); g.add(W.cyl(0.3, 0.4, 3, W.mat.woodDark, 0, 1.5, 0, 6)); g.add(W.sph(2.2 + r(), new THREE.MeshStandardMaterial({ color: 0x3a5a2a, roughness: 1 }), 0, 4.4, 0)); g.position.z = (i % 2 ? -1 : 1) * (14 + r() * 30) + 3; g.userData.x = r() * 1200; W.add(g); return g; });
    // train
    W.train = new THREE.Group(); W.add(W.train); W.wheels = [];
    const body = W.mat.white, stripe = new THREE.MeshStandardMaterial({ color: 0x1a4ab0, roughness: 0.4 }), win = new THREE.MeshStandardMaterial({ color: 0x101418, roughness: 0.1, metalness: 0.5 });
    for (let c = 0; c < NC; c++) { const x0 = -c * CL - CL / 2; const g = new THREE.Group(); g.position.x = x0; W.train.add(g);
      g.add(W.box(CL - 0.6, 3.4, 3.4, body, 0, 2.9, 0, 0.6)); g.add(W.box(CL - 0.5, 0.5, 3.45, stripe, 0, 2.1, 0, 0.1)); g.add(W.box(CL - 3, 0.7, 3.46, win, 0, 3.4, 0, 0.1));
      [-1, 1].forEach(s => { const bg = new THREE.Group(); bg.position.x = s * (CL / 2 - 4); g.add(bg); bg.add(W.box(3.6, 0.6, 2.6, W.mat.dark, 0, 1.0, 0, 0.05)); [-0.9, 0.9].forEach(o => [-0.75, 0.75].forEach(z => { const w = W.cyl(0.45, 0.45, 0.2, W.mat.steel, o, 0.95, z, 14); w.rotation.x = Math.PI / 2; bg.add(w); W.wheels.push(w); })); });
      if (c === 3) { g.add(W.line(new THREE.Vector3(-1, 4.6, 0), new THREE.Vector3(1, 7.4, 0), 0.08, W.mat.dark)); g.add(W.box(0.2, 0.15, 1.6, W.mat.dark, 1, 7.45, 0, 0.01)); } }
    const nose = W.sph(1.7, body, 6, 2.6, 0); nose.scale.set(5.2, 1, 1); W.train.add(nose); const ns = W.sph(1.72, stripe, 6, 2.1, 0); ns.scale.set(5.2, 0.3, 1.01); W.train.add(ns);
    W.cab = W.box(3.2, 0.2, 3.0, W.mat.dark, -3, 1.4, 0, 0.05); W.train.add(W.cab);
    // other train on track 2 (receives power)
    W.other = new THREE.Group(); W.add(W.other); for (let c = 0; c < 6; c++) W.other.add(W.box(CL - 0.6, 3.4, 3.4, body, c * CL, 2.9, 6, 0.6)); const n2 = W.sph(1.7, body, -6, 2.6, 6); n2.scale.set(5.2, 1, 1); W.other.add(n2);
    W.pw = W.add(W.flow([[-80, 7.4, 0], [-200, 7.4, 0], [-400, 7.4, 3], [-500, 7.4, 6]], '#ffd84a', 0.35, 10));
    W.pw2 = W.add(W.flow([[-75, 4.8, 0], [-75, 7.4, 0]], '#ffd84a', 0.35, 3));
    // sensor markers under each bogie
    W.sens = []; W.train.children.forEach(g => { if (g.type === 'Group') g.children.forEach(bg => { if (bg.type === 'Group') { const m = W.sph(0.35, new THREE.MeshBasicMaterial({ color: 0x3ae07a }), 0, 0.5, 1.6); bg.add(m); W.sens.push(m); } }); });
    // earthquake sensor + rings
    W.seis = new THREE.Group(); W.add(W.seis); W.seis.add(W.box(2, 2, 2, W.mat.yellow, 0, 1, 0, 0.1)); W.seis.add(W.cyl(0.08, 0.08, 4, W.mat.dark, 0, 3, 0, 6));
    W.rings = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.4; W.seis.add(m); return m; });
    W.alarm = W.sph(0.5, new THREE.MeshBasicMaterial({ color: 0xff2a2a }), 0, 5.2, 0); W.seis.add(W.alarm);
    // station
    W.st = new THREE.Group(); W.add(W.st);
    W.st.add(W.box(230, 1.4, 8, W.pbr('stone_tiles_02', { rep: 30 }), -100, 0.7, -5.6, 0.05)); W.st.add(W.box(230, 0.1, 0.4, W.mat.yellow, -100, 1.45, -1.9, 0.01));
    for (let x = -210; x <= 10; x += 20) W.st.add(W.box(0.5, 6, 0.5, W.mat.galv, x, 4, -8, 0.01)); W.st.add(W.box(230, 0.4, 9, W.pbr('metal_plate', { rep: 20, tint: '#e0e4e8' }), -100, 7.2, -5.6, 0.05));
    W.st.add(W.box(12, 2.4, 0.3, new THREE.MeshStandardMaterial({ color: 0x1a4ab0 }), 0, 5.4, -9.5, 0.02));
    // lab: one wheelset + motor + disc
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    LB.add(W.box(30, 0.4, 0.3, W.mat.steel, 0, 0, -3, 0.01)); LB.add(W.box(30, 0.4, 0.3, W.mat.steel, 0, 0, 3, 0.01));
    W.lw = new THREE.Group(); W.lw.position.set(0, 3.2, 0); LB.add(W.lw); [-3, 3].forEach(z => { const w = W.cyl(3, 3, 0.6, new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.7, roughness: 0.35 }), 0, 0, z, 40); w.rotation.x = Math.PI / 2; W.lw.add(w); for (let k = 0; k < 6; k++) { const sp = W.box(0.3, 5.4, 0.62, W.mat.dark, 0, 0, z, 0.02); sp.rotation.z = k * Math.PI / 6; W.lw.add(sp); } });
    const ax = W.cyl(0.4, 0.4, 6.6, W.mat.steel, 0, 0, 0, 12); ax.rotation.x = Math.PI / 2; W.lw.add(ax);
    W.disc = W.cyl(2, 2, 0.4, new THREE.MeshStandardMaterial({ color: 0x8a8a90, metalness: 0.8, roughness: 0.35, emissive: 0x000000 }), 0, 0, -4.3, 40); W.disc.rotation.x = Math.PI / 2; W.lw.add(W.disc);
    W.pads = [-1, 1].map(s => { const p = W.box(1.2, 1.4, 0.4, new THREE.MeshStandardMaterial({ color: 0xc83a2e }), 0, 4.8, -4.3 + s * 0.9, 0.05); LB.add(p); return p; });
    W.cal = W.box(1.6, 1.6, 2.4, W.mat.dark, 0, 5.6, -4.3, 0.1); LB.add(W.cal);
    W.motor = W.cyl(1.8, 1.8, 3.2, new THREE.MeshStandardMaterial({ color: 0x4a5a6a, metalness: 0.6, roughness: 0.4, emissive: 0x000000 }), -6, 3.2, 1.4, 32); W.motor.rotation.x = Math.PI / 2; LB.add(W.motor);
    W.rotor = new THREE.Group(); W.rotor.position.set(-6, 3.2, 3.1); LB.add(W.rotor); for (let k = 0; k < 4; k++) { const b = W.box(0.25, 2.8, 0.2, W.mat.copper, 0, 0, 0, 0.02); b.rotation.z = k * Math.PI / 4; W.rotor.add(b); }
    LB.add(W.box(6, 0.8, 0.8, W.mat.brass, -3, 3.2, 1.4, 0.05));
    LB.add(W.box(30, 0.3, 0.3, W.mat.dark, 0, 13, 0, 0.01));
    W.fIn = W.add(W.flow([[V[0] - 6, V[1] + 13, V[2] + 1.4], [V[0] - 6, V[1] + 5.2, V[2] + 1.4], [V[0] - 3, V[1] + 3.2, V[2] + 1.4], [V[0], V[1] + 3.2, V[2] + 1.4]], '#ffd84a', 0.25, 4));
    W.fOut = W.add(W.flow([[V[0], V[1] + 3.2, V[2] + 1.4], [V[0] - 3, V[1] + 3.2, V[2] + 1.4], [V[0] - 6, V[1] + 5.2, V[2] + 1.4], [V[0] - 6, V[1] + 13, V[2] + 1.4], [V[0] + 14, V[1] + 13, V[2]]], '#3ae0ff', 0.25, 4));
    W.sparks = W.add(W.flow([[V[0] + 1.6, V[1] + 4.4, V[2] - 4.3], [V[0] + 4, V[1] + 1, V[2] - 4.3]], '#ff8a2a', 0.2, 6));
    W.lsens = W.sph(0.4, new THREE.MeshBasicMaterial({ color: 0x3ae07a }), -2, 1.2, 3.6); LB.add(W.lsens);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    T1 = LS[4]; T2 = LS[11] + 2.6; const x = S(t), v = vel(t);
    W.lab.visible = xr;
    const m4 = new THREE.Matrix4(); for (let i = 0; i < 400; i++) [0, 6].forEach((z, k) => { m4.makeTranslation(wrap(i * 3 - x, 1200), 0.75, z); W.sl.setMatrixAt(i * 2 + k, m4); }); W.sl.instanceMatrix.needsUpdate = true;
    W.poles.forEach((g, i) => g.position.x = wrap(i * 40 - x, 1200));
    W.bld.forEach(b => b.position.x = wrap(b.userData.x - x, 1600)); W.trees.forEach(g => g.position.x = wrap(g.userData.x - x, 1200));
    W.wheels.forEach(w => w.rotation.y = -x / 0.45);
    const XS = S(T2); W.st.position.x = XS - x; W.st.visible = Math.abs(XS - x) < 700;
    const oOn = t > LS[6] - 0.5 && t < LS[7] + 0.5; W.other.visible = oOn; W.other.position.x = lerp(-60, -560, pr(t, LS[6] - 0.5, LS[7] + 0.5));
    fl(W.pw, oOn && t > LS[6] && !xr, 8); fl(W.pw2, t > LS[5] && t < LS[7] && !xr, 4);
    const sOn = t > LS[9] - 0.2 && t < LS[10]; W.sens.forEach((m, i) => { m.visible = sOn; m.scale.setScalar(1 + 0.4 * Math.sin(t * 8 + i)); });
    const eOn = t > LS[10] - 0.2 && t < LS[11]; W.seis.visible = eOn; W.seis.position.set(14, 0, -14); W.rings.forEach((m, i) => { const k = ((t - LS[10]) * 0.6 + i / 3) % 1; m.scale.setScalar(1 + k * 30); m.material.opacity = 1 - k; }); W.alarm.visible = eOn && Math.sin(t * 12) > 0;
    // lab
    W.lw.rotation.z = -x / 3 * 0.25; W.rotor.rotation.z = -x * 0.3;
    const regen = t > LS[4] && t < LS[7]; fl(W.fIn, xr && t > LS[2] + 0.2 && t < Wt('around', 3) + 0.4, 4); fl(W.fOut, xr && regen, 4);
    W.motor.material.emissive.setRGB(regen ? 0.1 : 0, regen ? 0.4 : 0, regen ? 0.55 : 0);
    const discOn = t > LS[7] - 0.2 || (t > LS[2] && t < LS[3]); W.disc.visible = W.pads.every(Boolean) && discOn; W.pads.forEach(p => p.visible = discOn); W.cal.visible = discOn;
    const sq = (t > LS[2] && t < LS[3]) || t > LS[8]; W.pads.forEach((p, i) => p.position.z = -4.3 + (i ? 1 : -1) * (sq ? 0.42 : 0.9));
    const hot = t > LS[2] && t < LS[3] ? sm(pr(t, LS[2], LS[2] + 2)) : t > LS[8] ? 0.55 * sm(pr(t, LS[8], LS[8] + 1.5)) : 0; W.disc.material.emissive.setRGB(hot * 1.0, hot * 0.1, 0);
    fl(W.sparks, xr && t > LS[2] + 0.6 && t < LS[3], 6);
    W.lsens.visible = xr && t > LS[9] - 0.3; W.lsens.material.color.setRGB(0.2, 0.6 + 0.4 * Math.sin(t * 8), 0.4);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [26, 5, 22], cam2: [18, 4.4, 24], look: [-30, 3, 0], fov: 54, shadow: 120, focus: [-20, 3, 0] });
    const a1 = [-7, 4.6, 0], c1 = [2, 7.2, 6];
    sh(L(1), L(2), { cam: c1, cam2: [2.6, 7.2, 5.6], look: [-9, 5.4, 0], fov: 56, shadow: 30, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    const lab = (c, l, fov = 50) => ({ cam: [V[0] + c[0], V[1] + c[1], V[2] + c[2]], cam2: [V[0] + c[0] * 0.92, V[1] + c[1], V[2] + c[2] * 0.92], look: [V[0] + l[0], V[1] + l[1], V[2] + l[2]], fov, shadow: 40, focus: [V[0] + l[0], V[1] + l[1], V[2] + l[2]], xray: true });
    sh(L(2), L(3), lab([6, 7, -14], [0, 4, -1]));
    sh(L(3), L(4), lab([-8, 7, 18], [-4, 4, 1]));
    sh(L(4), L(5), lab([-2, 8, 22], [-3, 5, 0]));
    sh(L(5), L(6), lab([4, 12, 26], [-2, 7, 0], 54));
    sh(L(6), L(7), { cam: [-40, 26, 26], cam2: [-50, 26, 24], look: [-120, 5, 3], fov: 56, shadow: 160, focus: [-100, 5, 3] });
    sh(L(7), L(8), lab([10, 7, -12], [0, 4, -1]));
    sh(L(8), L(9), lab([5, 6, -11], [0, 4.2, -4.3], 46));
    sh(L(9), L(10), { cam: [-12, 1.5, 3.6], cam2: [-20, 1.5, 3.6], look: [-40, 0.8, 0.5], fov: 56, shadow: 60, focus: [-30, 1, 0] });
    sh(L(10), L(11), { cam: [34, 18, -40], cam2: [30, 18, -36], look: [0, 2, -4], fov: 56, shadow: 120, focus: [8, 2, -8], shake: 0.4 });
    sh(L(11), L(12), { cam: [40, 18, -40], cam2: [30, 15, -34], look: [-60, 3, -2], fov: 56, shadow: 200, focus: [-40, 3, -3] });
    const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
    const aF = [2, 1.4, -4.4], cF = rob(aF, [-20, 4, 0], 7, 2.4);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 0.6, cF[1] + 0.2, cF[2] - 0.6], look: [-20, 4, 0], fov: 56, shadow: 80, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['hundred', 0, '300 KM/H', 'p'], ['station', 1, 'STOP AT THE STATION', 'n'], ['hot', 2, 'NORMAL BRAKES GET RED HOT', 'p'], ['motors', 3, 'TURN THE MOTORS AROUND', 'n'], ['generators', 4, 'MOTORS BECOME GENERATORS', 'ok'],
    ['electricity', 5, 'SLOWS + MAKES ELECTRICITY', 'ok'], ['wires', 6, 'POWER BACK TO THE WIRES', 'ok'], ['disc', 7, 'DISC BRAKES ADDED', 'n'], ['heat', 8, 'PADS SQUEEZE → HEAT', 'n'], ['sensors', 9, 'NO WHEEL SLIPS OR LOCKS', 'ok'],
    ['earthquake', 10, 'EARTHQUAKE? AUTO BRAKES', 'p'], ['platform', 11, 'STOPS RIGHT AT THE PLATFORM', 'ok'], ['bullet', 12, 'BULLET TRAIN BRAKES', 'ok']],
  pins: [],
}, AS);
