// Dutch windmill + polder — photoreal Three.js build reel. Polder land at y=0 (z > -29), ring dike along z=-32 (top y 3.2), sea beyond at y 1.8.
// Raised drainage canal on the inside of the dike (z -26.5, water y 1.5) runs to a sluice at x=-60. Ditches run along z into the canal.
// Main mill at M; its scoop wheel at WH lifts ditch water into the canal. Wind from -z (sea side); the cap turns to face it.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'alps_field'], tex: ['leafy_grass', 'forest_ground_04', 'red_brick_03', 'wood_planks_grey', 'brown_planks_05', 'weathered_brown_planks'], mod: ['shrub_03', 'grass_medium_01', 'wooden_barrels_01', 'dead_tree_trunk_02'] });
const M = [8, 0, -21], WH = [12.2, 1.0, -23.6], DX = [-36, -22, 8, 24, 40], cl = x => Math.max(0, Math.min(1, x));
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.2, envI: 1.0 }, ground: { tex: 'leafy_grass', rep: 5, radius: 300, tint: '#c8d0b0' },
  build(W) {
    const r = rngf(89);
    const grass = W.pbr('leafy_grass', { rep: 3 }), mud = W.pbr('forest_ground_04', { rep: 3, tint: '#8a7a5a' });
    // sea + dike
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(800, 400), W.waterM('#3a5a6a', 0.95, 50)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.set(0, 1.8, -235); W.add(W.sea);
    W.add(W.box(800, 1.6, 400, mud, 0, 0.8, -236, 0.1));
    const dk = new THREE.Shape(); dk.moveTo(-6, 0); dk.lineTo(6, 0); dk.lineTo(2, 3.2); dk.lineTo(-2, 3.2); dk.closePath();
    W.dike = new THREE.Mesh(new THREE.ExtrudeGeometry(dk, { depth: 400, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: grass.map, normalMap: grass.normalMap, roughness: 0.95, color: 0xb8c8a0 })); W.dike.rotation.y = Math.PI / 2; W.dike.position.set(-200, 0, -32); W.dike.castShadow = W.dike.receiveShadow = true; W.add(W.dike);
    // raised canal
    W.canalBank = W.box(400, 1.5, 4.6, mud, 0, 0.75, -26.5, 0.05); W.add(W.canalBank); [-1, 1].forEach(s => W.add(W.box(400, 0.5, 0.5, grass, 0, 1.75, -26.5 + s * 2.3, 0.05)));
    W.canal = new THREE.Mesh(new THREE.PlaneGeometry(400, 4.1), W.waterM('#3a5a5a', 0.94, 30)); W.canal.rotation.x = -Math.PI / 2; W.canal.position.set(0, 1.6, -26.5); W.add(W.canal);
    // marsh water over the land, ditches
    W.marsh = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), W.waterM('#4a5a48', 0.75, 30)); W.marsh.rotation.x = -Math.PI / 2; W.marsh.position.set(0, 0.07, 106); W.marsh.material.transparent = true; W.add(W.marsh);
    W.reeds = []; for (let i = 0; i < 70; i++) { const o = W.place('grass_medium_01', (r() - 0.5) * 120, -20 + r() * 80, 1.2 + r(), r() * 6); W.reeds.push(o); }
    W.ditch = DX.map(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 120), W.waterM('#2a3a38', 0.95, 8)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.09, 36); W.add(m); return m; });
    W.ditchBed = DX.map(x => { const m = W.box(2.2, 0.06, 120, new THREE.MeshStandardMaterial({ color: 0x4a3e2a, roughness: 1 }), x, 0.04, 36, 0.001); W.add(m); return m; });
    W.cross = new THREE.Mesh(new THREE.PlaneGeometry(90, 1.8), W.waterM('#2a3a38', 0.95, 8)); W.cross.rotation.x = -Math.PI / 2; W.cross.position.set(2, 0.09, -23.2); W.add(W.cross);
    // farm fields (appear at the end)
    W.fields = [...Array(8)].map((_, i) => { const m = W.patch(i % 2 ? 'leafy_grass' : 'forest_ground_04', 7, -40 + (i % 4) * 26 + 5, 6 + Math.floor(i / 4) * 22, { rep: 2, tint: i % 2 ? '#a8c070' : '#b0a070', layer: 1 }); return m; });
    // ---- windmill builder ----
    const brick = W.pbr('red_brick_03', { rep: 1 }), thatch = W.pbr('weathered_brown_planks', { rep: 1, tint: '#6a5a48' }), wood = W.pbr('wood_planks_grey', { rep: 1 });
    W.tMat = new THREE.MeshStandardMaterial({ map: thatch.map, normalMap: thatch.normalMap, roughness: 0.95, color: 0x8a7a68, transparent: true, opacity: 1 });
    const canvasM = new THREE.MeshStandardMaterial({ color: 0xe8e0c8, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
    const mill = (x, z, s, main) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); W.add(g);
      const base = W.cyl(3.2, 3.5, 3, brick, 0, 1.5, 0, 8); g.add(base); const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 3.0, 8.4, 8), W.tMat); tw.position.y = 7.2; tw.castShadow = true; g.add(tw);
      g.add(W.box(1.1, 2.0, 0.1, new THREE.MeshStandardMaterial({ color: 0x2a5a3a }), 0, 1.0, 3.35, 0.02)); g.add(new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.12, 6, 8), wood)).position.y = 3.05; g.children[g.children.length - 1].rotation.x = Math.PI / 2;
      const cap = new THREE.Group(); cap.position.y = 11.4; g.add(cap); const cb = W.cyl(2.0, 2.0, 3.6, thatch, 0, 0, 0, 16); cb.rotation.x = Math.PI / 2; cb.scale.set(1, 1, 0.75); cap.add(cb); cap.add(W.box(3.8, 1.0, 3.6, thatch, 0, -0.5, 0, 0.05));
      const hub = new THREE.Group(); hub.position.set(0, 0.2, -2.2); cap.add(hub); hub.add(W.cyl(0.35, 0.35, 0.8, wood, 0, 0, 0, 12)); hub.children[0].rotation.x = Math.PI / 2;
      for (let k = 0; k < 4; k++) { const arm = new THREE.Group(); arm.rotation.z = k * Math.PI / 2; hub.add(arm); arm.add(W.box(0.28, 10, 0.28, wood, 0, 5, -0.4, 0.02));
        const lat = new THREE.Group(); lat.position.set(0.75, 5.8, -0.45); arm.add(lat); [-0.55, 0.65].forEach(dx => lat.add(W.box(0.08, 8, 0.08, wood, dx, 0, 0, 0.005))); for (let j = 0; j < 12; j++) lat.add(W.box(1.3, 0.06, 0.06, wood, 0.05, -3.9 + j * 0.7, 0, 0.003));
        const cv = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 7.6), canvasM); cv.position.set(0.05, 0, -0.04); lat.add(cv); }
      // tail pole to turn the cap
      const tp = W.box(0.18, 0.18, 8, wood, 0, -3.6, 4.6, 0.01); tp.rotation.x = -0.75; cap.add(tp);
      if (main) { const sh = W.cyl(0.22, 0.22, 10.4, new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.7 }), 0, 6.1, 0, 12); g.add(sh); W.shaft = sh;
        W.gearT = W.cyl(1.2, 1.2, 0.3, new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.6 }), 0, 0, -1.0, 24); W.gearT.rotation.x = Math.PI / 2; cap.add(W.gearT);
        W.gearW = W.cyl(0.8, 0.8, 0.3, new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.6 }), 0, 10.6, 0, 16); g.add(W.gearW);
        W.gearB = W.cyl(1.1, 1.1, 0.3, new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.6 }), 0, 1.0, 0, 20); g.add(W.gearB);
        W.teeth = [W.gearT, W.gearW, W.gearB].map(gm => { const tg = new THREE.Group(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; tg.add(W.box(0.16, 0.4, 0.16, new THREE.MeshStandardMaterial({ color: 0xc8a070 }), Math.cos(a) * gm.geometry.parameters.radiusTop, 0, Math.sin(a) * gm.geometry.parameters.radiusTop, 0.005)); } gm.add(tg); return tg; });
        W.axle = W.cyl(0.18, 0.18, 4.6, new THREE.MeshStandardMaterial({ color: 0x6a4a2a }), 0, 0, 0, 10); W.axle.rotation.z = Math.PI / 2; W.axle.position.set(2.2, 1.0, -2.6); g.add(W.axle); }
      return { g, cap, hub, tw, base }; };
    W.m = mill(M[0], M[2], 1, true); W.others = [[-28, -21], [-46, -20.6], [32, -21.2], [52, -20.8]].map(([x, z]) => mill(x, z, 0.92, false));
    // scoop wheel (axis along x)
    W.wheel = new THREE.Group(); W.wheel.position.set(...WH); W.add(W.wheel); const wm = W.pbr('brown_planks_05', { rep: 1 });
    W.wheel.add(W.cyl(0.4, 0.4, 0.7, wm, 0, 0, 0, 12)); W.wheel.children[0].rotation.z = Math.PI / 2; for (let i = 0; i < 12; i++) { const p = new THREE.Group(); p.rotation.x = i * Math.PI / 6; p.add(W.box(0.6, 2.1, 0.08, wm, 0, 1.15, 0, 0.01)); W.wheel.add(p); }
    W.add(W.box(0.4, 2.4, 3.6, wm, WH[0] - 0.55, 0.9, WH[2] - 0.4, 0.02)); 
    W.lift = [0, 1].map(i => W.add(W.flow([[WH[0] + (i - 0.5) * 0.3, 0.1, WH[2] + 1.6], [WH[0] + (i - 0.5) * 0.3, 0.3, WH[2] + 0.6], [WH[0] + (i - 0.5) * 0.3, 1.2, WH[2] - 1.2], [WH[0] + (i - 0.5) * 0.3, 1.65, WH[2] - 2.6]], '#9fd4ff', 0.12, 3)));
    W.ditchF = DX.map(x => W.add(W.flow([[x, 0.15, 60], [x, 0.15, 20], [x, 0.15, -22.6]], '#8ac0d8', 0.12, 8)));
    W.crossF = W.add(W.flow([[-40, 0.15, -23.2], [0, 0.15, -23.2], [WH[0], 0.15, -23.2]], '#8ac0d8', 0.12, 8));
    W.canalF = [-0.8, 0.8].map(dz => W.add(W.flow([[60, 1.7, -26.5 + dz], [0, 1.7, -26.5 + dz], [-58, 1.7, -26.5 + dz], [-62, 3.4, -30], [-64, 2.0, -38]], '#9fd4ff', 0.12, 12)));
    W.seep = [-30, -10, 10, 30].map(x => W.add(W.flow([[x, 1.9, -40], [x, 0.6, -34], [x, 0.12, -28]], '#7aa8c0', 0.1, 3)));
    W.windF = [...Array(8)].map((_, i) => W.add(W.flow([[-20 + i * 5, 12 + (i % 3) * 2, -70], [-20 + i * 5, 12 + (i % 3) * 2, -30], [-20 + i * 5, 12 + (i % 3) * 2, 10]], '#ffffff', 0.06, 6)));
    W.sluice = W.box(5, 4, 3, wm, -60, 2, -29, 0.05); W.add(W.sluice);
    for (let i = 0; i < 18; i++) W.place(i % 2 ? 'shrub_03' : 'dead_tree_trunk_02', (r() - 0.5) * 200, 70 + r() * 60, 2 + r() * 2, r() * 6);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const dk = eo(pr(t, Wt('dikes', 2) - 0.8, Wt('back', 2) + 0.6)); W.dike.visible = dk > 0.01; W.dike.scale.y = Math.max(0.01, t < LS[2] - 0.8 ? 1 : dk); if (t < LS[2] - 0.8) W.dike.scale.y = 0.35;
    W.seep.forEach(f => fl(f, t < LS[2] + 1, 1));
    const canalOn = t > LS[5] - 0.3; W.canal.visible = W.canalBank.visible = canalOn;
    // ditches (line 3)
    const dd = sm(pr(t, Wt('ditches', 3) - 0.6, Wt('drains', 3) + 0.6)); W.ditch.forEach((m, i) => { m.visible = dd > 0.01; m.scale.y = Math.max(0.01, dd); m.position.z = 96 - 60 * dd; W.ditchBed[i].visible = m.visible; W.ditchBed[i].scale.z = Math.max(0.01, dd); W.ditchBed[i].position.z = m.position.z; }); W.cross.visible = dd > 0.9;
    // marsh dries: a bit in line 3, fully in line 11
    const dry1 = sm(pr(t, Wt('drains', 3), LS[4])), dry2 = sm(pr(t, Wt('rows', 11), Wt('dry', 11) + 0.8)); W.marsh.material.opacity = lerp(0.75, 0.45, dry1) * (1 - dry2); W.marsh.visible = dry2 < 0.99;
    W.reeds.forEach((o, i) => { o.visible = i / W.reeds.length > dry2; }); W.fields.forEach((m, i) => { m.visible = dry2 > i / 8; });
    // mill build (line 5)
    const mk = eo(pr(t, Wt('tower', 5) - 0.8, Wt('tower', 5) + 0.8)), sk = eo(pr(t, Wt('sails', 5) - 0.4, Wt('canvas', 5) + 0.4));
    W.m.g.visible = mk > 0.01; W.m.g.scale.set(1, Math.max(0.01, mk), 1); W.m.hub.visible = sk > 0.01; W.m.hub.scale.setScalar(Math.max(0.01, sk));
    // cap turns (line 6)
    const ck = sm(pr(t, Wt('turn', 6) - 0.3, Wt('wind', 6) + 0.6)); W.m.cap.rotation.y = t < LS[6] ? 1.1 : lerp(1.1, 0, ck);
    W.windF.forEach(f => fl(f, (t > LS[6] && t < LS[8]) || (t > LS[11] && t < LS[12]), 3));
    // spin (line 7 onwards)
    const spinT = Math.max(0, t - Wt('spins', 7) + 0.4); const ang = spinT * 0.9 * Math.min(1, spinT / 2);
    W.m.hub.rotation.z = ang; if (W.gearT) { W.gearT.rotation.y = ang; W.gearW.rotation.y = ang * 1.5; W.shaft.rotation.y = ang * 1.5; W.gearB.rotation.y = ang * 1.5; W.axle.rotation.x = ang * 1.2; }
    W.wheel.rotation.x = -ang * 1.2; W.wheel.visible = t > LS[8] - 0.3 || t > LS[12];
    W.others.forEach((o, i) => { const k = eo(pr(t, Wt('rows', 11) - 0.4 + i * 0.3, Wt('rows', 11) + 0.4 + i * 0.3)); o.g.visible = k > 0.01; o.g.scale.set(0.92, 0.92 * Math.max(0.01, k), 0.92); o.hub.rotation.z = t * 0.9 + i; o.cap.rotation.y = 0; });
    W.lift.forEach(f => fl(f, t > Wt('paddles', 9) - 0.4, 2)); W.ditchF.forEach(f => fl(f, t > LS[9] && t < LS[12], 1)); fl(W.crossF, t > LS[9] && t < LS[12], 1);
    W.canalF.forEach(f => fl(f, t > Wt('canal', 10) - 0.4, 2)); W.sluice.visible = t > LS[10] - 0.3;
    const see = !!s.see; W.tMat.opacity = see ? 0.2 : 1; W.tMat.depthWrite = !see; [W.shaft, W.gearW, W.gearB, W.gearT].forEach(o => { if (o) o.visible = see; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-14, 1.3, -14], cam2: [-13, 1.25, -16], look: [4, 1.7, -60], fov: 54, shadow: 60, focus: [0, 1, -30] });
    const c1 = [6, 4.6, -18], l1 = [-14, 2, 30], a1 = [4.6, 3.2, -21.5];
    sh(L(1), L(2), { cam: [3, 5.4, -40], cam2: [3.4, 5.6, -38], look: [-4, 1, 20], fov: 54, shadow: 50, focus: [0, 3, -30], robot: { at: [1.8, 3.2, -32], ry: face([1.8, 0, -32], [3, 0, -40]), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [40, 18, 10], cam2: [34, 16, 4], look: [-10, 1, -30], fov: 56, shadow: 100, focus: [0, 1, -30] });
    sh(L(3), L(4), { cam: [14, 16, 70], cam2: [12, 14, 60], look: [4, 0, 0], fov: 56, shadow: 100, focus: [4, 0, 20] });
    sh(L(4), L(5), { cam: [26, 1.6, -12], cam2: [24, 1.5, -13], look: [0, 1.4, -32], fov: 52, shadow: 40, focus: [8, 1, -26] });
    sh(L(5), L(6), { cam: [24, 6, 8], cam2: [22, 6.5, 4], look: [M[0], 7.5, M[2]], fov: 56, shadow: 40, focus: [M[0], 5, M[2]] });
    sh(L(6), L(7), { cam: [24, 15, -2], cam2: [23, 15.5, -4], look: [M[0], 11, M[2]], fov: 52, shadow: 30, focus: [M[0], 10, M[2]] });
    sh(L(7), L(8), { cam: [20, 7, -6], cam2: [19, 7.5, -8], look: [M[0], 6.5, M[2]], fov: 56, shadow: 30, focus: [M[0], 6, M[2]], see: true });
    sh(L(8), L(9), { cam: [18, 3.2, -16], cam2: [17.2, 3, -17], look: [WH[0], 1, WH[2]], fov: 50, shadow: 14, focus: [WH[0], 1, WH[2]], see: true });
    sh(L(9), L(10), { cam: [16.5, 2.6, -18.5], cam2: [16, 2.6, -19], look: [WH[0], 1, WH[2] - 0.6], fov: 50, shadow: 12, focus: [WH[0], 1, WH[2]] });
    sh(L(10), L(11), { cam: [-30, 10, -14], cam2: [-40, 10, -16], look: [-50, 1.5, -28], look2: [-62, 1.5, -32], fov: 54, shadow: 60, focus: [-50, 1.5, -28] });
    sh(L(11), L(12), { cam: [74, 12, -6], cam2: [70, 13, -8], look: [-10, 5, -22], fov: 56, shadow: 140, focus: [0, 3, -10] });
    const cF = [16, 2.2, 6], lF = [M[0], 7, M[2]], aF = [13.6, 0, -1.2];
    sh(L(12), D + 1, { cam: cF, cam2: [17, 2.6, 8], look: lF, fov: 56, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['lower', 0, 'BELOW SEA LEVEL', 'p'], ['farmland', 1, 'MARSH → FARMLAND', 'n'], ['dikes', 2, 'A RING OF DIKES', 'n'], ['ditches', 3, 'DRAINAGE DITCHES', 'n'], ['nowhere', 4, 'NOWHERE TO GO', 'p'],
    ['sails', 5, 'TALL TOWER, FOUR SAILS', 'n'], ['cap', 6, 'CAP TURNS INTO THE WIND', 'n'], ['shaft', 7, 'GEARS TURN THE SHAFT', 'n'], ['scoop', 8, 'SCOOP WHEEL', 'n'], ['higher', 9, 'LIFTED INTO A HIGHER CANAL', 'ok'],
    ['sea', 10, 'CANAL → RIVER → SEA', 'ok'], ['rows', 11, 'ROWS OF WINDMILLS', 'ok'], ['windmill', 12, 'DUTCH WINDMILL + POLDER', 'ok']],
  pins: [],
}, AS);
