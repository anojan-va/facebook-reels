// Car-carrying shuttle train through an undersea tunnel. Track along x at z=0. Land A x<-100, land B x>100 (top y=LY), sea between (surface y=0.3, seabed y=SB).
// Track: land at rail y=RY, ramps down from the portals (x=±PX) to the tunnel floor y=TY under the seabed. Train head position hd(t) moves +x; wagons follow the path.
// X-ray: land/seabed become ghosts, wagon shells become ghosts showing cars on two decks, fire doors, tunnel tube + fans.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough, car } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['leafy_grass', 'asphalt_02', 'dirty_concrete', 'rock_wall_10', 'coast_sand_01', 'metal_plate'], mod: ['shrub_03', 'boulder_01'] });
const LY = 3, RY = 3.6, TY = -38, SB = -24, PX = 110, RX = 70, NW = 4, WL = 24, LL = 20, GAP = 1.2;
const trackY = x => { const a = Math.abs(x); if (a >= PX) return RY; if (a <= RX) return TY; return lerp(TY, RY, sm((a - RX) / (PX - RX))); };

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 4, radius: 330, tint: '#6a6050' },
  build(W) {
    if (W.ground) W.ground.position.y = SB - 20;
    const r = rngf(132), grass = flat(W.pbr('leafy_grass', { rep: 30, tint: '#7a9a5a' })), rock = W.pbr('rock_wall_10', { rep: 8 }), conc = W.pbr('dirty_concrete', { rep: 6 }), asph = W.pbr('asphalt_02', { rep: 20 });
    W.land = []; const addL = m => { W.add(m); W.land.push(m); return m; };
    [-1, 1].forEach(s => { addL(W.box(250, LY + 40, 640, grass, s * (RX + 125), (LY - 40) / 2, 0, 0.5)); addL(W.box(6, LY + 25, 640, rock, s * (RX + 2), (LY - 25) / 2 - 0.5, 0, 0.5)); });
    W.seabed = addL(W.box(2 * RX + 10, 20, 640, W.pbr('coast_sand_01', { rep: 30, tint: '#8a8068' }), 0, SB - 10, 0, 0.3));
    W.sea = W.add(W.pool(2 * RX, 640, '#3a6a7a', 0.9, 30)); W.sea.position.set(0, 0.3, 0); W.sea.userData.flowDir = [0.05, 0.03];
    // ghosts for x-ray
    W.ghosts = []; const gh = (m, col, op) => { const g = m.clone(); g.material = seeThrough(col, op); g.scale.z = 40 / 640; W.add(g); W.ghosts.push(g); return g; };
    W.land.forEach(m => gh(m, 0x8a7a5a, 0.08)); const seaG = W.box(2 * RX, -SB, 40, seeThrough(0x3a8ab8, 0.12), 0, SB / 2, 0, 0.01); W.add(seaG); W.ghosts.push(seaG);
    // track (ballast + rails) along the path, and tunnel tube (x-ray)
    W.trackMeshes = []; const segs = 80; for (let i = 0; i < segs; i++) { const x0 = -320 + i * 640 / segs, x1 = x0 + 640 / segs; const y0 = trackY(x0) - 0.45, y1 = trackY(x1) - 0.45;
      const bal = W.box(Math.hypot(x1 - x0, y1 - y0) + 0.1, 0.6, 3.4, conc, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0.02); bal.rotation.z = Math.atan2(y1 - y0, x1 - x0); W.add(bal); [-0.72, 0.72].forEach(z => W.add(W.line([x0, trackY(x0) - 0.05, z], [x1, trackY(x1) - 0.05, z], 0.07, M(0x7a7a7e, 0.3, 0.9)))); }
    W.tube = []; for (let i = 0; i < 40; i++) { const x0 = -PX + i * 2 * PX / 40, x1 = x0 + 2 * PX / 40; const t = W.line([x0, trackY(x0) + 2.2, 0], [x1, trackY(x1) + 2.2, 0], 4.2, seeThrough(0xd8d8d8, 0.12)); W.add(t); W.tube.push(t); }
    W.fans = [0].map(x => { const g = new THREE.Group(); g.position.set(-RX - 12, LY + 1.6, 8); g.scale.setScalar(2.4); g.rotation.z = Math.PI / 2; W.add(g); g.add(W.cyl(1.1, 1.1, 1.6, M(0x5a5a60, 0.4, 0.8), 0, 0, 0, 20)); g.children[0].rotation.z = Math.PI / 2; const bl = new THREE.Group(); bl.position.x = 0.85; g.add(bl); for (let k = 0; k < 5; k++) { const b = W.box(0.05, 0.9, 0.3, M(0xd8d8d8, 0.3, 0.8), 0, 0.45, 0, 0.01); b.rotation.x = 0; const p = new THREE.Group(); p.rotation.x = k * 1.2566; p.add(b); bl.add(p); } g.userData.bl = bl; return g; });
    W.airF = [-1, 1].map(s => W.add(W.flow([[-PX, RY + 3, s * 1.5], [-RX, TY + 3, s * 1.5], [RX, TY + 3, s * 1.5], [PX, RY + 3, s * 1.5]], '#9ae0ff', 0.18, 10)));
    W.shaft = W.add(W.cyl(2.5, 2.5, LY - TY, conc, -RX - 12, (LY + TY) / 2, 8, 20)); W.shaftF = W.add(W.flow([[-RX - 12, LY + 6, 8], [-RX - 12, TY + 2, 8], [-RX + 10, TY + 2, 2]], '#9ae0ff', 0.4, 4));
    // portals
    [-1, 1].forEach(s => { const x = s * PX; const p = new THREE.Group(); p.position.set(x, LY, 0); W.add(p); p.add(W.box(3, 9, 16, conc, s * 1.5, 1.5, 0, 0.2)); const arch = W.box(3.2, 7, 7, M(0x0a0a0c, 0.9), s * 1.5, 0.6, 0, 0.1); p.add(arch);
      const mound = new THREE.Mesh(new THREE.SphereGeometry(32, 32, 16), grass); mound.scale.set(1, 0.32, 0.9); mound.position.set(x - s * 33, LY - 1, 0); mound.receiveShadow = true; addL(mound); });
    // terminals: platform + road + ramp, parked cars
    W.ramp = new THREE.Group(); W.add(W.ramp); const tailX = -120 - (2 * LL + NW * (WL + GAP));
    W.ramp.add(W.box(40, 0.3, 14, asph, tailX - 10, LY + 0.15, -10, 0.02)); const rp = W.box(18, 0.3, 4.2, conc, tailX - 7, LY + 0.9, 0, 0.02); rp.rotation.z = 0.1; W.ramp.add(rp);
    W.road = W.add(W.box(250, 0.15, 8, asph, -195, LY + 0.08, -40, 0.02)); W.roadB = W.add(W.box(250, 0.15, 8, asph, 195, LY + 0.08, -40, 0.02)); W.add(W.box(8, 0.15, 36, asph, 258, LY + 0.08, -22, 0.02));
    W.platA = W.add(W.box(150, 1.1, 5, conc, -195, LY + 0.55, 4.5, 0.02)); W.platB = W.add(W.box(130, 1.1, 5, conc, 190, LY + 0.55, 4.5, 0.02));
    // train
    const white = M(0xeaeaea, 0.35, 0.2, { clearcoat: 0.4 }), grey = M(0x4a4e56, 0.4, 0.4), win = M(0x1a2430, 0.05, 0.6), red = M(0xc82a2a, 0.5), blue = M(0x1a4a9a, 0.4, 0.2, { clearcoat: 0.5 });
    W.train = []; W.shells = []; W.ghostShells = []; W.doors = []; W.cargo = [];
    const loco = (dir) => { const g = new THREE.Group(); g.add(W.box(LL - 3, 4.2, 3.0, white, -dir * 1.5, 2.1 + 0.9, 0, 0.2)); const nose = W.box(3.2, 3.2, 3.0, white, dir * (LL / 2 - 1.8), 2.5, 0, 0.6); nose.rotation.z = -dir * 0.35; g.add(nose);
      g.add(W.box(LL - 2, 0.7, 3.05, blue, 0, 2.0, 0, 0.05)); g.add(W.box(1.4, 1.1, 3.06, win, dir * (LL / 2 - 2.6), 4.0, 0, 0.05)); g.add(W.box(LL - 2, 0.6, 2.6, grey, 0, 0.6, 0, 0.05)); W.add(g); return g; };
    W.locoF = loco(1); W.train.push({ g: W.locoF, off: 0, len: LL });
    for (let i = 0; i < NW; i++) { const g = new THREE.Group(); W.add(g); const shell = new THREE.Group(); g.add(shell);
      const H = 5.4, B = 4.0; g.add(W.box(WL, 0.25, B, grey, 0, 0.9, 0, 0.02)); g.add(W.box(WL, 0.2, B, grey, 0, 0.9 + 2.5, 0, 0.02)); shell.add(W.box(WL, 0.2, B, white, 0, 0.9 + H, 0, 0.05));
      [-1, 1].forEach(s => { shell.add(W.box(WL, H, 0.08, white, 0, 0.9 + H / 2, s * B / 2, 0.02)); for (let k = 0; k < 8; k++) { shell.add(W.box(0.9, 0.45, 0.1, win, -WL / 2 + 1.6 + k * 2.95, 0.9 + 1.7, s * (B / 2 + 0.01), 0.01)); shell.add(W.box(0.9, 0.45, 0.1, win, -WL / 2 + 1.6 + k * 2.95, 0.9 + 4.2, s * (B / 2 + 0.01), 0.01)); } });
      shell.add(W.box(WL, 0.35, B + 0.02, M(0x2a5aa8, 0.4), 0, 0.9 + 2.55, 0, 0.01)); shell.add(W.box(WL - 2, 0.5, 2.6, grey, 0, 0.5, 0, 0.05));
      const gs = W.box(WL, H, B, seeThrough(0xd8e0e8, 0.12), 0, 0.9 + H / 2, 0, 0.05); g.add(gs); W.ghostShells.push(gs);
      [-1, 1].forEach(s => { const d = W.box(0.12, H - 0.3, B - 0.2, M(0xd83a2a, 0.5, 0.3), s * (WL / 2 - 0.2), 0.9 + H / 2, 0, 0.01); g.add(d); W.doors.push(d); });
      const lights = new THREE.PointLight(0xfff0d8, 30, 14); lights.position.set(0, 0.9 + 2.0, 0); g.add(lights); g.userData.light = lights;
      for (let deck = 0; deck < 2; deck++) for (let k = 0; k < 4; k++) { const c = car(W, [0xa8281e, 0x2a4a8a, 0xd8d8d8, 0x2a2a2a, 0x4a7a3a][(i * 8 + deck * 4 + k) % 5], 4.2); c.position.set(-WL / 2 + 3.2 + k * 5.6, 1.05 + deck * 2.5, 0); g.add(c); W.cargo.push({ c, i, deck, k }); }
      W.train.push({ g, off: 0, len: WL, shell }); W.shells.push(shell); }
    W.locoR = loco(-1); W.train.push({ g: W.locoR, off: 0, len: LL });
    let o = 0; W.train.forEach(u => { u.off = o + u.len / 2; o += u.len + GAP; }); W.TLEN = o;
    // a plain passenger train for line 1
    W.ptrain = new THREE.Group(); W.add(W.ptrain); for (let k = 0; k < 4; k++) { const b = W.box(20, 3.6, 2.9, M(0xe8e8e8, 0.35, 0.2), -k * 21, 2.7, 0, 0.3); W.ptrain.add(b); W.ptrain.add(W.box(20, 0.5, 2.95, M(0xd8a82a, 0.4), -k * 21, 2.1, 0, 0.02)); }
    // loading cars (line 4) and cars driving off (line 11), robot's car
    W.loaders = [0, 1, 2].map(k => { const c = car(W, [0x2a4a8a, 0xd8a82a, 0x8a8a8a][k], 4.2); W.add(c); return c; });
    W.leavers = [0, 1, 2].map(k => { const c = car(W, [0xa8281e, 0x2a4a8a, 0xd8d8d8][k], 4.2); W.add(c); return c; });
    W.myCar = car(W, 0xd86a1a, 4.3); W.add(W.myCar);
    for (let i = 0; i < 20; i++) { const x = (i % 2 ? 1 : -1) * (120 + r() * 160), z = -50 - r() * 120; W.place(i % 3 ? 'shrub_03' : 'boulder_01', x, z, 3 + r() * 3, r() * 6, LY); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray, inside = !!W.shot?.inside;
    W.land.forEach(m => m.visible = !xr); W.sea.visible = !xr; W.ghosts.forEach(g => g.visible = xr); W.tube.forEach(m => m.visible = xr);
    // head position
    const H0 = -120; let hd = H0;
    if (t > LS[7] + 1) hd = H0 + 30 * sm(pr(t, LS[7] + 1, LS[8])) ;
    if (t > LS[8]) hd = lerp(H0 + 30, 40, pr(t, LS[8], LS[9]));
    if (t > LS[9]) hd = lerp(40, 60, pr(t, LS[9], LS[10]));
    if (t > LS[10]) hd = lerp(125, 250, sm(pr(t, LS[10], LS[11])));
    if (t > LS[11]) hd = 250;
    W.train.forEach((u, i) => { const x = hd - u.off, xb = x - 1, xf = x + 1; const y = trackY(x) - 0.1; u.g.position.set(x, y, 0); u.g.rotation.z = Math.atan2(trackY(xf) - trackY(xb), 2);
      if (u === W.train[W.train.length - 1]) { const k = t < LS[7] ? 0 : eo(pr(t, LS[7], LS[7] + 1.2)); u.g.position.x = x - 40 * (1 - k); u.g.visible = t > LS[7] - 0.1; } });
    W.shells.forEach(s => s.visible = !xr); W.ghostShells.forEach(g => g.visible = xr);
    const showTrain = t > LS[2] - 0.2; W.train.forEach(u => { if (u.g !== W.locoR) u.g.visible = showTrain; });
    W.train.forEach(u => { if (u.g.userData.light) u.g.userData.light.visible = inside; });
    W.doors.forEach((d, i) => { const k = t < LS[5] ? 0 : eo(pr(t, LS[5] + (i % 2) * 0.3, LS[5] + 1.5)); d.visible = xr && t > LS[5] - 0.1 && t < LS[8]; d.scale.y = Math.max(0.02, k); d.position.y = 0.9 + 5.4 - (5.4 - 0.3) * k / 2; });
    W.cargo.forEach(({ c, i, deck, k }) => c.visible = t > LS[4] + 0.5 + ((NW - 1 - i) * 8 + deck * 4 + (3 - k)) * 0.06 || t > LS[5]);
    // passenger train line 1
    W.ptrain.visible = t > LS[1] - 0.1 && t < LS[2]; { const x = lerp(-160, 90, pr(t, LS[1] - 0.2, LS[2] + 1)); W.ptrain.position.set(x, trackY(x) - 0.1 - RY + RY, 0); W.ptrain.children.forEach((b, j) => { const xx = x - Math.floor(j / 2) * 21; b.position.y = (j % 2 ? 2.1 : 2.7) + trackY(xx) - trackY(x) - 0.1; }); W.ptrain.position.y = trackY(x) - 0.1; }
    // loaders drive up the ramp into the rear
    const tailX = H0 - (W.TLEN - GAP); W.loaders.forEach((c, k) => { const p = pr(t, LS[4] + k * 1.1, LS[4] + k * 1.1 + 2.8); c.visible = t > LS[4] - 0.5 && p < 1; const x = lerp(tailX - 26, tailX + 6, p); c.position.set(x, LY + (x < tailX - 16 ? 0 : x < tailX - 2 ? (x - tailX + 16) / 14 * 1.35 : 1.35), 0); c.rotation.z = x > tailX - 16 && x < tailX - 2 ? 0.1 : 0; });
    // leavers drive off at B
    W.leavers.forEach((c, k) => { const p = pr(t, LS[11] + k * 0.8, LS[11] + k * 0.8 + 3); c.visible = t > LS[11] - 0.2; c.position.set(lerp(254, 258 + 0 * k, p), LY + 0.05, lerp(-4, -40 + 0, sm(p))); c.rotation.y = -Math.PI / 2 * sm(Math.min(1, p * 1.6)); });
    W.myCar.visible = t < LS[2] || t > LS[12]; W.myCar.position.set(t < LS[2] ? -96 : 266, LY + 0.05, t < LS[2] ? -40 : -42); W.myCar.rotation.y = t < LS[2] ? 0 : 0;
    W.fans.forEach((f, i) => { f.visible = xr && t > LS[9] - 0.2 && t < LS[10]; f.userData.bl.rotation.x = t * 14; }); W.airF.forEach(f => fl(f, xr && t > LS[9] + 0.3 && t < LS[10], 2));
    W.shaft.visible = xr && t > LS[9] && t < LS[10]; fl(W.shaftF, xr && t > LS[9] + 0.3 && t < LS[10], 2);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [-100, LY + 1.8, -46], a0 = inView(c0, [40, LY + 2, 20], 5, LY, 0.5);
    sh(0, L(1), { cam: c0, cam2: [-99, LY + 2, -46.5], look: [40, LY + 2, 20], fov: 58, shadow: 14, focus: a0, robot: { at: a0, ry: face(a0, [60, 0, 40]), anim: 'Idle', seq: [[1.4, 'No']] } });
    sh(L(1), L(2), { cam: [-60, -8, 48], cam2: [-20, -12, 46], look: [-40, TY + 4, 0], look2: [0, TY + 4, 0], fov: 60, shadow: 80, xray: true });
    sh(L(2), L(3), { cam: [-165, LY + 4, 30], cam2: [-175, LY + 5, 28], look: [-190, LY + 4, 0], fov: 58, shadow: 30 });
    sh(L(3), L(4), { cam: [-180, LY + 5, 14], cam2: [-186, LY + 5.2, 13], look: [-190, LY + 4, 0], fov: 56, shadow: 18, xray: true });
    sh(L(4), L(5), { cam: [-245, LY + 7, 26], cam2: [-250, LY + 7, 24], look: [-268, LY + 2, 0], fov: 56, shadow: 24 });
    sh(L(5), L(6), { cam: [-150, LY + 7, 14], cam2: [-154, LY + 7, 13], look: [-160, LY + 4, 0], fov: 56, shadow: 18, xray: true });
    const wc = -120 - (LL + GAP + 1.5 * (WL + GAP)); const cI = [wc + 10, RY + 0.9 + 1.6, -1.5], aI = [wc + 3.5, RY + 0.9 + 0.15, -1.3];
    sh(L(6), L(7), { cam: cI, cam2: [wc + 9.6, RY + 2.5, -1.5], look: [wc - 4, RY + 1.6, 0.4], fov: 64, shadow: 8, inside: true, focus: aI, robot: { at: aI, ry: face(aI, cI), anim: 'Idle', seq: [[0.5, 'Jump']] } });
    sh(L(7), L(8), { cam: [-178, LY + 6, 34], cam2: [-172, LY + 6, 34], look: [-130, LY + 3, 0], look2: [-112, LY + 3, 0], fov: 56, shadow: 40 });
    sh(L(8), L(9), { cam: [-50, 0, 80], cam2: [20, -4, 80], look: [-50, TY + 8, 0], look2: [30, TY + 6, 0], fov: 58, shadow: 60, xray: true });
    sh(L(9), L(10), { cam: [-50, -2, 46], cam2: [-46, -6, 44], look: [-82, -14, 6], fov: 58, shadow: 40, xray: true });
    sh(L(10), L(11), { cam: [178, LY + 6, 34], cam2: [184, LY + 6, 33], look: [120, LY + 3, 0], look2: [150, LY + 3, 0], fov: 58, shadow: 40 });
    sh(L(11), L(12), { cam: [242, LY + 7, -30], cam2: [244, LY + 7, -32], look: [258, LY + 1, -18], fov: 56, shadow: 30 });
    const cF = [276, LY + 1.8, -52], aF = inView(cF, [240, LY + 3, 0], 5, LY, 0);
    sh(L(12), D + 1, { cam: cF, cam2: [277, LY + 2, -53], look: [240, LY + 3, 0], fov: 60, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sea', 0, 'A SEA IN BETWEEN', 'p'], ['trains', 1, 'TUNNEL: TRAINS ONLY', 'p'], ['carries', 2, 'A TRAIN THAT CARRIES CARS', 'n'], ['floors', 3, 'TWO FLOORS PER WAGON', 'n'], ['ramp', 4, 'DRIVE UP THE RAMP', 'n'],
    ['fire', 5, 'FIRE DOORS BETWEEN WAGONS', 'ok'], ['Drivers', 6, 'DRIVERS STAY WITH THEIR CARS', 'n'], ['locomotive', 7, 'A LOCOMOTIVE AT EACH END', 'n'], ['fifty', 8, '50 KM UNDER THE SEABED', 'n'], ['fans', 9, 'FANS MOVE FRESH AIR', 'ok'],
    ['thirty-five', 10, '35 MINUTES LATER', 'ok'], ['drive', 11, 'DRIVE OFF AND GO', 'ok'], ['Shuttle', 12, 'LE SHUTTLE', 'ok']],
  pins: [],
}, AS);
