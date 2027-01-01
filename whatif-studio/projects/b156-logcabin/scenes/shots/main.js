// Log cabin (1 unit = 1 m). Square S=2.5 (log centre lines), log radius RR=0.16, 16 half-courses: even c = logs along x at z=+-S, odd c = logs along z at x=+-S.
// Hero log = front c=2 (notch close-up lines 3-5). Front wall swaps to segmented logs (door + window openings) at line 9. Chinking tubes line 8, roof line 10, stone chimney line 11.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['alps_field', 'farmland_overcast'], tex: ['dry_ground_rocks', 'rock_wall_10'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const S = 2.5, RR = 0.16, NC = 16, Y0 = 0.3, LEN = 5.8, yC = c => Y0 + RR + c * RR, YT = yC(NC - 1) + RR, RH = 2.2, HS = S + 0.6;
const DOOR = [-0.5, 0.5], WIN = [1.0, 1.9];
const segs = c => { const h = []; if (c >= 2 && c <= 10) h.push(DOOR); if (c >= 4 && c <= 8) h.push(WIN); const out = []; let a = -LEN / 2; h.forEach(([x0, x1]) => { out.push([a, x0]); a = x1; }); out.push([a, LEN / 2]); return out; };
const canv = (f, w = 256, h = 256) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), rngf(w * 7 + h)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

reel({
  env: { hdri: 'alps_field', sunI: 2.8, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 60, radius: 330, tint: '#7a7452' },
  build(W) {
    const r = rngf(156);
    const woodT = canv((g, r) => { g.fillStyle = '#c4955c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 220; i++) { g.strokeStyle = ['#a87a44', '#d8ae74', '#8e6436'][i % 3]; g.globalAlpha = 0.5; g.lineWidth = 1 + r() * 2; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 8 - 4, 85, x + r() * 8 - 4, 170, x, 256); g.stroke(); } g.globalAlpha = 0.8; g.fillStyle = '#6a4a2a'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 256, 3, 6, 0, 0, 6.3); g.fill(); } g.globalAlpha = 1; });
    woodT.repeat.set(2, 3);
    const ringT = canv((g, r) => { g.fillStyle = '#d8b07a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a07040'; for (let k = 1; k < 16; k++) { g.lineWidth = 1 + r() * 2; g.beginPath(); g.arc(128, 128, k * 8, 0, 6.3); g.stroke(); } g.strokeStyle = '#5a3a1a'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 124, 0, 6.3); g.stroke(); });
    const barkT = canv((g, r) => { g.fillStyle = '#4a3828'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 160; i++) { g.strokeStyle = i % 2 ? '#2a1e14' : '#6a5440'; g.lineWidth = 2 + r() * 3; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y + 20 + r() * 40); g.stroke(); } });
    const woodM = new THREE.MeshStandardMaterial({ map: woodT, roughness: 0.8 }), endM = new THREE.MeshStandardMaterial({ map: ringT, roughness: 0.85 }), barkM = new THREE.MeshStandardMaterial({ map: barkT, roughness: 0.95 });
    const logMats = [woodM, endM, endM], needle = M(0x2a4a2a, 0.9);
    const mkLog = (len, ax, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(RR, RR, len, 16), logMats); if (ax === 'x') m.rotation.z = Math.PI / 2; else m.rotation.x = Math.PI / 2; m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; W.add(m); return m; };
    // forest
    const pine = (x, z, h) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(W.cyl(0.1 * h / 6, 0.2 * h / 6, h * 0.5, barkM, 0, h * 0.25, 0, 7)); for (let k = 0; k < 3; k++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(h * (0.26 - k * 0.06), h * 0.42, 9), needle); cn.position.y = h * (0.38 + k * 0.2); cn.castShadow = true; g.add(cn); } W.add(g); return g; };
    for (let i = 0; i < 110; i++) { const a = r() * 6.283, d = 12 + r() * 70, inCam = a > 0.15 && a < 1.7; if (inCam && d < 30) continue; pine(Math.cos(a) * d, Math.sin(a) * d, 6 + r() * 7); }
    for (let i = 0; i < 25; i++) { const a = r() * 6.283, d = 9 + r() * 20; W.place(i % 4 ? 'shrub_04' : 'boulder_01', Math.cos(a) * d, Math.sin(a) * d, 0.8 + r(), r() * 6); }
    // felling tree + peeling log (line 1)
    W.fell = pine(7.5, -3.5, 8); W.peel = mkLog(4, 'x', 4, RR, 3.5); W.sleeve = new THREE.Mesh(new THREE.CylinderGeometry(RR + 0.014, RR + 0.014, 4, 16, 1, true), barkM); W.sleeve.rotation.z = Math.PI / 2; W.sleeve.position.set(4, RR, 3.5); W.add(W.sleeve);
    // stones
    W.stones = []; [[-S, -S], [S, -S], [-S, S], [S, S], [0, S], [0, -S], [-S, 0], [S, 0]].forEach(([x, z]) => W.stones.push(W.add(W.box(0.55, Y0, 0.55, W.pbr('rock_wall_10', { rep: 1, tint: '#a8a090' }), x, Y0 / 2, z, 0.06))));
    W.add(W.box(2 * S, 0.06, 2 * S, M(0x6a5a44, 0.9), 0, Y0 - 0.03, 0, 0.01));
    // logs
    W.logs = []; W.front = []; W.frontSeg = [];
    for (let c = 0; c < NC; c++) { const y = yC(c);
      if (c % 2 === 0) { [S, -S].forEach(z => { const m = mkLog(LEN, 'x', 0, y, z); W.logs.push({ m, c, y }); if (z > 0) { W.front.push(m); segs(c).forEach(([a, b]) => { const s = mkLog(b - a, 'x', (a + b) / 2, y, z); s.visible = false; W.frontSeg.push(s); }); } }); }
      else[S, -S].forEach(x => W.logs.push({ m: mkLog(LEN, 'z', x, y, 0), c, y })); }
    W.hero = W.logs.find(l => l.c === 2 && l.m.position.z > 0);
    // notch saddles on the hero log (fresh-cut wood)
    const fresh = new THREE.MeshStandardMaterial({ color: 0xf0d098, roughness: 0.7, side: THREE.DoubleSide });
    W.saddles = [-S, S].map(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(RR + 0.006, RR + 0.006, 0.34, 16, 1, true, Math.PI / 2, Math.PI), fresh); m.rotation.x = Math.PI / 2; W.add(m); m.userData.x = x; return m; });
    W.axe = new THREE.Group(); W.add(W.axe); W.axe.add(W.cyl(0.025, 0.025, 0.75, M(0x8a6a44, 0.7), 0, 0.37, 0, 6)); W.axe.add(W.box(0.05, 0.14, 0.22, M(0x8a8a90, 0.35, 0.8), 0, 0.72, 0.08, 0.01));
    W.chips = W.smoke(-S, yC(2) + 0.9, S, 0.25, 14, 0xe8c890, 7); W.add(W.chips);
    // chinking
    const chinkM = M(0x8a8a6a, 0.95); W.chinks = [];
    for (let c = 0; c < NC - 2; c++) { const y = yC(c) + RR;
      if (c % 2 === 0) { [S, -S].forEach(z => { const iv = z > 0 ? segs(c).flatMap(a => segs(c + 2).map(b => [Math.max(a[0], b[0]), Math.min(a[1], b[1])])).filter(([a, b]) => b - a > 0.05) : [[-S, S]]; iv.forEach(([a, b]) => { a = Math.max(a, -S + RR); b = Math.min(b, S - RR); if (b - a < 0.05) return; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, b - a, 6), chinkM); m.rotation.z = Math.PI / 2; m.position.set((a + b) / 2, y, z + Math.sign(z) * 0.1); W.add(m); m.userData.c = c; W.chinks.push(m); }); }); }
      else[S, -S].forEach(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2 * S - 2 * RR, 6), chinkM); m.rotation.x = Math.PI / 2; m.position.set(x + Math.sign(x) * 0.1, y, 0); W.add(m); m.userData.c = c; W.chinks.push(m); }); }
    // door + window
    W.open = new THREE.Group(); W.add(W.open); const frM = M(0x6a4a2a, 0.7); const yD0 = Y0, yD1 = yC(10) + RR, yW0 = yC(4) - RR, yW1 = yC(8) + RR;
    [[DOOR, yD0, yD1], [WIN, yW0, yW1]].forEach(([[x0, x1], y0, y1]) => { [x0, x1].forEach(x => W.open.add(W.box(0.08, y1 - y0, 0.4, frM, x, (y0 + y1) / 2, S, 0.01))); W.open.add(W.box(x1 - x0 + 0.08, 0.08, 0.4, frM, (x0 + x1) / 2, y1, S, 0.01)); });
    W.open.add(W.box(WIN[1] - WIN[0], 0.08, 0.4, frM, (WIN[0] + WIN[1]) / 2, yW0, S, 0.01)); W.open.add(W.box(0.03, yW1 - yW0, 0.05, frM, (WIN[0] + WIN[1]) / 2, (yW0 + yW1) / 2, S, 0.005));
    W.glassDay = seeThrough(0xcfe0e8, 0.35); W.glassNight = glow(0xffb060, 1.6); W.pane = W.box(WIN[1] - WIN[0], yW1 - yW0, 0.03, W.glassDay, (WIN[0] + WIN[1]) / 2, (yW0 + yW1) / 2, S, 0.005); W.open.add(W.pane);
    W.doorLeaf = W.box(DOOR[1] - DOOR[0] - 0.04, yD1 - yD0 - 0.04, 0.06, M(0x5a3a22, 0.6), 0, (yD0 + yD1) / 2, S + 0.05, 0.01); W.open.add(W.doorLeaf);
    // roof
    W.roof = new THREE.Group(); W.add(W.roof); const plen = Math.hypot(HS, RH), ang = Math.atan2(RH, HS), shM = M(0x3a2e26, 0.85, 0.05);
    W.panels = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, YT + RH / 2 + 0.06, s * HS / 2); g.rotation.x = s * ang; W.roof.add(g); const p = W.box(LEN + 0.7, 0.12, plen, shM, 0, 0, 0, 0.02); p.castShadow = true; g.add(p); for (let k = 0; k < 10; k++) g.add(W.box(LEN + 0.7, 0.03, 0.04, M(0x2a201a, 0.9), 0, 0.07, -plen / 2 + 0.2 + k * plen / 10, 0.005)); return g; });
    const gab = new THREE.Shape(); const gw = S + RR; gab.moveTo(-gw, 0); gab.lineTo(gw, 0); gab.lineTo(0, RH * gw / HS); gab.closePath();
    [-S, S].forEach(x => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(gab, { depth: 0.2, bevelEnabled: false }), woodM); m.rotation.y = Math.PI / 2; m.position.set(x - 0.1, YT, 0); m.castShadow = true; W.roof.add(m); });
    W.snow = W.box(2.2, 0.1, 0.9, M(0xf4f6fa, 0.6), 0.8, 0.11, 0, 0.03); W.panels[1].add(W.snow); W.roofSnow = W.box(LEN + 0.6, 0.06, plen - 0.2, M(0xf4f6fa, 0.6), 0, 0.09, 0, 0.02); W.panels[0].add(W.roofSnow);
    // chimney
    W.chim = new THREE.Group(); W.add(W.chim); const CHH = YT + RH + 0.7; W.chim.add(W.box(0.9, CHH, 1.3, W.pbr('rock_wall_10', { rep: 3, tint: '#b0a898' }), -S - 0.6, CHH / 2, 0, 0.05)); W.chim.add(W.box(1.05, 0.15, 1.45, M(0x6a6460, 0.8), -S - 0.6, CHH, 0, 0.02)); W.chim.traverse(o => { if (o.isMesh) o.castShadow = true; });
    W.chSmoke = W.smoke(-S - 0.6, CHH + 0.3, 0, 0.45, 18, 0xd8d8d8, 56); W.add(W.chSmoke); W.fire = new THREE.PointLight(0xffa050, 0, 9, 1.6); W.fire.position.set(-1.6, 1, 0); W.add(W.fire);
    // weight arrows
    W.wflow = [[-S, -S], [S, -S], [-S, S], [S, S]].map(([x, z]) => W.add(W.flow([[x * 1.08, YT + 0.6, z * 1.08], [x * 1.08, (YT + 0.6) / 2, z * 1.08], [x * 1.08, Y0, z * 1.08]], '#ffd24a', 0.07, 3)));
  },
  update(W, C, t) {
    const { LS } = C, night = !!W.shot?.night;
    // line 1
    const fk = pr(t, LS[1] + 0.2, LS[1] + 1.5); W.fell.visible = t < LS[2]; W.fell.rotation.z = -fk * fk * 1.5;
    const pk = sm(pr(t, LS[1] + 1.2, LS[2] - 0.2)); W.peel.visible = t > LS[1] && t < LS[2]; W.sleeve.visible = W.peel.visible && pk < 0.99; W.sleeve.scale.y = Math.max(0.01, 1 - pk); W.sleeve.position.x = 4 + 2 * pk;
    // stones + logs
    W.stones.forEach((s, k) => { const kk = sm(pr(t, LS[2] + k * 0.08, LS[2] + 0.5 + k * 0.08)); s.visible = kk > 0.01; s.scale.y = Math.max(0.01, kk); });
    const heroOn = t < LS[6];
    W.logs.forEach(l => { let ta; if (l.c <= 1) ta = LS[2] + 0.8 + l.c * 1.2 + (l.m.position.x + l.m.position.z > 0 ? 0 : 0.4); else if (l.c === 2) ta = LS[4] + 0.2; else ta = lerp(LS[6] + 0.2, LS[7] - 0.6, (l.c - 3) / (NC - 4)) + (l.m.position.x + l.m.position.z > 0 ? 0 : 0.15);
      const k = sm(pr(t, ta, ta + 0.5)); l.m.visible = k > 0.01; l.m.position.y = l.y + (1 - k) * 1.3; });
    // hero log: hovers while notched (3), drops (4), jiggles but stays locked (5)
    const h = W.hero.m; let hy = yC(2), hx = 0;
    if (t < LS[6]) { const drop = sm(pr(t, LS[4] + 0.3, LS[4] + 1.6)); hy = lerp(yC(2) + 0.9, yC(2), drop); if (t > LS[5]) { const u = t - LS[5] - 0.3; hx = u > 0 ? 0.05 * Math.sin(u * 16) * Math.exp(-u * 1.4) : 0; } }
    h.visible = t > LS[3]; h.position.set(hx, hy, S);
    const nk = sm(pr(t, LS[3] + 0.4, LS[4] - 0.2)); W.saddles.forEach(m => { m.visible = t > LS[3] && t < LS[6]; m.position.set(m.userData.x + hx, hy - RR, S); m.scale.set(Math.max(0.01, nk), 1, Math.max(0.01, nk)); });
    W.axe.visible = t > LS[3] && t < LS[4]; W.axe.position.set(-S + 0.45, yC(2) + 1.05, S + 0.35); W.axe.rotation.x = -0.4 + 0.9 * Math.abs(Math.sin(t * 5)); W.axe.rotation.y = -0.6;
    W.chips.userData.update(t, t > LS[3] + 0.3 && t < LS[4] ? 1 : 0, 2);
    // chinks
    W.chinks.forEach(m => { m.visible = t > LS[8] + 0.2 + (m.userData.c / (NC - 2)) * 2.4; });
    // openings
    const op = t > LS[9] + 0.4; W.front.forEach(m => { if (m !== h || !heroOn) m.visible = m.visible && !op; }); if (op) h.visible = false; W.frontSeg.forEach(m => m.visible = op);
    const ok = sm(pr(t, LS[9] + 0.4, LS[9] + 1.4)); W.open.visible = ok > 0.01; W.open.scale.setScalar(Math.max(0.01, ok)); W.open.position.set(0, 0, S * (1 - ok));
    W.pane.material = night ? W.glassNight : W.glassDay;
    // roof
    const rk = sm(pr(t, LS[10] + 0.1, LS[10] + 1.3)); W.roof.visible = rk > 0.01; W.roof.position.y = (1 - rk) * 4;
    const plen = Math.hypot(HS, RH), su = pr(t, LS[10] + 1.5, LS[11] - 0.2); W.snow.visible = t > LS[10] && su < 0.98; W.snow.position.z = lerp(-plen / 2 + 0.6, plen / 2 + 0.9, su * su); W.snow.position.y = 0.11 - Math.max(0, W.snow.position.z - plen / 2) * 1.5;
    W.roofSnow.visible = t > LS[11];
    // chimney + fire
    const ck = sm(pr(t, LS[11], LS[11] + 1.0)); W.chim.visible = ck > 0.01; W.chim.scale.y = Math.max(0.01, ck); W.fire.intensity = t > LS[11] ? (night ? 14 : 4) : 0; W.chSmoke.userData.update(t, t > LS[11] + 0.8 ? 1 : 0, 1.2);
    W.wflow.forEach(f => { f.visible = t > LS[7] && t < LS[8]; f.userData.speed = 1.5; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    const c0 = [3, 1.6, 11], l0 = [0, 1.4, 2], a0 = inView(c0, l0, 3.8, 0, 0.45);
    sh(0, L(1), { cam: c0, cam2: [3.4, 1.65, 11.4], look: l0, fov: 60, shadow: 25, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.2, 'No']] } });
    sh(L(1), L(2), { cam: [5.2, 1.5, 8.5], cam2: [5.1, 1.45, 8.1], look: [5.2, 1.2, 0], fov: 58, shadow: 25 });
    sh(L(2), L(3), { cam: [6, 3.5, 8], cam2: [5.6, 3.4, 7.6], look: [0, 0.3, 0], fov: 58, shadow: 15 });
    sh(L(3), L(4), { cam: [-1.3, 1.15, 4.4], cam2: [-1.45, 1.12, 4.25], look: [-2.4, 1.6, 2.5], fov: 52, shadow: 8 });
    sh(L(4), L(5), { cam: [-0.8, 1.4, 4.9], cam2: [-1, 1.35, 4.7], look: [-2.4, 0.8, 2.5], fov: 52, shadow: 8 });
    sh(L(5), L(6), { cam: [-1.5, 1.15, 4.1], cam2: [-1.6, 1.1, 3.95], look: [-2.5, 0.72, 2.5], fov: 50, shadow: 8 });
    sh(L(6), L(7), { cam: [7, 4, 8], cam2: [7.6, 4.6, 8.6], look: [0, 1.5, 0], fov: 58, shadow: 15 });
    sh(L(7), L(8), { cam: [6.2, 2.6, 7.2], cam2: [5.9, 2.5, 6.9], look: [0, 1.6, 0], fov: 58, shadow: 15 });
    sh(L(8), L(9), { cam: [2.2, 1.5, 5.0], cam2: [2, 1.45, 4.8], look: [0, 1.3, 2.5], fov: 56, shadow: 10 });
    sh(L(9), L(10), { cam: [3, 1.7, 8.2], cam2: [2.8, 1.65, 7.9], look: [0.4, 1.4, 2.5], fov: 58, shadow: 15 });
    sh(L(10), L(11), { cam: [8, 3.4, 9.5], cam2: [7.6, 3.3, 9.1], look: [0, 3.4, 0], fov: 58, shadow: 20 });
    sh(L(11), L(12), { cam: [5, 2.2, 9.5], cam2: [4.6, 2.15, 9.1], look: [-1, 2.4, 0], fov: 60, shadow: 20, night: true });
    const cF = [3.5, 1.6, 9.2], lF = [0, 1.7, 2.5], aF = inView(cF, lF, 3.8, 0, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [3.8, 1.65, 9.6], look: lF, fov: 62, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['nails', 0, 'A CABIN WITH NO NAILS', 'n'], ['bark', 1, 'STRAIGHT, PEELED LOGS', 'n'], ['square', 2, 'FOUR LOGS ON STONES', 'n'], ['notch', 3, 'A CURVED NOTCH', 'n'], ['crossing', 4, 'THE NEXT LOG CROSSES', 'n'],
    ['locks', 5, "LOCKED, IT CAN'T SLIDE", 'ok'], ['walls', 6, 'THE WALLS RISE', 'n'], ['weight', 7, 'WEIGHT PRESSES IT TIGHT', 'n'], ['moss', 8, 'MOSS AND CLAY IN THE GAPS', 'n'], ['door', 9, 'DOOR AND WINDOWS', 'n'],
    ['roof', 10, 'A STEEP ROOF SHEDS SNOW', 'n'], ['fireplace', 11, 'A STONE FIREPLACE', 'ok'], ['cabin', 12, 'LOG CABIN', 'ok']],
  pins: [],
}, AS);
