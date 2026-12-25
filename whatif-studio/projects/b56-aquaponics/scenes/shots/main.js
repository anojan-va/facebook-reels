// Aquaponics — photoreal Three.js build reel at real scale. Fish tank x[-0.8,0.8] z[-0.45,0.45] y[0,1], grow bed on a stand above
// (y 1.3..1.6) with clay pebbles, pump + riser pipe, drain trickling back. Micro view of bacteria on a pebble at V (dark, xray).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'farmland_overcast'], tex: ['leafy_grass', 'weathered_brown_planks', 'red_brick_03', 'clay_plaster', 'dirty_concrete'], mod: ['planter_box_01', 'watering_can_metal_01', 'plastic_jerrycan', 'shrub_03'] });
const V = [0, 0, 300], BY = 1.3, cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 2.6, envI: 1.0 }, ground: { tex: 'leafy_grass', rep: 2, radius: 80, tint: '#b8c890' },
  build(W) {
    const r = rngf(56);
    const wood = W.pbr('weathered_brown_planks', { rep: 1 }), brick = W.pbr('red_brick_03', { rep: 1.5 }), clayT = W.pbr('clay_plaster', { rep: 0.3, tint: '#c8784a' }), conc = W.pbr('dirty_concrete', { rep: 1.5 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa2a8, metalness: 0.9, roughness: 0.3 }), black = new THREE.MeshStandardMaterial({ color: 0x202224, roughness: 0.5 }), pvc = new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.4 });
    const acryl = new THREE.MeshStandardMaterial({ color: 0xc8dce4, metalness: 0.0, roughness: 0.05, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
    // yard
    W.add(W.box(9, 3, 0.25, brick, 0, 1.5, -2.6, 0.02)); for (let i = 0; i < 12; i++) W.add(W.box(0.14, 1.6, 0.03, wood, -4 + i * 0.75, 0.8, 7 + (i % 2) * 0.01, 0.005)); W.add(W.box(9, 0.08, 0.04, wood, 0, 1.3, 6.98, 0.005));
    W.add(W.box(3.2, 0.06, 2.2, conc, 0, 0.03, 0, 0.01)); W.place('planter_box_01', -2.2, -1.8, 1.0, 0); W.place('shrub_03', 3.0, -1.9, 1.6, 1); W.place('shrub_03', -3.4, 2.4, 1.4, 2);
    // fish tank
    W.tank = W.group(W.box(1.6, 0.04, 0.9, black, 0, 0.08, 0, 0.005)); const T = W.tank; T.position.y = 0;
    [[0, 0.55, 0.45, 1.6, 0.02], [0, 0.55, -0.45, 1.6, 0.02]].forEach(([x, y, z, w, d]) => T.add(W.box(w, 0.95, d, acryl, x, y, z, 0.002))); [-0.8, 0.8].forEach(x => T.add(W.box(0.02, 0.95, 0.9, acryl, x, 0.55, 0, 0.002)));
    for (let i = 0; i <= 4; i++) { const x = -0.8 + i * 0.4; [-0.46, 0.46].forEach(z => T.add(W.cyl(0.012, 0.012, 0.95, steel, x, 0.55, z, 8))); } [0.1, 0.55, 1.02].forEach(y => [-0.46, 0.46].forEach(z => { const b = W.cyl(0.012, 0.012, 1.62, steel, 0, y, z, 8); b.rotation.z = Math.PI / 2; T.add(b); }));
    W.waterM = new THREE.MeshStandardMaterial({ color: 0x3a88a8, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false }); W.water = W.box(1.56, 0.8, 0.86, W.waterM, 0, 0.5, 0, 0.002); T.add(W.water);
    W.fish = [...Array(10)].map((_, i) => { const g = new THREE.Group(); const fm = new THREE.MeshStandardMaterial({ color: [0x5a646a, 0x7a6a4a, 0x6a7a84][i % 3], metalness: 0.5, roughness: 0.35 }); const b = W.sph(0.07, fm, 0, 0, 0); b.scale.set(1.7, 0.85, 0.5); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 4), fm); tl.rotation.z = Math.PI / 2; tl.position.x = -0.15; tl.scale.z = 0.3; const fin = W.box(0.08, 0.04, 0.005, fm, 0, 0.06, 0, 0.002); g.add(b, tl, fin); g.userData = { rx: 0.4 + r() * 0.25, rz: 0.15 + r() * 0.17, y: 0.25 + r() * 0.5, sp: 0.4 + r() * 0.4, ph: r() * 6 }; T.add(g); return g; });
    W.waste = [...Array(40)].map(() => { const m = W.sph(0.006, new THREE.MeshStandardMaterial({ color: 0x4a3a20, roughness: 0.9 }), 0, 0, 0); m.userData = { x: (r() - 0.5) * 1.4, z: (r() - 0.5) * 0.7, ph: r() }; T.add(m); return m; });
    W.ammo = [...Array(50)].map(() => { const m = W.sph(0.012, new THREE.MeshStandardMaterial({ color: 0xd8e040, emissive: 0x909000, emissiveIntensity: 0.6, transparent: true, opacity: 0.8 }), 0, 0, 0); m.userData = { x: (r() - 0.5) * 1.4, y: 0.15 + r() * 0.7, z: (r() - 0.5) * 0.7, ph: r() * 6 }; T.add(m); return m; });
    W.hose = W.add(W.tube([[2.2, 0.03, 1.2], [1.4, 0.03, 0.9], [0.95, 1.15, 0.3], [0.7, 1.12, 0.2]], 0.015, new THREE.MeshStandardMaterial({ color: 0x2a7a3a, roughness: 0.5 })));
    W.hoseS = W.add(W.cyl(0.008, 0.012, 0.3, new THREE.MeshStandardMaterial({ color: 0xc8e8ff, transparent: true, opacity: 0.6 }), 0.7, 0.98, 0.2, 8));
    // stand + grow bed
    W.bed = new THREE.Group(); W.add(W.bed); const Bd = W.bed;
    [[-0.85, -0.5], [0.85, -0.5], [-0.85, 0.5], [0.85, 0.5]].forEach(([x, z]) => Bd.add(W.box(0.07, BY, 0.07, wood, x, BY / 2, z, 0.005))); Bd.add(W.box(1.78, 0.06, 1.06, wood, 0, BY - 0.03, 0, 0.005));
    Bd.add(W.box(1.62, 0.03, 0.92, black, 0, BY + 0.015, 0, 0.004), W.box(1.62, 0.3, 0.02, black, 0, BY + 0.15, -0.46, 0.004), W.box(0.02, 0.3, 0.92, black, -0.81, BY + 0.15, 0, 0.004), W.box(0.02, 0.3, 0.92, black, 0.81, BY + 0.15, 0, 0.004), W.box(1.62, 0.3, 0.02, acryl, 0, BY + 0.15, 0.46, 0.002));
    
    const pg = new THREE.SphereGeometry(0.019, 8, 6), pm = new THREE.MeshStandardMaterial({ color: 0xb8683a, roughness: 0.85, map: clayT.map }); const pts = [];
    for (let i = 0; i < 46; i++) for (let j = 0; j < 25; j++) pts.push([-0.78 + i * 0.0345 + (r() - 0.5) * 0.008, BY + 0.27 + (r() - 0.5) * 0.01, -0.42 + j * 0.0345 + (r() - 0.5) * 0.008]);
        W.bulk = W.box(1.58, 0.24, 0.84, pm, 0, BY + 0.15, -0.02, 0.005); Bd.add(W.bulk); W.peb = new THREE.InstancedMesh(pg, pm, pts.length); const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); pts.forEach((p, i) => { const s = 0.8 + r() * 0.45; sc.set(s, s * 0.9, s); q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)); mm.compose(new THREE.Vector3(...p), q, sc); W.peb.setMatrixAt(i, mm); }); W.peb.userData.N = pts.length; W.peb.castShadow = true; Bd.add(W.peb);
    // plants
    const leafM = new THREE.MeshStandardMaterial({ color: 0x5ab83a, roughness: 0.6, side: THREE.DoubleSide }), leafD = new THREE.MeshStandardMaterial({ color: 0x3a8a2a, roughness: 0.6, side: THREE.DoubleSide });
    W.plants = []; const lettuce = (x, z) => { const g = new THREE.Group(); g.position.set(x, BY + 0.29, z); for (let i = 0; i < 16; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.05 + (i % 4) * 0.01, 10), i % 2 ? leafM : leafD); const a = i * 2.4; l.position.set(Math.cos(a) * 0.03, 0.03 + (i % 5) * 0.012, Math.sin(a) * 0.03); l.rotation.set(-Math.PI / 2 + 0.9 * (1 - (i % 5) / 6), a, 0, 'YXZ'); g.add(l); } Bd.add(g); W.plants.push(g); return g; };
    const tomatoPlant = (x, z) => { const g = new THREE.Group(); g.position.set(x, BY + 0.29, z); g.add(W.cyl(0.006, 0.008, 0.75, new THREE.MeshStandardMaterial({ color: 0x4a7a2a }), 0, 0.37, 0, 6), W.cyl(0.006, 0.006, 0.9, wood, 0.03, 0.45, 0.02, 6)); for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.045, 8), i % 2 ? leafM : leafD); const a = i * 2.1; l.position.set(Math.cos(a) * 0.07, 0.1 + i * 0.045, Math.sin(a) * 0.07); l.rotation.set(-0.8, a, 0, 'YXZ'); g.add(l); }
      [[0.05, 0.35, 0.04], [-0.04, 0.45, 0.05], [0.03, 0.55, -0.05], [-0.05, 0.28, -0.03]].forEach(p => g.add(W.sph(0.025, new THREE.MeshStandardMaterial({ color: 0xd8301a, roughness: 0.3 }), ...p))); Bd.add(g); W.plants.push(g); return g; };
    const herb = (x, z) => { const g = new THREE.Group(); g.position.set(x, BY + 0.29, z); for (let i = 0; i < 24; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.018, 6), leafM); const a = i * 2.4, h = 0.02 + (i % 8) * 0.018; l.position.set(Math.cos(a) * 0.04, h, Math.sin(a) * 0.04); l.rotation.set(-0.6, a, 0, 'YXZ'); g.add(l); } Bd.add(g); W.plants.push(g); return g; };
    lettuce(-0.6, 0.2); lettuce(-0.6, -0.2); lettuce(-0.25, 0.05); tomatoPlant(0.2, -0.1); herb(0.55, 0.2); herb(0.55, -0.2);
    W.roots = []; W.plants.forEach(p => { for (let k = 0; k < 6; k++) { const x0 = p.position.x + (r() - 0.5) * 0.08; const rt = W.tube([[x0, BY + 0.28, 0.415], [x0 + (r() - 0.5) * 0.06, BY + 0.18, 0.418], [x0 + (r() - 0.5) * 0.1, BY + 0.06, 0.42]], 0.0025, new THREE.MeshStandardMaterial({ color: 0xf0ead8, roughness: 0.6 })); Bd.add(rt); W.roots.push(rt); } });
    // pump, riser, outlet, drain
    W.pump = W.add(W.box(0.12, 0.1, 0.1, black, 0.62, 0.15, 0.28, 0.01)); W.riser = W.add(W.tube([[0.62, 0.2, 0.28], [0.62, BY + 0.42, 0.28], [-0.35, BY + 0.42, 0.28], [-0.4, BY + 0.33, 0.28]], 0.016, pvc));
    W.drain = W.add(W.tube([[-0.7, BY + 0.22, -0.3], [-0.7, BY - 0.02, -0.3], [-0.7, 0.98, -0.3]], 0.02, pvc));
    W.trick = W.add(W.cyl(0.008, 0.012, 0.12, new THREE.MeshStandardMaterial({ color: 0xc8e8ff, transparent: true, opacity: 0.6, roughness: 0.02 }), -0.7, 0.92, -0.3, 8));
    W.upF = W.add(W.flow([[0.62, 0.2, 0.31], [0.62, BY + 0.42, 0.31], [-0.35, BY + 0.42, 0.31], [-0.4, BY + 0.3, 0.31]], '#a8783a', 0.012, 4));
    W.downF = W.add(W.flow([[0.3, BY + 0.2, 0.44], [-0.3, BY + 0.12, 0.44], [-0.7, BY + 0.0, -0.27], [-0.7, 0.9, -0.27], [-0.5, 0.6, 0.0]], '#5ab8ff', 0.012, 5));
    W.cycF = W.add(W.flow([[1.0, 0.5, 0.6], [1.0, BY + 0.5, 0.6], [0, BY + 0.75, 0.6], [-1.0, BY + 0.5, 0.6], [-1.0, 0.5, 0.6], [0, 0.25, 0.6], [1.0, 0.5, 0.6]], '#7ae06a', 0.02, 8));
    W.nitr = [...Array(40)].map(() => { const m = W.sph(0.01, new THREE.MeshStandardMaterial({ color: 0xb85ae8, emissive: 0x7020b0, emissiveIntensity: 0.8 }), 0, 0, 0); m.userData = { x: -0.75 + r() * 1.5, y: BY + 0.05 + r() * 0.2, ph: r() }; Bd.add(m); return m; });
    // fish food
    W.food = W.add(W.cyl(0.04, 0.04, 0.1, new THREE.MeshStandardMaterial({ color: 0xe8b030, roughness: 0.4 }), 0.25, 1.15, 0.6, 16)); W.pell = [...Array(30)].map(() => { const m = W.sph(0.005, new THREE.MeshStandardMaterial({ color: 0x8a5a2a }), 0, 0, 0); m.userData = { ph: r(), dx: (r() - 0.5) * 0.12, dz: (r() - 0.5) * 0.1 }; return W.add(m); });
    // micro view: bacteria on a pebble, ammonia -> nitrate
    W.micro = new THREE.Group(); W.micro.position.set(...V); W.add(W.micro); const Mi = W.micro;
    const big = W.sph(0.6, new THREE.MeshStandardMaterial({ color: 0xb8683a, roughness: 0.95, map: clayT.map, normalMap: clayT.normalMap }), 0, 1, 0); Mi.add(big);
    const bact = []; for (let i = 0; i < 40; i++) { const u = r() * 6.28, v = Math.acos(2 * r() - 1); const n = new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)); if (n.z < -0.2) continue; const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.07, 4, 8), new THREE.MeshStandardMaterial({ color: 0x4ad86a, emissive: 0x108a30, emissiveIntensity: 0.6, roughness: 0.4 })); c.position.copy(n).multiplyScalar(0.62).add(new THREE.Vector3(0, 1, 0)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-n.z, 0, n.x).normalize().lengthSq() ? new THREE.Vector3(-n.z, 0, n.x).normalize() : new THREE.Vector3(1, 0, 0)); Mi.add(c); bact.push(c); }
    W.mols = [...Array(10)].map((_, i) => { const g = new THREE.Group(); Mi.add(g); const a = new THREE.Group(), n = new THREE.Group(); g.add(a, n); a.add(W.sph(0.07, new THREE.MeshStandardMaterial({ color: 0x3a6ad8, roughness: 0.3 }), 0, 0, 0)); [0, 2.1, 4.2].forEach(t => a.add(W.sph(0.04, new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.3 }), Math.cos(t) * 0.08, -0.03, Math.sin(t) * 0.08)));
      n.add(W.sph(0.07, new THREE.MeshStandardMaterial({ color: 0x3a6ad8, roughness: 0.3 }), 0, 0, 0)); [0, 2.1, 4.2].forEach(t => n.add(W.sph(0.06, new THREE.MeshStandardMaterial({ color: 0xd83a2a, roughness: 0.3 }), Math.cos(t) * 0.1, 0, Math.sin(t) * 0.1)));
      const u = -0.9 + i * 0.2, v = 0.4 + (i % 3) * 0.35; const dir = new THREE.Vector3(Math.sin(u), (i % 3 - 1) * 0.5, Math.cos(u) * 0.8 + 0.3).normalize(); g.userData = { a, n, dir, ph: i / 10 }; return g; });
    W.mLab = [['NH₃', '#e8e040', -1.0], ['NO₃', '#c87aff', 1.0]].map(([txt, col, x]) => { const c = document.createElement('canvas'); c.width = 256; c.height = 112; const k = c.getContext('2d'); k.fillStyle = 'rgba(20,20,22,0.85)'; k.beginPath(); k.roundRect(0, 0, 256, 112, 24); k.fill(); k.fillStyle = col; k.font = 'bold 72px sans-serif'; k.textAlign = 'center'; k.fillText(txt, 128, 82); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.scale.set(0.42, 0.18, 1); s.position.set(x, 2.05, 0.3); Mi.add(s); return s; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const tankOn = t > LS[1] - 0.3; W.tank.visible = tankOn; W.tank.scale.setScalar(1);
    W.fish.forEach(g => { const u = g.userData, a = t * u.sp + u.ph; g.position.set(Math.cos(a) * u.rx, u.y + Math.sin(a * 1.7) * 0.04, Math.sin(a) * u.rz); g.rotation.y = -a - Math.PI / 2 + (u.sp < 0 ? Math.PI : 0); });
    const dirty = cl(sm(pr(t, LS[2] + 0.5, LS[3])) - sm(pr(t, Wt('trickles', 9), LS[10] + 1))), lowW = t > Wt('changing', 3) - 0.3 && t < LS[4] ? Math.sin(Math.PI * pr(t, Wt('changing', 3) - 0.3, LS[4])) : 0;
    W.waterM.color.set(new THREE.Color(0x3a88a8).lerp(new THREE.Color(0x7a8a3a), dirty)); W.waterM.opacity = 0.22 + dirty * 0.3; W.water.scale.y = 1 - 0.5 * lowW; W.water.position.y = 0.1 + 0.4 * (1 - 0.5 * lowW);
    W.waste.forEach(m => { const u = m.userData, f = (t * 0.15 + u.ph) % 1; m.visible = t > LS[2] - 0.2 && t < LS[4]; m.position.set(u.x, 0.85 - f * 0.72, u.z); });
    W.ammo.forEach((m, i) => { const u = m.userData; m.visible = i < 50 * dirty; m.position.set(u.x + Math.sin(t + u.ph) * 0.03, u.y + Math.sin(t * 0.7 + u.ph) * 0.02, u.z); });
    W.hose.visible = W.hoseS.visible = lowW > 0.02;
    // grow bed: stand + bed then pebbles pour in
    const bk = eo(pr(t, LS[4] - 0.2, LS[4] + 1.0)); W.bed.visible = bk > 0.01; W.bed.position.y = (1 - bk) * 0.6;
    W.peb.count = Math.floor(W.peb.userData.N * cl(pr(t, Wt('pebbles', 4) - 0.6, LS[5]))); W.bulk.visible = t > Wt('pebbles', 4) - 0.2;
    const gr = eo(pr(t, Wt('lettuce', 8) - 0.5, Wt('roots', 8) + 0.3)); W.plants.forEach(p => { p.visible = gr > 0.01; p.scale.setScalar(Math.max(0.01, gr)); }); W.roots.forEach(m => m.visible = t > Wt('roots', 8) - 0.6);
    W.pump.visible = W.riser.visible = t > LS[5] - 0.3; W.drain.visible = t > LS[5] - 0.3; W.trick.visible = t > Wt('trickles', 9) - 0.6;
    fl(W.upF, t > Wt('pump', 5) && t < LS[6] || (t > LS[10] && t < LS[11]), 1.5); fl(W.downF, t > Wt('trickles', 9) - 0.6 && t < LS[10] || (t > LS[10] && t < LS[11]), 1.2); fl(W.cycF, t > Wt('fertiliser', 10) - 0.8 && t < LS[11], 1.4);
    W.nitr.forEach((m, i) => { const u = m.userData; m.visible = t > LS[7] - 0.3 && t < LS[9]; m.position.set(u.x, u.y + Math.sin(t + u.ph * 6) * 0.01, 0.44); if (t > Wt('roots', 8) && i % 2) m.visible = false; });
    // fish food
    const ff = t > Wt('food', 11) - 0.8 && t < LS[12]; W.food.visible = ff; W.food.rotation.z = ff ? 1.6 : 0;
    W.pell.forEach(m => { const u = m.userData, f = (t * 0.8 + u.ph) % 1; m.visible = ff; m.position.set(0.2 + u.dx - f * 0.05, 1.12 - f * 0.4, 0.52 + u.dz - f * 0.2); });
    // micro
    const mi = t > LS[6] - 0.2 && t < LS[7]; W.micro.visible = mi;
    W.mols.forEach(g => { const u = g.userData, f = ((t - LS[6]) * 0.35 + u.ph) % 1; const d = f < 0.5 ? lerp(1.9, 0.72, f * 2) : lerp(0.72, 1.9, (f - 0.5) * 2); g.position.copy(u.dir).multiplyScalar(d).add(new THREE.Vector3(0, 1, 0)); u.a.visible = f < 0.5; u.n.visible = f >= 0.5; g.rotation.y = t * 1.5 + u.ph * 6; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [3.0, 1.8, 4.6], cam2: [2.6, 1.6, 4.0], look: [0, 0.9, 0], fov: 50, shadow: 6, focus: [1.2, 0.6, 1.3], robot: { at: [1.2, 0.06, 1.3], ry: -0.4, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [2.1, 1.3, 2.7], cam2: [1.9, 1.2, 2.4], look: [0, 0.55, 0], fov: 48, shadow: 4, focus: [0, 0.5, 0] });
    sh(L(2), L(3), { cam: [0.35, 0.65, 1.8], cam2: [0.3, 0.6, 1.6], look: [0, 0.5, 0], fov: 46, shadow: 3, focus: [0, 0.5, 0.2] });
    sh(L(3), L(4), { cam: [1.9, 1.5, 2.3], cam2: [1.8, 1.4, 2.1], look: [0.2, 0.6, 0], fov: 48, shadow: 4, focus: [0.3, 0.6, 0] });
    sh(L(4), L(5), { cam: [2.4, 2.2, 3.0], cam2: [2.2, 2.0, 2.7], look: [0, 1.15, 0], fov: 50, shadow: 5, focus: [0, 1.2, 0] });
    sh(L(5), L(6), { cam: [1.8, 1.3, 1.7], cam2: [1.7, 1.25, 1.55], look: [0.35, 1.0, 0.1], fov: 48, shadow: 4, focus: [0.4, 1.0, 0.2] });
    sh(L(6), L(7), { cam: [V[0] + 0.4, 1.35, V[2] + 2.7], cam2: [V[0] + 0.25, 1.25, V[2] + 2.3], look: [V[0], 1.05, V[2]], fov: 48, shadow: 4, focus: [V[0], 1, V[2] + 0.4], xray: true });
    sh(L(7), L(8), { cam: [0.55, 1.75, 1.15], cam2: [0.5, 1.7, 1.0], look: [0.05, 1.45, 0.3], fov: 46, shadow: 3, focus: [0.05, 1.45, 0.4] });
    sh(L(8), Wt('roots', 8) - 0.4, { cam: [1.5, 2.1, 2.2], cam2: [1.4, 2.0, 2.0], look: [0, 1.65, 0], fov: 48, shadow: 4, focus: [0, 1.65, 0] });
    sh(Wt('roots', 8) - 0.4, L(9), { cam: [0.25, 1.5, 0.95], cam2: [0.2, 1.48, 0.85], look: [-0.1, 1.45, 0.3], fov: 46, shadow: 2, focus: [-0.1, 1.45, 0.42] });
    sh(L(9), L(10), { cam: [-1.5, 1.4, 1.7], cam2: [-1.4, 1.3, 1.55], look: [-0.55, 1.05, 0.0], fov: 48, shadow: 4, focus: [-0.6, 1.1, 0] });
    sh(L(10), L(11), { cam: [2.5, 1.9, 3.4], cam2: [2.3, 1.8, 3.1], look: [0, 1.05, 0], fov: 50, shadow: 5, focus: [0, 1, 0.3] });
    sh(L(11), L(12), { cam: [1.6, 1.75, 2.5], cam2: [1.5, 1.7, 2.3], look: [0.15, 0.95, 0.2], fov: 48, shadow: 4, focus: [0.2, 0.9, 0.4] });
    sh(L(12), D + 1, { cam: [3.0, 2.0, 4.3], cam2: [3.3, 2.2, 4.8], look: [0.1, 1.1, 0], fov: 50, shadow: 6, focus: [1.3, 0.7, 1.0], robot: { at: [1.35, 0.06, 1.0], ry: -0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['water', 0, 'VERY LITTLE WATER', 'n'], ['fish', 1, 'FISH TANK', 'n'], ['ammonia', 2, 'WASTE → AMMONIA', 'p'], ['poisons', 2, 'POISONS THE FISH', 'p'], ['changing', 3, 'ENDLESS WATER CHANGES', 'p'], ['pebbles', 4, 'GROW BED + CLAY PEBBLES', 'n'], ['pump', 5, 'PUMP', 'n'],
    ['bacteria', 6, 'BACTERIA', 'n'], ['nitrate', 6, 'AMMONIA → NITRATE', 'ok'], ['plants', 7, 'PLANT FOOD', 'ok'], ['roots', 8, 'ROOTS DRINK NITRATE', 'n'], ['trickles', 9, 'CLEAN WATER BACK DOWN', 'ok'], ['fertiliser', 10, 'FREE FERTILISER', 'ok'], ['ninety', 11, '90% LESS WATER', 'ok'], ['food', 11, 'ONLY ADD FISH FOOD', 'n'], ['aquaponics', 12, 'AQUAPONICS', 'ok']],
  pins: [],
}, AS);
