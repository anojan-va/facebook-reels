// Akashi Kaikyo bridge — photoreal Three.js build reel (compressed scale ~1:10 in length). Strait along x, sea y=0, deck along z.
// Towers at z=±TZ (height TH), anchorages at z=±AZ on shore, two main cables at x=±CX hanging in a parabola, hangers to a truss deck at y=DY.
// Inside-tower view ("xray"): tuned mass damper pendulum swinging against the sway.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['dirty_concrete', 'rock_wall_10', 'leafy_grass', 'metal_plate'], mod: ['shrub_03', 'boulder_01'] });
const TZ = 100, AZ = 160, TH = 30, DY = 7, CX = 3.2, CMIN = 9, cl = x => Math.max(0, Math.min(1, x));
const cabY = z => { const a = Math.abs(z); if (a <= TZ) return CMIN + (TH - CMIN) * (z / TZ) ** 2; return lerp(TH, 3, (a - TZ) / (AZ - TZ)); };
const onAx = (c, l, f, y = 0) => [c[0] + (l[0] - c[0]) * f, y, c[2] + (l[2] - c[2]) * f], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.4, envI: 1.0 }, ground: { tex: 'leafy_grass', rep: 6, radius: 60, center: [0, 0.002, 210] },
  build(W) {
    const r = rngf(83);
    const conc = W.pbr('dirty_concrete', { rep: 3 }), rock = W.pbr('rock_wall_10', { rep: 4 });
    const towM = new THREE.MeshStandardMaterial({ color: 0xc8d4d8, metalness: 0.5, roughness: 0.45 }), steelM = new THREE.MeshStandardMaterial({ color: 0xb8c6cc, metalness: 0.6, roughness: 0.4 }), cabM = new THREE.MeshStandardMaterial({ color: 0x9aa4aa, metalness: 0.8, roughness: 0.35 }), roadM = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.9 });
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), W.waterM('#1f5a70', 0.95, 60)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.set(0, 0.05, 0); W.add(W.sea);
    // shores
    [-1, 1].forEach(s => { W.add(W.box(400, 10, 120, rock, 0, -3, s * 230, 0.5)); });
    [-1, 1].forEach(s => W.add(W.box(400, 1, 120, W.pbr('leafy_grass', { rep: 8 }), 0, 2.2, s * 230, 0.1)));
    // foundations (caissons) + towers
    W.cais = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, 0, s * TZ); const c = W.cyl(7, 7, 14, conc, 0, -10, 0, 40); g.add(c); const top = W.cyl(7.2, 7.2, 2, conc, 0, -2.5, 0, 40); g.add(top); W.add(g); return g; });
    W.tows = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, 0, s * TZ); [-1, 1].forEach(sx => { g.add(W.box(1.6, TH + 1, 1.8, towM, sx * CX, (TH + 1) / 2 - 1, 0, 0.05)); });
      [6, 14, 21, 28].forEach(y => g.add(W.box(CX * 2 + 1.6, y === 28 ? 1.6 : 0.8, 1.2, towM, 0, y, 0, 0.05))); [-1, 1].forEach(sx => g.add(W.box(1.8, 1.4, 2.6, cabM, sx * CX, TH + 0.3, 0, 0.1))); W.add(g); return g; });
    // anchorages
    [-1, 1].forEach(s => W.add(W.box(12, 8, 14, conc, 0, 1, s * AZ, 0.2)));
    // cables as tubes
    W.cables = [-1, 1].map(sx => { const pts = []; for (let z = -AZ; z <= AZ; z += 4) pts.push(new THREE.Vector3(sx * CX, cabY(z), z)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.28, 8), cabM); m.castShadow = true; W.add(m); return m; });
    // hangers + deck segments
    W.hang = []; for (let z = -TZ + 4; z < TZ; z += 4) [-1, 1].forEach(sx => { const h = cabY(z) - DY; const m = W.box(0.08, h, 0.08, cabM, sx * CX, DY + h / 2, z, 0.001); W.add(m); W.hang.push({ m, z }); });
    W.seg = []; for (let z = -AZ + 5; z < AZ; z += 10) { const g = new THREE.Group(); g.position.set(0, DY, z);
      [-1, 1].forEach(sx => { g.add(W.box(0.3, 2.4, 10, steelM, sx * (CX + 0.2), -1.2, 0, 0.01)); g.add(W.box(0.3, 0.3, 10, steelM, sx * (CX + 0.2), -2.4, 0, 0.01)); for (let k = -4; k <= 4; k += 2) { const d = W.box(0.18, 3.3, 0.18, steelM, sx * (CX + 0.2), -1.2, k + 1, 0.001); d.rotation.x = 0.82 * (k % 4 ? 1 : -1); g.add(d); } });
      for (let k = -4.5; k <= 4.5; k += 2.25) g.add(W.box(CX * 2 + 0.4, 0.25, 0.25, steelM, 0, -2.4, k, 0.001));
      g.add(W.box(CX * 2 + 0.6, 0.25, 10, roadM, 0, 0.1, 0, 0.01)); [-1, 1].forEach(sx => g.add(W.box(0.1, 0.5, 10, steelM, sx * (CX + 0.25), 0.45, 0, 0.001)));
      W.add(g); W.seg.push({ g, z }); }
    // wind streaks
    W.wind = [...Array(14)].map((_, i) => W.add(W.flow([[-40, DY - 3 + (i % 5) * 1.6, -20 + i * 3], [0, DY - 3 + (i % 5) * 1.6 + 0.3, -20 + i * 3], [40, DY - 3 + (i % 5) * 1.6, -20 + i * 3]], '#e8f4ff', 0.08, 5)));
    // ships
    W.ships = [[-60, 40], [50, -30], [-30, -60]].map(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(W.box(14, 3, 3.2, new THREE.MeshStandardMaterial({ color: [0x9a2a22, 0x2a4a7a, 0x3a3a3a][i], roughness: 0.6 }), 0, 0.6, 0, 0.2)); g.add(W.box(3, 3, 2.6, new THREE.MeshStandardMaterial({ color: 0xeeeeea }), -5, 3, 0, 0.05)); W.add(g); return g; });
    // cars
    W.cars = [...Array(10)].map((_, i) => { const m = W.box(0.9, 0.6, 1.9, new THREE.MeshStandardMaterial({ color: [0xd8d8d8, 0x2a4a8a, 0xb02020, 0x202020][i % 4], metalness: 0.4, roughness: 0.4 }), 0, 0, 0, 0.1); m.userData = { lane: i % 2 ? 1.2 : -1.2, ph: i / 10 }; W.add(m); return m; });
    for (let i = 0; i < 30; i++) W.place(i % 3 ? 'shrub_03' : 'boulder_01', (r() - 0.5) * 300, (i % 2 ? -1 : 1) * (195 + r() * 60), 3 + r() * 3, r() * 6, 2.7);
    // ---- tower-inside lab ----
    const V = [0, 0, 1500]; W.V = V; const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.xray = [LB];
    W.labTow = new THREE.Group(); LB.add(W.labTow); const wallM = new THREE.MeshStandardMaterial({ color: 0xc8d4d8, metalness: 0.4, roughness: 0.5, transparent: true, opacity: 0.35, depthWrite: false });
    W.labTow.add(W.box(8, 30, 0.4, wallM, 0, 15, -3, 0.01)); [-1, 1].forEach(s => W.labTow.add(W.box(0.5, 30, 6, new THREE.MeshStandardMaterial({ color: 0xc8d4d8, metalness: 0.4, roughness: 0.5 }), s * 4, 15, 0, 0.01)));
    W.labTow.add(W.box(8.5, 0.6, 6, steelM, 0, 26, 0, 0.01));
    W.pend = new THREE.Group(); W.pend.position.set(0, 26, 0); W.labTow.add(W.pend); [-1, 1].forEach(s => W.pend.add(W.box(0.08, 6, 0.08, cabM, s * 1.2, -3, 0, 0.001))); W.pend.add(W.box(3.6, 2.4, 3, new THREE.MeshStandardMaterial({ color: 0xe8b81a, metalness: 0.6, roughness: 0.35 }), 0, -7, 0, 0.1));
    W.armL = W.box(2.5, 0.25, 0.25, new THREE.MeshBasicMaterial({ color: 0xff6a3a }), 0, 32, 1, 0.001); LB.add(W.armL); W.armP = W.box(2.5, 0.25, 0.25, new THREE.MeshBasicMaterial({ color: 0x3ad0ff }), 0, 17, 1, 0.001); LB.add(W.armP);
    LB.add(W.box(14, 0.4, 8, conc, 0, -0.2, 0, 0.01));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // build sequence: caissons (line 3), towers (line 2), cables (line 4), hangers + deck (line 5)
    const ck = eo(pr(t, Wt('caissons', 3) - 0.5, Wt('caissons', 3) + 1.5)); W.cais.forEach(g => { g.visible = t > LS[2] - 0.2; }); W.sea.material.opacity = (t > LS[3] && t < LS[4]) ? 0.55 : 0.95; W.sea.material.transparent = true;
    const tk = eo(pr(t, Wt('towers', 2) - 0.6, Wt('towers', 2) + 1.4)); W.tows.forEach(g => { g.visible = tk > 0.01; g.scale.y = Math.max(0.01, tk); });
    const cbk = sm(pr(t, Wt('cables', 4) - 0.6, Wt('wires', 4) + 0.6)); W.cables.forEach(m => { m.visible = cbk > 0.01; m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * cbk / 6) * 6); });
    const hk = pr(t, Wt('hangers', 5) - 0.6, Wt('deck', 5) + 1.6); W.hang.forEach(o => { o.m.visible = hk > (Math.abs(o.z) / TZ) * 0.7; });
    const dk = pr(t, Wt('deck', 5) - 0.8, LS[6] + 1.5); W.seg.forEach(o => { const a = Math.abs(o.z); const th = a > TZ ? 0 : 1 - a / TZ; const on = dk > th * 0.85 || t > LS[6] + 1.5; o.g.visible = on; });
    // twist / sway (line 7), wind through truss (line 8), damper (line 9)
    const tw = Math.sin(Math.PI * pr(t, Wt('twist', 7) - 0.3, LS[8] - 0.2)) * Math.sin(t * 5);
    W.seg.forEach(o => { const a = Math.abs(o.z) > TZ ? 0 : Math.cos(o.z / TZ * Math.PI / 2); o.g.rotation.z = tw * 0.12 * a; o.g.position.x = tw * 0.6 * a; });
    W.wind.forEach(f => fl(f, (t > Wt('winds', 7) - 0.4 && t < LS[9]) || (t > LS[11] && t < LS[12]), 4));
    // earthquake shift (line 10)
    const eq = sm(pr(t, Wt('earthquake', 10) - 0.2, Wt('metre', 10) + 0.6)), shake = (t > Wt('earthquake', 10) - 0.2 && t < Wt('metre', 10) + 0.6) ? Math.sin(t * 40) * 0.15 : 0;
    W.tows[1].position.x = shake; W.cais[1].position.x = shake; W.tows[1].position.z = TZ + eq * 2.5;
    // lab pendulum
    const sw = Math.sin(t * 2.2), damp = sm(pr(t, Wt('calm', 9) - 0.5, Wt('calm', 9) + 2.5)), amp = lerp(1, 0.25, damp);
    W.labTow.rotation.z = 0.03 * sw * amp; W.labTow.position.x = 1.0 * sw * amp; W.pend.rotation.z = -0.24 * sw * amp - 0.03 * sw * amp;
    W.armL.position.x = 2.2 * sw * amp; W.armL.visible = true; W.armP.position.x = -2.2 * sw * amp + W.labTow.position.x;
    // ships + cars
    W.ships.forEach((g, i) => { g.position.x = ((t * (4 + i) + i * 70) % 160) - 80; });
    const carsOn = t > LS[11] - 0.3; W.cars.forEach(m => { const u = m.userData, f = (t * 0.05 + u.ph) % 1, z = lerp(-AZ + 10, AZ - 10, u.lane > 0 ? f : 1 - f); m.visible = carsOn; m.position.set(u.lane, DY + 0.55, z); });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR, V = [0, 0, 1500];
    sh(0, L(1), { cam: [140, 14, 30], cam2: [128, 12, 22], look: [0, 4, 0], fov: 56, shadow: 160, focus: [0, 0, 0] });
    const c1 = [34, 6.5, -198], l1 = [0, 10, 0], a1 = [31.6, 2.7, -180];
    sh(L(1), L(2), { cam: c1, cam2: [34, 6.8, -178], look: l1, fov: 54, shadow: 60, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [46, 16, -140], cam2: [40, 18, -130], look: [0, 12, -TZ], fov: 54, shadow: 80, focus: [0, 10, -TZ] });
    sh(L(3), L(4), { cam: [22, 2, -82], cam2: [20, 3, -86], look: [0, -2, -TZ], fov: 52, shadow: 40, focus: [0, -2, -TZ] });
    sh(L(4), L(5), { cam: [60, 36, -30], cam2: [52, 40, -14], look: [0, 16, -84], fov: 56, shadow: 160, focus: [0, 18, -60] });
    sh(L(5), L(7), { cam: [70, 22, 40], cam2: [60, 20, 20], look: [0, 8, -10], fov: 56, shadow: 160, focus: [0, 8, 0] });
    sh(L(7), L(8), { cam: [40, 10, 0], cam2: [36, 10, -4], look: [0, 7, -2], fov: 52, shadow: 60, focus: [0, 7, 0] });
    sh(L(8), L(9), { cam: [14, 3, 22], cam2: [12, 3.4, 18], look: [0, 5, 10], fov: 50, shadow: 30, focus: [0, 5, 12] });
    sh(L(9), L(10), { cam: [V[0] + 6, V[1] + 18, V[2] + 34], cam2: [V[0] + 4, V[1] + 18, V[2] + 30], look: [V[0], V[1] + 18, V[2]], fov: 50, shadow: 40, focus: [V[0], V[1] + 18, V[2]], xray: true });
    sh(L(10), L(11), { cam: [46, 22, 176], cam2: [42, 21, 168], look: [0, 16, 100], fov: 56, shadow: 160, focus: [0, 10, TZ] });
    sh(L(11), L(12), { cam: [10, 9, -60], cam2: [8, 9.5, -40], look: [0, 8, 30], fov: 54, shadow: 60, focus: [0, 8, -20] });
    const cF = [42, 7, -206], lF = [0, 14, 0], aF = [36.5, 2.7, -184];
    sh(L(12), D + 1, { cam: cF, cam2: [48, 8, -204], look: lF, fov: 56, shadow: 160, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['four', 0, '4 KM ACROSS', 'p'], ['huge', 1, 'SHIPS NEED A HUGE GAP', 'n'], ['towers', 2, 'TWO GIANT TOWERS', 'n'], ['underwater', 3, 'CONCRETE SETS UNDERWATER', 'n'], ['thousand', 4, '36,000 WIRES PER CABLE', 'n'],
    ['hangers', 5, 'HANGERS HOLD THE DECK', 'n'], ['kilometres', 6, 'MAIN SPAN ~2 KM', 'ok'], ['twist', 7, 'WIND TWISTS & SWAYS', 'p'], ['truss', 8, 'OPEN STEEL TRUSS', 'ok'], ['pendulums', 9, 'PENDULUM DAMPERS', 'ok'],
    ['metre', 10, 'TOWERS MOVED ~1 M', 'p'], ['three', 11, 'WINDS ~290 KM/H', 'ok'], ['bridge', 12, 'AKASHI KAIKYO BRIDGE', 'ok']],
  pins: [],
}, AS);
