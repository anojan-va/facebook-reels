// Solar water pump — well at origin (shaft to y -30, water from -30 to -22, shown in x-ray), solar frame at PS, controller CT, tank on tower at TK, field x 10..34.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['dry_ground_01', 'forest_ground_04', 'stone_wall', 'dirty_concrete'], mod: ['wooden_bucket_02', 'shrub_03'] });
const PS = [-9, 0, -2], CT = [-3, 0, 1.4], TK = [5, 0, -7], TH = 6, face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const ROWS = [...Array(13)].map((_, i) => -9 + i * 1.5);

reel({
  env: { hdri: 'dry_meadow', sunI: 3.4, envI: 1.0, skyRadius: 220, skyHeight: 10 }, ground: { tex: 'dry_ground_01', rep: 40, radius: 500, tint: '#b8a078' },
  build(W) {
    const r = rngf(110);
    // well
    W.add(W.cyl(1.0, 1.05, 0.8, W.pbr('stone_wall', { rep: 1 }), 0, 0.4, 0, 24, true)); W.add(W.cyl(0.9, 0.9, 0.05, W.mat.dark, 0, 0.05, 0, 24));
    W.wellCover = W.cyl(1.05, 1.05, 0.06, W.pbr('dirty_concrete', { rep: 1 }), 0, 0.82, 0, 24); W.add(W.wellCover);
    // solar frame + panels
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 384; const g = cv.getContext('2d'); g.fillStyle = '#122a52'; g.fillRect(0, 0, 256, 384); g.strokeStyle = '#8aa0c8'; g.lineWidth = 2;
    for (let x = 0; x <= 256; x += 42.6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); } for (let y = 0; y <= 384; y += 42.6) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    g.strokeStyle = '#c8d0e0'; g.lineWidth = 8; g.strokeRect(0, 0, 256, 384); const pt = new THREE.CanvasTexture(cv); pt.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.MeshPhysicalMaterial({ map: pt, roughness: 0.15, metalness: 0.3, clearcoat: 1 });
    W.frame = new THREE.Group(); W.frame.position.set(...PS); W.add(W.frame);
    [[-2.4, 1.0], [2.4, 1.0], [-2.4, -1.0], [2.4, -1.0]].forEach(([x, z]) => W.frame.add(W.box(0.1, z > 0 ? 1.0 : 2.2, 0.1, W.mat.galv, x, z > 0 ? 0.5 : 1.1, z, 0.01)));
    W.panels = []; W.tilt = new THREE.Group(); W.tilt.position.set(0, 1.6, 0); W.tilt.rotation.x = 0.6; W.frame.add(W.tilt);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.05), pm); m.rotation.x = -Math.PI / 2; m.position.set(-1.65 + i * 1.65, 0.05, -0.55 + j * 1.1); m.castShadow = true; W.tilt.add(m); W.panels.push(m); }
    W.tilt.add(W.box(5, 0.06, 2.3, W.mat.galv, 0, 0, 0, 0.01));
    // controller
    W.ctrl = new THREE.Group(); W.ctrl.position.set(...CT); W.add(W.ctrl); W.ctrl.add(W.box(0.1, 1.2, 0.1, W.mat.galv, 0, 0.6, 0, 0.01)); W.ctrl.add(W.box(0.6, 0.5, 0.25, W.mat.white, 0, 1.35, 0.1, 0.03));
    W.led = W.sph(0.04, new THREE.MeshBasicMaterial({ color: 0x3aff6a }), 0.18, 1.48, 0.24); W.ctrl.add(W.led);
    W.cab1 = W.add(W.tube([[PS[0] + 1, 1.2, PS[2] - 0.2], [PS[0] + 2, 0.05, PS[2] + 1.2], [CT[0] - 0.5, 0.05, CT[2]], [CT[0], 1.1, CT[2] + 0.1]], 0.03, W.mat.black, 0.1));
    W.cab2 = W.add(W.tube([[CT[0], 1.1, CT[2] + 0.1], [CT[0] + 0.5, 0.05, CT[2]], [-1.1, 0.05, 0.6], [-0.3, 0.84, 0.3]], 0.03, W.mat.black, 0.1));
    W.e1 = W.add(W.flow([[PS[0] + 1, 1.25, PS[2] - 0.2], [PS[0] + 2, 0.1, PS[2] + 1.2], [CT[0] - 0.5, 0.1, CT[2]], [CT[0], 1.15, CT[2] + 0.1]], '#ffe04a', 0.06, 4));
    W.e2 = W.add(W.flow([[CT[0], 1.15, CT[2] + 0.1], [CT[0] + 0.5, 0.1, CT[2]], [-1.1, 0.1, 0.6], [-0.3, 0.9, 0.3], [-0.3, -26, 0.3]], '#ffe04a', 0.06, 10));
    W.rays = [-1.6, 0, 1.6].map(x => W.add(W.flow([[PS[0] + x - 6, 18, PS[2] + 10], [PS[0] + x, 2.2, PS[2]]], '#fff07a', 0.08, 5)));
    // well shaft (x-ray)
    W.shaft = W.add(W.cyl(0.8, 0.8, 30, new THREE.MeshPhysicalMaterial({ color: 0x8a7a6a, transparent: true, opacity: 0.25, roughness: 0.8, depthWrite: false, side: THREE.DoubleSide }), 0, -15, 0, 24, true));
    W.wwater = W.add(W.cyl(0.78, 0.78, 8, W.waterM('#3a7ab8', 0.7, 1), 0, -26, 0, 24));
    W.layers = [[-4, '#8a6a4a'], [-12, '#7a6a5a'], [-22, '#6a6a6a']].map(([y, c], i) => W.add(W.box(5, i ? 8 : 4, 0.2, new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.22, depthWrite: false }), 0, y, -1.2, 0.01)));
    W.pump = new THREE.Group(); W.add(W.pump); W.pump.add(W.cyl(0.32, 0.32, 1.6, W.mat.steel, 0, 0, 0, 20)); W.imp = W.box(0.5, 0.06, 0.12, W.mat.brass, 0, -0.5, 0.35, 0.01); W.pump.add(W.imp);
    W.riser = W.add(W.cyl(0.07, 0.07, 1, W.mat.dark, 0.3, 0, -0.2, 10)); W.riser.geometry.translate(0, 0.5, 0);
    W.up = W.add(W.flow([[0.3, -25, -0.2], [0.3, 0.9, -0.2], [0.3, 1.4, -1], [TK[0] - 1.2, 1.4, TK[2] + 0.6], [TK[0] - 1.2, TH + 2.8, TK[2] + 0.6], [TK[0] - 0.3, TH + 2.8, TK[2]]], '#5ac8ff', 0.07, 14));
    W.pipeUp = W.add(W.tube([[0.3, 0.84, -0.2], [0.3, 1.2, -0.8], [TK[0] - 1.2, 0.3, TK[2] + 0.6], [TK[0] - 1.2, TH + 2.8, TK[2] + 0.6], [TK[0] - 0.3, TH + 2.8, TK[2]]], 0.06, W.mat.dark, 0.05));
    // tank tower
    W.tower = new THREE.Group(); W.tower.position.set(...TK); W.add(W.tower);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { W.tower.add(W.line([x * 1.4, 0, z * 1.4], [x, TH, z], 0.08, W.mat.galv)); });
    [2, 4].forEach(y => { const k = 1.4 - 0.4 * y / TH; [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([a, b, c, d]) => W.tower.add(W.line([a * k, y, b * k], [c * k, y, d * k], 0.05, W.mat.galv))); });
    W.tower.add(W.box(2.6, 0.15, 2.6, W.mat.galv, 0, TH, 0, 0.02));
    W.tank = W.cyl(1.4, 1.4, 2.6, new THREE.MeshPhysicalMaterial({ color: 0x2a4a3a, roughness: 0.5, transparent: true, opacity: 0.55, depthWrite: false }), 0, TH + 1.38, 0, 32); W.tower.add(W.tank);
    W.twater = W.cyl(1.34, 1.34, 1, W.waterM('#3a8ad8', 0.85, 1), 0, TH + 0.1, 0, 32); W.twater.geometry.translate(0, 0.5, 0); W.tower.add(W.twater);
    W.tower.add(W.cyl(1.45, 1.45, 0.1, W.mat.dark, 0, TH + 2.72, 0, 32));
    W.tower.add(W.cyl(0.06, 0.06, TH, W.mat.dark, 1.0, TH / 2, 0.9, 10));
    // field
    const soil = W.pbr('forest_ground_04', { rep: 1, tint: '#6a5038' }); W.add(W.box(26, 0.06, 21, soil, 22, 0.03, 0, 0.01));
    W.crops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), ROWS.length * 22); W.crops.frustumCulled = false; W.crops.castShadow = true;
    const m4 = new THREE.Matrix4(); let n = 0; ROWS.forEach(z => { for (let i = 0; i < 22; i++) { const s = 0.8 + r() * 0.5; m4.compose(new THREE.Vector3(11 + i * 1.05, 0.22, z), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.8, s)); W.crops.setMatrixAt(n++, m4); } }); W.plants = []; ROWS.forEach(z => { for (let i = 0; i < 12; i++) { const p = W.place('shrub_03', 11.5 + i * 2, z, 1, r() * 6, 0); p.userData.s = 2.4 + r() * 0.8; W.plants.push(p); } });
    W.main = W.add(W.tube([[TK[0] + 1.0, TH, TK[2] + 0.9], [TK[0] + 1.0, 0.08, TK[2] + 0.9], [10.2, 0.08, TK[2] + 0.9], [10.2, 0.08, 9.5]], 0.07, W.mat.dark, 0.02));
    W.drips = ROWS.map(z => W.add(W.line([10.2, 0.06, z], [34, 0.06, z], 0.025, W.mat.black)));
    W.down = W.add(W.flow([[TK[0] + 1.0, TH, TK[2] + 0.9], [TK[0] + 1.0, 0.15, TK[2] + 0.9], [10.2, 0.15, TK[2] + 0.9], [10.2, 0.15, 9.5]], '#5ac8ff', 0.08, 10));
    W.dflow = ROWS.map(z => W.add(W.flow([[10.2, 0.1, z], [34, 0.1, z]], '#5ac8ff', 0.04, 8)));
    W.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0x7ad8ff }), ROWS.length * 22); W.drops.frustumCulled = false; W.add(W.drops);
    // buckets + robot props
    W.bk = [W.place('wooden_bucket_02', 1.6, 2.4, 1, 0, 0), W.place('wooden_bucket_02', 2.4, 2.0, 1, 1, 0)];
    W.trail = W.add(W.flow([[2.2, 0.08, 2.6], [8, 0.08, 4], [16, 0.08, 6], [26, 0.08, 7]], '#e8d8b0', 0.05, 12));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, night = !!s.night;
    // panels pop
    W.frame.visible = t > LS[2] - 0.2; const fk = eo(pr(t, LS[2], LS[2] + 1)); W.frame.scale.setScalar(Math.max(0.01, fk)); W.panels.forEach((p, i) => { const k = eo(pr(t, LS[2] + 0.8 + i * 0.4, LS[2] + 1.3 + i * 0.4)); p.visible = k > 0.01; p.scale.setScalar(Math.max(0.01, k)); });
    W.cab1.visible = W.cab2.visible = t > LS[3]; W.ctrl.visible = t > LS[4] - 0.2; W.ctrl.scale.setScalar(Math.max(0.01, eo(pr(t, LS[4] - 0.2, LS[4] + 0.5)))); W.led.visible = t > Wt('just', 4) && !night;
    const sun = !night && (t < LS[11] || t > Wt('rises', 11));
    W.rays.forEach(f => { f.visible = sun && t > LS[3] && t < LS[5] && !xr; f.userData.speed = 4; }); W.e1.visible = sun && t > LS[3] + 0.6; W.e1.userData.speed = 3;
    W.e2.visible = sun && t > LS[4] + 0.6 && (t < LS[5] || t > LS[6]); W.e2.userData.speed = 4;
    // well x-ray
    W.shaft.visible = W.wwater.visible = xr; W.layers.forEach(l => l.visible = xr); W.wellCover.visible = t > LS[5] + 0.5 && !xr;
    const py = lerp(0.5, -26, sm(pr(t, LS[5] + 0.4, LS[6] - 0.3))); W.pump.visible = xr && t > LS[5] && t < LS[7] + 1; W.pump.position.set(0, py, 0);
    W.imp.rotation.y = t > LS[6] && sun ? t * 20 : 0; W.riser.visible = xr && t > LS[5]; W.riser.position.y = py + 0.8; W.riser.scale.y = Math.max(0.01, 0.9 - py - 0.8);
    W.pipeUp.visible = t > LS[6] - 0.5; const pumping = sun && t > LS[6] + 0.5; W.up.visible = pumping && t < LS[11] + 5; W.up.userData.speed = 5;
    // tank
    W.tower.visible = t > LS[7] - 0.5; W.tower.scale.y = Math.max(0.01, eo(pr(t, LS[7] - 0.5, LS[7] + 0.6)));
    const lvl = t < LS[7] ? 0 : lerp(0.05, 2.4, sm(pr(t, LS[7] + 0.5, LS[9]))) - (t > LS[9] ? 0.5 * pr(t, LS[9], LS[11]) : 0); W.twater.scale.y = Math.max(0.01, lvl); W.twater.visible = lvl > 0.02;
    // field water
    const fOn = t > LS[9] + 0.5; W.down.visible = fOn && t < LS[12] + 5; W.down.userData.speed = 4; W.main.visible = t > LS[9] - 0.3; W.drips.forEach(d => d.visible = t > LS[9] + 1);
    W.dflow.forEach(f => { f.visible = t > LS[9] + 1.2; f.userData.speed = 3; });
    const dk = t > LS[10], m4 = new THREE.Matrix4(); let n = 0; ROWS.forEach(z => { for (let i = 0; i < 22; i++) { const ph = ((t * 0.9 + i * 0.37 + z * 0.13) % 1); m4.makeTranslation(11.5 + (i % 12) * 2 + 0.25, dk ? 0.35 - ph * 0.3 : -5, z + 0.05); W.drops.setMatrixAt(n++, m4); } }); W.drops.instanceMatrix.needsUpdate = true;
    const gk = sm(pr(t, LS[9] + 1, LS[12])); W.plants.forEach(p => p.scale.setScalar(p.userData.s * (0.35 + 0.65 * gk)));
    W.bk.forEach(b => b.visible = t < LS[2]); W.trail.visible = t > LS[1] && t < LS[2]; W.trail.userData.speed = 1;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [26, 9, 24], cam2: [22, 8, 22], look: [6, 1, -2], fov: 54, shadow: 40, focus: [6, 1, -2] });
    const a1 = [2.2, 0, 1.4], l1 = [-6, 1, -4], c1 = rob(a1, l1, 7, 1.8);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.4, c1[1], c1[2] + 0.5], look: [-1, 1, -1], fov: 54, shadow: 20, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[1.6, 'No']] } });
    sh(L(2), L(3), { cam: [-3, 3.6, 7], cam2: [-4, 3.4, 7.4], look: [-9, 1.4, -2], fov: 54, shadow: 20, focus: [-9, 1.4, -2] });
    sh(L(3), L(4), { cam: [-2, 3, 6.5], cam2: [-2.6, 2.8, 6], look: [-7, 1.2, -1], fov: 56, shadow: 20, focus: [-7, 1.2, -1] });
    sh(L(4), L(5), { cam: [-1.2, 1.9, 3.8], cam2: [-1.4, 1.8, 3.5], look: [-3, 1.3, 1.4], fov: 52, shadow: 10, focus: [-3, 1.3, 1.4] });
    sh(L(5), L(6), { cam: [5, -8, 16], cam2: [4, -12, 15], look: [0, -10, 0], look2: [0, -20, 0], fov: 56, shadow: 30, focus: [0, -14, 0], xray: true });
    sh(L(6), L(7), { cam: [4, -14, 14], cam2: [3, -6, 13], look: [0, -18, 0], look2: [0, -4, 0], fov: 56, shadow: 30, focus: [0, -12, 0], xray: true });
    sh(L(7), L(8), { cam: [12, 5, 6], cam2: [11, 6, 5], look: [5, 5, -7], fov: 56, shadow: 30, focus: [5, 5, -7] });
    sh(L(8), L(9), { cam: [9, 8.6, -0.5], cam2: [9.4, 8.6, -1.5], look: [5, 7.2, -7], fov: 52, shadow: 20, focus: [5, 7.2, -7] });
    sh(L(9), L(10), { cam: [17, 7, 11], cam2: [18, 6.5, 9], look: [10, 1.5, -4], fov: 56, shadow: 30, focus: [10, 1.5, -4] });
    sh(L(10), L(11), { cam: [14, 1.3, 2.4], cam2: [14.6, 1.3, 2.2], look: [12.5, 0.2, -0.2], fov: 50, shadow: 10, focus: [12.5, 0.2, -0.2] });
    const tr = C.Wt('rises', 11);
    sh(L(11), tr, { cam: [22, 5, 18], cam2: [21, 5, 17.5], look: [4, 2.5, -4], fov: 56, shadow: 40, focus: [4, 2.5, -4], night: true });
    sh(tr, L(12), { cam: [21, 5, 17.5], cam2: [20, 5, 17], look: [4, 2.5, -4], fov: 56, shadow: 40, focus: [4, 2.5, -4] });
    const aF = [9.2, 0, 2.6], lF = [4, 4, -6], cF = rob(aF, lF, 8, 2.2);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 0.5, cF[1] + 0.2, cF[2] - 0.3], look: [5, 3.6, -5], fov: 58, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['electricity', 0, 'DEEP WELL, NO POWER', 'p'], ['hours', 1, 'BUCKETS TAKE HOURS', 'p'], ['panels', 2, 'SOLAR PANELS', 'n'], ['electricity', 3, 'SUNLIGHT -> ELECTRICITY', 'n'], ['controller', 4, 'CONTROLLER', 'n'],
    ['pump', 5, 'PUMP ON A LONG PIPE', 'n'], ['pushes', 6, 'SUN SHINES = WATER UP', 'ok'], ['tank', 7, 'BIG TANK, TALL STAND', 'n'], ['batteries', 8, 'NO BATTERIES: THE TANK STORES IT', 'ok'], ['gravity', 9, 'GRAVITY DOES THE WORK', 'ok'],
    ['drip', 10, 'DRIP LINES', 'ok'], ['bills', 11, 'NO FUEL, NO BILLS', 'ok'], ['pump', 12, 'SOLAR WATER PUMP', 'ok']],
  pins: [],
}, AS);
