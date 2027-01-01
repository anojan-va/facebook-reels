// Concrete mixer truck (1 unit = 1 m). Road along x: plant at x=-60, site at x=+60. Truck faces +x; drum pivot at truck-local (2.2, 2.9), axis tilted 0.25 rad (rear up).
// Drum = lathe along its local y (0 = closed front, 6 = open rear); axis group rotation.z = PI/2 maps +y to -x. Spin = lathe rotation.y.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['asphalt_02', 'dirty_concrete', 'dry_ground_rocks', 'white_plaster_02', 'brick_wall_02'], mod: ['wooden_crate_01', 'boulder_01'] });
const XP = -56.2, XS = 58.8, TILT = 0.25;
const TX = (t, LS) => t < LS[7] ? XP : t < LS[8] ? lerp(XP, -22, (t - LS[7]) / (LS[8] - LS[7])) : t < LS[9] ? lerp(-8, 5, (t - LS[8]) / (LS[9] - LS[8])) : XS;
const PROF = [[0, 0], [0.5, 0.15], [0.95, 0.6], [1.25, 1.8], [1.25, 3.6], [0.95, 5.0], [0.55, 6.0]].map(([r, y]) => new THREE.Vector2(r, y));

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 40, radius: 330, tint: '#9a8a70' },
  build(W) {
    const r = rngf(150), conc = W.pbr('dirty_concrete', { rep: 3, tint: '#b8b4ac' });
    W.add(W.box(300, 0.08, 9, W.pbr('asphalt_02', { rep: 60 }), 0, 0.04, 0, 0.01)); for (let x = -140; x < 140; x += 8) W.add(W.box(3, 0.02, 0.2, M(0xf0f0f0, 0.6), x, 0.09, 0, 0.005));
    for (let i = 0; i < 26; i++) { const x = -40 + i * 4 + r() * 2, h = 6 + r() * 14, side = i % 2 ? 1 : -1; if (Math.abs(x) > 40) continue; const b = W.box(3.5, h, 6, r() < 0.5 ? W.pbr('white_plaster_02', { rep: 1, tint: '#d8d4cc' }) : W.pbr('brick_wall_02', { rep: 2 }), x, h / 2, side * (17 + r() * 3), 0.1); b.castShadow = true; W.add(b); }
    // plant
    const PX = -60; [[-3, -8], [3, -8]].forEach(([dx, dz]) => { W.add(W.cyl(2.4, 2.4, 14, M(0xc8c8c8, 0.5, 0.5), PX + dx, 11, dz, 24)); W.add(new THREE.Mesh(new THREE.ConeGeometry(2.4, 3, 24), M(0xc8c8c8, 0.5, 0.5))).position.set(PX + dx, 2.5, dz); });
    W.add(W.box(5, 3, 4, M(0x5a6a7a, 0.5, 0.5), PX, 9.5, -0.5, 0.05)); [[-2, -2], [2, -2], [-2, 1.5], [2, 1.5]].forEach(([a, b]) => W.add(W.box(0.25, 8, 0.25, M(0x5a6a7a, 0.5, 0.5), PX + a, 4, b, 0.02))); W.add(W.cyl(0.6, 0.3, 1.5, M(0x4a5a6a, 0.5, 0.5), PX, 7.3, 0, 12));
    W.add(W.box(14, 0.2, 14, conc, PX, 0.1, -3, 0.05)); for (let i = 0; i < 3; i++) W.add(new THREE.Mesh(new THREE.ConeGeometry(3, 2.5, 20), W.pbr('dry_ground_rocks', { rep: 2, tint: ['#c8b890', '#8a8680', '#a89a80'][i] }))).position.set(PX - 12 + i * 7, 1.25, -14);
    W.pourIn = [['#9a9a98', -0.3], ['#c8b080', 0], ['#6a6a68', 0.3], ['#5ab0e8', 0.5]].map(([c, dz]) => W.add(W.flow([[PX + dz * 0.5, 6.6, dz * 0.5], [PX + 0.2, 5.2, dz * 0.3], [PX + 0.4, 4.5, 0]], c, 0.14, 3)));
    // site
    W.add(W.box(24, 0.15, 20, W.pbr('dry_ground_rocks', { rep: 4, tint: '#8a7a60' }), 52, 0.075, -4, 0.02));
    const fw = M(0x8a6a4a, 0.8); [[49.8, -3], [49.8, 3]].forEach(([x, z]) => W.add(W.box(6.4, 0.7, 0.2, fw, x, 0.35, z, 0.01))); [46.6, 53].forEach(x => W.add(W.box(0.2, 0.7, 6.2, fw, x, 0.35, 0, 0.01)));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) W.add(W.cyl(0.03, 0.03, 6, M(0x8a4a2a, 0.6, 0.6), 47 + i * 1.1, 0.35, 0, 4).rotateX(Math.PI / 2));
    W.slab = W.add(W.box(6.2, 1, 5.8, M(0x8a8884, 0.35, 0.05), 49.8, 0.3, 0, 0.01));
    for (let i = 0; i < 6; i++) W.place('wooden_crate_01', 40 + r() * 20, -10 - r() * 4, 1, r() * 3);
    W.tray = W.add(W.box(1.6, 0.35, 1.1, M(0x2a6a3a, 0.5, 0.6), 62, 0.45, -6, 0.05)); W.add(W.cyl(0.25, 0.25, 0.12, M(0x1a1a1a, 0.9), 63, 0.25, -6, 12).rotateX(Math.PI / 2));
    W.blob = W.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 12), W.pbr('dirty_concrete', { rep: 1, tint: '#ffffff' }))); W.blob.scale.set(1.3, 0.35, 0.85); W.blob.position.set(62, 0.66, -6);
    // truck
    const T = W.truck = new THREE.Group(); W.add(T); const red = M(0xc83a2a, 0.35, 0.4), dark = M(0x1e2024, 0.6, 0.4);
    T.add(W.box(9, 0.5, 2.2, dark, 0, 1.1, 0, 0.05)); const cab = W.box(2, 2.2, 2.4, red, 3.6, 2.35, 0, 0.15); T.add(cab); T.add(W.box(0.05, 0.9, 2.1, M(0x2a3a4a, 0.05, 0.6), 4.61, 2.9, 0, 0.01)); T.add(W.box(0.4, 0.3, 2.3, M(0xd8d8d8, 0.3, 0.8), 4.7, 1.2, 0, 0.02));
    W.wheels = [3.5, -1.2, -2.6].flatMap(x => [-1, 1].map(s => { const w = W.cyl(0.55, 0.55, 0.4, M(0x1a1a1a, 0.85), x, 0.55, s * 1.05, 20); w.rotation.x = Math.PI / 2; T.add(w); return w; }));
    T.add(W.box(1.2, 1.6, 0.5, M(0x8a8e92, 0.4, 0.7), 1.9, 2.0, 0, 0.05)); T.add(W.box(0.8, 2.4, 0.5, M(0x8a8e92, 0.4, 0.7), -3.5, 2.3, 0, 0.05));
    const piv = W.piv = new THREE.Group(); piv.position.set(2.2, 2.9, 0); piv.rotation.z = -TILT; T.add(piv); const ax = W.ax = new THREE.Group(); ax.rotation.z = Math.PI / 2; piv.add(ax);
    W.drum = new THREE.Group(); ax.add(W.drum); const dm = W.drumShell = new THREE.Mesh(new THREE.LatheGeometry(PROF, 48), M(0xe8e8e4, 0.35, 0.4)); dm.material.side = THREE.DoubleSide; dm.castShadow = true; W.drum.add(dm);
    const stripe = []; for (let i = 0; i <= 80; i++) { const y = 0.9 + i / 80 * 4.4, a = i / 80 * 6.28 * 1.5, rad = (y < 1.8 ? lerp(0.95, 1.25, (y - 0.6) / 1.2) : y < 3.6 ? 1.25 : lerp(1.25, 0.95, (y - 3.6) / 1.4)) + 0.02; stripe.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad)); } W.stripe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stripe), 160, 0.12, 6), red); W.drum.add(W.stripe);
    W.ghostDrum = new THREE.Mesh(new THREE.LatheGeometry(PROF, 48), seeThrough(0xc8d0d8, 0.14)); W.drum.add(W.ghostDrum);
    const hel = []; for (let i = 0; i <= 200; i++) { const y = 0.5 + i / 200 * 5.2, a = i / 200 * 6.28 * 3.2; const rad = (y < 1.8 ? lerp(0.75, 1.1, (y - 0.5) / 1.3) : y < 3.6 ? 1.1 : lerp(1.1, 0.5, (y - 3.6) / 2.1)); hel.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad)); } W.blades = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hel), 400, 0.12, 6), M(0xe8a02a, 0.4, 0.7)); W.drum.add(W.blades);
    W.mixDown = W.flow([[-0.7, 5.2, 0], [-0.85, 3.4, 0.1], [-0.7, 1.2, 0]], '#8a8884', 0.3, 4); ax.add(W.mixDown); W.mixOut = W.flow([[-0.75, 1.2, 0], [-0.9, 3.4, 0], [-0.5, 5.4, 0], [-0.2, 6.3, 0]], '#8a8884', 0.3, 4); ax.add(W.mixOut);
    W.xray = [W.ghostDrum, W.blades];
    const ch = W.chute = new THREE.Group(); ch.position.set(-3.9, 3.9, 0); T.add(ch); const cl = 4.6; const trough = W.box(cl, 0.08, 0.7, M(0x8a8e92, 0.4, 0.7), -cl / 2, 0, 0, 0.01); ch.add(trough); [-0.35, 0.35].forEach(z => ch.add(W.box(cl, 0.3, 0.05, M(0x8a8e92, 0.4, 0.7), -cl / 2, 0.15, z, 0.01)));
    W.chuteFlow = W.flow([[-0.1, 0.12, 0], [-cl + 0.1, 0.12, 0], [-cl - 0.3, -1.2, 0]], '#8a8884', 0.22, 3); ch.add(W.chuteFlow);
    T.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
  },
  update(W, C, t) {
    const { LS } = C, xr = !!W.shot?.xray, fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const X = TX(t, LS), T = W.truck; T.position.set(X, 0, 2); T.visible = t > LS[3];
    const build = sm(pr(t, LS[3] + 0.3, LS[4] - 0.3)); W.piv.visible = build > 0; W.piv.scale.setScalar(Math.max(0.01, build));
    W.drumShell.visible = W.stripe.visible = !xr;
    const moving = t > LS[7] && t < LS[9], vx = (XS - XP) / (LS[9] - 0.5 - LS[7]); W.wheels.forEach(w => w.rotation.y = moving ? -(X - XP) / 0.55 : 0);
    let spin = 0; if (t > LS[6] && t < LS[9]) spin = (t - LS[6]) * 2.2; else if (t >= LS[9]) spin = (LS[9] - LS[6]) * 2.2 - (t - LS[9]) * 3.2; W.drum.rotation.y = spin;
    fl(W.mixDown, xr && t > LS[6] && t < LS[9], 2); fl(W.mixOut, xr && t > LS[9] + 0.5, 2.5);
    W.pourIn.forEach(f => fl(f, t > LS[6] + 0.5 && t < LS[7], 2));
    const chuteOn = t > LS[9] + 0.3; W.chute.visible = chuteOn || t < LS[7]; W.chute.rotation.z = chuteOn ? lerp(0.9, 0.55, sm(pr(t, LS[9] + 0.3, LS[10]))) : 1.3; W.chute.rotation.y = chuteOn ? 0 : 0;
    fl(W.chuteFlow, t > LS[10] + 0.6, 2.5);
    const fillK = sm(pr(t, LS[10] + 1.5, LS[12] - 0.5)); W.slab.visible = fillK > 0.01; W.slab.scale.y = Math.max(0.01, fillK * 0.5); W.slab.position.y = 0.15 + fillK * 0.25;
    const hk = sm(pr(t, LS[1] + 0.5, LS[3] - 0.5)); W.blob.material.color.setRGB(lerp(0.28, 0.75, hk), lerp(0.28, 0.73, hk), lerp(0.28, 0.7, hk)); W.blob.material.roughness = lerp(0.2, 0.95, hk); W.blob.visible = t < LS[3];
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR, LS = [...Array(13)].map((_, i) => L(i)), X = t => TX(t, LS);
    const c0 = [55, 1.9, 11], l0 = [49, 1.2, 0], a0 = inView(c0, l0, 4, 0.15, 0.45);
    sh(0, L(1), { cam: c0, cam2: [55.5, 2, 11.5], look: l0, fov: 60, shadow: 30, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [64.5, 1.6, -3.2], cam2: [64.2, 1.5, -3.5], look: [62, 0.6, -6], fov: 56, shadow: 10 });
    sh(L(2), L(3), { cam: [63.6, 1.3, -4.4], cam2: [63.4, 1.2, -4.6], look: [62, 0.6, -6], fov: 56, shadow: 10 });
    sh(L(3), L(4), { cam: [-48, 3, 16], cam2: [-49, 3, 15], look: [XP, 2.6, 2], fov: 58, shadow: 30 });
    sh(L(4), L(5), { cam: [XP - 1, 3.2, 17], cam2: [XP - 1.5, 3.2, 16.5], look: [XP - 1, 3.2, 2], fov: 56, shadow: 30 });
    sh(L(5), L(6), { cam: [XP - 0.5, 4.5, 9], cam2: [XP - 1, 4.3, 8.5], look: [XP - 0.6, 3.6, 2], fov: 58, shadow: 20, xray: true });
    sh(L(6), L(7), { cam: [-52, 5.5, 14], cam2: [-52.5, 5.2, 13.5], look: [-59.5, 5, 0.5], fov: 58, shadow: 30 });
    const off7 = [7, 3, 13], off8 = [0.5, 3.5, 9];
    sh(L(7), L(8), { cam: [-26, 3, 14], cam2: [-27, 3, 13.5], look: [-46, 2.2, 2], look2: [-24, 2.2, 2], fov: 58, shadow: 40 });
    sh(L(8), L(9), { cam: [-1, 4.5, 13], cam2: [0, 4.5, 12.5], look: [-3, 3, 2], look2: [1, 3, 2], fov: 58, shadow: 30, xray: true });
    sh(L(9), L(10), { cam: [66, 3.2, 13], cam2: [65, 3, 12.5], look: [XS - 1, 3, 2], fov: 58, shadow: 30 });
    sh(L(10), L(11), { cam: [53, 4.5, 11], cam2: [53.5, 4.3, 10.5], look: [XS - 3.5, 3, 2], fov: 58, shadow: 30, xray: true });
    sh(L(11), L(12), { cam: [46, 3.2, 9], cam2: [46.5, 3, 8.5], look: [50, 0.8, 0.5], fov: 58, shadow: 25 });
    const cF = [44.5, 1.9, 11], lF = [54, 2.4, 1], aF = inView(cF, lF, 4.2, 0.15, -0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [44.2, 2, 11.5], look: lF, fov: 62, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['concrete', 0, 'FRESH CONCRETE NEEDED', 'n'], ['harden', 1, 'IT HARDENS FAST', 'p'], ['useless', 2, 'THICK AND USELESS', 'p'], ['drum', 3, 'A DRUM ON A TRUCK', 'n'], ['tilted', 4, 'TILTED, OPEN AT THE TOP', 'n'],
    ['spiral', 5, 'SPIRAL BLADES INSIDE', 'n'], ['cement', 6, 'CEMENT, SAND, STONES, WATER', 'n'], ['turning', 7, 'THE DRUM KEEPS TURNING', 'ok'], ['stirring', 8, 'PUSHED DOWN AND STIRRED', 'ok'], ['other', 9, 'NOW IT SPINS BACKWARDS', 'n'],
    ['chute', 10, 'UP, OUT, DOWN THE CHUTE', 'n'], ['smooth', 11, 'SMOOTH AND WET', 'ok'], ['mixer', 12, 'CONCRETE MIXER TRUCK', 'ok']],
  pins: [],
}, AS);
