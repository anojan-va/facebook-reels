// Water mill — photoreal Three.js build reel (library/build3d.js). Stream runs along +z; wheel axle along x into the mill house.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['alps_field'], tex: ['leafy_grass', 'dry_ground_rocks', 'weathered_brown_planks', 'brown_planks_05', 'clay_plaster', 'corrugated_iron_02', 'aerial_rocks_02', 'coast_sand_01', 'dirty_concrete'],
  mod: ['rock_07', 'rock_09', 'boulder_01', 'shrub_03', 'shrub_04', 'wooden_bucket_02', 'wooden_barrels_01'] });
const R = 1.2, WY = 1.28, HX = [-4.8, -1.6], HZ = [-1.6, 1.6], FL = 2.7, GX = -2.3, PX = -2.56, VIL = [7.2, -5.2], QN = [5.6, -2.6], SG = -6.4;

reel({
  env: { hdri: 'alps_field' }, ground: { tex: 'leafy_grass', rep: 2.4 },
  build(W) {
    const r = rngf(5), wood = W.pbr('weathered_brown_planks', { rep: 0.5 }), dk = W.pbr('brown_planks_05', { rep: 0.4, tint: '#8a7056' }), stone = W.pbr('dirty_concrete', { rep: 0.5, tint: '#a8a29a' });
    // stream bed + water
    const bed = W.box(2.8, 0.02, 30, W.pbr('dry_ground_rocks', { rep: 1, tint: '#8a8478' }), 0.6, 0.005, 0, 0.005); W.add(bed);
    W.water = W.pool(2.6, 30, '#3e5a58', 0.86, 3); W.water.position.set(0.6, 0.04, 0); W.water.userData.flowDir = [0, -1.2]; W.add(W.water);
    for (let i = 0; i < 26; i++) { const z = -14 + i * 1.1, s = i % 2 ? 1 : -1; W.place(i % 3 ? 'rock_07' : 'rock_09', 0.6 + s * (1.45 + r() * 0.3), z, 0.35 + r() * 0.3, r() * 6); }
    W.place('boulder_01', 2.6, 4.4, 0.7, 1); W.place('shrub_03', 3.4, -3.6, 1.1, 0.4); W.place('shrub_04', -6.0, 3.2, 1.2, 1.2); W.place('shrub_03', 3.6, 6.0, 1.0, 2);
    W.wander = [0, 1, 2].map(k => W.add(W.flow([[1.2 + k * 0.25, 0.08, -5], [1.0 + k * 0.25, 0.08, -2], [0.9 + k * 0.25, 0.08, 0], [1.1 + k * 0.25, 0.08, 2], [1.4 + k * 0.25, 0.08, 5]], '#9fd4ff', 0.005, 6)));
    // village: hut, wheat sheaves, hand quern
    W.hut(VIL[0], VIL[1], 3.6, 3.0, -0.4, { tint: '#e6dcc8' });
    const wheatM = new THREE.MeshStandardMaterial({ color: 0xc8a050, roughness: 0.85, normalMap: W.rip });
    [[4.6, -4.4], [4.2, -3.6], [6.6, -2.0]].forEach(([x, z]) => { const g = W.group(W.cyl(0.18, 0.12, 0.9, wheatM, x, 0.45, z, 14), W.cyl(0.24, 0.17, 0.3, wheatM, x, 1.0, z, 14), W.cyl(0.19, 0.19, 0.03, new THREE.MeshStandardMaterial({ color: 0x8a6a2a }), x, 0.6, z, 14)); });
    W.quern = W.group(); W.quern.position.set(QN[0], 0, QN[1]); W.quern.add(W.cyl(0.3, 0.32, 0.14, stone, 0, 0.07, 0, 28)); W.qTop = W.group(W.cyl(0.29, 0.29, 0.1, stone, 0, 0, 0, 28), W.cyl(0.02, 0.02, 0.22, W.mat.wood, 0.22, 0.15, 0, 8)); W.qTop.position.y = 0.19; W.quern.add(W.qTop);
    W.quern.add(W.cyl(0.36, 0.32, 0.04, W.mat.wood, 0, 0.005, 0, 24)); W.place('wooden_bucket_02', QN[0] + 0.7, QN[1] + 0.3, 0.8, 0.3);
    // waterwheel (rotates about x)
    W.wheel = new THREE.Group(); W.wheel.position.set(0, WY, 0); W.add(W.wheel);
    for (const sx of [-0.27, 0.27]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.06, 0.05, 8, 48), dk); rim.rotation.y = Math.PI / 2; rim.position.x = sx; rim.castShadow = true; W.wheel.add(rim);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, sp = W.box(0.06, R - 0.08, 0.08, dk, sx, Math.cos(a) * (R - 0.08) / 2, Math.sin(a) * (R - 0.08) / 2, 0.005); sp.rotation.x = -a; W.wheel.add(sp); } }
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, p = W.box(0.62, 0.3, 0.04, wood, 0, Math.cos(a) * (R - 0.02), Math.sin(a) * (R - 0.02), 0.005); p.rotation.x = -a; W.wheel.add(p); }
    { const hub = W.cyl(0.14, 0.14, 0.7, dk, 0, 0, 0, 16); hub.rotation.z = Math.PI / 2; W.wheel.add(hub); }
    W.axleS = W.cyl(0.07, 0.07, 1.0, dk, 0, 0, 0, 12); W.axleS.rotation.z = Math.PI / 2; W.wheel.add(W.axleS);
    W.axleL = W.cyl(0.07, 0.07, 2.9, dk, -1.35, 0, 0, 12); W.axleL.rotation.z = Math.PI / 2; W.wheel.add(W.axleL);
    W.bear = W.group(W.box(0.2, WY - 0.08, 0.2, stone, 0.62, (WY - 0.08) / 2, 0, 0.01)); W.bear.add(W.box(0.2, WY - 0.08, 0.2, stone, -0.62, (WY - 0.08) / 2, 0, 0.01));
    // splash
    W.splash = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 6, 4), new THREE.MeshStandardMaterial({ color: 0xe8f4ff, roughness: 0.1, transparent: true, opacity: 0.7 }), 40); W.splash.frustumCulled = false; W.add(W.splash);
    // millrace: wooden trough from the sluice gate to the wheel
    W.race = new THREE.Group(); W.add(W.race); const rz0 = SG, rz1 = -0.9, rl = rz1 - rz0, rc = (rz0 + rz1) / 2;
    W.race.add(W.box(0.74, 0.05, rl, dk, 0, 0.06, rc, 0.005), W.box(0.05, 0.36, rl, dk, -0.36, 0.22, rc, 0.005), W.box(0.05, 0.36, rl, dk, 0.36, 0.22, rc, 0.005));
    for (let z = rz0 + 0.3; z < rz1; z += 1.1) W.race.add(W.box(0.86, 0.06, 0.08, wood, 0, 0.42, z, 0.005));
    W.raceW = W.pool(0.66, rl, '#4a6a68', 0.85, 2); W.raceW.position.set(0, 0.3, rc); W.raceW.userData.flowDir = [0, -2.4]; W.add(W.raceW);
    W.raceF = [-0.15, 0.15].map(x => W.add(W.flow([[x, 0.34, rz0], [x, 0.34, rz1 - 0.1], [x, 0.2, 0.0], [x * 1.5, 0.08, 1.4]], '#cfeaff', 0.008, 10)));
    W.gate = W.group(W.box(0.06, 1.2, 0.08, dk, -0.42, 0.6, SG, 0.005), W.box(0.06, 1.2, 0.08, dk, 0.42, 0.6, SG, 0.005), W.box(0.92, 0.07, 0.1, dk, 0, 1.2, SG, 0.005)); W.gateB = W.box(0.7, 0.4, 0.04, wood, 0, 0.9, SG, 0.005); W.add(W.gateB);
    W.gateRod = W.cyl(0.02, 0.02, 0.9, W.mat.steel, 0, 1.4, SG, 8); W.add(W.gateRod);
    // mill house (front wall z+ hidden for inside shots)
    const hw = HX[1] - HX[0], hd = HZ[1] - HZ[0], hcx = (HX[0] + HX[1]) / 2, H = 4.3, plank = W.pbr('brown_planks_05', { rep: 0.7, tint: '#a08466' });
    W.house = new THREE.Group(); W.add(W.house);
    W.house.add(W.box(hw, H, 0.1, plank, hcx, H / 2, HZ[0], 0.01), W.box(0.1, H, hd, plank, HX[0], H / 2, 0, 0.01));
    // stream-side wall with an axle hole
    W.house.add(W.box(0.1, WY - 0.25, hd, plank, HX[1], (WY - 0.25) / 2, 0, 0.01), W.box(0.1, H - WY - 0.25, hd, plank, HX[1], WY + 0.25 + (H - WY - 0.25) / 2, 0, 0.01), W.box(0.1, 0.5, hd / 2 - 0.25, plank, HX[1], WY, -hd / 4 - 0.125, 0.01), W.box(0.1, 0.5, hd / 2 - 0.25, plank, HX[1], WY, hd / 4 + 0.125, 0.01));
    W.hFront = W.box(hw, H, 0.1, plank, hcx, H / 2, HZ[1], 0.01); W.house.add(W.hFront); W.hFront.add(W.box(0.9, 1.9, 0.04, dk, 0.4, -H / 2 + 0.95, 0.06, 0.01));
    const roofM = W.pbr('corrugated_iron_02', { rep: 0.6, tint: '#8a8a86', metal: 0.6 }); for (const s of [-1, 1]) { const rf = W.box(hw + 0.5, 0.05, hd / 2 / Math.cos(0.5) + 0.3, roofM, hcx, H + Math.tan(0.5) * hd / 4, s * hd / 4, 0.005); rf.rotation.x = s * 0.5; W.house.add(rf); }
    W.gableA = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-hd / 2, 0), new THREE.Vector2(hd / 2, 0), new THREE.Vector2(0, Math.tan(0.5) * hd / 2)])), plank); W.gableA.rotation.y = Math.PI / 2; W.gableA.position.set(HX[1], H, 0); W.house.add(W.gableA);
    const gB = W.gableA.clone(); gB.position.x = HX[0]; W.house.add(gB);
    // upper floor with a shaft hole
    W.floor = W.group(W.box(hw - 0.1, 0.08, hd / 2 - 0.15, dk, hcx, FL, -hd / 4 - 0.075, 0.005), W.box(hw - 0.1, 0.08, hd / 2 - 0.15, dk, hcx, FL, hd / 4 + 0.075, 0.005), W.box(1.2, 0.08, 0.3, dk, HX[0] + 0.6, FL, 0, 0.005), W.box(HX[1] - PX - 0.2, 0.08, 0.3, dk, (HX[1] + PX + 0.2) / 2, FL, 0, 0.005));
    W.posts = W.group(...[[-1.8, -1.4], [-1.8, 1.4], [-4.6, -1.4], [-4.6, 1.4]].map(([x, z]) => W.box(0.14, FL, 0.14, dk, x, FL / 2, z, 0.005)));
    // face gear on the axle (rotates with the wheel) + lantern pinion on the vertical shaft
    W.face = new THREE.Group(); W.face.position.set(GX, 0, 0); W.wheel.add(W.face); const fg = W.cyl(0.85, 0.85, 0.08, dk, 0, 0, 0, 40); fg.rotation.z = Math.PI / 2; W.face.add(fg);
    for (let k = 0; k < 4; k++) { const sp = W.box(0.06, 1.6, 0.1, wood, 0.02, 0, 0, 0.003); sp.rotation.x = k * Math.PI / 4; W.face.add(sp); }
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, pg = W.cyl(0.03, 0.03, 0.16, wood, -0.12, Math.cos(a) * 0.76, Math.sin(a) * 0.76, 8); pg.rotation.z = Math.PI / 2; W.face.add(pg); }
    W.pin = new THREE.Group(); W.pin.position.set(PX, 0, 0); W.add(W.pin); const pBot = WY + 0.68, pTop = WY + 0.98;
    W.pin.add(W.cyl(0.2, 0.2, 0.04, dk, 0, pBot, 0, 24), W.cyl(0.2, 0.2, 0.04, dk, 0, pTop, 0, 24)); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; W.pin.add(W.cyl(0.022, 0.022, pTop - pBot, wood, Math.cos(a) * 0.17, (pBot + pTop) / 2, Math.sin(a) * 0.17, 8)); }
    W.shaft = W.cyl(0.05, 0.05, FL + 0.32 - pBot, W.mat.steel, 0, (pBot + FL + 0.32) / 2, 0, 12); W.pin.add(W.shaft);
    // millstones on the upper floor
    W.bedS = W.cyl(0.6, 0.62, 0.18, stone, PX, FL + 0.13, 0, 40); W.add(W.bedS);
    W.runner = new THREE.Group(); W.runner.position.set(PX, FL + 0.31, 0); W.add(W.runner); W.runner.add(W.cyl(0.6, 0.6, 0.16, stone, 0, 0, 0, 40), W.cyl(0.1, 0.1, 0.17, new THREE.MeshStandardMaterial({ color: 0x1a1410 }), 0, 0.001, 0, 16));
    for (let k = 0; k < 6; k++) { const g = W.box(0.5, 0.012, 0.02, new THREE.MeshStandardMaterial({ color: 0x5a5248 }), Math.cos(k) * 0.32, 0.081, Math.sin(k) * 0.32, 0.001); g.rotation.y = -k + 0.4; W.runner.add(g); }
    // hopper above
    const hop = W.cyl(0.42, 0.07, 0.55, wood, PX, FL + 1.05, 0, 4); hop.rotation.y = Math.PI / 4; W.hopper = W.group(hop, W.cyl(0.03, 0.03, 0.5, wood, PX - 0.4, FL + 0.62, 0.4, 6), W.cyl(0.03, 0.03, 0.5, wood, PX + 0.4, FL + 0.62, -0.4, 6), W.cyl(0.03, 0.03, 0.5, wood, PX - 0.4, FL + 0.62, -0.4, 6), W.cyl(0.03, 0.03, 0.5, wood, PX + 0.4, FL + 0.62, 0.4, 6));
    W.grainTop = W.cyl(0.36, 0.36, 0.02, wheatM, PX, FL + 1.24, 0, 4); W.grainTop.rotation.y = Math.PI / 4; W.add(W.grainTop);
    W.grain = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 6, 4), wheatM, 40); W.flour = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 5, 3), new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 1 }), 400); [W.grain, W.flour].forEach(m => { m.frustumCulled = false; W.add(m); });
    W.flourPile = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.1, 10, 48), new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: 1, normalMap: W.rip })); W.flourPile.rotation.x = Math.PI / 2; W.flourPile.position.set(PX, FL + 0.04, 0); W.flourPile.scale.z = 0.5; W.add(W.flourPile);
    W.sack = W.group(W.cyl(0.2, 0.24, 0.55, new THREE.MeshStandardMaterial({ color: 0xd8c8a0, roughness: 1, normalMap: W.rip }), PX - 1.0, FL + 0.32, 0.8, 16)); W.place('wooden_barrels_01', -5.6, -2.4, 1, 0.4);
    W.spin = [0, 1].map(k => W.add(W.flow([...Array(13)].map((_, i) => { const a = i / 12 * Math.PI * 1.7 + k * Math.PI; return [PX + Math.cos(a) * 0.72, FL + 0.32, Math.sin(a) * 0.72]; }), '#ffd27a', 0.01, 6)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, inside = !!s.inside, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    W.qTop.rotation.y = t < LS[1] ? t * 1.6 : 0;
    // wheel build + placement
    const wb = eo(pr(t, LS[2], Wt('edge', 2) + 0.4)), drop = sm(pr(t, Wt('sets', 3), Wt('stream', 3) + 0.4)); W.wheel.visible = t > LS[2] - 0.2; W.wheel.scale.setScalar(Math.max(0.01, wb)); W.wheel.position.set(lerp(3.6, 0, drop), lerp(WY + 0.2, WY, drop), lerp(2.6, 0, drop)); W.bear.visible = drop > 0.98;
    const raceOn = t > Wt('channel', 5) - 0.3, raceK = eo(pr(t, Wt('channel', 5) - 0.3, Wt('millrace', 5) + 0.8)); W.race.visible = raceOn; W.race.scale.z = Math.max(0.01, raceK); W.race.position.z = SG * (1 - raceK) * 0 + (1 - raceK) * 0;
    const gateShut = sm(pr(t, Wt('stop', 12) - 0.4, Wt('stop', 12) + 0.6)) * (t < LS[13] ? 1 : 0); [W.gate, W.gateB, W.gateRod].forEach(o => { o.visible = t > Wt('sluice', 12) - 0.4 || (raceOn && t > Wt('guides', 5)); }); W.gateB.position.y = lerp(0.9, 0.22, gateShut); W.gateRod.position.y = lerp(1.4, 0.72, gateShut);
    const flowRace = raceOn && t > Wt('guides', 5) && gateShut < 0.6; W.raceW.visible = flowRace; W.raceF.forEach(f => { f.visible = flowRace; f.userData.speed = 1.8; }); W.wander.forEach(f => { f.visible = t > LS[3] && t < LS[6] && !flowRace; f.userData.speed = 0.7; });
    // wheel speed (rad/s), integrated
    const om = (tt) => tt < Wt('round', 3) ? 0 : tt < LS[4] ? 0.6 : tt < Wt('guides', 5) + 0.6 ? 0.32 + 0.12 * Math.sin(tt * 2) : tt < Wt('stop', 12) - 0.3 ? 1.25 : tt < LS[13] ? Math.max(0, 1.25 * (1 - (tt - Wt('stop', 12) + 0.3) / 1.6)) : 1.25;
    let ang = 0; for (let tt = 0; tt < t; tt += 0.05) ang += om(tt) * 0.05; const w = om(t); W.wheel.rotation.x = -ang;
    // splash at the paddles
    W.splash.visible = w > 0.2 && drop > 0.98; if (W.splash.visible) { const r = rngf(11); for (let i = 0; i < 40; i++) { const ph = (t * (1.2 + r()) + r()) % 1; m4.compose(v.set((r() - 0.5) * 0.6, 0.08 + Math.sin(ph * Math.PI) * 0.35 * w, 0.2 + ph * 0.7), q, one); W.splash.setMatrixAt(i, m4); } W.splash.instanceMatrix.needsUpdate = true; }
    // gears and shaft
    const gOn = t > Wt('gears', 8) - 0.4; W.face.visible = gOn; W.face.scale.setScalar(Math.max(0.01, eo(pr(t, Wt('gears', 8) - 0.4, Wt('gears', 8) + 0.5)))); W.axleL.visible = gOn;
    W.pin.visible = t > Wt('small', 8) - 0.6; W.pin.rotation.y = ang * (28 / 8); W.shaft.visible = t > Wt('shaft', 9) - 0.3; W.shaft.scale.y = Math.max(0.01, eo(pr(t, Wt('shaft', 9) - 0.3, Wt('mill', 9) + 0.3)));
    const stoneOn = t > Wt('spins', 9) - 0.6; W.bedS.visible = W.runner.visible = stoneOn; W.runner.position.y = FL + 0.31 + (1 - eo(pr(t, Wt('spins', 9) - 0.6, Wt('spins', 9) + 0.2))) * 0.8; W.runner.rotation.y = stoneOn ? ang * 3.5 : 0;
    W.spin.forEach(f => { f.visible = stoneOn && w > 0.5 && t < LS[10]; f.userData.speed = 1.6; });
    const hopOn = t > Wt('hopper', 10) - 0.5; W.hopper.visible = W.grainTop.visible = hopOn;
    const milling = hopOn && w > 0.4; W.grain.visible = milling; if (milling) { const r = rngf(12); for (let i = 0; i < 40; i++) { const ph = (t * 1.4 + r()) % 1; m4.compose(v.set(PX + (r() - 0.5) * 0.04, FL + 0.78 - ph * 0.4, (r() - 0.5) * 0.04), q, one); W.grain.setMatrixAt(i, m4); } W.grain.instanceMatrix.needsUpdate = true; }
    const flourOn = milling && t > Wt('flour', 11) - 0.5; W.flour.visible = flourOn; if (flourOn) { const r = rngf(13); for (let i = 0; i < 400; i++) { const ph = (t * 0.9 + r()) % 1, a = r() * 6.28 + ang * 3.5 * 0.2; const rr = 0.6 + ph * 0.18; m4.compose(v.set(PX + Math.cos(a) * rr, FL + 0.24 - ph * 0.18, Math.sin(a) * rr), q, one); W.flour.setMatrixAt(i, m4); } W.flour.instanceMatrix.needsUpdate = true; }
    const fp = sm(pr(t, Wt('flour', 11) - 0.3, LS[13])); W.flourPile.visible = fp > 0.02; W.flourPile.scale.set(1, 1, Math.max(0.05, fp)); W.flourPile.material.opacity = 1; W.sack.visible = t > LS[12];
    W.hFront.visible = !inside;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), WH = [0, WY, 0], ST = [PX, FL + 0.4, 0];
    sh(0, L(1), { cam: [QN[0] + 2.4, 1.7, QN[1] + 3.4], cam2: [QN[0] + 2.1, 1.6, QN[1] + 3.0], look: [QN[0], 0.3, QN[1]], fov: 42, shadow: 4, focus: [QN[0], 0.2, QN[1]], robot: { at: [QN[0] - 0.55, 0, QN[1] - 0.1], ry: 1.4, anim: 'Idle', seq: [[3.2, 'No']] } });
    sh(L(1), L(2), { cam: [4.6, 2.6, 7.4], cam2: [4.2, 2.2, 6.4], look: [0.6, 0, -1.0], fov: 46, shadow: 7, focus: [0.6, 0, 0] });
    sh(L(2), L(3), { cam: [6.2, 1.8, 4.6], cam2: [5.8, 1.7, 4.2], look: [3.6, WY, 2.4], fov: 42, shadow: 5, focus: [3.6, WY, 2.6], robot: { at: [4.4, 0, 4.0], ry: -2.6, anim: 'Idle', seq: [[1.6, 'Yes']] } });
    sh(L(3), L(5), { cam: [4.8, 1.5, 3.6], cam2: [4.4, 1.4, 3.2], look: [0.3, 0.8, 0], fov: 44, shadow: 5, focus: WH });
    sh(L(5), L(6), { cam: [3.6, 2.6, -8.4], cam2: [3.2, 2.4, -7.6], look: [0, 0.3, -2.8], fov: 46, shadow: 6, focus: [0, 0.3, -3], robot: { at: [2.8, 0, -4.0], ry: -1.2, anim: 'Idle', seq: [[2.4, 'Yes']] } });
    sh(L(6), L(7), { cam: [3.0, 0.7, 2.6], cam2: [2.8, 0.75, 2.3], look: [0, 0.8, 0], fov: 44, shadow: 4, focus: WH });
    sh(L(7), L(8), { cam: [5.2, 2.2, 5.2], cam2: [4.8, 2.0, 4.8], look: [-1.2, 1.4, 0], fov: 46, shadow: 6, focus: [-0.6, 1.2, 0] });
    sh(L(8), L(9), { inside: true, cam: [-1.6, 1.6, 4.2], cam2: [-1.8, 1.7, 3.8], look: [-2.4, 1.6, 0], fov: 44, shadow: 4, focus: [GX, 1.8, 0] });
    sh(L(9), L(10), { inside: true, cam: [-1.4, 2.4, 4.4], cam2: [-1.6, 2.8, 4.0], look: [PX, 2.4, 0], fov: 46, shadow: 4, focus: [PX, 2.4, 0] });
    sh(L(10), L(11), { inside: true, cam: [-1.7, 3.8, 2.4], cam2: [-1.8, 3.7, 2.1], look: [PX, 3.0, 0], fov: 42, shadow: 3, focus: ST });
    sh(L(11), L(12), { inside: true, cam: [-1.7, 3.4, 2.0], cam2: [-1.9, 3.35, 1.8], look: [PX, 2.8, 0], fov: 42, shadow: 3, focus: ST, robot: { at: [-3.9, FL + 0.04, 0.9], ry: 1.2, anim: 'Idle', seq: [[2.0, 'ThumbsUp']] } });
    sh(L(12), L(13), { cam: [2.6, 1.6, -4.6], cam2: [2.4, 1.5, -4.2], look: [0, 0.6, SG], fov: 42, shadow: 4, focus: [0, 0.6, SG] });
    sh(L(13), C.DUR + 1, { cam: [6.2, 3.2, 7.4], cam2: [8.4, 5.0, 10.2], look: [-1.2, 1.4, -0.5], fov: 46, shadow: 10, focus: [-1.2, 1.4, 0], robot: { at: [3.0, 0, 1.6], ry: 0.9, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['wheat', 0, 'WHEAT', 'n'], ['hours', 0, 'HOURS BY HAND', 'p'], ['stream', 1, 'FAST STREAM', 'ok'], ['wheel', 2, 'WOODEN WHEEL', 'n'], ['paddles', 2, 'PADDLES', 'n'], ['pushes', 3, 'WATER PUSHES', 'ok'],
    ['wanders', 4, 'WATER WANDERS', 'p'], ['slowly', 4, 'TOO SLOW', 'p'], ['millrace', 5, 'MILLRACE', 'n'], ['steady', 6, 'STRONG + STEADY', 'ok'], ['fast', 7, 'STONE NEEDS SPEED', 'p'],
    ['gears', 8, 'WOODEN GEARS', 'n'], ['faster', 8, 'MANY TIMES FASTER', 'ok'], ['stone', 9, 'MILLSTONE', 'n'], ['hopper', 10, 'GRAIN HOPPER', 'n'], ['flour', 11, 'FINE FLOUR', 'ok'], ['sluice', 12, 'SLUICE GATE', 'n'], ['mill', 13, 'WATER MILL', 'ok']],
  pins: [['WATERWHEEL', [0, WY + R + 0.3, 0]], ['MILLRACE', [0, 0.6, -3.6]], ['MILL HOUSE', [-3.2, 5.0, 0]]],
}, AS);
