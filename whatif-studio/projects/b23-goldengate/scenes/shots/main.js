// Golden Gate Bridge — photoreal Three.js build reel. Strait runs along x; the bridge spans z (city on -z, headlands on +z).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01'], tex: ['leafy_grass', 'dirty_concrete', 'coast_sand_01', 'clay_plaster', 'rocky_terrain_02', 'metal_plate', 'red_brick_03'],
  mod: ['rock_07', 'rock_09', 'shrub_03', 'shrub_04'] });
const TZ = 8, AZ = 14.5, TH = 7.2, DY = 2.6, HX = 0.62, NS = 41, NB = 15;          // tower z, anchor z, tower height, deck height, cable half-spacing, points per span
const ss = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
const hY = (x, z) => z < 0 ? lerp(-2.2, 1.3, ss(cl((-z - 10) / 2.2))) + 0.6 * ss(cl((-z - 16) / 10)) + 0.15 * Math.sin(x * 0.4)
  : lerp(-2.2, 1.1, ss(cl((z - 9.6) / 1.4))) + 3.4 * ss(cl((z - 12.5) / 9)) * (0.8 + 0.2 * Math.sin(x * 0.25 + 1)) ;
const ORANGE = new THREE.Color(0xb8452a), GREY = new THREE.Color(0x7b8086);

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.8 }, ground: { tex: 'leafy_grass', radius: 1, center: [0, -30, 0] },
  build(W) {
    const r = rngf(23);
    const tg = new THREE.PlaneGeometry(160, 120, 240, 240); tg.rotateX(-Math.PI / 2);
    { const p = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hY(x, z) + Math.sin(x * 0.8 + z * 0.6) * 0.06); uv.setXY(i, x / 5, z / 5); } tg.computeVertexNormals(); }
    W.terr = new THREE.Mesh(tg, W.pbr('leafy_grass', { rep: 1, tint: '#a8b48c' })); W.terr.receiveShadow = true; W.add(W.terr);
    for (const s of [-1, 1]) { const b = W.box(160, 0.02, 2.2, W.pbr('coast_sand_01', { rep: 1 }), 0, 0.05, s * 10.4, 0.005); b.rotation.x = s * 0.5; W.add(b); }
    W.sea = W.pool(160, 120, '#2a4a58', 0.95, 10); W.sea.position.y = 0; W.sea.material.normalScale.set(0.3, 0.3); W.sea.userData.flowDir = [0.12, 0.03]; W.add(W.sea);
    // city on the peninsula
    const cityM = [W.pbr('clay_plaster', { rep: 1.4, tint: '#ece6dc' }), W.pbr('dirty_concrete', { rep: 1, tint: '#d8d4cc' }), W.pbr('red_brick_03', { rep: 1.2 })];
    for (let i = 0; i < 70; i++) { const x = -22 + r() * 44, z = -15.5 - r() * 16, h = 0.6 + r() * r() * 4.5, w = 0.8 + r() * 1.2; const b = W.box(w, h, w * (0.8 + r() * 0.5), cityM[i % 3], x, hY(x, z) + h / 2 - 0.05, z, 0.02); b.castShadow = b.receiveShadow = true; W.add(b); }
    for (let i = 0; i < 26; i++) { const x = -30 + r() * 60, z = 12 + r() * 14; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 1.4 + r(), r() * 6, hY(x, z) - 0.05); }
    for (let i = 0; i < 18; i++) { const x = -20 + r() * 40, s = r() < 0.5 ? -1 : 1, z = s * (10.1 + r() * 0.6); W.place(i % 2 ? 'rock_07' : 'rock_09', x, z, 0.6 + r() * 0.6, r() * 6, -0.1); }
    // towers: two legs with portal struts, on piers
    const steelM = new THREE.MeshPhysicalMaterial({ color: GREY.clone(), roughness: 0.5, metalness: 0.35, roughnessMap: W.rough }); W.steelM = steelM;
    const conc = W.pbr('dirty_concrete', { rep: 0.6 });
    W.tow = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, 0, s * TZ); W.add(g);
      g.add(W.box(2.4, 1.0, 1.4, conc, 0, 0.0, 0, 0.03));
      const legs = new THREE.Group(); g.add(legs); g.userData.legs = legs;
      for (const x of [-HX, HX]) { legs.add(W.box(0.36, TH - 0.5, 0.5, steelM, x, 0.5 + (TH - 0.5) / 2, 0, 0.02)); for (let k = 0; k < 4; k++) legs.add(W.box(0.4, 0.06, 0.54, steelM, x, 1.6 + k * 1.55, 0, 0.005)); }
      for (const y of [DY - 0.25, 4.3, 5.7, TH - 0.15]) legs.add(W.box(2 * HX, y > TH - 0.5 ? 0.4 : 0.28, 0.36, steelM, 0, y, 0, 0.02));
      for (const x of [-HX, HX]) legs.add(W.box(0.5, 0.18, 0.62, W.mat.dark, x, TH + 0.06, 0, 0.01));
      return g; });
    W.fender = W.group(W.cyl(2.2, 2.3, 1.6, conc, 0, 0.1, -TZ, 48, true)); W.fender.children[0].material = conc; W.fender.children[0].material.side = THREE.DoubleSide;
    W.fenderTop = W.cyl(2.25, 2.25, 0.12, conc, 0, 0.9, -TZ, 48, true); W.fender.add(W.fenderTop);
    W.waves = [...Array(6)].map((_, i) => W.add(W.flow([[-4 - i * 0.3, 0.12, -TZ - 1.6 + i * 0.6], [-1.4, 0.35 + (i % 2) * 0.2, -TZ - 0.8 + i * 0.3], [-0.8, 0.9, -TZ - 0.5 + i * 0.2]], '#eaf6fa', 0.05, 2)));
    // anchors
    W.anch = [-1, 1].map(s => { const y = hY(0, s * AZ); return W.group(W.box(3.2, 1.8, 2.4, conc, 0, y + 0.5, s * AZ, 0.04)); });
    // cables, hangers, deck (dynamic instanced segments)
    const cabM = new THREE.MeshPhysicalMaterial({ color: GREY.clone(), roughness: 0.42, metalness: 0.6, roughnessMap: W.rough }); W.cabM = cabM;
    const segs = (n, rad, m = cabM) => { const ms = new THREE.InstancedMesh(new THREE.CylinderGeometry(rad, rad, 1, 8), m, n); ms.castShadow = true; ms.frustumCulled = false; W.add(ms); return ms; };
    W.mainC = segs(2 * (NS - 1) + 4 * (NB - 1), 0.07); W.hang = segs(2 * NS + 4 * NB, 0.012);
    W.deck = new THREE.InstancedMesh(new THREE.BoxGeometry(2 * HX + 0.3, 0.1, 0.52), W.pbr('dirty_concrete', { rep: 0.3, tint: '#6a6a68' }), 60); W.deck.castShadow = W.deck.receiveShadow = true; W.deck.frustumCulled = false; W.add(W.deck);
    W.lane = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.005, 0.24), new THREE.MeshBasicMaterial({ color: 0xe8e2c8 }), 60); W.lane.frustumCulled = false; W.add(W.lane);
    W.truss = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.62, 0.05), steelM, 240); W.truss.castShadow = true; W.truss.frustumCulled = false; W.add(W.truss);
    W.chord = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.54), steelM, 120); W.chord.castShadow = true; W.chord.frustumCulled = false; W.add(W.chord);
    W.piers = [-1, 1].map(s => W.group(...[10.8, 12.6].map(z => W.box(0.5, DY + 1.5, 0.5, conc, 0, DY - 1.3 - 0.1, s * z, 0.02))));
    // wire bundle (cross-section prop at the north anchor)
    W.wires = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 1.6, 6), new THREE.MeshPhysicalMaterial({ color: 0xc4c8cc, metalness: 1, roughness: 0.3 }), 61); { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)); let n = 0; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { if (n >= 61) break; const x = a * 0.04 + (b % 2) * 0.02, y = b * 0.035; if (Math.hypot(x, y) > 0.17) continue; m4.compose(new THREE.Vector3(x, y, 0), q, new THREE.Vector3(1, 1, 1)); W.wires.setMatrixAt(n++, m4); } W.wires.count = n; }
    W.wireG = new THREE.Group(); W.wireG.add(W.wires); W.wireG.position.set(HX, DY + 2.6, 11.2); W.wireG.rotation.x = -0.45; W.add(W.wireG);
    // boats
    const mkShip = (len, white) => { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-len / 2, -0.3); sh.lineTo(len * 0.35, -0.3); sh.quadraticCurveTo(len / 2, -0.2, len / 2 + 0.1, 0); sh.quadraticCurveTo(len / 2, 0.2, len * 0.35, 0.3); sh.lineTo(-len / 2, 0.3); sh.lineTo(-len / 2, -0.3);
      const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); hg.translate(0, -0.25, 0); const hull = new THREE.Mesh(hg, white ? W.mat.white : new THREE.MeshPhysicalMaterial({ color: 0x24282e, roughness: 0.5, roughnessMap: W.rough })); hull.castShadow = true; g.add(hull);
      if (white) g.add(W.box(len * 0.55, 0.3, 0.5, W.mat.white, -0.1, 0.35, 0, 0.03), W.box(0.12, 0.3, 0.12, W.mat.red, -0.2, 0.62, 0, 0.01));
      else { g.add(W.box(0.5, 0.6, 0.56, W.mat.white, -len / 2 + 0.4, 0.5, 0, 0.02)); const cols = [0xa8281e, 0x2a6fb5, 0xd8a21a, 0x2d4630, 0xb9bdc0]; for (let a = 0; a < 7; a++) for (let b = 0; b < 2; b++) g.add(W.box(0.44, 0.22, 0.5, new THREE.MeshPhysicalMaterial({ color: cols[(a + b * 2) % 5], roughness: 0.5 }), -len / 2 + 1.0 + a * 0.46, 0.3 + b * 0.23, 0, 0.008)); }
      W.add(g); return g; };
    W.ferry = mkShip(1.6, true); W.ship = mkShip(4.4, false);
    W.windF = [...Array(6)].map((_, i) => W.add(W.flow([[-9, DY + 0.2 + (i % 3) * 0.5, -5 + i * 2], [0, DY + 0.4 + (i % 3) * 0.5, -5.2 + i * 2], [9, DY + 0.2 + (i % 3) * 0.5, -5 + i * 2]], '#e8f4ff', 0.03, 5)));
    W.pullF = [-1, 1].map(s => W.add(W.flow([[HX, TH, s * TZ], [HX, (TH + 2) / 2, s * (TZ + AZ) / 2], [HX, hY(0, s * AZ) + 1.2, s * (AZ - 1.2)]], '#ff8a3a', 0.07, 4)));
    W.gapF = W.add(W.flow([[3, 0.6, -10], [3, 0.6, 0], [3, 0.6, 10]], '#ffd24a', 0.06, 3));
  },
  update(W, C, t) {
    const { Wt, LS } = C, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    // towers rise (line 3); fender wall (line 4)
    const tk = eo(pr(t, Wt('towers', 3) - 0.6, Wt('shore', 3) + 0.3)); W.tow.forEach((g, i) => { g.visible = t > LS[3] - 0.3; g.userData.legs.scale.y = Math.max(0.01, tk); });
    const fk = eo(pr(t, Wt('wall', 4) - 0.4, Wt('waves', 4) + 0.2)); W.fender.visible = t > Wt('wall', 4) - 0.4; W.fender.position.y = (1 - fk) * -1.6;
    W.waves.forEach((f, i) => { f.visible = t > LS[4] - 0.2 && t < LS[5]; f.userData.speed = 1.4; f.position.x = fk * 1.2 - 0; f.scale.setScalar(1); });
    // paint (line 10)
    const pk = sm(pr(t, Wt('paints', 10) - 0.2, Wt('orange', 10) + 0.5)); W.steelM.color.copy(GREY).lerp(ORANGE, pk); W.cabM.color.copy(GREY).lerp(ORANGE, pk);
    // anchors (line 6)
    const ak = eo(pr(t, Wt('anchors', 6) - 0.8, Wt('land', 6) + 0.3)); W.anch.forEach(g => { g.visible = t > Wt('anchors', 6) - 0.8 || t > LS[11]; g.position.y = -(1 - ak) * 2.2; });
    W.pullF.forEach(f => { f.visible = t > Wt('pull', 6) - 0.3 && t < Wt('anchors', 6) + 0.6; f.userData.speed = 1.6; });
    // deck roll (wind, line 8) until the truss (line 9)
    const wind = t > Wt('winds', 8) - 0.4 && t < LS[10] ? sm(pr(t, Wt('winds', 8) - 0.4, Wt('twist', 8) + 0.4)) * (1 - sm(pr(t, Wt('truss', 9), Wt('stiff', 9) + 0.4))) : 0;
    const roll = z => wind * 0.22 * Math.sin(t * 3.2 + z * 0.3) * Math.cos(z / TZ * Math.PI / 2), dyf = z => DY + 0.12 - 0.25 * (1 - (z / AZ) ** 2);
    // cable geometry: main span + side spans
    const ck = eo(pr(t, Wt('spins', 5) - 0.3, Wt('wires', 5) + 0.4)), cabOn = t > Wt('spins', 5) - 0.3;
    const topY = TH * tk + 0.15, aY = hY(0, AZ) + 1.25;
    const cab = (sx) => { const P = []; for (let i = 0; i < NS; i++) { const u = i / (NS - 1), z = lerp(-TZ, TZ, u); P.push([sx * HX, topY - (topY - DY - 0.45) * (1 - (2 * u - 1) ** 2), z]); } return P; };
    const side = (sx, s) => { const P = []; for (let i = 0; i < NB; i++) { const u = i / (NB - 1), z = s * lerp(TZ, AZ - 1.2, u); P.push([sx * HX, lerp(topY, aY, u) - 0.5 * Math.sin(u * Math.PI), z]); } return P; };
    const setI = (mesh, j, a, b) => { const A = v.set(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); const mid = A.clone().add(B).multiplyScalar(0.5); q.setFromUnitVectors(up, d.normalize()); m4.compose(mid, q, new THREE.Vector3(1, Math.max(0.001, l), 1)); mesh.setMatrixAt(j, m4); };
    const rollPt = (p) => { const a = roll(p[2]), y0 = dyf(p[2]); return [p[0] * Math.cos(a) - (p[1] - y0) * Math.sin(a), y0 + p[0] * Math.sin(a) + (p[1] - y0) * Math.cos(a), p[2]]; };
    W.mainC.visible = cabOn; let j = 0;
    if (cabOn) { for (const sx of [-1, 1]) { const P = cab(sx).map(rollPt), n = Math.floor(ck * (NS - 1)); for (let i = 0; i < NS - 1; i++) { if (Math.min(i, NS - 2 - i) > n / 2 && ck < 1) continue; setI(W.mainC, j++, P[i], P[i + 1]); }
      for (const s of [-1, 1]) { const S = side(sx, s); for (let i = 0; i < NB - 1; i++) { if (i / (NB - 1) > ck) continue; setI(W.mainC, j++, S[i], S[i + 1]); } } } }
    W.mainC.count = j; W.mainC.instanceMatrix.needsUpdate = true;
    // deck + hangers (line 7)
    const dk = pr(t, Wt('hundreds', 7) - 0.3, Wt('road', 7) + 0.5), deckOn = t > Wt('hundreds', 7) - 0.3; const nD = Math.floor(dk * 30);
    W.deck.visible = W.lane.visible = W.hang.visible = deckOn; let dI = 0, h = 0;
    if (deckOn) { for (let k = 0; k < 60; k++) { const z = lerp(-AZ + 0.5, AZ - 0.5, k / 59), fromMid = Math.abs(k - 29.5); if (fromMid > nD + 0.5) continue; q.setFromEuler(new THREE.Euler(0, 0, roll(z))); m4.compose(v.set(0, dyf(z), z), q, one); W.deck.setMatrixAt(dI, m4); m4.compose(v.set(0, dyf(z) + 0.055, z), q, one); W.lane.setMatrixAt(dI, m4); dI++; }
      for (const sx of [-1, 1]) { const P = cab(sx); for (let i = 1; i < NS - 1; i++) { const z = P[i][2]; if (Math.abs(z) / TZ * 30 > nD) continue; const top = rollPt(P[i]), bot = rollPt([sx * HX, dyf(z) + 0.05, z]); setI(W.hang, h++, top, bot); }
        for (const s of [-1, 1]) { const S = side(sx, s); for (let i = 1; i < NB - 1; i++) { const z = S[i][2]; if (Math.abs(z) / AZ * 30 > nD) continue; setI(W.hang, h++, S[i], [sx * HX, dyf(z) + 0.05, z]); } } } }
    W.deck.count = W.lane.count = dI; W.hang.count = h; W.deck.instanceMatrix.needsUpdate = W.lane.instanceMatrix.needsUpdate = W.hang.instanceMatrix.needsUpdate = true;
    // truss (line 9): X-braced side panels + chords under the deck
    const trK = pr(t, Wt('truss', 9) - 0.3, Wt('stiff', 9) + 0.3), trOn = t > Wt('truss', 9) - 0.3; W.truss.visible = W.chord.visible = trOn; let a = 0, c = 0;
    if (trOn) { const nT = Math.floor(trK * 60); for (let k = 0; k < 60; k++) { if (Math.abs(k - 29.5) > nT / 2 + 0.5) continue; const z = lerp(-AZ + 0.5, AZ - 0.5, k / 59), y = dyf(z) - 0.38; for (const sx of [-1, 1]) { for (const d of [-1, 1]) { q.setFromEuler(new THREE.Euler(d * 0.7, 0, 0)); m4.compose(v.set(sx * (HX + 0.1), y, z), q, one); W.truss.setMatrixAt(a++, m4); }
        q.identity(); m4.compose(v.set(sx * (HX + 0.1), y - 0.3, z), q, one); W.chord.setMatrixAt(c++, m4); } } }
    W.truss.count = a; W.chord.count = c; W.truss.instanceMatrix.needsUpdate = W.chord.instanceMatrix.needsUpdate = true;
    W.windF.forEach(f => { f.visible = wind > 0.05; f.userData.speed = 2.0; });
    W.piers.forEach(g => { g.visible = deckOn; });
    W.wireG.visible = !!(W.shot && W.shot.wires);
    // boats
    W.ferry.visible = t > LS[1] - 0.3 && t < LS[2]; W.ferry.position.set(-2, 0.05 + Math.sin(t * 2) * 0.02, lerp(-9, -2, pr(t, LS[1], LS[2]))); W.ferry.rotation.y = -Math.PI / 2;
    W.ship.visible = t > LS[2] - 0.3 && t < LS[3] || t > LS[11]; W.ship.position.set(t > LS[11] ? lerp(-20, -6, pr(t, LS[11], C.DUR)) : lerp(-9, 4, pr(t, LS[2], LS[3])), 0.05, 1.2);
    W.gapF.visible = t > Wt('gap', 2) - 0.3 && t < Wt('ships', 2); W.gapF.userData.speed = 1;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { wx: 'cloud', cam: [-16, 3.4, -6], cam2: [-14, 3.2, -5], look: [0, 0.6, -14], fov: 46, shadow: 20, focus: [0, 1, -16] });
    sh(L(1), L(2), { cam: [4.5, 2.2, -2.5], cam2: [4.2, 2.0, -2.2], look: [-2, 0.2, -5.5], fov: 44, shadow: 8, focus: [-2, 0, -5] });
    sh(L(2), L(3), { cam: [14, 4.2, 3], cam2: [13, 4.0, 2.4], look: [-1, 0.4, 0], fov: 48, shadow: 20, focus: [0, 0, 0] });
    sh(L(3), L(4), { cam: [44, 6, 1], cam2: [41, 6.4, 0.8], look: [0, 3.0, 0], fov: 50, shadow: 20, focus: [0, 3, 0] });
    sh(L(4), L(5), { cam: [-5.2, 2.2, -12.6], cam2: [-4.6, 2.4, -12.0], look: [0, 1.0, -TZ], fov: 46, shadow: 8, focus: [0, 0.6, -TZ] });
    sh(L(5), Wt('thousands', 5) - 0.2, { cam: [8, 4.4, 15], cam2: [7, 4.8, 13.6], look: [0, 4.4, 0], fov: 48, shadow: 22, focus: [0, 3, 0] });
    sh(Wt('thousands', 5) - 0.2, L(6), { wires: true, cam: [HX + 0.9, DY + 2.7, 10.6], cam2: [HX + 0.75, DY + 2.68, 10.75], look: [HX, DY + 2.6, 11.2], fov: 40, shadow: 3, focus: [HX, DY + 2.6, 11.2] });
    sh(L(6), L(7), { cam: [6.4, 7.4, AZ + 4.6], cam2: [5.8, 7.0, AZ + 4.0], look: [0, 2.4, AZ - 2.5], fov: 48, shadow: 10, focus: [0, 2, AZ] });
    sh(L(7), L(8), { cam: [4.4, DY + 1.0, -2.6], cam2: [4.0, DY + 1.2, -1.6], look: [0, DY + 0.3, 3], fov: 48, shadow: 10, focus: [0, DY, 0] });
    sh(L(8), L(9), { cam: [8.5, DY + 2.2, 4.6], cam2: [8.0, DY + 2.0, 4.2], look: [0, DY, -1], fov: 48, shadow: 14, focus: [0, DY, 0] });
    sh(L(9), L(10), { cam: [3.0, DY - 0.9, -3.4], cam2: [2.7, DY - 0.8, -2.8], look: [0, DY - 0.4, 2], fov: 48, shadow: 8, focus: [0, DY, 0] });
    sh(L(10), L(11), { wx: 'cloud', cam: [5.6, TH - 0.6, -TZ - 3.2], cam2: [5.0, TH - 0.2, -TZ - 2.6], look: [0, TH - 1.8, -TZ], fov: 46, shadow: 10, focus: [0, TH - 2, -TZ], robot: { at: [0.5, DY + 0.17, -TZ + 1.4], ry: -2.6, anim: 'Idle', seq: [[1.0, 'ThumbsUp']] } });
    sh(L(11), C.DUR + 1, { cam: [16, 5.0, 11], cam2: [20, 7.0, 14], look: [0, 3, 0], fov: 46, shadow: 30, focus: [0, 3, 0] });
    return sh.list;
  },
  labels: [['foggy', 0, 'FAST, DEEP, FOGGY', 'n'], ['slow', 1, 'SLOW FERRIES', 'p'], ['kilometre', 2, '1+ KM GAP', 'p'], ['ships', 2, 'SHIPS BELOW', 'n'], ['towers', 3, 'TWO STEEL TOWERS', 'n'],
    ['sea', 4, 'TOWER IN THE SEA', 'p'], ['wall', 4, 'CONCRETE WALL', 'ok'], ['cables', 5, 'TWO GIANT CABLES', 'n'], ['thousands', 5, 'THOUSANDS OF WIRES', 'n'], ['pull', 6, 'ENORMOUS PULL', 'p'], ['anchors', 6, 'CONCRETE ANCHORS', 'ok'],
    ['vertical', 7, 'VERTICAL CABLES', 'n'], ['road', 7, 'ROAD DECK', 'n'], ['twist', 8, 'WIND TWISTS IT', 'p'], ['truss', 9, 'STEEL TRUSS', 'ok'], ['orange', 10, 'BRIGHT ORANGE', 'ok'], ['golden', 11, 'GOLDEN GATE BRIDGE', 'ok']],
  pins: [['TOWER', [0, TH + 0.6, -TZ]], ['MAIN CABLE', [HX, DY + 1.6, -3]], ['ANCHOR', [0, 3.2, AZ]]],
}, AS);
