// Nuclear submarine — hull along x (x -23..23, radius R). Sea surface y=SY (pool), seabed = ground y=0. Surfaced centre y=YS, deep centre y=YD.
// Interior systems shown in x-ray (lines 1-10): reactor, turbine+generator, electrolyser (seawater -> O2 + H2), crew, CO2 scrubber, distiller, food store.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough, worker } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['coast_sand_01', 'metal_plate', 'rusty_metal_02', 'clay_plaster', 'corrugated_iron_02'], mod: ['wooden_crate_01', 'boulder_01'] });
const R = 3.6, SY = 30, YS = SY - 1.2, YD = 12;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 6, radius: 420, tint: '#7a8a8a' },
  build(W) {
    const r = rngf(122), hullM = M(0x1a1c20, 0.55, 0.3), pipe = M(0x8a8e94, 0.35, 0.8);
    W.xray = []; W.hideInXray = [];
    W.sea = W.add(W.pool(900, 900, '#2a4a5a', 0.92, 30)); W.sea.position.y = SY; W.hideInXray.push(W.sea);
    W.rocks = []; for (let i = 0; i < 30; i++) W.rocks.push(W.place('boulder_01', -150 + r() * 300, -150 + r() * 300, 2 + r() * 5, r() * 6, 0));
    W.S = new THREE.Group(); W.add(W.S);
    const hull = new THREE.Group(); W.S.add(hull); W.hullOpaque = hull;
    const body = W.cyl(R, R, 36, hullM, 0, 0, 0, 40); body.rotation.z = Math.PI / 2; hull.add(body);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), hullM); nose.rotation.z = -Math.PI / 2; nose.scale.y = 1.7; nose.position.x = 18; hull.add(nose);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(R, 9, 40), hullM); tail.rotation.z = Math.PI / 2; tail.position.x = -22.5; hull.add(tail);
    hull.add(W.box(6, 5, 1.6, hullM, 9, R + 2.2, 0, 0.6)); hull.add(W.box(1.2, 0.2, 7, hullM, 9.5, R + 3.2, 0, 0.1));
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(a => { const f = W.box(2.4, 0.15, 3.0, hullM, -23, 0, 0, 0.05); f.position.set(-23, Math.sin(a) * 1.6, Math.cos(a) * 1.6); f.rotation.x = a; hull.add(f); });
    W.prop = new THREE.Group(); W.prop.position.x = -27.2; W.S.add(W.prop); for (let k = 0; k < 7; k++) { const b = W.box(0.2, 1.4, 0.35, W.mat.brass, 0, 0.7, 0, 0.05); const p = new THREE.Group(); p.rotation.x = k / 7 * 6.28; p.add(b); W.prop.add(p); }
    hull.traverse(m => { if (m.isMesh) { m.castShadow = true; W.hideInXray.push(m); } });
    W.ghost = new THREE.Group(); W.S.add(W.ghost); W.xray.push(W.ghost);
    hull.children.forEach(m => { if (!m.isMesh) return; const c = new THREE.Mesh(m.geometry, seeThrough(0x9ab8d0, 0.08)); c.position.copy(m.position); c.rotation.copy(m.rotation); c.scale.copy(m.scale); W.ghost.add(c); });
    // interior (all x-ray)
    const IN = new THREE.Group(); W.S.add(IN); const inAdd = o => { IN.add(o); return o; }; W.xray.push(IN); W.inside = IN;
    IN.add(W.box(40, 0.1, 5.6, M(0x5a5e64, 0.6, 0.4), 0, -1.6, 0, 0.02));
    // reactor
    W.reactor = W.cyl(1.5, 1.5, 3.4, seeThrough(0xb8bcc2, 0.3), -6, 0, 0, 24); IN.add(W.reactor); W.core = W.cyl(0.8, 0.8, 2.2, glow(0xff8a2a, 2.5), -6, 0, 0, 20); IN.add(W.core);
    IN.add(W.box(4.6, 0.2, 4.6, M(0xd8c020, 0.5), -6, -1.5, 0, 0.02));
    // turbine + generator
    W.turb = new THREE.Group(); W.turb.position.set(-12.5, 0, 0); IN.add(W.turb); const tc = W.cyl(1.2, 0.8, 3.6, seeThrough(0xc8ccd0, 0.35), 0, 0, 0, 24); tc.rotation.z = Math.PI / 2; W.turb.add(tc);
    W.blades = [0, 1, 2, 3].map(k => { const d = new THREE.Group(); d.position.x = -1.3 + k * 0.85; W.turb.add(d); for (let b = 0; b < 10; b++) { const bl = W.box(0.05, 1.0 - k * 0.12, 0.2, pipe, 0, 0.5 - k * 0.06, 0, 0.01); const p = new THREE.Group(); p.rotation.x = b / 10 * 6.28; p.add(bl); d.add(p); } return d; });
    IN.add(W.box(2.4, 2.0, 2.0, M(0x3a6ab0, 0.4, 0.5), -16.5, 0, 0, 0.1));
    W.fSteam = inAdd(W.flow([[-6, 1.6, 0], [-8, 2.2, 0], [-10.5, 1.2, 0], [-11, 0.3, 0]], '#e8e8e8', 0.2, 1));
    W.fPow = inAdd(W.flow([[-16.5, 1.1, 0.5], [-16.5, 2.5, 1.5], [0, 2.5, 1.5], [2, 1.6, 1.2]], '#ffd24a', 0.12, 0.8));
    // electrolyser with bubbles
    W.elec = W.cyl(1.0, 1.0, 2.6, seeThrough(0x7ac8e8, 0.35), 2, 0, 0, 24); IN.add(W.elec); IN.add(W.cyl(0.15, 0.15, 2.4, W.mat.copper, 1.55, 0, 0, 10)); IN.add(W.cyl(0.15, 0.15, 2.4, W.mat.dark, 2.45, 0, 0, 10));
    W.bub = [...Array(24)].map((_, i) => { const s = W.sph(0.07, i % 3 ? glow(0xcfe8ff, 1.5) : glow(0xffa04a, 1.5), 0, 0, 0, 8); IN.add(s); return s; });
    W.fSea = inAdd(W.flow([[2, -R - 2, -1], [2, -2.5, -0.6], [2, -1.2, 0]], '#3a8aff', 0.18, 0.8));
    W.fO2 = inAdd(W.flow([[2, 1.4, 0], [2.5, 2.6, 0], [10, 2.6, 0], [16, 2.6, 0]], '#8ad8ff', 0.18, 0.8));
    W.fH2 = inAdd(W.flow([[2.4, 1.4, -0.4], [3.5, 2.4, -1.8], [4, R + 1.5, -2.6]], '#ff9a4a', 0.14, 0.8));
    // crew
    W.crew = []; for (let i = 0; i < 12; i++) { const w = worker(W, [0x2a3a5a, 0x3a4a6a, 0x5a5a5a][i % 3]); w.scale.setScalar(0.85); w.position.set(7 + (i % 6) * 1.5, -1.55, i < 6 ? -1.1 : 1.1); w.rotation.y = r() * 6; IN.add(w); W.crew.push(w); }
    W.co2 = [...Array(30)].map(() => { const s = W.sph(0.09, M(0x6a6a6a, 0.6), 0, 0, 0, 8); IN.add(s); return s; });
    // CO2 scrubber
    W.scrub = W.box(1.8, 2.4, 2.2, M(0x2a8a5a, 0.45, 0.4), 17.5, -0.3, 0, 0.1); IN.add(W.scrub); W.scrubFan = W.cyl(0.6, 0.6, 0.1, pipe, 17.5, 1.0, 1.15, 16); W.scrubFan.rotation.x = Math.PI / 2; IN.add(W.scrubFan);
    W.fCO2 = inAdd(W.flow([[18, 1, -0.6], [19.5, 2.2, -1.6], [20, R + 1.5, -2.6]], '#8a8a8a', 0.16, 0.8));
    // distiller + taps
    W.dist = W.cyl(0.8, 0.8, 2.2, seeThrough(0xc8d8e0, 0.4), -1.6, -0.2, 1.6, 20); IN.add(W.dist); W.distHeat = W.cyl(0.75, 0.75, 0.2, glow(0xff5a2a, 2), -1.6, -1.2, 1.6, 20); IN.add(W.distHeat);
    W.dsteam = W.smoke(-1.6, 0.8, 1.6, 0.35, 8, 0xe8e8e8, 3); IN.add(W.dsteam);
    W.fFresh = inAdd(W.flow([[-1.6, 1.0, 1.6], [-1.6, 2.0, 2.2], [5, 2.0, 2.2], [6.5, 0.6, 2.2]], '#5ad8ff', 0.12, 0.8));
    W.shower = inAdd(W.flow([[6.5, 0.6, 2.2], [6.5, -1.4, 2.2]], '#aaf0ff', 0.08, 0.3));
    // food store
    W.crates = []; for (let i = 0; i < 12; i++) { const c = W.box(0.8, 0.8, 0.8, W.mat.wood, 12 + (i % 4) * 0.9, -1.15 + Math.floor(i / 8) * 0.85, -2.1 + (Math.floor(i / 4) % 2) * 0.9, 0.03); c.material = W.mat.wood; IN.add(c); W.crates.push(c); }
    W.robotDeck = [16, YS + R, 0];
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const surf = t < LS[1] || t > LS[12], x = t > LS[11] && t < LS[12] ? lerp(-6, 10, pr(t, LS[11], LS[12])) : 0;
    W.S.position.set(x, surf ? YS : YD, 0); W.prop.rotation.x = t * (surf ? 1 : 4);
    if (W.shot?.uw) { W._uwF ||= new THREE.FogExp2(0x0c3a50, 0.016); W.scene.fog = W._uwF; W.scene.background = W._uwB ||= new THREE.Color(0x0c3a50); W.sky.visible = false; W.sun.intensity = 1.2; W.scene.environmentIntensity = 0.5; }
    const xr = !!W.shot?.xray; W.hullOpaque.visible = !xr; W.sea.visible = !xr; W.rocks.forEach(b => b.visible = !xr);
    const on2 = t > LS[2];
    W.core.visible = on2; W.core.material.color.setRGB(1.8, 0.45 + 0.12 * Math.sin(t * 5), 0.08);
    const pw = t > LS[3]; W.blades.forEach(b => b.rotation.x = pw ? t * 15 : 0); fl(W.fSteam, pw && t < LS[10], 1.5); fl(W.fPow, t > LS[3] + 1.5 && t < LS[10], 1.5);
    const el = t > LS[4] && t < LS[10]; fl(W.fSea, el, 1); W.bub.forEach((s, i) => { s.visible = el; const f = ((t * 0.6 + i / 24) % 1); s.position.set(i % 3 ? 1.55 : 2.45, -1.1 + f * 2.2, Math.sin(i * 2.3) * 0.2); });
    fl(W.fO2, t > LS[5] && t < LS[10], 1.2); fl(W.fH2, t > Wt('gases', 4) && t < LS[10], 1.2);
    const co = t > LS[6] && t < LS[8], scrub = t > LS[7];
    W.co2.forEach((s, i) => { s.visible = co; const w = W.crew[i % 12].position, f = ((t * 0.35 + i / 30) % 1); const tx = scrub ? 17 : w.x + Math.sin(i) * 1.5; s.position.set(lerp(w.x, tx, f), w.y + 1.4 + f * (scrub ? 1.0 : 0.5), lerp(w.z, scrub ? 0 : w.z, f)); });
    W.scrubFan.rotation.y = scrub ? t * 10 : 0; fl(W.fCO2, scrub && t < LS[10], 1.2);
    const ds = t > LS[8] && t < LS[10]; W.distHeat.visible = ds; W.dsteam.userData.update(t, ds ? 1 : 0, 2); fl(W.fFresh, ds, 1); fl(W.shower, ds && t > LS[8] + 2, 1.5);
    const food = t > LS[10] ? pr(t, LS[10] + 0.5, LS[11] - 0.3) : 0; W.crates.forEach((c, i) => c.visible = i >= Math.floor(food * 11));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR, d = [16, YS + R, 0];
    const c0 = [27, YS + R + 2.2, 7], a0 = inView(c0, [8, YS + R + 1.5, 0], 6, YS + R - 0.05, 0.6);
    sh(0, L(1), { cam: c0, cam2: [26.4, YS + R + 2.3, 7.6], look: [8, YS + R + 1.5, 0], fov: 56, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.4, 'Yes']] } });
    sh(L(1), L(2), { cam: [14, YD + 5, 12], cam2: [12, YD + 5, 11], look: [11, YD - 0.5, 0], fov: 52, shadow: 14, focus: [11, YD, 0], xray: true });
    sh(L(2), L(3), { cam: [-1, YD + 3, 9], cam2: [-2, YD + 3, 8.5], look: [-6, YD, 0], fov: 50, shadow: 10, focus: [-6, YD, 0], xray: true });
    sh(L(3), L(4), { cam: [-7, YD + 4, 12], cam2: [-9, YD + 4, 11.5], look: [-10, YD, 0], fov: 54, shadow: 14, focus: [-10, YD, 0], xray: true });
    sh(L(4), L(5), { cam: [5.5, YD + 2, 7.5], cam2: [5, YD + 2.2, 7], look: [2, YD, 0], fov: 50, shadow: 10, focus: [2, YD, 0], xray: true });
    sh(L(5), L(6), { cam: [6, YD + 5, 11], cam2: [8, YD + 5, 10.5], look: [7, YD + 1, 0], fov: 54, shadow: 14, focus: [8, YD, 0], xray: true });
    sh(L(6), L(7), { cam: [13, YD + 3.5, 8], cam2: [12, YD + 3.5, 7.5], look: [10, YD, 0], fov: 52, shadow: 10, focus: [10, YD, 0], xray: true });
    sh(L(7), L(8), { cam: [20, YD + 4, 10], cam2: [19, YD + 4, 9.5], look: [15, YD, 0], fov: 52, shadow: 12, focus: [15, YD, 0], xray: true });
    sh(L(8), L(9), { cam: [1, YD + 2.5, 9], cam2: [2, YD + 2.5, 8.5], look: [1.5, YD, 1.6], fov: 52, shadow: 10, focus: [1.5, YD, 1.6], xray: true });
    sh(L(9), L(10), { cam: [-3, YD + 2, 6], cam2: [-3.5, YD + 2, 5.5], look: [-6, YD, 0], fov: 50, shadow: 10, focus: [-6, YD, 0], xray: true });
    sh(L(10), L(11), { cam: [15, YD + 2.5, 6.5], cam2: [14.5, YD + 2.5, 6], look: [13, YD - 1, -1.6], fov: 50, shadow: 10, focus: [13, YD, -1.6], xray: true });
    sh(L(11), L(12), { cam: [30, YD + 6, 42], cam2: [26, YD + 5, 38], look: [2, YD, 0], look2: [8, YD, 0], fov: 56, shadow: 30, focus: [2, YD, 0], uw: true });
    const cF = [28, YS + R + 2, 8], aF = inView(cF, [6, YS + R + 2, 0], 6, YS + R - 0.05, 0.6);
    sh(L(12), D + 1, { cam: cF, cam2: [28.6, YS + R + 2.2, 8.6], look: [6, YS + R + 2, 0], fov: 58, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['months', 0, 'MONTHS WITHOUT COMING UP', 'n'], ['hundred', 1, '100+ PEOPLE NEED AIR', 'p'], ['power', 2, 'FIRST: LOTS OF POWER', 'n'], ['reactor', 3, 'REACTOR -> STEAM -> TURBINE', 'n'], ['splits', 4, 'SPLIT SEAWATER', 'n'],
    ['oxygen', 5, 'OXYGEN INTO THE AIR', 'ok'], ['carbon', 6, 'CO2 IS HARMFUL', 'p'], ['soak', 7, 'SCRUBBED OUT, PUMPED TO SEA', 'ok'], ['boils', 8, 'FRESH WATER FROM SEAWATER', 'ok'], ['years', 9, 'RUNS FOR YEARS', 'ok'],
    ['food', 10, 'THE ONLY LIMIT: FOOD', 'n'], ['hide', 11, 'HIDDEN FOR MONTHS', 'ok'], ['nuclear', 12, 'NUCLEAR SUBMARINE', 'ok']],
  pins: [],
}, AS);
