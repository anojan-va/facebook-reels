// Stepwell (Chand Baori style) — photoreal Three.js build reel. Desert plain, square pit centred at origin: top half-width 17, depth 20, bottom half-width 3.
// Each side is a stack of terraces; on each terrace a criss-cross pair of small stair flights (V shapes). Water level WL animates.
// Gallery building on the north side (z<-17). Water table shown as a dark band.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['sandstone_blocks_08', 'dry_ground_rocks', 'mud_cracked_dry_03', 'castle_wall_slates'], mod: ['shrub_04', 'rock_07', 'boulder_01', 'ceramic_pot', 'dead_tree_trunk_02'] });
const HT = 17, DEP = 20, HB = 3, NT = 10, cl = x => Math.max(0, Math.min(1, x));
const hw = k => lerp(HT, HB, k / NT), ty = k => -DEP * k / NT; // terrace k: half-width and height
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

reel({
  env: { hdri: 'goegap', sunI: 4.4, envI: 1.0 }, ground: { tex: 'mud_cracked_dry_03', rep: 4, radius: 300, holes: [[0, 0, 24.5]] },
  build(W) {
    const r = rngf(84);
    const ss = W.pbr('sandstone_blocks_08', { rep: 0.8, tint: '#cdb594' }), dirt = W.pbr('dry_ground_rocks', { rep: 2, tint: '#a08060' });
    // hole in the ground: cover the plain around the pit with a raised plinth ring, and fill the pit volume with the terraces
    W.plinth = new THREE.Group(); W.add(W.plinth);
    [[0, -(HT + 10) / 2 - HT / 2, 2 * HT + 20, 10], [0, (HT + 10) / 2 + HT / 2, 2 * HT + 20, 10], [-(HT + 5), 0, 10, 2 * HT], [HT + 5, 0, 10, 2 * HT]].forEach(([x, z, w, d]) => W.plinth.add(W.box(w, 0.6, d, ss, x, 0.3, z, 0.02)));
    // dirt pit (stage 1: rough hole) — a dark inverted pyramid
    const pitG = new THREE.CylinderGeometry(HT * Math.SQRT2, HB * Math.SQRT2, DEP, 4, 1, true); pitG.rotateY(Math.PI / 4);
    W.pit = new THREE.Mesh(pitG, new THREE.MeshStandardMaterial({ map: dirt.map, normalMap: dirt.normalMap, roughness: 1, side: THREE.BackSide, color: 0xb09070 })); W.pit.position.y = -DEP / 2 + 0.05; W.add(W.pit);
    W.ground && (W.groundHole = true);
    // cover disc with a square hole: four ground slabs so the pit opening shows
    const gm = W.pbr('mud_cracked_dry_03', { rep: 4 }); W.slabs = [[0, -150 - HT, 400, 300], [0, 150 + HT, 400, 300], [-150 - HT, 0, 300, 2 * HT], [150 + HT, 0, 300, 2 * HT]].map(([x, z, w, d]) => { const m = W.box(w, 0.2, d, gm, x, 0.02, z, 0.01); W.add(m); return m; });
    // stone lining walls (stage 2)
    W.lining = new THREE.Mesh(pitG.clone(), new THREE.MeshStandardMaterial({ map: ss.map, normalMap: ss.normalMap, roughness: 0.9, side: THREE.BackSide, color: 0xd8c4a4 })); W.lining.position.y = -DEP / 2 + 0.02; W.lining.scale.set(0.995, 1, 0.995); W.add(W.lining);
    // terraces + criss-cross stairs (stage 3)
    W.ters = []; for (let k = 0; k < NT; k++) { const g = new THREE.Group(); const a = hw(k), b = hw(k + 1), y = ty(k + 1);
      [0, 1, 2, 3].forEach(sd => { const s = new THREE.Group(); s.rotation.y = sd * Math.PI / 2; g.add(s);
        s.add(W.box(2 * a, 0.35, a - b, ss, 0, y + 0.18, (a + b) / 2, 0.02));
        s.add(W.box(2 * a, -y - (k ? -ty(k) : 0) + 0.01 > 0 ? DEP / NT : DEP / NT, 0.3, ss, 0, y + DEP / NT / 2, a - 0.15, 0.01));
        // two diagonal flights making a V, plus little step blocks
        [-1, 1].forEach(sg => { const L = Math.max(1, a * 0.55); const fl = new THREE.Group(); fl.position.set(sg * a * 0.42, y + DEP / NT / 2, (a + b) / 2 + (a - b) * 0.2); fl.rotation.y = 0; s.add(fl);
          for (let i = 0; i < 7; i++) { const st = W.box(L / 7 + 0.05, (i + 1) * DEP / NT / 7, (a - b) * 0.55, ss, sg * (-L / 2 + (i + 0.5) * L / 7) * -1, -DEP / NT / 2 + (i + 1) * DEP / NT / 14, 0, 0.01); fl.add(st); } }); });
      g.userData.k = k; W.add(g); W.ters.push(g); }
    // water
    W.water = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), W.waterM('#3a6a62', 0.93, 3)); W.water.rotation.x = -Math.PI / 2; W.add(W.water);
    W.table = W.box(2 * HT + 40, 1.2, 2 * HT + 40, new THREE.MeshBasicMaterial({ color: 0x3a7ac0, transparent: true, opacity: 0.0, depthWrite: false }), 0, -DEP + 1, 0, 0.01); W.add(W.table);
    // gallery building on the north side
    W.gal = new THREE.Group(); W.add(W.gal); const gz = -HT - 4;
    W.gal.add(W.box(2 * HT, 9, 7, ss, 0, 4.5, gz - 1, 0.05));
    for (let i = -3; i <= 3; i++) { W.gal.add(W.box(1, 6, 1, ss, i * 4.2, 3, gz + 3, 0.02)); }
    W.gal.add(W.box(2 * HT + 1, 1, 8, ss, 0, 9.4, gz, 0.05)); W.gal.add(W.box(2 * HT, 0.6, 2, ss, 0, 6.3, gz + 3, 0.02));
    for (let i = -3; i < 3; i++) { const m = W.box(3, 4.2, 0.2, new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 1 }), i * 4.2 + 2.1, 2.6, gz + 2.4, 0.01); W.gal.add(m); }
    // cool-air particles and evaporation wisps, sun rays
    W.cool = [...Array(40)].map(() => { const m = W.sph(0.18, new THREE.MeshBasicMaterial({ color: 0x7ac8ff, transparent: true, opacity: 0.6 }), 0, 0, 0); m.userData = { a: r() * 6.28, d: r() * 0.8, ph: r() }; W.add(m); return m; });
    W.hot = [...Array(30)].map(() => { const m = W.sph(0.22, new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.6 }), 0, 0, 0); m.userData = { x: (r() - 0.5) * 60, z: 25 + r() * 20, ph: r() }; W.add(m); return m; });
    W.rainOn = false;
    const SO = new THREE.Group(); W.add(SO); W.xray = [SO];
    SO.add(W.box(34, 26, 2, new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 1 }), 0, -13, 0, 0.01));
    SO.add(W.box(34.2, 0.8, 2.2, W.pbr('mud_cracked_dry_03', { rep: 1 }), 0, -0.4, 0, 0.01));
    for (let i = 0; i < 30; i++) SO.add(W.sph(0.3 + r() * 0.6, new THREE.MeshStandardMaterial({ color: 0x6a5038, roughness: 1 }), (r() - 0.5) * 32, -2 - r() * 22, 1.1));
    W.aq = W.box(34.3, 1, 2.3, new THREE.MeshStandardMaterial({ color: 0x2a6ac0, roughness: 0.3, transparent: true, opacity: 0.85 }), 0, 0, 0, 0.01); SO.add(W.aq);
    // villagers' pots on the steps, scenery
    W.pots = [0, 1, 2].map(i => W.place('ceramic_pot', -6 + i * 6, HT + 2.5, 1, r() * 6, 0.6));
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = 34 + r() * 100; W.place(i % 3 ? 'shrub_04' : (i % 2 ? 'rock_07' : 'dead_tree_trunk_02'), Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 2, r() * 6); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const dig = sm(pr(t, Wt('digs', 3) - 0.6, LS[4] - 0.5)); const holeOn = t > Wt('digs', 3) - 0.6;
    W.pit.visible = holeOn; W.pit.scale.set(1, Math.max(0.01, dig), 1); W.pit.position.y = -DEP * dig / 2 + 0.05;
     W.plinth.visible = t > LS[4];
    // before the hole: cover the opening with a ground patch
    if (!W.cover) { W.cover = W.box(2 * HT, 0.2, 2 * HT, W.slabs[0].material, 0, 0.02, 0, 0.01); W.add(W.cover); } W.cover.visible = !holeOn && !s.xray; W.slabs.forEach(m => { m.visible = !s.xray; });
    const lk = eo(pr(t, Wt('stone', 4) - 0.6, Wt('collapse', 4) + 0.4)); W.lining.visible = lk > 0.01; W.lining.scale.y = Math.max(0.01, lk); W.lining.position.y = -DEP + DEP * lk / 2 + 0.02;
    W.ters.forEach(g => { const k = g.userData.k; const kk = eo(pr(t, Wt('steps', 5) - 0.6 + (NT - 1 - k) * 0.28, Wt('steps', 5) + (NT - 1 - k) * 0.28)); g.visible = kk > 0.01; g.position.y = (1 - kk) * -3; });
    // water level
    let lvl = 0.12; // fraction of depth filled
    lvl = lerp(0.12, 0.12, 0);
    if (t > LS[7] - 0.4) lvl = lerp(0.12, 0.92, sm(pr(t, LS[7] - 0.4, LS[8] - 0.3)));
    if (t > LS[8]) lvl = lerp(0.92, 0.3, sm(pr(t, LS[8], LS[9] - 0.2)));
    if (t > LS[9]) lvl = 0.42;
    const wy = -DEP + DEP * lvl, w = 2 * lerp(HB, HT, lvl) - 0.4; W.water.position.y = wy; W.water.scale.set(w, w, 1); W.water.visible = t > LS[2] - 0.3;
    { const top = lerp(-9, -17, sm(pr(t, Wt('drops', 2) - 0.6, LS[3] - 0.2))); W.aq.scale.y = top + 26; W.aq.position.y = (top - 26) / 2; } W.water.visible = W.water.visible && !s.xray; W.table.material.opacity = 0 * Math.sin(Math.PI * pr(t, Wt('underground', 2) - 0.4, LS[3] - 0.2)); W.table.position.y = -DEP - 0.5 + 3 * (1 - pr(t, Wt('drops', 2) - 0.3, LS[3]));
    W.gal.visible = t > Wt('galleries', 11) - 0.8 || t > LS[12] - 0.2;
    W.gal.position.y = (1 - eo(pr(t, Wt('galleries', 11) - 0.8, Wt('galleries', 11) + 0.6))) * -9.8 * (t < LS[12] - 0.2 ? 1 : 0);
    // cool air deep down (line 9), hot air above (line 9, 10)
    const cOn = t > Wt('cool', 9) - 0.5 && t < LS[11]; W.cool.forEach(m => { const u = m.userData, f = (t * 0.15 + u.ph) % 1; m.visible = cOn; const rr = lerp(HB, hw(6), u.d); m.position.set(Math.cos(u.a + t * 0.2) * rr, -DEP + 3 + f * 5, Math.sin(u.a + t * 0.2) * rr); });
    const hOn = t > Wt('surface', 9) - 0.6 && t < LS[10] + 1; W.hot.forEach(m => { const u = m.userData, f = (t * 0.3 + u.ph) % 1; m.visible = hOn; m.position.set(u.x, 0.5 + f * 6, u.z); });
    W.pots.forEach(p => { p.visible = t > LS[8]; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [10, 14, 70], cam2: [8, 12, 60], look: [0, 0, 0], fov: 54, shadow: 80, focus: [0, 0, 0] });
    const c1 = [7.4, 2.8, 39], l1 = [0, 1.5, 0], a1 = [5.1, 0, 28.6];
    sh(L(1), L(2), { cam: c1, cam2: [5.6, 2.3, 32.6], look: l1, fov: 52, shadow: 30, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [0, -11, 54], cam2: [0, -12, 50], look: [0, -12, 0], fov: 56, shadow: 60, focus: [0, -10, 0], xray: true });
    sh(L(3), L(4), { cam: [26, 26, 26], cam2: [22, 24, 22], look: [0, -8, 0], fov: 56, shadow: 60, focus: [0, -8, 0] });
    sh(L(4), L(5), { cam: [14, 9, 24], cam2: [12, 8, 21], look: [0, -10, -6], fov: 56, shadow: 40, focus: [0, -10, -8] });
    sh(L(5), L(7), { cam: [30, 18, 30], cam2: [24, 15, 24], look: [0, -9, 0], fov: 56, shadow: 60, focus: [0, -9, 0] });
    sh(L(7), L(8), { cam: [0, 22, 30], cam2: [0, 20, 26], look: [0, -6, 0], fov: 56, shadow: 60, focus: [0, -6, 0] });
    sh(L(8), L(9), { cam: [12, 6, 16], cam2: [10, 4, 12], look: [-2, -12, -4], fov: 56, shadow: 50, focus: [0, -12, 0] });
    sh(L(9), L(10), { cam: [6, -3, 10], cam2: [5, -4, 9], look: [0, -10, -4], fov: 56, shadow: 30, focus: [0, -16, 0] });
    sh(L(10), L(11), { cam: [0, 40, 22], cam2: [0, 36, 18], look: [0, -8, 0], fov: 54, shadow: 60, focus: [0, -8, 0] });
    sh(L(11), L(12), { cam: [8, 8, 30], cam2: [6, 7, 26], look: [0, 2, -HT - 3], fov: 54, shadow: 60, focus: [0, 2, -HT] });
    const cF = [8, 4, 46], lF = [0, -3, -6], aF = [6.3, 0, 38];
    sh(L(12), D + 1, { cam: cF, cam2: [9, 5, 50], look: lF, fov: 56, shadow: 70, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['rains', 0, 'RAIN: A FEW WEEKS A YEAR', 'p'], ['dry', 1, 'WATER FOR THE DRY SEASON', 'n'], ['deep', 2, 'WATER TABLE DROPS', 'p'], ['thirty', 3, 'PIT ~30 M DEEP', 'n'], ['stone', 4, 'STONE-LINED WALLS', 'n'],
    ['steps', 5, 'STEPS ON ALL FOUR SIDES', 'n'], ['reach', 6, 'ALWAYS REACHABLE', 'ok'], ['fills', 7, 'RAINY SEASON: FULL', 'n'], ['falls', 8, 'DRY SEASON: WALK DEEPER', 'ok'], ['cool', 9, 'SEVERAL °C COOLER', 'ok'],
    ['shades', 10, 'SHADE = LESS EVAPORATION', 'ok'], ['galleries', 11, 'COOL GALLERIES', 'n'], ['stepwell', 12, 'STEPWELL', 'ok']],
  pins: [],
}, AS);
