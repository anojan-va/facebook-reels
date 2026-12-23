// Passive-cooled desert house — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['dry_ground_rocks', 'dry_ground_01', 'clay_block_wall', 'clay_plaster', 'brown_planks_05', 'corrugated_iron_02'],
  mod: ['ceramic_pot', 'rock_07', 'shrub_03', 'painted_wooden_bench', 'barrel_03'] });
const IX = 1.9, IZ = 1.7, WH = 2.8, TH = 0.45, TW = [-1.4, -1.2], TS = 0.6, TT = 5.2;   // interior half sizes, wall height, thick walls, tower

reel({
  env: { hdri: 'goegap' }, ground: { tex: 'dry_ground_rocks', tint: '#d8c4a4', rep: 2.2 },
  build(W) {
    for (const [x, z, ry] of [[-7.5, -4, 0.3], [7.5, -6, -0.4], [-8.5, 4.5, 1.2], [3, -9, 0.1]]) W.hut(x, z, 4.4, 3.8, ry, { tint: '#e2cfae' });
    W.place('shrub_03', 5.5, 3, 1.1, 0.4); W.place('rock_07', -4.4, 2.6, 0.8, 1.2); W.place('barrel_03', 3.4, -2.6, 1, 0.2);
    const brick = W.pbr('clay_block_wall', { rep: 0.7, tint: '#d6b48a' }); W.brick = brick;
    // walls as pieces so the windows can be real openings; thickness animates via scale
    W.walls = []; const piece = (axis, side, a0, a1, y0, y1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), brick); m.castShadow = m.receiveShadow = true; W.add(m); m.userData = { axis, side, a0, a1, y0, y1 }; W.walls.push(m); return m; };
    // back (z-) and front (z+) walls span x; front is hidden in cut views
    piece('z', -1, -IX, IX, 0, WH); W.frontW = piece('z', 1, -IX, IX, 0, WH);
    // left wall (x-) with a LOW window at z -0.4..0.4, y 0.3..0.85
    piece('x', -1, -IZ, IZ, 0, 0.3); piece('x', -1, -IZ, IZ, 0.85, WH); piece('x', -1, -IZ, -0.4, 0.3, 0.85); piece('x', -1, 0.4, IZ, 0.3, 0.85);
    // right wall (x+) with a HIGH window at z -0.4..0.4, y 2.0..2.5
    piece('x', 1, -IZ, IZ, 0, 2.0); piece('x', 1, -IZ, IZ, 2.5, WH); piece('x', 1, -IZ, -0.4, 2.0, 2.5); piece('x', 1, 0.4, IZ, 2.0, 2.5);
    W.plugs = [piece('x', -1, -0.4, 0.4, 0.3, 0.85), piece('x', 1, -0.4, 0.4, 2.0, 2.5)];
    W.door = W.box(0.9, 2.0, 0.06, W.mat.woodDark, -0.6, 1.0, 0, 0.01); W.add(W.door);
    // roof slab with a hole for the wind catcher shaft; paint goes white
    W.roofM = new THREE.MeshStandardMaterial({ color: 0x5a5048, roughness: 0.8, roughnessMap: W.rough, normalMap: W.rip, normalScale: new THREE.Vector2(0.3, 0.3) });
    const RX = IX + TH + 0.15, RZ = IZ + TH + 0.15, hx0 = TW[0] - TS / 2, hx1 = TW[0] + TS / 2, hz0 = TW[1] - TS / 2, hz1 = TW[1] + TS / 2;
    const slab = (x0, x1, z0, z1) => { const m = W.box(x1 - x0, 0.16, z1 - z0, W.roofM, (x0 + x1) / 2, WH + 0.08, (z0 + z1) / 2, 0.005); W.add(m); return m; };
    W.roof = [slab(hx1, RX, -RZ, RZ), slab(-RX, hx0, -RZ, RZ), slab(hx0, hx1, hz1, RZ), slab(hx0, hx1, -RZ, hz0)]; W.roofPlug = slab(hx0, hx1, hz0, hz1);
    // wind catcher tower around the hole (front face hidden in cut views)
    const tw = W.pbr('clay_plaster', { rep: 0.8, tint: '#e0c8a6' }), T0 = WH + 0.16, th = 0.1;
    W.tower = [W.box(TS + 2 * th, TT - T0, th, tw, TW[0], (T0 + TT) / 2, hz0 - th / 2, 0.01), W.box(th, TT - T0, TS, tw, hx0 - th / 2, (T0 + TT) / 2, TW[1], 0.01), W.box(TS + 2 * th, TT - T0 - 0.7, th, tw, TW[0], T0 + (TT - T0 - 0.7) / 2, hz1 + th / 2, 0.01),
      W.box(th, TT - T0 - 0.7, TS, tw, hx1 + th / 2, T0 + (TT - T0 - 0.7) / 2, TW[1], 0.01), W.box(TS + 0.4, 0.1, TS + 0.4, tw, TW[0], TT + 0.05, TW[1], 0.01)];
    W.tower.forEach(o => W.add(o)); W.towerFront = W.tower[2]; W.tower.push(W.box(0.04, 0.7, TS, W.mat.woodDark, hx1 + th / 2, TT - 0.35, TW[1], 0.005)); W.tower[5].scale.set(1, 1, 0.12); W.add(W.tower[5]);
    // inside: water jar under the shaft, mat, thermometer board
    W.jar = W.place('ceramic_pot', TW[0], TW[1], 1.4, 0.3); W.drops = [...Array(10)].map((_, i) => { const d = W.sph(0.012, new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.8 }), 0, 0, 0); W.add(d); return d; });
    W.bench = W.place('painted_wooden_bench', 0.8, -1.2, 1, 0);
    const tc = document.createElement('canvas'); tc.width = 256; tc.height = 128; W.tCan = tc; W.tTex = new THREE.CanvasTexture(tc); W.tTex.colorSpace = THREE.SRGBColorSpace;
    W.therm = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: W.tTex })); W.therm.position.set(0.5, 1.75, -IZ + 0.01); W.therm.userData.noAO = true; W.add(W.therm); W.tLast = -1;
    // porch: posts + shade roof on the front
    W.porch = W.group(W.box(RX * 2, 0.08, 2.2, W.pbr('brown_planks_05', { rep: 0.5 }), 0, WH - 0.05, IZ + TH + 1.1, 0.01)); for (const x of [-RX + 0.2, 0, RX - 0.2]) W.porch.add(W.cyl(0.06, 0.07, WH - 0.1, W.mat.woodDark, x, (WH - 0.1) / 2, IZ + TH + 2.05, 10));
    // flows
    W.sunR = [...Array(6)].map((_, i) => { const x = -1.6 + i * 0.64, z = -0.8 + (i % 2) * 1.4; return W.add(W.flow([[x + 2.4, WH + 6, z + 2.0], [x + 1.2, WH + 3, z + 1.0], [x, WH + 0.2, z]], '#ff8a3a', 0.012, 4)); });
    W.refl = W.sunR.map((_, i) => { const x = -1.6 + i * 0.64, z = -0.8 + (i % 2) * 1.4; return W.add(W.flow([[x, WH + 0.2, z], [x - 1.2, WH + 3, z - 1.0], [x - 2.4, WH + 6, z - 2.0]], '#fff1b0', 0.012, 4)); });
    W.soak = [0, 1, 2, 3].map(i => { const y = 0.6 + i * 0.55; return W.add(W.flow([[IX + TH + 1.6, y + 0.5, 0.4], [IX + TH + 0.4, y, 0.4], [IX + TH * 0.4, y, 0.4]], '#ff8a3a', 0.012, 3)); });
    W.inFlow = [0, 1].map(k => W.add(W.flow([[-IX - TH - 1.4, 0.55, -0.15 + k * 0.3], [-IX, 0.55, -0.15 + k * 0.3], [0, 0.8, 0.1], [IX - 0.4, 1.9, 0], [IX + TH + 1.2, 2.5, -0.1 + k * 0.2]], '#7ec8ff', 0.014, 9)));
    W.outFlow = [0, 1].map(k => W.add(W.flow([[IX - 0.8, 2.25, -0.2 + k * 0.4], [IX + TH, 2.25, -0.2 + k * 0.4], [IX + TH + 1.4, 2.7, -0.2 + k * 0.4]], '#ff8a3a', 0.014, 4)));
    W.wind = [0, 1].map(k => W.add(W.flow([[TW[0] + 5, TT - 0.35, TW[1] - 0.15 + k * 0.3], [TW[0] + 0.5, TT - 0.35, TW[1] - 0.15 + k * 0.3], [TW[0] + 0.05, TT - 1.0, TW[1]], [TW[0] + 0.05 * k, 0.9, TW[1] + 0.05], [TW[0] + 0.5, 0.55, TW[1] + 0.6], [0.6, 0.7, 0.6]], '#9fd4ff', 0.016, 12)));
    W.cool = W.add(W.flow([[TW[0] + 0.3, 0.6, TW[1] + 0.4], [0, 0.6, 0.3], [1.2, 0.8, 0.8]], '#5ab8ff', 0.02, 5));
    W.haze = W.smoke(0, 1.4, 0, 0.9, 10, 0xd8b890, 3);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, cut = !!s.cut;
    // wall thickness: thin at first, thick from line 2
    const th = lerp(0.12, TH, sm(pr(t, Wt('thick', 2) - 0.3, Wt('thick', 2) + 1.4)));
    W.walls.forEach(m => { const u = m.userData, L = u.a1 - u.a0, H = u.y1 - u.y0, c = (u.a0 + u.a1) / 2, y = (u.y0 + u.y1) / 2;
      if (u.axis === 'z') { m.scale.set(L + 2 * th, H, th); m.position.set(c, y, u.side * (IZ + th / 2)); } else { m.scale.set(th, H, L); m.position.set(u.side * (IX + th / 2), y, c); } });
    W.frontW.visible = !cut; W.door.visible = !cut; W.door.position.z = IZ + th + 0.02;
    W.plugs.forEach(p => { p.visible = t < Wt('windows', 7); });
    // white roof paint
    const w = sm(pr(t, Wt('paints', 5), Wt('white', 5) + 1.0)); W.roofM.color.setRGB(lerp(0.17, 0.92, w), lerp(0.15, 0.92, w), lerp(0.13, 0.9, w)); W.roofPlug.visible = t < Wt('tall', 9) - 0.3;
    // tower rises, porch
    const tk = eo(pr(t, Wt('tall', 9) - 0.3, Wt('catcher', 9) + 0.8)); W.tower.forEach(o => { o.visible = tk > 0 && !(cut && o === W.towerFront); o.scale.y = Math.max(0.01, tk); });
    W.porch.visible = t > Wt('porch', 12) - 0.5; W.porch.position.y = (1 - eo(pr(t, Wt('porch', 12) - 0.5, Wt('porch', 12) + 0.4))) * 1.0;
    // flows
    W.sunR.forEach(f => { f.visible = (t < LS[2] && t > 1) || (t > LS[4] - 0.2 && t < Wt('white', 5) + 0.6); f.userData.speed = 1.2; });
    W.refl.forEach(f => { f.visible = t > Wt('white', 5) + 0.6 && t < LS[6]; f.userData.speed = 1.2; });
    W.soak.forEach(f => { f.visible = t > LS[3] - 0.2 && t < LS[4]; f.userData.speed = 0.35; });
    const vent = t > Wt('rises', 8) - 0.5 && t < LS[9] + 0.5; W.inFlow.forEach(f => { f.visible = vent && cut; f.userData.speed = 1.0; }); W.outFlow.forEach(f => { f.visible = vent; f.userData.speed = 1.0; });
    W.wind.forEach(f => { f.visible = t > Wt('catches', 10) - 0.2 && t < LS[12]; f.userData.speed = 1.6; }); W.cool.visible = t > Wt('jar', 11) && t < LS[12] && cut; W.cool.userData.speed = 1.0;
    W.drops.forEach((d, i) => { d.visible = t > Wt('jar', 11) - 0.5; const a = i * 0.63; d.position.set(TW[0] + Math.cos(a) * 0.2, 0.35 + ((i * 0.37) % 0.4), TW[1] + Math.sin(a) * 0.2); });
    W.haze.userData.update(t, 0, 0.15);
    // thermometer
    let T = 45; if (t > Wt('thick', 2) + 1.2) T = 39; if (t > Wt('white', 5) + 1.0) T = 35; if (t > Wt('rises', 8)) T = 31; if (t > Wt('pushes', 10)) T = 28; if (t > Wt('cools', 11)) T = 25; if (t > Wt('porch', 12) + 0.5) T = 24;
    if (T !== W.tLast) { W.tLast = T; const g = W.tCan.getContext('2d'); g.fillStyle = '#f3efe6'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ddd'; g.fillRect(16, 52, 120, 24); const k = (T - 20) / 26; g.fillStyle = T > 33 ? '#d0342c' : T > 28 ? '#e8902a' : '#2f8fd6'; g.fillRect(16, 52, 120 * k, 24); g.beginPath(); g.arc(16, 64, 18, 0, 7); g.fill(); g.fillStyle = '#222'; g.font = '900 46px Nunito, sans-serif'; g.fillText(T + '°C', 142, 82); W.tTex.needsUpdate = true; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), M = [0, 1.4, 0], TO = [TW[0], 4.0, TW[1]];
    sh(0, L(1), { cam: [9.0, 3.0, 11.0], cam2: [8.0, 2.6, 9.8], look: [0, 1.6, 0], fov: 44, shadow: 9, focus: M });
    sh(L(1), L(2), { cut: true, cam: [0.4, 1.7, 7.4], cam2: [0.3, 1.6, 6.8], look: [0, 1.3, -0.3], fov: 48, shadow: 5, focus: M, robot: { at: [-1.3, 0, -0.6], ry: 0.3, anim: 'Idle', seq: [[2.6, 'No']] } });
    sh(L(2), L(3), { cam: [5.6, 2.4, 6.2], cam2: [5.0, 2.2, 5.6], look: [0, 1.3, 0], fov: 44, shadow: 7, focus: M, robot: { at: [3.4, 0, -0.6], ry: -1.4, anim: 'Idle', seq: [[2.0, 'Yes']] } });
    sh(L(3), L(4), { cut: true, cam: [4.4, 1.7, 5.2], cam2: [4.0, 1.6, 4.6], look: [1.4, 1.3, 0], fov: 42, shadow: 6, focus: [2, 1.3, 0] });
    sh(L(4), L(6), { cam: [5.0, 5.4, 5.6], cam2: [4.4, 5.8, 4.6], look: [0, 2.8, 0], fov: 44, shadow: 7, focus: [0, 2.8, 0] });
    sh(L(6), L(7), { cut: true, cam: [0.4, 1.7, 7.4], look: [0, 1.3, -0.3], fov: 48, shadow: 5, focus: M });
    sh(L(7), L(9), { cut: true, cam: [0, 1.8, 8.6], cam2: [0.2, 1.7, 8.0], look: [0, 1.4, 0], fov: 50, shadow: 6, focus: M });
    sh(L(9), L(10), { cam: [-3.6, 5.2, 4.6], cam2: [-3.2, 5.4, 4.0], look: TO, fov: 44, shadow: 6, focus: TO, robot: { at: [0.8, WH + 0.16, 0.6], ry: -2.4, anim: 'Idle', seq: [[1.2, 'Yes']] } });
    sh(L(10), L(11), { cut: true, cam: [1.4, 2.6, 7.2], cam2: [1.0, 2.4, 6.6], look: [-0.8, 2.4, -0.6], fov: 48, shadow: 7, focus: [-1, 2.4, -1] });
    sh(L(11), L(12), { cut: true, cam: [0.1, 1.05, 1.3], cam2: [-0.1, 0.95, 1.1], look: [TW[0], 0.45, TW[1]], fov: 42, shadow: 3, focus: [TW[0], 0.4, TW[1]] });
    sh(L(12), L(13), { cam: [7.8, 2.0, 5.6], cam2: [7.4, 1.9, 5.2], look: [0, 1.4, 2.6], fov: 44, shadow: 8, focus: [0, 1.3, 2] });
    sh(L(13), C.DUR + 1, { cam: [7.2, 3.0, 9.6], cam2: [9.0, 4.8, 12.4], look: [0, 2.2, 0], fov: 46, shadow: 10, focus: [0, 2, 0], robot: { at: [2.4, 0, 4.6], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['degrees', 0, '45°C AFTERNOONS', 'p'], ['oven', 1, 'LIKE AN OVEN', 'p'], ['conditioner', 1, 'NO AIR CONDITIONER', 'p'], ['thick', 2, 'THICK MUD-BRICK WALLS', 'n'], ['slowly', 3, 'HEAT SOAKS IN SLOWLY', 'ok'],
    ['roof', 4, 'HOT ROOF', 'p'], ['white', 5, 'WHITE ROOF', 'n'], ['reflect', 5, 'REFLECTS SUNLIGHT', 'ok'], ['hot', 6, 'HOT, STILL AIR', 'p'], ['low', 7, 'LOW WINDOW', 'n'], ['high', 7, 'HIGH WINDOW', 'n'],
    ['rises', 8, 'HOT AIR OUT', 'ok'], ['cooler', 8, 'COOL AIR IN', 'ok'], ['catcher', 9, 'WIND CATCHER', 'n'], ['breeze', 10, 'CATCHES THE BREEZE', 'ok'], ['jar', 11, 'WATER JAR', 'n'], ['cools', 11, 'EVEN COOLER', 'ok'], ['porch', 12, 'SHADY PORCH', 'n'], ['passive', 13, 'PASSIVE COOLING', 'ok']],
  pins: [['WIND CATCHER', [TW[0], TT + 0.4, TW[1]]], ['WHITE ROOF', [1.0, WH + 0.4, 0.5]], ['THICK WALLS', [IX + 0.3, 1.2, 1.2]], ['SHADY PORCH', [1.4, WH + 0.2, IZ + 2.2]]],
}, AS);
