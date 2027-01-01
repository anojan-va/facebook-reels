// Tower Bridge (1:1) — river along x (water y=0.6), bridge along z. Towers centred z=±31 (16x16), bascule leaves pivot at z=±23, road y=9.
// Banks |z|>62 with embankment top y=9. Counterweights + hydraulic accumulators shown in x-ray. Tall sailing ship passes on line 8.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, seeThrough, inView, car } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['castle_brick_07', 'stone_wall', 'asphalt_02', 'dirty_concrete', 'blue_metal_plate', 'stone_tiles_02', 'clay_plaster', 'corrugated_iron_02'], mod: ['shrub_03'] });
const TZ = 31, PZ = 23, RY = 9;

reel({
  env: { hdri: 'dry_meadow', sunI: 3.0, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'stone_tiles_02', rep: 8, radius: 420, tint: '#6a6a60' },
  build(W) {
    const r = rngf(117), stone = W.pbr('stone_wall', { rep: 2, tint: '#dcd4c4' }), blue = M(0x7fa8c8, 0.45, 0.4), road = W.pbr('asphalt_02', { rep: 4 });
    W.xray = []; W.hideInXray = [];
    W.river = W.add(W.pool(900, 130, '#4a5a50', 0.94, 30)); W.river.position.set(0, 0.6, 0);
    [-1, 1].forEach(s => { W.add(W.box(900, RY, 300, W.pbr('stone_wall', { rep: 4, tint: '#a89c8c' }), 0, RY / 2, s * (62 + 150), 0.3)); W.add(W.box(900, 0.3, 300, W.pbr('stone_tiles_02', { rep: 4 }), 0, RY + 0.15, s * 212, 0.1)); });
    for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, h = 14 + r() * 30; W.add(W.box(16 + r() * 8, h, 14, M([0xa8a098, 0x8a8278, 0xc8c0b0][i % 3], 0.6), -200 + r() * 400, RY + h / 2, s * (90 + r() * 80), 0.2)); }
    // towers (hidden until line 2), turrets, roofs
    W.towers = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, 0, s * TZ); W.add(g);
      g.add(W.box(20, 6, 20, W.pbr('stone_wall', { rep: 3 }), 0, 3, 0, 0.2)); const body = W.box(16, 38, 16, stone, 0, 6 + 19, 0, 0.2); g.add(body); g.userData.body = body;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => { g.add(W.cyl(1.6, 1.6, 44, stone, i * 7.6, 6 + 22, j * 7.6, 16)); const c = new THREE.Mesh(new THREE.ConeGeometry(2.1, 7, 16), M(0x4a5058, 0.5, 0.3)); c.position.set(i * 7.6, 53.5, j * 7.6); g.add(c); });
      const py = new THREE.Mesh(new THREE.ConeGeometry(10, 12, 4), M(0x4a5058, 0.5, 0.3)); py.rotation.y = Math.PI / 4; py.position.y = 50; g.add(py);
      for (let k = 0; k < 4; k++) [-8.05, 8.05].forEach(x => g.add(W.box(0.1, 3.5, 2.2, M(0x1a2028, 0.2, 0.4), x, 16 + k * 8, 0, 0.01)));
      g.add(W.box(16.2, 9.6, 8, M(0x2a2a2a, 0.9), 0, RY - 4.2 + 4.2, 0, 0.01)); g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); W.hideInXray.push(body); return g; });
    W.towerT = [-1, 1].map(s => { const b = W.box(16.1, 38.1, 16.1, seeThrough(0xd8ccb8, 0.15), 0, 25, s * TZ, 0.2); W.add(b); W.xray.push(b); return b; });
    // upper walkways
    W.walks = [-3, 3].map(x => { const g = new THREE.Group(); W.add(g); g.add(W.box(3, 3.4, 2 * PZ, blue, x, 44, 0, 0.05)); for (let k = -10; k <= 10; k++) g.add(W.line([x, 42.4, k * 2.2], [x, 45.6, k * 2.2 + 1.1], 0.08, M(0x5a7a9a, 0.4, 0.6))); return g; });
    // side spans (road + suspension chains) to the banks
    [-1, 1].forEach(s => { W.add(W.box(12, 1.2, 24, road, 0, RY - 0.6, s * 51, 0.05)); [-5.5, 5.5].forEach(x => W.add(W.tube([[x, 40, s * (TZ + 8)], [x, RY + 3, s * 50], [x, RY + 8, s * 63]], 0.6, blue, 0.5, 24))); });
    // bascule leaves: group pivot at z=±PZ, y=RY; leaf extends toward z=0; counterweight behind pivot
    W.leaves = [-1, 1].map(s => { const piv = new THREE.Group(); piv.position.set(0, RY - 0.6, s * PZ); W.add(piv);
      const lf = new THREE.Group(); lf.rotation.y = s > 0 ? Math.PI : 0; piv.add(lf);
      lf.add(W.box(12, 1.4, PZ, blue, 0, 0, PZ / 2, 0.05)); lf.add(W.box(11, 0.15, PZ - 0.2, road, 0, 0.75, PZ / 2, 0.01)); [-5.8, 5.8].forEach(x => lf.add(W.box(0.3, 1.2, PZ, M(0x4a6a8a, 0.4, 0.5), x, 1.2, PZ / 2, 0.02)));
      const cw = W.box(10, 5, 7, M(0xd86a2a, 0.5, 0.3), 0, -2.5, -4, 0.1); lf.add(cw); piv.userData.cw = cw; piv.userData.s = s; return piv; });
    // low "normal bridge" ghost (line 1)
    W.ghost = W.add(W.box(12, 1.2, 130, seeThrough(0xffa060, 0.35), 0, 4.5, 0, 0.05));
    // hydraulic accumulators + pump house (x-ray)
    W.hyd = new THREE.Group(); W.add(W.hyd); W.xray.push(W.hyd); W.hyd.position.set(0, 0, 0);
    [-1, 1].forEach(s => { const a = W.cyl(1.4, 1.4, 10, M(0x6a5a4a, 0.5, 0.6), 4, 14, s * 35, 20); W.hyd.add(a); W.hyd.add(W.cyl(0.5, 0.5, 6, W.mat.brass, 4, 21, s * 35, 12)); });
    W.hflow = [-1, 1].map(s => W.add(W.flow([[4, 10, s * 60], [4, 10, s * 35], [0, RY - 2, s * (PZ + 2)]], '#5ac8ff', 0.3, 6)));
    W.pumpHouse = W.hut(18, 70, 10, 8, 0, { tint: '#b8a898', h: 5 }); W.pumpHouse.position.y = RY; W.steam = W.smoke(20, RY + 6, 70, 1.2, 10, 0xd8d8d8, 4);
    // tall sailing ship (masts 30 m)
    W.ship = new THREE.Group(); W.add(W.ship); W.ship.add(W.box(34, 4, 8, M(0x3a2a20, 0.6), 0, 1, 0, 0.5)); W.ship.add(W.box(34, 0.3, 7.6, W.mat.wood, 0, 3.1, 0, 0.05));
    [-10, 0, 10].forEach(x => { W.ship.add(W.cyl(0.35, 0.45, 32, W.mat.woodDark, x, 18, 0, 10)); for (let k = 0; k < 3; k++) { const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1), new THREE.MeshStandardMaterial({ color: 0xf2ead8, side: THREE.DoubleSide, roughness: 0.9 })); sl.geometry = new THREE.BoxGeometry(0.2, 6, 10 - k * 2); sl.position.set(x, 9 + k * 7.5, 0); W.ship.add(sl); } });
    W.cars = [0, 1, 2, 3].map(i => { const c = car(W, [0xa8281e, 0x2a6fb5, 0xeeeeea, 0x2b2d30][i]); c.rotation.y = Math.PI / 2; W.add(c); return c; });
    W.arrows = [-1, 1].map(s => W.add(W.flow([[0, RY + 6, s * 8], [0, RY + 16, s * 18]], '#ffd24a', 0.4, 3)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; }, xr = !!W.shot?.xray;
    const tk = eo(pr(t, LS[2], LS[3] - 0.3)); W.towers.forEach(g => { g.visible = tk > 0.01; g.scale.y = Math.max(0.01, tk); }); W.towers.forEach(g => g.children.forEach((m, i) => { if (i > 0) m.visible = !xr; }));
    W.walks.forEach(g => g.visible = t > LS[9] - 0.3); W.ghost.visible = t > LS[1] && t < LS[2];
    // leaf angle: demo wiggle in line 5, open in line 7-8 (and the end), closed otherwise
    let ang = 0; if (t > LS[5] && t < LS[6]) ang = 0.25 * Math.sin(pr(t, LS[5], LS[6]) * Math.PI);
    if (t > LS[7]) ang = 1.45 * sm(pr(t, LS[7] + 0.3, LS[8])); if (t > LS[10]) ang = 1.45 * (1 - sm(pr(t, LS[10], LS[10] + 3))); if (t > LS[11] + 0.5) ang = 1.45 * sm(pr(t, LS[11] + 0.5, LS[12]));
    W.leaves.forEach(p => { p.visible = t > LS[3] - 0.2; p.rotation.x = p.userData.s * ang; p.userData.cw.visible = t > LS[4] - 0.2; });
    W.arrows.forEach(f => fl(f, t > LS[7] + 0.3 && t < LS[8], 3));
    W.hflow.forEach(f => fl(f, xr && t > LS[6], 5)); W.steam.userData.update(t, t > LS[6] - 0.5 ? 1 : 0, 6);
    // ship: waits line 0-1, passes line 8
    const sx = t < LS[7] ? -70 : t < LS[8] ? lerp(-70, -40, pr(t, LS[7], LS[8])) : lerp(-40, 80, pr(t, LS[8], LS[9] + 1)); W.ship.position.set(sx, 0.6, 0); W.ship.visible = t < LS[2] || (t > LS[7] - 0.5 && t < LS[10]);
    const carsOn = t > LS[10] + 3 || t < LS[1]; W.cars.forEach((c, i) => { c.visible = carsOn; const z = ((t * 8 + i * 30) % 130) - 65; c.position.set(i % 2 ? 2.6 : -2.6, RY + 0.2, i % 2 ? -z : z); c.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-110, 30, 70], cam2: [-100, 28, 64], look: [0, 10, 0], fov: 54, shadow: 80, focus: [0, 5, 0] });
    const c1 = [-40, RY + 2.4, 72], a1 = inView(c1, [-60, 8, 0], 6, RY + 0.3, 0.8);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.6, c1[1] + 0.2, c1[2] + 0.6], look: [-50, 10, 0], fov: 56, shadow: 40, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[1.3, 'No']] } });
    sh(L(2), L(3), { cam: [70, 24, 80], cam2: [64, 30, 74], look: [0, 22, 0], fov: 56, shadow: 100, focus: [0, 20, 0] });
    sh(L(3), L(4), { cam: [36, 22, 22], cam2: [32, 20, 18], look: [0, RY, 0], fov: 54, shadow: 50, focus: [0, RY, 0] });
    sh(L(4), L(5), { cam: [70, 12, 24], cam2: [66, 12, 22], look: [0, RY - 2, 24], fov: 38, shadow: 40, focus: [0, RY, 20], xray: true });
    sh(L(5), L(6), { cam: [70, 14, 18], cam2: [68, 14, 18], look: [0, RY - 1, 18], fov: 42, shadow: 40, focus: [0, RY, 10], xray: true });
    sh(L(6), L(7), { cam: [44, 24, 60], cam2: [40, 24, 56], look: [4, 12, 35], fov: 54, shadow: 50, focus: [4, 12, 35], xray: true });
    sh(L(7), L(8), { cam: [-70, 14, 40], cam2: [-64, 16, 36], look: [0, 16, 0], fov: 56, shadow: 80, focus: [0, 14, 0] });
    sh(L(8), L(9), { cam: [60, 8, 40], cam2: [56, 10, 36], look: [0, 16, 0], fov: 58, shadow: 80, focus: [0, 14, 0] });
    sh(L(9), L(10), { cam: [14, 48, 24], cam2: [12, 47, 20], look: [0, 44, 0], fov: 54, shadow: 40, focus: [0, 44, 0] });
    sh(L(10), L(11), { cam: [30, 16, 50], cam2: [26, 17, 46], look: [0, RY, 0], fov: 54, shadow: 60, focus: [0, RY, 0] });
    sh(L(11), L(12), { cam: [120, 40, 90], cam2: [110, 38, 84], look: [0, 20, 0], fov: 54, shadow: 120, focus: [0, 20, 0] });
    const cF = [-34, RY + 2.2, 80], aF = inView(cF, [0, 24, 0], 6.5, RY + 0.3, 0.5);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 0.6, cF[1] + 0.3, cF[2] + 0.8], look: [0, 24, 0], fov: 60, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sail', 0, 'SHIPS AND PEOPLE BOTH NEED IT', 'n'], ['low', 1, 'TOO LOW FOR TALL SHIPS', 'p'], ['towers', 2, 'TWO STONE TOWERS', 'n'], ['halves', 3, 'A ROAD IN TWO HALVES', 'n'], ['seesaw', 4, 'A GIANT SEESAW', 'n'],
    ['balances', 5, 'THE WEIGHT BALANCES IT', 'ok'], ['steam', 6, 'STEAM PUMPS + WATER PRESSURE', 'n'], ['rise', 7, 'BOTH HALVES RISE', 'ok'], ['sails', 8, 'THE SHIP SAILS THROUGH', 'ok'], ['walkways', 9, 'HIGH WALKWAYS', 'n'],
    ['traffic', 10, 'TRAFFIC MOVES AGAIN', 'ok'], ['hundred', 11, '100+ YEARS LATER', 'ok'], ['tower', 12, 'TOWER BRIDGE', 'ok']],
  pins: [],
}, AS);
