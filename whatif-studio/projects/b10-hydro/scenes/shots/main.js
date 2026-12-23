// Micro hydro power station — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01'], tex: ['leafy_grass', 'clay_plaster', 'corrugated_iron_02', 'dirty_concrete'],
  mod: ['rock_07', 'rock_09', 'boulder_01', 'shrub_03', 'shrub_04', 'grass_medium_01'] });
const hY = z => z >= -1 ? 0 : 6.5 * (x => x * x * (3 - 2 * x))(Math.min(1, (-1 - z) / 14));
const sX = z => -3 + 0.4 * Math.sin(z * 0.4);
const IZ = -14, IX = -1.6, IY = hY(IZ), PH = [-0.6, 0, 0.9], COT = [6.0, -0.4], WH = [2.6, 0, 2.8];

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.6 }, ground: { tex: 'leafy_grass', tint: '#d0d6b8', rep: 2.4, radius: 26 },
  build(W) {
    // hillside mesh rising behind the powerhouse
    const hg = new THREE.PlaneGeometry(48, 30, 96, 90); hg.rotateX(-Math.PI / 2); hg.translate(0, 0, -16);
    { const p = hg.attributes.position, uv = hg.attributes.uv, r = rngf(9); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const dx = Math.abs(x - sX(z)), ch = Math.max(0, 1 - dx / 1.4); p.setY(i, hY(z) + (z < -2 ? (Math.sin(x * 0.7) * Math.cos(z * 0.5)) * 0.12 * Math.min(1, (-1 - z) / 3) * Math.min(1, dx / 2) : 0) - (z > -1.2 ? 0.02 : 0) - ch * ch * 0.12); uv.setXY(i, x / 2.6, z / 2.6); } hg.computeVertexNormals(); }
    W.hill = new THREE.Mesh(hg, W.pbr('leafy_grass', { rep: 1, tint: '#d0d6b8' })); W.hill.receiveShadow = true; W.add(W.hill);
    // stream: water ribbon down the hill, then along the valley floor
    const sp = []; for (let z = -29; z <= 0.5; z += 0.75) sp.push([sX(z), hY(z) + (z < -1 ? 0.0 : 0.05), z]); sp.push([-2.2, 0.05, 2.0], [0, 0.05, 2.65], [WH[0], 0.05, WH[2]], [7, 0.05, 3.1], [14, 0.05, 3.4], [24, 0.05, 3.2]);
    W.sCurve = new THREE.CatmullRomCurve3(sp.map(p => new THREE.Vector3(...p)));
    const ribbon = (curve, n, wid, col, op) => { const P = curve.getSpacedPoints(n), pos = [], uvs = [], idx = []; let len = 0;
      for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], d = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize(), nx = -d.z, nz = d.x, w = wid(i / n) / 2; if (i) len += P[i].distanceTo(P[i - 1]);
        pos.push(P[i].x + nx * w, P[i].y, P[i].z + nz * w, P[i].x - nx * w, P[i].y, P[i].z - nz * w); uvs.push(0, len / 3, 1, len / 3); if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, W.waterM(col, op, 1)); m.renderOrder = 4; m.receiveShadow = true; m.userData.flowDir = [0, -0.9]; return m; };
    W.water = ribbon(W.sCurve, 420, u => lerp(0.8, 1.5, u), '#3e5650', 0.9); W.add(W.water);
    W.foam = [-0.18, 0.2].map((o, k) => { const pts = W.sCurve.getSpacedPoints(160).map(p => [p.x + o * (k ? 1 : -1) * 0.5, p.y + 0.02, p.z + o]); const f = W.add(W.flow(pts, '#ffffff', 0.012, 90)); f.material.opacity = 0.07; f.userData.speed = 2.2; return f; });
    // banks: rocks, shrubs, grass tufts
    const r = rngf(21); for (let i = 0; i < 26; i++) { const z = -26 + i * 1.05 + r() * 0.4, side = i % 2 ? 1 : -1, x = sX(z) + side * (0.75 + r() * 0.5); W.place(i % 3 ? 'rock_09' : 'rock_07', x, z, 0.35 + r() * 0.35, r() * 6, hY(z) - 0.05); }
    for (let i = 0; i < 10; i++) { const z = -24 + i * 2.3, x = sX(z) + (i % 2 ? 2.4 : -2.6) + r(); W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 0.9 + r() * 0.5, r() * 6, hY(z) - 0.05); }
    for (let i = 0; i < 18; i++) W.place('grass_medium_01', (r() - 0.5) * 14, 1 + r() * 8, 1.2, r() * 6);
    W.place('boulder_01', -5.5, -3.5, 1.1, 0.4, hY(-3.5) - 0.1); W.place('boulder_01', 1.4, -8.5, 0.9, 1.2, hY(-8.5) - 0.1);
    // cottage + window glow
    W.cot = W.hut(COT[0], COT[1], 5, 3.8, -0.15, { tint: '#ebe0cc' }); W.glow = W.cot.userData.glow;
    W.lamp = new THREE.PointLight(0xffb060, 0, 7, 2); W.lamp.position.set(1.1, 1.5, 2.6); W.cot.add(W.lamp);
    // little water wheel that barely turns
    W.wheel = new THREE.Group(); W.wheel.position.set(WH[0], 0.32, WH[2]); W.add(W.wheel);
    W.wheel.add(W.cyl(0.04, 0.04, 0.5, W.mat.steel, 0, 0, 0, 12)); W.wheel.children[0].rotation.x = Math.PI / 2;
    for (let k = 0; k < 8; k++) { const pdl = W.box(0.04, 0.26, 0.34, W.mat.wood, 0, 0, 0, 0.005); const a = k * Math.PI / 4; pdl.position.set(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0); pdl.rotation.z = a; W.wheel.add(pdl); }
    W.wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.015, 8, 40), W.mat.wood)); W.wheelStand = W.group(W.box(0.05, 0.4, 0.05, W.mat.wood, WH[0], 0.2, WH[2] - 0.3, 0.005), W.box(0.05, 0.4, 0.05, W.mat.wood, WH[0], 0.2, WH[2] + 0.3, 0.005));
    // intake: small weir across the stream + concrete intake box + screen
    const conc = W.pbr('dirty_concrete', { rep: 0.6 });
    W.intake = W.group(W.box(1.5, 0.34, 0.28, conc, sX(IZ), IY + 0.1, IZ, 0.02), W.box(0.9, 0.6, 0.9, conc, IX, IY + 0.22, IZ - 0.1, 0.02), W.box(0.7, 0.02, 0.7, W.waterM('#3e5650', 0.9, 1), IX, IY + 0.47, IZ - 0.1, 0.002));
    W.pond = W.pool(1.6, 1.3, '#3e5650', 0.9, 1); W.pond.position.set(sX(IZ - 0.7), hY(IZ - 0.7) + 0.13, IZ - 0.75); W.pond.rotation.z = 0; W.intake.add(W.pond);
    W.screen = W.group(); for (let k = 0; k < 9; k++) W.screen.add(W.cyl(0.006, 0.006, 0.5, W.mat.galv, IX - 0.46, IY + 0.3, IZ - 0.42 + k * 0.08, 6)); for (let k = 0; k < 4; k++) { const h = W.cyl(0.006, 0.006, 0.7, W.mat.galv, IX - 0.46, IY + 0.1 + k * 0.13, IZ - 0.1, 6); h.rotation.x = Math.PI / 2; W.screen.add(h); }
    // penstock pipe from intake down the slope to the turbine nozzle
    const pp = [[IX + 0.3, IY + 0.3, IZ + 0.2], [IX + 0.35, hY(IZ + 1) + 0.22, IZ + 1]]; for (let z = IZ + 2; z <= -2; z += 1) pp.push([-1.3 + 0.08 * Math.sin(z), hY(z) + 0.2, z]); pp.push([-1.0, 0.32, -0.6], [PH[0], 0.33, 0.2], [PH[0], 0.32, 0.45]);
    W.pen = W.tube(pp, 0.1, new THREE.MeshPhysicalMaterial({ color: 0x1b1d1f, roughness: 0.5, roughnessMap: W.rough, clearcoat: 0.25 }), 0.3, 400); W.add(W.pen); W.penN = W.pen.geometry.index.count;
    W.supports = pp.filter((_, i) => i > 1 && i < pp.length - 3 && i % 2 === 0).map(p => { const s = W.box(0.22, 0.24, 0.22, conc, p[0], p[1] - 0.14, p[2], 0.01); W.add(s); return s; });
    W.penF = W.add(W.flow(pp, '#9fd4ff', 0.06, 26)); W.penF.material.opacity = 0.45;
    // pressure gauge on the pipe near the bottom
    W.gauge = new THREE.Group(); W.gauge.position.set(-0.86, 0.62, -0.5); W.gauge.rotation.y = 2.1; W.add(W.gauge);
    W.gauge.add(W.cyl(0.012, 0.012, 0.22, W.mat.brass, 0, -0.12, 0, 8), (() => { const c = W.cyl(0.09, 0.09, 0.04, W.mat.steel, 0, 0, 0, 32); c.rotation.x = Math.PI / 2; return c; })());
    const fc = document.createElement('canvas'); fc.width = fc.height = 256; { const g = fc.getContext('2d'); g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 6; for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.75 + k * Math.PI * 1.5 / 10; g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } g.strokeStyle = '#c8352a'; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 100, Math.PI * 1.9, Math.PI * 2.25); g.stroke(); }
    const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.CircleGeometry(0.08, 40), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.4 })); face.position.z = 0.021; W.gauge.add(face);
    W.needle = W.box(0.006, 0.065, 0.004, W.mat.red, 0, 0, 0.026, 0.001); W.needle.geometry.translate(0, 0.03, 0); W.gauge.add(W.needle);
    // powerhouse: pad, posts, roof, Pelton wheel, nozzle jet, generator
    W.house = W.group(W.box(2.0, 0.14, 1.8, conc, PH[0] + 0.25, 0.07, PH[2], 0.02));
    for (const [dx, dz] of [[-0.7, -0.8], [1.2, -0.8], [-0.7, 0.8], [1.2, 0.8]]) W.house.add(W.box(0.08, 1.7, 0.08, W.mat.woodDark, PH[0] + dx, 0.85, PH[2] + dz, 0.01));
    const roof = W.box(2.4, 0.04, 2.1, W.pbr('corrugated_iron_02', { rep: 1, metal: 1, tint: '#bdb8b0' }), PH[0] + 0.25, 1.75, PH[2], 0.005); roof.rotation.x = 0.1; W.house.add(roof);
    W.pel = new THREE.Group(); W.pel.position.set(PH[0], 0.64, PH[2]); W.add(W.pel);
    { const d = W.cyl(0.24, 0.24, 0.04, W.mat.steel, 0, 0, 0, 40); d.rotation.z = Math.PI / 2; W.pel.add(d); const bg = new THREE.SphereGeometry(0.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, b = new THREE.Mesh(bg, W.mat.brass); b.position.set(0, Math.cos(a) * 0.29, Math.sin(a) * 0.29); b.rotation.x = a + Math.PI / 2; b.scale.set(1.2, 0.6, 1); b.castShadow = true; W.pel.add(b); } }
    W.shaft = W.cyl(0.03, 0.03, 0.75, W.mat.steel, PH[0] + 0.38, 0.64, PH[2], 12); W.shaft.rotation.z = Math.PI / 2; W.add(W.shaft);
    W.gen = W.group(W.cyl(0.17, 0.17, 0.42, W.mat.green, PH[0] + 0.82, 0.64, PH[2], 32), W.box(0.4, 0.4, 0.44, W.mat.dark, PH[0] + 0.82, 0.24, PH[2], 0.02)); W.gen.children[0].rotation.z = Math.PI / 2;
    W.pit = W.box(0.5, 0.3, 0.9, W.mat.concrete, PH[0], 0.15, PH[2] + 0.05, 0.01); W.add(W.pit);
    W.nozzle = W.cyl(0.035, 0.07, 0.16, W.mat.brass, PH[0], 0.33, 0.52, 16); W.nozzle.rotation.x = Math.PI / 2; W.add(W.nozzle);
    W.jet = W.streamAlong([[PH[0], 0.33, 0.6], [PH[0], 0.34, 0.8], [PH[0], 0.35, 0.95]], 0.03, 0xdff2ff, 0.45); W.add(W.jet);
    W.spray = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.6, 1.8), transparent: true, opacity: 0.6 }), 70); W.spray.frustumCulled = false; W.spray.userData.noAO = true; W.add(W.spray);
    // tailrace back to the stream
    const tc = new THREE.CatmullRomCurve3([[PH[0], 0.03, PH[2] + 0.5], [PH[0] - 0.6, 0.04, PH[2] + 1.0], [-1.9, 0.045, 2.2]].map(p => new THREE.Vector3(...p)));
    W.tail = ribbon(tc, 40, () => 0.32, '#3e5650', 0.9); W.add(W.tail); W.tailF = W.add(W.flow(tc.getSpacedPoints(30).map(p => [p.x, p.y + 0.02, p.z]), '#ffffff', 0.02, 8)); W.tailF.material.opacity = 0.3;
    // power cable on two poles to the cottage
    const cp = [[PH[0] + 0.82, 0.84, PH[2]], [0.8, 1.9, 1.35], [2.2, 2.45, 1.6], [2.9, 2.2, 1.0], [3.55, 2.0, 0.4]];
    W.poles = W.group(W.cyl(0.06, 0.07, 2.5, W.mat.woodDark, 2.2, 1.25, 1.6, 10));
    W.cable = W.tube(cp, 0.01, W.mat.black, 0.3, 120); W.add(W.cable); W.cableF = W.add(W.flow(cp, '#ffd84a', 0.022, 10));
    // debris: leaves + stones carried by the stream
    W.debris = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ roughness: 0.8 }), 30); W.debris.frustumCulled = false; W.add(W.debris);
    { const c = new THREE.Color(), r2 = rngf(33); for (let i = 0; i < 30; i++) W.debris.setColorAt(i, c.set(i % 3 ? (r2() > 0.5 ? 0x5a7a2a : 0x8a5a20) : 0x777068)); }
    W.jamL = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.06), new THREE.MeshStandardMaterial({ color: 0x5a6a24, side: THREE.DoubleSide, roughness: 0.8 }), 10); W.jamL.frustumCulled = false; W.add(W.jamL);
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), r3 = rngf(44); for (let i = 0; i < 10; i++) { const a = r3() * 6.28; q.setFromEuler(new THREE.Euler(r3() * 3, r3() * 3, 0)); m4.compose(new THREE.Vector3(PH[0] + (r3() - 0.5) * 0.06, 0.64 + Math.cos(a) * 0.3, PH[2] + Math.sin(a) * 0.3), q, new THREE.Vector3(1, 1, 1)); W.jamL.setMatrixAt(i, m4); } W.jamL.instanceMatrix.needsUpdate = true; }
    W.uI = (() => { let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { const p = W.sCurve.getPointAt(i / 400), d = Math.abs(p.z - IZ); if (d < bd) { bd = d; best = i / 400; } } return best; })();
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, night = !!s.night, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    W.foam.forEach(f => { f.visible = !night; });
    // little wheel (lines 3-4)
    const wOn = t > LS[3] - 0.3 && t < LS[5] + 0.5; W.wheel.visible = W.wheelStand.visible = wOn; W.wheel.rotation.z = -t * 0.35;
    // intake + screen
    W.intake.visible = t > Wt('intake', 5) - 0.6; W.intake.position.y = (1 - eo(pr(t, Wt('intake', 5) - 0.6, Wt('intake', 5) + 0.6))) * 1.5;
    W.screen.visible = t > Wt('screen', 11) - 0.4; W.screen.position.y = (1 - eo(pr(t, Wt('screen', 11) - 0.4, Wt('screen', 11) + 0.4))) * 0.8;
    // penstock grows down the hill
    const g = sm(pr(t, Wt('pipe', 6) - 0.3, LS[7] - 0.3)); W.pen.visible = g > 0; W.pen.geometry.setDrawRange(0, Math.floor(W.penN * g / 6) * 6); W.supports.forEach((o, i) => { o.visible = g > (i + 1) / (W.supports.length + 1); });
    const filled = t > LS[7] - 0.2; W.penF.visible = filled && W.pen.visible; W.penF.userData.speed = lerp(0.8, 3, sm(pr(t, LS[7], LS[8])));
    W.gauge.visible = t > LS[7] - 0.4; W.needle.rotation.z = Math.PI * 0.75 - sm(pr(t, Wt('further', 7), LS[8] - 0.3)) * Math.PI * 1.3 + Math.sin(t * 7) * 0.02;
    // powerhouse + turbine
    const hOn = t > LS[8] - 0.6; [W.house, W.pel, W.shaft, W.pit, W.nozzle].forEach(o => { o.visible = hOn; }); W.gen.visible = W.shaft.visible = t > LS[9] - 0.5;
    const jam = t > Wt('jam', 10) && t < Wt('screen', 11) + 1.2; W.jamL.visible = jam;
    const spd = x => { if (x < Wt('blasts', 8)) return 0; let k = sm(pr(x, Wt('blasts', 8), Wt('blasts', 8) + 1.2)) * 9; if (x > Wt('jam', 10)) k = lerp(9, 0.4, sm(pr(x, Wt('jam', 10), Wt('jam', 10) + 0.8))); if (x > Wt('screen', 11) + 1.2) k = lerp(0.4, 9, sm(pr(x, Wt('screen', 11) + 1.2, Wt('screen', 11) + 2.4))); return k; };
    let ang = 0; for (let x = LS[8]; x < t; x += 1 / 24) ang += spd(x) / 24; W.pel.rotation.x = -ang; const sp = spd(t);
    const jetOn = t > Wt('blasts', 8) - 0.2 && filled; W.jet.visible = jetOn; W.tail.visible = W.tailF.visible = jetOn; W.tailF.userData.speed = 1.2;
    W.spray.visible = jetOn && (s.near || false); if (W.spray.visible) { const r = rngf(7); for (let i = 0; i < 70; i++) { const f = (t * (1.5 + r()) + r()) % 1, a = r() * 6.28; m4.compose(v.set(PH[0] + (r() - 0.5) * 0.25, 0.35 + f * 0.3 * Math.abs(Math.sin(a)), PH[2] + 0.05 + Math.cos(a) * f * 0.35), q, one); W.spray.setMatrixAt(i, m4); } W.spray.instanceMatrix.needsUpdate = true; }
    // power to the cottage
    W.poles.visible = W.cable.visible = t > LS[9] - 0.3; const pow = t > Wt('lights', 9) - 0.2 && sp > 3; W.cableF.visible = pow; W.cableF.userData.speed = 1.5;
    W.glow.visible = pow; W.lamp.intensity = pow && night ? 5 : 0;
    // debris drifting down the stream; enters the intake until the screen is fitted
    const dOn = t > LS[10] - 0.2 && t < LS[12]; W.debris.visible = dOn;
    if (dOn) { const r = rngf(17), scr = t > Wt('screen', 11); for (let i = 0; i < 30; i++) { const ph = r(), sp2 = 0.035 + r() * 0.02; let u = (W.uI - 0.12) + ((t * sp2 + ph) % 1) * (scr ? 0.3 : 0.12); const p = W.sCurve.getPointAt(Math.min(0.999, u)); const into = !scr && u > W.uI - 0.01; const off = (r() - 0.5) * 0.6; m4.compose(v.set(p.x + off + (into ? 0.8 : 0), p.y + 0.03, p.z + (r() - 0.5) * 0.3), q.setFromEuler(new THREE.Euler(t * 2 + i, i, 0)), one.setScalar(into ? 0.001 : (i % 3 ? 1 : 0.8))); W.debris.setMatrixAt(i, m4); one.setScalar(1); } W.debris.instanceMatrix.needsUpdate = true; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), I = [IX - 0.5, IY + 0.3, IZ - 0.1], R = (x, z) => [x, hY(z), z];
    sh(0, L(1), { cam: [10, 2.6, 13], cam2: [8.6, 2.2, 11.4], look: [0.6, 1.6, -1], fov: 46, shadow: 12, focus: [2, 1, 2], robot: { at: [1.2, 0, 4.4], ry: -0.6, anim: 'Idle' } });
    sh(L(1), L(2), { night: true, cam: [8.8, 1.6, 7.4], cam2: [8.4, 1.5, 6.6], look: [COT[0], 1.3, COT[1]], fov: 42, shadow: 7, focus: [COT[0], 1, COT[1]], robot: { at: [4.2, 0, 3.4], ry: 2.6, anim: 'Idle', seq: [[1.8, 'No']] } });
    sh(L(2), L(3), { cam: [-1.0, 1.0, 1.4], cam2: [-1.4, 1.6, -0.6], look: [-3.0, 3.6, -10], fov: 44, shadow: 8, focus: [-3, 3, -8] });
    sh(L(3), L(5), { cam: [4.3, 0.95, 5.3], cam2: [4.0, 0.8, 4.7], look: [WH[0], 0.3, WH[2]], fov: 40, shadow: 3, focus: WH, robot: { at: [1.5, 0, 3.7], ry: 2.2, anim: 'Idle', seq: [[3.0, 'No']] } });
    sh(L(5), L(6), { cam: [1.6, IY + 2.3, IZ + 4.6], cam2: [1.2, IY + 2.0, IZ + 4.0], look: I, fov: 42, shadow: 5, focus: I, robot: { at: R(-0.4, IZ + 1.4), ry: -2.4, anim: 'Idle', seq: [[1.6, 'Yes']] } });
    sh(L(6), L(7), { cam: [6.0, 6.0, -1.0], cam2: [5.4, 7.4, -3.0], look: [-1.4, 3.2, -7.5], fov: 46, shadow: 10, focus: [-1.4, 3, -7] });
    sh(L(7), L(8), { cam: [0.3, 1.0, -1.2], cam2: [0.1, 0.9, -1.0], look: [-0.9, 0.6, -0.5], fov: 38, shadow: 2, focus: [-0.9, 0.6, -0.5] });
    sh(L(8), L(9), { near: true, cam: [0.7, 0.95, -0.1], cam2: [0.6, 0.85, 0.05], look: [PH[0], 0.5, PH[2] - 0.05], fov: 40, shadow: 2, focus: [PH[0], 0.5, PH[2]] });
    sh(L(9), L(10), { night: true, cam: [6.4, 2.4, 9.0], cam2: [5.8, 2.1, 8.2], look: [2.6, 0.9, 0.4], fov: 44, shadow: 8, focus: [2, 1, 3.5], robot: { at: [1.4, 0, 2.0], ry: 0.6, anim: 'Idle', seq: [[2.6, 'ThumbsUp']] } });
    sh(L(10), Wt('jam', 10), { cam: [0.4, IY + 1.6, IZ + 3.0], look: [sX(IZ) + 0.4, IY + 0.1, IZ - 1.2], fov: 42, shadow: 4, focus: I });
    sh(Wt('jam', 10), L(11), { near: true, cam: [0.7, 0.95, -0.1], look: [PH[0], 0.55, PH[2] - 0.05], fov: 40, shadow: 2, focus: [PH[0], 0.5, PH[2]] });
    sh(L(11), L(12), { cam: [0.0, IY + 1.3, IZ + 1.9], cam2: [-0.2, IY + 1.1, IZ + 1.5], look: [IX - 0.5, IY + 0.25, IZ - 0.15], fov: 40, shadow: 3, focus: I, robot: { at: R(-0.3, IZ - 1.2), ry: -1.6, anim: 'Idle', seq: [[1.4, 'Yes']] } });
    sh(L(12), L(13), { cam: [1.4, 1.3, 4.2], cam2: [0.8, 1.1, 3.8], look: [-1.2, 0.1, 1.6], fov: 42, shadow: 4, focus: [-1.2, 0, 1.6] });
    sh(L(13), (L(13) + L(14)) / 2, { wx: 'rain', cam: [8.4, 2.4, 11.4], look: [1.0, 1.0, 1.5], fov: 46, shadow: 10, focus: [2, 1, 3] });
    sh((L(13) + L(14)) / 2, L(14), { night: true, cam: [7.8, 2.2, 10.6], look: [1.6, 1.0, 2.6], fov: 46, shadow: 10, focus: [2, 1, 3] });
    sh(L(14), C.DUR + 1, { cam: [8.6, 3.0, 12.4], cam2: [11.0, 6.4, 16.0], look: [-1.0, 2.0, -3.5], fov: 48, shadow: 14, focus: [-1, 1, -2], robot: { at: [1.6, 0, 4.0], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['stream', 0, 'MOUNTAIN STREAM', 'n'], ['power', 1, 'NO POWER LINE', 'p'], ['energy', 2, 'FALLING WATER = ENERGY', 'ok'], ['barely', 3, 'BARELY TURNS', 'p'], ['shallow', 4, 'TOO SHALLOW & SLOW', 'p'],
    ['intake', 5, 'INTAKE', 'n'], ['penstock', 6, 'PENSTOCK PIPE', 'n'], ['pressure', 7, 'MORE DROP = MORE PRESSURE', 'ok'], ['turbine', 8, 'TURBINE', 'n'], ['generator', 9, 'GENERATOR', 'n'], ['lights', 9, 'LIGHTS ON', 'ok'],
    ['leaves', 10, 'LEAVES & STONES', 'p'], ['jam', 10, 'JAMMED', 'p'], ['screen', 11, 'INTAKE SCREEN', 'n'], ['back', 12, 'WATER RETURNS', 'ok'], ['night', 13, 'POWER 24/7', 'ok'], ['hydro', 14, 'MICRO HYDRO', 'ok']],
  pins: [['INTAKE', [IX, IY + 1.0, IZ]], ['PENSTOCK', [-1.3, hY(-7) + 0.7, -7]], ['TURBINE', [PH[0], 1.25, PH[2]]], ['COTTAGE', [COT[0], 3.2, COT[1]]]],
}, AS);
