// Great Belt suspension bridge at 1:10 (1 unit = 10 m). Strait along z, bridge along x. Towers at x=±TX (height TH), anchors at x=±AX on the island shores (|x|>SH).
// Deck at y=DY. Main cables follow cy(x). Hangers, deck sections lifted from a barge, cars + ferry for the final comparison.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough, ship, car } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['leafy_grass', 'dirty_concrete', 'asphalt_02', 'coast_sand_01', 'metal_plate'], mod: ['shrub_03', 'boulder_01'] });
const TX = 81, TH = 25.4, AX = 134, SH = 128, DY = 6.5, CZ = 1.45, LY = 2;
const cy = x => { const a = Math.abs(x); if (a <= TX) return 7.7 + (TH - 7.7) * (a / TX) ** 2; const u = (a - TX) / (AX - TX); return lerp(TH, 4.2, u) - 1.6 * Math.sin(Math.PI * u); };

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.0, skyRadius: 330, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 20, radius: 340, tint: '#8a806a' },
  build(W) {
    if (W.ground) W.ground.position.y = -3;
    const r = rngf(134), grass = flat(W.pbr('leafy_grass', { rep: 30, tint: '#7a9a5a' })), conc = W.pbr('dirty_concrete', { rep: 4, tint: '#d8d4cc' }), asph = W.pbr('asphalt_02', { rep: 30 }), steelG = M(0x9aa4ac, 0.4, 0.7), cableM = M(0x8a8e92, 0.35, 0.9);
    W.sea = W.add(W.pool(660, 660, '#3a5a6a', 0.9, 60)); W.sea.position.set(0, 0, 0); W.sea.userData.flowDir = [0, 0.03];
    [-1, 1].forEach(s => { W.add(W.box(210, LY + 3, 660, grass, s * (SH + 105), (LY - 3) / 2, 0, 1)); W.add(W.box(8, LY + 2.6, 660, W.pbr('coast_sand_01', { rep: 30 }), s * (SH - 2), (LY - 3) / 2 - 0.3, 0, 1)); });
    // towers
    W.towers = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * TX, 0, 0); W.add(g); g.add(W.box(5, 2.4, 8, conc, 0, 0.6, 0, 0.3));
      [-1, 1].forEach(q => { const leg = W.box(1.5, TH, 1.5, conc, 0, TH / 2, q * CZ, 0.15); leg.castShadow = true; g.add(leg); });
      [DY - 0.9, 16, TH - 0.6].forEach(y => g.add(W.box(1.3, 1.2, 2 * CZ, conc, 0, y, 0, 0.1))); [-1, 1].forEach(q => g.add(W.box(1.8, 0.8, 1.2, steelG, 0, TH + 0.3, q * CZ, 0.1))); return g; });
    // anchors
    W.anchors = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * AX, LY, 0); W.add(g); const a = W.box(12, 7, 9, conc, s * 2, 3.5, 0, 0.3); a.castShadow = true; g.add(a); const sl = W.box(8, 3, 9, conc, -s * 3, 5.5, 0, 0.2); sl.rotation.z = s * 0.35; g.add(sl); return g; });
    // cables: many segments so they can be spun progressively
    W.cableSegs = []; const N = 120; [-1, 1].forEach(q => { for (let i = 0; i < N; i++) { const x0 = -AX + i * 2 * AX / N, x1 = x0 + 2 * AX / N; const c = W.line([x0, cy(x0), q * CZ], [x1, cy(x1), q * CZ], 0.16, cableM); c.castShadow = true; W.add(c); W.cableSegs.push({ c, i }); } });
    W.spinner = [-1, 1].map(q => W.add(W.sph(0.5, glow(0xffd24a, 1.8), -AX, 4, q * CZ, 12)));
    // hangers
    W.hangers = []; [-1, 1].forEach(q => { for (let x = -AX + 4; x < AX - 3; x += 2.4) { if (Math.abs(Math.abs(x) - TX) < 1.5) continue; const top = cy(x); if (top - DY < 0.8) continue; const h = W.line([x, top, q * CZ], [x, DY + 0.5, q * CZ], 0.035, cableM); W.add(h); W.hangers.push({ h, x, top }); } });
    // deck sections
    W.secs = []; const SL = 6; for (let x = -AX + SL / 2; x < AX; x += SL) { const g = new THREE.Group(); g.position.set(x, DY, 0); W.add(g);
      const box = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, SL, 6, 1), steelG); box.rotation.z = Math.PI / 2; box.scale.set(0.5, 1, 1.75); g.add(box); g.add(W.box(SL, 0.08, 3.1, asph, 0, 0.47, 0, 0.005)); [-1, 1].forEach(q => g.add(W.box(SL, 0.18, 0.06, M(0xd8d8d8, 0.4, 0.5), 0, 0.6, q * 1.5, 0.005)));
      g.castShadow = true; W.secs.push({ g, x, ord: Math.abs(x) < TX ? Math.abs(x) / TX * 0.6 : 0.6 + (Math.abs(x) - TX) / (AX - TX) * 0.4 }); }
    // approach roads on land
    [-1, 1].forEach(s => { const rd = W.box(200, 0.3, 3.1, asph, s * (AX + 100), LY + 0.2, 0, 0.02); W.add(rd); const ramp = W.box(14, 0.3, 3.1, asph, s * (AX + 1), (DY + 0.5 + LY) / 2, 0, 0.02); ramp.rotation.z = -s * Math.atan2(DY + 0.5 - LY, 14); W.add(ramp); (W.ramps ||= []).push(ramp); });
    // barge + lifting section + crane ropes
    W.barge = W.add(W.box(9, 1, 4, M(0x3a3a3a, 0.6, 0.3), 0, 0.5, -6, 0.1)); W.lift = new THREE.Group(); W.add(W.lift); W.lift.add(W.box(6, 0.9, 3.1, steelG, 0, 0, 0, 0.1));
    W.ropes = [-1, 1].map(s => W.add(W.flow([[s * 2.4, cy(s * 2.4), 0], [s * 2.4, 1, 0]], '#ffd24a', 0.05, 0.3)));
    W.winch = [-1, 1].map(s => W.add(W.box(1.2, 0.9, 3.4, M(0xd8a82a, 0.4, 0.4), s * 2.4, DY + 0.9, 0, 0.05)));
    // ships
    W.bigShip = ship(W, { len: 24, seed: 3 }); W.add(W.bigShip); W.bigShip.rotation.y = Math.PI / 2;
    W.ferry = ship(W, { len: 10, hull: 0xe8e8e8, boxes: false, seed: 5 }); W.add(W.ferry); W.ferry.rotation.y = 0;
    W.cars = [...Array(10)].map((_, k) => { const c = car(W, [0xa8281e, 0x2a4a8a, 0xd8d8d8, 0x2a2a2a, 0xd8a82a][k % 5], 4.3); c.scale.setScalar(0.1); W.add(c); return c; });
    W.span = W.add(W.flow([[-TX, DY + 2, -3], [TX, DY + 2, -3]], '#ffd24a', 0.35, 0.4));
    for (let i = 0; i < 30; i++) W.place(i % 3 ? 'shrub_03' : 'boulder_01', (i % 2 ? 1 : -1) * (SH + 10 + r() * 150), -150 + r() * 300, 1.5 + r() * 2, r() * 6, LY);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const tk = t > LS[2] ? sm(pr(t, LS[2], LS[3] + 1)) : 0; W.towers.forEach(g => { g.visible = tk > 0.01; g.scale.y = Math.max(0.02, tk); });
    const ak = t > LS[4] ? sm(pr(t, LS[4], LS[4] + 2.5)) : 0; W.anchors.forEach(g => { g.visible = ak > 0.01; g.scale.y = Math.max(0.02, ak); });
    const ck = t > LS[5] ? pr(t, LS[5] + 0.5, LS[6] + 2.5) : 0; W.cableSegs.forEach(({ c, i }) => c.visible = i / 120 < ck); W.spinner.forEach(s => { const x = -AX + 2 * AX * ck; s.visible = ck > 0 && ck < 1; s.position.x = x; s.position.y = cy(x); });
    const hk = t > LS[7] ? pr(t, LS[7], LS[8]) : 0; W.hangers.forEach(({ h, x }) => { const o = Math.abs(x) / AX; h.visible = hk > o; h.scale.y = Math.min(1, Math.max(0.02, (hk - o) * 6)); });
    const sk = t > LS[8] + 3 ? pr(t, LS[8] + 3, LS[10]) : 0; W.secs.forEach(s => s.g.visible = sk > s.ord || t > LS[10]);
    const lk = pr(t, LS[8] + 0.5, LS[8] + 3.5); W.barge.visible = t > LS[8] - 0.2 && t < LS[9] + 1; W.barge.position.z = lerp(-40, 0, sm(pr(t, LS[8] - 0.2, LS[8] + 0.8)));
    W.lift.visible = t > LS[8] && t < LS[8] + 3.5; W.lift.position.set(0, lerp(1.45, DY, sm(lk)), W.barge.position.z); W.ropes.forEach(f => fl(f, W.lift.visible, 0.8)); W.winch.forEach(w => w.visible = t > LS[8] - 0.2 && t < LS[9] + 1);
    // ships
    W.bigShip.visible = t > LS[1] - 0.2 && t < LS[2]; W.bigShip.position.set(-6, 0, lerp(-70, 50, pr(t, LS[1] - 0.2, LS[2] + 0.5)));
    W.ferry.visible = t > LS[11] - 0.2 && t < LS[12]; W.ferry.position.set(lerp(-110, -60, pr(t, LS[11], LS[12] + 3)), 0, 60);
    W.cars.forEach((c, k) => { c.visible = t > LS[11] - 0.3; const dir = k % 2 ? 1 : -1, ph = ((t - LS[11]) * 0.05 + k * 0.1) % 1; const x = dir * lerp(-AX - 20, AX + 20, ph); c.position.set(x, (Math.abs(x) < AX ? DY + 0.52 : LY + 0.35), dir * -0.7); c.rotation.y = dir > 0 ? 0 : Math.PI; });
    W.ramps.forEach(m => m.visible = t > LS[9]); fl(W.span, t > LS[10] + 0.3 && t < LS[11], 0.6);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [-152, LY + 1.8, 14], a0 = inView(c0, [0, 6, 0], 5, LY, 0.45);
    sh(0, L(1), { cam: c0, cam2: [-151, LY + 2, 13.5], look: [0, 6, 0], fov: 58, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [50, 6, 55], cam2: [46, 7, 50], look: [-6, 5, 0], look2: [-6, 6, 10], fov: 60, shadow: 60 });
    sh(L(2), L(3), { cam: [-125, 10, 30], cam2: [-120, 14, 28], look: [-TX, 12, 0], look2: [0, 12, 0], fov: 58, shadow: 120 });
    sh(L(3), L(4), { cam: [TX + 10, 2, 14], cam2: [TX + 9, 2.2, 13], look: [TX, 18, 0], fov: 62, shadow: 30 });
    sh(L(4), L(5), { cam: [AX - 26, 10, 26], cam2: [AX - 22, 11, 24], look: [AX, 4, 0], fov: 56, shadow: 40 });
    sh(L(5), L(6), { cam: [-AX - 12, 14, 18], cam2: [-AX - 10, 18, 16], look: [-TX, 18, 0], look2: [-40, 16, 0], fov: 58, shadow: 80 });
    sh(L(6), L(7), { cam: [-AX - 24, 34, 44], cam2: [-AX - 18, 36, 40], look: [30, 10, 0], fov: 60, shadow: 200 });
    sh(L(7), L(8), { cam: [TX - 40, DY + 4, 22], cam2: [TX - 45, DY + 5, 20], look: [TX - 20, 12, 0], fov: 58, shadow: 50 });
    sh(L(8), L(9), { cam: [16, 4, -28], cam2: [14, 7, -24], look: [0, 3, -4], look2: [0, 6, 0], fov: 58, shadow: 40 });
    sh(L(9), L(10), { cam: [-AX - 16, 20, 30], cam2: [-AX - 10, 24, 26], look: [0, 8, 0], fov: 58, shadow: 120 });
    sh(L(10), L(11), { cam: [-TX - 30, 40, 44], cam2: [-TX - 26, 42, 40], look: [TX * 0.6, 6, 0], fov: 62, shadow: 160 });
    sh(L(11), L(12), { cam: [30, DY + 3, 12], cam2: [24, DY + 3.5, 10], look: [0, DY + 1, 0], look2: [-60, DY, 30], fov: 58, shadow: 40 });
    const cF = [AX + 22, LY + 1.8, 30], aF = inView(cF, [0, 12, 0], 4.5, LY, -0.9);
    sh(L(12), D + 1, { cam: cF, cam2: [AX + 23, LY + 2, 31], look: [0, 12, 0], fov: 58, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['islands', 0, 'TWO ISLANDS, ONE STRAIT', 'n'], ['ships', 1, 'BIG SHIPS PASS UNDER', 'p'], ['towers', 2, 'TWO CONCRETE TOWERS', 'n'], ['fifty', 3, '254 M TALL', 'ok'], ['anchor', 4, 'ANCHOR BLOCKS', 'n'],
    ['cables', 5, 'SPUN FROM STEEL WIRES', 'n'], ['anchor', 6, 'ANCHOR-TOWER-TOWER-ANCHOR', 'n'], ['ropes', 7, 'HANGER ROPES', 'n'], ['cranes', 8, 'SECTIONS LIFTED UP', 'n'], ['complete', 9, 'ROAD COMPLETE', 'ok'],
    ['kilometres', 10, '1.6 KM MAIN SPAN', 'ok'], ['ten', 11, '10 MIN INSTEAD OF AN HOUR', 'ok'], ['Great', 12, 'GREAT BELT BRIDGE', 'ok']],
  pins: [],
}, AS);
