// Ancient lighthouse (1 unit = 2 m). Island radius IR at y Y0, causeway along +z to the mainland city (z>CZ). Sea toward -z.
// Stone base, tier 1 square (y B1..T1), tier 2 octagon (T1..T2), tier 3 round (T2..T3), lantern with fire + bronze mirror facing -z. x-ray shows the inner square spiral ramp with donkeys.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough, ship } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['marble_01', 'sandstone_blocks_08', 'rocky_terrain_02', 'coast_sand_01', 'white_plaster_02', 'clay_plaster'], mod: ['boulder_01', 'shrub_03'] });
const Y0 = 2, IR = 45, CZ = 140, B1 = 5, T1 = 35, T2 = 50, T3 = 56, HW = 7.5;
const rampAt = u => { u = Math.max(0, Math.min(0.9999, u)); const turns = 5, s = (u * turns * 4) % 4, side = Math.floor(s), f = s - side, a = 5.2; const P = [[-a, -a], [a, -a], [a, a], [-a, a]], p0 = P[side], p1 = P[(side + 1) % 4]; return [lerp(p0[0], p1[0], f), B1 + 0.4 + u * (T1 - B1 - 1.2), lerp(p0[1], p1[1], f), side]; };

reel({
  env: { hdri: 'goegap', sunI: 3.2, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 20, radius: 330, tint: '#8a7a60' },
  build(W) {
    if (W.ground) W.ground.position.y = -6;
    const r = rngf(140), stone = W.pbr('marble_01', { rep: 3, tint: '#ece4d4' }), block = W.pbr('sandstone_blocks_08', { rep: 4, tint: '#e8dcc4' }), rockT = W.pbr('rocky_terrain_02', { rep: 8, tint: '#9a9080' }), bronze = M(0xd8a84a, 0.15, 1.0);
    W.sea = W.add(W.pool(660, 660, '#2a6a8a', 0.9, 60)); W.sea.userData.flowDir = [0.01, 0.03];
    W.island = W.add(W.cyl(IR, IR + 6, Y0 + 6, rockT, 0, (Y0 - 6) / 2, 0, 48));
    W.add(W.box(8, Y0 + 6, CZ - IR + 4, block, 0, (Y0 - 6) / 2, (IR + CZ) / 2, 0.3));
    W.add(W.box(660, Y0 + 6, 200, W.pbr('coast_sand_01', { rep: 30, tint: '#d8c8a0' }), 0, (Y0 - 6) / 2, CZ + 100, 1));
    for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 240, z = CZ + 10 + r() * 90; if (Math.abs(x) < 8) continue; const h = 2 + r() * 5; W.add(W.box(4 + r() * 6, h, 4 + r() * 6, W.pbr('white_plaster_02', { rep: 1, tint: '#f0e8d8' }), x, Y0 + h / 2, z, 0.1)); }
    for (let i = 0; i < 26; i++) { const a = r() * 6.28; if (Math.sin(a) > 0.7 && Math.abs(Math.cos(a)) < 0.2) continue; W.place('boulder_01', Math.cos(a) * (IR + 3 + r() * 4), Math.sin(a) * (IR + 3 + r() * 4), 3 + r() * 3, r() * 6, -0.5); }
    W.reef = [...Array(6)].map((_, k) => W.place('boulder_01', -30 + k * 4, -IR - 16 - (k % 2) * 3, 4, k, -0.8));
    // base + tiers
    W.base = W.add(W.box(40, B1 - Y0, 40, block, 0, (B1 + Y0) / 2, 0, 0.2)); W.parapet = [[0, 20], [0, -20], [20, 0], [-20, 0]].map(([x, z]) => W.add(W.box(z ? 40 : 1, 1.4, z ? 1 : 40, block, x, B1 + 0.7, z, 0.05)));
    const sq = new THREE.CylinderGeometry(HW * 1.414 * 0.9, HW * 1.414, T1 - B1, 4, 1); sq.rotateY(Math.PI / 4); W.t1 = new THREE.Mesh(sq, stone); W.t1.position.y = (T1 + B1) / 2; W.t1.castShadow = W.t1.receiveShadow = true; W.add(W.t1);
    W.t1cap = W.add(W.box(HW * 2 * 0.95, 1, HW * 2 * 0.95, block, 0, T1 + 0.5, 0, 0.05));
    W.t2 = W.add(W.cyl(5.6, 6.5, T2 - T1, stone, 0, (T2 + T1) / 2, 0, 8)); W.t2.rotation.y = Math.PI / 8; W.t2cap = W.add(W.cyl(6.6, 6.6, 0.8, block, 0, T2 + 0.4, 0, 8));
    W.t3 = W.add(W.cyl(3.4, 3.8, T3 - T2, stone, 0, (T3 + T2) / 2, 0, 28));
    W.lantern = new THREE.Group(); W.lantern.position.y = T3; W.add(W.lantern); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; W.lantern.add(W.cyl(0.22, 0.22, 3.4, stone, Math.cos(a) * 3, 1.7, Math.sin(a) * 3, 8)); }
    W.lantern.add(W.cyl(3.6, 3.6, 0.5, block, 0, 3.6, 0, 28)); const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 12, 0, 6.28, 0, Math.PI / 2), stone); dome.position.y = 3.8; W.lantern.add(dome); W.lantern.add(W.cyl(0.3, 0.5, 2.5, bronze, 0, 6.4, 0, 10));
    W.windows = []; for (let y = B1 + 4; y < T1 - 2; y += 5) for (const s of [-1, 1]) { const w = W.box(0.8, 1.6, 0.2, M(0x1a1510, 0.9), s * 2, y, -HW * (1 - (y - B1) / (T1 - B1) * 0.1) - 0.05, 0.02); W.add(w); W.windows.push(w); }
    // fire + mirror + beam
    W.fire = W.add(W.sph(0.9, glow(0xffa030, 2.2), 0, T3 + 1.2, 0, 12)); W.flames = W.smoke(0, T3 + 1.5, 0, 0.8, 18, 0xff8a2a, 41); W.add(W.flames);
    W.fireL = new THREE.PointLight(0xffa04a, 0, 80, 1.4); W.fireL.position.set(0, T3 + 1.5, 0); W.add(W.fireL);
    W.mirror = new THREE.Mesh(new THREE.SphereGeometry(3.6, 32, 16, 0, Math.PI * 2, 0, 0.55), bronze); W.mirror.rotation.x = -Math.PI / 2; W.mirror.position.set(0, T3 + 1.5, 2.1 + 3.6); W.mirror.material.side = THREE.DoubleSide; W.add(W.mirror);
    const bg = new THREE.CylinderGeometry(1.2, 14, 180, 24, 1, true); bg.translate(0, -90, 0); bg.rotateX(-Math.PI / 2); bg.rotateX(Math.PI); W.beam = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    W.beam.position.set(0, T3 + 1.5, 0); W.add(W.beam);
    W.sunRay = W.add(W.flow([[60, 120, 80], [0, T3 + 1.5, 2.5]], '#fff0b0', 0.35, 1));
    // x-ray ramp
    W.xray = []; const gh = new THREE.Mesh(sq, seeThrough(0xece4d4, 0.14)); gh.position.copy(W.t1.position); W.add(gh); W.xray.push(gh);
    W.core = W.add(W.box(6, T1 - B1, 6, block, 0, (T1 + B1) / 2, 0, 0.1)); W.xray.push(W.core);
    W.ramp = []; for (let i = 0; i < 20; i++) { const a = rampAt(i / 20), b = rampAt((i + 1) / 20 - 0.0001); const A = new THREE.Vector3(a[0], a[1], a[2]), Bv = new THREE.Vector3(b[0], b[1], b[2]); const m = W.box(1.8, 0.25, A.distanceTo(Bv) + 1.6, block, 0, 0, 0, 0.02); m.position.copy(A).lerp(Bv, 0.5); m.lookAt(Bv); W.add(m); W.xray.push(m); W.ramp.push(m); }
    W.donkeys = [...Array(6)].map(() => { const g = new THREE.Group(); W.add(g); g.add(W.box(0.45, 0.5, 1.1, M(0x7a6a5a, 0.8), 0, 0.7, 0, 0.08)); g.add(W.box(0.25, 0.45, 0.35, M(0x7a6a5a, 0.8), 0, 1.05, 0.6, 0.05)); g.add(W.box(0.9, 0.35, 0.5, M(0x6a4a2a, 0.9), 0, 1.1, -0.05, 0.03)); [[-0.15, -0.4], [0.15, -0.4], [-0.15, 0.4], [0.15, 0.4]].forEach(([x, z]) => g.add(W.box(0.09, 0.5, 0.09, M(0x5a4a3a, 0.8), x, 0.25, z, 0.02))); return g; });
    // height marker
    W.hbar = W.add(W.box(0.35, T3 + 6 - Y0, 0.35, glow(0xffd24a, 1.6), HW + 8, (T3 + 6 + Y0) / 2, -8, 0.02)); W.hticks = [Y0, T3 + 6].map(y => W.add(W.box(3, 0.3, 0.3, glow(0xffd24a, 1.6), HW + 8, y, -8, 0.02)));
    // ships
    W.wreck = ship(W, { len: 9, hull: 0x6a4a2a, boxes: false, seed: 4 }); W.add(W.wreck); W.splash = W.smoke(-26, 1, -IR - 14, 4, 16, 0xffffff, 43); W.add(W.splash);
    W.fleet = [0, 1, 2].map(k => { const s = ship(W, { len: 8 + k, hull: [0x6a4a2a, 0x7a5a3a, 0x5a3a2a][k], boxes: false, seed: 6 + k }); s.rotation.y = -Math.PI / 2; W.add(s); return s; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray, night = !!W.shot?.night;
    const bk = t > LS[2] ? sm(pr(t, LS[2] + 0.5, LS[3] - 0.3)) : 0; W.base.visible = bk > 0.01; W.base.scale.y = Math.max(0.02, bk); W.base.position.y = Y0 + (B1 - Y0) * bk / 2; W.parapet.forEach(p => p.visible = bk > 0.95);
    const k1 = t > LS[3] ? sm(pr(t, LS[3], LS[4] - 0.2)) : 0, k2 = t > LS[4] ? sm(pr(t, LS[4], LS[5] - 0.2)) : 0, k3 = t > LS[5] ? sm(pr(t, LS[5], LS[6] - 0.3)) : 0;
    const tier = (m, k, y0, h) => { m.visible = k > 0.01; m.scale.y = Math.max(0.02, k); m.position.y = y0 + h * k / 2; };
    tier(W.t1, k1, B1, T1 - B1); if (xr) W.t1.visible = false; W.t1cap.visible = k1 > 0.98; W.windows.forEach(w => w.visible = !xr && k1 > (w.position.y - B1) / (T1 - B1));
    tier(W.t2, k2, T1, T2 - T1); W.t2cap.visible = k2 > 0.98; tier(W.t3, k3, T2, T3 - T2); W.lantern.visible = k3 > 0.98;
    W.ramp.forEach((m, i) => m.visible = xr && t > LS[6] + i * 0.08);
    W.donkeys.forEach((g, k) => { g.visible = xr && t > LS[6] + 1.6; const u = ((t - LS[6]) * 0.035 + k / 6) % 1; const p = rampAt(u), q = rampAt(Math.min(0.9999, u + 0.004)); g.position.set(p[0], p[1], p[2]); g.lookAt(q[0], p[1], q[2]); });
    // fire / mirror / beam
    const fireOn = t > LS[7] + 0.4; W.fire.visible = fireOn; W.flames.userData.update(t, fireOn ? 1 : 0, 2); W.fireL.intensity = fireOn ? (night ? 400 : 60) * (0.9 + 0.1 * Math.sin(t * 17)) : 0;
    W.mirror.visible = t > LS[8]; const mk = t > LS[8] + 0.8 ? sm(pr(t, LS[8] + 0.8, LS[8] + 2)) : 0; const dayBeam = t > LS[9] + 0.6 && t < LS[10];
    W.beam.visible = mk > 0 && (night || dayBeam); W.beam.material.opacity = (night ? 0.28 : 0.2) * mk; W.beam.rotation.y = t > LS[11] ? Math.sin((t - LS[11]) * 0.6) * 0.5 : 0;
    fl(W.sunRay, t > LS[9] && t < LS[10], 1);
    W.hbar.visible = t > LS[10] + 0.3 && t < LS[11]; W.hbar.scale.y = Math.max(0.02, sm(pr(t, LS[10] + 0.3, LS[10] + 1.8))); W.hbar.position.y = Y0 + (T3 + 6 - Y0) * W.hbar.scale.y / 2; W.hticks.forEach(m => m.visible = W.hbar.visible);
    // wreck: drifts into the reef and heels over
    const wk = pr(t, 0, LS[1]); W.wreck.visible = t < LS[1]; W.wreck.position.set(-26, -0.4 * sm(pr(t, 2.6, 4)), lerp(-IR - 60, -IR - 18, Math.min(1, wk * 1.35))); W.wreck.rotation.set(0, 0.2, 0.5 * sm(pr(t, 2.6, 4)));
    W.splash.userData.update(t, t > 2.8 && t < LS[1] ? 1 : 0, 2);
    W.fleet.forEach((s, k) => { s.visible = t > LS[11] - 0.2 && t < LS[12]; s.position.set([-30, 34, -60][k], 0, lerp(-170 - k * 25, -60 - k * 25, pr(t, LS[11] - 0.2, LS[12]))); s.rotation.y = Math.PI; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [10, 9, -118], cam2: [4, 8, -112], look: [-26, 1, -IR - 18], fov: 56, shadow: 60, night: true });
    const c1 = [4, Y0 + 1.6, -36], l1 = [0, 4, -140], a1 = inView(c1, l1, 3.8, Y0, 0.35);
    sh(L(1), L(2), { cam: c1, cam2: [4.3, Y0 + 1.7, -36.4], look: l1, fov: 58, shadow: 20, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[0.5, 'Yes']] } });
    sh(L(2), L(3), { cam: [52, 26, 64], cam2: [46, 24, 58], look: [0, 4, 0], fov: 58, shadow: 80 });
    sh(L(3), L(4), { cam: [48, 14, 58], cam2: [46, 18, 55], look: [0, 18, 0], fov: 58, shadow: 80 });
    sh(L(4), L(5), { cam: [40, 30, 50], cam2: [38, 34, 47], look: [0, 38, 0], fov: 58, shadow: 80 });
    sh(L(5), L(6), { cam: [28, 46, 34], cam2: [26, 48, 31], look: [0, 50, 0], fov: 58, shadow: 60 });
    sh(L(6), L(7), { cam: [26, 24, 30], cam2: [24, 20, 28], look: [0, 18, 0], look2: [0, 14, 0], fov: 58, shadow: 60, xray: true });
    sh(L(7), L(8), { cam: [12, T3 + 4, -14], cam2: [10, T3 + 4.5, -12], look: [0, T3 + 1.5, 0], fov: 58, shadow: 30, night: true });
    sh(L(8), L(9), { cam: [-16, T3 + 6, -12], cam2: [-18, T3 + 6, -9], look: [0, T3 + 1.5, -6], fov: 60, shadow: 30, night: true });
    sh(L(9), L(10), { cam: [-14, T3 + 5, -16], cam2: [-16, T3 + 5.5, -14], look: [0, T3 + 1.5, -4], fov: 60, shadow: 30 });
    sh(L(10), L(11), { cam: [62, 8, -58], cam2: [66, 10, -62], look: [0, 28, 0], fov: 58, shadow: 100 });
    sh(L(11), L(12), { cam: [70, 30, -150], cam2: [62, 28, -140], look: [0, 20, -40], fov: 58, shadow: 120, night: true });
    const cF = [1.5, Y0 + 1.3, 75], lF = [0, 16, 0], aF = inView(cF, lF, 3.6, Y0, 0.35);
    sh(L(12), D + 1, { cam: cF, cam2: [1.6, Y0 + 1.4, 76], look: lF, fov: 68, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['rocks', 0, 'SHIPS CRASH AT NIGHT', 'p'], ['light', 1, 'A LIGHT SEEN FAR OUT AT SEA', 'n'], ['base', 2, 'A HUGE STONE BASE', 'n'], ['square', 3, 'LEVEL 1: SQUARE', 'n'], ['eight', 4, 'LEVEL 2: EIGHT SIDES', 'n'],
    ['round', 5, 'LEVEL 3: ROUND', 'n'], ['ramp', 6, 'A SPIRAL RAMP FOR ANIMALS', 'n'], ['fire', 7, 'A FIRE ALL NIGHT', 'n'], ['mirror', 8, 'A POLISHED METAL MIRROR', 'ok'], ['sun', 9, 'IT SHINES BY DAY TOO', 'ok'],
    ['hundred', 10, 'OVER 100 M TALL', 'ok'], ['thousand', 11, '1,000+ YEARS GUIDING SHIPS', 'ok'], ['Lighthouse', 12, 'LIGHTHOUSE OF ALEXANDRIA', 'ok']],
  pins: [],
}, AS);
