// Drip irrigation — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['dry_ground_rocks', 'dry_ground_01', 'clay_plaster', 'corrugated_iron_02'],
  mod: ['nettle_plant', 'weed_plant_02', 'wooden_bucket_02', 'rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'watering_can_metal_01', 'wooden_crate_01'] });
const ROWS = [-1.35, -0.45, 0.45, 1.35], NP = 9, DZ = 0.62, Z0 = 0.2, TANK = [0, 0, 2.6], TH = 2.0, HDR_Z = 0.75; // plant z = Z0 - i*DZ

reel({
  env: { hdri: 'goegap', sunI: 3.2 }, ground: { tex: 'dry_ground_rocks', tint: '#f2dcc0' },
  build(W) {
    W.hut(-5.5, 3.5, 4.2, 3.4, 1.3, { tint: '#dcc4a6' }); W.place('shrub_03', 4.2, 2.2, 1.2, 0.4); W.place('shrub_04', -3.8, -6.5, 1.2, 1.0); W.place('rock_07', 3.2, -4, 0.8, 0.2); W.place('rock_09', -3.0, 1.4, 0.6, 1.2);
    // raised soil beds
    const bedM = W.pbr('dry_ground_rocks', { rep: 1.6, tint: '#c09a78', normal: 1.3, antiTile: true });
    for (const x of ROWS) { const g = new THREE.CylinderGeometry(0.32, 0.32, NP * DZ + 0.4, 24, 1, false, 0, Math.PI); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 2); g.scale(1, 0.32, 1); metreUV(g); const m = new THREE.Mesh(g, bedM); m.position.set(x, 0, Z0 - (NP - 1) * DZ / 2); m.rotation.y = 0; m.receiveShadow = m.castShadow = true; W.add(m); }
    // plants (tomato: nettle + red fruit)
    const nb = new THREE.Box3().setFromObject(W.M.nettle_plant), NS = 0.6 / (nb.max.y - nb.min.y); const fruitM = new THREE.MeshPhysicalMaterial({ color: 0xc0301e, roughness: 0.25, clearcoat: 0.6 });
    W.plants = []; const r = rngf(12);
    ROWS.forEach((x, ri) => { for (let i = 0; i < NP; i++) { const z = Z0 - i * DZ; const g = new THREE.Group(); g.position.set(x, 0.08, z); const p = W.M.nettle_plant.clone(); p.scale.setScalar(NS * (0.85 + r() * 0.3)); p.rotation.y = r() * 6; g.add(p);
      const fr = []; for (let k = 0; k < 4; k++) { const f = W.sph(0.022 + r() * 0.01, fruitM, (r() - 0.5) * 0.16, 0.2 + r() * 0.25, (r() - 0.5) * 0.16); g.add(f); fr.push(f); }
      W.scene.add(g); W.plants.push({ g, p, fr, ri, i, x, z, far: i / (NP - 1) }); } });
    // wet spots + dry crust patches at the roots
    const wetM = new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.55, transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
    W.wet = new THREE.InstancedMesh(new THREE.CircleGeometry(0.12, 24), wetM, W.plants.length); W.wet.rotation.x = 0; W.wet.frustumCulled = false; W.wet.receiveShadow = true; W.add(W.wet);
    // farmer's bucket pour: puddle running off + steam of evaporation
    W.pbucket = W.place('wooden_bucket_02', 0, 0, 0.75, 0); W.pjet = W.stream(0.02, 0.5, 0xc8d6de, 0.3); W.add(W.pjet);
    W.runoff = W.pool(0.5, 2.0, '#4a3c2e', 0.85, 1); W.runoff.position.set(-0.45, 0.115, -1.3); W.runoff.userData.flowDir = [0, 0.4]; W.add(W.runoff);
    W.evap = [...Array(6)].map((_, i) => W.add(W.flow([[-0.45 + (i - 2.5) * 0.12, 0.15, -0.6 - i * 0.3], [-0.42 + (i - 2.5) * 0.14, 0.6, -0.6 - i * 0.3], [-0.5 + (i - 2.5) * 0.12, 1.2, -0.7 - i * 0.3]], '#ffffff', 0.005, 3)));
    // tank on wooden stand
    const st = W.stand = W.group(); st.position.set(...TANK); const wd = W.mat.wood;
    for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) st.add(W.box(0.12, TH, 0.12, wd, x, TH / 2, z, 0.01));
    st.add(W.box(1.35, 0.08, 1.35, wd, 0, TH, 0, 0.01)); for (const z of [-0.55, 0.55]) { const b = W.box(1.4, 0.08, 0.05, wd, 0, 0.9, z, 0.005); b.rotation.z = 0.62; st.add(b); }
    for (const x of [-0.55, 0.55]) { const b = W.box(0.05, 0.08, 1.4, wd, x, 0.9, 0, 0.005); b.rotation.x = 0.62; st.add(b); }
    const tankM = new THREE.MeshPhysicalMaterial({ color: 0x23302a, roughness: 0.5, roughnessMap: W.rough, clearcoat: 0.25 });
    W.tank = W.group(W.cyl(0.55, 0.55, 1.1, tankM, 0, 0.55, 0, 48), W.cyl(0.25, 0.25, 0.08, tankM, 0, 1.12, 0, 32)); for (let k = 0; k < 4; k++) W.tank.add(W.cyl(0.556, 0.556, 0.03, tankM, 0, 0.2 + k * 0.25, 0, 48));
    W.tank.position.set(TANK[0], TH + 0.04, TANK[2]);
    // main pipe: from tank bottom outlet down the leg to the header
    const mx = 0.42; W.main = W.tube([[TANK[0] + mx, TH + 0.12, TANK[2] - 0.35], [TANK[0] + mx, TH - 0.1, TANK[2] - 0.62], [TANK[0] + mx, 0.6, TANK[2] - 0.68], [TANK[0] + mx, 0.12, TANK[2] - 0.9], [TANK[0] + mx, 0.06, HDR_Z + 0.25], [TANK[0] + mx - 0.05, 0.06, HDR_Z]], 0.032, W.mat.pvc, 0.02, 160); W.add(W.main);
    W.header = W.tube([[ROWS[0] - 0.1, 0.06, HDR_Z], [ROWS[3] + 0.1, 0.06, HDR_Z]], 0.03, W.mat.pvc); W.add(W.header);
    W.flowMain = W.add(W.flow([[TANK[0] + mx, TH - 0.1, TANK[2] - 0.62], [TANK[0] + mx, 0.6, TANK[2] - 0.68], [TANK[0] + mx, 0.12, TANK[2] - 0.9], [TANK[0] + mx, 0.06, HDR_Z + 0.25], [TANK[0] + mx - 0.05, 0.06, HDR_Z]], '#7fc8ff', 0.035, 8)); W.flowMain.material.opacity = 0.4;
    // drip lines + emitters
    const dl = new THREE.MeshPhysicalMaterial({ color: 0x141414, roughness: 0.45, clearcoat: 0.4 });
    W.lines = ROWS.map(x => { const t = W.tube([[x, 0.06, HDR_Z], [x, 0.13, HDR_Z - 0.4], [x + 0.08, 0.125, Z0], [x + 0.08, 0.125, Z0 - (NP - 1) * DZ - 0.2]], 0.009, dl, 0.0, 120); W.add(t); return t; });
    W.emit = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.022, 0.03), new THREE.MeshPhysicalMaterial({ color: 0x1c1c1c, roughness: 0.4 }), W.plants.length); W.emit.castShadow = true; W.emit.frustumCulled = false; W.add(W.emit);
    W.pcM = new THREE.MeshPhysicalMaterial({ color: 0x6a2a8a, roughness: 0.35, clearcoat: 0.5 });
    W.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 12, 8), new THREE.MeshPhysicalMaterial({ color: 0xdfeef5, roughness: 0.02, transmission: 0.6, thickness: 0.02, envMapIntensity: 1.6 }), W.plants.length); W.drops.frustumCulled = false; W.add(W.drops);
    // grit particles travelling in the line (visible through a cut-away tube)
    W.gritTube = W.cyl(0.011, 0.011, 1.4, W.mat.glass, ROWS[1] + 0.08, 0.125, Z0 - 0.4, 16, true); W.gritTube.rotation.x = Math.PI / 2; W.add(W.gritTube);
    W.grit = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0035, 0), new THREE.MeshStandardMaterial({ color: 0x8a6a40, roughness: 1 }), 80); W.grit.frustumCulled = false; W.add(W.grit);
    W.clog = W.sph(0.014, new THREE.MeshStandardMaterial({ color: 0x7a5a38, roughness: 1 }), ROWS[1] + 0.08, 0.11, Z0 - DZ); W.clog.scale.set(1, 0.6, 1); W.add(W.clog);
    // screen filter on the main pipe (near the stand)
    const fz = TANK[2] - 0.92, fy = 0.35; W.filter = W.group(); W.filter.position.set(TANK[0] + mx, fy, fz);
    W.filter.add(W.cyl(0.075, 0.075, 0.08, W.mat.blue, 0, 0.17, 0, 32), W.cyl(0.07, 0.065, 0.28, new THREE.MeshPhysicalMaterial({ color: 0x9fc0d8, roughness: 0.15, transparent: true, opacity: 0.45, depthWrite: false }), 0, 0, 0, 32));
    { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 2; for (let i = 0; i < 64; i += 5) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 4); const m = W.mat.steel.clone(); m.alphaMap = t; m.alphaTest = 0.4; m.side = THREE.DoubleSide; W.filter.add(W.cyl(0.045, 0.045, 0.24, m, 0, 0, 0, 24, true)); }
    W.filterDirt = W.cyl(0.05, 0.05, 0.05, new THREE.MeshStandardMaterial({ color: 0x7a5a38, roughness: 1 }), 0, -0.11, 0, 24); W.filter.add(W.filterDirt);
    // valve on the main pipe
    W.valve = W.group(W.cyl(0.045, 0.045, 0.1, W.mat.brass, 0, 0, 0, 24)); W.valve.position.set(TANK[0] + mx, 0.08, HDR_Z + 0.55); W.valve.children[0].rotation.x = Math.PI / 2;
    W.vh = W.box(0.16, 0.02, 0.03, W.mat.red, 0.06, 0.06, 0, 0.006); W.valve.add(W.vh);
    W.can = W.place('watering_can_metal_01', -2.1, 0.9, 1, 0.6);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3();
    const sys = t > LS[2] - 0.1;
    const standK = pr(t, LS[2] + 0.3, LS[2] + 1.8); W.stand.visible = standK > 0; W.stand.scale.y = Math.max(0.01, eo(standK));
    const tankK = pr(t, LS[2] + 1.6, LS[2] + 2.8); W.tank.visible = tankK > 0; W.tank.position.y = TH + 0.04 + (1 - eo(tankK)) * 2;
    const mainK = pr(t, LS[3] - 0.2, LS[3] + 1.0); W.main.visible = W.header.visible = mainK > 0; W.main.material = W.mat.pvc;
    W.flowMain.visible = mainK >= 1 && t < LS[4] + 1; W.flowMain.userData.speed = 1.2;
    const lineK = pr(t, Wt('drip', 4) - 0.3, Wt('row', 4) + 0.6); W.lines.forEach((l, i) => { l.visible = lineK > i * 0.2; });
    const filt = pr(t, Wt('screen', 8) - 0.3, Wt('filter', 8) + 0.5); W.filter.visible = filt > 0; W.filter.scale.setScalar(Math.max(0.01, eo(filt))); W.filterDirt.visible = t > LS[9];
    const pc = t > Wt('pressure-compensating', 10) - 0.1; W.emit.material = pc ? W.pcM : W.emit.material.userData.base || (W.emit.material.userData.base = W.emit.material);
    if (!pc) W.emit.material = W.emit.material.userData.base || W.emit.material;
    const vK = t > Wt('valve', 11) ? sm(pr(t, Wt('valve', 11), Wt('valve', 11) + 1)) : 0; W.valve.visible = t > Wt('valve', 11) - 0.5 || t > LS[12]; W.vh.rotation.y = -vK * Math.PI / 2; W.valve.visible = t > LS[11] - 0.1;
    // health of each plant over the story
    const clogged = t > Wt('clog', 7) && t < Wt('screen', 8) + 1, far = t > LS[9] && t < Wt('pressure-compensating', 10) + 1, dripping = t > Wt('emitters', 5) - 0.2;
    W.plants.forEach((P, k) => {
      let h = 1 - sm(pr(t, 0, 0.1)); // starts wilted (h=0)
      h = t < Wt('emitters', 5) ? 0.15 : sm(pr(t, Wt('emitters', 5), LS[6])) * 0.85 + 0.15;
      if (clogged) h -= 0.5 * sm(pr(t, Wt('clog', 7), Wt('drying', 7) + 1));
      if (far) h -= 0.75 * P.far * sm(pr(t, LS[9], LS[9] + 1.5));
      if (t > LS[12]) h = 1 + 0.15 * sm(pr(t, LS[12], LS[13]));
      h = Math.max(0.05, h);
      P.g.rotation.x = (1 - Math.min(1, h)) * 0.85; P.g.scale.set(1, 0.6 + 0.4 * h, 1); P.fr.forEach(f => { f.visible = h > 0.7; });
      const flow = !dripping || !sys ? 0 : clogged ? 0.1 : far ? (1 - P.far * 0.85) : 1;
      const wetK = !sys ? 0 : t < Wt('emitters', 5) ? 0 : flow * sm(pr(t, Wt('emitters', 5), Wt('emitters', 5) + 2.5));
      sc.setScalar(Math.max(0.001, wetK * 1.1)); m4.compose(v.set(P.x + 0.05, 0.123, P.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), sc); W.wet.setMatrixAt(k, m4);
      sc.setScalar(lineK > 0.9 ? 1 : 0.001); m4.compose(v.set(P.x + 0.08, 0.125, P.z), q, sc); W.emit.setMatrixAt(k, m4);
      const per = 1.1, f = ((t + k * 0.37) % per) / per; const vis = flow > 0.05 && f < Math.min(1, 0.4 + flow * 0.6) && dripping;
      sc.setScalar(vis ? 1 : 0.001); m4.compose(v.set(P.x + 0.08, 0.11 - f * f * 0.09, P.z), q, sc); W.drops.setMatrixAt(k, m4);
    });
    W.wet.instanceMatrix.needsUpdate = W.emit.instanceMatrix.needsUpdate = W.drops.instanceMatrix.needsUpdate = true;
    W.emit.visible = W.drops.visible = lineK > 0.9; W.wet.visible = sys;
    // farmer pours (line 1)
    const pour = t > LS[1] - 0.2 && t < LS[2]; W.pbucket.visible = W.pjet.visible = pour; W.pbucket.position.set(-0.6, 0.85, -0.6); W.pbucket.rotation.set(0.0, 0, -1.0); W.pjet.position.set(-0.47, 0.82, -0.6); W.pjet.scale.y = 1.4;
    const ro = sm(pr(t, LS[1] + 0.5, Wt('runs', 1) + 0.8)); W.runoff.visible = pour; W.runoff.scale.set(0.3 + ro * 0.7, 0.2 + ro * 0.8, 1); W.runoff.position.z = -0.6 - ro * 0.8;
    W.evap.forEach(e => { e.visible = pour && t > Wt('evaporates', 1) - 0.2; e.userData.speed = 0.4; e.material.opacity = 0.18; });
    // grit
    const gr = s.grit; W.grit.visible = W.gritTube.visible = !!gr; W.clog.visible = t > Wt('clog', 7) && t < Wt('screen', 8) + 1;
    if (gr) { const r = rngf(3); for (let i = 0; i < 80; i++) { const ph = r(); const z = Z0 + 0.3 - (((t * 0.25 + ph) % 1) * 1.2); m4.compose(v.set(ROWS[1] + 0.08 + (r() - 0.5) * 0.012, 0.125 + (r() - 0.5) * 0.012, z), q, sc.setScalar(1)); W.grit.setMatrixAt(i, m4); } W.grit.instanceMatrix.needsUpdate = true; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), F = [0, 0.3, -2.2];
    sh(0, L(1), { cam: [2.6, 1.0, 1.8], cam2: [2.3, 0.9, 1.3], look: [0.4, 0.25, -1.6], fov: 40, shadow: 7, focus: F });
    sh(L(1), L(2), { cam: [0.9, 0.9, 0.6], look: [-0.5, 0.35, -0.9], fov: 40, shadow: 3, focus: [-0.5, 0, -1], robot: { at: [-1.0, 0, -0.35], ry: 1.2, anim: 'Idle' } });
    sh(L(2), L(3), { cam: [3.4, 1.6, 6.2], cam2: [3.0, 1.9, 5.6], look: [0, 1.5, 2.6], fov: 42, shadow: 5, focus: [0, 1, 2.6], robot: { at: [-1.1, 0, 3.4], ry: 0.8, anim: 'Idle', seq: [[2.4, 'Yes']] } });
    sh(L(3), L(4), { cam: [2.4, 1.1, 2.3], cam2: [1.9, 0.6, 1.7], look: [0.4, 0.8, 1.6], look2: [0.3, 0.1, 0.8], fov: 40, shadow: 4, focus: [0.4, 0.4, 1.4] });
    sh(L(4), L(5), { cam: [0.5, 1.5, 1.9], look: [0, 0.1, -1.4], fov: 42, shadow: 5, focus: [0, 0, -1.2] });
    sh(L(5), L(6), { cam: [ROWS[1] + 0.45, 0.32, Z0 - DZ + 0.25], look: [ROWS[1] + 0.08, 0.1, Z0 - DZ], fov: 34, shadow: 1.2, focus: [ROWS[1], 0.1, Z0 - DZ] });
    sh(L(6), L(7), { grit: true, cam: [ROWS[1] + 0.22, 0.2, Z0 - 0.15], look: [ROWS[1] + 0.08, 0.12, Z0 - 0.55], fov: 34, shadow: 1, focus: [ROWS[1], 0.1, Z0 - 0.4] });
    sh(L(7), L(8), { cam: [1.8, 1.0, 1.0], look: [0, 0.25, -1.6], fov: 40, shadow: 5, focus: F, robot: { at: [-0.9, 0, 0.9], ry: 0.4, anim: 'No' } });
    sh(L(8), L(9), { cam: [1.3, 0.6, 1.0], look: [0.42, 0.35, 1.68], fov: 38, shadow: 2, focus: [0.42, 0.3, 1.68], robot: { at: [-0.4, 0, 1.1], ry: 1.6, anim: 'Idle', seq: [[1.5, 'ThumbsUp']] } });
    sh(L(9), L(10), { cam: [2.2, 0.6, -5.8], cam2: [2.4, 0.9, -4.6], look: [0, 0.2, -2.0], fov: 40, shadow: 6, focus: F });
    sh(L(10), Wt('every', 10), { cam: [ROWS[2] + 0.4, 0.3, Z0 - 2 * DZ + 0.25], look: [ROWS[2] + 0.08, 0.1, Z0 - 2 * DZ], fov: 34, shadow: 1.2, focus: [ROWS[2], 0.1, Z0 - 2 * DZ] });
    sh(Wt('every', 10), L(11), { cam: [2.2, 0.7, -5.4], look: [0, 0.2, -2.0], fov: 40, shadow: 6, focus: F });
    sh(L(11), L(12), { cam: [0.95, 0.45, HDR_Z + 1.0], look: [0.42, 0.1, HDR_Z + 0.55], fov: 36, shadow: 1.5, focus: [0.42, 0.1, HDR_Z + 0.5], sun: 2.0, robot: { at: [0.0, 0, HDR_Z + 1.05], ry: 2.6, anim: 'Idle' } });
    sh(L(12), L(13), { cam: [2.4, 1.3, 1.2], cam2: [2.0, 1.2, 0.4], look: [0, 0.3, -1.8], fov: 40, shadow: 6, focus: F, robot: { at: [2.0, 0, -0.6], ry: -0.9, anim: 'Idle', seq: [[1.0, 'Wave']] } });
    sh(L(13), C.DUR + 1, { cam: [3.4, 1.8, 4.4], cam2: [4.2, 3.6, 6.4], look: [0, 0.6, 0], fov: 42, shadow: 8, focus: [0, 0.5, 0], robot: { at: [1.9, 0, 1.4], ry: -0.9, anim: 'Idle', seq: [[0.3, 'ThumbsUp']] } });
    return sh.list;
  },
  labels: [['dying', 0, 'WILTING PLANTS', 'p'], ['buckets', 1, 'BUCKET WATERING', 'n'], ['evaporates', 1, 'EVAPORATION', 'p'], ['runs', 1, 'RUN-OFF', 'p'],
    ['tank', 2, 'WATER TANK', 'n'], ['stand', 2, '2 M STAND', 'n'], ['gravity', 3, 'GRAVITY PRESSURE', 'ok'], ['main', 3, 'MAIN PIPE', 'n'], ['drip', 4, 'DRIP LINES', 'n'],
    ['emitters', 5, 'EMITTERS', 'n'], ['roots', 5, 'WATER AT THE ROOTS', 'ok'], ['sand', 6, 'SAND & GRIT', 'p'], ['clog', 7, 'CLOGGED', 'p'], ['screen', 8, 'SCREEN FILTER', 'n'],
    ['less', 9, 'UNEVEN FLOW', 'p'], ['pressure-compensating', 10, 'PRESSURE-COMPENSATING', 'n'], ['same', 10, 'EQUAL DROPS', 'ok'], ['valve', 11, 'VALVE', 'n'], ['morning', 11, 'WATER AT DAWN', 'ok'],
    ['wasted', 12, 'UP TO 60% LESS WATER', 'ok'], ['drip', 13, 'DRIP IRRIGATION', 'ok']],
  pins: [['WATER TANK', [TANK[0], TH + 1.3, TANK[2]]], ['SCREEN FILTER', [TANK[0] + 0.42, 0.6, TANK[2] - 0.92]], ['VALVE', [0.42, 0.25, HDR_Z + 0.55]], ['DRIP LINES', [ROWS[0], 0.25, -0.6]]],
}, AS);
