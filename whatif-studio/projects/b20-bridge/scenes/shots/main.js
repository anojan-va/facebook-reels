// Suspension footbridge — photoreal Three.js build reel (library/build3d.js). River runs along x; bridge spans z.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01'], tex: ['leafy_grass', 'dry_ground_rocks', 'bark_brown_02', 'weathered_brown_planks', 'dirty_concrete', 'clay_plaster', 'corrugated_iron_02', 'rocky_terrain_02'],
  mod: ['rock_07', 'rock_09', 'boulder_01', 'shrub_03', 'shrub_04', 'dead_tree_trunk_02'] });
const BK = 2.2, CH = 3.6, TZ = 5.6, TH = 1.35, AZ = 8.6, HW = 0.5, WN = 0.35, NP = 25;
const ss = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
const gY = z => { const a = Math.abs(z); return BK * ss(cl((a - CH) / 1.7)) * (1 - ss(cl((a - 22) / 6))); };
const deckY = (z, k = 1) => BK + 0.06 - 0.3 * k * (1 - (z / TZ) ** 2);
const cabY = (z, top) => lerp(top, BK + 1.02, 1 - (z / TZ) ** 2);

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.4 }, ground: { tex: 'leafy_grass', tint: '#c8d0b0', rep: 2.4, radius: 60 },
  build(W) {
    const r = rngf(13);
    // terrain with a river gorge
    const tg = new THREE.PlaneGeometry(70, 60, 140, 160); tg.rotateX(-Math.PI / 2); { const p = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, gY(z) + (Math.abs(z) > CH + 0.3 && Math.abs(z) < 21 ? Math.sin(x * 0.6 + z) * Math.cos(z * 0.4) * 0.08 : 0)); uv.setXY(i, x / 4, z / 4); } tg.computeVertexNormals(); }
    W.terr = new THREE.Mesh(tg, W.pbr('leafy_grass', { rep: 1, tint: '#c8d0b0' })); W.terr.receiveShadow = true; W.add(W.terr);
    for (const s of [-1, 1]) { const bank = W.patch('rocky_terrain_02', 9, 0, s * (CH + 0.9), { rep: 3 }); bank.scale.set(3.6, 1, 0.22); }
    const bed = W.box(80, 0.02, 2 * CH + 0.6, W.pbr('dry_ground_rocks', { rep: 1, tint: '#7a766c' }), 0, -0.01, 0, 0.005); W.add(bed);
    W.water = W.pool(80, 13, '#46605c', 0.9, 3); W.water.position.y = 0.35; W.water.userData.flowDir = [2.2, 0]; W.add(W.water);
    W.rush = [...Array(4)].map((_, i) => W.add(W.flow([[-14, 0.37, -2.4 + i * 1.5], [-4, 0.37, -2.2 + i * 1.45], [6, 0.37, -2.5 + i * 1.5], [16, 0.37, -2.3 + i * 1.48]], '#b8ccd0', 0.0035, 5)));
    for (let i = 0; i < 30; i++) { const x = -16 + r() * 32, s = r() < 0.5 ? -1 : 1, z = s * (CH - 0.2 + r() * 0.6); W.place(i % 3 ? 'rock_07' : 'rock_09', x, z, 0.4 + r() * 0.5, r() * 6, 0.15); }
    W.stones = [-2.6, -1.6, -0.6, 0.4, 1.4, 2.4].map((z, i) => W.place('boulder_01', 0.2 * (i % 2 ? 1 : -1), z, 0.42, i, -0.05));
    W.hut(2.6, -12.5, 4.4, 3.4, 0.15, { tint: '#efe4d0', h: 2.6 }); W.flag = W.group(W.cyl(0.03, 0.03, 4, W.mat.steel, -0.6, BK + 2, -11.4, 8), W.box(0.7, 0.45, 0.01, new THREE.MeshStandardMaterial({ color: 0x2a6ab8, roughness: 0.6, side: THREE.DoubleSide }), -0.25, BK + 3.7, -11.4, 0.001)); W.flag.position.y = 0;
    W.hut(-3.4, 12.6, 3.6, 3.0, 2.9, { tint: '#e6d8c2' }); W.hut(3.6, 14.4, 3.2, 2.8, 3.4, { tint: '#ded0ba' });
    [[-6, -9], [7, -8], [-7, 9], [8, 10], [-10, -14]].forEach(([x, z], i) => W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 1.3, i, gY(z)));
    // the log: two halves pivoting at the bank ends
    const bark = W.pbr('bark_brown_02', { rep: 1 }); W.logA = new THREE.Group(); W.logB = new THREE.Group(); [[W.logA, -1], [W.logB, 1]].forEach(([g, s]) => { g.position.set(0, BK + 0.16, s * 5.0); const c = W.cyl(0.16, 0.18, 5.0, bark, 0, 0, -s * 2.5, 14); c.rotation.x = Math.PI / 2; g.add(c); W.add(g); });
    W.splinter = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.02, 0.18), new THREE.MeshStandardMaterial({ color: 0xc8a878 }), 16); W.splinter.frustumCulled = false; W.add(W.splinter);
    // towers (lean via group rotation)
    const conc = W.pbr('dirty_concrete', { rep: 0.5 }); W.tow = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, BK, s * TZ); W.add(g); for (const x of [-HW - 0.05, HW + 0.05]) g.add(W.box(0.2, TH, 0.2, conc, x, TH / 2, 0, 0.01), W.box(0.3, 0.06, 0.3, W.mat.steel, x, TH + 0.03, 0, 0.003)); g.add(W.box(2 * HW + 0.5, 0.25, 0.4, conc, 0, 0.0, 0, 0.01)); return g; });
    // anchors
    W.anch = [-1, 1].map(s => { const g = W.group(W.box(1.8, 0.7, 1.0, conc, 0, BK + 0.05, s * AZ, 0.02)); for (const x of [-HW - 0.05, HW + 0.05]) g.add(W.cyl(0.05, 0.05, 0.25, W.mat.steel, x, BK + 0.5, s * AZ - s * 0.3, 8)); return g; });
    W.pits = [-1, 1].map(s => { const p = W.disc(0.9, '#3a2e22', 1); p.material = new THREE.MeshStandardMaterial({ color: 0x3a2e22, roughness: 1 }); p.scale.set(1.2, 1, 0.8); p.position.set(0, gY(AZ) + 0.02, s * AZ); W.add(p); return p; });
    // dynamic cable segments
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a4, metalness: 0.9, roughness: 0.35 });
    const segs = (n, rad) => { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(rad, rad, 1, 6), steel, n); m.castShadow = true; m.frustumCulled = false; W.add(m); return m; };
    W.mainC = segs(2 * (NP - 1), 0.022); W.backC = segs(4, 0.022); W.hang = segs(2 * NP, 0.008); W.sideC = segs(4, 0.014);
    // deck planks
    W.planks = new THREE.InstancedMesh(new THREE.BoxGeometry(2 * HW - 0.04, 0.04, 0.16), W.pbr('weathered_brown_planks', { rep: 0.15 }), 64); W.planks.castShadow = W.planks.receiveShadow = true; W.planks.frustumCulled = false; W.add(W.planks);
    W.beams = segs(2 * (NP - 1), 0.03);
    // wire mesh panels (geometry rewritten each frame)
    const meshT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = 'rgba(200,205,210,1)'; g.lineWidth = 3; for (let k = -128; k < 256; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 128, 128); g.stroke(); g.beginPath(); g.moveTo(k + 128, 0); g.lineTo(k, 128); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const mM = new THREE.MeshStandardMaterial({ map: meshT, alphaMap: meshT, transparent: true, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4, depthWrite: false });
    W.meshP = [-1, 1].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NP * 2 * 3), 3)); const uv = []; for (let i = 0; i < NP; i++) uv.push(i * 1.6, 0, i * 1.6, 3); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const idx = []; for (let i = 0; i < NP - 1; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } g.setIndex(idx); const m = new THREE.Mesh(g, mM); m.frustumCulled = false; W.add(m); return m; });
    W.windF = [...Array(5)].map((_, i) => W.add(W.flow([[-6, BK + 0.4 + i * 0.25, -2 + i], [0, BK + 0.5 + i * 0.25, -2.2 + i], [6, BK + 0.4 + i * 0.25, -2 + i]], '#e8f4ff', 0.007, 4)));
    W.pullF = [-1, 1].map(s => W.add(W.flow([[0, BK + TH + 0.1, s * (TZ - 0.1)], [0, BK + 1.15, s * 2.6], [0, BK + 1.05, 0]], '#ff8a3a', 0.016, 5)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
    // water level: normal, flood (line 1), flood again (line 11)
    const fl = Math.max(sm(pr(t, Wt('rises', 1) - 0.6, Wt('deadly', 1) + 0.5)) * (1 - sm(pr(t, LS[2] - 0.6, LS[2] + 0.4))), sm(pr(t, LS[11] - 0.4, Wt('flood', 11) + 0.5)));
    W.water.position.y = 0.35 + fl * 1.05; W.water.userData.flowDir = [2.2 + fl * 2.2, 0]; W.rush.forEach(f => { f.position.y = fl * 1.05; f.userData.speed = 1.6 + fl * 1.6; f.visible = true; });
    // log: lays (line 2), sags + cracks (line 3), then removed
    const logOn = t > LS[2] - 0.2 && t < LS[4] - 0.2, lay = eo(pr(t, Wt('lays', 2) - 0.2, Wt('gap', 2) + 0.3)), sag = sm(pr(t, Wt('sags', 3) - 0.3, Wt('cracks', 3) + 0.2)), crack = eo(pr(t, Wt('cracks', 3), Wt('middle', 3) + 0.4));
    W.logA.visible = W.logB.visible = logOn; W.logA.rotation.x = -(1 - lay) * 0.9 + sag * 0.05 + crack * 0.22; W.logB.rotation.x = (1 - lay) * 0.9 - sag * 0.05 - crack * 0.22; W.logA.position.y = W.logB.position.y = BK + 0.16 + (1 - lay) * 0.3;
    W.splinter.visible = logOn && crack > 0.05; if (W.splinter.visible) { const r = rngf(3); for (let i = 0; i < 16; i++) { q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)); m4.compose(v.set((r() - 0.5) * 0.3, BK + 0.1 - crack * 0.9 + r() * 0.2 - crack * crack * r() * 0.5, (r() - 0.5) * 0.4), q, one); W.splinter.setMatrixAt(i, m4); } W.splinter.instanceMatrix.needsUpdate = true; }
    // towers + lean
    const towOn = t > LS[4] - 0.3, lean = sm(pr(t, Wt('leaning', 5) - 0.8, Wt('in', 5) + 0.4)) * (1 - sm(pr(t, Wt('ties', 6) - 0.2, Wt('them', 6) + 0.4)));
    W.tow.forEach((g, i) => { g.visible = towOn; g.scale.y = Math.max(0.01, eo(pr(t, LS[4] - 0.3, Wt('strings', 4)))); g.rotation.x = (i ? -1 : 1) * lean * 0.22; });
    const anchOn = t > Wt('anchors', 6) - 0.6, ak = eo(pr(t, Wt('anchors', 6) - 0.6, Wt('sides', 6) + 0.3)); W.anch.forEach(g => { g.visible = anchOn; g.position.y = -(1 - ak) * 1.0; }); W.pits.forEach(p => { p.visible = t > Wt('digs', 6) - 0.4 && ak < 0.95; });
    // tower tops (world)
    const top = (i, x) => { const g = W.tow[i], s = i ? 1 : -1; const a = g.rotation.x, h = TH * g.scale.y + 0.06; return [x, BK + Math.cos(a) * h, s * TZ - Math.sin(a) * h]; };
    // main cables
    const cabOn = t > Wt('cables', 4) - 0.5, ck = eo(pr(t, Wt('cables', 4) - 0.5, Wt('bank', 4) + 0.6)), sway = (t > Wt('swings', 8) - 0.3 && t < Wt('side', 9) + 0.6 ? sm(pr(t, Wt('swings', 8) - 0.3, Wt('swings', 8) + 0.6)) * (1 - sm(pr(t, Wt('angled', 9) - 0.2, Wt('banks', 9) + 0.6))) : 0);
    const swx = z => sway * 0.35 * Math.sin(t * 2.4) * (1 - (z / TZ) ** 2), deckK = t > Wt('deck', 7) - 0.4 ? 1 : 0;
    const setI = (mesh, j, a, b) => { const A = v.set(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); const mid = A.clone().add(B).multiplyScalar(0.5); q.setFromUnitVectors(up, d.normalize()); m4.compose(mid, q, new THREE.Vector3(1, Math.max(0.001, l), 1)); mesh.setMatrixAt(j, m4); };
    const cabPts = [-1, 1].map(sx => { const x = sx * HW, tA = top(0, x), tB = top(1, x), pts = []; for (let i = 0; i < NP; i++) { const u = i / (NP - 1), z = lerp(tA[2], tB[2], u), zz = z / TZ, lin = lerp(tA[1], tB[1], u); const sagK = 1 - zz * zz; pts.push([x + swx(z) * 0.6, lin - sagK * (BK + TH + 0.06 - (BK + 1.02)) * (0.4 + 0.6 * deckK * 1) * 1 - sagK * lean * 0.0, z]); } return pts; });
    W.mainC.visible = cabOn; W.mainC.count = 0; if (cabOn) { let j = 0; const n = Math.max(1, Math.floor(ck * (NP - 1))); cabPts.forEach(P => { for (let i = 0; i < NP - 1; i++) { const iz = i < n / 2 + 0.5 || (NP - 2 - i) < n / 2 + 0.5; if (!iz && ck < 1) continue; setI(W.mainC, j++, P[i], P[i + 1]); } }); W.mainC.count = j; W.mainC.instanceMatrix.needsUpdate = true; }
    W.pullF.forEach(f => { f.visible = t > LS[5] && t < Wt('ties', 6); f.userData.speed = 1.4; });
    // backstays to the anchors
    W.backC.visible = anchOn && t > Wt('ties', 6) - 0.2; if (W.backC.visible) { let j = 0; [0, 1].forEach(i => { const s = i ? 1 : -1; [-HW, HW].forEach(x => setI(W.backC, j++, top(i, x), [x, BK + 0.5, s * (AZ - 0.3)])); }); W.backC.instanceMatrix.needsUpdate = true; }
    // deck planks + hangers + beams
    const dk = pr(t, Wt('deck', 7) - 0.4, Wt('hangers', 7) + 0.6), nP = Math.floor(dk * 64); W.planks.visible = W.beams.visible = W.hang.visible = deckK > 0;
    const dz = i => -TZ + 0.2 + i * ((2 * TZ - 0.4) / 63), dPt = (x, z) => [x + swx(z), deckY(z) + (sway ? Math.sin(t * 2.4 + 1) * 0.05 * sway * (1 - (z / TZ) ** 2) : 0), z];
    if (deckK) { let j = 0; for (let k = 0; k < 64; k++) { const fromEnd = Math.min(k, 63 - k); if (fromEnd > nP / 2) continue; const z = dz(k), p = dPt(0, z); q.setFromEuler(new THREE.Euler(Math.atan2(0.6 * z / TZ / TZ * 0.3 * 2, 1) * 0, 0, sway * 0.1 * Math.sin(t * 2.4) * (1 - (z / TZ) ** 2))); m4.compose(v.set(...p), q, one); W.planks.setMatrixAt(j++, m4); } W.planks.count = j; W.planks.instanceMatrix.needsUpdate = true;
      let h = 0, b = 0; [-1, 1].forEach((sx, si) => { const P = cabPts[si]; for (let i = 0; i < NP; i++) { const z = P[i][2], fe = Math.min(i, NP - 1 - i) / (NP - 1) * 64; if (fe > nP / 2 + 1 || Math.abs(z) > TZ - 0.3) continue; const d = dPt(sx * (HW - 0.02), z); setI(W.hang, h++, P[i], [d[0], d[1] - 0.02, d[2]]); }
        for (let i = 0; i < NP - 1; i++) { const z0 = lerp(-TZ, TZ, i / (NP - 1)), z1 = lerp(-TZ, TZ, (i + 1) / (NP - 1)), fe = Math.min(i, NP - 2 - i) / (NP - 1) * 64; if (fe > nP / 2) continue; const a = dPt(sx * (HW - 0.02), z0), c = dPt(sx * (HW - 0.02), z1); a[1] -= 0.05; c[1] -= 0.05; setI(W.beams, b++, a, c); } });
      W.hang.count = h; W.beams.count = b; W.hang.instanceMatrix.needsUpdate = W.beams.instanceMatrix.needsUpdate = true; }
    W.windF.forEach(f => { f.visible = sway > 0.05; f.userData.speed = 1.6; });
    // side wind cables (line 9)
    const sideOn = t > Wt('side', 9) - 0.3; W.sideC.visible = sideOn; if (sideOn) { const k = eo(pr(t, Wt('side', 9) - 0.3, Wt('banks', 9) + 0.2)); let j = 0; [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const d = dPt(sx * HW, sz * 2.8), g = [sx * 3.4, gY(5.2) + 0.05, sz * 5.2]; setI(W.sideC, j++, d, [lerp(d[0], g[0], k), lerp(d[1], g[1], k), lerp(d[2], g[2], k)]); })); W.sideC.instanceMatrix.needsUpdate = true; }
    // wire mesh (line 10)
    const meshOn = t > Wt('mesh', 10) - 0.3, mk = eo(pr(t, Wt('mesh', 10) - 0.3, Wt('sides', 10) + 0.4)); W.meshP.forEach((m, si) => { m.visible = meshOn && deckK; if (!m.visible) return; const sx = si ? 1 : -1, P = cabPts[si], pos = m.geometry.attributes.position; for (let i = 0; i < NP; i++) { const z = P[i][2], d = dPt(sx * (HW - 0.01), z), topY = lerp(d[1], P[i][1] - 0.04, mk); pos.setXYZ(i * 2, d[0], d[1], z); pos.setXYZ(i * 2 + 1, lerp(d[0], P[i][0], mk), topY, z); } pos.needsUpdate = true; m.geometry.computeBoundingSphere(); });
    W.stones.forEach(o => { o.visible = t < LS[4]; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), B = [0, BK, 0];
    sh(0, L(1), { cam: [9.6, 4.0, 6.4], cam2: [9.0, 3.6, 5.6], look: [0, 0.8, -2.0], fov: 46, shadow: 10, focus: [0, 0.5, 0], robot: { at: [0.2, 0.45, 0.9], ry: Math.PI, anim: 'Idle' } });
    sh(L(1), L(2), { wx: 'rain', skyDim: 0.5, cam: [6.4, 2.2, 3.2], cam2: [5.8, 2.0, 2.8], look: [0, 0.6, -0.6], fov: 46, shadow: 6, focus: [0, 0.8, 0] });
    sh(L(2), L(3), { cam: [6.8, 3.8, 7.6], cam2: [6.2, 3.6, 7.0], look: [0, BK, 0], fov: 46, shadow: 8, focus: B, robot: { at: [1.4, gY(6.2), 6.4], ry: -2.6, anim: 'Idle', seq: [[1.2, 'Yes']] } });
    sh(L(3), L(4), { cam: [3.6, 1.4, 2.6], cam2: [3.2, 1.3, 2.3], look: [0, BK - 0.3, 0], fov: 42, shadow: 4, focus: B });
    sh(L(4), L(5), { cam: [7.6, 4.4, 8.6], cam2: [7.0, 4.2, 8.0], look: [0, BK + 0.6, 0], fov: 46, shadow: 9, focus: B, robot: { at: [1.6, gY(7.0), 7.2], ry: -2.4, anim: 'Idle', seq: [[1.6, 'Yes']] } });
    sh(L(5), L(6), { cam: [4.2, BK + 1.5, TZ + 2.6], cam2: [3.8, BK + 1.4, TZ + 2.3], look: [0, BK + 0.8, TZ - 0.6], fov: 44, shadow: 5, focus: [0, BK + 0.7, TZ] });
    sh(L(6), L(7), { cam: [4.6, BK + 2.2, AZ + 3.2], cam2: [4.2, BK + 2.0, AZ + 2.8], look: [0, BK + 0.4, AZ - 1.2], fov: 46, shadow: 6, focus: [0, BK, AZ - 1], robot: { at: [-2.0, gY(AZ), AZ + 0.4], ry: 1.4, anim: 'Idle', seq: [[3.0, 'Yes']] } });
    sh(L(7), L(8), { cam: [2.6, BK + 1.6, TZ + 1.2], cam2: [2.2, BK + 1.5, TZ + 0.9], look: [0, BK + 0.2, 0.6], fov: 46, shadow: 6, focus: [0, BK, 2] });
    sh(L(8), L(9), { cam: [0.4, BK + 1.4, TZ + 2.6], cam2: [0.5, BK + 1.45, TZ + 2.3], look: [0, BK + 0.3, 0], fov: 44, shadow: 6, focus: B });
    sh(L(9), L(10), { cam: [7.2, BK + 2.6, 6.8], cam2: [6.8, BK + 2.4, 6.2], look: [0, BK, 0], fov: 46, shadow: 8, focus: B });
    sh(L(10), L(11), { cam: [1.6, BK + 1.2, 2.4], cam2: [1.45, BK + 1.15, 2.1], look: [0.3, BK + 0.4, 0], fov: 42, shadow: 4, focus: [0.4, BK + 0.4, 0.4] });
    sh(L(11), L(12), { wx: 'rain', skyDim: 0.55, cam: [6.8, 3.2, 5.0], cam2: [6.2, 3.0, 4.4], look: [0, BK + 0.2, 0], fov: 46, shadow: 8, focus: B, robot: { at: [0, deckY(1.2) + 0.02, 1.2], ry: Math.PI, anim: 'Idle' } });
    sh(L(12), C.DUR + 1, { cam: [9.0, 4.6, 7.6], cam2: [12.0, 6.6, 10.6], look: [0, BK, -1], fov: 46, shadow: 12, focus: B, robot: { at: [0.9, gY(7.2), 7.2], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['river', 0, 'FAST RIVER', 'n'], ['school', 0, 'SCHOOL ACROSS', 'n'], ['rises', 1, 'WATER RISES', 'p'], ['deadly', 1, 'DEADLY CROSSING', 'p'], ['log', 2, 'ONE LONG LOG', 'n'], ['wide', 3, 'TOO WIDE', 'p'], ['cracks', 3, 'IT CRACKS', 'p'],
    ['cables', 4, 'STEEL CABLES', 'n'], ['force', 5, 'HUGE PULL', 'p'], ['leaning', 5, 'POSTS LEAN', 'p'], ['anchors', 6, 'CONCRETE ANCHORS', 'n'], ['deck', 7, 'WOODEN DECK', 'n'], ['hangers', 7, 'STEEL HANGERS', 'n'],
    ['swings', 8, 'SWINGS IN WIND', 'p'], ['side', 9, 'SIDE CABLES', 'ok'], ['mesh', 10, 'WIRE MESH', 'ok'], ['safely', 11, 'SAFE IN A FLOOD', 'ok'], ['footbridge', 12, 'SUSPENSION FOOTBRIDGE', 'ok']],
  pins: [['MAIN CABLES', [0, BK + 1.5, 0]], ['ANCHOR', [0, BK + 0.9, AZ]], ['TOWER', [0, BK + TH + 0.4, -TZ]]],
}, AS);
