// Septic system — photoreal Three.js build reel (library/build3d.js). Underground parts are shown in x-ray shots.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast'], tex: ['leafy_grass', 'dry_ground_01', 'dry_ground_rocks', 'clay_plaster', 'corrugated_iron_02', 'dirty_concrete'],
  mod: ['shrub_03', 'shrub_04', 'rock_07', 'propane_tank', 'barrel_03', 'potted_plant_02'] });
const TX = 1.1, TZ = 0.6, TB = -1.65, TT = -0.25, BX = 0.35, LV = -0.48, HX = -5.2, HW = 4, DF = [3.2, 7.6], DY = -0.5, PIPES = [-0.9, 0, 0.9];

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.0 }, ground: { tex: 'leafy_grass', tint: '#c0c8a8', rep: 2.4, holes: [[0, 0, 1.45]] },
  build(W) {
    W.house = W.hut(HX, -0.2, HW, 3.6, 0, { tint: '#efe6d6' }); W.place('shrub_03', -7.6, 2.4, 1.2, 0.2); W.place('shrub_04', 2.4, -3.4, 1.1, 1.0); W.place('potted_plant_02', -3.0, 2.0, 1, 0.3); W.place('rock_07', 8.6, 2.6, 0.8, 0.4);
    const conc = W.pbr('dirty_concrete', { rep: 0.6 }), soil = W.pbr('dry_ground_01', { rep: 1, tint: '#7a6248' });
    // pit: soil walls + cover disc (grass before digging, fresh soil after backfill)
    W.pitWall = W.cyl(1.45, 1.45, 1.9, soil, 0, -0.95, 0, 48, true); W.pitWall.material = soil.clone(); W.pitWall.material.side = THREE.DoubleSide; W.add(W.pitWall); W.pitFloor = new THREE.Mesh(new THREE.CircleGeometry(1.45, 40), soil); W.pitFloor.rotation.x = -Math.PI / 2; W.pitFloor.position.y = -1.88; W.add(W.pitFloor);
    const disc = (m) => { const g = new THREE.CircleGeometry(1.5, 48); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.5, p.getY(i) / 2.5); const o = new THREE.Mesh(g, m); o.rotation.x = -Math.PI / 2; o.position.y = 0.004; o.receiveShadow = true; W.add(o); return o; };
    W.coverG = disc(W.pbr('leafy_grass', { rep: 1, tint: '#c0c8a8' })); W.coverS = disc(W.pbr('dry_ground_01', { rep: 1, tint: '#8a6e50' }));
    W.mound = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), soil); W.mound.scale.set(1.2, 0.5, 0.8); W.mound.position.set(0, 0, -2.4); W.mound.castShadow = true; W.add(W.mound);
    // tank: walls (front hidden in x-ray), lid slab with two access lids
    W.tank = new THREE.Group(); W.add(W.tank); const t = 0.08, H = TT - TB, cy = (TT + TB) / 2;
    W.tFront = W.box(2 * TX + 2 * t, H, t, conc, 0, cy, TZ + t / 2, 0.01);
    W.tank.add(W.box(2 * TX + 2 * t, H, t, conc, 0, cy, -TZ - t / 2, 0.01), W.tFront, W.box(t, H, 2 * TZ, conc, -TX - t / 2, cy, 0, 0.01), W.box(t, H, 2 * TZ, conc, TX + t / 2, cy, 0, 0.01), W.box(2 * TX + 2 * t, t, 2 * TZ + 2 * t, conc, 0, TB - t / 2, 0, 0.01));
    W.tTop = W.box(2 * TX + 2 * t, t, 2 * TZ + 2 * t, conc, 0, TT + t / 2, 0, 0.01); W.tank.add(W.tTop);
    W.lids = W.group(W.cyl(0.28, 0.28, 0.26, conc, -0.6, TT + 0.13, 0, 24), W.cyl(0.28, 0.28, 0.26, conc, 0.75, TT + 0.13, 0, 24)); W.tank.add(W.lids);
    // baffle wall with a mid-height opening
    W.baffle = new THREE.Group(); W.tank.add(W.baffle); W.baffle.add(W.box(t, -1.05 - TB, 2 * TZ, conc, BX, (TB - 1.05) / 2, 0, 0.005), W.box(t, TT + 0.08 - (-0.72), 2 * TZ, conc, BX, (TT - 0.72) / 2, 0, 0.005));
    // contents
    const lm = (c, o) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, transparent: true, opacity: o, depthWrite: false });
    W.liq1 = W.box(1, 1, 2 * TZ - 0.02, lm(0x5a4228, 0.78), 0, 0, 0, 0.001); W.liq2 = W.box(1, 1, 2 * TZ - 0.02, lm(0x6a8a8a, 0.6), 0, 0, 0, 0.001); W.sludge = W.box(1, 1, 2 * TZ - 0.03, new THREE.MeshStandardMaterial({ color: 0x2e2218, roughness: 0.9, normalMap: W.rip }), 0, 0, 0, 0.002); W.scum = W.box(1, 0.05, 2 * TZ - 0.03, new THREE.MeshStandardMaterial({ color: 0xc9b25a, roughness: 0.6 }), 0, 0, 0, 0.002);
    [W.liq1, W.liq2, W.sludge, W.scum].forEach(o => { o.renderOrder = 3; W.tank.add(o); });
    const dots = (n, c, r) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }), n); m.frustumCulled = false; W.add(m); return m; };
    W.solids = dots(36, 0x3a2a1a, 0.035); W.grease = dots(26, 0xe6cc5a, 0.025);
    // pipes: inlet from the house, outlet + header + perforated drain pipes
    const pvc = W.mat.pvc; W.inlet = W.tube([[HX + HW / 2 + 0.05, -0.42, 0], [-2.0, -0.44, 0], [-TX - 0.1, -0.46, 0]], 0.055, pvc, 0.1, 40); W.add(W.inlet);
    W.outlet = W.tube([[TX + 0.1, LV - 0.02, 0], [2.2, LV - 0.02, 0], [DF[0], DY, 0]], 0.055, pvc, 0.1, 40); W.add(W.outlet);
    W.header = W.cyl(0.055, 0.055, 1.9, pvc, DF[0], DY, 0, 16); W.header.rotation.x = Math.PI / 2; W.add(W.header);
    const holeT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#e8e8e2'; g.fillRect(0, 0, 256, 32); g.fillStyle = '#222'; for (let x = 8; x < 256; x += 22) { g.beginPath(); g.arc(x, 24, 4, 0, 7); g.fill(); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(6, 1); return tx; })();
    const perf = new THREE.MeshStandardMaterial({ map: holeT, roughness: 0.4 });
    W.drains = PIPES.map(z => { const p = W.cyl(0.05, 0.05, DF[1] - DF[0], perf, (DF[0] + DF[1]) / 2, DY, z, 16); p.rotation.z = Math.PI / 2; W.add(p); return p; });
    W.gravel = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.04, 0), new THREE.MeshStandardMaterial({ color: 0x8a8680, roughness: 0.9 }), 540); W.gravel.frustumCulled = false; W.add(W.gravel);
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), r = rngf(8); let k = 0; PIPES.forEach(z => { for (let i = 0; i < 180; i++) { q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)); m4.compose(new THREE.Vector3(DF[0] + 0.1 + r() * (DF[1] - DF[0] - 0.1), DY - 0.15 + r() * 0.3, z + (r() - 0.5) * 0.42), q, new THREE.Vector3(1, 1, 1).multiplyScalar(0.7 + r() * 0.7)); W.gravel.setMatrixAt(k++, m4); } }); W.gravel.instanceMatrix.needsUpdate = true; }
    W.trench = PIPES.map(z => { const m = W.box(DF[1] - DF[0], 0.02, 0.5, W.pbr('dry_ground_rocks', { rep: 0.8, tint: '#9a948a' }), (DF[0] + DF[1]) / 2, 0.01, z, 0.002); W.add(m); return m; });
    W.trenchG = PIPES.map(z => { const m = W.box(DF[1] - DF[0], 0.03, 0.55, W.pbr('dry_ground_01', { rep: 0.8, tint: '#7a6a52' }), (DF[0] + DF[1]) / 2, 0.012, z, 0.002); W.add(m); return m; });
    // vent stack up the house wall
    const VX = HX + HW / 2 + 0.1; W.vent = W.cyl(0.05, 0.05, 4.1, pvc, VX, (-0.42 + 3.7) / 2, 0.9, 16); W.add(W.vent); W.ventJ = W.tube([[VX, -0.42, 0.0], [VX, -0.42, 0.9]], 0.05, pvc, 0, 8); W.add(W.ventJ);
    // yard mess (before the tank)
    W.puddle = W.pool(2.4, 1.8, '#4a3a26', 0.97, 1.2); W.puddle.material.envMapIntensity = 0.22; W.puddle.material.roughness = 0.22; W.puddle.position.set(-2.0, 0.01, 1.1); W.add(W.puddle);
    W.stub = W.cyl(0.05, 0.05, 0.3, pvc, HX + HW / 2 + 0.15, 0.25, 0.6, 12); W.stub.rotation.z = Math.PI / 2; W.add(W.stub); W.dribble = W.stream(0.025, 0.24, 0x6a5a40, 0.6); W.dribble.position.set(HX + HW / 2 + 0.3, 0.25, 0.6); W.add(W.dribble);
    W.smell = [0, 1, 2].map(k => W.add(W.flow([[-2.6 + k * 0.6, 0.1, 1.0], [-2.4 + k * 0.6, 0.8, 1.3], [-2.8 + k * 0.6, 1.6, 1.1], [-2.5 + k * 0.6, 2.4, 1.4]], '#9ad84a', 0.012, 4)));
    W.flies = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 6, 4), new THREE.MeshStandardMaterial({ color: 0x111111 }), 24); W.flies.frustumCulled = false; W.add(W.flies);
    // flows
    W.fIn = W.add(W.flow([[HX + HW / 2, -0.4, 0], [-TX - 0.1, -0.44, 0], [-TX + 0.3, -0.7, 0]], '#c8a060', 0.03, 8));
    W.fOver = [0, 1].map(k => W.add(W.flow([[TX - 0.2, TT - 0.02, -0.3 + k * 0.6], [TX + 0.3, TT + 0.05, -0.3 + k * 0.6], [TX + 0.8, -0.05, -0.4 + k * 0.8], [TX + 1.3, 0.02, -0.5 + k]], '#8a6a40', 0.02, 4)));
    W.fMid = W.add(W.flow([[-0.6, -0.85, 0], [BX - 0.1, -0.88, 0], [BX + 0.15, -0.88, 0], [0.7, -0.6, 0], [TX - 0.05, LV, 0]], '#9fd4ff', 0.025, 6));
    W.fOut = W.add(W.flow([[TX, LV, 0], [2.2, LV - 0.02, 0], [DF[0], DY, 0]], '#9fd4ff', 0.03, 6));
    W.fDrain = PIPES.map(z => W.add(W.flow([[DF[0], DY, 0], [DF[0] + 0.1, DY, z], [DF[1], DY, z]], '#9fd4ff', 0.02, 10)));
    W.seep = []; PIPES.forEach(z => { for (let i = 0; i < 6; i++) { const x = DF[0] + 0.5 + i * 0.7; W.seep.push(W.add(W.flow([[x, DY - 0.05, z], [x + 0.05, DY - 0.5, z], [x, DY - 1.0, z]], '#5ab8ff', 0.012, 3))); } });
    W.gas = [0, 1].map(k => W.add(W.flow([[-0.5 + k * 0.6, TT - 0.05, 0], [-TX - 0.2, -0.38, 0], [VX, -0.38, 0.6], [VX, 3.7, 0.9], [VX + 0.3 * (k ? 1 : -1), 4.6, 1.0]], '#9ad84a', 0.014, 12)));
    W.fPump = W.add(W.flow([[-0.6, TB + 0.1, 0], [-0.6, 0.3, 0], [-0.9, 0.8, 1.0], [-1.7, 0.9, 2.2]], '#5a4028', 0.03, 8));
    // pump truck tank + hose
    W.ptank = W.group(W.cyl(0.5, 0.5, 1.7, W.mat.white, -2.4, 0.85, 2.4, 32), W.box(1.9, 0.08, 0.8, W.mat.dark, -2.4, 0.33, 2.4, 0.01), W.cyl(0.25, 0.25, 0.12, W.mat.rubber, -2.0, 0.25, 2.85, 20), W.cyl(0.25, 0.25, 0.12, W.mat.rubber, -2.0, 0.25, 1.95, 20)); W.ptank.children[0].rotation.z = Math.PI / 2; W.ptank.children[2].rotation.x = W.ptank.children[3].rotation.x = Math.PI / 2; W.hose = W.tube([[-0.6, TT + 0.3, 0], [-0.4, 0.6, 0.8], [-1.0, 0.6, 1.2], [-1.7, 0.8, 2.2]], 0.04, W.mat.rubber, 0.2, 40); W.add(W.hose);
    // x-ray backdrop: a soil section behind everything
    const sec = new THREE.Mesh(new THREE.PlaneGeometry(18, 2.6), W.pbr('dry_ground_01', { rep: 1, tint: '#5a4632' })); sec.position.set(1.5, -1.3, -1.0); W.add(sec);
    const grassLine = W.box(18, 0.08, 0.1, new THREE.MeshStandardMaterial({ color: 0x4a6a2a, roughness: 0.9 }), 1.5, -0.04, -0.98, 0.002); W.add(grassLine); W.xray = [sec, grassLine];
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, xr = !!s.xray, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    // yard mess until the tank goes in
    const mess = t < LS[3]; W.puddle.visible = W.stub.visible = W.dribble.visible = mess; W.puddle.scale.set(0.4 + 0.6 * sm(pr(t, LS[1] - 1, LS[2])), 1, 0.4 + 0.6 * sm(pr(t, LS[1] - 1, LS[2]))); W.smell.forEach(f => { f.visible = t > LS[1] && mess; f.userData.speed = 0.6; });
    W.flies.visible = t > LS[1] && mess; if (W.flies.visible) { const r = rngf(4); for (let i = 0; i < 24; i++) { const a = r() * 6.28, tt = t * (2 + r() * 3) + a, rr = 0.4 + r() * 0.6; m4.compose(v.set(-2.0 + Math.cos(tt) * rr, 0.3 + Math.sin(tt * 1.7) * 0.15 + r() * 0.3, 1.1 + Math.sin(tt) * rr * 0.6), q, one); W.flies.setMatrixAt(i, m4); } W.flies.instanceMatrix.needsUpdate = true; }
    // dig + lower the tank
    const dug = t > Wt('digs', 2) - 0.2; W.coverG.visible = !dug; W.pitWall.visible = W.pitFloor.visible = dug && !xr && t < LS[3]; W.mound.visible = dug && t < LS[3]; W.coverS.visible = t > LS[3] - 0.2 && t < LS[13] && !xr; if (t > LS[13]) W.coverG.visible = true;
    const lowK = sm(pr(t, Wt('lowers', 2), Wt('tank', 2) + 0.8)); W.tank.visible = t > Wt('lowers', 2) - 0.3; W.tank.position.y = (1 - lowK) * 3.0; W.tFront.visible = !xr; W.tTop.visible = !xr || true;
    W.baffle.visible = t > Wt('wall', 6) - 0.3; W.baffle.position.y = (1 - eo(pr(t, Wt('wall', 6) - 0.3, Wt('wall', 6) + 0.5))) * 1.6;
    // levels
    const fill = sm(pr(t, LS[3], LS[4] + 1.5)); let lv = lerp(TB + 0.05, LV, fill); const over = t > Wt('fills', 5) - 0.5 && t < LS[6]; if (over) lv = lerp(LV, TT - 0.02, sm(pr(t, Wt('fills', 5) - 0.5, Wt('fills', 5) + 0.6)));
    const split = W.baffle.visible && t > Wt('wall', 6) + 0.5, x1 = split ? BX - 0.04 : TX - 0.01; const sl = lerp(0.02, 0.32, sm(pr(t, Wt('sink', 4), LS[12]))) * (1 - 0.85 * sm(pr(t, Wt('pumped', 12), Wt('pumped', 12) + 2.0)));
    const set = (o, a, b, y0, y1) => { o.visible = y1 - y0 > 0.01 && W.tank.visible; o.scale.set(b - a, Math.max(0.01, y1 - y0), 1); o.position.set((a + b) / 2, (y0 + y1) / 2, 0); };
    set(W.liq1, -TX + 0.01, x1, TB, lv); set(W.sludge, -TX + 0.01, x1, TB, TB + sl); const scumOn = t > Wt('grease', 4); W.scum.visible = scumOn && W.liq1.visible; W.scum.scale.set(x1 + TX - 0.03, 1, 1); W.scum.position.set((-TX + x1) / 2, lv - 0.025, 0);
    const f2 = sm(pr(t, Wt('passes', 7) - 0.5, LS[8])); set(W.liq2, BX + 0.04, TX - 0.01, TB, split ? lerp(TB + 0.01, LV, f2) : TB); if (!split) W.liq2.visible = false;
    // particles in chamber 1
    W.solids.visible = W.grease.visible = xr && t > Wt('heavy', 4) - 0.5;
    if (W.solids.visible) { const r = rngf(9); for (let i = 0; i < 36; i++) { const ph = r(), f = Math.min(1, (t - Wt('heavy', 4)) * 0.25 + ph * 0.6); const y = lerp(lv - 0.1, TB + sl + 0.03, sm(Math.max(0, f))); m4.compose(v.set(-TX + 0.15 + r() * (x1 + TX - 0.3), y, (r() - 0.5) * 0.9), q, one); W.solids.setMatrixAt(i, m4); }
      for (let i = 0; i < 26; i++) { const ph = r(), f = Math.min(1, (t - Wt('grease', 4)) * 0.3 + ph * 0.5); const y = lerp(TB + 0.3, lv - 0.04, sm(Math.max(0, f))); m4.compose(v.set(-TX + 0.15 + r() * (x1 + TX - 0.3), y, (r() - 0.5) * 0.9), q, one); W.grease.setMatrixAt(i, m4); } W.solids.instanceMatrix.needsUpdate = W.grease.instanceMatrix.needsUpdate = true; }
    // pipes appear
    W.inlet.visible = t > LS[3] - 0.3; W.outlet.visible = t > Wt('somewhere', 8) - 0.6; const dfOn = t > Wt('trenches', 9) - 0.3; [W.header, ...W.drains, W.gravel].forEach(o => { o.visible = dfOn && t > Wt('pipes', 9) - 0.3; });
    W.trench.forEach(o => { o.visible = dfOn && t < LS[10] && !xr; }); W.trenchG.forEach(o => { o.visible = t > LS[10] && !xr; });
    W.vent.visible = W.ventJ.visible = t > Wt('vent', 11) - 0.4; W.vent.scale.y = Math.max(0.01, eo(pr(t, Wt('vent', 11) - 0.4, Wt('vent', 11) + 0.6)));
    // flows
    W.fIn.visible = xr && t > LS[3] && t < LS[12]; W.fIn.userData.speed = 1.2;
    W.fOver.forEach(f => { f.visible = over && t > Wt('overflows', 5) - 0.3; f.userData.speed = 1.0; });
    W.fMid.visible = xr && split && t > Wt('clearer', 7) - 0.3 && t < LS[12]; W.fMid.userData.speed = 0.8;
    W.fOut.visible = W.outlet.visible && (t < LS[9] || dfOn) && t > LS[8]; W.fOut.userData.speed = 1.0;
    W.fDrain.forEach(f => { f.visible = xr && t > Wt('seeps', 10) - 0.6; f.userData.speed = 0.9; }); W.seep.forEach(f => { f.visible = xr && t > Wt('seeps', 10); f.userData.speed = 0.35; });
    W.gas.forEach(f => { f.visible = t > Wt('gas', 11) - 0.3 && t < LS[12] + 1; f.userData.speed = 1.2; });
    const pumpOn = t > Wt('pumped', 12) - 0.6 && t < LS[13]; W.ptank.visible = W.hose.visible = pumpOn; W.fPump.visible = pumpOn; W.fPump.userData.speed = 1.4;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), TC = [0, -0.9, 0];
    sh(0, L(1), { cam: [2.2, 1.8, 6.4], cam2: [1.6, 1.7, 5.8], look: [HX + 0.5, 1.2, -0.2], fov: 44, shadow: 7, focus: [HX, 1, 0] });
    sh(L(1), L(2), { cam: [-0.6, 1.3, 3.4], cam2: [-0.8, 1.2, 3.0], look: [-2.4, 0.2, 0.9], fov: 42, shadow: 4, focus: [-2.2, 0.2, 1], robot: { at: [-0.4, 0, 1.4], ry: -1.8, anim: 'Idle', seq: [[2.4, 'No']] } });
    sh(L(2), L(3), { cam: [3.6, 2.6, 4.4], cam2: [3.2, 2.9, 3.8], look: [0, -0.3, 0], fov: 44, shadow: 6, focus: [0, 0, 0], robot: { at: [-1.9, 0, 1.3], ry: 2.2, anim: 'Idle', seq: [[1.0, 'Yes']] } });
    sh(L(3), L(5), { xray: true, cam: [-0.6, -0.6, 5.0], cam2: [-0.3, -0.7, 4.6], look: [-0.5, -0.85, 0], fov: 44, shadow: 4, focus: TC });
    sh(L(5), L(6), { xray: true, cam: [0.4, -0.5, 4.6], look: [0.4, -0.75, 0], fov: 44, shadow: 4, focus: TC });
    sh(L(6), L(8), { xray: true, cam: [0, -0.7, 4.4], cam2: [0.2, -0.75, 4.0], look: [0.1, -0.9, 0], fov: 44, shadow: 4, focus: TC });
    sh(L(8), L(9), { xray: true, cam: [1.8, -0.5, 5.8], cam2: [2.0, -0.5, 5.4], look: [1.8, -0.7, 0], fov: 46, shadow: 5, focus: [1.8, -0.7, 0] });
    sh(L(9), L(10), { cam: [8.4, 2.2, 5.2], cam2: [8.0, 2.4, 4.6], look: [4.6, 0, 0], fov: 44, shadow: 6, focus: [5, 0, 0], robot: { at: [8.8, 0, -1.4], ry: -1.8, anim: 'Idle', seq: [[1.4, 'Yes']] } });
    sh(L(10), L(11), { xray: true, cam: [5.4, -0.2, 5.6], cam2: [5.2, -0.3, 5.0], look: [5.2, -0.8, 0], fov: 46, shadow: 5, focus: [5.2, -0.8, 0] });
    sh(L(11), L(12), { cam: [-0.4, 2.6, 5.6], cam2: [-0.8, 3.2, 5.0], look: [HX + HW / 2, 2.6, 0.6], fov: 46, shadow: 7, focus: [HX + 2, 2, 0.6] });
    sh(L(12), L(13), { cam: [4.6, 2.0, 6.2], cam2: [4.2, 1.9, 5.6], look: [0.8, 0.4, 1.6], fov: 44, shadow: 5, focus: [0.3, 0.3, 1.2], robot: { at: [1.4, 0, 1.6], ry: -1.2, anim: 'Idle', seq: [[2.4, 'ThumbsUp']] } });
    sh(L(13), C.DUR + 1, { cam: [5.4, 3.0, 8.6], cam2: [7.4, 4.8, 11.2], look: [0, 0.6, 0], fov: 46, shadow: 10, focus: [0, 0.5, 0], robot: { at: [1.4, 0, 2.2], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sewer', 0, 'NO SEWER PIPE', 'p'], ['yard', 1, 'WASTE IN THE YARD', 'p'], ['smell', 1, 'AWFUL SMELL', 'p'], ['pit', 2, 'DEEP PIT', 'n'], ['tank', 2, 'CONCRETE TANK', 'n'], ['flows', 3, 'WASTE WATER IN', 'n'],
    ['solids', 4, 'SOLIDS SINK', 'ok'], ['grease', 4, 'GREASE FLOATS', 'ok'], ['overflows', 5, 'DIRTY OVERFLOW', 'p'], ['wall', 6, 'DIVIDING WALL', 'n'], ['clearer', 7, 'CLEARER WATER PASSES', 'ok'], ['somewhere', 8, 'WHERE TO?', 'p'],
    ['trenches', 9, 'GRAVEL TRENCHES', 'n'], ['holes', 9, 'PIPES WITH HOLES', 'n'], ['soil', 10, 'SOIL CLEANS IT', 'ok'], ['vent', 11, 'VENT PIPE', 'n'], ['sludge', 12, 'PUMP OUT SLUDGE', 'n'], ['decades', 12, 'WORKS FOR DECADES', 'ok'], ['septic', 13, 'SEPTIC SYSTEM', 'ok']],
  pins: [['SEPTIC TANK', [0, 0.5, 0]], ['DRAIN FIELD', [5.4, 0.4, 0]], ['VENT', [HX + HW / 2 + 0.1, 3.9, 0.9]]],
}, AS);
