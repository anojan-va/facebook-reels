// Hong Kong–Zhuhai–Macau link — sea (y 0.4). Road along x at z=0: low viaduct west (x -330..-70), island W (x -60), immersed tunnel
// (x -50..50, seabed trench at y -13), island E (x +60), low viaduct east with one cable-stayed span. Ship lane along z at x 0.
// City clusters at both ends. X-ray shots hide the sea and show the seabed section with tunnel elements.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['dirty_concrete', 'coast_sand_01', 'asphalt_02', 'rock_wall_10', 'leafy_grass', 'metal_plate', 'brown_planks_05', 'rusty_metal_02', 'blue_metal_plate'], mod: ['shrub_03', 'boulder_01'] });
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const DY = 9, SB = -13, NE = 8;

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.2, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 10, radius: 700, tint: '#8a8068' },
  build(W) {
    const r = rngf(95), conc = W.pbr('dirty_concrete', { rep: 2, tint: '#e8e4dc' }), asph = W.pbr('asphalt_02', { rep: 4 }), rock = W.pbr('rock_wall_10', { rep: 3 });
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), W.waterM('#3a6a78', 0.95, 80)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.y = 0.4; W.add(W.sea);
    // cities (both ends + north shore)
    const city = (cx, cz, n, sp) => { for (let i = 0; i < n; i++) { const h = 20 + r() * 70, x = cx + (r() - 0.5) * sp, z = cz + (r() - 0.5) * sp; W.add(W.box(8 + r() * 8, h, 8 + r() * 8, i % 3 ? W.pbr('metal_plate', { rep: 2, tint: ['#9fb4c4', '#c8ccd0', '#8aa0b0'][i % 3] }) : conc, x, h / 2, z, 0.1)); } W.add(W.box(sp + 30, 2, sp + 30, W.pbr('leafy_grass', { rep: 6 }), cx, 1, cz, 0.5)); };
    city(-360, 0, 26, 70); city(360, 10, 26, 70); city(0, -330, 22, 90);
    // viaducts
    W.west = []; W.east = [];
    const via = (x0, x1, arr) => { const g = new THREE.Group(); W.add(g); arr.push(g); const L = Math.abs(x1 - x0), cx = (x0 + x1) / 2; g.add(W.box(L, 1.6, 12, conc, cx, DY, 0, 0.05)); g.add(W.box(L, 0.1, 11, asph, cx, DY + 0.85, 0, 0.01)); [-1, 1].forEach(s => g.add(W.box(L, 0.9, 0.3, conc, cx, DY + 1.3, s * 5.9, 0.02)));
      for (let x = Math.min(x0, x1) + 8; x < Math.max(x0, x1); x += 16) { g.add(W.box(3, DY - 0.4, 2.2, conc, x, (DY - 0.4) / 2, 0, 0.1)); } };
    via(-330, -72, W.west); via(72, 150, W.east); via(210, 330, W.east);
    // cable-stayed span (east)
    const cs = new THREE.Group(); W.add(cs); W.east.push(cs); cs.add(W.box(60, 1.6, 12, conc, 180, DY + 2, 0, 0.05)); cs.add(W.box(60, 0.1, 11, asph, 180, DY + 2.85, 0, 0.01));
    [-1, 1].forEach(s => cs.add(W.box(1.6, 44, 1.6, W.mat.white, 180, 22, s * 6.5, 0.05))); cs.add(W.box(1.6, 1.6, 14, W.mat.white, 180, 42, 0, 0.05));
    for (let k = 1; k <= 6; k++) [-1, 1].forEach(d => [-1, 1].forEach(s => cs.add(W.line(new THREE.Vector3(180, 42 - k * 1.2, s * 6.5), new THREE.Vector3(180 + d * k * 4.5, DY + 3, s * 5.6), 0.08, W.mat.galv))));
    [150, 210].forEach(x => cs.add(W.box(3, DY + 1.6, 2.4, conc, x, (DY + 1.6) / 2, 0, 0.1)));
    // islands
    W.isl = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 60, 0, 0); const sh = new THREE.Shape(); sh.absellipse(0, 0, 20, 12, 0, Math.PI * 2); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3.4, bevelEnabled: false }), rock); m.rotation.x = -Math.PI / 2; g.add(m);
      const top = new THREE.Mesh(new THREE.ShapeGeometry(sh, 48), W.pbr('leafy_grass', { rep: 4 })); top.rotation.x = -Math.PI / 2; top.position.y = 3.45; g.add(top);
      g.add(W.box(30, 0.1, 10, asph, 0, 3.55, 0, 0.01)); g.add(W.box(10, 7, 16, W.pbr('metal_plate', { rep: 2, tint: '#e8eaea' }), -s * 10, 7, 0, 0.1)); g.add(W.box(8, 4, 12, new THREE.MeshStandardMaterial({ color: 0x15181a }), -s * 15.2, 5.4, 0, 0.05));
      const ramp = W.box(14, 1.4, 12, conc, s * 13, 6, 0, 0.05); ramp.rotation.z = s * -0.42; g.add(ramp); W.add(g); return g; });
    // seabed section (x-ray): front half removed at z=0
    const S = new THREE.Group(); W.add(S); W.bed = S;
    S.add(W.box(200, 6, 40, new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 1 }), 0, SB - 5, -20, 0.02));
    [-1, 1].forEach(s => S.add(W.box(90, 7, 40, new THREE.MeshStandardMaterial({ color: 0x9a8a68, roughness: 1 }), s * 56, SB + 1.5, -20, 0.02)));
    S.add(W.box(200, 0.3, 40, new THREE.MeshStandardMaterial({ color: 0x3a6a78, transparent: true, opacity: 0.25, depthWrite: false }), 0, 0.4, -20, 0.01));
    W.wcol = W.box(200, 13.4, 0.2, new THREE.MeshStandardMaterial({ color: 0x3a7a90, transparent: true, opacity: 0.18, depthWrite: false }), 0, -6.3, 0, 0.01); S.add(W.wcol);
    // tunnel elements: each 12.5 long, two bores
    W.elems = [...Array(NE)].map((_, i) => { const g = new THREE.Group(); g.add(W.box(12.2, 5, 12, conc, 0, 2.5, 0, 0.1)); [-1, 1].forEach(s => g.add(W.box(12.3, 3, 4, new THREE.MeshStandardMaterial({ color: 0x15181a }), 0, 2.3, s * 2.6, 0.02)));
      [-1, 1].forEach(s => g.add(W.box(0.3, 5.2, 12.2, W.mat.yellow, s * 6.1, 2.5, 0, 0.02))); g.userData.x = -43.75 + i * 12.5; W.add(g); return g; });
    // casting yard (on west shore) + tug
    W.yard = W.box(60, 0.6, 30, conc, -110, 1, 60, 0.05); W.add(W.yard);
    W.tug = new THREE.Group(); W.tug.add(W.box(6, 1.6, 3, W.mat.red, 0, 0.8, 0, 0.2)); W.tug.add(W.box(2.2, 1.6, 2, W.mat.white, -0.8, 2.4, 0, 0.1)); W.add(W.tug);
    // ship + plane
    W.ship = new THREE.Group(); W.ship.add(W.box(14, 5, 70, W.mat.blue, 0, 1.5, 0, 0.3)); for (let i = 0; i < 10; i++) W.ship.add(W.box(12, 2.6, 5.4, [W.mat.red, W.mat.yellow, W.mat.green, W.mat.white][i % 4], 0, 5.3, -24 + i * 5.6, 0.05)); W.ship.add(W.box(12, 8, 6, W.mat.white, 0, 8, 30, 0.1)); W.add(W.ship);
    W.plane = new THREE.Group(); W.plane.add(W.cyl(1.6, 1.6, 30, W.mat.white, 0, 0, 0, 16)); W.plane.children[0].rotation.z = Math.PI / 2; W.plane.add(W.box(6, 0.4, 34, W.mat.white, 2, 0, 0, 0.1)); W.plane.add(W.box(3, 6, 0.4, W.mat.white, -13, 3, 0, 0.1)); W.add(W.plane);
    W.cars = [...Array(10)].map((_, i) => { const c = new THREE.Group(); c.add(W.box(4.2, 1.2, 1.9, [W.mat.red, W.mat.blue, W.mat.white, W.mat.yellow, W.mat.dark][i % 5], 0, 0.7, 0, 0.2)); W.add(c); return c; });
    W.hl = W.add(W.flow([[-62, 12, 2], [0, 4, 2], [62, 12, 2]], '#ff8a3a', 0.4, 6));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.sea.visible = !xr; W.bed.visible = xr;
    W.west.forEach(g => { g.visible = t > LS[4] - 0.3; g.scale.y = Math.max(0.01, eo(pr(t, LS[4] - 0.3, LS[5] - 0.5))); });
    W.east.forEach(g => { g.visible = t > LS[4] - 0.3; g.scale.y = Math.max(0.01, eo(pr(t, LS[4], LS[5] - 0.2))); });
    W.isl.forEach(g => { g.visible = t > LS[5] - 0.3; g.position.y = lerp(-4, 0, eo(pr(t, LS[5] - 0.3, LS[6] - 1))); });
    // tunnel elements: on the yard (line 7), float + sink one by one (line 8), in place after
    const sk = pr(t, LS[8], LS[9] - 0.3) * NE;
    W.elems.forEach((g, i) => { const k = Math.max(0, Math.min(1, sk - i)); g.visible = t > LS[7] - 0.3;
      if (t < LS[8]) { g.position.set(-128 + (i % 4) * 13, 1.3, 50 + Math.floor(i / 4) * 15); }
      else { const x = g.userData.x; const fx = lerp(-80, x, sm(Math.min(1, k * 2))), fy = k < 0.5 ? 0.2 : lerp(0.2, SB - 2, sm((k - 0.5) * 2)); g.position.set(k > 0 ? fx : -128, k > 0 ? fy : 1.3, k > 0 ? lerp(30, 0, sm(Math.min(1, k * 2))) : 50); if (k >= 1) g.position.set(x, SB - 2, 0); } });
    const ti = Math.min(NE - 1, Math.floor(sk)), tk = sk - ti; W.tug.visible = (t > LS[8] && t < LS[9]) || (t > LS[1] - 0.2 && t < LS[2]); W.tug.position.set(lerp(-90, W.elems[ti].userData.x - 10, sm(Math.min(1, tk * 2))), 0.4, lerp(36, 6, sm(Math.min(1, tk * 2)))); if (t < LS[2] + 0.1) W.tug.position.set(-90, 0.4, 40);
    W.yard.visible = t > LS[7] - 0.4 && t < LS[9];
    // ship along z at x=0, plane across
    const shipOn = (t > LS[2] && t < LS[4]) || (t > LS[9] - 0.3 && t < LS[10] + 1); W.ship.visible = shipOn; W.ship.position.set(0, 0.4, t < LS[4] ? lerp(160, -160, pr(t, LS[2], LS[4])) : lerp(110, -110, pr(t, LS[9] - 0.3, LS[10] + 1)));
    const plOn = (t > LS[2] && t < LS[4]) || (t > LS[9] - 0.3 && t < LS[10] + 1); W.plane.visible = plOn; W.plane.position.set(((t - LS[2]) * 40) % 600 - 300, 46, -30);
    fl(W.hl, t > LS[6] - 0.3 && t < LS[7] && !xr, 5);
    W.cars.forEach((c, i) => { const on = t > LS[11] - 0.4; c.visible = on; let x = ((t - LS[11]) * 30 + i * 66) % 660 - 330; const y = Math.abs(x) < 50 ? SB + 1 - 999 : Math.abs(x) < 72 ? 3.6 + (Math.abs(x) - 50) / 22 * (DY + 0.9 - 3.6) : DY + 0.9; c.position.set(x, y, i % 2 ? 2.6 : -2.6); });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [0, 120, 200], cam2: [20, 110, 190], look: [0, 0, -60], fov: 58, shadow: 300, focus: [0, 0, 0] });
    const a1 = [-88.2, 2.0, 40], l1 = [0, 10, -80], c1 = rob(a1, l1, 8.5, 2.9);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] - 0.5, c1[1] + 0.2, c1[2] + 0.5], look: l1, fov: 56, shadow: 80, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [60, 24, 90], cam2: [50, 24, 84], look: [0, 20, -40], fov: 58, shadow: 200, focus: [0, 4, 0] });
    sh(L(3), L(4), { cam: [90, 14, 60], cam2: [80, 15, 56], look: [0, 18, -20], fov: 58, shadow: 200, focus: [0, 4, 0] });
    sh(L(4), L(5), { cam: [-170, 30, 60], cam2: [-160, 28, 54], look: [-110, 6, 0], fov: 56, shadow: 200, focus: [-110, 8, 0] });
    sh(L(5), L(6), { cam: [-20, 40, 70], cam2: [-14, 38, 64], look: [-50, 2, 0], fov: 56, shadow: 160, focus: [-60, 2, 0] });
    sh(L(6), L(7), { cam: [0, 100, 210], cam2: [0, 96, 200], look: [0, 0, 0], fov: 56, shadow: 200, focus: [0, 0, 0] });
    sh(L(7), L(8), { cam: [-96, 18, 96], cam2: [-100, 17, 92], look: [-118, 1, 56], fov: 56, shadow: 100, focus: [-118, 1, 56] });
    sh(L(8), L(9), { cam: [6, -1, 62], cam2: [4, -2, 56], look: [0, -8, 0], fov: 56, shadow: 120, focus: [0, -8, 0], xray: true });
    sh(L(9), L(10), { cam: [50, 30, 140], cam2: [40, 32, 132], look: [0, 12, 0], fov: 58, shadow: 200, focus: [0, 4, 0] });
    sh(L(10), L(11), { cam: [-130, 6, 16], cam2: [-127, 6.5, 14], look: [-120, 5, 0], fov: 54, shadow: 60, focus: [-120, 5, 0] });
    sh(L(11), L(12), { cam: [-200, 50, 80], cam2: [-180, 48, 74], look: [0, 4, 0], fov: 58, shadow: 300, focus: [0, 8, 0] });
    const aF = [-60, 3.5, 8.5], lF = [80, 10, -10], cF = rob(aF, lF, 8.5, 3);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 1.5, cF[1] + 0.5, cF[2] + 1], look: lF, fov: 56, shadow: 120, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['hours', 0, 'HOURS TO DRIVE AROUND', 'n'], ['connect', 1, 'STRAIGHT ACROSS THE SEA?', 'n'], ['shipping', 2, 'SHIPS + LOW PLANES', 'p'], ['planes', 3, 'TOO TALL OR TOO LOW?', 'p'], ['bridges', 4, 'LONG, LOW BRIDGES', 'n'],
    ['islands', 5, 'TWO ARTIFICIAL ISLANDS', 'n'], ['tunnel', 6, 'THE ROAD DIVES UNDER', 'ok'], ['sections', 7, 'TUNNEL BUILT ON LAND', 'n'], ['sinks', 8, 'FLOAT, SINK, JOIN', 'n'], ['ships', 9, 'SHIPS OVER, PLANES ABOVE', 'ok'],
    ['hundred', 10, 'BUILT TO LAST 120 YEARS', 'ok'], ['hour', 11, '55 KM IN 30 MINUTES', 'ok'], ['bridge', 12, 'HONG KONG–ZHUHAI–MACAU BRIDGE', 'ok']],
  pins: [],
}, AS);
