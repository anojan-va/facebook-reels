// Wave energy (1 unit = 1 m). Sea surface y=0, seabed y=-30. Float at origin, tether to seabed pump on a concrete base.
// Wave crests travel +x; lift(x,t) = sum of gaussian humps. Underwater views use xray (dark bg) with a see-through surface sheet.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['dry_ground_rocks', 'dirty_concrete', 'white_plaster_02', 'asphalt_02'], mod: ['boulder_01', 'shrub_03'] });
const SB = -30, PY = -27, SHORE = 160;
const crests = t => [0, 1, 2].map(k => ((t * 7 + k * 45) % 135) - 67.5);
const lift = (x, t) => crests(t).reduce((s, c) => s + 1.8 * Math.exp(-(((x - c) / 9) ** 2)), 0);

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 30, radius: 330, tint: '#8a7a60' },
  build(W) {
    if (W.ground) W.ground.position.y = SB - 1.5;
    const r = rngf(148), conc = W.pbr('dirty_concrete', { rep: 2, tint: '#a8a49c' }), yel = M(0xe8b82a, 0.45, 0.4), steel = M(0x8a949c, 0.35, 0.8);
    W.sea = W.add(W.pool(640, 640, '#2a5a7a', 0.95, 60)); W.sea.userData.flowDir = [0.03, 0.01];
    W.crest = [0, 1, 2].map(() => { const m = W.cyl(1, 1, 300, M(0x2f6282, 0.12, 0.2), 0, 0, 0, 24); m.rotation.x = Math.PI / 2; W.add(m); return m; });
    W.surf = W.add(new THREE.Mesh(new THREE.PlaneGeometry(400, 160), new THREE.MeshBasicMaterial({ color: 0x5ab8e8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }))); W.surf.rotation.x = -Math.PI / 2; W.surf.position.x = 80;
    W.water = W.add(W.box(400, 30, 0.1, new THREE.MeshBasicMaterial({ color: 0x1a4a6a, transparent: true, opacity: 0.55, depthWrite: false }), 80, -15, -40, 0.01));
    W.xray = [W.surf, W.water];
    W.seabed = W.add(W.box(420, 1, 120, W.pbr('dry_ground_rocks', { rep: 30, tint: '#c8b890' }), 70, SB - 0.5, 0, 0.5));
    for (let i = 0; i < 40; i++) W.place('boulder_01', -100 + r() * 260, -50 + r() * 100, 0.6 + r() * 1.6, r() * 6, SB);
    // shore + houses
    W.add(W.box(120, 36, 240, W.pbr('dry_ground_rocks', { rep: 10, tint: '#9a8a6a' }), SHORE + 60, SB + 15, 0, 1)); W.winds = [];
    for (let i = 0; i < 14; i++) { const x = SHORE + 8 + (i % 7) * 12, z = -40 + Math.floor(i / 7) * 22 + r() * 4, h = 4 + r() * 3; W.add(W.box(8, h, 7, W.pbr('white_plaster_02', { rep: 1, tint: '#e0dcd4' }), x, 3 + h / 2, z, 0.1)); const w = W.add(W.box(5, 1.2, 0.1, glow(0xffd08a, 2.2), x, 3 + h * 0.55, z + 3.56, 0.01)); W.winds.push(w); }
    // work boat
    W.boat = new THREE.Group(); W.boat.position.set(-12, 0, 14); W.add(W.boat); W.boat.add(W.box(12, 1.6, 5, M(0xd8d8d8, 0.5, 0.3), 0, 0.2, 0, 0.3)); W.boat.add(W.box(12.05, 0.4, 5.05, M(0xc83a2a, 0.5, 0.3), 0, -0.4, 0, 0.1)); W.boat.add(W.box(3, 2.4, 3, M(0xe8e8e8, 0.4, 0.3), -3.5, 2.2, 0, 0.1)); W.boat.add(W.box(12, 0.08, 5, M(0x7a6a5a, 0.8), 0, 1.02, 0, 0.01));
    // float + tether + seabed unit
    const mk = () => { const g = new THREE.Group(); g.add(W.cyl(4, 4, 2, yel, 0, 0, 0, 40)); g.add(W.cyl(4.05, 4.05, 0.3, M(0x2a2a2a, 0.5, 0.5), 0, -0.2, 0, 40)); const d = new THREE.Mesh(new THREE.SphereGeometry(4, 40, 12, 0, 6.28, 0, 0.5), yel); d.position.y = -2.4; g.add(d); g.add(W.cyl(0.15, 0.15, 2.5, steel, 0, 2.2, 0, 8)); g.add(W.sph(0.3, glow(0xff5a3a, 2), 0, 3.5, 0, 10)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
    W.float = mk(); W.add(W.float);
    W.tether = W.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 8), M(0x2a2a2a, 0.6, 0.5)));
    W.base = W.add(W.box(10, 3, 10, conc, 0, SB + 1.5, 0, 0.2));
    W.pump = W.add(W.cyl(1.4, 1.4, 6, seeThrough(0xb8c8d8, 0.28), 0, PY + 3, 0, 24)); W.pumpCap = W.add(W.cyl(1.5, 1.5, 0.4, steel, 0, PY + 6, 0, 24));
    W.piston = W.add(W.cyl(1.25, 1.25, 0.6, M(0xc8c8c8, 0.3, 0.9), 0, PY + 3, 0, 24)); W.rod = W.add(W.cyl(0.18, 0.18, 1, M(0xe8e8e8, 0.2, 0.9), 0, 0, 0, 8));
    const hp = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * 6.28 * 7; hp.push(new THREE.Vector3(Math.cos(a) * 0.95, i / 160, Math.sin(a) * 0.95)); } W.spring = W.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 320, 0.07, 6), M(0x5a8aca, 0.4, 0.7)));
    W.oilTank = W.add(W.box(2.5, 2, 2.5, M(0x5a6a7a, 0.5, 0.6), -4, SB + 4, 0, 0.1));
    W.gen = W.add(W.cyl(1.3, 1.3, 3, M(0x3a6aaa, 0.4, 0.6), 4.5, SB + 4.4, 0, 24)); W.gen.rotation.z = Math.PI / 2; W.rotor = W.add(W.box(0.2, 2.2, 0.5, M(0xe8e8e8, 0.3, 0.8), 6.3, SB + 4.4, 0, 0.02));
    W.spark = W.add(W.sph(0.7, glow(0x8ad8ff, 2.6), 4.5, SB + 6.6, 0, 12));
    W.oil = W.add(W.flow([[1.2, PY + 1, 0], [3, SB + 4.4, 0], [4.5, SB + 4.4, 0]], '#e8a02a', 0.28, 4)); W.oilB = W.add(W.flow([[3, SB + 4.4, 1], [-4, SB + 4, 1], [-1.2, PY + 1, 0.6]], '#a8702a', 0.22, 4));
    W.pcab = W.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[6, SB + 0.4, 0], [60, SB + 0.3, 4], [110, SB + 0.3, 5], [SHORE - 8, SB + 0.3, 6], [SHORE - 1, SB + 1, 6], [SHORE + 4, 2.5, 6]].map(v => new THREE.Vector3(...v))), 120, 0.3, 8), M(0x1a1a1a, 0.6, 0.3))); W.power = W.add(W.flow([[6, SB + 0.4, 0], [60, SB + 0.2, 4], [110, SB + 0.2, 5], [SHORE - 8, SB + 0.2, 6], [SHORE - 1, SB + 1, 6], [SHORE + 4, 2.5, 6]], '#ffd84a', 0.45, 24));
    // farm of floats
    W.farm = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 2; j++) { if (!i && !j) continue; const f = mk(); f.position.set(i * 26 + j * 4, 0, -j * 26); W.add(f); W.farm.push(f); }
  },
  update(W, C, t) {
    const { LS } = C, xr = !!W.shot?.xray, night = !!W.shot?.night;
    W.crest.forEach((m, k) => { m.position.x = crests(t)[k]; m.scale.set(9, 1.8, 1); m.visible = !xr; }); W.sea.visible = !xr;
    const fOn = t > LS[2]; const drop = fOn ? eo(pr(t, LS[2], LS[2] + 1.5)) : 0, L = lift(0, t), fy = L - 0.3 + (1 - drop) * 30; W.float.visible = fOn; W.float.position.y = fy; W.float.rotation.z = Math.sin(t * 0.9) * 0.04;
    const tOn = t > LS[3]; const top = fy - 1, bot = PY + 6.2 + L * 0.9; W.tether.visible = tOn && fOn; W.tether.position.set(0, (top + bot) / 2, 0); W.tether.scale.y = Math.max(0.1, top - bot);
    const unit = t > LS[3]; [W.base, W.pump, W.pumpCap, W.piston, W.rod, W.spring, W.oilTank, W.gen, W.rotor].forEach(m => m.visible = unit);
    const py = PY + 1.2 + L * 0.9; W.piston.position.y = py; W.rod.position.y = (py + PY + 6.4 + L * 0.9) / 2 + 0.1; W.rod.scale.y = 1 + 0.2; W.rod.position.y = py + 2.9; W.rod.scale.y = 5.2;
    W.spring.position.y = py + 0.3; W.spring.scale.y = Math.max(0.2, PY + 5.8 - (py + 0.3));
    const flowing = t > LS[6]; W.oil.visible = W.oilB.visible = flowing; W.oil.userData.speed = W.oilB.userData.speed = 1 + L * 2;
    W.rotor.rotation.x = t > LS[7] ? t * 8 : 0; W.spark.visible = t > LS[7] + 0.3; W.spark.scale.setScalar(0.7 + 0.5 * L / 1.8 + 0.1 * Math.sin(t * 20));
    W.power.visible = t > LS[9]; W.pcab.visible = t > LS[3]; W.power.userData.speed = 3;
    W.farm.forEach((f, k) => { const on = t > LS[10] + k * 0.15; f.visible = on; f.position.y = lift(f.position.x, t) - 0.3 + (on ? (1 - eo(pr(t, LS[10] + k * 0.15, LS[10] + k * 0.15 + 1.2))) * 25 : 0); });
    W.winds.forEach(w => w.visible = night || t > LS[11]);
    W.boat.position.y = 0;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR, BD = 1.05;
    sh(0, L(1), { cam: [-45, 3.5, 40], cam2: [-40, 3.2, 36], look: [0, 0.5, 0], fov: 58, shadow: 60 });
    const c1 = [-5, BD + 2, 20], l1 = [-10, BD + 1, 14], a1 = [-9.5, BD, 14.2];
    sh(L(1), L(2), { cam: c1, cam2: [-4.6, BD + 2.1, 20.4], look: l1, fov: 60, shadow: 30, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[0.5, 'Yes']] } });
    sh(L(2), L(3), { cam: [12, 5, 18], cam2: [11, 4, 17], look: [0, 1, 0], fov: 58, shadow: 40 });
    sh(L(3), L(4), { cam: [32, -12, 44], cam2: [28, -13, 41], look: [0, -14, 0], fov: 60, shadow: 60, xray: true });
    sh(L(4), L(5), { cam: [16, 1.5, 22], cam2: [15, 2.5, 21], look: [0, 1, 0], fov: 58, shadow: 40 });
    sh(L(5), L(6), { cam: [7, PY + 3.5, 10], cam2: [6.5, PY + 3.2, 9.5], look: [0, PY + 3, 0], fov: 58, shadow: 20, xray: true });
    sh(L(6), L(7), { cam: [4, PY + 4, 12], cam2: [3, PY + 4, 11.5], look: [0.5, PY + 1.5, 0], fov: 58, shadow: 20, xray: true });
    sh(L(7), L(8), { cam: [11, PY + 3.5, 9], cam2: [10.5, PY + 3.2, 8.5], look: [4.5, SB + 4.4, 0], fov: 58, shadow: 20, xray: true });
    sh(L(8), L(9), { cam: [22, -10, 34], cam2: [20, -11, 32], look: [0, -12, 0], fov: 60, shadow: 60, xray: true });
    sh(L(9), L(10), { cam: [24, -19, 26], cam2: [70, -15, 34], look: [34, -29.6, 3], look2: [SHORE, -20, 5], fov: 58, shadow: 80, xray: true });
    sh(L(10), L(11), { cam: [70, 40, 90], cam2: [62, 36, 84], look: [5, 0, -15], fov: 56, shadow: 120 });
    sh(L(11), L(12), { cam: [SHORE - 40, 10, 60], cam2: [SHORE - 36, 9, 56], look: [SHORE + 30, 4, -20], fov: 58, shadow: 80, night: true });
    const cF = [-10.5, BD + 2.2, 20.5], lF = [-4, BD + 0.3, 6], aF = [-8, BD, 14.5];
    sh(L(12), D + 1, { cam: cF, cam2: [-10.8, BD + 2.3, 20.9], look: lF, fov: 62, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['waves', 0, 'WAVES NEVER STOP', 'n'], ['electricity', 1, 'MOTION INTO ELECTRICITY', 'n'], ['float', 2, 'A BIG ROUND FLOAT', 'n'], ['cable', 3, 'TIED TO THE SEABED', 'n'], ['lifts', 4, 'THE WAVE LIFTS IT', 'n'],
    ['piston', 5, 'THE CABLE PULLS A PISTON', 'n'], ['oil', 6, 'HIGH-PRESSURE OIL', 'n'], ['generator', 7, 'A GENERATOR SPINS', 'ok'], ['spring', 8, 'A SPRING PULLS IT BACK', 'n'], ['shore', 9, 'POWER TO THE SHORE', 'ok'],
    ['group', 10, 'A FARM OF FLOATS', 'ok'], ['lights', 11, 'THE LIGHTS STAY ON', 'ok'], ['wave', 12, 'WAVE ENERGY MACHINE', 'ok']],
  pins: [],
}, AS);
