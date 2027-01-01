// Zeer pot (pot-in-pot cooler) in a desert courtyard. Pots at the origin (outer h~0.62 m). Cut-away versions (a quarter removed toward +x+z)
// are used for the inside shots; sand fill, water soaking (sand darkens), seepage dots, evaporation wisps, heat arrows, cool glow.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['dry_ground_01', 'clay_block_wall', 'clay_plaster', 'weathered_brown_planks', 'coast_sand_01'], mod: ['shrub_03', 'boulder_01', 'wooden_bucket_02'] });
const CUT0 = Math.PI / 2, CUTL = Math.PI * 1.5;

const profile = (pts, th) => { const o = pts.map(([r, y]) => new THREE.Vector2(r, y)); const i = pts.slice().reverse().map(([r, y]) => new THREE.Vector2(Math.max(0.001, r - th), Math.max(th, y))); return [...o, ...i]; };

reel({
  env: { hdri: 'goegap', sunI: 3.6, envI: 1.0, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'dry_ground_01', rep: 3, radius: 300, tint: '#c8a878' },
  build(W) {
    const r = rngf(128), clay = M(0xb8643a, 0.92), clay2 = M(0xa85a34, 0.92);
    const outerP = profile([[0.001, 0], [0.26, 0], [0.34, 0.08], [0.4, 0.3], [0.38, 0.52], [0.33, 0.6], [0.37, 0.63]], 0.028);
    const innerP = profile([[0.001, 0.07], [0.17, 0.07], [0.23, 0.14], [0.27, 0.35], [0.25, 0.53], [0.27, 0.56]], 0.022);
    const lathe = (p, m, a0 = 0, al = Math.PI * 2) => { const g = new THREE.Mesh(new THREE.LatheGeometry(p, 48, a0, al), m); g.material.side = THREE.DoubleSide; g.castShadow = g.receiveShadow = true; return g; };
    W.P = new THREE.Group(); W.add(W.P);
    W.outer = lathe(outerP, clay); W.outerCut = lathe(outerP, clay, CUT0, CUTL); W.P.add(W.outer, W.outerCut);
    W.innerG = new THREE.Group(); W.P.add(W.innerG); W.inner = lathe(innerP, clay2); W.innerCut = lathe(innerP, clay2, CUT0, CUTL); W.innerG.add(W.inner, W.innerCut);
    // pores (tiny dark dots on the outer surface, line 2 close-up)
    W.pores = new THREE.Group(); W.P.add(W.pores); for (let i = 0; i < 160; i++) { const a = r() * 6.28, y = 0.1 + r() * 0.45, rr = 0.4 - Math.abs(y - 0.3) * 0.2 + 0.002; const d = W.sph(0.004, W.mat.black, Math.sin(a) * rr, y, Math.cos(a) * rr, 4); W.pores.add(d); }
    // sand fill (annulus) — cut version only shown inside; full version is the top surface
    W.sandM = new THREE.MeshStandardMaterial({ color: 0xd8b880, roughness: 0.95 });
    const sandP = [[0.175, 0.06], [0.24, 0.05], [0.30, 0.09], [0.355, 0.3], [0.335, 0.52], [0.295, 0.56], [0.265, 0.56], [0.25, 0.53], [0.27, 0.35], [0.23, 0.14], [0.17, 0.075]].map(([x, y]) => new THREE.Vector2(x, y));
    W.sandG = new THREE.Group(); W.P.add(W.sandG); W.sandCut = lathe([...sandP, sandP[0]], W.sandM, CUT0, CUTL); W.sandFull = lathe([...sandP, sandP[0]], W.sandM); W.sandG.add(W.sandCut, W.sandFull);
    // veg + cloth
    W.toms = [...Array(7)].map((_, i) => { const s = W.sph(0.055, M(0xd8281e, 0.35, 0, { clearcoat: 0.6 }), Math.cos(i * 0.9) * 0.1 * (i > 0), 0.13 + Math.floor(i / 4) * 0.08, Math.sin(i * 0.9) * 0.1 * (i > 0), 14); W.innerG.add(s); return s; });
    W.cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.015, 32), M(0xd8d0c0, 0.95)); W.cloth.position.y = 0.6; W.P.add(W.cloth);
    // water pouring jug + stream
    W.jug = W.place('wooden_bucket_02', 0.55, 0.2, 0.5, 0, 0.75); W.jug.rotation.z = 1.0;
    W.pour = W.flow([[0.42, 0.78, 0.2], [0.33, 0.62, 0.12], [0.32, 0.5, 0.1]], '#5ac8ff', 0.018, 0.1); W.P.add(W.pour);
    // seepage dots through the wall, evaporation wisps, heat arrows, cool glow
    W.seep = [...Array(40)].map(() => { const s = W.sph(0.01, glow(0x5ac8ff, 1.8), 0, 0, 0, 6); W.P.add(s); return s; });
    W.wisp = W.smoke(0, 0.3, 0, 0.35, 14, 0xffffff, 5); W.P.add(W.wisp);
    W.heat = [...Array(6)].map((_, i) => { const a = CUT0 + 0.3 + i * (CUTL - 0.6) / 5; const f = W.flow([[Math.sin(a) * 0.15, 0.3, Math.cos(a) * 0.15], [Math.sin(a) * 0.42, 0.32, Math.cos(a) * 0.42], [Math.sin(a) * 0.75, 0.6, Math.cos(a) * 0.75]], '#ff7a2a', 0.014, 0.12); W.P.add(f); return f; });
    W.cool = W.cyl(0.2, 0.17, 0.4, new THREE.MeshBasicMaterial({ color: 0x5ab8ff, transparent: true, opacity: 0.0, depthWrite: false }), 0, 0.3, 0, 24); W.P.add(W.cool);
    W.thermo = new THREE.Group(); W.thermo.position.set(-0.55, 0, 0.3); W.add(W.thermo); W.thermo.add(W.box(0.06, 0.5, 0.02, M(0xf2f2f2, 0.3), 0, 0.5, 0, 0.01)); W.tBar = W.box(0.02, 0.4, 0.025, glow(0xff3a2a, 2), 0, 0.3, 0, 0.002); W.thermo.add(W.tBar); W.thermo.add(W.sph(0.025, glow(0xff3a2a, 2), 0, 0.27, 0, 10));
    // courtyard: mud-brick hut walls, table with rotting tomatoes, shade cloth
    const wallM = W.pbr('clay_block_wall', { rep: 1.5 });
    W.add(W.box(8, 2.6, 0.35, wallM, 0, 1.3, -2.4, 0.05)); W.add(W.box(0.35, 2.6, 5, wallM, -4, 1.3, 0, 0.05)); W.add(W.box(1.1, 2.0, 0.05, M(0x5a3a22, 0.7), 1.5, 1.0, -2.2, 0.01));
    W.table = new THREE.Group(); W.add(W.table); W.table.position.set(-2.2, 0, -1.2); W.table.add(W.box(1.4, 0.06, 0.8, W.pbr('weathered_brown_planks', { rep: 0.8 }), 0, 0.75, 0, 0.01)); [[-0.6, -0.33], [0.6, -0.33], [-0.6, 0.33], [0.6, 0.33]].forEach(([x, z]) => W.table.add(W.cyl(0.03, 0.03, 0.75, W.mat.woodDark, x, 0.375, z, 6)));
    W.rot = [...Array(6)].map((_, i) => { const s = W.sph(0.055, M(0xd8281e, 0.4), -0.3 + (i % 3) * 0.13, 0.83, -0.1 + Math.floor(i / 3) * 0.13, 12); W.table.add(s); return s; });
    for (let i = 0; i < 10; i++) { const a = r() * 6.28, d = 8 + r() * 30; W.place(i % 3 ? 'boulder_01' : 'shrub_03', Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 2, r() * 6, 0); }
    W.sunArrow = W.flow([[3, 4, 3], [0.6, 0.9, 0.6]], '#ffd24a', 0.03, 0.4); W.add(W.sunArrow);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const cut = !!W.shot?.cut;
    W.P.visible = t > LS[2] - 0.2;
    W.outer.visible = !cut; W.outerCut.visible = cut; W.pores.visible = !cut && t < LS[3] + 1;
    const ib = t > LS[3] ? eo(pr(t, LS[3], LS[3] + 1.6)) : 0; W.innerG.visible = t > LS[3]; W.innerG.position.y = (1 - ib) * 0.8; W.inner.visible = !cut; W.innerCut.visible = cut;
    const sf = t > LS[4] ? eo(pr(t, LS[4], LS[5] - 0.2)) : 0; W.sandG.visible = t > LS[4]; W.sandG.scale.y = Math.max(0.02, sf); W.sandCut.visible = cut; W.sandFull.visible = !cut;
    const wet = t > LS[5] ? sm(pr(t, LS[5] + 0.5, LS[6])) : 0; W.sandM.color.setRGB(lerp(0.5, 0.3, wet), lerp(0.38, 0.21, wet), lerp(0.22, 0.12, wet));
    W.jug.visible = (t > LS[5] && t < LS[6]) || (t > LS[11] && t < LS[11] + 2.6); fl(W.pour, W.jug.visible && (t > LS[5] + 0.4 || t > LS[11] + 0.4), 1.5);
    W.toms.forEach((s, i) => s.visible = t > LS[6] + i * 0.12); W.cloth.visible = t > Wt('cloth', 6) - 0.1;
    W.seep.forEach((s, i) => { const on = t > LS[7] && t < LS[10]; s.visible = on; const a = CUT0 + 0.2 + (i / 40) * (CUTL - 0.4), f = ((t * 0.25 + i * 0.173) % 1), y = 0.12 + (i * 0.37 % 1) * 0.42; const rr = lerp(0.3, 0.41, f); s.position.set(Math.sin(a) * rr, y, Math.cos(a) * rr); s.scale.setScalar(f > 0.85 ? 1 - (f - 0.85) / 0.15 : 1); });
    W.wisp.userData.update(t, t > LS[8] && t < LS[11] ? 1 : 0, 0.5);
    W.heat.forEach(f => fl(f, t > LS[9] && t < LS[10] + 1, 0.8));
    W.cool.material.opacity = t > LS[10] ? 0.35 * sm(pr(t, LS[10], LS[10] + 1.5)) * (cut ? 1 : 0) : 0;
    W.thermo.visible = t > LS[10] - 0.2 && t < LS[11]; const tk = sm(pr(t, LS[10], LS[10] + 2)); W.tBar.scale.y = lerp(1, 0.45, tk); W.tBar.position.y = lerp(0.3, 0.19, tk); W.tBar.material.color.setRGB(lerp(2, 0.4, tk), lerp(0.4, 1.2, tk), lerp(0.3, 2, tk));
    // rotting tomatoes on the table (line 0), fresh at the end
    const rt = sm(pr(t, 1.5, LS[1])); W.rot.forEach(s => { s.material.color.setRGB(lerp(0.85, 0.35, rt), lerp(0.16, 0.22, rt), lerp(0.12, 0.08, rt)); s.scale.y = lerp(1, 0.7, rt); }); W.table.visible = t < LS[2];
    fl(W.sunArrow, t > LS[8] && t < LS[9] + 0.5, 0.8);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [1.2, 1.5, 2.6], a0 = [-1.1, 0, -0.5];
    sh(0, L(1), { cam: c0, cam2: [1.0, 1.45, 2.4], look: [-1.8, 0.8, -1.1], fov: 54, shadow: 4, focus: [-1.8, 0.8, -1.1], robot: { at: a0, ry: face(a0, [-2.2, 0, -1.2]), anim: 'Idle' } });
    const c1 = [2.4, 1.3, 3.2], a1 = inView(c1, [0, 0.8, 0], 2.5, 0, 0.3);
    sh(L(1), L(2), { cam: c1, cam2: [2.3, 1.35, 3.0], look: [0, 0.8, 0], fov: 54, shadow: 4, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[0.6, 'No']] } });
    sh(L(2), L(3), { cam: [0.9, 0.55, 0.9], cam2: [0.75, 0.5, 0.75], look: [0, 0.3, 0], fov: 46, shadow: 2, focus: [0, 0.3, 0] });
    sh(L(3), L(4), { cam: [1.1, 1.2, 1.1], cam2: [1.0, 1.1, 1.0], look: [0, 0.35, 0], fov: 48, shadow: 2, focus: [0, 0.3, 0] });
    sh(L(4), L(5), { cam: [1.0, 0.75, 1.0], cam2: [0.9, 0.72, 0.9], look: [0, 0.3, 0], fov: 46, shadow: 2, focus: [0, 0.3, 0], cut: true });
    sh(L(5), L(6), { cam: [1.0, 0.85, 1.0], cam2: [0.9, 0.82, 0.9], look: [0, 0.35, 0], fov: 46, shadow: 2, focus: [0, 0.3, 0], cut: true });
    sh(L(6), L(7), { cam: [0.7, 1.2, 0.7], cam2: [0.62, 1.15, 0.62], look: [0, 0.4, 0], fov: 46, shadow: 2, focus: [0, 0.4, 0] });
    sh(L(7), L(8), { cam: [0.9, 0.6, 0.9], cam2: [0.82, 0.58, 0.82], look: [0, 0.3, 0], fov: 46, shadow: 2, focus: [0, 0.3, 0], cut: true });
    sh(L(8), L(9), { cam: [1.6, 0.9, 1.3], cam2: [1.5, 0.95, 1.2], look: [0, 0.45, 0], fov: 50, shadow: 3, focus: [0, 0.4, 0] });
    sh(L(9), L(10), { cam: [1.1, 0.9, 1.1], cam2: [1.0, 0.88, 1.0], look: [0, 0.35, 0], fov: 50, shadow: 3, focus: [0, 0.3, 0], cut: true });
    sh(L(10), L(11), { cam: [1.0, 0.75, 1.25], cam2: [0.9, 0.72, 1.15], look: [-0.15, 0.35, 0.1], fov: 50, shadow: 3, focus: [0, 0.3, 0], cut: true });
    sh(L(11), L(12), { cam: [1.5, 1.2, 1.5], cam2: [1.4, 1.15, 1.4], look: [0, 0.45, 0], fov: 50, shadow: 3, focus: [0, 0.4, 0] });
    const cF = [2.2, 1.3, 3.0], aF = inView(cF, [0, 0.6, 0], 2.9, 0, -0.85);
    sh(L(12), D + 1, { cam: cF, cam2: [2.3, 1.35, 3.2], look: [0, 0.6, 0], fov: 54, shadow: 4, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['two', 0, 'BAD IN 2 DAYS', 'p'], ['electricity', 1, 'NO POWER, NO FRIDGE', 'p'], ['clay', 2, 'UNGLAZED CLAY, TINY HOLES', 'n'], ['smaller', 3, 'A SMALLER POT INSIDE', 'n'], ['sand', 4, 'SAND IN THE GAP', 'n'],
    ['water', 5, 'SOAK THE SAND', 'n'], ['vegetables', 6, 'VEG INSIDE, WET CLOTH ON TOP', 'n'], ['seeps', 7, 'WATER SEEPS OUTWARD', 'n'], ['evaporates', 8, 'IT EVAPORATES', 'ok'], ['heat', 9, 'EVAPORATION TAKES HEAT', 'ok'],
    ['cooler', 10, 'MUCH COOLER INSIDE', 'ok'], ['weeks', 11, 'FRESH FOR WEEKS', 'ok'], ['zeer', 12, 'ZEER POT FRIDGE', 'ok']],
  pins: [],
}, AS);
