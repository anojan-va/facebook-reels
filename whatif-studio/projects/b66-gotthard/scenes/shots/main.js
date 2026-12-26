// Gotthard Base Tunnel — photoreal Three.js build reel. Alpine range along x (H(x,z)), base tunnel at y=2, z=0 from x=-122 to 122.
// Mountains go see-through to show the tunnel, shafts, side tunnels and dig fronts. Lab A (V1): TBM in a cut-section tunnel
// (cutterhead, shield, conveyor, bolts + shotcrete, drill & blast, heat + chillers). Lab B (V2): twin tubes + cross passages, train run.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['alps_field', 'hilly_terrain_01'], tex: ['aerial_rocks_02', 'rock_wall_10', 'dirty_concrete', 'leafy_grass', 'rusty_metal_02', 'metal_plate'], mod: ['rock_07', 'boulder_01'] });
const env = x => { const k = Math.max(0, Math.min(1, (125 - Math.abs(x)) / 35)); return k * k * (3 - 2 * k); };
const H = (x, z) => env(x) * (78 * Math.exp(-((z / 60) ** 2)) * (0.75 + 0.25 * Math.sin(x * 0.045 + 1)) + 14 * Math.abs(Math.sin(x * 0.09 + z * 0.05)) * Math.exp(-((z / 80) ** 2)));
const TY = 2, V1 = [0, 0, 800], V2 = [0, 0, 1100], RT = 4.6, cl = x => Math.max(0, Math.min(1, x));
const GAPS = [[-122, -80], [-80, -40], [-40, 30], [30, 122]];

reel({
  env: { hdri: 'alps_field', sunI: 3.4, envI: 1.1 }, ground: { tex: 'leafy_grass', rep: 4, radius: 260 },
  build(W) {
    const r = rngf(66);
    const rockT = W.pbr('aerial_rocks_02', { rep: 1 }), rockW = W.pbr('rock_wall_10', { rep: 0.4, tint: '#9a948c' }), conc = W.pbr('dirty_concrete', { rep: 0.5 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x6a6c70, metalness: 0.8, roughness: 0.35 }), yellow = new THREE.MeshStandardMaterial({ color: 0xd8b020, metalness: 0.4, roughness: 0.45 }), dark = new THREE.MeshStandardMaterial({ color: 0x141210, roughness: 1 });
    // mountains (vertex colours: grass → rock → snow)
    const tg = new THREE.PlaneGeometry(340, 300, 200, 170); tg.rotateX(-Math.PI / 2); const pa = tg.attributes.position, col = [];
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), y = H(x, z); pa.setY(i, y); const c = y > 62 ? [1, 1, 1] : y > 50 ? [0.85, 0.85, 0.86] : y > 12 ? [0.62, 0.6, 0.57] : [0.45, 0.6, 0.32]; col.push(...c); }
    tg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); tg.computeVertexNormals(); const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, pa.getX(i) / 12, pa.getZ(i) / 12);
    W.mtM = new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, vertexColors: true, roughness: 0.95, transparent: true, opacity: 1 }); W.mtM.map.wrapS = W.mtM.map.wrapT = THREE.RepeatWrapping;
    W.mt = W.add(new THREE.Mesh(tg, W.mtM)); W.mt.receiveShadow = W.mt.castShadow = true;
    // old winding railway (line 0)
    const op = []; for (let k = 0; k <= 60; k++) { const f = k / 60, x = -150 + f * 70 + 8 * Math.sin(f * 18), z = 70 - f * 30 + 10 * Math.cos(f * 18); op.push([x, H(x, z) + 0.4, z]); }
    W.oldT = W.add(W.tube(op, 0.5, new THREE.MeshStandardMaterial({ color: 0x5a5048, roughness: 0.9 }))); W.oldPath = new THREE.CatmullRomCurve3(op.map(p => new THREE.Vector3(...p)));
    W.oldTrain = [0, 1, 2].map(i => W.add(W.box(4, 2.4, 2, new THREE.MeshStandardMaterial({ color: i ? 0x6a2a1a : 0x2a2a2a }), 0, 0, 0, 0.01)));
    // tunnel plan line + dug segments + shafts/adits + fronts
    W.plan = W.add(W.flow([[-122, TY, 0], [0, TY, 0], [122, TY, 0]], '#ffd040', 0.7, 30)); W.planN = W.plan.geometry.index ? W.plan.geometry.index.count : 0;
    const segM = new THREE.MeshStandardMaterial({ color: 0xff8a2a, emissive: 0x6a2a08 }); W.segs = GAPS.map(([a, b]) => [0, 1].map(() => { const m = W.cyl(2.2, 2.2, 1, segM, 0, TY, 0, 12); m.rotation.z = Math.PI / 2; W.add(m); return m; }));
    W.shafts = [[-40, 0], [30, 0]].map(([x]) => W.group(W.cyl(1.6, 1.6, H(x, 0) - TY, segM, x, (H(x, 0) + TY) / 2, 0, 12)));
    W.adit = W.add(W.tube([[-80, H(-80, 75) + 1, 75], [-80, TY + 8, 30], [-80, TY, 2]], 1.4, segM));
    W.fronts = []; GAPS.forEach(() => [0, 1].forEach(() => W.fronts.push(W.add(W.sph(2.8, new THREE.MeshBasicMaterial({ color: 0xffe080 }), 0, TY, 0)))));
    W.over = W.add(W.flow([[0, TY + 3, 0], [0, H(0, 0) - 2, 0]], '#ffffff', 0.5, 6));
    W.flashes = GAPS.map(([a, b]) => W.add(W.sph(5, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), (a + b) / 2, TY, 0)));
    // portal + tracks
    W.portal = W.group(W.box(3, 14, 22, conc, -123, 7, 0, 0.02), W.box(0.2, 7, 9, dark, -124.6, 3.6, 0, 0.01)); W.add(W.box(70, 0.3, 6, W.pbr('dirty_concrete', { rep: 1 }), -160, 0.15, 0, 0.01)); [-0.8, 0.8].forEach(z => W.add(W.box(70, 0.2, 0.15, steel, -160, 0.4, z, 0.002)));
    W.exitTrain = new THREE.Group(); W.add(W.exitTrain); W.exitTrain.add(W.box(40, 3.6, 3.2, new THREE.MeshStandardMaterial({ color: 0xe8e8e8, metalness: 0.3, roughness: 0.3 }), 0, 2.4, 0, 0.01), W.box(40, 0.8, 3.25, new THREE.MeshStandardMaterial({ color: 0xc81a1a }), 0, 1.4, 0, 0.002));
    for (let i = 0; i < 16; i++) { const x = -200 + r() * 60, z = -60 + r() * 120; if (Math.abs(z) < 8) continue; W.place(i % 2 ? 'rock_07' : 'boulder_01', x, z, 0.8 + r() * 1.5, r() * 6); }
    // ===== Lab A: TBM cut section (tunnel axis x) =====
    const A = W.labA = new THREE.Group(); A.position.set(...V1); W.add(A);
    W.wallA = new THREE.Mesh(new THREE.CylinderGeometry(RT, RT, 1, 48, 1, true, Math.PI / 2, Math.PI * 1.15), new THREE.MeshStandardMaterial({ map: rockW.map, normalMap: rockW.normalMap, color: 0x9a948c, side: THREE.DoubleSide, roughness: 0.95 })); W.wallA.rotation.z = Math.PI / 2; A.add(W.wallA);
    W.rockBack = W.box(90, 26, 8, rockW, 0, 0, -RT - 4, 0.02); A.add(W.rockBack); A.add(W.box(90, 9, 10, rockW, 0, -RT - 4.5, -2, 0.02)); A.add(W.box(90, 9, 10, rockW, 0, RT + 4.5, -2, 0.02));
    W.faceRock = W.box(40, 2 * RT + 0.2, 10, rockW, 0, 0, -2, 0.02); A.add(W.faceRock);
    W.tbm = new THREE.Group(); A.add(W.tbm);
    W.head = new THREE.Group(); W.tbm.add(W.head); W.head.add(Object.assign(W.cyl(RT - 0.05, RT - 0.05, 0.9, steel, 0, 0, 0, 48), {})); W.head.children[0].rotation.z = Math.PI / 2;
    for (let s = 0; s < 8; s++) { const a = s / 8 * Math.PI * 2; W.head.add(Object.assign(W.box(0.3, RT * 2 - 0.4, 0.7, yellow, 0.5, 0, 0, 0.001), {})); W.head.children[W.head.children.length - 1].rotation.x = a; for (let k = 1; k <= 4; k++) { const c = W.cyl(0.32, 0.32, 0.25, new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.9, roughness: 0.3 }), 0.6, Math.cos(a) * k * 1.05, Math.sin(a) * k * 1.05, 16); c.rotation.z = Math.PI / 2; W.head.add(c); } }
    const shield = W.cyl(RT - 0.15, RT - 0.15, 11, yellow, -6, 0, 0, 40); shield.rotation.z = Math.PI / 2; W.tbm.add(shield);
    for (let k = 0; k < 4; k++) W.tbm.add(W.box(7, 3.4, 4.8, new THREE.MeshStandardMaterial({ color: k % 2 ? 0x3a6a3a : 0x2a5a2a, metalness: 0.3, roughness: 0.6 }), -16 - k * 8, -0.6, 0, 0.02));
    W.belt = W.box(50, 0.2, 1.2, new THREE.MeshStandardMaterial({ color: 0x1a1a1a }), -30, 1.6, 0, 0.001); W.tbm.add(W.belt);
    W.chunks = [...Array(30)].map((_, i) => { const m = W.box(0.5, 0.35, 0.5, new THREE.MeshStandardMaterial({ color: 0x7a746c }), 0, 1.9, 0, 0.001); m.userData.ph = i / 30; W.tbm.add(m); return m; });
    W.bolts = new THREE.Group(); A.add(W.bolts); for (let k = 0; k < 10; k++) for (let j = 0; j < 7; j++) { const a = Math.PI / 2 + 0.25 + j * 0.42, x = -14 - k * 2.4; const b = W.line(new THREE.Vector3(x, Math.cos(a) * (RT - 0.1), -Math.sin(a) * (RT - 0.1)), new THREE.Vector3(x, Math.cos(a) * (RT + 1.6), -Math.sin(a) * (RT + 1.6)), 0.06, steel); b.userData.x = x; W.bolts.add(b); }
    W.crete = new THREE.Mesh(new THREE.CylinderGeometry(RT - 0.12, RT - 0.12, 1, 48, 1, true, Math.PI / 2, Math.PI * 1.15), new THREE.MeshStandardMaterial({ map: conc.map, color: 0xb8b4ac, side: THREE.DoubleSide, roughness: 0.9 })); W.crete.rotation.z = Math.PI / 2; A.add(W.crete);
    W.spray = [...Array(40)].map(() => { const m = W.sph(0.08, new THREE.MeshBasicMaterial({ color: 0xd8d4cc }), 0, 0, 0); m.userData = { a: r() * 2.6 + 1.7, ph: r() }; A.add(m); return m; });
    // drill & blast face
    W.blast = new THREE.Group(); A.add(W.blast); for (let k = 0; k < 36; k++) { const a = k * 2.39996, rr = Math.sqrt(k / 36) * (RT - 0.6); const h = W.cyl(0.12, 0.12, 0.2, dark, 0.05, Math.cos(a) * rr, Math.sin(a) * rr, 8); h.rotation.z = Math.PI / 2; W.blast.add(h); }
    W.jumbo = W.group(); A.add(W.jumbo); W.jumbo.add(W.box(6, 2.4, 3.6, yellow, -7, -3.0, 0, 0.01)); [-1.4, 1.4].forEach(z => { const b = W.line(new THREE.Vector3(-5, -2, z), new THREE.Vector3(-0.3, 0.5 * Math.sign(z), z * 1.2), 0.18, steel); W.jumbo.add(b); });
    W.boom = W.sph(1, new THREE.MeshBasicMaterial({ color: 0xffd080, transparent: true, opacity: 0.9 }), 0, 0, 0); A.add(W.boom);
    W.debris = [...Array(28)].map(() => { const m = W.box(0.4 + r() * 0.6, 0.4 + r() * 0.5, 0.4 + r() * 0.6, new THREE.MeshStandardMaterial({ color: 0x7a746c }), 0, 0, 0, 0.001); m.userData = { vx: -4 - r() * 10, vy: r() * 5, vz: (r() - 0.5) * 5 }; A.add(m); return m; });
    // heat + chillers
    W.pipes = W.group(); A.add(W.pipes); [-0.9, 0.9].forEach(z => { const p = W.cyl(0.45, 0.45, 60, new THREE.MeshStandardMaterial({ color: 0x3a7ac8, metalness: 0.4, roughness: 0.4 }), -10, RT - 1.0, z - 1.2, 16); p.rotation.z = Math.PI / 2; W.pipes.add(p); });
    W.chiller = W.box(6, 3, 3.6, new THREE.MeshStandardMaterial({ color: 0x8ab8d8, metalness: 0.4, roughness: 0.4 }), -26, -2.9, 1.2, 0.01); W.pipes.add(W.chiller);
    W.coolF = [W.flow([[-30, RT - 1.0, 0.4], [-10, RT - 1.2, 0.4], [6, RT - 1.4, 0.4]], '#6ad8ff', 0.25, 10), W.flow([[-8, 2.2, 1.6], [-14, 0, 1.6], [-20, -2, 1.6]], '#aaeeff', 0.15, 4)]; W.coolF.forEach(f => W.pipes.add(f));
    W.workers = [-6, -10, -13].map((x, i) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.1, 3, 8), new THREE.MeshStandardMaterial({ color: 0xff7a1a })); m.position.set(x - 8, -RT + 1.7 + 0.2, 1.8 - i * 0.6); A.add(m); return m; });
    // ===== Lab B: twin tubes + cross passages + train =====
    const B = W.labB = new THREE.Group(); B.position.set(...V2); W.add(B);
    const tubeM = new THREE.MeshStandardMaterial({ map: conc.map, color: 0xc8c4bc, side: THREE.DoubleSide, roughness: 0.9, transparent: true, opacity: 0.55 });
    W.tubes = [-10, 10].map(z => { const m = new THREE.Mesh(new THREE.CylinderGeometry(RT, RT, 420, 40, 1, true), tubeM); m.rotation.z = Math.PI / 2; m.position.set(0, 0, z); B.add(m); return m; });
    W.cross = []; for (let x = -60; x <= 60; x += 20) { const m = W.cyl(1.4, 1.4, 11, new THREE.MeshStandardMaterial({ color: 0x5ad86a, emissive: 0x1a4a1a }), x, -1.5, 0, 12); m.rotation.x = Math.PI / 2; B.add(m); W.cross.push(m); }
    W.dirF = [W.flow([[-70, -2.6, -10], [70, -2.6, -10]], '#ffffff', 0.35, 10), W.flow([[70, -2.6, 10], [-70, -2.6, 10]], '#ffffff', 0.35, 10)]; W.dirF.forEach(f => B.add(f));
    W.lamps = new THREE.Group(); B.add(W.lamps); for (let x = -200; x <= 200; x += 6) W.lamps.add(W.box(1.2, 0.2, 0.2, new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), x, 2.6, 10 - RT + 0.4, 0.001));
    B.add(W.box(420, 0.4, 5, conc, 0, -RT + 0.8, 10, 0.002)); B.add(W.box(420, 0.4, 5, conc, 0, -RT + 0.8, -10, 0.002));
    W.train = new THREE.Group(); B.add(W.train); W.train.add(W.box(120, 3.4, 3.0, new THREE.MeshStandardMaterial({ color: 0xeaeaea, metalness: 0.3, roughness: 0.3 }), 0, -1.6, 10, 0.01), W.box(120, 0.7, 3.05, new THREE.MeshStandardMaterial({ color: 0xc81a1a }), 0, -2.5, 10, 0.002), W.box(120, 0.6, 3.05, new THREE.MeshBasicMaterial({ color: 0x1a2a3a }), 0, -0.9, 10, 0.002));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const lab = s.lab || 0; W.labA.visible = lab === 1; W.labB.visible = lab === 2; W.mt.visible = !lab;
    // old railway
    W.oldT.visible = t < LS[1] + 0.5; W.oldTrain.forEach((m, i) => { const f = cl(0.15 + (t * 0.012) - i * 0.012); const p = W.oldPath.getPointAt(f), q = W.oldPath.getPointAt(Math.min(1, f + 0.005)); m.position.copy(p).y += 1.2; m.lookAt(q.x, q.y + 1.2, q.z); m.rotateY(Math.PI / 2); m.visible = t < LS[1]; });
    // see-through mountains
    const see = (t > LS[1] + 1 && t < LS[4] - 0.2) || (t > LS[10] - 0.3 && t < LS[11] - 0.2); W.mtM.opacity = see ? 0.28 : 1; W.mtM.depthWrite = !see;
    fl(W.plan, see && t < LS[4], 4); W.over.visible = t > Wt('two', 2) - 0.3 && t < LS[3] - 0.2; fl(W.over, W.over.visible, 2);
    const p = 0.45 * sm(pr(t, Wt('shafts', 3) - 0.5, LS[4] - 0.4)) + 0.55 * sm(pr(t, LS[10] - 0.2, Wt('met', 10) + 0.3));
    W.segs.forEach(([l, rr], gi) => { const [a, b] = GAPS[gi], mid = (a + b) / 2, la = (mid - a) * p, lb = (b - mid) * p; l.visible = rr.visible = see && la > 0.2 && t > LS[3]; l.scale.y = Math.max(0.01, la); l.position.x = a + la / 2; rr.scale.y = Math.max(0.01, lb); rr.position.x = b - lb / 2; W.fronts[gi * 2].position.x = a + la; W.fronts[gi * 2 + 1].position.x = b - lb; W.fronts[gi * 2].visible = W.fronts[gi * 2 + 1].visible = l.visible && p < 0.995; });
    W.shafts.forEach(g => g.visible = see && t > Wt('shafts', 3) - 0.4); W.adit.visible = see && t > Wt('side', 3) - 0.4;
    const fk = pr(t, Wt('met', 10) + 0.3, Wt('met', 10) + 1.3); W.flashes.forEach(m => { m.visible = see && fk > 0 && fk < 1; m.scale.setScalar(0.3 + fk * 2); m.material.opacity = 0.8 * (1 - fk); });
    // portal train
    const et = pr(t, LS[11] + 0.5, LS[12] + 2.5); W.exitTrain.visible = t > LS[11] && t < LS[12] + 2.6; W.exitTrain.position.set(lerp(-100, -220, et), 0, 0);
    // ---- Lab A ----
    if (lab === 1) {
      const xf = lerp(-2, 10, pr(t, LS[4], LS[7])); const blastMode = t > LS[7] - 0.2 && t < LS[8] - 0.3;
      W.tbm.visible = !blastMode; W.tbm.position.x = xf; W.head.rotation.x = t * 1.6; W.head.position.x = 0.45;
      W.faceRock.visible = !s.noFace; const wl = xf + 45; W.wallA.scale.y = wl; W.wallA.position.x = xf - wl / 2; W.faceRock.position.x = xf + 0.9 + 20;
      W.chunks.forEach(m => { const f = (t * 0.25 + m.userData.ph) % 1; m.visible = t > Wt('conveyor', 5) - 0.5; m.position.set(lerp(-6, -54, f), 1.9, (m.userData.ph - 0.5) * 0.5); });
      const bOn = t > LS[6] - 0.2; W.bolts.children.forEach(b => { b.visible = bOn && (b.userData.x + (xf + 2) < 0) && t > LS[6] + (-14 - b.userData.x) * 0.08; b.position.x = xf + 2; });
      const ck = sm(pr(t, Wt('sprays', 6) - 0.4, LS[7])); W.crete.visible = ck > 0.01 && !blastMode; const cLen = 30 * ck; W.crete.scale.y = Math.max(0.01, cLen); W.crete.position.x = xf - 18 - cLen / 2;
      W.spray.forEach(m => { const u = m.userData, f = (t * 1.5 + u.ph) % 1; m.visible = ck > 0.01 && ck < 1 && !blastMode; m.position.set(xf - 18, Math.cos(u.a) * f * (RT - 0.2), -Math.sin(u.a) * f * (RT - 0.2)); });
      W.blast.visible = blastMode && t < Wt('blast', 7) + 0.4; W.blast.position.x = xf + 0.9 - 0.05; W.jumbo.visible = blastMode && t < Wt('blast', 7) - 0.2; W.jumbo.position.x = xf + 0.9;
      const bk = pr(t, Wt('blast', 7) - 0.1, Wt('blast', 7) + 0.9); W.boom.visible = blastMode && bk > 0 && bk < 1; W.boom.position.set(xf + 0.5, 0, 0); W.boom.scale.setScalar(1 + bk * 6); W.boom.material.opacity = 0.9 * (1 - bk);
      W.debris.forEach(m => { const u = m.userData, f = pr(t, Wt('blast', 7), Wt('blast', 7) + 2.2) * 1.4; m.visible = blastMode && f > 0; m.position.set(xf + 0.5 + u.vx * f, Math.max(-RT + 0.5, u.vy * f - 4.9 * f * f), u.vz * f); m.rotation.set(f * 4, f * 3, 0); });
      const heat = t > LS[8] - 0.2 && t < LS[9]; W.wallA.material.emissive = W.wallA.material.emissive || new THREE.Color(); W.wallA.material.emissive.setRGB(heat ? 0.35 + 0.12 * Math.sin(t * 4) : 0, heat ? 0.06 : 0, 0);
      W.pipes.visible = heat && t > Wt('chillers', 8) - 0.6; W.coolF.forEach(f => fl(f, W.pipes.visible, 2)); W.workers.forEach(m => m.visible = heat);
    }
    // ---- Lab B ----
    if (lab === 2) { W.cross.forEach((m, i) => m.visible = t > Wt('cross', 9) - 0.4 + i * 0.15); W.dirF.forEach(f => fl(f, t > LS[9] && t < LS[10], 3)); const tk = pr(t, LS[11] + 0.6, LS[11] + 3.4); W.train.visible = t > LS[11]; W.train.position.x = lerp(-260, 260, tk); W.tubes.forEach(m => { m.material.opacity = t > LS[11] - 0.3 ? 1 : 0.55; m.material.depthWrite = t > LS[11] - 0.3; }); }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-200, 55, 140], cam2: [-192, 52, 130], look: [-120, 30, 50], fov: 54, shadow: 150, focus: [-120, 30, 50] });
    sh(L(1), L(2), { cam: [-158, 6, 18], cam2: [-154, 6, 15], look: [-118, 14, 0], fov: 54, shadow: 60, focus: [-140, 0.3, 4], robot: { at: [-140, 0.3, 4], ry: -1.2, anim: 'Idle' } });
    sh(L(2), L(4), { cam: [-150, 95, 150], cam2: [-142, 90, 142], look: [0, 18, 0], fov: 54, shadow: 250, focus: [0, 20, 0] });
    sh(L(5), L(6), { cam: [V1[0] + 24, V1[1] + 2, V1[2] + 12], cam2: [V1[0] + 21, V1[1] + 1.5, V1[2] + 10], look: [V1[0] + 6, V1[1], V1[2]], fov: 52, shadow: 50, focus: [V1[0] + 6, V1[1], V1[2]], xray: true, lab: 1, noFace: true });
    sh(L(4), L(5), { cam: [V1[0] - 14, V1[1] + 2, V1[2] + 40], cam2: [V1[0] - 8, V1[1] + 1.5, V1[2] + 36], look: [V1[0] - 10, V1[1], V1[2]], fov: 52, shadow: 50, focus: [V1[0] - 4, V1[1], V1[2]], xray: true, lab: 1 });
    sh(L(6), L(7), { cam: [V1[0] - 22, V1[1] + 1, V1[2] + 26], cam2: [V1[0] - 18, V1[1] + 1, V1[2] + 24], look: [V1[0] - 14, V1[1], V1[2] - 2], fov: 52, shadow: 50, focus: [V1[0] - 14, V1[1], V1[2]], xray: true, lab: 1 });
    sh(L(7), L(8), { cam: [V1[0] - 6, V1[1] + 1, V1[2] + 20], cam2: [V1[0] - 3, V1[1] + 1, V1[2] + 19], look: [V1[0] + 6, V1[1], V1[2] - 1], fov: 52, shadow: 50, focus: [V1[0] + 8, V1[1], V1[2]], xray: true, lab: 1 });
    sh(L(8), L(9), { cam: [V1[0] - 4, V1[1] + 1, V1[2] + 30], cam2: [V1[0] - 8, V1[1] + 1, V1[2] + 28], look: [V1[0] - 14, V1[1] - 0.5, V1[2]], fov: 52, shadow: 50, focus: [V1[0] - 14, V1[1], V1[2]], xray: true, lab: 1 });
    sh(L(9), L(10), { cam: [V2[0] - 70, V2[1] + 60, V2[2] + 70], cam2: [V2[0] - 60, V2[1] + 55, V2[2] + 66], look: [V2[0], V2[1], V2[2]], fov: 52, shadow: 120, focus: [V2[0], V2[1], V2[2]], xray: true, lab: 2 });
    sh(L(10), L(11), { cam: [40, 150, 210], cam2: [30, 140, 200], look: [0, 10, 0], fov: 54, shadow: 250, focus: [0, 10, 0] });
    sh(L(11), L(12), { cam: [V2[0] + 3, V2[1] - 0.5, V2[2] + 10 - 3.2], cam2: [V2[0] - 1, V2[1] - 0.5, V2[2] + 10 - 3.2], look: [V2[0] + 40, V2[1] - 1.2, V2[2] + 10], fov: 56, shadow: 40, focus: [V2[0] + 20, V2[1] - 1, V2[2] + 10], xray: true, lab: 2 });
    sh(L(12), D + 1, { cam: [-160, 5, 22], cam2: [-164, 6, 25], look: [-123, 8, 0], fov: 54, shadow: 80, focus: [-140, 0.3, 10], robot: { at: [-140, 0.3, 10], ry: 1.2, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['steep', 0, 'STEEP, WINDING TRACKS', 'p'], ['flat', 1, 'FLAT + STRAIGHT', 'n'], ['fifty', 2, '57 KM LONG', 'n'], ['two', 2, '2 KM OF ROCK ABOVE', 'n'], ['shafts', 3, 'SHAFTS + SIDE TUNNELS', 'ok'], ['machines', 4, 'TUNNEL BORING MACHINE', 'n'],
    ['cutters', 5, 'STEEL CUTTERS', 'n'], ['conveyor', 5, 'CONVEYOR CARRIES ROCK OUT', 'ok'], ['bolts', 6, 'ROCK BOLTS', 'n'], ['concrete', 6, 'SPRAYED CONCRETE', 'ok'], ['broken', 7, 'BROKEN ROCK', 'p'], ['blast', 7, 'DRILL + BLAST', 'n'],
    ['forty', 8, '45°C ROCK', 'p'], ['chillers', 8, 'CHILLERS COOL THE AIR', 'ok'], ['two', 9, 'TWO TUBES', 'n'], ['cross', 9, 'EMERGENCY CROSS PASSAGES', 'ok'], ['met', 10, 'UNDER 10 CM OFF', 'ok'], ['race', 11, '250 KM/H', 'ok'], ['gotthard', 12, 'GOTTHARD BASE TUNNEL', 'ok']],
  pins: [],
}, AS);
