// Angkor Wat — photoreal Three.js build reel (compressed scale). Flat sandy plain, jungle around. Temple centred at the origin.
// Square moat ring: outer half-size 70, inner 52. Temple: sand fill + laterite cap platform (half 40), three sandstone terraces, five towers.
// Cut-away lab at V: side section of the ground — moat water seeping into the sand, damp sand packing under the weight.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'farmland_overcast'], tex: ['sandstone_blocks_08', 'coast_sand_01', 'dry_ground_01', 'leafy_grass', 'red_brick_03', 'stone_tiles_02'], mod: ['shrub_03', 'shrub_04', 'boulder_01', 'dead_tree_trunk_02'] });
const MO = 70, MI = 52, PH = 2.2, V = [0, 0, 900], cl = x => Math.max(0, Math.min(1, x));
const onAx = (c, l, f, y = 0) => [c[0] + (l[0] - c[0]) * f, y, c[2] + (l[2] - c[2]) * f], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 3.4, envI: 1.0 }, ground: { tex: 'dry_ground_01', rep: 5, radius: 400 },
  build(W) {
    const r = rngf(82);
    const ss = W.pbr('sandstone_blocks_08', { rep: 1.2, tint: '#c8b49a' }), sand = W.pbr('coast_sand_01', { rep: 2 }), lat = W.pbr('red_brick_03', { rep: 1.5, tint: '#b05a3a' });
    // moat: four water strips + earth banks
    const wm = W.waterM('#3a6a5a', 0.93, 12); W.moat = [];
    [[0, -(MO + MI) / 2, MO * 2, MO - MI], [0, (MO + MI) / 2, MO * 2, MO - MI], [-(MO + MI) / 2, 0, MO - MI, MI * 2], [(MO + MI) / 2, 0, MO - MI, MI * 2]].forEach(([x, z, w, d]) => {
      const pit = W.box(w, 0.06, d, new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: 1 }), x, 0.03, z, 0.001); W.add(pit);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), wm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.12, z); W.add(m); W.moat.push({ pit, m }); });
    // causeway on the west side
    W.cause = W.box(10, 0.8, MO - MI + 2, W.pbr('stone_tiles_02', { rep: 1 }), 0, 0.4, (MO + MI) / 2, 0.05); W.add(W.cause);
    // platform: sand layers + laterite cap
    W.layers = [...Array(4)].map((_, i) => { const m = W.box(80, PH / 4, 80, sand, 0, PH / 8 + i * PH / 4, 0, 0.02); W.add(m); return m; });
    W.cap = W.box(81, 0.5, 81, lat, 0, PH + 0.25, 0, 0.05); W.add(W.cap);
    // sandstone terraces
    const T = [[34, 3.4], [25, 3.4], [16, 4.2]]; let y = PH + 0.5; W.ter = T.map(([h, ht]) => { const m = W.box(h * 2, ht, h * 2, ss, 0, y + ht / 2, 0, 0.1); W.add(m); const o = { m, y0: y, ht }; y += ht; return o; }); W.topY = y;
    // steps on the west face of each terrace
    W.steps = T.map(([h, ht], i) => { const m = W.box(5, W.ter[i].ht, 4, ss, 0, W.ter[i].y0 + W.ter[i].ht / 2, h + 1.5, 0.05); W.add(m); return m; });
    // five towers (stacked tapering drums)
    const tower = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, W.topY, z); for (let i = 0; i < 7; i++) { const rr = s * (3.2 - i * 0.42), m = W.cyl(rr * 0.92, rr, s * 1.7, ss, 0, s * 1.7 * i + s * 0.85, 0, 8); g.add(m); } g.add(W.cyl(0.05, s * 0.5, s * 2.4, ss, 0, s * 1.7 * 7 + s * 1.2, 0, 8)); W.add(g); return g; };
    W.towers = [tower(0, 0, 1.35), tower(-12, -12, 0.9), tower(12, -12, 0.9), tower(-12, 12, 0.9), tower(12, 12, 0.9)];
    // close-up mortarless wall (south-east corner of terrace 1)
    W.blk = []; const by = W.ter[0].y0; for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) { const w = 1.6 + (i + row) % 3 * 0.35, m = W.box(w, 0.8, 1.0, ss, 22 + i * 1.9 + (row % 2) * 0.9 - 5, by + 0.4 + row * 0.82, 34.6, 0.03); m.userData = { y0: m.position.y, k: row * 6 + i }; W.add(m); W.blk.push(m); }
    // test pillar sinking in loose sand (line 2)
    W.pillar = W.box(1.4, 5, 1.4, ss, -95, 2.5, 60, 0.05); W.add(W.pillar); W.looseSand = W.patch('coast_sand_01', 9, -95, 60, { rep: 1 });
    // rain run-off channels (line 9)
    W.runs = [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2, d = [Math.sin(a), Math.cos(a)]; return W.add(W.flow([[d[0] * 34, W.ter[0].y0 + 0.3, d[1] * 34], [d[0] * 41, PH + 0.6, d[1] * 41], [d[0] * 52, 0.4, d[1] * 52], [d[0] * 58, 0.2, d[1] * 58]], '#9fd4ff', 0.25, 4)); });
    // jungle
    for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 92 + r() * 120, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x + 95) < 16 && Math.abs(z - 60) < 16) continue; W.place(i % 4 ? 'shrub_03' : 'shrub_04', x, z, 5 + r() * 5, r() * 6); }
    // ---- cut-away lab ----
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.xray = [LB];
    const sandM = new THREE.MeshStandardMaterial({ color: 0xc9a66b, roughness: 1 }); LB.add(W.box(70, 16, 4, sandM, 0, -8, 0, 0.01));
    [-1, 1].forEach(s => { LB.add(W.box(10, 4, 4.2, new THREE.MeshStandardMaterial({ color: 0x3a7aa0, roughness: 0.2, transparent: true, opacity: 0.9 }), s * 30, -2, 0.1, 0.01)); });
    W.lTemple = new THREE.Group(); LB.add(W.lTemple); [[46, 2.2], [34, 2.6], [24, 2.6], [12, 3.4]].reduce((yy, [w, h]) => { W.lTemple.add(W.box(w, h, 4.2, new THREE.MeshStandardMaterial({ color: 0xb8a080, roughness: 0.9 }), 0, yy + h / 2, 0.1, 0.05)); return yy + h; }, 0);
    W.damp = [-1, 1].map(s => { const m = W.box(1, 13.5, 4.3, new THREE.MeshBasicMaterial({ color: 0x2a5ad0, transparent: true, opacity: 0.55, depthWrite: false }), 0, -8, 0.15, 0.001); LB.add(m); return { m, s }; });
    W.grains = []; for (let i = 0; i < 40; i++) for (let j = 0; j < 8; j++) { const m = W.sph(0.32, new THREE.MeshStandardMaterial({ color: 0xe0c08a, roughness: 0.8 }), 0, 0, 2.3); m.userData = { i, j, jx: r() - 0.5, jy: r() - 0.5 }; LB.add(m); W.grains.push(m); }
    W.arrows = [-15, -5, 5, 15].map(x => { const g = new THREE.Group(); g.add(W.box(0.6, 3, 0.6, new THREE.MeshBasicMaterial({ color: 0xff8a3a }), 0, 1.5, 0, 0.01)); const c = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.8, 12), new THREE.MeshBasicMaterial({ color: 0xff8a3a })); c.rotation.x = Math.PI; g.add(c); g.position.set(x, 13, 2.4); LB.add(g); return g; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // moat dug then filled (line 3)
    const dig = t > Wt('digs', 3) - 0.6, fill = sm(pr(t, Wt('fills', 3) - 0.6, LS[4] - 0.3)); W.moat.forEach(o => { o.pit.visible = dig; o.m.visible = fill > 0.02; o.m.position.y = 0.06 + 0.06 * fill; });
    W.cause.visible = t > LS[8];
    // platform layers (line 6)
    W.layers.forEach((m, i) => { const k = eo(pr(t, Wt('layers', 6) - 0.4 + i * 0.45, Wt('layers', 6) + 0.2 + i * 0.45)); m.visible = k > 0.01; m.scale.y = Math.max(0.01, k); });
    const ck = eo(pr(t, Wt('laterite', 6) - 0.4, Wt('laterite', 6) + 0.6)); W.cap.visible = ck > 0.01; W.cap.position.y = PH + 0.25 + (1 - ck) * 6;
    // mortarless blocks (line 7)
    W.blk.forEach(m => { const k = eo(pr(t, Wt('stacks', 7) - 0.4 + m.userData.k * 0.12, Wt('stacks', 7) + 0.2 + m.userData.k * 0.12)); m.visible = k > 0.01 && t < LS[8] + 0.2; m.position.y = m.userData.y0 + (1 - k) * 3; });
    // terraces + towers (line 8)
    W.ter.forEach((o, i) => { const k = eo(pr(t, Wt('terraces', 8) - 0.6 + i * 0.7, Wt('terraces', 8) + 0.3 + i * 0.7)); o.m.visible = k > 0.01; o.m.scale.y = Math.max(0.01, k); o.m.position.y = o.y0 + o.ht * k / 2; W.steps[i].visible = k > 0.95; });
    W.towers.forEach((g, i) => { const k = eo(pr(t, Wt('towers', 8) - 0.8 + (i ? 0.3 + i * 0.15 : 0), Wt('towers', 8) + 0.6 + (i ? 0.3 + i * 0.15 : 0))); g.visible = k > 0.01; g.scale.set(1, Math.max(0.01, k), 1); });
    W.runs.forEach(f => fl(f, t > Wt('channels', 9) - 0.4 && t < LS[10], 1.5));
    // sinking test pillar (line 2)
    const tk = sm(pr(t, Wt('shifts', 2) - 0.3, LS[3] - 0.3)); W.pillar.visible = t < LS[3]; W.pillar.position.y = 2.5 - 1.8 * tk; W.pillar.rotation.z = 0.32 * tk;
    // lab: damp spreading from the moats (line 4), packing (line 5)
    const dk = sm(pr(t, Wt('seeps', 4) - 0.5, LS[5] - 0.5)); W.damp.forEach(o => { const w = Math.max(0.01, 35 * dk); o.m.scale.x = w; o.m.position.x = o.s * (35 - w / 2); });
    const pk = sm(pr(t, Wt('packs', 5) - 0.4, Wt('firm', 5) + 0.4));
    W.grains.forEach(m => { const u = m.userData, sp = lerp(1.0, 0.72, pk), j = lerp(0.6, 0.05, pk); m.position.set((u.i - 19.5) * sp * 0.9 + u.jx * j, -1.2 - u.j * sp * 0.9 + u.jy * j - (1 - sp) * 2, 2.3); m.visible = true; });
    W.arrows.forEach((g, i) => { g.visible = t > Wt('weight', 5) - 0.6; g.position.y = 13.5 + Math.sin(t * 4 + i) * 0.5; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [40, 9, 150], cam2: [36, 9, 138], look: [0, 3, 0], fov: 56, shadow: 120, focus: [0, 0, 40] });
    const c1 = [30, 2.4, 118], l1 = [0, 4, 0], a1 = onAx(c1, l1, 0.1);
    sh(L(1), L(2), { cam: c1, cam2: [28, 2.6, 112], look: l1, fov: 52, shadow: 50, focus: a1, robot: { at: a1, ry: face(a1, l1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [-84, 4, 76], cam2: [-86, 3.5, 72], look: [-95, 1.5, 60], fov: 50, shadow: 25, focus: [-95, 1, 60] });
    sh(L(3), L(4), { cam: [110, 60, 120], cam2: [96, 54, 110], look: [0, 0, 0], fov: 54, shadow: 200, focus: [0, 0, 0] });
    sh(L(4), L(6), { cam: [V[0], V[1] + 1, V[2] + 122], cam2: [V[0], V[1] + 0, V[2] + 114], look: [V[0], V[1] - 4, V[2]], fov: 54, shadow: 80, focus: [V[0], V[1] - 4, V[2]], xray: true });
    sh(L(6), L(7), { cam: [70, 22, 90], cam2: [62, 18, 80], look: [0, 1, 0], fov: 54, shadow: 140, focus: [0, 1, 0] });
    sh(L(7), L(8), { cam: [27, 4.6, 46], cam2: [26, 4.4, 44], look: [24, 4.8, 34], fov: 48, shadow: 20, focus: [24, 4, 34.6] });
    sh(L(8), L(9), { cam: [96, 30, 110], cam2: [84, 34, 96], look: [0, 12, 0], fov: 54, shadow: 160, focus: [0, 10, 0] });
    sh(L(9), L(10), { cam: [48, 18, 76], cam2: [44, 16, 70], look: [10, 6, 20], fov: 52, shadow: 100, focus: [20, 3, 30] });
    sh(L(10), L(11), { cam: [-140, 90, 140], cam2: [-120, 80, 128], look: [0, 0, 0], fov: 54, shadow: 220, focus: [0, 0, 0] });
    sh(L(11), L(12), { cam: [0, 7, 73], cam2: [0, 9, 71], look: [0, 16, 0], fov: 54, shadow: 140, focus: [0, 10, 0] });
    const cF = [16, 2.6, 86], lF = [0, 14, 0], aF = [13.6, 0, 76];
    sh(L(12), D + 1, { cam: cF, cam2: [18, 3.2, 92], look: lF, fov: 56, shadow: 120, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sand', 0, 'SOFT SAND + FLOODS', 'p'], ['thousand', 1, 'MUST LAST 1,000 YEARS', 'n'], ['shifts', 2, 'SAND SHIFTS', 'p'], ['moat', 3, 'A HUGE MOAT', 'n'], ['damp', 4, 'SAND KEPT DAMP', 'ok'],
    ['tight', 5, 'DAMP SAND PACKS TIGHT', 'ok'], ['laterite', 6, 'LATERITE CAP', 'n'], ['mortar', 7, 'NO MORTAR', 'n'], ['towers', 8, 'FIVE TOWERS', 'n'], ['channels', 9, 'RAIN CHANNELS', 'n'],
    ['reservoir', 10, 'MOAT = RESERVOIR', 'ok'], ['largest', 11, 'LARGEST RELIGIOUS MONUMENT', 'ok'], ['angkor', 12, 'ANGKOR WAT', 'ok']],
  pins: [],
}, AS);
