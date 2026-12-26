// Ancient Sri Lankan tank cascade — photoreal Three.js build reel. Valley runs along +z (downhill). Ground h(x,z)=min(9,x^2/250)-0.02z.
// Main bund across the valley at z=0 (x -42..42, top y 6.3), lake upstream (z<0), sluice outlet + channel to paddy fields (z 12..60).
// Spillway notch at x=33. Second tank bund at z=95, third at z=190. Cut-away lab slice at V (side view of the bund, well + culvert).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'hilly_terrain_01'], tex: ['dry_ground_01', 'rocky_terrain_02', 'stone_wall', 'leafy_grass', 'mud_cracked_dry_03', 'forest_ground_04'], mod: ['shrub_03', 'shrub_04', 'dead_tree_trunk_02', 'boulder_01', 'rock_07'] });
const H = (x, z) => Math.min(9, x * x / 250) - 0.02 * z, TOP = 6.3, LV = 4.8, V = [0, 0, 1000], BZ = [0, 95, 190];
const cl = x => Math.max(0, Math.min(1, x));
const SEC = [[-14, -0.4], [-2, TOP], [2, TOP], [10, -0.6]];

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 3.2, envI: 1.0 }, ground: { tex: 'dry_ground_01', radius: 2 },
  build(W) {
    const r = rngf(61); W.ground.position.y = -60;
    const dirt = W.pbr('dry_ground_01', { rep: 6, tint: '#c8a882' }), rip = W.pbr('rocky_terrain_02', { rep: 3 }), stone = W.pbr('stone_wall', { rep: 1 }), grassM = W.pbr('leafy_grass', { rep: 4, tint: '#9ac860' }), dryF = W.pbr('mud_cracked_dry_03', { rep: 3, tint: '#8a7058' });
    // terrain
    const tg = new THREE.PlaneGeometry(600, 700, 220, 260); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, 150); const pa = tg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, H(pa.getX(i), pa.getZ(i))); tg.computeVertexNormals(); metreUV(tg);
    W.terr = new THREE.Mesh(tg, dirt); W.terr.receiveShadow = true; W.add(W.terr);
    // bund geometry from a cross-section in (z,y) extruded along x
    const bundGeo = (L, sec, holes = []) => { const s = new THREE.Shape(); sec.forEach(([u, v], i) => i ? s.lineTo(u, v) : s.moveTo(u, v)); s.closePath(); holes.forEach(hh => { const p = new THREE.Path(); hh.forEach(([u, v], i) => i ? p.lineTo(u, v) : p.moveTo(u, v)); p.closePath(); s.holes.push(p); });
      const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i), w = p.getZ(i); p.setXYZ(i, L / 2 - w, v, u); } g.computeVertexNormals(); metreUV(g); return g; };
    W.bunds = BZ.map((z0, k) => { const sc = k ? 0.75 : 1, L = k ? 70 : 92; const m = new THREE.Mesh(bundGeo(L, SEC.map(([u, v]) => [u * sc, v * sc])), rip); m.position.set(0, -0.02 * z0, z0); m.castShadow = m.receiveShadow = true; W.add(m); return m; });
    // lakes
    W.lakeM = W.waterM('#4a7a7a', 0.9, 10); W.lakes = BZ.map((z0, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(220, k ? 32 : 300), W.lakeM); m.rotation.x = -Math.PI / 2; m.position.set(0, 0, z0 - (k ? 16 : 150) - 2); W.add(m); return m; });
    // spillway: stone chute at x=33 down the downstream face
    W.spill = new THREE.Group(); W.add(W.spill); W.spill.add(W.box(5, 0.4, 14, stone, 33, TOP - 1.6, 1.5, 0.01)); W.spill.children[0].rotation.x = 0.42; W.spill.add(W.box(5, 2.5, 3, stone, 33, TOP - 1.4, -0.5, 0.01));
    W.spillW = W.add(W.box(4.4, 0.12, 14, W.waterM('#8ac8d8', 0.75, 2), 33, TOP - 1.3, 1.6, 0.01)); W.spillW.rotation.x = 0.42;
    W.spillF = [31.5, 33, 34.5].map(x => W.add(W.flow([[x, LV + 0.1, -4], [x, LV - 0.1, 0], [x, 1.5, 6], [x, -0.2, 9], [x + 2, -0.5, 16]], '#d8f4ff', 0.12, 5)));
    // sluice outlet + channel + paddy fields
    W.outlet = W.add(W.box(2.2, 1.4, 2.0, stone, 0, 0.3, 10.2, 0.01));
    const chPts = [[0, -0.1, 11], [0, -0.25, 18], [-6, -0.4, 24], [-14, -0.55, 30], [-16, -0.8, 45]]; W.chanF = W.add(W.flow(chPts, '#9ad8ff', 0.25, 6));
    W.chanF2 = W.add(W.flow([[0, -0.25, 18], [8, -0.45, 26], [14, -0.6, 34], [15, -0.9, 50]], '#9ad8ff', 0.25, 5));
    W.fields = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -26 + i * 9.5, z = 22 + j * 10; const y = H(x, z) + 0.05; const g = new THREE.Group(); g.position.set(x, y, z); W.add(g); g.add(W.box(9, 0.3, 9.5, dirt, 0, 0, 0, 0.01)); const dry = W.box(8.4, 0.02, 8.9, dryF, 0, 0.16, 0, 0.002); const wet = W.box(8.4, 0.02, 8.9, W.waterM('#6a8a5a', 0.7, 2), 0, 0.17, 0, 0.002); const rice = W.box(8.4, 0.3, 8.9, grassM, 0, 0.3, 0, 0.002); g.add(dry, wet, rice); g.userData = { dry, wet, rice, i, j }; W.fields.push(g); }
    W.drainF = W.add(W.flow([[16, -1.0, 62], [10, -1.2, 75], [4, -1.5, 88], [0, -1.7, 92]], '#9ad8ff', 0.25, 6));
    W.drain2 = W.add(W.flow([[0, -2.2, 100], [3, -2.6, 130], [-2, -3.3, 165], [0, -3.6, 186]], '#9ad8ff', 0.25, 8));
    // hillside canal (constant level ~4.2 while the valley floor falls)
    const cp = []; for (let z = 4; z <= 330; z += 6) { const x = -Math.sqrt(Math.max(0, (4.0 + 0.02 * z) * 250)) - 1; cp.push([x, 4.0 - z * 0.0015, z]); }
    W.canal = new THREE.Group(); W.add(W.canal); for (let i = 0; i < cp.length - 1; i++) { const a = new THREE.Vector3(...cp[i]), b = new THREE.Vector3(...cp[i + 1]); const m = W.box(4, 0.15, a.distanceTo(b) + 0.2, W.waterM('#5a8a9a', 0.85, 2), 0, 0, 0, 0.002); m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); W.canal.add(m); }
    W.canalF = W.add(W.flow(cp.map(([x, y, z]) => [x, y + 0.12, z]), '#c8f0ff', 0.2, 30));
    // scatter
    for (let i = 0; i < 60; i++) { const x = -120 + r() * 240, z = -150 + r() * 420; if (Math.abs(x) < 48 && z > -40 && z < 70) continue; if (Math.abs(x) < 35 && z < 0) continue; W.place(i % 3 ? 'shrub_04' : 'shrub_03', x, z, 2.2 + r() * 2.5, r() * 6, H(x, z) - 0.2); }
    for (let i = 0; i < 14; i++) { const x = (r() < 0.5 ? -1 : 1) * (45 + r() * 30), z = -20 + r() * 80; W.place('boulder_01', x, z, 0.8 + r(), r() * 6, H(x, z) - 0.3); }
    // rain
    W.rainA = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 4), new THREE.MeshBasicMaterial({ color: 0xc8d8e4, transparent: true, opacity: 0.45 }), 900); W.rainA.userData.p = [...Array(900)].map(() => [r() * 2 - 1, r() * 2 - 1, r()]); W.rainA.frustumCulled = false; W.add(W.rainA);
    // ---- cut-away lab: side section of the bund ----
    W.lab = new THREE.Group(); W.lab.position.set(...V); W.add(W.lab); const LB = W.lab;
    const clayM = new THREE.MeshStandardMaterial({ color: 0x9a6a48, roughness: 0.95 });
    W.slicePipe = new THREE.Mesh(bundGeo(3, SEC, [[[-13, 0.3], [9.2, 0.3], [9.2, 0.9], [-13, 0.9]]]), clayM); LB.add(W.slicePipe);
    W.sliceWell = new THREE.Mesh(bundGeo(3, SEC, [[[-12.8, 0.3], [-4.9, 0.3], [-4.9, 0.9], [-12.8, 0.9]], [[-4.6, 0.3], [-2.6, 0.3], [-2.6, 4.6], [-4.6, 4.6]], [[-2.3, 0.3], [9.2, 0.3], [9.2, 0.9], [-2.3, 0.9]]]), clayM); LB.add(W.sliceWell);
    W.wellStone = [-4.66, -2.54].map(z => { const m = W.box(3.02, 4.3, 0.12, stone, 0, 2.45, z, 0.01); LB.add(m); return m; });
    W.layers = []; for (let k = 1; k < 8; k++) { const y = k * TOP / 8, zl = lerp(-14, -2, (y + 0.4) / (TOP + 0.4)), zr = lerp(10, 2, (y + 0.6) / (TOP + 0.6)); const m = W.box(0.01, 0.03, zr - zl, new THREE.MeshBasicMaterial({ color: 0x5a3a28 }), 1.51, y, (zl + zr) / 2, 0.001); LB.add(m); W.layers.push(m); }
    LB.add(W.box(3.2, 1, 80, W.pbr('dry_ground_01', { rep: 2 }), 0, -0.9, -10, 0.01));
    W.labLake = W.box(2.9, LV + 0.4, 34, W.waterM('#3a7a9a', 0.82, 2), 0, (LV + 0.4) / 2 - 0.4, -22, 0.002); LB.add(W.labLake);
    W.pipeW = W.box(2.9, 0.55, 22, new THREE.MeshStandardMaterial({ color: 0x4a9ad8, transparent: true, opacity: 0.8 }), 0, 0.6, -1.9, 0.001); LB.add(W.pipeW);
    W.wellW = W.box(2.9, 1, 2.3, new THREE.MeshStandardMaterial({ color: 0x4a9ad8, transparent: true, opacity: 0.8 }), 0, 0.3, -3.6, 0.001); LB.add(W.wellW); W.wellW.scale.x = 1; W.wellW.geometry.scale(1, 1, 1.9 / 2.3);
    W.outW = W.box(2.9, 0.5, 11.5, new THREE.MeshStandardMaterial({ color: 0x4a9ad8, transparent: true, opacity: 0.8 }), 0, 0.6, 3.45, 0.001); LB.add(W.outW);
    W.inW = W.box(2.9, 0.5, 7.9, new THREE.MeshStandardMaterial({ color: 0x4a9ad8, transparent: true, opacity: 0.8 }), 0, 0.6, -8.85, 0.001); LB.add(W.inW);
    W.pressF = [0.45, 0.6, 0.75].map(y => { const f = W.flow([[1.6, y, -14], [1.6, y, -4], [1.6, y, 9.5], [1.6, y - 0.3, 13]], '#ff5a2a', 0.07, 6); LB.add(f); return f; });
    W.cracks = [...Array(9)].map((_, i) => { const m = W.box(0.02, 0.9 + (i % 3) * 0.5, 0.06, new THREE.MeshBasicMaterial({ color: 0x1a0e08 }), 1.52, 0.8 + (i % 4) * 0.9, 3 + i * 0.75, 0.001); m.rotation.x = (i % 2 ? 0.5 : -0.4); LB.add(m); return m; });
    W.gentF = [W.flow([[1.6, 0.6, -14], [1.6, 0.6, -5], [1.6, 2.8, -3.6], [1.6, 0.6, -2.3], [1.6, 0.6, 9.5], [1.6, 0.3, 13]], '#8ad8ff', 0.06, 6)]; W.gentF.forEach(f => LB.add(f));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!s.xray; W.terr.visible = !xr; W.lab.visible = xr;
    // bund rising in layers
    const bk = cl(pr(t, Wt('bund', 2) - 0.6, LS[4] - 0.3)), bq = Math.max(0.02, Math.ceil(bk * 8) / 8 * (bk > 0 ? 1 : 0)); W.bunds[0].visible = t > Wt('bund', 2) - 0.7; W.bunds[0].scale.y = bk >= 1 ? 1 : Math.max(0.02, lerp(bq - 0.125, bq, cl((bk * 8) % 1 * 3)));
    const k2 = eo(pr(t, Wt('chain', 10) - 0.5, Wt('chain', 10) + 1.5)), k3 = eo(pr(t, Wt('chain', 10) + 0.5, Wt('chain', 10) + 2.5)); W.bunds[1].visible = k2 > 0.01; W.bunds[1].scale.y = Math.max(0.02, k2); W.bunds[2].visible = k3 > 0.01; W.bunds[2].scale.y = Math.max(0.02, k3);
    // lake levels
    const l1 = LV * sm(pr(t, LS[4] - 0.2, LS[5] - 0.3)); W.lakes[0].visible = l1 > 0.05; W.lakes[0].position.y = l1 - 0.0;
    const l2 = 3.4 * sm(pr(t, Wt('next', 9) - 0.3, LS[11])), l3 = 3.4 * sm(pr(t, Wt('chain', 10) + 1.5, LS[12])); W.lakes[1].visible = l2 > 0.05 && k2 > 0.5; W.lakes[1].position.y = -0.02 * BZ[1] + l2; W.lakes[2].visible = l3 > 0.05 && k3 > 0.5; W.lakes[2].position.y = -0.02 * BZ[2] + l3;
    // spillway
    W.spill.visible = t > LS[7] - 0.4; const sp = t > Wt('spillway', 7) - 0.3; W.spillW.visible = sp; W.spillF.forEach(f => fl(f, sp, 2));
    // outlet, channel, fields
    W.outlet.visible = t > LS[6]; const ch = t > LS[8] - 0.3; fl(W.chanF, ch, 1.4); fl(W.chanF2, ch, 1.4);
    const fk = pr(t, LS[8], LS[9] + 1); W.fields.forEach(g => { const u = g.userData, wet = fk > (u.j * 0.2 + u.i * 0.03); u.dry.visible = !wet; u.wet.visible = wet; u.rice.visible = t > LS[11] || (wet && t > LS[9] + 0.5); u.rice.scale.y = 0.3 + 0.7 * sm(pr(t, LS[9], LS[12])); });
    fl(W.drainF, t > Wt('next', 9) - 0.5, 1.4); fl(W.drain2, t > Wt('chain', 10), 1.4);
    W.canal.visible = t > LS[11] - 0.4; fl(W.canalF, W.canal.visible, 3);
    // rain
    const rn = t < Wt('drop', 0) - 0.3 || (t > LS[4] - 0.3 && t < LS[5] - 0.5); W.rainA.visible = rn && !xr; if (rn) { const m = new THREE.Matrix4(), c = W.camera?.position || new THREE.Vector3(); W.rainA.userData.p.forEach(([a, b, ph], i) => { const y = 30 - ((t * 0.9 + ph) % 1) * 40; m.makeTranslation(c.x + a * 40, c.y + y - 8, c.z + b * 40 - 20); W.rainA.setMatrixAt(i, m); }); W.rainA.instanceMatrix.needsUpdate = true; }
    // cut-away lab
    const wellMode = t > LS[6] - 0.2; W.slicePipe.visible = !wellMode; W.sliceWell.visible = wellMode; W.wellStone.forEach(m => m.visible = wellMode); W.pipeW.visible = !wellMode; W.layers.forEach(m => m.visible = true);
    W.pressF.forEach(f => fl(f, !wellMode && t > Wt('pressure', 5) - 0.5, 4)); W.cracks.forEach((m, i) => m.visible = !wellMode && t > Wt('rip', 5) - 0.3 + i * 0.12);
    const wl = 0.3 + 3.7 * sm(pr(t, Wt('rises', 6) - 0.3, Wt('rises', 6) + 1.8)); W.wellW.visible = wellMode; W.wellW.scale.y = wl; W.wellW.position.y = 0.3 + wl / 2; W.outW.visible = W.inW.visible = wellMode; W.gentF.forEach(f => fl(f, wellMode && t > Wt('gently', 6) - 0.6, 1.2));
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [62, 26, 70], cam2: [55, 22, 62], look: [0, 2, 10], fov: 54, shadow: 80, focus: [0, 2, 10] });
    sh(L(1), L(2), { cam: [10, 3.2, 26], cam2: [9, 2.8, 23], look: [0, 1.5, 12], fov: 50, shadow: 20, focus: [3, 0, 19], robot: { at: [3, H(3, 19) + 0.05, 19], ry: 2.6, anim: 'Idle' } });
    sh(L(2), L(4), { cam: [26, 12, 34], cam2: [22, 10.5, 30], look: [0, 3, 0], fov: 52, shadow: 50, focus: [0, 3, 0] });
    sh(L(4), L(5), { cam: [40, 18, -50], cam2: [36, 15, -44], look: [0, 3, -10], fov: 54, shadow: 70, focus: [0, 3, -10] });
    sh(L(5), L(7), { cam: [V[0] + 44, 3.2, V[2] - 2], cam2: [V[0] + 40, 3.0, V[2] - 2], look: [V[0], 2.6, V[2] - 2], fov: 50, shadow: 30, focus: [V[0], 2.5, V[2] - 2], xray: true });
    sh(L(7), L(8), { cam: [44, 10, 22], cam2: [42, 9, 19], look: [33, 3, 2], fov: 52, shadow: 30, focus: [33, 3, 2] });
    sh(L(8), L(9), { cam: [18, 12, -4], cam2: [16, 11, -2], look: [-2, 0, 26], fov: 54, shadow: 50, focus: [-2, 0, 26] });
    sh(L(9), L(11), { cam: [55, 50, -30], cam2: [50, 55, -20], look: [0, -1, 80], fov: 56, shadow: 150, focus: [0, -1, 80] });
    sh(L(11), L(12), { cam: [-95, 45, 50], cam2: [-92, 43, 75], look: [-45, 4, 150], fov: 54, shadow: 150, focus: [-42, 4, 120] });
    sh(L(12), L(13), { cam: [36, 14, 46], cam2: [32, 12, 42], look: [0, 2, 20], fov: 54, shadow: 60, focus: [0, 2, 20] });
    sh(L(13), D + 1, { cam: [12, 9.0, 13], cam2: [14, 10, 15.5], look: [2, 5.6, 0], fov: 52, shadow: 30, focus: [4, 6.3, 0.5], robot: { at: [4, TOP, 0.5], ry: 0.9, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['monsoon', 0, 'MONSOON RAINS', 'n'], ['drop', 0, 'THEN MONTHS OF DROUGHT', 'p'], ['year', 1, 'WATER ALL YEAR', 'n'], ['bund', 2, 'EARTH BUND', 'n'], ['clay', 3, 'CLAY, LAYER BY LAYER', 'n'], ['lake', 4, 'RAIN FILLS THE LAKE', 'ok'],
    ['pressure', 5, 'HUGE PRESSURE AT THE BOTTOM', 'p'], ['bisokotuwa', 6, 'BISOKOTUWA (VALVE PIT)', 'ok'], ['spillway', 7, 'STONE SPILLWAY', 'n'], ['channels', 8, 'CHANNELS TO THE PADDY', 'n'], ['next', 9, 'REUSED BY THE NEXT TANK', 'ok'], ['chain', 10, 'ONE AFTER ANOTHER', 'ok'],
    ['ten', 11, '10 CM DROP PER KM', 'n'], ['today', 12, 'STILL WORKING TODAY', 'ok'], ['cascade', 13, 'ANCIENT TANK CASCADE', 'ok']],
  pins: [],
}, AS);
