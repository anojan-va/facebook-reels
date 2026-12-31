// Mars rover landing — Mars surface around origin (landing spot), custom butterscotch dome. Capsule path in the sky, sky crane, rover.
// Space lab at V (x-ray): big Mars + capsule (line 0), Earth/Mars + slow signal (line 1).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['dry_ground_rocks', 'rock_wall_10', 'mud_cracked_dry_03'], mod: ['rock_07', 'boulder_01'] });
const V = [0, 0, -700], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const path = (keys, t) => { if (t <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const k = (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]); return keys[i].slice(1).map((v, j) => lerp(keys[i - 1][j + 1], v, k)); } return keys[keys.length - 1].slice(1); };
const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; return m; };
const glowM = (c, o = 0.6) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending });

function capsule(W) {
  const g = new THREE.Group(), shellM = new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.5, metalness: 0.2 });
  const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.25, 2.6, 40), shellM); bs.position.y = 1.3; bs.castShadow = true; g.add(bs);
  g.add(add(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.7, 32), shellM), 0, 2.95, 0));
  return g;
}
function shield() { const m = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 0.6, 0.8, 40), new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.8 })); m.geometry.translate(0, -0.4, 0); m.castShadow = true; return m; }

reel({
  env: { hdri: 'goegap', sunI: 3.2, envI: 0.9, skyRadius: 330, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 40, radius: 700, tint: '#c8724a' },
  build(W) {
    const r = rngf(106);
    // butterscotch dome
    const dg = new THREE.SphereGeometry(318, 48, 24), cols = [], pos = dg.attributes.position, c1 = new THREE.Color('#e0b080'), c2 = new THREE.Color('#9a6a4a'), cc = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const y = Math.max(0, pos.getY(i) / 318); cc.copy(c1).lerp(c2, Math.pow(y, 0.6)); cols.push(cc.r, cc.g, cc.b); } dg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    W.dome = new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })); W.dome.userData.noAO = true; W.add(W.dome);
    const sun = W.sph(6, new THREE.MeshBasicMaterial({ color: 0xfff4e0 }), 160, 210, -200); W.add(sun);
    // mesas
    const rm = W.pbr('rock_wall_10', { rep: 6, tint: '#b86a44' });
    [[-220, -120, 40, 30], [180, -200, 60, 24], [-120, 230, 50, 20], [240, 90, 35, 34], [-260, 60, 30, 18]].forEach(([x, z, rr, h]) => { W.add(W.cyl(rr * 0.8, rr, h, rm, x, h / 2, z, 9)); });
    // rocks with hazard clusters
    W.haz = [[-28, 18], [24, -22], [34, 28], [-20, -34], [8, 42], [-44, -4]];
    W.haz.forEach(([x, z]) => { for (let i = 0; i < 6; i++) W.place(i % 2 ? 'rock_07' : 'boulder_01', x + (r() - 0.5) * 12, z + (r() - 0.5) * 12, 1.2 + r() * 2.2, r() * 6); });
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = 14 + r() * 120; W.place(i % 2 ? 'rock_07' : 'boulder_01', Math.cos(a) * d, Math.sin(a) * d, 0.4 + r() * 1.2, r() * 6); }
    // hazard overlay
    W.ov = new THREE.Group(); W.add(W.ov);
    W.haz.forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0.45, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.4, z); W.ov.add(m); });
    W.safe = new THREE.Mesh(new THREE.RingGeometry(5, 6.5, 48), new THREE.MeshBasicMaterial({ color: 0x3aff6a, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })); W.safe.rotation.x = -Math.PI / 2; W.safe.position.y = 0.45; W.ov.add(W.safe);
    const gh = new THREE.GridHelper(160, 32, 0x7ad8ff, 0x7ad8ff); gh.material.transparent = true; gh.material.opacity = 0.35; gh.position.y = 0.35; W.ov.add(gh);
    // capsule, shield, glow, chute
    W.cap = capsule(W); W.add(W.cap); W.hs = shield(); W.add(W.hs);
    W.glow = new THREE.Group(); W.cap.add(W.glow); const gl = W.sph(1, glowM(0xff7a2a, 0.75), 0, -0.6, 0); gl.scale.set(2.6, 1, 2.6); W.glow.add(gl); const gl2 = W.sph(1, glowM(0xffd07a, 0.9), 0, -0.7, 0); gl2.scale.set(2.5, 0.6, 2.5); W.glow.add(gl2);
    const tr = new THREE.Mesh(new THREE.ConeGeometry(3.2, 26, 32, 1, true), glowM(0xff8a3a, 0.35)); tr.position.y = 12; tr.rotation.x = Math.PI; W.glow.add(tr); W.glowL = new THREE.PointLight(0xff8a3a, 0, 40, 2); W.glow.add(W.glowL);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 32; const cx = cv.getContext('2d'); for (let i = 0; i < 16; i++) { cx.fillStyle = i % 2 ? '#f4f0e8' : '#e8642a'; cx.fillRect(i * 16, 0, 16, 32); }
    const ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace;
    W.chute = new THREE.Group(); W.add(W.chute); const can = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2.6), new THREE.MeshStandardMaterial({ map: ct, side: THREE.DoubleSide, roughness: 0.7 })); can.position.y = 14; can.castShadow = true; W.chute.add(can);
    const rim = 10 * Math.sin(Math.PI / 2.6), ry = 14 + 10 * Math.cos(Math.PI / 2.6); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; W.chute.add(W.line([Math.cos(a) * rim, ry, Math.sin(a) * rim], [0, 3.3, 0], 0.03, W.mat.white)); }
    // descent stage + rover
    W.dstage = new THREE.Group(); W.add(W.dstage); const sm_ = new THREE.MeshStandardMaterial({ color: 0xc8c8c4, metalness: 0.5, roughness: 0.4 });
    W.dstage.add(add(new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.6, 8), sm_), 0, 0, 0));
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { W.dstage.add(W.sph(0.55, new THREE.MeshStandardMaterial({ color: 0xe8e0c8, metalness: 0.6, roughness: 0.3 }), a * 1.1, 0.6, b * 1.1)); W.dstage.add(add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.32, 0.6, 12), W.mat.dark), a * 2.3, -0.3, b * 0.9)); });
    W.fl = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.35, 3, 16, 1, true), glowM(0xffb060, 0.8)); f.geometry.translate(0, 1.5, 0); f.geometry.rotateX(Math.PI); f.position.set(a * 2.3, -0.6, b * 0.9); W.dstage.add(f); return f; });
    W.rover = new THREE.Group(); W.add(W.rover); const rw = new THREE.MeshStandardMaterial({ color: 0xece8e0, roughness: 0.5, metalness: 0.2 });
    W.rover.add(add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 1.8), rw), 0, 1.3, 0));
    W.rover.add(add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 1.7), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, metalness: 0.6, roughness: 0.4 })), 0, 1.74, 0));
    W.rover.add(W.cyl(0.06, 0.06, 1.4, W.mat.steel, 0.9, 2.4, 0.6, 10)); W.rover.add(add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.35), rw), 0.95, 3.2, 0.6));
    [-1, 1].forEach(s => W.rover.add(W.sph(0.07, W.mat.black, 1.21, 3.22, 0.6 + s * 0.1)));
    { const rtg = W.cyl(0.35, 0.35, 0.9, W.mat.dark, -1.5, 1.6, 0, 16); rtg.rotation.z = 0.6; W.rover.add(rtg); }
    [-1, 0, 1].forEach(i => [-1, 1].forEach(s => { const wh = W.cyl(0.32, 0.32, 0.3, W.mat.dark, i * 1.05, 0.32, s * 1.05, 20); wh.rotation.x = Math.PI / 2; W.rover.add(wh); W.rover.add(W.line([i * 1.05, 0.32, s * 1.05], [i * 0.4, 1.1, s * 0.85], 0.05, W.mat.steel)); }));
    W.cab = [[0.8, 0.7], [-0.8, 0.7], [0, -0.8]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), W.mat.white); m.geometry.translate(0, -0.5, 0); m.userData.o = [x, z]; W.add(m); return m; });
    // dust (touchdown) and crash
    const dm = new THREE.MeshStandardMaterial({ color: 0xc89470, transparent: true, opacity: 0.16, depthWrite: false, roughness: 1 });
    W.dust = [...Array(36)].map((_, i) => { const m = W.sph(1, dm, 0, 0, 0); m.userData.a = i / 36 * 6.28 + r() * 0.2; m.userData.s = 1 + r(); W.add(m); return m; });
    W.crash = new THREE.Group(); W.crash.position.set(200, 0, -10); W.add(W.crash); W.cd = [...Array(20)].map(() => { const m = W.sph(1, dm.clone(), (r() - 0.5) * 8, r() * 4, (r() - 0.5) * 8); W.crash.add(m); return m; }); W.fire = W.sph(4, glowM(0xff7a2a, 0.8), 0, 2, 0); W.crash.add(W.fire);
    // space lab
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    const sp = []; for (let i = 0; i < 2500; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(300 + r() * 100); sp.push(v.x, v.y, v.z); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); const st = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false })); st.frustumCulled = false; LB.add(st);
    const marsM = W.pbr('mud_cracked_dry_03', { rep: 3, tint: '#c8603a' });
    W.mars = W.sph(40, marsM, 0, -10, -90); LB.add(W.mars); W.marsAtm = W.sph(41.5, glowM(0xffa070, 0.18), 0, -10, -90); LB.add(W.marsAtm);
    W.lcap = capsule(W); W.lcap.add(shield()); W.lcap.scale.setScalar(0.8); LB.add(W.lcap);
    W.earth = W.sph(4, new THREE.MeshStandardMaterial({ color: 0x2a6ac8, roughness: 0.4 }), -28, 0, 30); LB.add(W.earth); const cl = W.sph(4.15, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 1 }), -28, 0, 30); LB.add(cl); W.cl = cl;
    for (let i = 0; i < 5; i++) { const pch = W.sph(1.4, new THREE.MeshStandardMaterial({ color: 0x4a9a4a, roughness: 0.8 }), 0, 0, 0); const a = i * 1.3, b = (i % 3 - 1) * 0.7; pch.position.set(-28 + Math.cos(a) * Math.cos(b) * 3.2, Math.sin(b) * 3.2, 30 + Math.sin(a) * Math.cos(b) * 3.2); pch.scale.setScalar(1); W.earth.add(pch); pch.position.sub(W.earth.position); }
    W.mmars = W.sph(3, new THREE.MeshStandardMaterial({ color: 0xc8603a, roughness: 0.8 }), 28, 0, 30); LB.add(W.mmars);
    W.sig = W.add(W.flow([[V[0] - 23, V[1] + 1, V[2] + 30], [V[0], V[1] + 4, V[2] + 30], [V[0] + 24, V[1] + 1, V[2] + 30]], '#7ad8ff', 0.12, 8));
    W.pulse = W.sph(0.6, new THREE.MeshBasicMaterial({ color: 0x9ae8ff }), 0, 0, 0); LB.add(W.pulse);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray;
    W.lab.visible = xr; W.dome.visible = !xr;
    // space lab
    W.mars.visible = W.marsAtm.visible = W.lcap.visible = t < LS[1]; W.earth.visible = W.cl.visible = W.mmars.visible = W.pulse.visible = t >= LS[1] - 0.1;
    W.mars.rotation.y = t * 0.02; const k0 = pr(t, 0, LS[1]); W.lcap.position.set(lerp(-2, 4, k0), lerp(4, -2, k0), lerp(26, -10, k0)); W.lcap.rotation.set(-0.9, 0, 0.3);
    W.sig.visible = xr && t > LS[1]; W.sig.userData.speed = 0.6; const kp = pr(t, LS[1] + 0.3, LS[2] - 0.2); W.pulse.position.set(lerp(-23, 24, kp), 1 + Math.sin(kp * Math.PI) * 3, 30);
    // capsule path
    const cp = path([[LS[2], -170, 236], [LS[3], -125, 196], [LS[4], -102, 176], [LS[4] + 1.5, -95, 170], [LS[5], -84, 160], [LS[6], -68, 142], [LS[7], -52, 120], [LS[7] + 5, -36, 96], [LS[9], -26, 80]], t);
    W.cap.visible = t > LS[2] - 0.2 && t < LS[10]; W.cap.position.set(cp[0], cp[1], 0);
    const entry = t < LS[4] + 0.5; W.cap.rotation.z = entry ? 0.78 : lerp(0.78, 0, sm(pr(t, LS[4], LS[4] + 2)));
    const gk = t < LS[2] ? 0 : t < LS[4] ? Math.min(1, pr(t, LS[2], LS[2] + 1.5)) : 1 - pr(t, LS[4], LS[4] + 1); W.glow.visible = gk > 0.01; W.glow.scale.setScalar(Math.max(0.01, gk) * (1 + 0.05 * Math.sin(t * 30))); W.glowL.intensity = 30 * gk;
    // heat shield
    const td = Wt('drops', 5); if (t < td) { W.hs.position.copy(W.cap.position); W.hs.rotation.copy(W.cap.rotation); } else { const d = t - td, c0 = path([[0, -84, 160], [1, -84, 160]], 0); const at = path([[LS[5], -84, 160], [LS[6], -68, 142]], td); W.hs.position.set(at[0] + d * 2, at[1] - 3 * d - 4.5 * d * d, 0); W.hs.rotation.set(d * 0.7, 0, d * 0.4); }
    W.hs.visible = W.cap.visible && W.hs.position.y > -2;
    // chute
    const tp = Wt('pops', 4), ck = eo(pr(t, tp, tp + 0.9)); W.chute.visible = t > tp && t < LS[10]; W.chute.position.set(W.cap.position.x, W.cap.position.y, 0); W.chute.scale.set(Math.max(0.05, ck), Math.max(0.2, ck), Math.max(0.05, ck));
    // stage + rover
    const spth = path([[LS[7], -52, 119], [LS[7] + 2.5, -16, 46], [LS[8], -6, 32], [LS[8] + 1.6, 0, 24], [LS[11], 0, 24], [LS[11] + 0.4, 0, 27], [LS[11] + 2.6, 90, 62], [LS[11] + 4.6, 200, 1]], t);
    W.dstage.visible = t > LS[7] && t < LS[11] + 4.6; W.dstage.position.set(spth[0], spth[1], 0); W.dstage.rotation.z = t > LS[11] + 0.4 ? -Math.min(0.9, (t - LS[11] - 0.4) * 0.4) : 0;
    const fOn = t > LS[7] + 0.2 && t < LS[11] + 4.6; W.fl.forEach(f => { f.visible = fOn; f.scale.set(1, 0.85 + 0.3 * Math.sin(t * 40 + f.position.x), 1); });
    const drop = sm(pr(t, LS[9] + 0.4, LS[10] + 0.4)); const ry0 = t < LS[7] ? W.cap.position.y + 0.2 : spth[1] - 2.8; const roverY = t > LS[10] + 0.4 ? 0 : lerp(ry0, 0, drop);
    W.rover.visible = t > LS[7] && t < LS[10] + 20; W.rover.position.set(t > LS[10] + 0.4 ? 0 : spth[0], roverY, 0);
    const cut = Wt('cut', 10) + 0.1, cOn = t > LS[9] + 0.2 && t < cut; W.cab.forEach(m => { m.visible = cOn; m.position.set(spth[0] + m.userData.o[0], spth[1] - 0.3, m.userData.o[1]); m.scale.y = Math.max(0.01, spth[1] - 0.3 - (roverY + 1.75)); });
    // dust under hover
    const dOn = t > LS[8] && t < LS[11] + 1.5 && W.shot.cam[1] > 5; W.dust.forEach((m, i) => { m.visible = dOn; const a = m.userData.a + t * 0.3, rr = 4 + ((t * 3 + i) % 8); m.position.set(Math.cos(a) * (rr + 3), 0.2 + m.userData.s * 0.2, Math.sin(a) * (rr + 3)); m.scale.setScalar(m.userData.s * (0.3 + rr * 0.07)); });
    // crash
    const tc = LS[11] + 4.6, ck2 = pr(t, tc, tc + 3); W.crash.visible = t > tc; W.fire.scale.setScalar(Math.max(0.01, 1 - ck2 * 1.2)); W.cd.forEach((m, i) => { m.scale.setScalar(2 + ck2 * 6); m.material.opacity = 0.5 * (1 - ck2 * 0.6); m.position.y = 2 + ck2 * (4 + i % 5 * 2); });
    // overlay
    W.ov.visible = t > LS[6] - 0.2 && t < LS[7]; W.safe.visible = t > Wt('safe', 6); W.safe.scale.setScalar(1 + 0.08 * Math.sin(t * 6));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const lab = (c, l, fov = 50, ex = {}) => ({ cam: [V[0] + c[0], V[1] + c[1], V[2] + c[2]], cam2: [V[0] + c[0] + 1, V[1] + c[1] + 0.5, V[2] + c[2] - 2], look: [V[0] + l[0], V[1] + l[1], V[2] + l[2]], fov, shadow: 40, focus: [V[0] + l[0], V[1] + l[1], V[2] + l[2]], xray: true, ...ex });
    sh(0, L(1), lab([4, 8, 40], [0, -6, -40], 50));
    const a1 = [V[0] - 28, V[1] + 4, V[2] + 30], l1 = [V[0] + 28, V[1], V[2] + 30], c1 = rob(a1, l1, 9, 2.6);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] - 1, c1[1] + 0.5, c1[2] + 2], look: [V[0] + 4, V[1] + 3, V[2] + 30], fov: 52, shadow: 40, focus: a1, xray: true, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [-140, 226, 40], cam2: [-110, 196, 40], look: [-160, 228, 0], look2: [-122, 192, 0], fov: 52, shadow: 60, focus: [-140, 214, 0] });
    sh(L(3), L(4), { cam: [-108, 188, 14], cam2: [-96, 178, 14], look: [-122, 194, 0], look2: [-102, 176, 0], fov: 50, shadow: 40, focus: [-112, 184, 0] });
    sh(L(4), L(5), { cam: [-80, 168, 34], cam2: [-74, 164, 36], look: [-98, 178, 0], look2: [-86, 168, 0], fov: 56, shadow: 60, focus: [-90, 170, 0] });
    sh(L(5), L(6), { cam: [-66, 150, 20], cam2: [-60, 140, 22], look: [-82, 150, 0], look2: [-72, 136, 0], fov: 56, shadow: 60, focus: [-78, 150, 0] });
    sh(L(6), L(7), { cam: [-56, 150, 8], cam2: [-46, 130, 6], look: [0, 0, 0], fov: 54, shadow: 120, focus: [0, 0, 0] });
    sh(L(7), L(8), { cam: [-20, 100, 30], cam2: [-10, 70, 30], look: [-46, 108, 0], look2: [-16, 46, 0], fov: 56, shadow: 80, focus: [-30, 70, 0] });
    sh(L(8), L(9), { cam: [10, 8, 26], cam2: [12, 10, 24], look: [0, 18, 0], fov: 56, shadow: 50, focus: [0, 20, 0] });
    sh(L(9), L(10), { cam: [8, 16, 14], cam2: [10, 12, 15], look: [0, 16, 0], look2: [0, 6, 0], fov: 56, shadow: 40, focus: [0, 12, 0] });
    sh(L(10), L(11), { cam: [7, 3, 9], cam2: [8, 3.5, 10], look: [0, 4, 0], fov: 56, shadow: 30, focus: [0, 2, 0] });
    sh(L(11), L(12), { cam: [-14, 5, 30], cam2: [-10, 4, 32], look: [0, 18, 0], look2: [150, 10, -10], fov: 58, shadow: 80, focus: [0, 4, 0] });
    const aF = [-3.6, 0, 3], lF = [1, 1.4, -1.4], cF = rob(aF, lF, 8.5, 2.2);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 0.6, cF[1] + 0.2, cF[2] + 0.6], look: [0, 1.4, -1], fov: 54, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['itself', 0, 'LANDS ALL BY ITSELF', 'n'], ['signals', 1, 'SIGNALS TAKE TOO LONG', 'p'], ['twenty', 2, '20,000 KM/H', 'p'], ['shield', 3, 'HEAT SHIELD', 'n'], ['parachute', 4, 'PARACHUTE OPENS', 'ok'],
    ['cameras', 5, 'CAMERAS LOOK DOWN', 'n'], ['safe', 6, 'SAFE SPOT FOUND', 'ok'], ['rockets', 7, 'ROCKETS FIRE', 'n'], ['hover', 8, 'HOVER AT 20 M', 'n'], ['crane', 9, 'SKY CRANE', 'n'],
    ['cut', 10, 'CABLES CUT', 'ok'], ['safe', 11, 'ROVER SAFE', 'ok'], ['rover', 12, 'MARS ROVER', 'ok']],
  pins: [],
}, AS);
