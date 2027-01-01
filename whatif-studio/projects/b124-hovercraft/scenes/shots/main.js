// Hovercraft — beach (x<20, sand ground) and sea (x>20, water pool). Craft group K built at the origin facing +x; lifts on line 5,
// drives onto the sea on line 8, turns on line 9, comes back onto the beach on line 10 and parks (skirt deflates) on line 11.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['coast_sand_01', 'metal_plate', 'dry_ground_rocks'], mod: ['shrub_03', 'boulder_01'] });
const HB = 0.55, LIFT = 0.75, SX = 20;

reel({
  env: { hdri: 'goegap', sunI: 3.2, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 5, radius: 420, tint: '#c8b898' },
  build(W) {
    const r = rngf(124), hullM = M(0xd8dcd8, 0.4, 0.3, { clearcoat: 0.5 }), red = M(0xc8281e, 0.45, 0.2), rubber = M(0x1a1a1c, 0.85);
    W.sea = W.add(W.pool(400, 700, '#2a6a7a', 0.93, 24)); W.sea.position.set(SX + 200, 0.32, 0);
    W.foam = W.add(W.box(0.7, 0.03, 700, seeThrough(0xf2f2ee, 0.45), SX + 0.3, 0.34, 0, 0.01));
    for (let i = 0; i < 18; i++) W.place(i % 3 ? 'shrub_03' : 'boulder_01', -40 - r() * 60, -80 + r() * 160, 2 + r() * 3, r() * 6, 0);
    W.K = new THREE.Group(); W.add(W.K); W.body = new THREE.Group(); W.K.add(W.body);
    // hull + deck
    W.hull = W.box(10, 0.7, 5, hullM, 0, 0.35, 0, 0.25); W.body.add(W.hull);
    W.hullT = W.box(10.02, 0.72, 5.02, seeThrough(0xd8dcd8, 0.15), 0, 0.35, 0, 0.25); W.body.add(W.hullT);
    W.body.add(W.box(10.05, 0.12, 5.05, red, 0, 0.62, 0, 0.05));
    // skirt: rubber tube around a rounded rectangle
    const pts = []; for (let k = 0; k <= 64; k++) { const a = k / 64 * Math.PI * 2; const c = Math.cos(a), s = Math.sin(a); pts.push([Math.sign(c) * Math.pow(Math.abs(c), 0.35) * 5.1, 0, Math.sign(s) * Math.pow(Math.abs(s), 0.35) * 2.6]); }
    W.skirt = new THREE.Group(); W.body.add(W.skirt); W.skirtM = W.tube(pts, 0.6, rubber, 0.5); W.skirt.add(W.skirtM); W.skirtT = W.tube(pts, 0.61, seeThrough(0x2a2a2a, 0.2), 0.5); W.skirt.add(W.skirtT);
    // cabin
    W.cabin = new THREE.Group(); W.body.add(W.cabin); W.cabin.add(W.box(3.6, 1.6, 3.8, hullM, 2.4, 1.5, 0, 0.35)); W.cabin.add(W.box(0.1, 0.8, 3.2, M(0x1a2a3a, 0.05, 0.7), 4.22, 1.7, 0, 0.02));
    [-1.92, 1.92].forEach(z => W.cabin.add(W.box(2.6, 0.6, 0.06, M(0x1a2a3a, 0.05, 0.7), 2.3, 1.75, z, 0.02)));
    // lift fan (horizontal) in a duct
    W.lift = new THREE.Group(); W.lift.position.set(-1.2, 0.7, 0); W.body.add(W.lift);
    const duct = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 12, 40), M(0x2a2a2e, 0.4, 0.5)); duct.rotation.x = Math.PI / 2; duct.position.y = 0.1; W.lift.add(duct);
    W.liftBl = new THREE.Group(); W.lift.add(W.liftBl); for (let k = 0; k < 8; k++) { const b = W.box(0.9, 0.03, 0.22, M(0xd8d8d8, 0.3, 0.8), 0.45, 0.1, 0, 0.01); b.rotation.x = 0.35; const p = new THREE.Group(); p.rotation.y = k / 8 * 6.28; p.add(b); W.liftBl.add(p); }
    W.liftBl.add(W.cyl(0.18, 0.18, 0.2, M(0x3a3a3a, 0.4, 0.5), 0, 0.1, 0, 16));
    // rear propellers in ducts + rudders
    W.props = [-1.3, 1.3].map(z => { const g = new THREE.Group(); g.position.set(-4.1, 2.0, z); W.body.add(g); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.1, 12, 40), red); ring.rotation.y = Math.PI / 2; g.add(ring);
      g.add(W.line([0, -1.2, 0], [0, -1.5, 0], 0.08, W.mat.dark)); const sp = new THREE.Group(); g.add(sp); for (let k = 0; k < 4; k++) { const b = W.box(0.05, 1.0, 0.22, M(0x2a2a2a, 0.4), 0, 0.5, 0, 0.01); const p = new THREE.Group(); p.rotation.x = k / 4 * 6.28; p.add(b); sp.add(p); }
      const rud = new THREE.Group(); rud.position.set(-0.75, 0, 0); g.add(rud); rud.add(W.box(0.6, 2.0, 0.06, M(0xeeeeee, 0.4), -0.3, 0, 0, 0.01)); return { g, sp, rud }; });
    W.body.traverse(m => { if (m.isMesh) m.castShadow = true; });
    // air flows
    W.fDown = [0, 1, 2].map(i => { const f = W.flow([[-1.2 + (i - 1) * 0.5, 2.4, 0], [-1.2 + (i - 1) * 0.5, 0.7, 0], [-1.2 + (i - 1) * 0.5, -0.1, 0]], '#cfefff', 0.09, 0.5); W.body.add(f); return f; });
    W.fOut = [...Array(8)].map((_, i) => { const a = i / 8 * 6.28; const f = W.flow([[-1.2, -0.15, 0], [Math.cos(a) * 3.0, -0.2, Math.sin(a) * 1.8], [Math.cos(a) * 5.6, -0.5, Math.sin(a) * 3.0]], '#cfefff', 0.07, 0.5); W.body.add(f); return f; });
    W.cushion = W.box(9.6, 0.5, 4.6, seeThrough(0x8ad8ff, 0.3), 0, -0.25, 0, 0.2); W.body.add(W.cushion);
    W.fPush = [-1.3, 1.3].map(z => { const f = W.flow([[-4.1, 2.0, z], [-9, 2.0, z]], '#ffffff', 0.12, 0.6); W.body.add(f); return f; });
    W.spray = [[-5.5, 1.8], [-5.5, -1.8], [4, 2.6], [4, -2.6]].map(([x, z]) => { const s = W.smoke(x, 0, z, 0.9, 12, 0xf2f2f2, 3 + x); W.K.add(s); return s; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray; W.hull.visible = !xr; W.hullT.visible = xr; W.skirtM.visible = !xr; W.skirtT.visible = xr;
    // build
    const b1 = eo(pr(t, LS[1], LS[1] + 1)); W.body.visible = t > LS[1]; W.hull.scale.set(Math.max(0.01, b1), 1, Math.max(0.01, b1));
    W.cabin.visible = t > LS[1] + 1; W.lift.visible = t > LS[2]; W.skirt.visible = t > LS[4]; W.props.forEach(p => p.g.visible = t > LS[8] - 0.3);
    W.skirt.scale.y = Math.max(0.05, eo(pr(t, LS[4], LS[4] + 1.5)) * (t > LS[11] + 1 ? lerp(1, 0.45, sm(pr(t, LS[11] + 1, LS[12]))) : 1));
    const fan = t > LS[3] - 0.3; W.liftBl.rotation.y = fan ? t * 20 : 0;
    W.fDown.forEach(f => fl(f, t > LS[3] && t < LS[7], 1.2)); W.fOut.forEach(f => fl(f, t > LS[5] && t < LS[8], 1.2)); W.cushion.visible = t > LS[5] + 1 && t < LS[8];
    // path
    let x = 0, z = 0, yaw = 0;
    if (t > LS[8]) { const k = sm(pr(t, LS[8], LS[9])); x = 28 * k; }
    if (t > LS[9]) { const a = Math.PI * sm(pr(t, LS[9], LS[10])); x = 28 + 8 * Math.sin(a); z = -8 + 8 * Math.cos(a); yaw = a; }
    if (t > LS[10]) { const k = sm(pr(t, LS[10], LS[11] + 0.5)); x = lerp(28, -2, k); z = -16; yaw = Math.PI; }
    const lift = t > LS[5] ? LIFT * eo(pr(t, LS[5], LS[5] + 2.5)) : 0, park = t > LS[11] + 1 ? sm(pr(t, LS[11] + 1, LS[12])) : 0;
    const bob = t > LS[6] ? 0.05 * Math.sin(t * 2.2) : 0;
    W.K.position.set(x, HB + lift * (1 - park * 0.8) + bob * (1 - park), z); W.K.rotation.y = yaw; W.K.rotation.z = t > LS[9] && t < LS[10] ? 0.06 * Math.sin(pr(t, LS[9], LS[10]) * Math.PI) : 0;
    const drive = t > LS[8] && t < LS[11] + 0.5; W.props.forEach(p => { p.sp.rotation.x = drive ? t * 18 : t > LS[8] - 0.3 && t < LS[12] ? t * 6 : 0; p.rud.rotation.y = t > LS[9] && t < LS[10] ? 0.45 * Math.sin(pr(t, LS[9], LS[10]) * Math.PI) : t > LS[9] - 1 && t < LS[9] ? 0.35 * Math.sin((t - LS[9] + 1) * 6) : 0; });
    W.fPush.forEach(f => fl(f, t > LS[8] && t < LS[9], 2));
    const moving = t > LS[8] && t < LS[11] + 0.3; W.spray.forEach((s, i) => s.userData.update(t, moving || (t > LS[5] && t < LS[8]) ? 1 : 0, 1.5));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [-14, 1.8, 10], a0 = inView(c0, [30, 0.5, -6], 4.5, 0, 0.5);
    sh(0, L(1), { cam: c0, cam2: [-13.5, 1.9, 10.4], look: [30, 0.5, -6], fov: 56, shadow: 14, focus: a0, robot: { at: a0, ry: face(a0, [30, 0, -6]), anim: 'Idle', seq: [[1.5, 'Yes']] } });
    sh(L(1), L(2), { cam: [9, 5, 11], cam2: [8, 5.5, 10], look: [0, 0.8, 0], fov: 50, shadow: 14, focus: [0, 0.5, 0] });
    sh(L(2), L(3), { cam: [2.5, 7.5, 6], cam2: [1.8, 7.2, 5.4], look: [-1.2, 0.8, 0], fov: 48, shadow: 10, focus: [-1.2, 0.5, 0] });
    sh(L(3), L(4), { cam: [1, 2.6, 8.5], cam2: [0.6, 2.5, 8.2], look: [-1.2, 0.6, 0], fov: 52, shadow: 10, focus: [-1, 0.5, 0], xray: true });
    sh(L(4), L(5), { cam: [8, 2.2, 8], cam2: [7.4, 2.0, 7.4], look: [0, 0.6, 0], fov: 52, shadow: 12, focus: [0, 0.4, 0] });
    sh(L(5), L(6), { cam: [2, 1.6, 9.5], cam2: [1.6, 1.4, 9.2], look: [-0.5, 0.8, 0], fov: 52, shadow: 12, focus: [0, 0.5, 0], xray: true });
    sh(L(6), L(7), { cam: [10, 0.6, 5], cam2: [9.6, 0.55, 4.6], look: [0, 0.8, 0], fov: 50, shadow: 12, focus: [0, 0.5, 0] });
    sh(L(7), L(8), { cam: [-9, 3.5, 10], cam2: [-8, 3.2, 9.6], look: [0, 1, 0], fov: 50, shadow: 14, focus: [0, 0.5, 0] });
    sh(L(8), L(9), { cam: [-10, 3.2, 6], cam2: [-4, 3.5, 9], look: [-2, 1.8, 0], look2: [24, 1.2, 0], fov: 52, shadow: 30, focus: [12, 0.5, 0] });
    sh(L(9), L(10), { cam: [10, 11, 16], cam2: [11, 11.5, 15], look: [31, 1, -7], look2: [30, 1, -10], fov: 60, shadow: 30, focus: [30, 0.5, -8] });
    sh(L(10), L(11), { cam: [12, 2.4, -4], cam2: [8, 2.6, -5], look: [28, 1, -16], look2: [2, 1, -16], fov: 56, shadow: 30, focus: [12, 0.5, -16] });
    sh(L(11), L(12), { cam: [-12, 3.5, -8], cam2: [-11, 3.3, -8.8], look: [-2, 1, -16], fov: 52, shadow: 16, focus: [-2, 0.5, -16] });
    const cF = [-14, 1.9, -6], aF = inView(cF, [-2, 1.5, -16], 4.2, 0, 0.9);
    sh(L(12), D + 1, { cam: cF, cam2: [-14.5, 2, -5.6], look: [-2, 1.5, -16], fov: 56, shadow: 16, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['water', 0, 'WATER, SAND, MUD AND ICE', 'n'], ['hull', 1, 'A FLAT, LIGHT HULL', 'n'], ['fan', 2, 'A BIG FAN POINTING DOWN', 'n'], ['underneath', 3, 'AIR BLOWN UNDERNEATH', 'n'], ['skirt', 4, 'A RUBBER SKIRT TRAPS IT', 'n'],
    ['lifts', 5, 'PRESSURE LIFTS IT UP', 'ok'], ['cushion', 6, 'A CUSHION OF AIR', 'ok'], ['friction', 7, 'ALMOST NO FRICTION', 'ok'], ['propellers', 8, 'PROPELLERS PUSH IT', 'n'], ['rudders', 9, 'RUDDERS STEER', 'n'],
    ['beach', 10, 'STRAIGHT ONTO THE BEACH', 'ok'], ['park', 11, 'PARKS ON LAND', 'ok'], ['hovercraft', 12, 'HOVERCRAFT', 'ok']],
  pins: [],
}, AS);
