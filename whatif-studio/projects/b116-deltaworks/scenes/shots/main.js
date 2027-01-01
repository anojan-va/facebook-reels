// Delta Works (storm surge barrier) — barrier along z at x=0 (pillars z=-78..78), sea west (x<0), estuary x 0..55, dike at x 55..60 (top 3),
// polder farmland east x>60 at y=0.5 (below the sea at 1.2). Storm sea 3.5. Gates hang between pillars: open = raised under the beam.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['leafy_grass', 'dirty_concrete', 'rusty_metal_02', 'coast_sand_01', 'asphalt_02', 'clay_plaster', 'corrugated_iron_02'], mod: ['shrub_03', 'shrub_04'] });
const PZ = [...Array(27)].map((_, i) => -78 + i * 6), SEA = 1.2, STORM = 3.5;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.2, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 10, radius: 420, tint: '#8a8a78' },
  build(W) {
    const r = rngf(116), grass = flat(W.pbr('leafy_grass', { rep: 14, tint: '#7a9a5a' })), conc = W.pbr('dirty_concrete', { rep: 2, tint: '#c8c4bc' }), dikeM = flat(W.pbr('leafy_grass', { rep: 8, tint: '#6a8a4a' }));
    W.sea = W.add(W.pool(600, 700, '#4a6a72', 0.93, 30)); W.sea.position.set(-300, SEA, 0);
    W.est = W.add(W.pool(56, 164, '#4a6a72', 0.93, 8)); W.est.position.set(27.5, SEA, 0);
    // side land (islands) and polder + dike
    [-1, 1].forEach(s => W.add(W.box(460, 4, 300, W.pbr('coast_sand_01', { rep: 10, tint: '#c8b890' }), 170, 2, s * 232, 0.5)));
    W.add(W.box(5, 3, 164, dikeM, 57.5, 1.5, 0, 0.5)); W.add(W.box(340, 0.5, 164, grass, 230, 0.25, 0, 0.1));
    W.flood = W.add(W.pool(340, 164, '#5a6a62', 0.92, 10)); W.flood.position.set(230, 0.55, 0);
    W.houses = []; for (let i = 0; i < 12; i++) { const h = W.hut(70 + (i % 4) * 14, -40 + Math.floor(i / 4) * 30, 6, 5, r() * 0.3, { tint: '#d8c8b8' }); h.position.y = 0.5; W.houses.push(h); }
    for (let i = 0; i < 30; i++) W.place(i % 2 ? 'shrub_03' : 'shrub_04', 66 + r() * 80, -70 + r() * 140, 3 + r() * 2, r() * 6, 0.5);
    // fields stripes
    for (let i = 0; i < 6; i++) W.add(W.box(60, 0.06, 12, flat(W.pbr('leafy_grass', { rep: 10, tint: ['#9aaa5a', '#7a9a4a', '#aab060'][i % 3] })), 150, 0.53, -60 + i * 22, 0.01));
    // pillars + beam + gates
    W.pil = PZ.map(z => { const g = new THREE.Group(); g.position.set(0, 0, z); g.add(W.box(9, 1.5, 3.4, conc, 0, 0.4, 0, 0.1)); g.add(W.box(5, 10, 2.2, conc, 0, 6, 0, 0.2)); g.add(W.box(5.6, 1.2, 2.6, conc, 0, 11.4, 0, 0.1)); W.add(g); return g; });
    W.beam = W.add(W.box(3.6, 1.2, 160, conc, -1.2, 10.2, 0, 0.1)); W.road = W.add(W.box(12, 0.6, 164, W.pbr('asphalt_02', { rep: 4 }), 0, 12.3, 0, 0.1));
    const gm = W.pbr('rusty_metal_02', { rep: 2, tint: '#7a8a9a', metal: 1 });
    W.gates = PZ.slice(0, -1).map(z => { const g = W.box(0.8, 5.4, 3.9, gm, 1.1, 0, z + 3, 0.05); W.add(g); return g; });
    // crane vessel (catamaran + gantry) carrying a pillar
    W.vessel = new THREE.Group(); W.add(W.vessel); [-1, 1].forEach(s => W.vessel.add(W.box(40, 3, 6, M(0x2a3a4a, 0.5), 0, 0.5, s * 9, 0.2)));
    [-14, 14].forEach(x => { W.vessel.add(W.box(1.5, 20, 1.5, W.mat.yellow, x, 11, -9, 0.05)); W.vessel.add(W.box(1.5, 20, 1.5, W.mat.yellow, x, 11, 9, 0.05)); W.vessel.add(W.box(1.5, 1.5, 20, W.mat.yellow, x, 21, 0, 0.05)); });
    W.vessel.add(W.box(30, 1.5, 1.5, W.mat.yellow, 0, 21, 0, 0.05)); W.vPil = W.box(5, 10, 2.2, conc, 0, 11, 0, 0.2); W.vessel.add(W.vPil); W.vessel.add(W.box(9, 1.5, 3.4, conc, 0, 5.2, 0, 0.1));
    // fishing boat
    W.boat = new THREE.Group(); W.add(W.boat); W.boat.add(W.box(8, 1.4, 3, W.mat.blue, 0, 0.3, 0, 0.3)); W.boat.add(W.box(2.4, 2, 2.2, W.mat.white, -1.5, 1.6, 0, 0.1)); W.boat.add(W.line([1.5, 1, 0], [1.5, 6, 0], 0.08, W.mat.dark));
    // flows: tide through gates, overtopping the dike, storm waves
    W.tideIn = [-30, 0, 30].map(z => W.add(W.flow([[-30, SEA + 0.3, z], [30, SEA + 0.3, z]], '#bfe6ff', 0.4, 8)));
    W.tideOut = [-15, 15].map(z => W.add(W.flow([[30, SEA + 0.3, z], [-30, SEA + 0.3, z]], '#bfe6ff', 0.4, 8)));
    W.over = [-40, -10, 20, 50].map(z => W.add(W.flow([[52, 3.4, z], [58, 3.2, z], [64, 0.9, z]], '#d8eef8', 0.5, 4)));
    W.surf = [-45, -15, 15, 45].map(z => W.add(W.flow([[-60, STORM + 0.4, z], [-6, STORM + 0.8, z]], '#e8f6ff', 0.5, 6)));
    // other dams along the coast
    W.dams = [[-10, 300, 120], [40, -300, 160]].map(([x, z, L]) => W.add(W.box(8, 6, L, conc, x, 3, z, 0.3)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    const flood = t > LS[1] - 0.2 && t < LS[2]; const storm2 = t > LS[8] && t < LS[10];
    const sk = flood ? sm(pr(t, LS[1], LS[1] + 2)) : storm2 ? sm(pr(t, LS[8] + 1.5, LS[9])) : 0;
    W.sea.position.y = lerp(SEA, STORM, sk); W.est.position.y = flood ? lerp(SEA, STORM, sk) : SEA;
    W.flood.visible = flood; W.flood.position.y = lerp(0.3, 1.6, sm(pr(t, LS[1] + 1, LS[2])));
    W.over.forEach(f => fl(f, flood && t > LS[1] + 1.2, 6)); W.surf.forEach(f => fl(f, storm2, 8));
    // pillars placed during line 5 (carried by the vessel), one at a time from the south
    const pk = pr(t, LS[4] - 0.2, LS[6] - 0.3); const n = Math.floor(pk * PZ.length); W.pil.forEach((p, i) => p.visible = t > LS[6] || i < n);
    const vOn = t > LS[5] - 0.2 && t < LS[6]; W.vessel.visible = vOn; const vz = PZ[Math.min(PZ.length - 1, n)]; W.vessel.position.set(lerp(-30, 0, sm((pk * PZ.length) % 1)), SEA, vz); W.vessel.rotation.y = Math.PI / 2;
    W.beam.visible = W.road.visible = t > LS[6] + 0.5;
    const gOn = t > LS[6] - 0.1; const close = t > Wt('storm', 8) ? sm(pr(t, Wt('storm', 8) + 0.6, LS[9] - 0.2)) : 0; const gy = lerp(7.2, 2.0, close);
    W.gates.forEach((g, i) => { g.visible = gOn && t > LS[6] + i * 0.08; g.position.y = t < LS[7] ? lerp(16, 7.2, eo(pr(t, LS[6] + i * 0.08, LS[6] + 0.8 + i * 0.08))) : gy; });
    const tide = t > LS[7] && t < LS[8]; W.tideIn.forEach(f => fl(f, tide && Math.sin(t * 0.8) > -0.2, 5)); W.tideOut.forEach(f => fl(f, tide && Math.sin(t * 0.8) < 0.2, 5));
    W.boat.visible = t > LS[2] - 0.2 && t < LS[4] || (t > LS[7] && t < LS[8]); W.boat.position.set(lerp(-40, 40, pr(t, LS[2], LS[3])) + (t > LS[7] ? lerp(-40, 30, pr(t, LS[7], LS[8])) + 40 : 0), SEA, 9);
    W.dams.forEach(d => d.visible = t > LS[10] - 0.2);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [40, 10, 60], cam2: [44, 11, 56], look: [110, 1, 0], fov: 54, shadow: 60, focus: [90, 0, 0] });
    sh(L(1), L(2), { cam: [78, 7, 40], cam2: [76, 7.5, 36], look: [56, 2.5, 0], fov: 54, shadow: 40, focus: [60, 2, 0], wx: 'rain', night: true });
    const c2 = [66, 5.4, 22], a2 = [57.5, 3, 20];
    sh(L(2), L(3), { cam: c2, cam2: [c2[0], c2[1] + 0.2, c2[2] - 0.8], look: [0, 2, 6], fov: 54, shadow: 30, focus: a2, robot: { at: a2, ry: face(a2, c2), anim: 'Idle', seq: [[1.4, 'No']] } });
    sh(L(3), L(4), { cam: [-50, 30, 60], cam2: [-46, 28, 54], look: [0, 4, 0], fov: 54, shadow: 80, focus: [0, 4, 0] });
    sh(L(4), L(5), { cam: [-40, 18, 50], cam2: [-36, 20, 44], look: [0, 6, -20], fov: 54, shadow: 60, focus: [0, 6, -20] });
    sh(L(5), L(6), { cam: [-60, 26, -10], cam2: [-56, 27, -4], look: [-10, 8, 20], fov: 54, shadow: 70, focus: [-10, 8, 20] });
    sh(L(6), L(7), { cam: [-24, 9, 18], cam2: [-22, 10, 15], look: [0, 7, 4], fov: 52, shadow: 30, focus: [0, 7, 4] });
    sh(L(7), L(8), { cam: [-26, 14, -30], cam2: [-22, 15, -26], look: [4, 2, 0], fov: 54, shadow: 40, focus: [0, 2, 0] });
    sh(L(8), L(9), { cam: [-22, 8, 16], cam2: [-20, 8.5, 14], look: [0, 5, 2], fov: 52, shadow: 30, focus: [0, 5, 2], wx: 'rain' });
    sh(L(9), L(10), { cam: [-34, 30, 64], cam2: [-30, 31, 60], look: [30, 2, 0], fov: 56, shadow: 80, focus: [20, 2, 0], sun: 1.2 });
    sh(L(10), L(11), { cam: [-160, 110, 60], cam2: [-150, 106, 56], look: [20, 0, 0], fov: 56, shadow: 200, focus: [0, 0, 0] });
    sh(L(11), L(12), { cam: [120, 30, 70], cam2: [110, 28, 64], look: [20, 4, 0], fov: 56, shadow: 100, focus: [40, 0, 0] });
    const cF = [8, 14.6, 30], aF = inView(cF, [-20, 10, 0], 5.5, 12.6, 0.6);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 0.6, cF[1] + 0.3, cF[2] + 1], look: [-20, 10, 0], fov: 62, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['lower', 0, 'LAND LOWER THAN THE SEA', 'p'], ['breaks', 1, 'THE SEA BREAKS THROUGH', 'p'], ['tides', 2, 'BUT FISHERMEN NEED TIDES', 'n'], ['doors', 3, 'A WALL WITH DOORS', 'ok'], ['sixty', 4, '65 GIANT PILLARS', 'n'],
    ['boat', 5, 'PLACED BY A SPECIAL BOAT', 'n'], ['gates', 6, 'HUGE STEEL GATES', 'n'], ['open', 7, 'OPEN: TIDES FLOW', 'ok'], ['slide', 8, 'STORM: GATES SLIDE DOWN', 'ok'], ['dry', 9, 'THE LAND STAYS DRY', 'ok'],
    ['dams', 10, 'DAMS ALL ALONG THE COAST', 'n'], ['millions', 11, 'PROTECTS MILLIONS', 'ok'], ['delta', 12, 'DELTA WORKS', 'ok']],
  pins: [],
}, AS);
