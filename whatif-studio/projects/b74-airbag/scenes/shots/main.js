// Car airbag — photoreal Three.js build reel. Main: test road with a concrete barrier at x=0; a car (built from parts) with a crash-test dummy inside.
// LAB (V1, dark): giant steering wheel — folded nylon bag in the hub, canister of pellets, crash computer + spark, inflation, ms counter, blink bars.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['asphalt_02', 'dirty_concrete', 'leafy_grass', 'metal_plate'], mod: ['barrel_03', 'shrub_03', 'shrub_04'] });
const V1 = [0, 0, 800], CX = -2.3, cl = x => Math.max(0, Math.min(1, x));
const canv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, x: c.getContext('2d'), t }; };

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.6, envI: 1.1 }, ground: { tex: 'leafy_grass', rep: 4, radius: 200 },
  build(W) {
    const r = rngf(74);
    W.add(W.box(120, 0.05, 8, W.pbr('asphalt_02', { rep: 0.5 }), -30, 0.03, 0, 0.02)); for (let i = 0; i < 20; i++) W.add(W.box(2, 0.01, 0.15, new THREE.MeshStandardMaterial({ color: 0xf0f0f0 }), -80 + i * 5, 0.06, 0, 0.001));
    W.barrier = W.group(W.box(1, 1.4, 6, W.pbr('dirty_concrete', { rep: 0.6 }), 0.5, 0.7, 0, 0.02)); [-1.5, 0, 1.5].forEach(z => W.add(W.box(0.05, 0.3, 1.2, new THREE.MeshStandardMaterial({ color: 0xffd020 }), -0.01, 1.0, z, 0.001)));
    for (let i = 0; i < 16; i++) W.place(i % 2 ? 'shrub_03' : 'shrub_04', -60 + r() * 70, (r() < 0.5 ? -1 : 1) * (7 + r() * 12), 1.5 + r(), r() * 6);
    // car
    const Cg = W.car = new THREE.Group(); W.add(Cg);
    W.paint = new THREE.MeshStandardMaterial({ color: 0x2a5ad8, metalness: 0.6, roughness: 0.3, transparent: true, opacity: 1 }); const glass = new THREE.MeshStandardMaterial({ color: 0x2a3440, metalness: 0.3, roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false }), dark = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.6 });
    W.front = new THREE.Group(); W.front.position.x = 1.2; Cg.add(W.front); W.front.add(W.box(1.0, 0.7, 1.8, W.paint, 0.5, 0.65, 0, 0.01));
    Cg.add(W.box(3.4, 0.7, 1.8, W.paint, -0.5, 0.65, 0, 0.01)); Cg.add(W.box(0.6, 0.12, 1.84, W.paint, -1.9, 1.06, 0, 0.001));
    { const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(0.9, 0); sh.lineTo(0.3, 0.65); sh.lineTo(-1.2, 0.65); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.66, bevelEnabled: false }), glass); m.position.set(0, 1.0, -0.83); Cg.add(m); W.cabin = m; }
    Cg.add(W.box(1.5, 0.06, 1.7, W.paint, -0.45, 1.66, 0, 0.001));
    [[-1.4, 0.85], [1.2, 0.85], [-1.4, -0.85], [1.2, -0.85]].forEach(([x, z]) => { const m = W.cyl(0.36, 0.36, 0.25, dark, x, 0.36, z, 24); m.rotation.x = Math.PI / 2; Cg.add(m); });
    // interior: seat, dummy, steering wheel, bag
    Cg.add(W.box(0.5, 0.15, 0.5, dark, -0.55, 0.95, 0.42, 0.001), W.box(0.12, 0.8, 0.5, dark, -0.85, 1.35, 0.42, 0.001));
    const dm = new THREE.MeshStandardMaterial({ color: 0xe8c020, roughness: 0.5 }); W.dummy = new THREE.Group(); W.dummy.position.set(-0.62, 1.0, 0.42); Cg.add(W.dummy);
    W.dummy.add(W.box(0.24, 0.55, 0.4, dm, 0, 0.3, 0, 0.001), W.sph(0.14, dm, 0.02, 0.72, 0)); [-0.12, 0.12].forEach(z => { const a = W.box(0.42, 0.08, 0.08, dm, 0.22, 0.45, z * 1.5, 0.001); W.dummy.add(a); });
    Cg.add(W.box(0.45, 0.1, 0.12, dm, -0.35, 1.0, 0.33, 0.001), W.box(0.45, 0.1, 0.12, dm, -0.35, 1.0, 0.51, 0.001));
    W.wheel = new THREE.Group(); W.wheel.position.set(0.05, 1.3, 0.42); W.wheel.rotation.z = 0.5; Cg.add(W.wheel); { const t = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 24), dark); t.rotation.y = Math.PI / 2; W.wheel.add(t); const h = W.cyl(0.07, 0.07, 0.06, dark, 0, 0, 0, 16); h.rotation.z = Math.PI / 2; W.wheel.add(h); }
    Cg.add(W.box(0.5, 0.3, 1.66, dark, 0.45, 1.1, 0, 0.001));
    W.cBag = W.sph(0.32, new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.8 }), 0, 0, 0); W.cBag.position.set(-0.2, 1.4, 0.42); Cg.add(W.cBag);
    W.curtain = W.box(1.5, 0.45, 0.12, new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.8 }), -0.45, 1.35, 0.78, 0.001); Cg.add(W.curtain); W.side = W.box(0.5, 0.4, 0.12, new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.8 }), -0.55, 1.15, 0.72, 0.001); Cg.add(W.side);
    W.vents = [-1, 1].map(s => { const f = W.flow([[-0.35, 1.45, 0.42 + s * 0.2], [-0.25, 1.6, 0.42 + s * 0.55], [-0.1, 1.75, 0.42 + s * 0.9]], '#ffffff', 0.03, 3); Cg.add(f); return f; });
    W.sensors = [[2.15, 0.7, 0.7], [2.15, 0.7, -0.7], [-0.2, 0.7, 0.92], [-0.2, 0.7, -0.92]].map(p => { const m = W.box(0.14, 0.14, 0.14, new THREE.MeshStandardMaterial({ color: 0xff3a2a, emissive: 0x000000 }), ...p, 0.001); Cg.add(m); return m; });
    W.ecu = W.box(0.3, 0.12, 0.3, new THREE.MeshStandardMaterial({ color: 0x2a7a3a, emissive: 0x0a2a0a }), 0.2, 0.75, 0, 0.001); Cg.add(W.ecu);
    W.sigs = W.sensors.map(m => { const f = W.flow([[m.position.x, 0.78, m.position.z], [0.2, 0.78, 0]], '#ff5a3a', 0.03, 2); Cg.add(f); return f; });
    W.debris = [...Array(14)].map(() => { const m = W.box(0.08, 0.08, 0.08, new THREE.MeshStandardMaterial({ color: 0xb8b8b0 }), 0, 0, 0, 0.001); m.userData = { v: [-(1 + r() * 3), 1 + r() * 3, (r() - 0.5) * 5] }; W.add(m); return m; });
    // ===== LAB: giant wheel =====
    const A = W.lab = new THREE.Group(); A.position.set(...V1); W.add(A);
    { const t = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.22, 16, 64), new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.5 })); A.add(t); [0, 2.3, -2.3].forEach(a => { const s = W.box(0.25, 1.6, 0.15, new THREE.MeshStandardMaterial({ color: 0x2a2a2c }), 0, 0, 0, 0.001); s.rotation.z = a; s.position.set(-Math.sin(a) * 1.4, Math.cos(a) * 1.4 * -1, 0); A.add(s); }); }
    W.hub = W.cyl(0.95, 0.95, 0.6, new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.5, transparent: true, opacity: 0.25, depthWrite: false }), 0, 0, 0, 40); W.hub.rotation.x = Math.PI / 2; A.add(W.hub); W.hub.visible = false;
    W.folded = new THREE.Group(); A.add(W.folded); for (let k = 0; k < 6; k++) W.folded.add(W.box(1.2 - k * 0.04, 1.2 - k * 0.04, 0.05, new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.85 }), 0, 0, 0.25 - k * 0.055, 0.001));
    W.can = W.cyl(0.45, 0.45, 0.4, new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.8, roughness: 0.3, transparent: true, opacity: 0.45, depthWrite: false }), 0, 0, -0.45, 32); W.can.rotation.x = Math.PI / 2; A.add(W.can);
    W.pellets = [...Array(18)].map((_, i) => { const a = i / 18 * 6.28 * 2, rr = 0.12 + (i % 3) * 0.1; const m = W.cyl(0.07, 0.07, 0.05, new THREE.MeshStandardMaterial({ color: 0x8a8a7a, emissive: 0x000000 }), Math.cos(a) * rr, Math.sin(a) * rr, -0.45 + (i % 2 - 0.5) * 0.15, 10); m.rotation.x = Math.PI / 2; A.add(m); return m; });
    W.ecuL = W.box(1.2, 0.5, 0.8, new THREE.MeshStandardMaterial({ color: 0x2a7a3a, metalness: 0.3, roughness: 0.5 }), 0, -4, -0.5, 0.01); A.add(W.ecuL);
    W.wireL = W.tube([[0, -3.75, -0.5], [0, -1.5, -0.8], [0, -0.3, -0.7]], 0.04, new THREE.MeshStandardMaterial({ color: 0xd82a1a })); A.add(W.wireL); W.sigL = W.flow([[0, -3.75, -0.4], [0, -1.5, -0.7], [0, -0.3, -0.6]], '#ffe040', 0.06, 3); A.add(W.sigL);
    W.spark = W.sph(0.25, new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true }), 0, -0.2, -0.45); A.add(W.spark);
    W.flame = W.sph(0.5, new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0, -0.45); A.add(W.flame);
    W.gas = [...Array(30)].map(() => { const m = W.sph(0.07, new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.8 }), 0, 0, 0); m.userData = { a: r() * 6.28, e: r() * 1.4, ph: r() }; A.add(m); return m; });
    W.bagL = W.sph(1, new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.85 }), 0, 0, 0); A.add(W.bagL); { const p = W.bagL.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setXYZ(i, x * (1 + 0.03 * Math.sin(y * 9)), y * (1 + 0.03 * Math.sin(x * 9)), p.getZ(i)); } W.bagL.geometry.computeVertexNormals(); }
    W.ms = canv(512, 160); W.msP = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.1), new THREE.MeshBasicMaterial({ map: W.ms.t, transparent: true })); W.msP.position.set(0, -4.3, 0.6); A.add(W.msP); W.msLast = '';
    W.bars = canv(512, 320); W.barsP = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.75), new THREE.MeshBasicMaterial({ map: W.bars.t, transparent: true })); W.barsP.position.set(0, -4.6, 1.5); A.add(W.barsP); W.barsLast = -1;
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const set = s.set || 0; W.lab.visible = set === 1;
    // car motion
    let x = CX, crashT = null, lean = 0, bag = 0, crumple = 0;
    if (t < LS[1]) { const tc = 0.4 + (CX + 30) / 9; x = Math.min(CX, -30 + 9 * (t - 0.4)); if (t >= tc) crashT = tc; }
    else if (t > LS[5] && t < Wt('crash', 5) - 0.3) { const u = pr(t, LS[5], Wt('crash', 5) - 0.6); x = -40 + 14 * (u - u * u / 2) * 1.6; }
    else if (t >= Wt('crash', 5) - 0.3 && t < LS[6]) { const tc = Wt('crash', 5) + 0.6; x = Math.min(CX, CX - 9 * (tc - t)); if (t >= tc) crashT = tc; }
    else if (t > LS[10] - 0.2 && t < LS[11]) { crashT = LS[10] + 0.6; x = Math.min(CX, CX - 3 * (crashT - t)); bag = t > crashT ? 1 : 0; }
    else if (t > LS[4] - 0.2 && t < LS[5]) x = -8;
    else if (t >= LS[11]) x = -7;
    if (crashT !== null && t >= crashT) { const d = t - crashT; crumple = cl(d / 0.15); if (bag) { lean = 0.5 * Math.sin(Math.min(d / 2.2, 1) * Math.PI * 0.5); } else lean = d < 0.35 ? (d / 0.35) * 1.0 : Math.max(0.55, 1.0 - (d - 0.35) * 0.6); }
    W.car.position.x = x; W.front.scale.x = 1 - crumple * 0.4; W.front.position.x = 1.2; W.dummy.rotation.z = -lean;
    const slow = t > LS[10] && t < LS[11]; // slow-motion airbag shot
    W.cBag.visible = bag > 0 || t >= LS[11]; const defl = slow ? cl((t - (LS[10] + 0.6) - 2) / 3.5) : 0; W.cBag.scale.set(0.8 * (1 - defl * 0.35), 1 - defl * 0.4, 1.1 * (1 - defl * 0.3)); W.vents.forEach(f => fl(f, slow && t > LS[10] + 2, 2));
    W.curtain.visible = W.side.visible = t >= LS[11]; W.paint.opacity = s.xcar ? 0.25 : 1; W.paint.depthWrite = !s.xcar;
    const sOn = t > Wt('sensors', 4) - 0.4 && t < LS[6]; W.sensors.forEach((m, i) => { m.visible = sOn || t > LS[11]; m.material.emissive.setHex(sOn && Math.sin(t * 6 + i) > 0 ? (t > Wt('crash', 5) ? 0xff2a1a : 0x2aff4a) : 0x000000); }); W.sigs.forEach(f => fl(f, t > Wt('crash', 5) + 0.6 && t < LS[6], 3));
    W.debris.forEach(m => { const on = crashT !== null && t > crashT && t < crashT + 1.6 && !slow; m.visible = on; if (on) { const d = t - crashT, v = m.userData.v; m.position.set(-0.1 + v[0] * d * 0.6, Math.max(0.05, 0.8 + v[1] * d - 4.9 * d * d), v[2] * d * 0.6); } });
    if (set === 1) {
      W.folded.visible = t > Wt('folds', 2) - 0.4 && t < Wt('blasts', 8) - 0.1; W.can.visible = t > LS[3] - 0.3; W.pellets.forEach(m => m.visible = t > Wt('pellets', 3) - 0.4);
      W.ecuL.visible = W.wireL.visible = t > LS[6] - 0.3; fl(W.sigL, t > Wt('spark', 6) - 0.8 && t < LS[7], 4);
      const sp = t > Wt('spark', 6) - 0.1 && t < Wt('spark', 6) + 0.6; W.spark.visible = sp; W.spark.scale.setScalar(0.5 + Math.random() * 0.8);
      const burn = t > Wt('burn', 7) - 0.2 && t < LS[8] + 0.6; W.flame.visible = burn; W.flame.scale.setScalar(0.8 + 0.3 * Math.sin(t * 20)); W.pellets.forEach(m => m.material.emissive.setHex(burn ? 0xff5a1a : 0x000000));
      W.gas.forEach(m => { const u = m.userData, f = (t * 0.8 + u.ph) % 1; m.visible = t > Wt('gas', 7) - 0.2 && t < LS[8] + 0.8; m.position.set(Math.cos(u.a) * u.e * f, Math.sin(u.a) * u.e * f, -0.3 + f * 1.5); });
      const inf = eo(pr(t, Wt('blasts', 8) - 0.1, Wt('blasts', 8) + 1.6)); W.bagL.visible = inf > 0.01 && t < LS[10]; W.bagL.scale.set(0.3 + 1.8 * inf, 0.3 + 1.8 * inf, 0.2 + 1.3 * inf); W.bagL.position.z = 0.3 + 1.6 * inf;
      const msV = Math.round(30 * inf); const showMs = t > Wt('blasts', 8) - 0.2 && t < LS[9]; W.msP.visible = showMs; const txt = msV + ' ms'; if (showMs && txt !== W.msLast) { W.msLast = txt; const { x, c, t: tt } = W.ms; x.clearRect(0, 0, 512, 160); x.fillStyle = 'rgba(10,12,16,0.75)'; x.fillRect(80, 10, 352, 140); x.fillStyle = '#ffffff'; x.font = 'bold 96px monospace'; x.textAlign = 'center'; x.fillText(txt, 256, 115); tt.needsUpdate = true; }
      const bk = t > LS[9] - 0.2 && t < LS[10]; W.barsP.visible = bk; const bp = Math.round(pr(t, LS[9], LS[9] + 1.6) * 20) / 20; if (bk && bp !== W.barsLast) { W.barsLast = bp; const { x, t: tt } = W.bars; x.clearRect(0, 0, 512, 320); x.fillStyle = 'rgba(10,12,16,0.8)'; x.fillRect(0, 0, 512, 320); x.font = 'bold 34px sans-serif'; x.fillStyle = '#ffffff'; x.fillText('AIRBAG  30 ms', 24, 60); x.fillText('BLINK  300 ms', 24, 190); x.fillStyle = '#ffd020'; x.fillRect(24, 80, 46 * Math.min(1, bp * 10), 50); x.fillStyle = '#5ac8ff'; x.fillRect(24, 210, 460 * bp, 50); tt.needsUpdate = true; }
    }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-12, 2.2, 9], cam2: [-9, 2, 8], look: [-1.5, 1, 0], fov: 50, shadow: 30, focus: [-2.3, 1, 0] });
    sh(L(1), L(2), { cam: [-9.5, 2.2, 9.5], cam2: [-9, 2.1, 8.8], look: [-3, 1.1, 0], fov: 50, shadow: 20, focus: [-5.2, 0.05, 2.6], robot: { at: [-5.2, 0.05, 2.6], ry: 1.8, anim: 'Idle' } });
    sh(L(2), L(4), { cam: [V1[0] + 5.5, V1[1] + 1.6, V1[2] + 4.5], cam2: [V1[0] + 4.8, V1[1] + 1.3, V1[2] + 4.6], look: [V1[0], V1[1] - 0.3, V1[2] - 0.2], fov: 50, shadow: 14, focus: [V1[0], V1[1], V1[2]], xray: true, set: 1 });
    sh(L(4), L(5), { cam: [-14, 7, 8], cam2: [-13, 6.5, 6.5], look: [-8, 0.8, 0], fov: 50, shadow: 20, focus: [-8, 0.8, 0], xcar: true });
    sh(L(5), Wt('crash', 5) - 0.3, { cam: [-42, 2.2, 10], cam2: [-38, 2.2, 9], look: [-31, 1, 0], fov: 52, shadow: 30, focus: [-18, 1, 0] });
    sh(Wt('crash', 5) - 0.3, L(6), { cam: [-6, 3.2, 7], cam2: [-5.5, 3, 6.4], look: [-1.8, 0.9, 0], fov: 52, shadow: 20, focus: [-2.3, 1, 0], xcar: true });
    sh(L(6), L(9), { cam: [V1[0] + 3.5, V1[1] + 0.5, V1[2] + 10], cam2: [V1[0] + 2.5, V1[1] + 0.3, V1[2] + 9.5], look: [V1[0], V1[1] - 0.5, V1[2]], fov: 52, shadow: 14, focus: [V1[0], V1[1], V1[2]], xray: true, set: 1 });
    sh(L(9), L(10), { cam: [V1[0] + 1, V1[1] - 0.5, V1[2] + 14], cam2: [V1[0] + 0.5, V1[1] - 0.6, V1[2] + 13], look: [V1[0], V1[1] - 1.5, V1[2]], fov: 52, shadow: 14, focus: [V1[0], V1[1], V1[2]], xray: true, set: 1 });
    sh(L(10), L(11), { cam: [CX - 0.3, 1.55, 3.2], cam2: [CX - 0.1, 1.55, 3.0], look: [CX - 0.2, 1.35, 0.42], fov: 46, shadow: 10, focus: [CX - 0.2, 1.4, 0.42], xcar: true });
    sh(L(11), L(12), { cam: [-4.5, 3.2, 5], cam2: [-5.5, 3.4, 5.4], look: [-7, 1.2, 0], fov: 50, shadow: 20, focus: [-7, 1.2, 0], xcar: true });
    sh(L(12), D + 1, { cam: [-2.5, 2, 7.5], cam2: [-2, 2.2, 8.3], look: [-6.5, 1.1, 0], fov: 52, shadow: 20, focus: [-5, 0.05, 2.4], robot: { at: [-5, 0.05, 2.4], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['forward', 0, 'PEOPLE KEEP FLYING FORWARD', 'p'], ['blink', 1, 'FASTER THAN A BLINK', 'n'], ['nylon', 2, 'FOLDED NYLON BAG', 'n'], ['pellets', 3, 'CANISTER OF PELLETS', 'n'], ['sensors', 4, 'CRASH SENSORS', 'n'],
    ['braking', 5, 'BRAKING: GENTLE', 'ok'], ['violent', 5, 'CRASH: VIOLENT STOP', 'p'], ['spark', 6, 'ELECTRIC SPARK', 'n'], ['gas', 7, 'BURST OF GAS', 'n'], ['milliseconds', 8, '~30 MILLISECONDS', 'ok'], ['ten', 9, '10× FASTER THAN A BLINK', 'ok'],
    ['holes', 10, 'VENT HOLES: SOFT CATCH', 'ok'], ['thousands', 11, 'SAVES THOUSANDS OF LIVES', 'ok'], ['airbag', 12, 'CAR AIRBAG', 'ok']],
  pins: [],
}, AS);
