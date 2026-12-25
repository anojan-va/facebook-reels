// Bamboo stilt house — photoreal Three.js build reel at real scale. House footprint x[-2.4,2.4] z[-1.9,1.9], floor FY=2.4, wall plates FY+2.3,
// steep gable roof (ridge along x) with 0.9 m overhangs. River to +z, flood plane rises in lines 0 and 6. Grove at (-10,-10), trough/rack at (7..10, 5).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'dry_orchard_meadow'], tex: ['leafy_grass', 'dirty_concrete', 'clay_plaster', 'forest_ground_04'], mod: ['shrub_03', 'shrub_04', 'grass_medium_01', 'wooden_crate_01', 'painted_wooden_bench', 'boulder_01'] });
const FY = 2.4, PY = FY + 2.3, RY = PY + 1.9, PX = [-2.4, 0, 2.4], PZ = [-1.9, 0, 1.9], GR = [-10, -10], TR = [7, 5];
const cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.0, envI: 1.0 }, ground: { tex: 'leafy_grass', rep: 3, radius: 120, tint: '#a8b880' },
  build(W) {
    const r = rngf(59), V3 = (a) => new THREE.Vector3(...a);
    // textures
    const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const bamT = cv(64, 256, (k, w, h) => { const g = k.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#9a8a48'); g.addColorStop(0.5, '#d8c47a'); g.addColorStop(1, '#9a8a48'); k.fillStyle = g; k.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { k.fillStyle = `rgba(90,70,30,${0.08 + Math.random() * 0.1})`; k.fillRect(Math.random() * w, 0, 1, h); } k.fillStyle = '#6a5a28'; k.fillRect(0, h - 10, w, 6); k.fillStyle = '#e8d890'; k.fillRect(0, h - 14, w, 3); });
    const bamM = new THREE.MeshStandardMaterial({ map: bamT, roughness: 0.42, metalness: 0.0 });
    const greenM = new THREE.MeshStandardMaterial({ map: bamT, color: 0x9ac860, roughness: 0.5 });
    const weaveT = cv(128, 128, (k, w, h) => { k.clearRect(0, 0, w, h); const s = 32; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const over = ((x + y) / s) % 2 === 0; k.fillStyle = over ? '#d8c088' : '#b89c60'; k.fillRect(x + 2, y + 3, s - 4, s - 6); k.fillStyle = over ? '#c0a468' : '#c8b078'; k.fillRect(x + 3, y + 2, s - 6, 2); } }); weaveT.repeat.set(4, 4);
    const weaveM = new THREE.MeshStandardMaterial({ map: weaveT, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
    const slatT = cv(256, 64, (k, w, h) => { for (let x = 0; x < w; x += 16) { const g = k.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, '#8a7a40'); g.addColorStop(0.5, '#d0bc78'); g.addColorStop(1, '#8a7a40'); k.fillStyle = g; k.fillRect(x, 0, 15, h); k.fillStyle = '#3a3018'; k.fillRect(x + 15, 0, 1, h); } }); slatT.repeat.set(1.5, 1);
    const slatM = new THREE.MeshStandardMaterial({ map: slatT, roughness: 0.6 });
    const thatchT = cv(256, 256, (k, w, h) => { k.fillStyle = '#7a6438'; k.fillRect(0, 0, w, h); for (let row = 0; row < 8; row++) for (let i = 0; i < 500; i++) { const x = Math.random() * w, y = row * 32 + Math.random() * 8; k.strokeStyle = ['#c8a860', '#a88a48', '#d8bc78', '#8a7038'][i % 4]; k.lineWidth = 1 + Math.random(); k.beginPath(); k.moveTo(x, y); k.lineTo(x + (Math.random() - 0.5) * 4, y + 30 + Math.random() * 8); k.stroke(); } }); thatchT.repeat.set(1, 1);
    const thatchM = new THREE.MeshStandardMaterial({ map: thatchT, roughness: 0.95 });
    const rattan = new THREE.MeshStandardMaterial({ color: 0x5a3a1a, roughness: 0.7 }), conc = W.pbr('dirty_concrete', { rep: 1 }), mud = W.pbr('clay_plaster', { rep: 0.6, tint: '#a87a50' });
    const culm = (a, b, rad, m = bamM, par = null) => { const me = W.line(a, b, rad, m), L = V3(a).distanceTo(V3(b)), uv = me.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * L / 0.42); me.receiveShadow = true; if (par) par.add(me); else W.add(me); return me; };
    // river + flood
    W.river = new THREE.Mesh(new THREE.PlaneGeometry(300, 50), W.waterM('#5a7a6a', 0.9, 6)); W.river.rotation.x = -Math.PI / 2; W.river.position.set(0, 0.03, 36); W.add(W.river);
    W.flood = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), W.waterM('#7a6a4a', 0.88, 8)); W.flood.rotation.x = -Math.PI / 2; W.add(W.flood);
    W.floodF = [-1.2, 0, 1.2].map(x => W.add(W.flow([[x, 1.0, 9], [x, 1.0, 0], [x, 1.0, -9]], '#c8e0ff', 0.06, 6)));
    // old flooded huts
    W.huts = [[-8, -4, 0.3], [7, -7, 1.2], [-3, -11, 2]].map(([x, z, a]) => { W.add(W.cyl(1.6, 1.6, 2.2, mud, x, 1.1, z, 24)); const roof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.8, 24), thatchM); roof.position.set(x, 3.1, z); roof.castShadow = true; W.add(roof); W.add(W.box(0.8, 1.6, 0.1, new THREE.MeshStandardMaterial({ color: 0x2a1a10 }), x + Math.sin(a) * 1.58, 0.8, z + Math.cos(a) * 1.58, 0.01)).rotation.y = a; });
    for (let i = 0; i < 16; i++) { const x = -20 + r() * 40, z = -20 + r() * 24; if (Math.abs(x) < 5 && Math.abs(z) < 5) continue; W.place(i % 3 ? 'shrub_04' : 'shrub_03', x, z, 0.8 + r() * 0.8, r() * 6); }
    for (let i = 0; i < 30; i++) { const x = -14 + r() * 28, z = -8 + r() * 16; if (Math.abs(x) < 3.5 && Math.abs(z) < 3) continue; W.place('grass_medium_01', x, z, 0.8 + r() * 0.6, r() * 6); }
    // grove
    W.grove = new THREE.Group(); W.add(W.grove); W.groveC = [];
    const leafM = new THREE.MeshStandardMaterial({ color: 0x5a9a3a, roughness: 0.6, side: THREE.DoubleSide });
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 3.2, x = GR[0] + Math.cos(a) * d, z = GR[1] + Math.sin(a) * d, h = 7 + r() * 3, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = (r() - 0.5) * 0.12; g.rotation.x = (r() - 0.5) * 0.12; W.grove.add(g); culm([0, 0, 0], [0, h, 0], 0.05 + r() * 0.03, greenM, g);
      for (let k = 0; k < 9; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.07), leafM); const la = r() * 6.28; l.position.set(Math.cos(la) * 0.25, h * (0.6 + r() * 0.4), Math.sin(la) * 0.25); l.rotation.set(r() - 0.5, la, -0.4); g.add(l); } g.userData.h = h; W.groveC.push(g); }
    W.tens = new THREE.Group(); W.tens.position.set(-6, 1.2, -2); W.add(W.tens); culm([-1.5, 0, 0], [1.5, 0, 0], 0.05, bamM, W.tens); W.tens.add(W.box(0.15, 0.4, 0.3, rattan, -1.6, 0, 0, 0.02), W.box(0.15, 0.4, 0.3, rattan, 1.6, 0, 0, 0.02));
    W.tensF = [-1, 1].map(s => { const f = W.flow([[s * 1.8, 1.2, -2 + 0], [s * 2.8, 1.2, -2]].map(p => [p[0] - 6, p[1], p[2]]), '#ff8a3a', 0.05, 2); return W.add(f); });
    // treatment trough + drying rack
    W.trough = W.group(W.box(3.2, 0.5, 0.06, conc, TR[0], 0.25, TR[1] - 0.45, 0.01), W.box(3.2, 0.5, 0.06, conc, TR[0], 0.25, TR[1] + 0.45, 0.01), W.box(0.06, 0.5, 0.9, conc, TR[0] - 1.6, 0.25, TR[1], 0.01), W.box(0.06, 0.5, 0.9, conc, TR[0] + 1.6, 0.25, TR[1], 0.01));
    W.troughW = W.add(W.box(3.14, 0.02, 0.84, W.waterM('#6a8a5a', 0.85, 1), TR[0], 0.42, TR[1], 0.002)); W.soak = []; for (let i = 0; i < 7; i++) W.soak.push(culm([TR[0] - 1.45, 0.3 + (i % 2) * 0.08, TR[1] - 0.3 + i * 0.1], [TR[0] + 1.45, 0.3 + (i % 2) * 0.08, TR[1] - 0.3 + i * 0.1], 0.04));
    W.rack = new THREE.Group(); W.add(W.rack); const RX = TR[0] + 3.2; [[-1, 0], [1, 0]].forEach(([s]) => { culm([RX - 0.5, 0, TR[1] + s * 1.3], [RX, 1.6, TR[1] + s * 1.3], 0.03, bamM, W.rack); culm([RX + 0.5, 0, TR[1] + s * 1.3], [RX, 1.6, TR[1] + s * 1.3], 0.03, bamM, W.rack); }); culm([RX, 1.6, TR[1] - 1.5], [RX, 1.6, TR[1] + 1.5], 0.03, bamM, W.rack);
    for (let i = 0; i < 9; i++) { const z = TR[1] - 1.2 + i * 0.3, s = i % 2 ? 1 : -1; culm([RX + s * 1.3, 0, z], [RX - s * 0.15, 1.75, z], 0.04, bamM, W.rack); }
    // ---- the house (W.H sways as a whole) ----
    W.H = new THREE.Group(); W.add(W.H); const H = W.H;
    W.foot = []; PX.forEach(x => PZ.forEach(z => { W.foot.push(W.add(W.box(0.45, 0.55, 0.45, conc, x, 0.22, z, 0.01))); }));
    W.posts = []; PX.forEach(x => PZ.forEach(z => { const g = new THREE.Group(); H.add(g); culm([x, 0.48, z], [x, FY + 0.05, z], 0.075, bamM, g); W.posts.push(g); }));
    W.floor = new THREE.Group(); H.add(W.floor); PZ.forEach(z => culm([-2.8, FY - 0.06, z], [2.8, FY - 0.06, z], 0.075, bamM, W.floor)); for (let x = -2.4; x <= 2.41; x += 0.4) culm([x, FY + 0.04, -2.2], [x, FY + 0.04, 2.2], 0.035, bamM, W.floor);
    W.floor.add(W.box(5.4, 0.04, 4.3, slatM, 0, FY + 0.095, 0, 0.004));
    W.frame = []; [[-2.4, -1.9], [0, -1.9], [2.4, -1.9], [-2.4, 1.9], [-0.55, 1.9], [0.55, 1.9], [2.4, 1.9], [-2.4, 0], [2.4, 0]].forEach(([x, z]) => { const g = new THREE.Group(); H.add(g); culm([x, FY + 0.1, z], [x, PY, z], 0.06, bamM, g); W.frame.push(g); });
    W.plates = new THREE.Group(); H.add(W.plates); [-1.9, 1.9].forEach(z => culm([-2.7, PY, z], [2.7, PY, z], 0.06, bamM, W.plates)); [-2.4, 2.4].forEach(x => culm([x, PY, -2.2], [x, PY, 2.2], 0.06, bamM, W.plates)); culm([-0.55, FY + 2.0, 1.9], [0.55, FY + 2.0, 1.9], 0.045, bamM, W.plates);
    W.braces = []; const br = (a, b) => { const g = new THREE.Group(); H.add(g); culm(a, b, 0.045, bamM, g); W.braces.push(g); };
    PZ.forEach(z => { br([-2.4, 0.6, z], [0, FY - 0.15, z]); br([2.4, 0.6, z], [0, FY - 0.15, z]); }); [-2.4, 2.4].forEach(x => { br([x, 0.6, -1.9], [x, FY - 0.15, 0]); br([x, 0.6, 1.9], [x, FY - 0.15, 0]); });
    [-1.9, 1.9].forEach(z => { br([-2.4, FY + 0.2, z], [-1.2, PY - 0.1, z]); br([2.4, FY + 0.2, z], [1.2, PY - 0.1, z]); });
    // lashings + pins at the stilt tops
    W.lash = []; const tg = new THREE.TorusGeometry(0.085, 0.011, 6, 20); PX.forEach(x => PZ.forEach(z => { const g = new THREE.Group(); g.position.set(x, FY - 0.06, z); H.add(g); for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(tg, rattan); t.rotation.set(Math.PI / 2 + (k % 2 ? 0.5 : -0.5), 0, 0); t.position.y = -0.1 + k * 0.045; t.scale.setScalar(1 + (k % 2) * 0.05); g.add(t); } const pin = W.cyl(0.014, 0.014, 0.3, new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.6 }), 0, 0, 0, 8); pin.rotation.x = Math.PI / 2; g.add(pin); W.lash.push(g); }));
    // woven walls
    W.walls = []; const wl = (w, h, x, y, z, ry) => { const m = W.box(w, h, 0.02, weaveM, 0, 0, 0, 0.001); m.position.set(x, y, z); m.rotation.y = ry; H.add(m); W.walls.push(m); };
    const wh = PY - FY - 0.15, wy = FY + 0.12 + wh / 2; wl(4.8, wh, 0, wy, -1.93, 0); wl(1.85, wh, -1.48, wy, 1.93, 0); wl(1.85, wh, 1.48, wy, 1.93, 0); wl(1.1, PY - FY - 2.05, 0, FY + 2.0 + (PY - FY - 2.05) / 2 + 0.0, 1.93, 0); wl(3.8, wh, -2.43, wy, 0, Math.PI / 2); wl(3.8, wh, 2.43, wy, 0, Math.PI / 2);
    const gs = new THREE.Shape(); gs.moveTo(-1.95, 0); gs.lineTo(1.95, 0); gs.lineTo(0, RY - PY); gs.closePath(); [-2.43, 2.43].forEach(x => { const m = new THREE.Mesh(new THREE.ShapeGeometry(gs), weaveM); m.rotation.y = Math.PI / 2; m.position.set(x, PY, 0); H.add(m); W.walls.push(m); });
    W.door = W.box(0.95, 1.9, 0.03, slatM, 0.0, FY + 1.07, 1.95, 0.004); H.add(W.door);
    // roof: two thatch slopes, 45 deg, eaves at z = +-2.8
    W.roof = new THREE.Group(); H.add(W.roof); const sl = Math.hypot(2.8, RY - (PY - 0.9)); [-1, 1].forEach(s => { const m = W.box(6.4, 0.14, sl, thatchM, 0, (RY + PY - 0.9) / 2, s * 1.4, 0.01); m.rotation.x = s * Math.atan2(RY - (PY - 0.9), 2.8); m.castShadow = true; W.roof.add(m); culm([-3.2, PY - 0.95, s * 2.75], [3.2, PY - 0.95, s * 2.75], 0.04, bamM, W.roof); }); culm([-3.3, RY + 0.06, 0], [3.3, RY + 0.06, 0], 0.07, bamM, W.roof);
    // rain + eave drips
    W.rainH = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 0.4, 4), new THREE.MeshBasicMaterial({ color: 0xc8dcea, transparent: true, opacity: 0.45 }), 700); W.rainH.userData.p = [...Array(700)].map(() => [-9 + r() * 18, -7 + r() * 14, r()]); W.rainH.frustumCulled = false; W.add(W.rainH);
    W.drip = [-1, 1].map(s => W.add(W.flow([...Array(13)].map((_, i) => [-3 + i * 0.5, PY - 0.95, s * 2.85]), '#c8e4ff', 0.0, 1)));
    W.eave = []; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, m = W.cyl(0.012, 0.012, 0.35, new THREE.MeshBasicMaterial({ color: 0xc8dcea, transparent: true, opacity: 0.7 }), 0, 0, 0, 4); m.userData = { x: -3 + (i >> 1) * 0.5, z: s * 2.85, ph: r() }; W.eave.push(W.add(m)); }
    W.windF = [3.2, 4.2, 5.4].map(y => W.add(W.flow([[-9, y, 3.5], [0, y + 0.3, 3.5], [9, y, 3.5]], '#e8f4ff', 0.05, 5)));
    W.airF = [-1.2, 0, 1.2].map(x => W.add(W.flow([[x, FY + 1.1, -5], [x, FY + 1.2, 0], [x, FY + 1.1, 5]], '#a8e8ff', 0.04, 5)));
    // under-house life
    W.under = [W.place('painted_wooden_bench', -0.8, -0.4, 1, 0.1), W.place('wooden_crate_01', 1.3, -0.9, 0.9, 0.4)];
    W.heatF = [W.add(W.flow([[-4, 3.6, 4.5], [0, 3.4, 3.4], [3, 3.3, 3.0]], '#ffd24a', 0.04, 3))];
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // floods
    const f0 = sm(pr(t, LS[0] + 0.8, LS[1] - 0.3)) - sm(pr(t, LS[1] + 0.2, LS[1] + 3)), f6 = sm(pr(t, LS[6] - 0.3, LS[6] + 1.6)) - sm(pr(t, LS[7] + 0.3, LS[7] + 2.5));
    const lvl = Math.max(f0 * 1.25, f6 * 1.65); W.flood.visible = lvl > 0.04; W.flood.position.y = lvl;
    W.floodF.forEach(f => { fl(f, t > LS[6] + 0.8 && t < LS[7], 1.5); f.position.y = 1.65 - 1.0; });
    // grove growing
    const gk = eo(pr(t, LS[2] - 0.3, Wt('fast', 2) + 0.8)); W.grove.visible = t > LS[2] - 0.4; W.groveC.forEach((g, i) => g.scale.set(1, Math.max(0.01, cl(gk * 1.3 - i * 0.012)), 1));
    W.tens.visible = t > Wt('weight', 2) - 0.6 && t < LS[3]; W.tensF.forEach(f => fl(f, W.tens.visible, 1.5));
    // treatment
    const tOn = t > LS[3] - 0.3 && t < LS[4]; W.trough.visible = W.troughW.visible = tOn; W.soak.forEach((m, i) => { m.visible = tOn; m.position.y = 0.32 + Math.sin(t * 1.5 + i) * 0.01; }); W.rack.visible = t > Wt('dries', 3) - 0.5 && t < LS[4];
    // house stages
    const fk = eo(pr(t, LS[4] - 0.2, Wt('footings', 4) + 0.3)); W.foot.forEach((m, i) => { m.visible = fk > 0.01; m.scale.y = Math.max(0.01, cl(fk * 1.5 - i * 0.05)); });
    W.posts.forEach((g, i) => { const k = eo(pr(t, Wt('footings', 4) + 0.2 + i * 0.12, Wt('footings', 4) + 1.0 + i * 0.12)); g.visible = k > 0.01; g.position.y = -(1 - k) * 2.6; });
    const flk = eo(pr(t, LS[5] - 0.2, Wt('stilts', 5) + 0.6)); W.floor.visible = flk > 0.01; W.floor.position.y = (1 - flk) * 3;
    W.frame.forEach((g, i) => { const k = eo(pr(t, LS[7] - 0.4 + i * 0.08, LS[7] + 0.4 + i * 0.08)); g.visible = k > 0.01; g.scale.y = Math.max(0.01, k); g.position.y = (FY + 0.1) * (1 - Math.max(0.01, k)); }); W.plates.visible = t > LS[7] + 0.6;
    W.braces.forEach((g, i) => { const k = eo(pr(t, Wt('braces', 7) - 0.4 + i * 0.15, Wt('braces', 7) + 0.2 + i * 0.15)); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)); });
    W.lash.forEach((g, i) => { g.visible = t > LS[5] + 1; g.children.forEach((c, k) => c.visible = t > Wt('lashed', 8) - 0.8 + k * 0.15 || t > LS[9]); });
    const wk = eo(pr(t, LS[9] - 0.2, Wt('walls', 9) + 0.5)); W.walls.forEach((m, i) => { m.visible = wk > 0.01; m.scale.y = Math.max(0.01, cl(wk * 1.4 - i * 0.05)); }); W.door.visible = wk > 0.9;
    const rk = eo(pr(t, LS[10] - 0.2, Wt('roof', 10) + 0.6)); W.roof.visible = rk > 0.01; W.roof.position.y = (1 - rk) * 3;
    // sway in wind
    const sw = t > Wt('flex', 8) - 0.3 && t < LS[9] ? Math.sin(Math.PI * pr(t, Wt('flex', 8) - 0.3, LS[9])) : 0; W.H.rotation.z = Math.sin(t * 2.6) * 0.022 * sw; W.windF.forEach(f => fl(f, sw > 0.05, 2.5));
    W.airF.forEach(f => fl(f, t > Wt('air', 9) - 0.6 && t < LS[10], 1.2));
    // rain
    const rain = t > Wt('rain', 10) - 1.2 && t < LS[11]; W.rainH.visible = rain; if (rain) { const mm = new THREE.Matrix4(); W.rainH.userData.p.forEach(([x, z, ph], i) => { const inR = Math.abs(x) < 3.2 && Math.abs(z) < 2.8, yEnd = inR ? RY - Math.abs(z) + 0.1 : 0, f = (t * 1.4 + ph) % 1, y = lerp(12, yEnd, f); mm.makeTranslation(x, y, z); W.rainH.setMatrixAt(i, mm); }); W.rainH.instanceMatrix.needsUpdate = true; }
    W.drip.forEach(f => f.visible = false); W.eave.forEach(m => { const u = m.userData, f = (t * 1.6 + u.ph) % 1; m.visible = rain && t > Wt('roof', 10); m.position.set(u.x, PY - 1.0 - f * (PY - 1.0), u.z); });
    W.under.forEach(m => m && (m.visible = t > LS[11] - 0.3)); fl(W.heatF[0], t > LS[11] && t < LS[12], 1);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [9, 4.5, 17], cam2: [8, 4, 15], look: [-1, 1.4, -4], fov: 54, shadow: 25, focus: [-1, 1, -4] });
    sh(L(1), L(2), { cam: [5.5, 1.9, 11.5], cam2: [5, 1.7, 10.5], look: [1.5, 1.2, 3.5], fov: 50, shadow: 10, focus: [2.2, 0.8, 5.2], robot: { at: [2.2, 0, 5.2], ry: -0.4, anim: 'Idle' } });
    sh(L(2), Wt('weight', 2) - 0.6, { cam: [GR[0] + 9, 2.2, GR[1] + 8], cam2: [GR[0] + 8.2, 2.6, GR[1] + 7.3], look: [GR[0], 4.2, GR[1]], fov: 54, shadow: 14, focus: [GR[0], 3, GR[1]] });
    sh(Wt('weight', 2) - 0.6, L(3), { cam: [-6, 1.6, 2.6], cam2: [-6, 1.5, 2.2], look: [-6, 1.2, -2], fov: 50, shadow: 5, focus: [-6, 1.2, -2] });
    sh(L(3), L(4), { cam: [TR[0] + 2, 2.6, TR[1] + 6.5], cam2: [TR[0] + 2.2, 2.4, TR[1] + 5.8], look: [TR[0] + 1.4, 0.6, TR[1]], fov: 50, shadow: 8, focus: [TR[0] + 1.4, 0.6, TR[1]] });
    sh(L(4), L(5), { cam: [6, 3.2, 8.5], cam2: [5.5, 2.9, 7.8], look: [0, 1.0, 0], fov: 52, shadow: 10, focus: [0, 1, 0] });
    sh(L(5), L(6), { cam: [7.5, 3.8, 10], cam2: [7, 3.6, 9.3], look: [0, 1.8, 0], fov: 52, shadow: 10, focus: [0, 1.8, 0] });
    sh(L(6), L(7), { cam: [9, 2.6, 10], cam2: [8.5, 2.4, 9.4], look: [0, 1.7, 0], fov: 52, shadow: 12, focus: [0, 1.7, 0] });
    sh(L(7), L(8), { cam: [7.5, 4.2, 11], cam2: [7, 4.0, 10.2], look: [0, 2.6, 0], fov: 52, shadow: 12, focus: [0, 2.6, 0] });
    sh(L(8), Wt('flex', 8) - 0.3, { cam: [3.3, FY + 0.15, 2.85], cam2: [3.05, FY + 0.05, 2.6], look: [2.4, FY - 0.08, 1.9], fov: 46, shadow: 3, focus: [2.4, FY - 0.08, 1.9] });
    sh(Wt('flex', 8) - 0.3, L(9), { cam: [8.5, 4.6, 13], cam2: [8, 4.4, 12.4], look: [0, 3.0, 0], fov: 52, shadow: 14, focus: [0, 3, 0] });
    sh(L(9), L(10), { cam: [5, FY + 1.6, 7], cam2: [4.6, FY + 1.5, 6.4], look: [0, FY + 1.1, 0], fov: 50, shadow: 8, focus: [0, FY + 1.1, 1.9] });
    sh(L(10), L(11), { cam: [10, 4.8, 15], cam2: [9.4, 4.6, 14], look: [0, 3.8, 0], fov: 54, shadow: 16, focus: [0, 3.8, 0] });
    sh(L(11), L(12), { cam: [4.2, 1.1, 6], cam2: [3.8, 1.0, 5.4], look: [0, 1.1, -0.5], fov: 52, shadow: 8, focus: [0, 0.9, 0] });
    sh(L(12), D + 1, { cam: [7, 3.0, 12], cam2: [7.8, 3.4, 13.5], look: [0.5, 3.0, 0], fov: 54, shadow: 14, focus: [2.9, 1, 4.3], robot: { at: [2.9, 0, 4.3], ry: -0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['floods', 0, 'FLOODS EVERY YEAR', 'p'], ['dry', 1, 'A HOME THAT STAYS DRY', 'n'], ['fast', 2, 'GROWS FAST', 'ok'], ['steel', 2, 'STRONG AS STEEL IN TENSION', 'ok'], ['insects', 3, 'TREATED AGAINST INSECTS', 'n'], ['footings', 4, 'CONCRETE FOOTINGS', 'n'],
    ['stilts', 5, 'FLOOR ON STILTS', 'n'], ['underneath', 6, 'WATER FLOWS UNDER', 'ok'], ['braces', 7, 'DIAGONAL BRACES', 'n'], ['lashed', 8, 'PINNED + LASHED', 'n'], ['flex', 8, 'FLEXES, DOESN\'T SNAP', 'ok'], ['walls', 9, 'WOVEN WALLS', 'n'], ['air', 9, 'AIR FLOWS THROUGH', 'ok'],
    ['roof', 10, 'STEEP ROOF', 'n'], ['overhangs', 10, 'WIDE OVERHANGS', 'n'], ['cool', 11, 'COOL, DRY SHADE', 'ok'], ['house', 12, 'BAMBOO STILT HOUSE', 'ok']],
  pins: [],
}, AS);
