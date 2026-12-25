// Persian qanat — photoreal Three.js build reel. Valley along x: mountains west (x < -55), village east (x > 35).
// Ground profile G(x), extruded along z as a diorama block cut at z = 0 (front half hides in x-ray so the section face shows).
// Water table WT(x) under the mountains; mother well at x = -48; tunnel T(x) slopes gently from the well down to the outlet at x = 33.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['coast_sand_01', 'dry_ground_01', 'mud_cracked_dry_03', 'clay_plaster', 'leafy_grass', 'rocky_terrain_02', 'weathered_brown_planks'], mod: ['shrub_03', 'shrub_04', 'boulder_01', 'wooden_bucket_02'] });
const cl = x => Math.max(0, Math.min(1, x)), X0 = -200, X1 = 160, WX = -48, OX = 33, SH = [-37, -26, -15, -4, 7, 18, 29];
const G = x => x < -55 ? 16 : x > 35 ? 0.5 : lerp(16, 0.5, (x + 55) / 90);
const WT = x => 2 + Math.max(0, -50 - x) * 0.12;
const T = x => lerp(1.0, 0.0, (x - WX) / (OX - WX));
const M = (x, z) => x > -52 ? 0 : Math.min(55, (-52 - x) * 0.6) * (1 + 0.25 * Math.sin(z * 0.07 + 1) * Math.sin(x * 0.09)) + 2 * Math.sin(z * 0.21) * Math.sin(x * 0.17) * cl((-52 - x) / 10);

reel({
  env: { hdri: 'goegap', sunI: 3.0, envI: 0.9 }, ground: { tex: 'coast_sand_01', radius: 2 },
  build(W) {
    const r = rngf(48); W.ground.position.y = -80;
    const sand = W.pbr('coast_sand_01', { rep: 5, tint: '#e0bc84' }), soil = W.pbr('dry_ground_01', { rep: 3, tint: '#a8805a' }), rock = W.pbr('rocky_terrain_02', { rep: 4, tint: '#b89870' }), dark = new THREE.MeshStandardMaterial({ color: 0x1c140e, roughness: 1 });
    // diorama block: profile extruded along z (caps = strata, sides = sand)
    const prof = new THREE.Shape(); prof.moveTo(X0, -30); for (let x = X0; x <= X1; x += 2) prof.lineTo(x, G(x)); prof.lineTo(X1, -30); prof.lineTo(X0, -30);
    const mk = (z0, z1) => { const g = new THREE.ExtrudeGeometry(prof, { depth: z1 - z0, bevelEnabled: false, steps: 1 }); g.translate(0, 0, z0); metreUV(g); const m = new THREE.Mesh(g, [soil, sand]); m.receiveShadow = true; return W.add(m); };
    W.blkB = mk(-160, 0); W.blkF = mk(0, 120);
    // mountains on top (back + front halves) and the section skirt under them
    const mtn = (z0, z1) => { const g = new THREE.PlaneGeometry(150, z1 - z0, 150, Math.round((z1 - z0) / 1.5)); g.rotateX(-Math.PI / 2); g.translate(-127, 0, (z0 + z1) / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 16 + M(p.getX(i), p.getZ(i)) - 0.05); g.computeVertexNormals(); metreUV(g); return W.add(new THREE.Mesh(g, rock)); };
    W.mtB = mtn(-160, 0); W.mtF = mtn(0, 120);
    const sk = new THREE.Shape(); sk.moveTo(-202, 15.9); for (let x = -202; x <= -52; x += 1.5) sk.lineTo(x, 16 + M(x, 0)); sk.lineTo(-52, 15.9); const skG = new THREE.ShapeGeometry(sk); metreUV(skG); W.skirt = W.add(new THREE.Mesh(skG, soil)); W.skirt.position.z = 0.01;
    // aquifer (section face) + groundwater flow
    const aq = new THREE.Shape(); aq.moveTo(X0, -8); for (let x = X0; x <= -38; x += 2) aq.lineTo(x, Math.min(WT(x), G(x) - 1)); aq.lineTo(-38, -8); aq.lineTo(X0, -8);
    W.aq = W.add(new THREE.Mesh(new THREE.ShapeGeometry(aq), new THREE.MeshBasicMaterial({ color: 0x3a8ad8, transparent: true, opacity: 0.55, depthWrite: false }))); W.aq.position.z = 0.03;
    W.gwF = [-2, -5].map(y => W.add(W.flow([[-120, y + 3, 0.1], [-80, y + 1.5, 0.1], [-52, y, 0.1]], '#9fd4ff', 0.25, 6)));
    // section cut-outs: well, tunnel segments, shafts (dark strips on the face)
    const strip = (x0, y0, x1, y1, h) => { const s = new THREE.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y1); s.lineTo(x1, y1 + h); s.lineTo(x0, y0 + h); s.lineTo(x0, y0); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), dark); m.position.z = 0.05; return W.add(m); };
    W.well = W.add(W.box(1.6, 1, 0.02, dark, WX, 0, 0.05, 0.001)); W.well.geometry.translate(0, -0.5, 0);
    W.wellW = W.add(W.box(1.6, 0.8, 0.03, new THREE.MeshBasicMaterial({ color: 0x4a9ae8 }), WX, T(WX) + 0.4 - 0.6, 0.07, 0.001));
    W.tun = []; for (let x = OX; x > WX; x -= 2) { const xa = Math.max(WX, x - 2); const m = strip(xa, T(xa), x, T(x), 1.7); m.userData.x = xa; W.tun.push(m); }
    W.tunW = W.add(W.flow([[OX + 0.5, T(OX) + 0.25, 0.12], [-8, T(-8) + 0.25, 0.12], [WX + 1, T(WX) + 0.25, 0.12]].reverse(), '#5ab0ff', 0.22, 18));
    W.shafts = SH.map(x => { const m = W.box(1.0, G(x) - T(x) - 1.7 + 0.1, 0.02, dark, x, (G(x) + T(x) + 1.7) / 2, 0.06, 0.001); W.add(m); m.userData.x = x; return m; });
    W.airF = SH.map(x => W.add(W.flow([[x - 0.2, G(x) + 2, 0.15], [x - 0.2, T(x) + 1.0, 0.15], [x - 4, T(x) + 1.0, 0.15]], '#c8f0ff', 0.12, 4)));
    W.soilF = SH.map(x => W.add(W.flow([[x + 4, T(x) + 0.6, 0.15], [x + 0.25, T(x) + 0.8, 0.15], [x + 0.25, G(x) + 1.5, 0.15]], '#b08458', 0.14, 4)));
    W.heatF = [-30, -10, 10].map(x => W.add(W.flow([[x - 6, G(x - 6) + 4, 0.15], [x, G(x) + 1.2, 0.15], [x + 6, G(x + 6) + 4, 0.15]], '#ff7a3a', 0.2, 5)));
    // surface: shaft holes + crater mounds, mother-well head, windlasses
    const tilt = -Math.atan(15.5 / 90);
    W.holes = [WX, ...SH].map((x, i) => { const g = new THREE.Group(); g.position.set(x, G(x) + 0.04, 0); g.rotation.z = x > -55 ? tilt : 0; W.add(g); const h = new THREE.Mesh(new THREE.CircleGeometry(i ? 0.6 : 0.85, 24), dark); h.rotation.x = -Math.PI / 2; g.add(h);
      const t = new THREE.Mesh(new THREE.TorusGeometry(i ? 1.7 : 2.0, 0.75, 10, 32), sand); t.rotation.x = Math.PI / 2; t.scale.z = 0.5; t.position.y = 0.05; g.add(t); g.userData = { x, i }; return g; });
    const wood = W.pbr('weathered_brown_planks', { rep: 1 }), ropeM = new THREE.MeshStandardMaterial({ color: 0xb8a070, roughness: 0.9 });
    W.winds = [WX, -4].map(x => { const g = new THREE.Group(); g.position.set(x, G(x), 0); W.add(g); g.add(W.cyl(0.07, 0.08, 1.8, wood, 0, 0.9, -1.1, 8), W.cyl(0.07, 0.08, 1.8, wood, 0, 0.9, 1.1, 8)); const bar = W.cyl(0.09, 0.09, 2.5, wood, 0, 1.6, 0, 10); bar.rotation.x = Math.PI / 2; g.add(bar);
      const rope = W.box(0.025, 1, 0.025, ropeM, 0, 0, 0, 0.001); rope.geometry.translate(0, -0.5, 0); rope.position.y = 1.6; g.add(rope); const bk = W.cyl(0.22, 0.17, 0.35, wood, 0, 0, 0, 12); g.add(bk); g.userData = { rope, bk }; return g; });
    // dry lake bed (line 0)
    const lg = new THREE.CircleGeometry(12, 48); metreUV(lg); W.lake = W.add(new THREE.Mesh(lg, W.pbr('mud_cracked_dry_03', { rep: 2.5, tint: '#d8c8a8' }))); W.lake.rotation.x = -Math.PI / 2; W.lake.position.set(50, 0.53, 32); W.lake.scale.y = 0.65;
    // outlet channel, pool, fields, village
    const plaster = W.pbr('clay_plaster', { rep: 2, tint: '#d8b890' });
    W.chan = W.add(W.group(W.box(12, 0.3, 1.4, plaster, OX + 6, 0.3, 0, 0.02), W.box(12, 0.06, 0.9, W.waterM('#5a9ab8', 0.85, 1), OX + 6, 0.47, 0, 0.005)));
    W.outF = W.add(W.flow([[OX - 0.5, 0.55, 0], [OX + 11, 0.55, 0], [OX + 14, 0.55, 0]], '#9fd4ff', 0.18, 6));
    W.poolG = W.add(W.group(W.box(9, 0.6, 7, plaster, 49.5, 0.6, 0, 0.05))); W.poolW = W.add(W.pool(8, 6, '#4a8aa8', 0.88, 2)); W.poolW.position.set(49.5, 0.95, 0);
    W.fields = [...Array(8)].map((_, i) => { const m = W.box(7, 0.25, 5.2, W.pbr('leafy_grass', { rep: 1.5, tint: '#88b060' }), 59 + (i % 4) * 7.5, 0.62, (i < 4 ? -1 : 1) * 3.4, 0.01); return W.add(m); });
    W.trees = []; for (let i = 0; i < 18; i++) { const x = 45 + r() * 45, z = (r() < 0.5 ? -1 : 1) * (8 + r() * 12); W.trees.push(W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 2.5 + r() * 2.5, r() * 6, 0.5)); }
    W.houses = []; for (let i = 0; i < 14; i++) { const x = 52 + (i % 7) * 7 + r() * 2, z = (i < 7 ? -1 : 1) * (14 + r() * 8), w = 4 + r() * 2.5, h = 3 + r() * 1.5, g = new THREE.Group(); g.position.set(x, 0.5, z); W.add(g);
      g.add(W.box(w, h, w * 0.9, plaster, 0, h / 2, 0, 0.1)); const dm = W.sph(w * 0.38, plaster, 0, h, 0); dm.scale.y = 0.75; g.add(dm); g.add(W.box(0.8, 1.6, 0.05, dark, 0, 0.8, (z < 0 ? 1 : -1) * w * 0.45, 0.01)); if (i % 4 === 0) g.add(W.box(1.2, 4, 1.2, plaster, w * 0.3, h + 1.5, 0, 0.05)); W.houses.push(g); }
    for (let i = 0; i < 30; i++) { const x = -50 + r() * 78, z = (r() < 0.5 ? -1 : 1) * (12 + r() * 90); W.place('boulder_01', x, z, 0.6 + r() * 1.4, r() * 6, G(x) - 0.2); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.blkF.visible = W.mtF.visible = !xr; [W.aq, W.skirt].forEach(m => { m.visible = xr; }); W.gwF.forEach(f => fl(f, xr, 0.6));
    // mother well digs down (line 2)
    const wk = sm(pr(t, Wt('digs', 2) - 0.2, Wt('finds', 2) + 0.2)), wBot = lerp(G(WX), T(WX) - 0.6, wk); W.well.visible = xr && wk > 0.01; W.well.position.y = G(WX); W.well.scale.y = Math.max(0.01, G(WX) - wBot);
    W.wellW.visible = xr && t > Wt('finds', 2) - 0.2;
    // tunnel grows from the outlet towards the well (line 4)
    const tx = lerp(OX, WX, sm(pr(t, Wt('digs', 4) - 0.3, LS[5] - 0.3))); W.tun.forEach(m => { m.visible = xr && m.userData.x >= tx - 0.01 && t > LS[4] - 0.3; });
    fl(W.tunW, xr && t > LS[5] - 0.2, 0.45);
    // shafts (line 6), air + soil (line 7), heat (line 9)
    W.shafts.forEach((m, i) => { const k = eo(pr(t, LS[6] + 0.2 + i * 0.45, LS[6] + 0.8 + i * 0.45)); m.visible = xr && k > 0.01; m.scale.y = Math.max(0.01, k); m.position.y = G(m.userData.x) - (G(m.userData.x) - T(m.userData.x) - 1.7) * k / 2; });
    W.airF.forEach(f => fl(f, xr && t > Wt('fresh', 7) - 0.3 && t < LS[8], 1)); W.soilF.forEach(f => fl(f, xr && t > Wt('soil', 7) - 0.3 && t < LS[8], 0.8)); W.heatF.forEach(f => fl(f, xr && t > LS[9] - 0.2 && t < LS[10], 1.2));
    W.holes.forEach(h => { const { i } = h.userData; h.visible = i === 0 ? t > Wt('digs', 2) - 0.2 : t > LS[6] + 0.2 + (i - 1) * 0.45; });
    W.winds.forEach((g, i) => { g.visible = i === 0 ? (t > Wt('digs', 2) - 0.2 && t < LS[4]) : (t > LS[7] - 0.3 && t < LS[8]); const ph = (t * 0.6) % 1, d = 0.4 + 2.2 * Math.abs(Math.sin(t * 1.4)); g.userData.rope.scale.y = d; g.userData.bk.position.y = 1.6 - d - 0.18; });
    // outlet, village greens up (line 10)
    const outOn = t > LS[10] - 0.3; fl(W.outF, outOn, 1.0); W.chan.children[1].visible = outOn; W.poolW.visible = outOn;
    const gk = eo(pr(t, LS[10] + 0.3, LS[11])); W.fields.forEach((m, i) => { m.visible = t > LS[10] + 0.3 + i * 0.25; }); W.trees.forEach((m, i) => { if (m) m.visible = t > LS[10] + 0.5 + i * 0.12; });
    W.lake.visible = t < LS[10];
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    const tw = Wt('water', 0) - 0.2;
    sh(0, tw, { cam: [72, 15, 50], cam2: [68, 16, 46], look: [10, 6, 10], fov: 52, shadow: 90, focus: [40, 2, 10] });
    sh(tw, L(1), { xray: true, cam: [-50, 10, 78], cam2: [-56, 9, 72], look: [-75, 2, 0], fov: 52, shadow: 90, focus: [-70, 0, 0] });
    sh(L(1), L(2), { cam: [-37.5, 18.6, 10], cam2: [-38.5, 18.3, 8.5], look: [-47, 16, 0], fov: 48, shadow: 20, focus: [-45, 15.5, 2], robot: { at: [-44.5, G(-44.5), 2.4], ry: 0.9, anim: 'Idle', seq: [[0.6, 'No']] } });
    sh(L(2), L(3), { xray: true, cam: [-34, 10, 30], cam2: [-37, 9, 27], look: [-48, 7, 0], fov: 50, shadow: 30, focus: [-48, 7, 0] });
    sh(L(3), L(4), { cam: [8, 12, 40], cam2: [6, 11, 36], look: [2, 6, 0], fov: 52, shadow: 60, focus: [0, 6, 2], robot: { at: [-22, G(-22), 3], to: [26, G(26), 3], dur: 3.6, ry: Math.PI / 2 - 0.17, anim: 'Walking' } });
    sh(L(4), L(5), { xray: true, cam: [-4, 7, 82], cam2: [-6, 6.5, 76], look: [-8, 4, 0], fov: 54, shadow: 90, focus: [-8, 4, 0] });
    sh(L(5), L(6), { xray: true, cam: [8, 3.4, 22], cam2: [4, 3, 20], look: [-2, 1.4, 0], fov: 50, shadow: 30, focus: [0, 1, 0] });
    sh(L(6), L(7), { xray: true, cam: [-6, 9, 64], cam2: [-8, 8.5, 60], look: [-8, 5, 0], fov: 54, shadow: 80, focus: [-8, 5, 0] });
    sh(L(7), L(8), { xray: true, cam: [-2, 6.5, 20], cam2: [-3, 6, 18.5], look: [-4, 4, 0], fov: 50, shadow: 30, focus: [-4, 4, 0] });
    sh(L(8), L(9), { cam: [55, 62, 48], cam2: [45, 66, 42], look: [-15, 4, 0], fov: 52, shadow: 120, focus: [-10, 5, 0] });
    sh(L(9), L(10), { xray: true, cam: [-12, 6, 32], cam2: [-14, 5.5, 29], look: [-14, 2.5, 0], fov: 50, shadow: 40, focus: [-14, 2, 0] });
    sh(L(10), L(11), { cam: [58, 6, 8], cam2: [56, 5.2, 7], look: [40, 0.8, 0], fov: 50, shadow: 40, focus: [42, 0.5, 0] });
    sh(L(11), L(12), { cam: [95, 42, 62], cam2: [105, 48, 70], look: [0, 6, 0], fov: 52, shadow: 140, focus: [0, 5, 0] });
    sh(L(12), D + 1, { cam: [54.5, 3.2, 8.5], cam2: [57, 4.2, 9.5], look: [30, 4, -1], fov: 50, shadow: 60, focus: [45, 1, 4.5], robot: { at: [45, 0.5, 4.5], ry: 1.15, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['hot', 0, 'RIVERS + LAKES DRY UP', 'p'], ['water', 0, 'WATER UNDER THE MOUNTAINS', 'ok'], ['electricity', 1, 'NO ELECTRICITY', 'p'], ['engines', 1, 'NO ENGINES', 'p'], ['well', 2, 'MOTHER WELL', 'n'], ['finds', 2, 'WATER FOUND', 'ok'],
    ['village', 3, 'THE VILLAGE SITE', 'n'], ['tunnel', 4, 'TUNNEL BACK TO THE WELL', 'n'], ['sloping', 4, 'GENTLE SLOPE', 'n'], ['slowly', 5, 'FLOWS SLOWLY', 'ok'], ['shaft', 6, 'VERTICAL SHAFTS', 'n'], ['fresh', 7, 'FRESH AIR IN', 'ok'], ['soil', 7, 'SOIL LIFTED OUT', 'n'],
    ['craters', 8, 'A LINE OF CRATERS', 'n'], ['cool', 9, 'STAYS COOL', 'ok'], ['evaporates', 9, 'ALMOST NO EVAPORATION', 'ok'], ['itself', 10, 'FLOWS BY ITSELF', 'ok'], ['two', 11, '2,000+ YEARS', 'ok'], ['qanat', 12, 'PERSIAN QANAT', 'ok']],
  pins: [],
}, AS);
