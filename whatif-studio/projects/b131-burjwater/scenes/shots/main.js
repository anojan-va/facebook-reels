// Burj Khalifa water system. Tower at 1:5 scale (1 unit = 5 m): Y-plan wings stepping up in a spiral, core to y=CT, spire to y=H.
// X-ray = ghost tower + riser pipes, stage tanks, pumps, down pipes, pressure valves, AC condensate line to the garden.
// A true-scale penthouse bathroom set-piece floats beside the top (PH) for the shower line. Far-off desert city around.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['coast_sand_01', 'stone_tiles_02', 'marble_01', 'asphalt_02', 'white_plaster_02'], mod: ['shrub_03', 'shrub_04', 'potted_plant_02'] });
const C0 = [60, 8.9, 95], CF0 = [-55, 8.9, 100], A0 = inView(C0, [0, 60, 0], 7, 8, 0.9), AF0 = inView(CF0, [0, 60, 0], 7, 8, -0.9);
const H = 166, CT = 132, TOP = 116, TK = [0.6, 30, 60, 90, TOP], PH = [34, 150, 0];

reel({
  env: { hdri: 'goegap', sunI: 3.4, envI: 1.1, skyRadius: 420, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 10, radius: 440, tint: '#d8c8a8' },
  build(W) {
    const r = rngf(131);
    // glass facade texture
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#8a9aa8'; g.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 256; y += 16) { g.fillStyle = '#5a6a78'; g.fillRect(0, y, 128, 3); } for (let x = 0; x < 128; x += 16) { g.fillStyle = '#c8d0d8'; g.fillRect(x, 0, 3, 256); }
    const gt = new THREE.CanvasTexture(cv); gt.colorSpace = THREE.SRGBColorSpace; gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(2, 12);
    W.glass = new THREE.MeshPhysicalMaterial({ map: gt, metalness: 0.75, roughness: 0.14, clearcoat: 0.6, emissive: new THREE.Color(0xffd890), emissiveIntensity: 0 });
    const steel = M(0xc8ccd0, 0.25, 0.9);
    W.tower = new THREE.Group(); W.add(W.tower);
    const wingN = [16, 20, 24], dh = 5.2;
    [0, 1, 2].forEach(w => { const a = Math.PI / 2 + w * 2.094; for (let j = 0; j < wingN[w]; j++) { const L = 15 * (1 - j / wingN[w]) + 1.2; const y0 = j * dh; const seg = W.box(L, dh, 7, W.glass, Math.cos(a) * (3 + L / 2), y0 + dh / 2, -Math.sin(a) * (3 + L / 2), 0.2); seg.rotation.y = a; seg.castShadow = true; W.tower.add(seg);
      const nose = W.cyl(3.5, 3.5, dh, W.glass, Math.cos(a) * (3 + L), y0 + dh / 2, -Math.sin(a) * (3 + L), 20); W.tower.add(nose); } });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 5.5, CT, 6), W.glass); core.position.y = CT / 2; core.castShadow = true; W.tower.add(core);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 2.2, H - CT, 12), M(0xb8bcc0, 0.45, 0.7)); spire.position.y = (H + CT) / 2; W.tower.add(spire);
    // ghost tower (x-ray)
    W.xray = []; const ghostM = seeThrough(0x9ab8d8, 0.08); W.tower.children.forEach(m => { const gm = m.clone(); gm.material = ghostM; gm.castShadow = false; W.add(gm); W.xray.push(gm); });
    // stage planes, tanks, pumps, risers, down pipes, valves
    const xa = o => { W.add(o); W.xray.push(o); return o; };
    W.stages = TK.slice(1).map(y => { const p = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.15, 6), new THREE.MeshBasicMaterial({ color: 0x5ab8ff, transparent: true, opacity: 0.25, depthWrite: false })); p.position.y = y; return xa(p); });
    W.tanks = TK.slice(1).map(y => xa(W.cyl(1.6, 1.6, 2.2, M(0x3a7ab8, 0.4, 0.5), -1.5, y + 1.2, 0, 20)));
    W.pumps = TK.slice(0, 4).map(y => { const pg = new THREE.Group(); pg.position.set(1.6, y + 0.6, 0); pg.add(W.box(1.4, 1.0, 1.0, M(0x2a5ad8, 0.4, 0.4), 0, 0, 0, 0.08)); const m = W.cyl(0.4, 0.4, 0.9, M(0x8a8a8a, 0.4, 0.8), 0.9, 0, 0, 16); m.rotation.z = Math.PI / 2; pg.add(m); W.add(pg); W.xray.push(pg); return pg; });
    W.risers = TK.slice(0, 4).map((y, i) => xa(W.flow([[1.6, y + 1.1, 0], [1.6, TK[i + 1] - 0.5, 0], [-1.5, TK[i + 1] + 2.2, 0]], '#5ac8ff', 0.35, 4)));
    W.riserPipes = TK.slice(0, 4).map((y, i) => xa(W.line([1.6, y + 1.1, 0.0], [1.6, TK[i + 1] + 1.8, 0.0], 0.22, steel)));
    W.failF = xa(W.flow([[2.6, 1.2, 0], [2.6, 38, 0]], '#ff5a3a', 0.35, 3));
    W.down = xa(W.flow([[-1.5, TOP + 1, 0], [-1.5, 1, 0]], '#5ac8ff', 0.32, 6)); W.downPipe = xa(W.line([-2.4, TOP, 0], [-2.4, 0.5, 0], 0.18, steel));
    W.downFlow2 = xa(W.flow([[-2.4, TOP, 0], [-2.4, 0.5, 0]], '#5ac8ff', 0.25, 6));
    W.press = xa(W.flow([[-2.4, 40, 0], [-2.4, 0.5, 0]], '#ff3a2a', 0.5, 5));
    W.burst = W.smoke(-2.4, 6, 0, 1.2, 14, 0x9ad8ff, 3); xa(W.burst);
    W.valves = []; for (let y = 6; y < TOP; y += 6) { const v = W.sph(0.55, glow(0x3aff7a, 1.6), -2.4, y, 0, 12); xa(v); W.valves.push(v); }
    // AC condensate: units on a mechanical floor, drip line to a tank, then out to the garden
    W.ac = [...Array(5)].map((_, i) => xa(W.box(1.2, 0.8, 1.0, M(0xe8e8e8, 0.4, 0.3), -4 + i * 2, 45, 3.5, 0.05)));
    W.drip = xa(W.flow([[-4, 44.5, 3.5], [0, 44.2, 3.5], [3, 44, 3.5], [3, 1, 3.5], [16, 0.6, 14], [28, 0.6, 24]], '#7ad8ff', 0.25, 5));
    // window lights for line 11
    W.floorsLit = [];
    // garden + pool + city
    W.garden = new THREE.Group(); W.add(W.garden); for (let i = 0; i < 40; i++) { const x = 20 + r() * 20, z = 18 + r() * 14; const s = W.place(i % 2 ? 'shrub_04' : 'shrub_03', x, z, 3 + r() * 3, r() * 6, 0); if (s) W.garden.add(s); }
    W.pool = W.add(W.pool(60, 20, '#4a8aa8', 0.9, 10)); W.pool.position.set(0, 0.15, 45);
    W.plaza = W.add(W.box(90, 0.12, 30, W.pbr('stone_tiles_02', { rep: 14, tint: '#e8dcc8' }), 0, 0.06, 20, 0.01));
    const cityM = [M(0xb8b0a0, 0.6), M(0x8a9aa8, 0.2, 0.6), M(0xd8d0c0, 0.7)];
    W.city = []; for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 140 + r() * 130; const h = 6 + r() * 40; const b = W.box(8 + r() * 8, h, 8 + r() * 8, cityM[i % 3], Math.cos(a) * d, h / 2, Math.sin(a) * d, 0.2); W.add(b); W.city.push(b); }
    [A0, AF0].forEach(a => { W.add(W.box(9, 8, 9, W.pbr('white_plaster_02', { rep: 2 }), a[0], 4, a[2], 0.05)); });
    // true-scale penthouse bathroom floating beside the top
    W.ph = new THREE.Group(); W.ph.position.set(...PH); W.add(W.ph); const tile = W.pbr('marble_01', { rep: 1.5 });
    W.ph.add(W.box(5, 0.15, 4, tile, 0, -0.075, 0, 0.01)); W.ph.add(W.box(5, 3, 0.12, W.pbr('white_plaster_02', { rep: 1 }), 0, 1.5, -2, 0.01)); W.ph.add(W.box(0.12, 3, 4, tile, -2.5, 1.5, 0, 0.01));
    W.ph.add(W.box(5, 0.12, 4, W.pbr('white_plaster_02', { rep: 1 }), 0, 3.06, 0, 0.01));
    W.ph.add(W.box(0.05, 2.2, 1.6, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.05, transparent: true, opacity: 0.3 }), -0.6, 1.1, -1.2, 0.005));
    const pipe = W.line([-2.42, 1.0, -1.3], [-2.42, 2.15, -1.3], 0.025, steel); W.ph.add(pipe); const arm = W.line([-2.42, 2.15, -1.3], [-2.05, 2.15, -1.3], 0.02, steel); W.ph.add(arm);
    W.head = W.cyl(0.11, 0.08, 0.05, steel, -2.0, 2.12, -1.3, 20); W.ph.add(W.head); const valve = W.cyl(0.06, 0.06, 0.05, steel, -2.42, 1.2, -1.3, 14); valve.rotation.z = Math.PI / 2; W.ph.add(valve);
    W.showerF = W.flow([[-2.0, 2.08, -1.3], [-1.95, 0.05, -1.3]], '#9ae0ff', 0.08, 1.2); W.ph.add(W.showerF);
    W.dripDot = W.sph(0.02, glow(0x9ae0ff, 1.4), -2.0, 2.05, -1.3, 8); W.ph.add(W.dripDot);
    W.ph.add(W.place('potted_plant_02', 1.6, -1.4, 0.9, 0, 0) || new THREE.Group());
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray;
    W.tower.visible = !xr; W.ph.visible = !!W.shot?.ph; W.city.forEach(b => b.visible = !xr); W.plaza.visible = W.pool.visible = W.garden.visible = !xr || t > LS[10];
    const xv = (o, on) => { o.visible = xr && on; };
    W.stages.forEach((p, i) => xv(p, t > LS[3] + i * 0.35 && t < LS[7]));
    W.tanks.forEach((tk, i) => xv(tk, t > LS[4] + (i ? 1.2 + (i - 1) * 1.1 + (i > 1 ? LS[5] - LS[4] : 0) : 1.2) || t > LS[6] + i * 0.5));
    W.pumps.forEach((p, i) => xv(p, t > LS[2] - 0.2 && (i === 0 || t > LS[5] + (i - 1) * 0.9 || t > LS[6])));
    W.riserPipes.forEach((p, i) => xv(p, t > LS[4] + (i === 0 ? 0 : (LS[5] - LS[4]) + (i - 1) * 1.2) || t > LS[6] + i * 0.6));
    W.risers.forEach((f, i) => { const on = i === 0 ? t > LS[4] + 0.6 : t > LS[5] + 0.6 + (i - 1) * 1.4 || t > LS[6] + i * 0.8; f.visible = xr && on && t < LS[7] + 0.5; f.userData.speed = 2.5; });
    xv(W.failF, t > LS[2] + 0.5 && t < LS[3]); W.failF.userData.speed = 3; { const k = (t - LS[2]) % 2.2 / 2.2; W.failF.scale.y = Math.sin(Math.PI * k) * 0.95 + 0.05; }
    xv(W.downPipe, t > LS[7] - 0.2); xv(W.downFlow2, t > LS[7] && t < LS[11]); W.downFlow2.userData.speed = 4; xv(W.down, false);
    xv(W.press, t > LS[8] + 0.5 && t < LS[9] + 0.6); W.press.userData.speed = 5; W.burst.userData.update(t, xr && t > LS[8] + 2 && t < LS[9] ? 1 : 0, 1.5);
    W.valves.forEach((v, i) => { xv(v, t > LS[9] + i * 0.12 && t < LS[11]); v.scale.setScalar(1 + 0.12 * Math.sin(t * 5 + i)); });
    W.ac.forEach(a => xv(a, t > LS[10] - 0.2 && t < LS[11])); xv(W.drip, t > LS[10] + 0.8 && t < LS[11]); W.drip.userData.speed = 3;
    // lights on line 11+
    W.glass.emissiveIntensity = t > LS[11] ? 0.18 * sm(pr(t, LS[11], LS[11] + 2)) : 0;
    // penthouse shower: dry drip on line 1, running at the end is not shown
    fl(W.showerF, false); W.dripDot.visible = t < LS[2]; W.dripDot.position.y = 2.05 - ((t * 0.7) % 1) * 2;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = C0, a0 = A0;
    sh(0, L(1), { cam: c0, cam2: [58, 9.1, 92], look: [0, 40, 0], look2: [0, 52, 0], fov: 66, shadow: 60, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    const cP = [PH[0] + 1.7, PH[1] + 1.6, PH[2] + 3.6], aP = [PH[0] - 1.0, PH[1], PH[2] - 0.1];
    sh(L(1), L(2), { cam: cP, cam2: [PH[0] + 1.5, PH[1] + 1.6, PH[2] + 3.3], look: [PH[0] - 1.3, PH[1] + 1.3, PH[2] - 1], fov: 58, shadow: 6, focus: aP, ph: true, robot: { at: aP, ry: face(aP, [PH[0] - 2, PH[1] + 2, PH[2] - 1.3]), anim: 'Idle', seq: [[0.6, 'No']] } });
    sh(L(2), L(3), { cam: [26, 10, 30], cam2: [26, 20, 30], look: [0, 12, 0], look2: [0, 26, 0], fov: 60, shadow: 40, xray: true });
    sh(L(3), L(4), { cam: [110, 70, 150], cam2: [105, 72, 142], look: [0, 64, 0], fov: 56, shadow: 80, xray: true });
    sh(L(4), L(5), { cam: [20, 6, 26], cam2: [20, 22, 26], look: [0, 6, 0], look2: [0, 28, 0], fov: 60, shadow: 40, xray: true });
    sh(L(5), L(6), { cam: [20, 32, 26], cam2: [20, 52, 26], look: [0, 32, 0], look2: [0, 58, 0], fov: 60, shadow: 40, xray: true });
    sh(L(6), L(7), { cam: [70, 20, 90], cam2: [70, 90, 90], look: [0, 30, 0], look2: [0, 110, 0], fov: 58, shadow: 80, xray: true });
    sh(L(7), L(8), { cam: [40, TOP + 10, 50], cam2: [40, 40, 50], look: [0, TOP - 8, 0], look2: [0, 20, 0], fov: 58, shadow: 60, xray: true });
    sh(L(8), L(9), { cam: [12, 5, 16], cam2: [11, 6, 15], look: [-2.4, 8, 0], fov: 58, shadow: 30, xray: true });
    sh(L(9), L(10), { cam: [24, 20, 30], cam2: [24, 50, 30], look: [-2.4, 18, 0], look2: [-2.4, 50, 0], fov: 58, shadow: 40, xray: true });
    sh(L(10), L(11), { cam: [32, 30, 46], cam2: [36, 14, 48], look: [0, 38, 3], look2: [14, 6, 14], fov: 60, shadow: 50, xray: true });
    sh(L(11), L(12), { cam: [80, 12, 104], cam2: [74, 18, 96], look: [0, 80, 0], fov: 56, shadow: 100, sun: 1.2, envI: 0.6 });
    const cF = CF0, aF = AF0;
    sh(L(12), D + 1, { cam: cF, cam2: [-53, 9.1, 97], look: [0, 40, 0], look2: [0, 50, 0], fov: 66, shadow: 60, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['eight', 0, '828 METRES TALL', 'n'], ['shower', 1, 'A SHOWER AT THE TOP', 'n'], ['pump', 2, 'ONE PUMP CAN\'T DO IT', 'p'], ['stages', 3, 'SPLIT INTO STAGES', 'n'], ['tank', 4, 'PUMP TO A TANK, FLOOR ~40', 'n'],
    ['next', 5, 'THEN TO THE NEXT TANK', 'n'], ['top', 6, 'STAGE BY STAGE TO THE TOP', 'ok'], ['gravity', 7, 'GRAVITY BRINGS IT DOWN', 'ok'], ['pressure', 8, 'TOO MUCH PRESSURE', 'p'], ['valves', 9, 'PRESSURE-REDUCING VALVES', 'ok'],
    ['conditioning', 10, 'AC DRIP WATERS THE PLANTS', 'ok'], ['tap', 11, 'WATER ON EVERY FLOOR', 'ok'], ['Burj', 12, 'BURJ KHALIFA WATER SYSTEM', 'ok']],
  pins: [],
}, AS);
