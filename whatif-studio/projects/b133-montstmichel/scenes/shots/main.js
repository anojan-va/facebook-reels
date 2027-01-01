// Mont-Saint-Michel (1 unit ~ 2 m). Rocky hill at the origin in a sandy bay (sand y=0), sea level WL(t) rises/falls with the tide.
// Silt dome around the hill grows (lines 3-4) and is scoured away (8-9). Causeway (+z) to the mainland (z>ML) is replaced by a bridge on legs (10).
// River channel through the mainland at x=RX with a dam (gates) at z=DZ; river level fills at high tide and is released at low tide.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['coast_sand_01', 'rock_wall_10', 'castle_wall_slates', 'stone_wall', 'castle_brick_07', 'leafy_grass', 'dirty_concrete', 'asphalt_02'], mod: ['shrub_03', 'boulder_01'] });
const ML = 250, RX = -60, RW = 14, DZ = 268, HI = 2.6, LO = -1.2;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.0, skyRadius: 330, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 40, radius: 340, tint: '#a89878' },
  build(W) {
    const r = rngf(133), rock = W.pbr('rock_wall_10', { rep: 6, tint: '#c8c0b0' }), slate = W.pbr('castle_wall_slates', { rep: 2, tint: '#5a6068' }), stone = W.pbr('stone_wall', { rep: 2, tint: '#b8b0a0' }), brick = W.pbr('castle_brick_07', { rep: 3, tint: '#a8a090' });
    const grass = flat(W.pbr('leafy_grass', { rep: 30, tint: '#7a9a5a' })), conc = W.pbr('dirty_concrete', { rep: 3 });
    // sea
    W.sea = W.add(W.pool(660, 660, '#34525a', 0.9, 40)); W.sea.position.set(0, HI, -60); W.sea.userData.flowDir = [0.02, -0.04];
    // silt dome + salt marsh
    W.siltM = new THREE.MeshStandardMaterial({ color: 0x9a8a6a, roughness: 0.95 }); W.silt = W.add(new THREE.Mesh(new THREE.CylinderGeometry(150, 200, 1, 72), W.siltM)); W.silt.receiveShadow = true;
    W.marsh = [...Array(14)].map(() => { const a = r() * 6.28, d = 60 + r() * 80; const m = new THREE.Mesh(new THREE.CircleGeometry(12 + r() * 14, 20), new THREE.MeshStandardMaterial({ color: 0x6a8a4a, roughness: 0.95 })); m.rotation.x = -Math.PI / 2; m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); W.add(m); return m; });
    // rock hill
    const hg = new THREE.LatheGeometry([[48, -2], [46, 0], [40, 6], [32, 16], [24, 28], [16, 38], [8, 43], [0.1, 44]].map(([x, y]) => new THREE.Vector2(x, y)), 64); const p = hg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x); const k = 1 + 0.08 * Math.sin(a * 5 + y * 0.2) + 0.05 * Math.sin(a * 11 - y * 0.5); p.setX(i, x * k); p.setZ(i, z * k); } hg.computeVertexNormals();
    W.hill = W.add(new THREE.Mesh(hg, rock)); W.hill.castShadow = W.hill.receiveShadow = true;
    // ramparts + town spiral
    for (let k = 0; k < 28; k++) { const a = 0.6 + k / 28 * 4.2, d = 45; const w = W.box(12, 6, 2.2, brick, Math.cos(a) * d, 3, Math.sin(a) * d, 0.2); w.rotation.y = -a + Math.PI / 2; W.add(w); if (k % 5 === 0) W.add(W.cyl(2.6, 2.8, 9, brick, Math.cos(a) * d, 4.5, Math.sin(a) * d, 14)); }
    for (let k = 0; k < 46; k++) { const a = 0.8 + k * 0.12, d = 40 - k * 0.45, y = 2 + k * 0.62; const hx = Math.cos(a) * d, hz = Math.sin(a) * d; const h = W.box(6, 7, 5, stone, hx, y + 3.5, hz, 0.1); h.rotation.y = -a; W.add(h);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(4.4, 3.5, 4), slate); rf.position.set(hx, y + 8.7, hz); rf.rotation.y = -a + Math.PI / 4; rf.scale.set(1, 1, 0.8); W.add(rf); }
    // abbey: merveille walls, church nave + transept, tower + spire + golden statue
    W.add(W.box(34, 20, 16, stone, -4, 40, -14, 0.3)); W.add(W.box(14, 16, 30, stone, 14, 40, 2, 0.3));
    W.add(W.box(34, 12, 11, stone, 0, 50, 0, 0.2)); const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 7.5, 34, 4, 1, false, Math.PI / 4), slate); roof.rotation.z = Math.PI / 2; roof.scale.set(1, 1, 0.75); roof.position.set(0, 57.5, 0); W.add(roof);
    W.add(W.box(9, 10, 22, stone, 6, 51, 0, 0.2)); W.add(W.box(8, 12, 8, stone, 6, 60, 0, 0.2)); const sp = new THREE.Mesh(new THREE.ConeGeometry(3.6, 22, 8), slate); sp.position.set(6, 77, 0); W.add(sp);
    W.add(W.sph(0.8, M(0xd8a83a, 0.25, 1), 6, 88.8, 0, 10)); W.add(W.cyl(0.35, 0.35, 1.8, M(0xd8a83a, 0.25, 1), 6, 90.2, 0, 8));
    for (let k = 0; k < 6; k++) W.add(W.box(1.2, 14, 1.6, stone, -14 + k * 6, 48, 5.6, 0.05));
    // mainland + river gap
    W.main = [W.box(280, 6, 90, grass, (RX - RW / 2) - 140, 3 - 0.5, ML + 45, 0.5), W.box(400, 6, 90, grass, (RX + RW / 2) + 200, 3 - 0.5, ML + 45, 0.5)].map(m => W.add(m));
    W.riverBed = W.add(W.box(RW, 1, 90, W.pbr('coast_sand_01', { rep: 4, tint: '#8a7a5a' }), RX, -1.5, ML + 90, 0.1));
    W.river = W.add(W.pool(RW, 86, '#3a5a5a', 0.9, 8)); W.river.position.set(RX, 1, ML + 44); W.river.userData.flowDir = [0, -0.05];
    // dam with gates
    W.dam = new THREE.Group(); W.add(W.dam); W.dam.add(W.box(RW + 8, 1.2, 6, conc, RX, 7.2, DZ, 0.05)); for (let k = 0; k <= 3; k++) W.dam.add(W.box(1.4, 9, 6, conc, RX - RW / 2 + k * RW / 3, 3, DZ, 0.05));
    W.gates = [0, 1, 2].map(k => { const gt = W.box(RW / 3 - 1.4, 5.5, 0.6, M(0x5a6a7a, 0.5, 0.6), RX - RW / 2 + (k + 0.5) * RW / 3, 1.5, DZ, 0.03); W.dam.add(gt); return gt; });
    W.inF = [0, 1, 2].map(k => W.add(W.flow([[RX - RW / 2 + (k + 0.5) * RW / 3, 2, DZ - 30], [RX - RW / 2 + (k + 0.5) * RW / 3, 2, DZ + 40]], '#8ad8ff', 0.5, 4)));
    W.outF = [...Array(7)].map((_, k) => { const a = -0.9 + k * 0.3; return W.add(W.flow([[RX, 1.2, DZ - 2], [RX, 1.2, ML - 20], [RX * 0.6 + Math.sin(a) * 60, 1.2, 110], [Math.sin(a) * 75, 1.2, Math.cos(a) * 60], [Math.sin(a) * 120, 1.2, -Math.cos(a) * 30]], '#bfe8ff', 0.5, 6)); });
    W.sandOut = W.smoke(0, 1.5, 60, 14, 16, 0xc8b898, 21); W.add(W.sandOut);
    // causeway and bridge on legs
    W.road = W.add(W.box(9, 5, ML - 38, W.pbr('asphalt_02', { rep: 8 }), 6, 2.0, (ML + 38) / 2, 0.2)); W.road.castShadow = true;
    W.bridge = new THREE.Group(); W.add(W.bridge); W.bridge.add(W.box(7, 0.8, ML - 30, W.pbr('dirty_concrete', { rep: 10, tint: '#c8c0b0' }), 6, 6.2, (ML + 30) / 2, 0.05));
    W.legs = []; for (let z = 46; z < ML; z += 14) [-1, 1].forEach(s => { const l = W.cyl(0.35, 0.35, 8, M(0x9a9a9a, 0.4, 0.6), 6 + s * 2.4, 1.8, z, 8); W.bridge.add(l); W.legs.push(l); });
    W.bridge.add(W.box(0.15, 1.1, ML - 30, M(0x8a8a8a, 0.35, 0.7), 2.6, 7.1, (ML + 30) / 2, 0.01)); W.bridge.add(W.box(0.15, 1.1, ML - 30, M(0x8a8a8a, 0.35, 0.7), 9.4, 7.1, (ML + 30) / 2, 0.01));
    W.underF = [...Array(5)].map((_, k) => W.add(W.flow([[-30, 1.5, 70 + k * 35], [40, 1.5, 70 + k * 35]], '#bfe8ff', 0.4, 4)));
    for (let i = 0; i < 18; i++) W.place(i % 3 ? 'shrub_03' : 'boulder_01', -200 + r() * 400, ML + 20 + r() * 60, 3 + r() * 4, r() * 6, 5);
    W.tideArrow = W.add(W.flow([[60, -1, 120], [60, 4, 120]], '#8ad8ff', 0.8, 0.5));
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    // tide
    let wl = lerp(LO, HI, 0.5 + 0.5 * Math.sin((t - LS[1]) * 1.4 - 1.57)); if (t < LS[1]) wl = 0.6; if (t > LS[2] - 0.5 && t < LS[3]) wl = HI;
    if (t > LS[3] && t < LS[5]) wl = HI; if (t > LS[5] && t < LS[7]) wl = 0.5; if (t > LS[7] && t < LS[8]) wl = lerp(0.5, HI, sm(pr(t, LS[7], LS[7] + 2))); if (t > LS[8] && t < LS[11]) wl = LO; if (t > LS[11]) wl = lerp(LO, HI + 0.4, sm(pr(t, LS[11], LS[11] + 2.5)));
    W.sea.position.y = wl; W.sea.visible = wl > -0.5; fl(W.tideArrow, t > LS[1] && t < LS[2], 1);
    // silt
    let h = 0.3; if (t > LS[3]) h = lerp(0.3, 4.2, sm(pr(t, LS[3] + 1, LS[5]))); if (t > LS[9]) h = lerp(4.2, 0.3, sm(pr(t, LS[9], LS[10] + 1)));
    W.silt.scale.y = h; W.silt.position.y = h / 2 - 0.05; const mk = t > LS[4] ? sm(pr(t, LS[4], LS[5])) * (t > LS[9] ? 1 - sm(pr(t, LS[9], LS[10])) : 1) : 0; W.marsh.forEach(m => { m.visible = mk > 0.02; m.position.y = h + 0.05; m.scale.setScalar(Math.max(0.01, mk)); });
    W.siltM.color.setRGB(lerp(0.34, 0.24, mk), lerp(0.29, 0.28, mk), lerp(0.2, 0.15, mk));
    // road built line 3, removed line 10
    const rb = t > LS[3] ? sm(pr(t, LS[3], LS[3] + 2.5)) : 0, rr = t > Wt('removes', 10) ? sm(pr(t, Wt('removes', 10), Wt('removes', 10) + 1.6)) : 0; W.road.visible = rb > 0.01 && rr < 0.99; W.road.scale.z = Math.max(0.01, rb); W.road.position.z = ML - (ML - 38) * rb / 2; W.road.position.y = 2.0 - 7 * rr;
    const bb = t > Wt('bridge', 10) ? sm(pr(t, Wt('bridge', 10), Wt('bridge', 10) + 2.5)) : 0; W.bridge.visible = bb > 0.01; W.bridge.scale.z = Math.max(0.01, bb); W.bridge.position.z = ML * (1 - bb);
    fl(W.underF[0], false); W.underF.forEach(f => fl(f, t > LS[10] + 4.5 && t < LS[11] + 1, 1.5));
    // dam + river
    const db = t > LS[6] ? sm(pr(t, LS[6], LS[6] + 2)) : 0; W.dam.visible = db > 0.01; W.dam.position.y = -10 * (1 - db);
    const open = (t > LS[7] + 0.3 && t < LS[8] - 0.3) || (t > LS[8] + 0.2 && t < LS[10]); W.gates.forEach(g => { g.position.y = lerp(g.position.y, open ? 7 : 1.5, 0.2); });
    let rw = 0.5; if (t > LS[7]) rw = lerp(0.5, 4.2, sm(pr(t, LS[7] + 0.5, LS[8]))); if (t > LS[8]) rw = lerp(4.2, 0.2, sm(pr(t, LS[8] + 0.3, LS[9] + 2))); W.river.position.y = rw;
    W.inF.forEach(f => fl(f, t > LS[7] + 0.5 && t < LS[8], 2)); W.outF.forEach(f => fl(f, t > LS[8] + 0.3 && t < LS[10], 4));
    W.sandOut.userData.update(t, t > LS[9] && t < LS[10] + 1 ? 1 : 0, 1.5);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [150, 45, 200], cam2: [130, 40, 180], look: [0, 30, 0], fov: 50, shadow: 160 });
    sh(L(1), L(2), { cam: [160, 30, 110], cam2: [150, 32, 100], look: [0, 10, 0], fov: 54, shadow: 160 });
    sh(L(2), L(3), { cam: [-170, 60, 160], cam2: [-150, 55, 150], look: [0, 20, 0], fov: 52, shadow: 160 });
    sh(L(3), L(4), { cam: [90, 60, 260], cam2: [70, 55, 230], look: [0, 10, 60], fov: 56, shadow: 200 });
    sh(L(4), L(5), { cam: [0, 220, 180], cam2: [0, 210, 160], look: [0, 0, 20], fov: 56, shadow: 240 });
    const c5 = [RX + 24, 7.9, ML + 18], a5 = inView(c5, [RX - 10, 10, ML - 60], 4.6, 5.5, 0.35);
    sh(L(5), L(6), { cam: c5, cam2: [RX + 23, 8, ML + 17.5], look: [RX - 10, 10, ML - 60], fov: 58, shadow: 20, focus: a5, robot: { at: a5, ry: face(a5, [0, 30, 0]), anim: 'Idle', seq: [[0.3, 'Yes']] } });
    sh(L(6), L(7), { cam: [RX + 30, 16, DZ - 30], cam2: [RX + 26, 16, DZ - 26], look: [RX, 4, DZ], fov: 54, shadow: 30 });
    sh(L(7), L(8), { cam: [RX + 34, 22, DZ - 24], cam2: [RX + 30, 24, DZ - 14], look: [RX, 2, DZ + 20], fov: 56, shadow: 40 });
    sh(L(8), L(9), { cam: [RX + 80, 50, DZ - 30], cam2: [RX + 90, 75, DZ - 50], look: [RX, 2, DZ - 40], look2: [RX + 20, 2, DZ - 130], fov: 58, shadow: 60 });
    sh(L(9), L(10), { cam: [120, 70, 150], cam2: [110, 65, 130], look: [0, 0, 20], fov: 56, shadow: 200 });
    sh(L(10), L(11), { cam: [60, 20, 180], cam2: [50, 22, 150], look: [6, 3, 90], look2: [6, 5, 60], fov: 56, shadow: 120 });
    sh(L(11), L(12), { cam: [-160, 40, 190], cam2: [-140, 42, 170], look: [0, 25, 0], fov: 52, shadow: 200 });
    const cF = [9.5, 8.6, 110], aF = [8.6, 6.6, 104.5];
    sh(L(12), D + 1, { cam: cF, cam2: [9.9, 8.8, 112], look: [0, 22, 0], fov: 62, shadow: 60, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['abbey', 0, 'AN ABBEY ON A ROCK', 'n'], ['tides', 1, 'HUGE TIDES', 'n'], ['island', 2, 'AN ISLAND AT HIGH TIDE', 'ok'], ['road', 3, 'A ROAD + PILED-UP SAND', 'p'], ['land', 4, 'TURNING INTO LAND', 'p'],
    ['sea', 5, 'BRING THE SEA BACK', 'n'], ['dam', 6, 'A DAM WITH GATES', 'n'], ['fills', 7, 'HIGH TIDE FILLS THE RIVER', 'n'], ['releases', 8, 'RELEASE IT ALL AT ONCE', 'n'], ['washes', 9, 'SAND WASHED OUT TO SEA', 'ok'],
    ['bridge', 10, 'A BRIDGE ON LEGS', 'ok'], ['surrounded', 11, 'AN ISLAND AGAIN', 'ok'], ['Mont-Saint-Michel', 12, 'MONT-SAINT-MICHEL', 'ok']],
  pins: [],
}, AS);
