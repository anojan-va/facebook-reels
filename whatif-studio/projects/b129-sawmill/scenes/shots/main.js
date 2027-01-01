// Water-powered sash sawmill. Stream along z (x -9.5..-2.5, water y=0.4). Overshot wheel (axle along x) centre WC, fed by a wooden flume from upstream.
// Shaft along x at z=SZ to a crank at x=CX; pitman pushes a sash (blade plane yz at x=BX) up/down; log on a carriage moves +z; ratchet wheel advances it.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['forest_ground_04', 'weathered_brown_planks', 'brown_planks_05', 'bark_brown_02', 'rock_wall_10', 'leafy_grass'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const WC = [-6, 2.6, -1.5], WR = 2.2, SZ = -1.5, CX = 0.5, BX = 0.5, FL = 1.0, LR = 0.33;

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.0, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'forest_ground_04', rep: 4, radius: 420, tint: '#8a7a5a' },
  build(W) {
    const r = rngf(129), plank = W.pbr('weathered_brown_planks', { rep: 1.2 }), beam = W.pbr('brown_planks_05', { rep: 1, tint: '#8a6a4a' }), bark = W.pbr('bark_brown_02', { rep: 1 }), iron = M(0x3a3a3c, 0.45, 0.7);
    W.stream = W.add(W.pool(7, 300, '#4a6a62', 0.93, 8)); W.stream.position.set(-6, 0.4, 0); W.stream.userData.flowDir = [0, 0.15];
    [-1, 1].forEach(s => W.add(W.box(1, 0.8, 300, W.pbr('rock_wall_10', { rep: 2 }), -6 + s * 3.9, 0.4, 0, 0.3)));
    // forest of pines + log pile
    const pineL = new THREE.MeshStandardMaterial({ color: 0x2a4a2a, roughness: 0.9 });
    for (let i = 0; i < 60; i++) { const x = -60 + r() * 120, z = -60 + r() * 120; if (Math.abs(x) < 14 && Math.abs(z) < 14) continue; if (x > -10 && x < -2) continue; const h = 9 + r() * 7;
      W.add(W.cyl(0.18, 0.3, h, bark, x, h / 2, z, 8)); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.4 - k * 0.6, 3.4, 9), pineL); c.position.set(x, h * 0.45 + k * 2.2, z); c.castShadow = true; W.add(c); } }
    W.pile = new THREE.Group(); W.add(W.pile); for (let i = 0; i < 9; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i - [0, 4, 7][row]; const lg = W.cyl(LR, LR, 4.5, bark, 0, 0, 0, 14); lg.rotation.x = Math.PI / 2; lg.position.set(7 + k * 0.7 + row * 0.35, LR + row * 0.58, 4); W.pile.add(lg); }
    // mill platform, posts, roof
    W.add(W.box(6.5, FL, 10, plank, 1, FL / 2, 0, 0.03));
    [[-2, -4.8], [4, -4.8], [-2, 4.8], [4, 4.8]].forEach(([x, z]) => W.add(W.box(0.3, 4.6, 0.3, beam, x, FL + 2.3, z, 0.03)));
    W.roof = new THREE.Group(); W.add(W.roof); [-1, 1].forEach(s => { const p = W.box(4.2, 0.14, 10.8, W.pbr('weathered_brown_planks', { rep: 1, tint: '#6a5a4a' }), 1 + s * 1.7, FL + 5.3, 0, 0.02); p.rotation.z = -s * 0.5; W.roof.add(p); });
    // flume on trestles from upstream
    W.flume = new THREE.Group(); W.add(W.flume); const fy = WC[1] + WR + 0.55;
    W.flume.add(W.box(0.9, 0.08, 18, plank, WC[0], fy, WC[2] - 9.2, 0.01)); [-1, 1].forEach(s => W.flume.add(W.box(0.06, 0.45, 18, plank, WC[0] + s * 0.45, fy + 0.2, WC[2] - 9.2, 0.01)));
    for (let z = -3; z > -18; z -= 3) [-1, 1].forEach(s => W.flume.add(W.line([WC[0] + s * 0.5, 0, WC[2] + z], [WC[0] + s * 0.4, fy, WC[2] + z], 0.08, beam)));
    W.fWater = W.flow([[WC[0], fy + 0.12, WC[2] - 18], [WC[0], fy + 0.12, WC[2] - 0.6], [WC[0], fy - 0.1, WC[2] + 0.3], [WC[0], WC[1] + 0.8, WC[2] + WR - 0.2], [WC[0], 0.5, WC[2] + 2.8]], '#8ad8ff', 0.2, 1.2);
    // water wheel
    W.wheel = new THREE.Group(); W.wheel.position.set(...WC); W.add(W.wheel);
    [-0.5, 0.5].forEach(x => { const rim = new THREE.Mesh(new THREE.TorusGeometry(WR, 0.08, 8, 48), beam); rim.rotation.y = Math.PI / 2; rim.position.x = x; W.wheel.add(rim); });
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28; { const pd = W.box(1.1, 0.05, 0.5, plank, 0, Math.sin(a) * (WR - 0.2), Math.cos(a) * (WR - 0.2), 0.01); pd.rotation.x = -a + Math.PI / 2; W.wheel.add(pd); }
      if (k % 2 === 0) [-0.5, 0.5].forEach(x => W.wheel.add(W.line([x, 0, 0], [x, Math.sin(a) * WR, Math.cos(a) * WR], 0.05, beam))); }
    // shaft + crank + pitman + sash
    W.shaft = W.cyl(0.16, 0.16, CX - WC[0] + 0.3, beam, (WC[0] + CX) / 2, WC[1], SZ, 12); W.shaft.rotation.z = Math.PI / 2; W.add(W.shaft);
    W.crank = new THREE.Group(); W.crank.position.set(CX + 0.2, WC[1], SZ); W.add(W.crank); W.crank.add(W.box(0.12, 1.1, 0.25, iron, 0, 0.3, 0, 0.02)); W.crank.add(W.cyl(0.06, 0.06, 0.3, iron, 0.15, 0.5, 0, 8)); W.crank.children[1].rotation.z = Math.PI / 2;
    W.pitman = W.line([0, 0, 0], [0, 1, 0], 0.08, beam); W.add(W.pitman);
    W.sash = new THREE.Group(); W.add(W.sash);
    W.sash.add(W.box(0.14, 0.14, 1.9, beam, BX, 4.9, -0.75, 0.02)); W.sash.add(W.box(0.12, 2.9, 0.12, beam, BX, 3.5, 0.2, 0.02)); W.sash.add(W.box(0.14, 0.14, 0.6, beam, BX, 2.1, 0.1, 0.02));
    W.blade = W.box(0.02, 2.6, 0.22, M(0xcfd2d6, 0.2, 0.9), BX, 2.7, 0.0, 0.002); W.sash.add(W.blade);
    for (let k = 0; k < 18; k++) W.sash.add(W.box(0.022, 0.08, 0.05, M(0xcfd2d6, 0.2, 0.9), BX, 1.45 + k * 0.14, -0.13, 0.002));
    [-0.5, 0.5].forEach(z => W.add(W.box(0.1, 4.8, 0.1, beam, BX + 0.18, FL + 2.4, z === -0.5 ? -0.35 : 0.55, 0.01)));
    // carriage, rails, log, ratchet
    [-0.4, 0.6].forEach(dx => W.add(W.box(0.1, 0.1, 9.5, iron, BX + dx, FL + 0.05, 0, 0.01)));
    W.car = new THREE.Group(); W.add(W.car); W.car.add(W.box(1.3, 0.2, 5, plank, BX + 0.1, FL + 0.2, 0, 0.02)); W.car.add(W.box(0.1, 0.06, 5, iron, BX + 0.85, FL + 0.15, 0, 0.01));
    for (let k = 0; k < 40; k++) W.car.add(W.box(0.08, 0.06, 0.05, iron, BX + 0.87, FL + 0.2, -2.45 + k * 0.125, 0.005));
    W.logG = new THREE.Group(); W.logG.position.set(BX, FL + 0.3 + LR, 0); W.car.add(W.logG); const lg = W.cyl(LR, LR, 4.6, bark, 0, 0, 0, 20); lg.rotation.x = Math.PI / 2; W.logG.add(lg);
    W.slab = new THREE.Group(); W.logG.add(W.slab); const sb = W.box(0.08, LR * 1.6, 4.6, W.pbr('brown_planks_05', { rep: 0.8, tint: '#d8b888' }), 0.04, 0, 0, 0.005); W.slab.add(sb);
    W.kerf = W.box(0.03, LR * 2.1, 1, W.mat.black, 0, 0, 0, 0.002); W.logG.add(W.kerf);
    W.ratchet = new THREE.Group(); W.ratchet.position.set(BX + 1.1, FL + 0.5, -0.9); W.add(W.ratchet); const rw = W.cyl(0.32, 0.32, 0.08, iron, 0, 0, 0, 24); rw.rotation.z = Math.PI / 2; W.ratchet.add(rw);
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28, tth = W.box(0.08, 0.1, 0.06, iron, 0, Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0.005); tth.rotation.x = -a; W.ratchet.add(tth); }
    W.pawl = W.line([BX + 1.1, FL + 1.4, -0.2], [BX + 1.1, FL + 0.9, -0.7], 0.04, iron); W.add(W.pawl);
    W.sawdust = W.smoke(BX, FL + 0.5, 0, 0.25, 10, 0xd8b888, 11); W.add(W.sawdust);
    W.upArrow = W.flow([[BX + 0.35, 2.2, 0.35], [BX + 0.35, 3.6, 0.35]], '#ffd24a', 0.05, 0.3); W.dnArrow = W.flow([[BX + 0.35, 3.6, 0.55], [BX + 0.35, 2.2, 0.55]], '#ffd24a', 0.05, 0.3); W.add(W.upArrow); W.add(W.dnArrow);
    W.rotArrow = W.flow([...Array(20)].map((_, k) => { const a = k / 19 * 5; return [CX + 0.5, WC[1] + Math.sin(a) * 0.75, SZ + Math.cos(a) * 0.75]; }), '#ff7a3a', 0.04, 0.3); W.add(W.rotArrow);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    W.flume.visible = t > LS[1]; W.flume.children.forEach((m, i) => m.visible = t > LS[1] + i * 0.12);
    fl(W.fWater, t > LS[2] - 0.3, 2);
    W.wheel.visible = t > LS[2] - 0.5;
    const turning = t > LS[2]; const th = turning ? (t - LS[2]) * 2.4 : 0;
    W.wheel.rotation.x = -th; W.shaft.visible = t > LS[3] - 0.2; W.shaft.rotation.x = th;
    W.crank.visible = t > LS[5] - 0.2; W.crank.rotation.x = -th; const pinY = WC[1] + 0.5 * Math.cos(th), pinZ = SZ + 0.5 * Math.sin(th);
    const sashOn = t > LS[6] - 0.2, off = sashOn && t > LS[5] ? pinY - WC[1] : 0;
    W.sash.visible = sashOn; W.sash.position.y = off;
    W.pitman.visible = sashOn; { const a = new THREE.Vector3(CX + 0.35, pinY, pinZ), b = new THREE.Vector3(BX, 4.9 + off, -1.5); W.pitman.position.copy(a); W.pitman.scale.set(1, a.distanceTo(b), 1); W.pitman.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
    fl(W.rotArrow, t > LS[4] && t < LS[5] + 1, 1.2); fl(W.upArrow, t > LS[4] && t < LS[4] + 2.2, 1); fl(W.dnArrow, t > LS[4] + 1 && t < LS[5], 1);
    // carriage + log
    W.car.visible = t > LS[7] - 0.3;
    let cz = -3.2; const cutK = pr(t, LS[8], LS[10] - 0.3); if (t > LS[8]) cz = lerp(-3.2, 2.6, cutK); if (t > LS[10]) cz = lerp(2.6, -3.2, sm(pr(t, LS[10], LS[10] + 1.5))); if (t > LS[10] + 1.5) cz = lerp(-3.2, 0, pr(t, LS[10] + 1.5, LS[12]));
    const step = turning ? Math.floor(th / 6.283) : 0; W.car.position.z = cz; W.ratchet.rotation.x = -step * 0.45 - (t > LS[8] ? cutK * 12 : 0);
    W.logG.visible = t > LS[7]; W.logG.position.y = FL + 0.3 + LR + (t < LS[7] + 1 ? (1 - eo(pr(t, LS[7], LS[7] + 1))) * 2 : 0);
    W.logG.rotation.z = t > LS[10] + 0.6 ? Math.PI / 2 * sm(pr(t, LS[10] + 0.6, LS[10] + 1.6)) : 0;
    const cutLen = t > LS[8] ? Math.max(0.01, cz + 2.3) : 0.01; W.kerf.visible = t > LS[8] && t < LS[10] + 0.6; W.kerf.scale.z = Math.min(4.6, cutLen); W.kerf.position.z = -2.3 + Math.min(4.6, cutLen) / 2 - 0;
    W.slab.visible = t > LS[9] + 0.5; W.slab.position.x = t > LS[9] + 0.5 ? 0.1 * sm(pr(t, LS[9] + 0.5, LS[10])) : 0; W.slab.position.x += 0;
    W.sawdust.userData.update(t, t > LS[8] && t < LS[10] ? 1 : t > LS[10] + 1.6 ? 1 : 0, 0.6);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [12, 1.7, 9.5], a0 = inView(c0, [7.5, 0.8, 4], 3.6, 0, -0.8);
    sh(0, L(1), { cam: c0, cam2: [11.6, 1.8, 9.2], look: [7.5, 0.8, 4], fov: 56, shadow: 8, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.5, 'No']] } });
    sh(L(1), L(2), { cam: [-1.5, 8.5, -4], cam2: [-2, 8.2, -5], look: [-6, 4.5, -12], fov: 56, shadow: 18, focus: [-6, 3, -8] });
    sh(L(2), L(3), { cam: [-1, 3.2, 5.5], cam2: [-1.5, 3.3, 5], look: [-6, 3.2, -1.5], fov: 54, shadow: 10, focus: [-6, 2.6, -1.5] });
    sh(L(3), L(4), { cam: [-2, 4.5, 3.5], cam2: [-2, 4.6, 3.2], look: [-2.5, 2.6, -1.5], fov: 54, shadow: 10, focus: [-2.5, 2.6, -1.5] });
    sh(L(4), L(5), { cam: [3.5, 3.6, 3.8], cam2: [3.3, 3.6, 3.5], look: [BX, 3.0, -0.4], fov: 52, shadow: 8, focus: [BX, 3, -0.5] });
    sh(L(5), L(6), { cam: [3.2, 3.2, -3.6], cam2: [3.0, 3.2, -3.4], look: [CX, 3.0, SZ], fov: 50, shadow: 8, focus: [CX, 2.8, SZ] });
    sh(L(6), L(7), { cam: [4, 3.8, 1.5], cam2: [3.8, 3.8, 1.2], look: [BX, 3.3, -0.6], fov: 54, shadow: 8, focus: [BX, 3, -0.5] });
    sh(L(7), L(8), { cam: [4, 3.0, 5.5], cam2: [3.7, 3.0, 5.2], look: [BX, FL + 0.6, 0], fov: 54, shadow: 8, focus: [BX, FL + 0.5, 0] });
    sh(L(8), L(9), { cam: [2.6, 2.1, -2.2], cam2: [2.5, 2.1, -2.0], look: [BX + 0.9, FL + 0.5, -0.6], fov: 48, shadow: 6, focus: [BX + 1, FL + 0.5, -0.8] });
    sh(L(9), L(10), { cam: [2.2, 2.4, 3.4], cam2: [2.1, 2.4, 3.2], look: [BX, FL + 0.7, 0.6], fov: 50, shadow: 6, focus: [BX, FL + 0.7, 0.5] });
    sh(L(10), L(11), { cam: [3.5, 2.8, 4.5], cam2: [3.3, 2.8, 4.2], look: [BX, FL + 0.8, -1], fov: 52, shadow: 8, focus: [BX, FL + 0.6, -1] });
    sh(L(11), L(12), { cam: [12, 8, 14], cam2: [10, 8.5, 12.5], look: [-2, 2.5, -1], fov: 54, shadow: 20, focus: [-2, 2, -1] });
    const cF = [9, 1.8, 9], aF = inView(cF, [-2, 2.6, -1], 3.8, 0, -0.9);
    sh(L(12), D + 1, { cam: cF, cam2: [9.4, 1.9, 9.4], look: [-2, 2.6, -1], fov: 56, shadow: 14, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['days', 0, 'BY HAND: DAYS OF WORK', 'p'], ['channel', 1, 'A WOODEN CHANNEL', 'n'], ['wheel', 2, 'WATER TURNS THE WHEEL', 'n'], ['shaft', 3, 'A LONG WOODEN SHAFT', 'n'], ['around', 4, 'UP + DOWN, NOT AROUND', 'p'],
    ['crank', 5, 'A CRANK', 'n'], ['arm', 6, 'THE BLADE GOES UP AND DOWN', 'ok'], ['carriage', 7, 'A SLIDING CARRIAGE', 'n'], ['toothed', 8, 'A TOOTHED WHEEL PULLS THE LOG', 'ok'], ['straight', 9, 'A STRAIGHT BOARD', 'ok'],
    ['rolls', 10, 'ROLL IT, CUT AGAIN', 'n'], ['stream', 11, 'ONE STREAM, MANY WORKERS', 'ok'], ['sawmill', 12, 'WATER-POWERED SAWMILL', 'ok']],
  pins: [],
}, AS);
