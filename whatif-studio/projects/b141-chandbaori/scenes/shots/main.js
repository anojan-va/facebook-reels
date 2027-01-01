// Stepwell (1 unit = 1 m). Square pit centred at origin: 13 terraces from ground (y=0, half-width 17.5) to the floor (y=-30, half-width 3.5) on sides -z, +x, -x.
// The +z side (z >= ZP) is a straight palace facade. Steps are one InstancedMesh (zigzag V flights on every terrace face). Engine ground is dropped; own desert ground with a square hole.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['sandstone_blocks_08', 'dry_ground_01', 'clay_plaster', 'mud_cracked_dry_03', 'stone_tiles_02'], mod: ['shrub_03', 'boulder_01'] });
const NL = 13, H0 = 17.5, HB = 3.5, DEP = 30, ZP = 10;
const hK = k => H0 - k * (H0 - HB) / NL, yK = k => -k * DEP / NL;
const levelAt = y => Math.min(NL - 1, Math.max(0, Math.floor(-y / (DEP / NL))));

reel({
  env: { hdri: 'goegap', sunI: 3.4, envI: 1.0, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'dry_ground_01', rep: 20, radius: 310, tint: '#b89a70' },
  build(W) {
    if (W.ground) W.ground.position.y = -60;
    const r = rngf(141), sand = W.pbr('sandstone_blocks_08', { rep: 2, tint: '#d8b890' }), gnd = flat(W.pbr('dry_ground_01', { rep: 30, tint: '#c8a878' })), earth = W.pbr('mud_cracked_dry_03', { rep: 3, tint: '#a88a68' });
    // desert ground with a hole x in [-H0,H0], z in [-H0, 40]
    [[-(H0 + 310) / 2 - 0, 0, 310 - H0, 620], [(H0 + 310) / 2, 0, 310 - H0, 620]].forEach(([x, , w, d]) => W.add(W.box(w, 2, d, gnd, x, -1, 0, 1)));
    W.add(W.box(2 * H0, 2, 310 - H0, gnd, 0, -1, -(H0 + 310) / 2, 1)); W.add(W.box(2 * H0, 2, 270, gnd, 0, -1, 40 + 135, 1));
    // terraces (side boxes), visible from line 6
    W.terr = []; for (let k = 0; k < NL; k++) { const a = hK(k + 1), b = hK(k), top = yK(k), hgt = top + DEP + 1, yc = top - hgt / 2, w = b - a;
      const m1 = W.box(2 * b, hgt, w, sand, 0, yc, -(a + b) / 2, 0.3), m2 = W.box(w, hgt, b + ZP, sand, (a + b) / 2, yc, (ZP - b) / 2, 0.3), m3 = W.box(w, hgt, b + ZP, sand, -(a + b) / 2, yc, (ZP - b) / 2, 0.3);
      [m1, m2, m3].forEach(m => { m.receiveShadow = m.castShadow = true; W.add(m); }); W.terr.push({ k, ms: [m1, m2, m3] }); }
    W.floor = W.add(W.box(2 * HB, 1, HB + ZP, W.pbr('stone_tiles_02', { rep: 2, tint: '#c8b090' }), 0, -DEP - 0.5, (ZP - HB) / 2, 0.05));
    // raw dug pit (lines 2-5): plain walls + descending floor
    W.raw = [W.box(2 * H0, DEP + 2, 2, earth, 0, -DEP / 2, -H0 - 1, 0.3), W.box(2, DEP + 2, H0 + 40, earth, H0 + 1, -DEP / 2, (40 - H0) / 2, 0.3), W.box(2, DEP + 2, H0 + 40, earth, -H0 - 1, -DEP / 2, (40 - H0) / 2, 0.3), W.box(2 * H0, DEP + 2, 2, earth, 0, -DEP / 2, ZP + 1, 0.3)].map(m => W.add(m));
    W.digFloor = W.add(W.box(2 * H0, 1, H0 + ZP, earth, 0, -0.5, (ZP - H0) / 2, 0.2)); W.cap = W.add(W.box(2 * H0, 2, H0 + 40, gnd, 0, -1, (40 - H0) / 2, 1));
    W.dust = W.smoke(0, -2, 0, 10, 20, 0xc8a878, 31); W.add(W.dust);
    // steps (instanced)
    const S = []; const addFlight = (side, hF, yb, u0, dir) => { for (let i = 0; i < 8; i++) S.push({ side, hF, yb, u: u0 + dir * i * 0.3, i, k: levelAt(yb + 0.1) }); };
    for (let k = 0; k < NL; k++) { const hF = hK(k + 1), yb = yK(k + 1); for (const side of ['-z', '+x', '-x']) { const lo = side === '-z' ? -hF : -hF, hi = side === '-z' ? hF : ZP, L = hi - lo, n = Math.max(1, Math.floor((L - 0.6) / 5.2)), pad = (L - n * 5.2) / 2;
      for (let v = 0; v < n; v++) { const c = lo + pad + v * 5.2 + 2.6; addFlight(side, hF, yb, c - 2.5, 1); addFlight(side, hF, yb, c + 2.5, -1); } } }
    W.steps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), W.pbr('sandstone_blocks_08', { rep: 0.3, tint: '#e8c8a0' }), S.length); W.steps.castShadow = W.steps.receiveShadow = true; W.add(W.steps);
    S.sort((a, b) => a.k - b.k); const dm = new THREE.Object3D(); S.forEach((s, j) => { const hh = (s.i + 1) * 0.29, y = s.yb + hh / 2; dm.scale.set(0.3, hh, 0.55); dm.rotation.set(0, 0, 0);
      if (s.side === '-z') { dm.position.set(s.u, y, -s.hF + 0.27); } else { dm.scale.set(0.55, hh, 0.3); dm.position.set(s.side === '+x' ? s.hF - 0.27 : -s.hF + 0.27, y, s.u); } dm.updateMatrix(); W.steps.setMatrixAt(j, dm.matrix); });
    W.stepLv = S.map(s => s.k); W.steps.count = 0;
    // palace on +z side
    W.palace = new THREE.Group(); W.add(W.palace); W.palace.add(W.box(2 * H0 + 6, DEP + 14, 14, W.pbr('sandstone_blocks_08', { rep: 3, tint: '#d8b088' }), 0, (-DEP + 14) / 2 - 0.0, ZP + 7, 0.2));
    for (let fl = 0; fl < 6; fl++) { const y = -DEP + 3 + fl * 6.5; for (let k = -4; k <= 4; k++) { W.palace.add(W.box(1.8, 3.2, 0.3, M(0x1a120a, 0.9), k * 3.6, y, ZP - 0.05, 0.02)); } const bal = W.box(2 * H0 - 4, 0.4, 1.6, sand, 0, y - 1.9, ZP - 0.8, 0.02); W.palace.add(bal); for (let k = -4; k <= 4; k++) W.palace.add(W.cyl(0.18, 0.18, 3.2, sand, k * 3.6 + 1.8, y - 0.1, ZP - 1.4, 8)); }
    [-1, 1].forEach(s => { const p = new THREE.Group(); p.position.set(s * 12, 14, ZP + 4); W.palace.add(p); p.add(W.box(6, 4, 6, sand, 0, 0, 0, 0.1)); const d = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 10, 0, 6.28, 0, Math.PI / 2), W.pbr('clay_plaster', { rep: 1, tint: '#f0e0c8' })); d.position.y = 2; p.add(d); });
    // water
    W.water = W.add(W.pool(1, 1, '#2a6a6a', 0.92, 2)); W.water.userData.flowDir = [0.01, 0.01];
    W.ring = W.add(new THREE.Mesh(new THREE.RingGeometry(0.98, 1.0, 4, 1), glow(0x5aff9a, 1.6))); W.ring.rotation.x = -Math.PI / 2;
    // rain, seep, cool/hot air, depth ghost
    W.seep = [...Array(8)].map((_, k) => W.add(W.flow([[(k - 3.5) * 2, -DEP - 4, -2], [(k - 3.5) * 1.5, -DEP + 0.3, 0]], '#4ab8ff', 0.2, 2)));
    W.cool = [...Array(6)].map((_, k) => W.add(W.flow([[-3 + k * 1.2, -23.3, -3], [-4 + k * 1.6, -22, 2], [-3 + k * 1.2, -23, 7]], '#8ad8ff', 0.12, 0.5)));
    W.hot = [...Array(6)].map((_, k) => W.add(W.flow([[-20 + k * 8, 3, -40], [-20 + k * 8, 5, 0], [-20 + k * 8, 3, 40]], '#ffa04a', 0.25, 1)));
    W.ghostB = W.add(W.box(8, DEP, 8, seeThrough(0x9ad8ff, 0.25), 0, -DEP / 2, 0, 0.01)); W.ghostFl = [...Array(10)].map((_, k) => W.add(W.box(8.1, 0.12, 8.1, glow(0x9ad8ff, 1.2), 0, -DEP + (k + 1) * 3, 0, 0.01)));
    W.shadeF = W.add(W.box(2 * H0 - 4, 0.02, 6, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.0 }), 0, -DEP + 0.1, ZP - 3, 0.01));
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = 40 + r() * 120; W.place(i % 3 ? 'shrub_03' : 'boulder_01', Math.cos(a) * d, Math.sin(a) * d - (Math.sin(a) > 0 ? -30 : 0), 1 + r() * 1.5, r() * 6, 0); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    // digging
    const dug = t > LS[2]; W.cap.visible = !dug; const dk = t > LS[2] ? sm(pr(t, LS[2] + 0.3, LS[4] - 0.5)) : 0, depth = DEP * dk;
    const built = t > LS[6]; W.raw.forEach((m, i) => m.visible = dug && (!built || i === 3)); W.digFloor.visible = dug && !built && dk < 0.999; W.digFloor.position.y = -depth - 0.5;
    W.dust.position.y = -depth + 1; W.dust.userData.update(t, t > LS[2] && t < LS[4] ? 1 : 0, 2);
    W.seep.forEach(f => fl(f, t > LS[3] + 2 && t < LS[5], 2));
    // terraces + steps
    const tk = t > LS[6] ? pr(t, LS[6], LS[7]) : 0; W.terr.forEach(({ k, ms }) => ms.forEach(m => m.visible = built && (tk > k / NL || t > LS[7]))); W.floor.visible = built || dk > 0.99;
    const sk = t > LS[7] ? pr(t, LS[7], LS[8] - 0.5) : 0; let n = 0; if (t > LS[8]) n = W.stepLv.length; else { const lv = sk * NL; while (n < W.stepLv.length && W.stepLv[n] < lv) n++; } W.steps.count = n;
    // water level
    let wl = -DEP + 0.3; if (t > LS[3] + 2) wl = lerp(-DEP + 0.3, -DEP + 3, sm(pr(t, LS[3] + 2, LS[4]))); if (t > LS[5]) wl = lerp(-DEP + 3, -DEP + 1, sm(pr(t, LS[5], LS[5] + 2)));
    if (t > LS[7]) wl = lerp(-DEP + 1, -6, sm(pr(t, LS[7], LS[8]))); if (t > LS[8]) wl = lerp(-6, -24, 0.5 - 0.5 * Math.cos((t - LS[8]) * 0.75)); if (t > LS[9]) wl = -24; if (t > LS[11]) wl = -14;
    const hw = built ? hK(levelAt(wl) + 1) : H0, zmax = ZP; W.water.visible = t > LS[3] + 2; W.water.scale.set(2 * hw, hw + zmax, 1); W.water.position.set(0, wl, (zmax - hw) / 2);
    W.ring.visible = false; W.ring.scale.set(hw - 0.1, (hw + zmax) / 2, 1); W.ring.position.set(0, wl + 0.05, (zmax - hw) / 2); W.ring.rotation.z = Math.PI / 4; W.ring.scale.set(hw * 1.414, (hw + zmax) / 2 * 1.414, 1);
    W.cool.forEach(f => fl(f, t > LS[9] && t < LS[10], 0.5)); W.hot.forEach(f => fl(f, t > LS[9] && t < LS[10], 1));
    const gk = t > LS[4] ? sm(pr(t, LS[4], LS[4] + 1.5)) : 0; const gOn = t > LS[4] && t < LS[5]; W.ghostB.visible = gOn; W.ghostFl.forEach((m, k) => m.visible = gOn && gk > k / 10);
    const pk = t > LS[10] ? sm(pr(t, LS[10], LS[11] - 0.5)) : 0; W.palace.visible = pk > 0.01; W.palace.position.y = -(1 - pk) * (DEP + 16);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [5, 2.5, -30], cam2: [4, 2.6, -28], look: [0, 1.5, -10], fov: 58, shadow: 40, wx: 'drizzle' });
    const c1 = [6, 1.8, -34], l1 = [0, 1, 0], a1 = inView(c1, l1, 4, 0, 0.4);
    sh(L(1), L(2), { cam: c1, cam2: [6.2, 1.9, -34.5], look: l1, fov: 58, shadow: 20, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[0.4, 'Yes']] } });
    sh(L(2), L(3), { cam: [28, 24, -40], cam2: [26, 26, -38], look: [0, -6, 0], fov: 58, shadow: 80 });
    sh(L(3), L(4), { cam: [14, 10, -22], cam2: [12, 8, -20], look: [0, -22, 0], fov: 60, shadow: 60 });
    sh(L(4), L(5), { cam: [30, 16, -32], cam2: [32, 18, -34], look: [0, -14, 0], fov: 60, shadow: 80 });
    sh(L(5), L(6), { cam: [10, 2, -16], cam2: [9, 1, -15], look: [0, -26, 2], fov: 60, shadow: 60 });
    sh(L(6), L(7), { cam: [34, 22, -38], cam2: [30, 24, -36], look: [0, -12, 2], fov: 58, shadow: 80 });
    sh(L(7), L(8), { cam: [12, -8, -12], cam2: [10, -10, -11], look: [-6, -16, -6], look2: [-8, -20, -6], fov: 60, shadow: 40 });
    sh(L(8), L(9), { cam: [24, 10, -26], cam2: [22, 8, -24], look: [0, -16, 0], fov: 60, shadow: 60 });
    sh(L(9), L(10), { cam: [0, -20.5, 6], cam2: [0, -20.8, 5], look: [0, -21, -8], fov: 62, shadow: 30 });
    sh(L(10), L(11), { cam: [0, 22, -42], cam2: [0, 20, -38], look: [0, -10, 8], fov: 58, shadow: 80 });
    sh(L(11), L(12), { cam: [46, 30, -50], cam2: [40, 28, -46], look: [0, -10, 0], fov: 56, shadow: 100 });
    const cF = [0, 7, -31], lF = [0, -14, 8], aF = inView(cF, lF, 5.5, 0, 0.4);
    sh(L(12), D + 1, { cam: cF, cam2: [0.2, 7.2, -31.6], look: lF, fov: 62, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['weeks', 0, 'RAIN: A FEW WEEKS A YEAR', 'p'], ['store', 1, 'STORE IT ALL YEAR', 'n'], ['pit', 2, 'A HUGE SQUARE PIT', 'n'], ['underground', 3, 'DOWN TO THE WATER TABLE', 'n'], ['thirty', 4, '30 M = 10 STOREYS', 'n'],
    ['drops', 5, 'WHEN THE WATER DROPS?', 'p'], ['steps', 6, 'STEPS ON THREE SIDES', 'n'], ['Thousands', 7, '13 FLOORS OF ZIGZAG STEPS', 'ok'], ['always', 8, 'ALWAYS A STEP AT THE WATER', 'ok'], ['cooler', 9, 'SEVERAL DEGREES COOLER', 'ok'],
    ['palace', 10, 'A PALACE IN THE SHADE', 'n'], ['thousand', 11, '1,000+ YEARS OF WATER', 'ok'], ['Chand', 12, 'CHAND BAORI', 'ok']],
  pins: [],
}, AS);
