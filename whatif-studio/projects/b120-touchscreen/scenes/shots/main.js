// Giant touchscreen model on a table (3 x 5 m). Layers: display (bottom), wire grid (rows along x, columns along z), glass (top).
// Exploded view lines 2-8. Charge dots at every crossing dim near the finger. Finger / glove / pencil are big props descending from above.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['weathered_brown_planks', 'brown_planks_05', 'stone_tiles_02', 'clay_plaster', 'corrugated_iron_02'], mod: ['potted_plant_02', 'wooden_crate_01'] });
const PW = 3, PD = 5, TY = 0.62, NX = 8, NZ = 13;

reel({
  env: { hdri: 'dry_meadow', sunI: 2.2, envI: 1.1, skyRadius: 120, skyHeight: 6 }, ground: { tex: 'stone_tiles_02', rep: 3, radius: 120, tint: '#8a8680' },
  build(W) {
    W.add(W.box(PW + 0.6, TY - 0.02, PD + 0.6, W.pbr('brown_planks_05', { rep: 1, tint: '#6a4a32' }), 0, (TY - 0.02) / 2, 0, 0.03));
    // display with a canvas picture
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 640; const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#2a4aa8'); gr.addColorStop(1, '#8a3ab0'); g.fillStyle = gr; g.fillRect(0, 0, 384, 640);
    const cols = ['#ff5a5a', '#ffb83a', '#4ad86a', '#3ab8ff', '#ff6ad8', '#ffffff', '#6a5aff', '#2ad8c8'];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { g.fillStyle = cols[(r * 4 + c) % 8]; const x = 30 + c * 88, y = 90 + r * 100; g.beginPath(); g.roundRect(x, y, 64, 64, 16); g.fill(); }
    g.fillStyle = '#ffffff'; g.font = 'bold 44px sans-serif'; g.fillText('10:09', 130, 60);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    W.dispMat = new THREE.MeshStandardMaterial({ color: 0x050505, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0, roughness: 0.3 });
    W.disp = W.box(PW, 0.06, PD, W.dispMat, 0, TY + 0.03, 0, 0.01); W.disp.material = W.dispMat; W.add(W.disp);
    W.dispOff = W.box(PW, 0.06, PD, M(0x0a0a0c, 0.2, 0.3), 0, TY + 0.031, 0, 0.01); W.add(W.dispOff);
    // wire grid
    W.grid = new THREE.Group(); W.add(W.grid); const wr = glow(0xffc04a, 1.2), wc = glow(0x5ac8ff, 1.2);
    W.rows = [], W.cols = [];
    for (let i = 0; i < NZ; i++) { const z = -PD / 2 + 0.2 + i * (PD - 0.4) / (NZ - 1); const m = W.box(PW - 0.2, 0.012, 0.012, wr, 0, 0, z, 0.001); W.grid.add(m); W.rows.push(m); }
    for (let i = 0; i < NX; i++) { const x = -PW / 2 + 0.2 + i * (PW - 0.4) / (NX - 1); const m = W.box(0.012, 0.012, PD - 0.2, wc, x, 0.014, 0, 0.001); W.grid.add(m); W.cols.push(m); }
    W.pts = []; for (let i = 0; i < NZ; i++) for (let j = 0; j < NX; j++) W.pts.push([-PW / 2 + 0.2 + j * (PW - 0.4) / (NX - 1), -PD / 2 + 0.2 + i * (PD - 0.4) / (NZ - 1)]);
    W.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), W.pts.length);
    const m4 = new THREE.Matrix4(); W.pts.forEach(([x, z], k) => { m4.makeTranslation(x, 0.03, z); W.dots.setMatrixAt(k, m4); W.dots.setColorAt(k, new THREE.Color(0x000000)); }); W.grid.add(W.dots);
    W.gridSheet = W.box(PW, 0.004, PD, seeThrough(0xd8eeff, 0.06), 0, -0.01, 0, 0.001); W.grid.add(W.gridSheet);
    // glass
    W.glass = W.box(PW + 0.04, 0.05, PD + 0.04, seeThrough(0xcfe8f0, 0.22), 0, 0, 0, 0.02); W.add(W.glass);
    W.glassEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(PW + 0.04, 0.05, PD + 0.04)), new THREE.LineBasicMaterial({ color: 0xe8f8ff })); W.glass.add(W.glassEdge);
    // chip at the edge + scan bar
    W.chip = W.box(0.35, 0.06, 0.35, M(0x1a1a1a, 0.3, 0.4), PW / 2 + 0.15, TY + 0.03, PD / 2 + 0.05, 0.01); W.add(W.chip);
    W.chipGlow = W.box(0.2, 0.01, 0.2, glow(0x3ac8ff, 2), PW / 2 + 0.15, TY + 0.065, PD / 2 + 0.05, 0.002); W.add(W.chipGlow);
    W.scan = W.box(PW, 0.02, 0.05, glow(0x7affb0, 2.5), 0, 0, 0, 0.002); W.add(W.scan);
    // finger(s): skin capsules from above
    const skin = M(0xe0a888, 0.55, 0, { sheen: 0.5 });
    const mkF = () => { const f = new THREE.Group(); const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.4, 8, 20), skin); c.position.y = 0.86; f.add(c); const nail = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), M(0xf0d0c0, 0.25)); nail.scale.set(1, 0.3, 1.2); nail.position.set(0, 0.35, 0.1); f.add(nail); f.rotation.x = -0.35; W.add(f); f.traverse(m => { if (m.isMesh) m.castShadow = true; }); return f; };
    W.f1 = mkF(); W.f2 = mkF();
    W.glove = new THREE.Group(); const gc = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.4, 8, 20), M(0x3a3a4a, 0.95)); gc.position.y = 0.92; W.glove.add(gc); W.glove.rotation.x = -0.35; W.add(W.glove);
    W.pencil = new THREE.Group(); W.pencil.add(W.cyl(0.09, 0.09, 1.8, M(0xf2c030, 0.5), 0, 1.2, 0, 6)); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 6), M(0xe8d0a8, 0.7)); tip.rotation.x = Math.PI; tip.position.y = 0.15; W.pencil.add(tip); W.pencil.rotation.x = -0.3; W.add(W.pencil);
    W.bodyCharge = [...Array(6)].map((_, i) => { const s = W.sph(0.05, glow(0xffe07a, 2), 0, 0, 0); W.add(s); return s; });
    W.zoomArrows = [-1, 1].map(s => W.add(W.flow([[0.4 + s * 0.1, 0, 0.6 + s * 0.1], [0.4 + s * 0.7, 0, 0.6 + s * 0.7]], '#ffffff', 0.025, 0.2)));
    W.place('potted_plant_02', -3, -3, 1.2, 0, 0); W.place('wooden_crate_01', 3.2, -2.6, 1, 0.5, 0);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    // explode lines 2..9
    const ex = sm(pr(t, LS[2] - 0.2, LS[2] + 1.2)) * (1 - sm(pr(t, LS[9] + 0.5, LS[10] + 0.6)));
    const yD = TY + 0.03, yG = TY + 0.09 + ex * 0.7, yS = TY + 0.13 + ex * 1.5;
    W.glass.visible = t > LS[1] - 0.2; W.glass.position.y = t < LS[1] ? 4 : lerp(3, yS, eo(pr(t, LS[1] - 0.2, LS[1] + 1))); if (t > LS[1] + 1) W.glass.position.y = yS;
    W.grid.visible = t > LS[2]; W.grid.position.y = yG;
    const gk = pr(t, LS[2] + 0.3, LS[3] + 2.5); W.rows.forEach((m, i) => m.visible = gk > 0.5 * i / NZ && (t < LS[3] || true)); W.cols.forEach((m, i) => m.visible = t > LS[3] + 0.3 + i * 0.12);
    if (t < LS[3]) W.cols.forEach(m => m.visible = false);
    const disp = t > LS[10] - 0.2; W.disp.visible = disp; W.dispOff.visible = !disp; W.dispMat.emissiveIntensity = disp ? 2.4 * sm(pr(t, LS[10], LS[10] + 1)) : 0;
    W.disp.position.y = yD; W.dispOff.position.y = yD;
    // finger positions
    const F1 = [0.4, 0.6], F2 = [-0.6, -0.9], yTop = yS + 0.03;
    const down = (a, b) => { const d = sm(pr(t, a, a + 1)) * (1 - sm(pr(t, b - 0.8, b))); return d; };
    let d1 = 0, d2 = 0, spread = 0;
    if (t > LS[6] && t < LS[9]) d1 = down(LS[6] + 0.5, LS[9]);
    if (t > LS[9] && t < LS[10]) { d1 = d2 = down(LS[9], LS[10]); spread = sm(pr(t, LS[9] + 1.2, LS[10] - 0.8)); }
    if (t > LS[11] + 2.6 && t < LS[12]) d1 = down(LS[11] + 2.6, LS[12] + 0.5);
    if (t > LS[12]) d1 = 0;
    const fX = t > LS[9] && t < LS[10] ? 0.4 + spread * 0.5 : F1[0], fZ = t > LS[9] && t < LS[10] ? 0.6 + spread * 0.5 : F1[1];
    const f2X = 0.4 - 0.3 - spread * 0.5, f2Z = 0.6 - 0.3 - spread * 0.5;
    W.f1.position.set(fX, yTop + (1 - d1) * 2.5, fZ); W.f1.visible = d1 > 0.01; W.f2.position.set(f2X, yTop + (1 - d2) * 2.5, f2Z); W.f2.visible = d2 > 0.01;
    const dg = t > LS[11] && t < LS[11] + 1.6 ? down(LS[11], LS[11] + 1.6) : 0, dp = t > LS[11] + 1.3 && t < LS[11] + 2.9 ? down(LS[11] + 1.3, LS[11] + 2.9) : 0;
    W.glove.visible = dg > 0.01; W.glove.position.set(F1[0], yTop + (1 - dg) * 2.5, F1[1]); W.pencil.visible = dp > 0.01; W.pencil.position.set(F1[0], yTop + (1 - dp) * 2.5, F1[1]);
    // body charge dots on line 5 float around the finger
    W.bodyCharge.forEach((s, i) => { s.visible = t > LS[5] && t < LS[6] + 1; const a = t * 1.5 + i; s.position.set(0.4 + Math.cos(a) * 0.35, yS + 1.2 + (i % 3) * 0.35, 0.6 + Math.sin(a) * 0.35); });
    if (t > LS[5] && t < LS[6]) { W.f1.visible = true; W.f1.position.set(0.4, yS + 0.6, 0.6); }
    // charge dots
    const charged = sm(pr(t, LS[4], LS[4] + 1.5)), col = new THREE.Color(), touchK = Math.max(d1 > 0.85 ? 1 : 0, 0), f2K = d2 > 0.85 ? 1 : 0;
    W.dots.visible = t > LS[4] - 0.2;
    W.pts.forEach(([x, z], k) => { let c = charged; const dd = Math.hypot(x - fX, z - fZ), dd2 = Math.hypot(x - f2X, z - f2Z); c *= 1 - touchK * Math.exp(-dd * dd * 6) * 0.95; c *= 1 - f2K * Math.exp(-dd2 * dd2 * 6) * 0.95;
      const found = t > LS[8] && (dd < 0.35 && touchK) || (dd2 < 0.35 && f2K); col.setRGB(found ? 1 : 1 * c, found ? 0.25 : 0.85 * c, found ? 0.25 : 0.3 * c); W.dots.setColorAt(k, col); });
    W.dots.instanceColor.needsUpdate = true;
    // scan bar line 7-8
    const scanOn = t > LS[7] && t < LS[9]; W.scan.visible = scanOn; W.scan.position.set(0, yG + 0.03, -PD / 2 + ((t * 1.6) % 1) * PD);
    W.chipGlow.visible = t > LS[7]; W.zoomArrows.forEach(f => { f.visible = spread > 0.05 && spread < 0.98; f.position.y = yS + 0.08; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [5.5, 2.2, 6], a0 = inView(c0, [0, 0.8, 0], 3.6, 0, -0.5);
    sh(0, L(1), { cam: c0, cam2: [5.2, 2.3, 5.6], look: [0, 0.8, 0], fov: 54, shadow: 8, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.2, 'Yes']] } });
    sh(L(1), L(2), { cam: [3.5, 3, 4.5], cam2: [3.2, 2.8, 4.2], look: [0, 0.8, 0], fov: 52, shadow: 6, focus: [0, 0.8, 0] });
    sh(L(2), L(3), { cam: [4.2, 2.2, 3.5], cam2: [3.9, 2.2, 3.2], look: [0, 1.2, 0], fov: 52, shadow: 6, focus: [0, 1, 0] });
    sh(L(3), L(4), { cam: [1.5, 4.2, 3.2], cam2: [1.3, 4.0, 2.9], look: [0, 1.3, 0], fov: 50, shadow: 6, focus: [0, 1.3, 0] });
    sh(L(4), L(5), { cam: [2.6, 2.6, 3.0], cam2: [2.3, 2.5, 2.7], look: [0, 1.3, 0.2], fov: 50, shadow: 6, focus: [0, 1.3, 0] });
    sh(L(5), L(6), { cam: [2.2, 2.8, 2.6], cam2: [2.0, 2.9, 2.4], look: [0.4, 2.4, 0.6], fov: 52, shadow: 6, focus: [0.4, 2, 0.6] });
    sh(L(6), L(7), { cam: [2.0, 2.0, 2.6], cam2: [1.8, 1.9, 2.3], look: [0.4, 1.4, 0.6], fov: 52, shadow: 6, focus: [0.4, 1.4, 0.6] });
    sh(L(7), L(8), { cam: [3.6, 3.4, 4.0], cam2: [3.3, 3.2, 3.7], look: [0.6, 1.2, 0.8], fov: 50, shadow: 6, focus: [0.6, 1.2, 0.8] });
    sh(L(8), L(9), { cam: [1.0, 4.0, 2.6], cam2: [0.9, 3.9, 2.4], look: [0.4, 1.3, 0.6], fov: 48, shadow: 6, focus: [0.4, 1.3, 0.6] });
    sh(L(9), L(10), { cam: [1.6, 4.4, 3.2], cam2: [1.4, 4.5, 3.0], look: [0.2, 1.4, 0.3], fov: 50, shadow: 6, focus: [0.2, 1.4, 0.3] });
    sh(L(10), L(11), { cam: [2.6, 3.0, 4.2], cam2: [2.4, 3.2, 3.9], look: [0, 0.7, 0], fov: 50, shadow: 6, focus: [0, 0.7, 0] });
    sh(L(11), L(12), { cam: [2.4, 1.6, 2.4], cam2: [2.2, 1.6, 2.2], look: [0.4, 1.2, 0.6], fov: 52, shadow: 6, focus: [0.4, 1, 0.6] });
    const cF = [4.8, 2.0, 5.6], aF = inView(cF, [0, 0.8, 0], 3.2, 0, 0.6);
    sh(L(12), D + 1, { cam: cF, cam2: [5.0, 2.1, 5.9], look: [0, 0.8, 0], fov: 54, shadow: 8, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['knows', 0, 'NO BUTTONS', 'n'], ['glass', 1, 'STRONG GLASS', 'n'], ['grid', 2, 'A GRID OF INVISIBLE WIRES', 'n'], ['across', 3, 'ROWS + COLUMNS', 'n'], ['charge', 4, 'A TINY ELECTRIC CHARGE', 'n'],
    ['body', 5, 'YOUR BODY HOLDS CHARGE', 'n'], ['pulls', 6, 'YOUR FINGER PULLS CHARGE AWAY', 'ok'], ['chip', 7, 'A CHIP CHECKS EVERY CROSSING', 'n'], ['drops', 8, 'CHARGE DROPS = FINGER HERE', 'ok'], ['two', 9, 'TWO FINGERS = ZOOM', 'ok'],
    ['display', 10, 'A BRIGHT DISPLAY BELOW', 'n'], ['glove', 11, "GLOVE, PENCIL: NO CHARGE", 'p'], ['touchscreen', 12, 'TOUCHSCREEN', 'ok']],
  pins: [],
}, AS);
