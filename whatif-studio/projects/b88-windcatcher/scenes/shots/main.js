// Persian windcatcher — photoreal Three.js build reel. Desert town; house at the origin (8 × 8 m, 4 m high, 0.5 m mud-brick walls),
// windcatcher tower on the roof at TW (2.2 m square, top at 11 m) with openings on all sides and a cross of inner walls.
// Wind blows from +x. "see" shots fade the walls to show the shafts, the room and the little pool under the tower.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['clay_plaster', 'mud_cracked_dry_03', 'stone_tiles_02', 'dry_ground_rocks', 'brown_planks_05'], mod: ['shrub_04', 'ceramic_pot', 'planter_pot_clay', 'rock_07', 'painted_wooden_bench'] });
const TW = [0, 4, -1], TOP = 11, cl = x => Math.max(0, Math.min(1, x));
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

reel({
  env: { hdri: 'goegap', sunI: 4.6, envI: 1.0 }, ground: { tex: 'mud_cracked_dry_03', rep: 3, radius: 160 },
  build(W) {
    const r = rngf(88);
    W.mud = W.pbr('clay_plaster', { rep: 1.2, tint: '#d9b88e' }); W.mud.transparent = true;
    const mudN = W.pbr('clay_plaster', { rep: 1.2, tint: '#cfae84' });
    const H = new THREE.Group(); W.add(H); W.house = H;
    [[0, 3.75, 8, 0.5], [0, -3.75, 8, 0.5], [3.75, 0, 0.5, 7], [-3.75, 0, 0.5, 7]].forEach(([x, z, w, d]) => H.add(W.box(w, 4, d, W.mud, x, 2, z, 0.04)));
    H.add(W.box(8.3, 0.35, 8.3, W.mud, 0, 4.1, 0, 0.04));
    W.door = W.box(1.1, 2.2, 0.06, new THREE.MeshStandardMaterial({ color: 0x4a2e1a, roughness: 0.8 }), -1.8, 1.1, 4.02, 0.01); H.add(W.door);
    [[1.6, 4.02], [2.8, 4.02]].forEach(([x, z]) => H.add(W.box(0.6, 0.8, 0.06, new THREE.MeshStandardMaterial({ color: 0x1a1410 }), x, 2.4, z, 0.01)));
    W.floor = W.box(7, 0.06, 7, W.pbr('stone_tiles_02', { rep: 1.5 }), 0, 0.03, 0, 0.005); W.add(W.floor);
    // tower
    const T = new THREE.Group(); T.position.set(TW[0], TW[1], TW[2]); W.add(T); W.tower = T; const th = TOP - TW[1];
    [[0, 1.05, 2.3, 0.2], [0, -1.05, 2.3, 0.2], [1.05, 0, 0.2, 1.9], [-1.05, 0, 0.2, 1.9]].forEach(([x, z, w, d]) => T.add(W.box(w, th - 2, d, W.mud, x, (th - 2) / 2, z, 0.02)));
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => T.add(W.box(0.3, 2, 0.3, W.mud, sx * 1.0, th - 1, sz * 1.0, 0.02)));
    [[0, 1], [0, -1]].forEach(([_, sz]) => T.add(W.box(0.18, 2, 0.18, W.mud, 0, th - 1, sz * 1.05, 0.01))); [[1, 0], [-1, 0]].forEach(([sx]) => T.add(W.box(0.18, 2, 0.18, W.mud, sx * 1.05, th - 1, 0, 0.01)));
    T.add(W.box(2.6, 0.35, 2.6, W.mud, 0, th + 0.17, 0, 0.03)); T.add(W.box(2.3, 0.15, 2.3, W.mud, 0, th - 2.05, 0, 0.01));
    W.div = new THREE.Group(); T.add(W.div); W.div.add(W.box(0.08, th - 0.2, 1.9, new THREE.MeshStandardMaterial({ color: 0xa88a64, roughness: 0.9 }), 0, (th - 0.2) / 2 - 3.5, 0, 0.005)); W.div.add(W.box(1.9, th - 0.2, 0.08, new THREE.MeshStandardMaterial({ color: 0xa88a64, roughness: 0.9 }), 0, (th - 0.2) / 2 - 3.5, 0, 0.005));
    W.div.children.forEach(m => { m.scale.y = (th + 3.4) / (th - 0.2); m.position.y = (th + 3.4) / 2 - 3.9; });
    // pool under the tower
    W.poolRim = W.box(2.0, 0.25, 2.0, W.pbr('stone_tiles_02', { rep: 1 }), TW[0], 0.13, TW[2], 0.02); W.add(W.poolRim);
    W.pool = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), W.waterM('#3a8aa0', 0.92, 2)); W.pool.rotation.x = -Math.PI / 2; W.pool.position.set(TW[0], 0.27, TW[2]); W.add(W.pool);
    W.place('painted_wooden_bench', 2.2, 1.6, 1, -Math.PI / 2); W.place('ceramic_pot', -2.6, 2.6, 1, 0); W.place('planter_pot_clay', 2.8, -2.8, 1, 0);
    // flows
    W.inF = [-0.4, 0.4].map(dz => W.add(W.flow([[9, 10.1, TW[2] + dz], [1.6, 10.1, TW[2] + dz], [0.5, 9.4, TW[2] + dz], [0.5, 3, TW[2] + dz], [0.6, 0.9, TW[2] + 0.6 + dz], [1.6, 0.8, 2.6 + dz]], '#bfe4ff', 0.07, 6)));
    W.outF = [-0.4, 0.4].map(dz => W.add(W.flow([[-1.6, 1.6, 2.6 + dz], [-0.6, 2.2, TW[2] + 0.4 + dz], [-0.5, 9.2, TW[2] + dz], [-1.6, 10.2, TW[2] + dz], [-9, 10.8, TW[2] + dz]], '#ff9a4a', 0.07, 6)));
    W.coolF = [-0.4, 0.4].map(dz => W.add(W.flow([[0.5, 0.6, TW[2] + dz], [-0.2, 0.45, TW[2] + 0.3 + dz], [-1.2, 0.5, 1.6 + dz], [-2.4, 0.6, 3 + dz]], '#5ab0ff', 0.07, 4)));
    W.windHi = [...Array(6)].map((_, i) => W.add(W.flow([[30, 10.4 + (i % 3) * 0.8, -8 + i * 3], [0, 10.6 + (i % 3) * 0.8, -8 + i * 3], [-30, 10.4 + (i % 3) * 0.8, -8 + i * 3]], '#ffffff', 0.06, 6)));
    W.windLo = [...Array(5)].map((_, i) => W.add(W.flow([[16, 1.2 + (i % 2) * 0.6, 6 + i * 2], [8, 1.3, 6 + i * 2], [0, 1.2, 6 + i * 2]], '#d8a070', 0.05, 3)));
    W.heat = [...Array(40)].map(() => { const m = W.sph(0.06, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.6, 0.15), transparent: true, opacity: 0.7 }), 0, 0, 0); m.userData = { x: -14 + r() * 28, z: 5 + r() * 10, ph: r() }; W.add(m); return m; });
    W.vap = [...Array(16)].map(() => { const m = W.sph(0.05, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), 0, 0, 0); m.userData = { x: (r() - 0.5) * 1.5, z: (r() - 0.5) * 1.5, ph: r() }; W.add(m); return m; });
    W.wallGlow = W.box(8.4, 4.2, 8.4, new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0, depthWrite: false }), 0, 2.05, 0, 0.05); W.add(W.wallGlow);
    W.lamp = new THREE.PointLight(0xffb070, 0, 9); W.lamp.position.set(0.5, 2.4, 1); W.add(W.lamp);
    // town
    const nb = [[-14, -6, 7, 5, 6], [14, -8, 8, 6, 5], [-13, 10, 6, 4, 6], [15, 9, 7, 5, 6], [0, -16, 10, 6, 7], [-24, 0, 6, 5, 5], [26, 0, 6, 4, 6]];
    nb.forEach(([x, z, w, h, d], i) => { W.add(W.box(w, h, d, mudN, x, h / 2, z, 0.05)); if (i % 2 === 0) { W.add(W.box(1.6, 5, 1.6, mudN, x + 1, h + 2.5, z - 1, 0.02)); W.add(W.box(2, 0.3, 2, mudN, x + 1, h + 5.1, z - 1, 0.02)); } });
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 30 + r() * 60; W.place(i % 2 ? 'shrub_04' : 'rock_07', Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 2, r() * 6); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const see = !!s.see; W.mud.opacity = see ? 0.16 : 1; W.mud.depthWrite = !see;
    const tk = eo(pr(t, Wt('tower', 2) - 0.6, Wt('roof', 2) + 0.8)); W.tower.visible = tk > 0.01; W.tower.scale.y = Math.max(0.01, tk);
    W.div.visible = t > Wt('walls', 4) - 0.4;
    const pk = eo(pr(t, Wt('pool', 8) - 0.6, Wt('pool', 8) + 0.6)); W.poolRim.visible = W.pool.visible = pk > 0.01; W.pool.scale.setScalar(Math.max(0.01, pk));
    W.windHi.forEach(f => fl(f, (t > Wt('wind', 3) - 0.4 && t < LS[7]) || t > LS[10], 4)); W.windLo.forEach(f => fl(f, t > Wt('wind', 3) - 0.4 && t < LS[4], 1.2));
    const windOn = t > Wt('pushed', 5) - 0.4 && (t < LS[7] || t > LS[8]);
    W.inF.forEach(f => fl(f, windOn, 2)); W.outF.forEach(f => fl(f, t > Wt('sucks', 6) - 0.5, t > LS[7] && t < LS[8] ? 1 : 2));
    W.coolF.forEach(f => fl(f, t > Wt('passes', 9) - 0.4, 1.4));
    W.heat.forEach(m => { const u = m.userData, f = (t * 0.25 + u.ph) % 1; m.visible = t < LS[2] + 0.5 || (t > LS[10] && t < LS[11] && false); m.position.set(u.x, 0.3 + f * 3, u.z); m.material.opacity = 0.7 * Math.sin(f * Math.PI); });
    W.vap.forEach(m => { const u = m.userData, f = (t * 0.4 + u.ph) % 1; m.visible = t > Wt('evaporation', 9) - 0.4 && t < LS[10]; m.position.set(TW[0] + u.x + f * 0.4, 0.3 + f * 0.8, TW[2] + u.z); });
    // walls: day soak, night release (line 10)
    const day = t > LS[10] && t < Wt('night', 10) - 0.2, night = !!s.night; W.wallGlow.material.opacity = day ? 0.18 + 0.06 * Math.sin(t * 4) : 0; W.lamp.intensity = night ? 20 : 0;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [30, 16, 34], cam2: [26, 13, 29], look: [0, 3, 0], fov: 54, shadow: 40, focus: [0, 2, 0] });
    const c1 = [6, 2.2, 17], l1 = [0, 2.4, 0], a1 = [3.0, 0, 8.5];
    sh(L(1), L(2), { cam: c1, cam2: [5.8, 2.2, 16.4], look: l1, fov: 52, shadow: 14, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [12, 6, 16], cam2: [11, 8, 14], look: [0, 6.5, -1], fov: 54, shadow: 18, focus: [0, 6, -1] });
    sh(L(3), L(4), { cam: [-8, 6, 22], cam2: [-6, 7, 20], look: [2, 6, 0], fov: 56, shadow: 30, focus: [0, 6, 0] });
    sh(L(4), L(5), { cam: [4.6, 12.4, 5.6], cam2: [4.2, 12.1, 5], look: [0, 10.0, -1], fov: 50, shadow: 8, focus: [0, 10, -1] });
    sh(L(5), L(7), { cam: [3, 6.5, 15], cam2: [2.5, 6.2, 14], look: [0, 5.2, -1], fov: 56, shadow: 16, focus: [0, 5, -1], see: true });
    sh(L(7), L(8), { cam: [-4, 6.5, 14], cam2: [-3.5, 6.8, 13], look: [-0.5, 5.6, -1], fov: 56, shadow: 16, focus: [0, 5, -1], see: true });
    sh(L(8), L(9), { cam: [2.4, 2.6, 2.6], cam2: [2.1, 2.4, 2.2], look: [0, 0.4, -1], fov: 50, shadow: 8, focus: [0, 0.4, -1], see: true });
    sh(L(9), L(10), { cam: [-1.8, 1.7, 3.8], cam2: [-1.6, 1.6, 3.2], look: [0.2, 0.5, -0.8], fov: 50, shadow: 8, focus: [0, 0.4, -0.5], see: true });
    sh(L(10), L(11), { cam: [10, 3.5, 12], cam2: [9, 3.2, 11], look: [0, 2.5, 0], fov: 52, shadow: 16, focus: [0, 2, 0] });
    sh(Wt('night', 10) - 0.2, L(11), { cam: [9, 3.2, 11], cam2: [8.4, 3.1, 10.2], look: [0, 2.5, 0], fov: 52, shadow: 16, focus: [0, 2, 0], night: true });
    sh(L(11), L(12), { cam: [2.6, 1.6, 3.2], cam2: [2.3, 1.5, 2.8], look: [-1.5, 1.1, -1.4], fov: 54, shadow: 8, focus: [0, 0.6, -1], see: true });
    const cF = [8.5, 2.6, 20], lF = [0, 4.5, 0], aF = [4.25, 0, 10];
    sh(L(12), D + 1, { cam: cF, cam2: [9, 3, 21.2], look: lF, fov: 54, shadow: 16, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    sh.list.sort((a, b) => a.t0 - b.t0); for (let i = 0; i < sh.list.length - 1; i++) sh.list[i].t1 = Math.min(sh.list[i].t1, sh.list[i + 1].t0);
    return sh.list;
  },
  labels: [['forty', 0, '45 °C, NO ELECTRICITY', 'p'], ['wind', 1, 'COOL WITH WIND ONLY', 'n'], ['tower', 2, 'A TALL TOWER', 'n'], ['faster', 3, 'FASTER, CLEANER WIND UP HIGH', 'ok'], ['shafts', 4, 'OPENINGS + SHAFTS', 'n'],
    ['pushed', 5, 'WIND PUSHED DOWN', 'n'], ['sucks', 6, 'HOT AIR SUCKED OUT', 'n'], ['rises', 7, 'NO WIND? HOT AIR RISES', 'ok'], ['pool', 8, 'A SMALL POOL', 'n'], ['evaporation', 9, 'EVAPORATION COOLS THE AIR', 'ok'],
    ['thick', 10, 'THICK MUD-BRICK WALLS', 'n'], ['ten', 11, 'UP TO 10 °C COOLER', 'ok'], ['windcatcher', 12, 'PERSIAN WINDCATCHER', 'ok']],
  pins: [],
}, AS);
