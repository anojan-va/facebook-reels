// Channel Tunnel — photoreal Three.js build reel. Coasts at x=±10.5, sea between; tunnels run along x at y=-3.5 (cut-away "x-ray" section for the underground shots).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, canvasTexture } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast'], tex: ['leafy_grass', 'dirty_concrete', 'clay_plaster', 'rocky_terrain_02', 'metal_plate', 'coast_sand_01'],
  mod: ['shrub_03', 'shrub_04', 'rock_07'] });
const CX = 10.4, TY = -3.5, RR = 0.46, RS = 0.3, ZR = 1.0, XA = -9.4, XB = 9.4;     // coast x, tunnel depth, running/service radius, running tunnel z offset, portals
const ss = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
const hY = (x, z) => { const a = Math.abs(x); return a < CX ? -1.7 + 0.2 * Math.sin(x * 0.5 + z * 0.3) : lerp(-1.7, 3.0, ss(cl((a - CX) / 0.7))) + 0.25 * ss(cl((a - 13) / 6)) * Math.sin(z * 0.4 + x); };
const TUN = [{ z: ZR, r: RR }, { z: 0, r: RS }, { z: -ZR, r: RR }];

reel({
  env: { hdri: 'farmland_overcast', sunI: 1.6, envI: 0.9 }, ground: { tex: 'leafy_grass', radius: 1, center: [0, -40, 0] },
  build(W) {
    const r = rngf(24);
    const tg = new THREE.PlaneGeometry(90, 70, 270, 140); tg.rotateX(-Math.PI / 2);
    { const p = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hY(x, z)); uv.setXY(i, x / 5, z / 5); } tg.computeVertexNormals(); }
    W.terr = new THREE.Mesh(tg, W.pbr('leafy_grass', { rep: 1, tint: '#a8b890' })); W.terr.receiveShadow = true; W.add(W.terr);
    const chalk = W.pbr('rocky_terrain_02', { rep: 0.5, tint: '#f2eee4' }); W.cliffs = [-1, 1].map(s => { const b = W.box(1.0, 4.8, 70, chalk, s * (CX + 0.32), 0.6, 0, 0.05); b.rotation.z = s * 0.2; W.add(b); return b; });
    W.sea = W.pool(2 * CX + 1, 70, '#3e5862', 0.95, 8); W.sea.material.normalScale.set(0.6, 0.6); W.sea.userData.flowDir = [0.3, 0.2]; W.add(W.sea);
    for (let i = 0; i < 20; i++) { const s = r() < 0.5 ? -1 : 1, x = s * (12 + r() * 14), z = -20 + r() * 40; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 1.2 + r(), r() * 6, hY(x, z) - 0.05); }
    W.town = [[-14, -4], [-15.5, -1], [14, 3], [15.6, 6]].map(([x, z], i) => W.hut(x, z, 2.6, 2.0, i * 0.7 + 1.5, { tint: '#efe6d6', h: 2.0 }).translateY(3.0));
    // boats
    const mkShip = (len, white) => { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-len / 2, -0.3); sh.lineTo(len * 0.35, -0.3); sh.quadraticCurveTo(len / 2, -0.2, len / 2 + 0.1, 0); sh.quadraticCurveTo(len / 2, 0.2, len * 0.35, 0.3); sh.lineTo(-len / 2, 0.3); sh.lineTo(-len / 2, -0.3);
      const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); hg.translate(0, -0.25, 0); const hull = new THREE.Mesh(hg, white ? W.mat.white : new THREE.MeshPhysicalMaterial({ color: 0x24282e, roughness: 0.5 })); hull.castShadow = true; g.add(hull);
      if (white) g.add(W.box(len * 0.55, 0.34, 0.5, W.mat.white, -0.1, 0.36, 0, 0.03), W.box(0.14, 0.3, 0.14, W.mat.blue, -0.2, 0.66, 0, 0.01));
      else { g.add(W.box(0.5, 0.6, 0.56, W.mat.white, -len / 2 + 0.4, 0.5, 0, 0.02)); const cols = [0xa8281e, 0x2a6fb5, 0xd8a21a, 0x2d4630, 0xb9bdc0]; for (let a = 0; a < 6; a++) for (let b = 0; b < 2; b++) g.add(W.box(0.44, 0.22, 0.5, new THREE.MeshPhysicalMaterial({ color: cols[(a + b * 2) % 5], roughness: 0.5 }), -len / 2 + 1.0 + a * 0.46, 0.3 + b * 0.23, 0, 0.008)); }
      W.add(g); return g; };
    W.ferry = mkShip(1.8, true); W.ships = [0, 1, 2, 3].map(i => mkShip(3.6 + (i % 2) * 0.6, false));
    W.laneF = [-1, 1].map(s => W.add(W.flow([[s * 2.5, 0.35, -22], [s * 2.5, 0.35, 0], [s * 2.5, 0.35, 22]], '#ffd24a', 0.06, 8)));
    // ---- underground section (x-ray) ----
    const secT = (() => { const c = document.createElement('canvas'); c.width = 1400; c.height = 700; const g = c.getContext('2d'); const X = x => (x + 25) / 50 * 1400, Y = y => (4 - y) / 12 * 700; const rr = rngf(5);
      const band = (f, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 700); for (let x = -25; x <= 25; x += 0.5) g.lineTo(X(x), Y(f(x))); g.lineTo(1400, 700); g.closePath(); g.fill(); };
      g.fillStyle = '#1d2a30'; g.fillRect(0, 0, 1400, 700);
      band(x => Math.abs(x) < CX ? 0 : -9, '#2f5868'); band(x => Math.abs(x) < CX ? -1.7 : 3.0, '#7c7466'); band(x => Math.abs(x) < CX ? -2.3 : 2.4 - 0.1 * x, '#cfc7b3'); band(x => -2.5 + 0.04 * x, '#bdb49c'); band(x => -4.7 + 0.05 * x, '#575a5c'); band(x => -6.6, '#3e4144');
      for (let i = 0; i < 14000; i++) { g.fillStyle = `rgba(${rr() < 0.5 ? '20,20,20' : '240,235,220'},${0.05 + rr() * 0.12})`; g.fillRect(rr() * 1400, Y(-1.7) + rr() * 520, 2, 2); }
      g.fillStyle = '#56742e'; for (const s of [-1, 1]) g.fillRect(s < 0 ? 0 : X(CX + 0.6), Y(3.05), X(-CX - 0.6), 6);
      return canvasTexture(c, { srgb: true }); })();
    W.sec = new THREE.Mesh(new THREE.PlaneGeometry(50, 12), new THREE.MeshStandardMaterial({ map: secT, roughness: 1 })); W.sec.position.set(0, -2, -1.9); W.add(W.sec);
    const sea2 = new THREE.Mesh(new THREE.PlaneGeometry(2 * CX, 3.8), new THREE.MeshPhysicalMaterial({ color: 0x3c6878, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false })); sea2.rotation.x = -Math.PI / 2; sea2.position.set(0, 0, 0); W.add(sea2);
    W.xray = [W.sec, sea2];
    // tunnels: cut-away half tubes built from rings (each ring hidden until "built")
    const linM = W.pbr('dirty_concrete', { rep: 0.4, tint: '#d8d4cc' }); linM.side = THREE.DoubleSide;
    const NRG = 120; W.rings = TUN.map(T => { const geo = new THREE.CylinderGeometry(T.r, T.r, 0.155, 28, 1, true, Math.PI / 2, Math.PI); geo.rotateZ(Math.PI / 2); const m = new THREE.InstancedMesh(geo, linM, NRG); m.receiveShadow = true; m.frustumCulled = false; W.add(m); return m; });
    W.ringX = i => lerp(XA, XB, (i + 0.5) / NRG);
    W.shafts = [-1, 1].map(s => { const geo = new THREE.CylinderGeometry(0.55, 0.55, 6.5, 28, 1, true, Math.PI / 2, Math.PI); const m = new THREE.Mesh(geo, linM); m.position.set(s * 11.6, TY + 3.25, ZR); W.add(m); return m; });
    // tunnel boring machine
    const mkTBM = (rad, dir) => { const g = new THREE.Group(); const shell = W.cyl(rad - 0.02, rad - 0.02, 1.6, W.mat.yellow, 0, 0, 0, 32); shell.rotation.z = Math.PI / 2; shell.position.x = -dir * 0.8; g.add(shell);
      const head = new THREE.Group(); head.position.x = dir * 0.04; const disc = W.cyl(rad, rad, 0.1, W.mat.dark, 0, 0, 0, 32); disc.rotation.z = Math.PI / 2; head.add(disc); for (let i = 0; i < 6; i++) { const sp = W.box(0.08, rad * 1.9, 0.07, W.mat.steel, dir * 0.06, 0, 0, 0.01); sp.rotation.x = i * Math.PI / 6; head.add(sp); } for (let i = 0; i < 10; i++) { const a = i * 2.4, rr2 = rad * (0.25 + 0.65 * ((i * 7) % 10) / 10); head.add(W.cyl(0.035, 0.035, 0.05, W.mat.galv, dir * 0.08, Math.cos(a) * rr2, Math.sin(a) * rr2, 12).rotateZ(Math.PI / 2)); }
      g.add(head); g.userData.head = head; for (let i = 0; i < 3; i++) g.add(W.box(0.7, rad * 0.9, rad * 1.1, W.mat.galv, -dir * (2.0 + i * 0.8), -rad * 0.3, 0, 0.02)); W.add(g); return g; };
    W.tbmA = mkTBM(RR, 1); W.tbmS = [mkTBM(RS, 1), mkTBM(RS, -1)];
    W.chips = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.03, 0), new THREE.MeshStandardMaterial({ color: 0xd8d0bc, roughness: 1 }), 40); W.chips.frustumCulled = false; W.add(W.chips);
    W.crane = W.group(W.box(0.12, 1.6, 0.12, W.mat.yellow, -11.6 - 0.8, 3.8, ZR, 0.01), W.box(1.8, 0.1, 0.1, W.mat.yellow, -11.6, 4.6, ZR, 0.01)); W.hook = W.line([-11.6, 4.6, ZR], [-11.6, 2, ZR], 0.01, W.mat.dark); W.add(W.hook);
    // cross passages + piston relief ducts
    W.cross = []; for (let k = 0; k < 6; k++) { const x = -6 + k * 2.4; for (const s of [-1, 1]) { const m = W.cyl(0.12, 0.12, ZR - RR - RS + 0.3, linM, x, TY - 0.15, s * ZR / 2, 16, true); m.rotation.x = Math.PI / 2; W.add(m); W.cross.push(m); } }
    W.ducts = [-4.8, 1.2, 7.2].map(x => { const m = W.tube([[x, TY + RR - 0.05, ZR], [x, TY + RR + 0.55, ZR * 0.4], [x, TY + RR + 0.55, -ZR * 0.4], [x, TY + RR - 0.05, -ZR]], 0.09, W.mat.galv, 0.3, 32); W.add(m); return m; });
    W.ductF = W.ducts.map((d, i) => W.add(W.flow([[d.userData.curve.points[0].x - 0.6, TY, ZR], ...d.userData.curve.points.map(p => [p.x, p.y, p.z]), [d.userData.curve.points[0].x + 0.4, TY, -ZR]], '#e8f6ff', 0.05, 4)));
    // train in the front running tunnel + its air wave
    W.train = new THREE.Group(); for (let i = 0; i < 4; i++) W.train.add(W.box(0.95, 0.42, 0.5, i ? W.mat.white : W.mat.white, -i * 1.0, 0, 0, 0.06)); W.train.add(W.box(0.95, 0.08, 0.52, W.mat.yellow, 0, 0.12, 0, 0.01)); for (let i = 0; i < 4; i++) W.train.add(W.box(0.8, 0.1, 0.52, W.mat.blue, -i * 1.0, -0.06, 0, 0.01)); const nose = W.sph(0.21, W.mat.white, 0.5, 0, 0); nose.scale.set(1.4, 1, 1.15); W.train.add(nose); W.add(W.train);
    W.airF = [0, 1, 2].map(i => W.add(W.flow([[0, TY - 0.15 + i * 0.15, ZR], [1.5, TY - 0.15 + i * 0.15, ZR], [3, TY - 0.15 + i * 0.15, ZR]], '#eaf8ff', 0.04, 3)));
    W.people = [...Array(4)].map((_, i) => { const p = W.group(W.cyl(0.05, 0.06, 0.2, W.mat.red, 0, 0.1, 0, 10), W.sph(0.045, W.mat.white, 0, 0.25, 0)); return p; });
    W.flash = new THREE.PointLight(0xffe0a0, 0, 4, 2); W.add(W.flash);
    W.meetF = [-1, 1].map(s => W.add(W.flow([[s * 8, TY + 0.9, 0], [s * 3, TY + 0.9, 0], [s * 0.6, TY + 0.9, 0]], '#ffd24a', 0.06, 4)));
    W.qF = W.add(W.flow([[-2, TY + 0.2, ZR], [-1, TY + 1.1, ZR], [0, TY + 0.2, ZR]], '#ff8a3a', 0.04, 3));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    W.terr.visible = W.sea.visible = W.cliffs[0].visible = W.cliffs[1].visible = !xr; W.town.forEach(h => { h.visible = !xr; });
    // boats
    W.ferry.visible = !xr && t < LS[2]; W.ferry.position.set(t < LS[1] ? lerp(-6, -3.4, pr(t, 0, LS[1])) : -3.4 + 0.4 * pr(t, LS[1], LS[2]), Math.sin(t * 2.6) * 0.12, 1.4); W.ferry.rotation.set(Math.sin(t * 2.1) * 0.18, 0, Math.sin(t * 1.7) * 0.12);
    W.ships.forEach((g, i) => { g.visible = !xr && t > LS[2] - 0.3 && t < LS[3]; const d = i % 2 ? 1 : -1; g.position.set(d * 2.5 + (i > 1 ? 0.4 : -0.4), 0.03, -d * lerp(5 + i * 2.5, -3 + i * 2.5, pr(t, LS[2], LS[3]))); g.rotation.y = d * Math.PI / 2; });
    W.laneF.forEach(f => { f.visible = !xr && t > Wt('busiest', 2) - 0.4 && t < Wt('under', 2); f.userData.speed = 1.2; });
    // tunnel progress: front running tunnel from coast A (lines 3-6), all three (line 7), both coasts meet (line 11)
    const drive = lerp(XA, -1.0, pr(t, Wt('cuts', 4), LS[6])), three = t > Wt('three', 7) - 0.4, meet = pr(t, Wt('dig', 11) - 0.2, Wt('meet', 11) + 0.3);
    const ext = (ti) => { // returns [leftEnd, rightStart]
      if (ti === 0 && !three) return [t < LS[4] ? XA : drive, XB + 1];
      if (!three) return [XA - 1, XB + 1];
      const lk = eo(pr(t, Wt('three', 7) - 0.4, Wt('tunnels', 7) + 0.6)), L0 = ti === 0 ? Math.max(drive, -1.0) : lerp(XA, -1.0, lk);
      return [t > LS[11] - 0.1 ? lerp(-1.0, 0.0, meet) : L0, t > LS[11] - 0.1 ? lerp(XB, 0.0, meet) : lerp(XB + 1, 4.0, lk)]; };
    W.rings.forEach((m, ti) => { const [le, rs] = ext(ti); let n = 0; for (let i = 0; i < 120; i++) { const x = W.ringX(i); if (!(x < le || x > rs)) continue; m4.compose(v.set(x, TY, TUN[ti].z), q.identity(), one); m.setMatrixAt(n++, m4); } m.count = n; m.instanceMatrix.needsUpdate = true; m.visible = n > 0; });
    W.shafts.forEach((m, i) => { m.visible = i === 0 ? t > LS[3] - 0.3 : three; });
    // TBM A: lowered down the shaft (line 3) then drives along x (lines 4-6)
    const low = eo(pr(t, Wt('lowers', 3), Wt('underground', 3) + 0.4)); const ax = t < LS[4] ? -11.6 + 0.9 : drive + 0.0, ay = t < LS[4] ? lerp(3.8, TY, low) : TY;
    W.tbmA.visible = t > LS[3] - 0.3 && t < LS[7]; W.tbmA.position.set(Math.max(ax, XA - 0.2) + (t < LS[4] ? -1.1 : 0.85), ay, ZR); W.tbmA.userData.head.rotation.x = t * 3;
    W.crane.visible = W.hook.visible = t > LS[3] - 0.3 && t < LS[4]; if (W.hook.visible) { const y0 = 4.6, y1 = ay + RR; W.hook.position.set(-11.6 + -0.25, (y0 + y1) / 2, ZR); W.hook.scale.set(1, Math.max(0.01, (y0 - y1) / 2.6), 1); }
    W.chips.visible = t > Wt('cuts', 4) - 0.2 && t < LS[6]; if (W.chips.visible) { const rr = rngf(9); for (let i = 0; i < 40; i++) { const f = (t * (0.8 + rr()) + rr()) % 1; m4.compose(v.set(W.tbmA.position.x + 0.1 - f * 0.6, TY - RR * 0.7 + rr() * RR * 1.2 - f * f * 0.3, ZR + (rr() - 0.5) * 0.6), q.identity(), one); W.chips.setMatrixAt(i, m4); } W.chips.instanceMatrix.needsUpdate = true; }
    // service-tunnel machines meet (line 11)
    W.tbmS.forEach((g, i) => { g.visible = t > LS[11] - 0.2 && t < LS[12] + 1.5; const [le, rs] = ext(1); g.position.set(i ? rs - 0.85 : le + 0.85, TY, 0); g.userData.head.rotation.x = meet < 1 ? t * 3 : 0; });
    W.flash.intensity = t > Wt('meet', 11) && t < Wt('sea', 11) + 0.8 ? 10 * (1 - pr(t, Wt('meet', 11), Wt('sea', 11) + 0.8)) : 0; W.flash.position.set(0, TY + 0.3, 0.4);
    W.meetF.forEach(f => { f.visible = t > LS[11] - 0.1 && t < Wt('meet', 11) && xr; f.userData.speed = 1.6; });
    W.cross.forEach((m, i) => { m.visible = t > Wt('cross', 8) - 0.4 + (i % 6) * 0.15; }); W.ducts.forEach(d => { d.visible = t > Wt('ducts', 10) - 0.4; });
    W.ductF.forEach(f => { f.visible = t > Wt('ducts', 10) && t < LS[11]; f.userData.speed = 1.8; });
    // train + air wave (lines 9-10), people walking through a cross passage (line 8)
    const trOn = t > LS[9] - 0.2 && t < LS[11]; W.train.visible = trOn; const tx = lerp(-7.5, 0.6, sm(pr(t, LS[9] - 0.2, Wt('air', 9) + 0.2))) + (t > LS[10] ? 0.6 * pr(t, LS[10], LS[11]) : 0); W.train.position.set(tx, TY - 0.17, ZR);
    W.airF.forEach((f, i) => { f.visible = trOn && t < LS[10] + 0.4; f.position.set(tx + 0.7, 0, 0); f.userData.speed = 2.2; });
    W.people.forEach((p, i) => { p.visible = t > Wt('walk', 8) - 0.5 && t < LS[9]; const k = cl(pr(t, Wt('walk', 8) - 0.5 + i * 0.25, LS[9] - 0.2)); p.position.set(-1.2 + i * 0.12, TY - RR + 0.02, lerp(ZR - 0.15, 0.1, k)); });
    W.qF.visible = t > Wt('wrong', 6) - 0.2 && t < LS[7]; W.qF.userData.speed = 1.2;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { wx: 'storm', cam: [-17, 8.5, 12], cam2: [-15, 8.0, 11], look: [3, 0, -1], fov: 50, shadow: 20, focus: [0, 0, 0] });
    sh(L(1), L(2), { wx: 'storm', cam: [-2.6, 1.6, 5.2], cam2: [-2.0, 1.5, 4.6], look: [-3, 0.4, 1.4], fov: 46, shadow: 8, focus: [-3, 0, 1.4] });
    sh(L(2), Wt('under', 2) - 0.3, { cam: [7, 5.2, 12], cam2: [6, 5.0, 11], look: [0, 0.2, 0], fov: 48, shadow: 16, focus: [0, 0, 0] });
    sh(Wt('under', 2) - 0.3, L(3), { xray: true, cam: [0, 1.0, 22], cam2: [0, -0.4, 20], look: [0, -1.4, 0], fov: 46 });
    sh(L(3), L(4), { xray: true, cam: [-9.6, 1.2, 9], cam2: [-9.8, 0.4, 8.4], look: [-11.4, -0.8, 0], fov: 46, robot: { at: [-13.2, 3.0, ZR], ry: 0.4, anim: 'Idle', seq: [[1.8, 'Yes']] } });
    sh(L(4), L(5), { xray: true, cam: [-6.0, TY + 0.9, 3.6], cam2: [-5.0, TY + 0.85, 3.4], look: [-8.0, TY, ZR - 0.3], look2: [-7.0, TY, ZR - 0.3], fov: 44 });
    sh(L(5), L(6), { xray: true, cam: [-6.8, TY + 0.6, 3.0], cam2: [-6.2, TY + 0.55, 2.8], look: [-4.2, TY - 0.05, ZR - 0.4], fov: 44 });
    sh(L(6), L(7), { xray: true, cam: [-4.4, TY + 1.8, 6.6], cam2: [-4.0, TY + 1.6, 6.0], look: [-2.2, TY, 0], fov: 46 });
    sh(L(7), L(8), { xray: true, cam: [-0.5, TY + 2.2, 5.6], cam2: [-1.0, TY + 2.0, 5.0], look: [-3.2, TY - 0.2, 0], fov: 46 });
    sh(L(8), L(9), { xray: true, cam: [0.4, TY + 2.4, 3.4], cam2: [0.1, TY + 2.2, 3.0], look: [-1.2, TY - 0.3, 0], fov: 46 });
    sh(L(9), L(10), { xray: true, cam: [-2.0, TY + 1.0, 4.2], cam2: [-0.8, TY + 0.9, 4.0], look: [0, TY - 0.1, ZR - 0.3], fov: 46 });
    sh(L(10), L(11), { xray: true, cam: [4.2, TY + 2.4, 4.6], cam2: [3.8, TY + 2.2, 4.2], look: [1.4, TY + 0.2, 0], fov: 46 });
    sh(L(11), L(12), { xray: true, cam: [0, TY + 3.4, 14], cam2: [0, TY + 2.2, 9], look: [0, TY + 0.2, 0], fov: 46 });
    sh(L(12), C.DUR + 1, { xray: true, cam: [0, TY + 3.6, 11.5], cam2: [0, TY + 4.4, 14.5], look: [0, -2.4, 0], fov: 46 });
    return sh.list;
  },
  labels: [['stormy', 0, 'STORMY SEA', 'p'], ['slow', 1, 'SLOW FERRIES', 'p'], ['busiest', 2, 'BUSY SHIPPING LANE', 'n'], ['under', 2, 'GO UNDER THE SEA', 'ok'], ['boring', 3, 'TUNNEL BORING MACHINE', 'n'],
    ['chalky', 4, 'SOFT CHALKY ROCK', 'n'], ['concrete', 5, 'CONCRETE RINGS', 'ok'], ['single', 6, 'ONE TUNNEL = UNSAFE', 'p'], ['three', 7, '3 TUNNELS', 'ok'], ['service', 7, 'SERVICE TUNNEL', 'n'],
    ['cross', 8, 'CROSS PASSAGES', 'ok'], ['wall', 9, 'WALL OF AIR', 'p'], ['ducts', 10, 'AIR DUCTS', 'ok'], ['both', 11, 'FROM BOTH COASTS', 'n'], ['meet', 11, 'THEY MEET!', 'ok'], ['channel', 12, 'CHANNEL TUNNEL', 'ok']],
  pins: [['SEA', [6, -0.6, -1.9]], ['TRAIN TUNNEL', [-5, TY + 0.7, ZR]], ['SERVICE TUNNEL', [4, TY - 0.6, 0]]],
}, AS);
