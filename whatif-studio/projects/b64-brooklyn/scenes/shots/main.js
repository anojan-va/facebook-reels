// Brooklyn Bridge — photoreal Three.js build reel. River runs along z, banks at |x|>125. Gothic stone towers at x=±80 (top 47),
// deck at y=18, 4 cables (z ±12, ±3.5), suspenders + diagonal stays, anchorages at x=±132. Caisson cut-section lab at V (xray).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['sandstone_blocks_08', 'red_brick_03', 'brick_wall_02', 'castle_brick_07', 'weathered_brown_planks', 'dirty_concrete', 'asphalt_02', 'rusty_metal_02', 'wood_planks_grey'], mod: ['barrel_03', 'wooden_crate_01'] });
const TX = 80, TT = 47, DY = 18, V = [0, 0, 700], CZ = [-12, -3.5, 3.5, 12];
const cy = x => { const a = Math.abs(x); return a <= TX ? 21 + 25 * (x / TX) ** 2 : lerp(46, 21, (a - TX) / 52); };
const archShape = (w, h, x0, y0, s) => { s.moveTo(x0 - w / 2, y0); s.lineTo(x0 + w / 2, y0); s.lineTo(x0 + w / 2, y0 + h * 0.6); s.quadraticCurveTo(x0 + w / 2, y0 + h * 0.92, x0, y0 + h); s.quadraticCurveTo(x0 - w / 2, y0 + h * 0.92, x0 - w / 2, y0 + h * 0.6); s.closePath(); return s; };

reel({
  env: { hdri: 'farmland_overcast', sunI: 3.0, envI: 1.2 }, ground: { tex: 'dirty_concrete', radius: 2 },
  build(W) {
    const r = rngf(64); W.ground.position.y = -60;
    const stoneM = W.pbr('sandstone_blocks_08', { rep: 0.35, tint: '#d8c8b0' }), wood = W.pbr('weathered_brown_planks', { rep: 1 }), conc = W.pbr('dirty_concrete', { rep: 1 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x5a5c5e, metalness: 0.7, roughness: 0.45 }), cableM = new THREE.MeshStandardMaterial({ color: 0x8a8a84, metalness: 0.6, roughness: 0.4 });
    // river + banks + city
    W.river = new THREE.Mesh(new THREE.PlaneGeometry(250, 900), W.waterM('#4a6a72', 0.95, 18)); W.river.rotation.x = -Math.PI / 2; W.add(W.river);
    [-1, 1].forEach(s => { W.add(W.box(500, 5, 900, conc, s * 375, -0.5, 0, 0.02)); W.add(W.box(2, 3, 900, wood, s * 125.5, 0.5, 0, 0.01)); });
    const bm = ['red_brick_03', 'brick_wall_02', 'castle_brick_07'].map(k => W.pbr(k, { rep: 0.5 }));
    for (let i = 0; i < 140; i++) { const s = i % 2 ? 1 : -1, x = s * (150 + r() * 160), z = -260 + r() * 520; if (Math.abs(z) < 22 && Math.abs(x) < 200) continue; const h = 8 + r() * 26, w = 10 + r() * 14, d = 10 + r() * 14; W.add(W.box(w, h, d, bm[i % 3], x, 2 + h / 2, z, 0.02)); }
    // towers (gothic arches) — shape in (z,y), extruded along x
    const towerGeo = () => { const s = new THREE.Shape(); s.moveTo(-15, 0); s.lineTo(15, 0); s.lineTo(15, 50); s.lineTo(-15, 50); s.closePath(); [-7, 7].forEach(zc => { const p = new THREE.Path(); archShape(8, 21, zc, DY + 3, p); s.holes.push(p); }); const g = new THREE.ExtrudeGeometry(s, { depth: 10, bevelEnabled: false }); metreUV(g); return g; };
    W.towers = [-TX, TX].map(x => { const g = new THREE.Group(); g.position.set(x, -3, 0); W.add(g); const m = new THREE.Mesh(towerGeo(), stoneM); m.rotation.y = Math.PI / 2; m.position.x = -5; m.castShadow = m.receiveShadow = true; g.add(m); g.add(W.box(11.5, 1.6, 31.5, stoneM, 0, 50.8, 0, 0.01)); g.add(W.box(12, 2, 32, stoneM, 0, 1, 0, 0.01)); return g; });
    W.ghosts = W.towers.map(g => { const c = g.clone(); c.traverse(o => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0xff9a5a, transparent: true, opacity: 0.4, depthWrite: false }); }); W.add(c); return c; });
    // anchorages
    W.anch = [-1, 1].map(s => W.add(W.box(24, 24, 36, stoneM, s * 140, 12, 0, 0.02)));
    // deck
    W.deck = new THREE.Group(); W.add(W.deck); W.deck.add(W.box(280, 1.2, 27, W.pbr('asphalt_02', { rep: 1 }), 0, DY, 0, 0.01)); [-13, -3, 3, 13].forEach(z => W.deck.add(W.box(280, 2.4, 0.4, steel, 0, DY - 1.4, z, 0.005)));
    for (let x = -138; x <= 138; x += 4) W.deck.add(W.box(0.3, 2.4, 27, steel, x, DY - 1.4, 0, 0.002));
    // cables (tubes revealed with drawRange)
    W.cables = CZ.map(z => { const pts = []; for (let x = -134; x <= 134; x += 2) pts.push([x, cy(x), z]); const m = W.add(W.tube(pts, 0.42, cableM)); m.userData.n = m.geometry.index.count; return m; });
    W.wheel = W.add(W.cyl(1.4, 1.4, 0.4, steel, 0, 0, 0, 24)); W.wheel.rotation.x = Math.PI / 2;
    W.susp = new THREE.Group(); W.add(W.susp); CZ.forEach(z => { for (let x = -128; x <= 128; x += 4) { if (Math.abs(Math.abs(x) - TX) < 6) continue; const y = cy(x); if (y - DY < 1.5) continue; W.susp.add(W.line(new THREE.Vector3(x, y, z), new THREE.Vector3(x, DY + 0.6, z), 0.07, cableM)); } });
    W.stays = new THREE.Group(); W.add(W.stays); [-TX, TX].forEach(tx => [-1, 1].forEach(dir => [-12, 12].forEach(z => { for (let k = 1; k <= 6; k++) W.stays.add(W.line(new THREE.Vector3(tx + dir * 5, 44, z), new THREE.Vector3(tx + dir * (5 + k * 7), DY + 0.6, z), 0.09, cableM)); })));
    // boats
    const boat = (L, col) => { const g = new THREE.Group(); g.add(W.box(L, 2, L * 0.3, new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }), 0, 0.6, 0, 0.01), W.box(L * 0.5, 2.2, L * 0.24, new THREE.MeshStandardMaterial({ color: 0xe8e0d0 }), 0, 2.7, 0, 0.01), W.cyl(0.6, 0.6, 3, new THREE.MeshStandardMaterial({ color: 0x2a2a2a }), 0, 5, 0, 10)); W.add(g); return g; };
    W.ferries = [[-40, 0x7a2a1a], [30, 0x1a3a5a], [95, 0x2a4a2a], [-110, 0x5a3a1a]].map(([z, c], i) => { const b = boat(16, c); b.userData = { z, ph: i * 0.27 }; return b; });
    W.ship = new THREE.Group(); W.add(W.ship); W.ship.add(W.box(9, 4, 40, new THREE.MeshStandardMaterial({ color: 0x2a1e16 }), 0, 1, 0, 0.01)); [-12, 0, 12].forEach(z => { W.ship.add(W.cyl(0.35, 0.45, 26, new THREE.MeshStandardMaterial({ color: 0x5a4028 }), 0, 15, z, 8)); [8, 14, 20].forEach((y, k) => W.ship.add(W.box(9 - k * 2, 4.4, 0.15, new THREE.MeshStandardMaterial({ color: 0xf0e8d8, side: THREE.DoubleSide }), 0, y, z + 0.4, 0.002))); });
    // ---- caisson lab ----
    W.lab = new THREE.Group(); W.lab.position.set(...V); W.add(W.lab); const LB = W.lab;
    LB.add(W.box(70, 12, 6, new THREE.MeshStandardMaterial({ color: 0x3a6a8a, transparent: true, opacity: 0.55, depthWrite: false }), 0, -6, -4, 0.001));
    LB.add(W.box(70, 13, 6, new THREE.MeshStandardMaterial({ color: 0x5a4430, roughness: 1 }), 0, -18.5, -4, 0.001)); LB.add(W.box(70, 8, 6, new THREE.MeshStandardMaterial({ color: 0x6a6a68, roughness: 1 }), 0, -29, -4, 0.001));
    const CG = W.CG = new THREE.Group(); LB.add(CG);
    CG.add(W.box(30, 3, 4, wood, 0, 7.5, -1.5, 0.01)); [-1, 1].forEach(s => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(s * 0.4, 0); sh.lineTo(s * 2.2, 6); sh.lineTo(0, 6); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }), wood); m.position.set(s * 15 - s * 2.2, 0, -3.5); CG.add(m); });
    W.chWater = W.box(25.6, 6, 3.6, new THREE.MeshStandardMaterial({ color: 0x3a7aa0, transparent: true, opacity: 0.7 }), 0, 3, -1.5, 0.001); CG.add(W.chWater);
    W.air = W.box(25.6, 6, 3.6, new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.25, depthWrite: false }), 0, 3, -1.6, 0.001); CG.add(W.air);
    W.concrete = W.box(25.8, 6, 3.7, W.pbr('dirty_concrete', { rep: 1 }), 0, 3, -1.45, 0.001); CG.add(W.concrete);
    W.shaft = W.cyl(0.9, 0.9, 40, steel, -7, 28, -0.2, 16); CG.add(W.shaft);
    W.stones = []; for (let k = 0; k < 14; k++) { const m = W.box(28 - (k > 6 ? 4 : 0), 2, 4, stoneM, 0, 10 + k * 2, -1.5, 0.01); CG.add(m); W.stones.push(m); }
    W.workers = [-10, -5, 0, 5, 10].map((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, -0.4); g.add(W.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.1, 3, 8), new THREE.MeshStandardMaterial({ color: 0x4a5a7a })))); g.children[0].position.y = 1.0; g.add(W.sph(0.3, new THREE.MeshStandardMaterial({ color: 0xd8b088 }), 0, 2.1, 0)); g.add(W.box(0.1, 1.4, 0.1, wood, 0.5, 1.3, 0, 0.001)); g.userData.ph = i * 0.7; CG.add(g); return g; });
    W.bendsW = new THREE.Group(); W.bendsW.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.1, 3, 8), new THREE.MeshStandardMaterial({ color: 0x4a5a7a, emissive: 0x000000 }))); CG.add(W.bendsW);
    W.airF = [W.flow([[-7, 30, 0.8], [-7, 15, 0.8], [-7, 7, 0.8], [-3, 3, 0.8], [6, 2, 0.8]], '#ffffff', 0.15, 5)]; W.airF.forEach(f => CG.add(f));
    W.pushF = [-12, 12].map(x => { const f = W.flow([[x * 0.6, 5, 0.6], [x, 1, 0.6], [x * 1.3, -0.6, 0.6], [x * 1.6, -1, 0.6]], '#6ac8ff', 0.15, 3); CG.add(f); return f; });
    W.mud = [...Array(18)].map((_, i) => { const m = W.box(0.5, 0.4, 0.5, new THREE.MeshStandardMaterial({ color: 0x4a3420 }), 0, 0, 0, 0.001); m.userData.ph = i / 18; CG.add(m); return m; });
    W.labT = W.box(10, 1, 4, stoneM, 0, 0, -1.5, 0.01); LB.add(W.labT);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.lab.visible = !!s.xray; W.river.visible = !s.xray;
    // boats
    W.ferries.forEach(b => { const u = b.userData, f = (t * 0.035 + u.ph) % 1; b.visible = t < LS[2]; b.position.set(lerp(-112, 112, f), 0, u.z); b.rotation.y = 0; });
    const sf = pr(t, LS[1] - 0.5, LS[2] + 1); W.ship.visible = t > LS[1] - 0.5 && t < LS[2] + 0.5; W.ship.position.set(-10, 0, lerp(-90, 60, sf));
    // towers
    const gOn = t > Wt('towers', 2) - 0.4 && t < LS[3]; W.ghosts.forEach(g => g.visible = gOn);
    const tk = eo(pr(t, Wt('rises', 7) - 0.5, LS[8] - 0.3)); W.towers.forEach(g => { g.visible = t > LS[8] - 0.3; g.scale.y = 1; });
    W.anch.forEach(a => a.visible = t > LS[9] - 0.5);
    // cables
    const ck = pr(t, Wt('spins', 9) - 0.5, LS[10] - 0.3); W.cables.forEach((m, i) => { m.visible = t > LS[9] - 0.3; m.geometry.setDrawRange(0, Math.floor(m.userData.n * Math.min(1, ck * (i < 2 ? 1 : 1)) / 6) * 6); });
    W.wheel.visible = t > LS[9] && ck < 1; const wx = lerp(-134, 134, ck % 1); W.wheel.position.set(wx, cy(wx) + 1.2, -12);
    W.deck.visible = t > LS[10] - 0.3; W.susp.visible = t > Wt('ropes', 10) - 0.4; W.stays.visible = t > Wt('diagonal', 10) - 0.3;
    // caisson lab
    if (s.xray) {
      const d1 = eo(pr(t, LS[3] + 0.5, LS[4] - 0.5)), d2 = sm(pr(t, Wt('weight', 6) - 0.5, LS[7] - 0.3)); W.CG.position.y = lerp(4, -12, d1) - 10 * d2;
      const wo = sm(pr(t, LS[4] + 0.2, LS[5] - 0.3)); W.chWater.visible = wo < 0.99; W.chWater.scale.y = Math.max(0.01, 1 - wo); W.chWater.position.y = 3 * (1 - wo); W.air.visible = t > LS[4]; W.airF.forEach(f => fl(f, t > LS[4] && t < LS[7], 3)); W.pushF.forEach(f => fl(f, t > LS[4] + 0.3 && t < LS[5], 2));
      W.shaft.visible = t > LS[4] - 0.3;
      const nS = t < LS[6] ? 1 : Math.min(14, 1 + Math.floor(pr(t, LS[6], LS[7] + 4) * 14)); W.stones.forEach((m, k) => m.visible = k < nS);
      const dig = t > LS[5] - 0.3 && t < Wt('concrete', 7); W.workers.forEach(g => { g.visible = dig; g.rotation.z = Math.sin(t * 4 + g.userData.ph) * 0.25; });
      W.mud.forEach(m => { const f = (t * 0.5 + m.userData.ph) % 1; m.visible = dig && t > LS[5]; const side = m.userData.ph < 0.5 ? -1 : 1; m.position.set(f < 0.5 ? lerp(side * 12, -7, f * 2) : -7, f < 0.5 ? 0.4 : lerp(1, 36, (f - 0.5) * 2), -0.2); });
      const ck2 = sm(pr(t, Wt('concrete', 7) - 0.3, Wt('concrete', 7) + 1.5)); W.concrete.visible = ck2 > 0.01; W.concrete.scale.y = Math.max(0.01, ck2); W.concrete.position.y = 3 * ck2;
      const bk = pr(t, LS[8] + 0.3, LS[8] + 2.6); W.bendsW.visible = t > LS[8] && t < LS[9]; W.bendsW.position.set(-7, lerp(2, 36, eo(bk)), -0.2); W.bendsW.children[0].material.emissive.setHex(bk > 0.7 ? 0xaa1a1a : 0x000000);
    }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [60, 45, 230], cam2: [50, 40, 210], look: [0, 0, 0], fov: 54, shadow: 200, focus: [0, 0, 0] });
    sh(L(1), L(2), { cam: [150, 7, 55], cam2: [146, 6.5, 50], look: [60, 12, 0], fov: 52, shadow: 120, focus: [132, 2, 40], robot: { at: [132, 2, 40], ry: -1.6, anim: 'Idle' } });
    sh(L(2), L(3), { cam: [190, 30, 70], cam2: [180, 28, 64], look: [-20, 22, 0], fov: 54, shadow: 200, focus: [0, 20, 0] });
    sh(L(3), L(5), { cam: [V[0] + 6, V[1] - 2, V[2] + 66], cam2: [V[0] + 3, V[1] - 4, V[2] + 60], look: [V[0], V[1] - 5, V[2]], fov: 54, shadow: 60, focus: [V[0], V[1] - 6, V[2]], xray: true });
    sh(L(5), L(7), { cam: [V[0] + 4, V[1] - 9, V[2] + 40], cam2: [V[0] + 1, V[1] - 11, V[2] + 36], look: [V[0], V[1] - 11, V[2]], fov: 52, shadow: 50, focus: [V[0], V[1] - 14, V[2]], xray: true });
    sh(L(7), L(9), { cam: [V[0] - 8, V[1] + 2, V[2] + 70], cam2: [V[0] - 4, V[1], V[2] + 64], look: [V[0] - 3, V[1] - 3, V[2]], fov: 54, shadow: 60, focus: [V[0] - 3, V[1] - 5, V[2]], xray: true });
    sh(L(9), L(10), { cam: [-190, 55, 75], cam2: [-180, 52, 68], look: [20, 28, 0], fov: 54, shadow: 220, focus: [0, 30, 0] });
    sh(L(10), L(11), { cam: [40, 30, 62], cam2: [34, 28, 56], look: [0, 22, 0], fov: 54, shadow: 120, focus: [0, 20, 0] });
    sh(L(11), L(12), { cam: [-110, 32, 240], cam2: [-100, 30, 225], look: [0, 22, 0], fov: 52, shadow: 300, focus: [0, 20, 0] });
    sh(L(12), D + 1, { cam: [14, 25, 34], cam2: [10, 27, 40], look: [62, 28, 0], fov: 54, shadow: 100, focus: [40, DY + 0.6, 9], robot: { at: [40, DY + 0.6, 9], ry: -0.7, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['ferries', 0, 'FERRIES CAN\'T KEEP UP', 'p'], ['ships', 1, 'SHIPS MUST PASS UNDER', 'n'], ['towers', 2, 'TWO TOWERS IN THE RIVER', 'n'], ['riverbed', 2, 'BUILD ON A RIVERBED?', 'p'], ['box', 3, 'CAISSON: BOX WITH NO BOTTOM', 'n'],
    ['air', 4, 'COMPRESSED AIR PUSHES WATER OUT', 'ok'], ['dig', 5, 'DIG UNDER THE EDGES', 'n'], ['stone', 6, 'STONE WEIGHT SINKS IT', 'n'], ['concrete', 7, 'FILLED WITH CONCRETE', 'ok'], ['bends', 8, 'THE BENDS', 'p'], ['cables', 9, 'FOUR STEEL WIRE CABLES', 'n'],
    ['ropes', 10, 'HANGERS', 'n'], ['diagonal', 10, 'DIAGONAL STAYS', 'ok'], ['longest', 11, 'LONGEST SUSPENSION BRIDGE', 'ok'], ['brooklyn', 12, 'BROOKLYN BRIDGE', 'ok']],
  pins: [],
}, AS);
