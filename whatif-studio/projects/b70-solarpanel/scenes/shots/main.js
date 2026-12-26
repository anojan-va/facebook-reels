// Solar panel — photoreal Three.js build reel. Main: field + house with roof panels, inverter, sun sprite (time-lapse arc).
// V1: sand → silicon ingot → wafers. V2: magnified cell cross-section (n-layer over p-layer, P/B atoms, electrons, holes, junction field,
// photons, metal fingers, wire + bulb, blue anti-reflective coating). V3: panel assembly (6x10 cells, glass, aluminium frame).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'alps_field'], tex: ['coast_sand_01', 'white_plaster_02', 'red_brick_03', 'leafy_grass', 'metal_plate', 'wood_planks_grey'], mod: ['shrub_03', 'shrub_04', 'potted_plant_02'] });
const V1 = [0, 0, 600], V2 = [0, 0, 900], V3 = [0, 0, 1200], RA = Math.atan2(2.5, 4.5), cl = x => Math.max(0, Math.min(1, x));
const cellTex = (cols, rows, w = 300) => { const c = document.createElement('canvas'), h = Math.round(w * rows / cols); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#c8ccd0'; x.fillRect(0, 0, w, h); const cw = w / cols, ch = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { x.fillStyle = '#14234a'; x.fillRect(i * cw + 1.5, j * ch + 1.5, cw - 3, ch - 3); x.strokeStyle = 'rgba(200,210,230,0.55)'; x.lineWidth = 0.8; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(i * cw + k * cw / 4, j * ch + 2); x.lineTo(i * cw + k * cw / 4, j * ch + ch - 2); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

reel({
  env: { hdri: 'dry_meadow', sunI: 3.5, envI: 1.1 }, ground: { tex: 'leafy_grass', rep: 4, radius: 200 },
  build(W) {
    const r = rngf(70);
    const plaster = W.pbr('white_plaster_02', { rep: 1 }), tile = W.pbr('red_brick_03', { rep: 1, tint: '#a05040' }), alu = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.85, roughness: 0.3 });
    // sun
    W.sunS = new THREE.Group(); W.add(W.sunS); W.sunS.add(W.sph(6, new THREE.MeshBasicMaterial({ color: 0xfff4c0 }), 0, 0, 0)); { const g = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,180,0.9)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); W.sunS.add(g); W.sunGlow = g; }
    W.rays = [...Array(10)].map((_, i) => W.add(W.flow([[-40 + i * 3, 70, -120], [-10 + i * 2.6, 30, -50], [i * 2 - 8, 0.5, 0]], '#fff0a0', 0.25, 4)));
    // house + roof + panels
    W.add(W.box(10, 4, 8, plaster, 0, 2, 0, 0.01)); W.add(W.box(1.2, 2.1, 0.1, W.pbr('wood_planks_grey', { rep: 1 }), -2, 1.05, 4.02, 0.001)); W.win = W.box(1.6, 1.2, 0.1, new THREE.MeshStandardMaterial({ color: 0x3a4a5a, emissive: 0x000000 }), 2, 2.2, 4.02, 0.001); W.add(W.win);
    const gable = new THREE.Shape(); gable.moveTo(-4, 0); gable.lineTo(4, 0); gable.lineTo(0, 2.5); gable.closePath(); [-5, 4.9].forEach(x => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: 0.1, bevelEnabled: false }), plaster); m.rotation.y = Math.PI / 2; m.position.set(x, 4, 0); W.add(m); });
    [-1, 1].forEach(s => { const g = new THREE.Group(); g.position.set(0, 5.25, s * 2.25); g.rotation.x = s * RA; W.add(g); g.add(W.box(11, 0.25, 5.4, tile, 0, 0, 0, 0.01)); if (s > 0) W.roofP = g; });
    const pt = cellTex(6, 10); W.panels = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const g = new THREE.Group(); g.position.set(-4 + i * 2.0, 0.2, -1.3 + j * 2.4); W.roofP.add(g); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.7), new THREE.MeshStandardMaterial({ map: pt, metalness: 0.3, roughness: 0.25 })); p.rotation.set(-Math.PI / 2, 0, Math.PI / 2); p.scale.set(1.9 / 1.7 * 1.7 / 1.0 * 0.55, 1.3, 1); g.add(p); g.add(W.box(1.92, 0.06, 1.12, alu, 0, -0.04, 0, 0.001)); W.panels.push(g); }
    W.inv = W.group(W.box(0.25, 0.9, 0.7, new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.4 }), 5.13, 1.8, 1.5, 0.001), W.box(0.02, 0.1, 0.1, new THREE.MeshBasicMaterial({ color: 0x2aff6a }), 5.27, 2.1, 1.5, 0.001));
    W.dcF = W.add(W.flow([[4.6, 5.3, 2.0], [5.2, 4.2, 2.0], [5.2, 2.3, 1.5]], '#ffd040', 0.07, 4)); const ac = []; for (let k = 0; k <= 30; k++) ac.push([5.25, 1.6 - k * 0.04, 1.5 - k * 0.12 + 0 * Math.sin(k)]); W.acF = W.add(W.flow([[5.2, 1.4, 1.5], [5.2, 0.8, 0.6], [5.2, 0.8, -1.5], [4.9, 0.8, -3]], '#40d8ff', 0.07, 5));
    for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = 14 + r() * 30; W.place(i % 2 ? 'shrub_03' : 'shrub_04', Math.cos(a) * d, Math.sin(a) * d - 6, 1.5 + r(), r() * 6); }
    // ===== V1: sand → ingot → wafers =====
    const A = W.l1 = new THREE.Group(); A.position.set(...V1); W.add(A);
    A.add(W.box(14, 0.4, 6, W.pbr('wood_planks_grey', { rep: 1 }), 0, -0.2, 0, 0.01));
    W.sand = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.4, 32), W.pbr('coast_sand_01', { rep: 1 })); W.sand.position.set(-4, 0.7, 0); A.add(W.sand);
    W.ingot = W.cyl(0.7, 0.7, 3.2, new THREE.MeshStandardMaterial({ color: 0x6a6e74, metalness: 0.9, roughness: 0.2 }), 0, 0.7, 0, 48); W.ingot.rotation.z = Math.PI / 2; A.add(W.ingot);
    W.wafers = [...Array(8)].map((_, i) => { const m = W.box(1.25, 0.03, 1.25, new THREE.MeshStandardMaterial({ color: 0x5a6070, metalness: 0.9, roughness: 0.15 }), 0, 0, 0, 0.001); A.add(m); return m; });
    // ===== V2: cell cross-section =====
    const B = W.l2 = new THREE.Group(); B.position.set(...V2); W.add(B);
    W.nL = W.box(16, 1.2, 6, new THREE.MeshStandardMaterial({ color: 0x6a7a9a, roughness: 0.5 }), 0, 0.6, -3, 0.001); B.add(W.nL); W.pL = W.box(16, 3.4, 6, new THREE.MeshStandardMaterial({ color: 0x9a7a7a, roughness: 0.5 }), 0, -1.7, -3, 0.001); B.add(W.pL);
    W.back = W.box(16, 0.3, 6, new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.8, roughness: 0.3 }), 0, -3.55, -3, 0.001); B.add(W.back);
    const si = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8a8e94, metalness: 0.5, roughness: 0.4 }), 64 * 5); { const m = new THREE.Matrix4(); let k = 0; for (let i = 0; i < 64; i++) for (let j = 0; j < 5; j++) { m.makeTranslation(-7.75 + i * 0.25 * 1, 0.9 - j * 0.9 + (i % 2) * 0.15, 0.05); si.setMatrixAt(k++, m); } } B.add(si);
    W.P = [...Array(9)].map((_, i) => { const g = new THREE.Group(); g.position.set(-7 + i * 1.75, 0.55, 0.2); g.add(W.sph(0.22, new THREE.MeshStandardMaterial({ color: 0xe8c020, emissive: 0x3a2a00 }), 0, 0, 0)); const e = W.sph(0.11, new THREE.MeshBasicMaterial({ color: 0x40e0ff }), 0.4, 0, 0); g.add(e); g.userData.e = e; B.add(g); return g; });
    W.Bo = [...Array(9)].map((_, i) => { const g = new THREE.Group(); g.position.set(-6.2 + i * 1.75, -1.9, 0.2); g.add(W.sph(0.22, new THREE.MeshStandardMaterial({ color: 0xd85aa0, emissive: 0x2a0018 }), 0, 0, 0)); const h = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 6, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); h.position.set(0.45, 0.1, 0); g.add(h); B.add(g); return g; });
    W.junc = W.box(16, 0.25, 0.1, new THREE.MeshBasicMaterial({ color: 0xffd040, transparent: true, opacity: 0.6 }), 0, 0, 0.25, 0.001); B.add(W.junc);
    W.field = [-6, -3, 0, 3, 6].map(x => { const f = W.flow([[x, -0.9, 0.3], [x, 0.9, 0.3]], '#ffd040', 0.08, 2); B.add(f); return f; });
    W.photons = [...Array(8)].map((_, i) => { const m = W.box(0.06, 1.6, 0.06, new THREE.MeshBasicMaterial({ color: 0xfff080 }), 0, 0, 0, 0.001); m.userData = { x: -6.5 + i * 1.8 + (r() - 0.5), ph: r() }; B.add(m); return m; });
    W.el = [...Array(14)].map((_, i) => { const m = W.sph(0.12, new THREE.MeshBasicMaterial({ color: 0x40e0ff }), 0, 0, 0); m.userData = { x: -7 + i * 1.05, ph: r() }; B.add(m); return m; });
    W.ho = [...Array(14)].map((_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 6, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.userData = { x: -6.6 + i * 1.05, ph: r() }; B.add(m); return m; });
    W.fingers = [...Array(6)].map((_, i) => { const m = W.box(0.25, 0.18, 6, alu, -6.5 + i * 2.6, 1.29, -3, 0.001); B.add(m); return m; });
    W.wire = W.add(W.tube([[-6.5, 1.4, 0.2], [-6.5, 4.5, 0.4], [10, 4.5, 0.4], [10, -3.6, 0.4], [8, -3.6, 0.3]], 0.08, new THREE.MeshStandardMaterial({ color: 0xc87a3a, metalness: 0.8, roughness: 0.3 }))); W.scene.remove(W.wire); B.add(W.wire);
    W.bulb = W.sph(0.6, new THREE.MeshStandardMaterial({ color: 0xfff4c0, emissive: 0x000000, transparent: true, opacity: 0.9 }), 10, 1.0, 0.4); B.add(W.bulb);
    W.curF = W.flow([[-6.5, 1.4, 0.35], [-6.5, 4.5, 0.55], [10, 4.5, 0.55], [10, -3.6, 0.55], [8, -3.6, 0.45]], '#40e0ff', 0.1, 8); B.add(W.curF);
    W.coat = W.box(16, 0.1, 6, new THREE.MeshStandardMaterial({ color: 0x1a2a6a, metalness: 0.3, roughness: 0.2, transparent: true, opacity: 0.85 }), 0, 1.25, -3, 0.001); B.add(W.coat);
    W.refl = [...Array(6)].map((_, i) => { const f = W.flow([[-5 + i * 2, 6, 0.6], [-4 + i * 2, 1.3, 0.6], [-3 + i * 2, 6, 0.6]], '#fff8c0', 0.07, 3); B.add(f); return f; });
    // ===== V3: panel assembly =====
    const Cg = W.l3 = new THREE.Group(); Cg.position.set(...V3); W.add(Cg);
    Cg.add(W.box(5, 0.3, 7, W.pbr('wood_planks_grey', { rep: 1 }), 0, -0.25, 0, 0.01));
    W.backsheet = W.box(3.4, 0.04, 5.6, new THREE.MeshStandardMaterial({ color: 0xf0f0f0 }), 0, 0.02, 0, 0.001); Cg.add(W.backsheet);
    const ct = cellTex(1, 1, 64); W.cells = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: ct, metalness: 0.3, roughness: 0.3 })); m.rotation.x = -Math.PI / 2; m.position.set(-1.35 + i * 0.54, 0.05, -2.45 + j * 0.54); m.userData = { i, j }; Cg.add(m); W.cells.push(m); }
    W.strings = [...Array(6)].map((_, i) => { const m = W.box(0.04, 0.01, 5.3, alu, -1.35 + i * 0.54, 0.06, 0, 0.001); Cg.add(m); return m; });
    W.glassP = W.box(3.4, 0.06, 5.6, new THREE.MeshStandardMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.18, roughness: 0.02, metalness: 0.1 }), 0, 0.12, 0, 0.001); Cg.add(W.glassP);
    W.frame = [[0, -2.85, 3.6, 0.15], [0, 2.85, 3.6, 0.15], [-1.75, 0, 0.15, 5.8], [1.75, 0, 0.15, 5.8]].map(([x, z, w, d]) => { const m = W.box(w, 0.22, d, alu, x, 0.1, z, 0.001); m.userData = { x, z }; Cg.add(m); return m; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const set = s.set || 0; W.l1.visible = set === 1; W.l2.visible = set === 2; W.l3.visible = set === 3;
    // sun: fixed, or time-lapse arc in line 11
    const tl = t > LS[11] - 0.2 && t < LS[12]; const ph = tl ? (pr(t, LS[11], LS[12]) * 3) % 1 : 0.35; const a = Math.PI * (0.1 + 0.8 * ph); W.sunS.position.set(-160 * Math.cos(a), 25 + 110 * Math.sin(a), -160); W.sunGlow.lookAt(W.camera ? W.camera.position : new THREE.Vector3());
    W.rays.forEach(f => fl(f, t < LS[1] - 0.2, 3));
    const pOn = t > LS[10] - 0.5; W.panels.forEach(g => g.visible = pOn); W.inv.visible = pOn; fl(W.dcF, pOn && t > Wt('inverter', 10) - 0.4, 2); fl(W.acF, pOn && t > Wt('home', 10) - 0.6, 2); W.win.material.emissive.setHex(pOn && t > Wt('home', 10) ? 0x8a6a20 : 0x000000);
    // V1
    if (set === 1) { const ik = sm(pr(t, Wt('purified', 1) - 0.8, Wt('sliced', 1))); W.sand.scale.setScalar(Math.max(0.01, 1 - ik)); W.ingot.visible = ik > 0.05; W.ingot.scale.set(1, Math.max(0.01, ik), 1);
      const wk = pr(t, Wt('sliced', 1), LS[2] - 0.3); W.wafers.forEach((m, i) => { const f = eo(cl(wk * 1.6 - i * 0.08)); m.visible = f > 0; m.position.set(1.6 + 0.4 * i * 0 + f * (1.6 + i * 0.35), 0.7 - f * 0.68 + i * 0.035 * f, f * 0.2 * i); m.rotation.z = (1 - f) * Math.PI / 2; }); }
    // V2
    if (set === 2) {
      W.P.forEach((g, i) => { g.visible = t > Wt('phosphorus', 2) - 0.4 + i * 0.08; const e = g.userData.e; const o = t * 3 + i; const free = t > LS[3] + 0.3; e.position.set(free ? 0.4 * Math.cos(o * 0.4) + Math.sin(t * 2 + i) * 0.3 : 0.4 * Math.cos(o), free ? 0.2 * Math.sin(o * 0.6) : 0.4 * Math.sin(o), 0.05); });
      W.Bo.forEach((g, i) => g.visible = t > Wt('boron', 3) - 0.4 + i * 0.08);
      const jOn = t > Wt('meet', 4) - 0.5; W.junc.visible = jOn; W.junc.material.opacity = 0.35 + 0.25 * Math.sin(t * 3); W.field.forEach(f => fl(f, jOn && t < LS[7], 1.2));
      const phOn = t > Wt('sunlight', 5) - 0.4 && t < LS[8] + 2; W.photons.forEach(m => { const u = m.userData, f = (t * 0.9 + u.ph) % 1; m.visible = phOn; m.position.set(u.x, 7 - f * 7.5, 0.5); });
      const pairs = t > Wt('loose', 5) - 0.3; const sep = sm(pr(t, Wt('pushes', 6) - 0.3, LS[7])), flowOn = t > LS[7];
      W.el.forEach((m, i) => { const u = m.userData; m.visible = pairs; let y = lerp(-0.4, 1.0, sep) + Math.sin(t * 3 + i) * 0.08, x = u.x + Math.sin(t * 2 + i) * 0.1; if (flowOn) { const f = (t * 0.4 + u.ph) % 1; x = lerp(u.x, -6.5, f); y = 1.0; } m.position.set(x, y, 0.35); });
      W.ho.forEach((m, i) => { const u = m.userData; m.visible = pairs; m.position.set(u.x + Math.sin(t * 2 + i) * 0.1, lerp(-0.4, -3.1, sep) + Math.sin(t * 2.5 + i) * 0.08, 0.35); });
      const fOn = t > Wt('metal', 7) - 0.4; W.fingers.forEach(m => m.visible = fOn); W.wire.visible = t > Wt('wire', 7) - 0.4; fl(W.curF, W.wire.visible, 2); W.bulb.visible = W.wire.visible; W.bulb.material.emissive.setHex(t > Wt('current', 7) - 0.3 ? 0xffd060 : 0x000000);
      const cOn = t > Wt('coating', 8) - 0.3; W.coat.visible = cOn; W.refl.forEach((f, i) => fl(f, t > LS[8] - 0.3 && (!cOn || i % 3 === 0) && t < LS[9], 3));
    }
    // V3
    if (set === 3) { const ck = pr(t, LS[9] - 0.2, Wt('glass', 9) - 0.3); W.cells.forEach(m => m.visible = (m.userData.j + m.userData.i * 0.1) / 10.6 < ck * 1.05); W.strings.forEach(m => m.visible = ck > 0.9);
      const gk = eo(pr(t, Wt('glass', 9) - 0.3, Wt('glass', 9) + 1)); W.glassP.visible = gk > 0.01; W.glassP.position.y = 0.12 + (1 - gk) * 3;
      const fk = eo(pr(t, Wt('aluminium', 9) - 0.4, Wt('aluminium', 9) + 1)); W.frame.forEach(m => { m.visible = fk > 0.01; m.position.set(m.userData.x * (1 + (1 - fk) * 0.8), 0.1, m.userData.z * (1 + (1 - fk) * 0.5)); }); }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [18, 3, 30], cam2: [16, 3.5, 27], look: [-14, 22, -60], fov: 56, shadow: 40, focus: [3, 0, 14], robot: { at: [3, 0, 14], ry: 2.8, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [V1[0] - 3.2, V1[1] + 2.6, V1[2] + 7.5], cam2: [V1[0] + 2.6, V1[1] + 2.4, V1[2] + 7], look: [V1[0] - 3.2, V1[1] + 0.6, V1[2]], look2: [V1[0] + 2.6, V1[1] + 0.5, V1[2]], fov: 50, shadow: 12, focus: [V1[0], V1[1] + 0.7, V1[2]], xray: true, set: 1 });
    sh(L(2), L(4), { cam: [V2[0], V2[1] + 0.8, V2[2] + 24], cam2: [V2[0], V2[1] + 0.4, V2[2] + 21], look: [V2[0], V2[1] - 1, V2[2]], fov: 50, shadow: 20, focus: [V2[0], V2[1] - 1, V2[2]], xray: true, set: 2 });
    sh(L(4), L(5), { cam: [V2[0] + 2, V2[1] + 0.4, V2[2] + 15], cam2: [V2[0] + 1, V2[1] + 0.3, V2[2] + 13], look: [V2[0], V2[1], V2[2]], fov: 50, shadow: 20, focus: [V2[0], V2[1], V2[2]], xray: true, set: 2 });
    sh(L(5), L(7), { cam: [V2[0] - 1, V2[1] + 1.5, V2[2] + 22], cam2: [V2[0], V2[1] + 1.2, V2[2] + 20], look: [V2[0], V2[1] + 0.3, V2[2]], fov: 50, shadow: 20, focus: [V2[0], V2[1], V2[2]], xray: true, set: 2 });
    sh(L(7), L(8), { cam: [V2[0] + 3, V2[1] + 1.5, V2[2] + 34], cam2: [V2[0] + 2, V2[1] + 1.2, V2[2] + 31], look: [V2[0] + 1.5, V2[1] + 0.5, V2[2]], fov: 50, shadow: 30, focus: [V2[0] + 1, V2[1], V2[2]], xray: true, set: 2 });
    sh(L(8), L(9), { cam: [V2[0] + 7, V2[1] + 7, V2[2] + 18], cam2: [V2[0] + 5, V2[1] + 6, V2[2] + 16], look: [V2[0], V2[1] + 0.5, V2[2] - 1], fov: 50, shadow: 30, focus: [V2[0], V2[1], V2[2]], xray: true, set: 2 });
    sh(L(9), L(10), { cam: [V3[0] + 2.5, V3[1] + 6.5, V3[2] + 6], cam2: [V3[0] + 1.5, V3[1] + 6, V3[2] + 5], look: [V3[0], V3[1], V3[2]], fov: 52, shadow: 12, focus: [V3[0], V3[1], V3[2]], xray: true, set: 3 });
    sh(L(10), L(11), { cam: [16, 6, 15], cam2: [14, 6.5, 13.5], look: [1, 3.8, 0], fov: 54, shadow: 40, focus: [3, 3, 1] });
    sh(L(11), L(12), { cam: [24, 5, 30], cam2: [22, 5.5, 28], look: [-6, 14, -40], fov: 58, shadow: 60, focus: [0, 4, 0] });
    sh(L(12), D + 1, { cam: [11, 2.6, 17], cam2: [12.5, 3.2, 19], look: [0, 4.2, 0], fov: 54, shadow: 40, focus: [3, 0, 8], robot: { at: [3, 0, 8], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sun', 0, 'ENERGY FROM THE SUN', 'n'], ['electricity', 0, 'LIGHT → ELECTRICITY?', 'p'], ['silicon', 1, 'SILICON FROM SAND', 'n'], ['wafers', 1, 'THIN WAFERS', 'n'], ['phosphorus', 2, 'PHOSPHORUS: SPARE ELECTRONS', 'n'], ['boron', 3, 'BORON: GAPS (HOLES)', 'n'],
    ['field', 4, 'ELECTRIC FIELD', 'ok'], ['sunlight', 5, 'LIGHT KNOCKS ELECTRONS LOOSE', 'n'], ['pushes', 6, 'ELECTRONS UP, HOLES DOWN', 'ok'], ['current', 7, 'ELECTRIC CURRENT', 'ok'], ['coating', 8, 'ANTI-REFLECTIVE COATING', 'n'],
    ['panel', 9, 'CELLS → PANEL', 'n'], ['inverter', 10, 'INVERTER', 'n'], ['twenty', 11, '25+ YEARS, NO MOVING PARTS', 'ok'], ['solar', 12, 'SOLAR PANEL', 'ok']],
  pins: [],
}, AS);
