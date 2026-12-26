// Taj Mahal — photoreal Three.js build reel. River along z<-34 (north), plinth 60x60 (top PT) at origin, octagonal mausoleum (r 19),
// double dome (inner hemisphere + outer onion), 4 corner minarets leaning slightly outward, garden + channel to the south (+z).
// Foundation lab (cut section: soft soil, wells filled with stone, arches) at V.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'alps_field'], tex: ['marble_01', 'red_brick_03', 'sandstone_blocks_08', 'leafy_grass', 'stone_wall', 'dry_ground_01', 'mud_cracked_dry_03'], mod: ['shrub_03', 'shrub_04'] });
const PT = 5.5, R = 19, V = [0, 0, 600], cl = x => Math.max(0, Math.min(1, x));
const archShape = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * 0.62); s.quadraticCurveTo(-w / 2, h * 0.9, 0, h); s.quadraticCurveTo(w / 2, h * 0.9, w / 2, h * 0.62); s.lineTo(w / 2, 0); s.closePath(); return s; };
const onion = (Rr, H) => { const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push(new THREE.Vector2(Math.max(0.01, Rr * (1 + 0.32 * Math.sin(Math.PI * Math.min(1, t * 1.6))) * Math.pow(1 - t, 0.7)), t * H)); } return new THREE.LatheGeometry(p, 48); };

reel({
  env: { hdri: 'dry_meadow', sunI: 3.4, envI: 1.2 }, ground: { tex: 'dry_ground_01', rep: 3, radius: 260, tint: '#b8a080' },
  build(W) {
    const r = rngf(63);
    const marble = W.pbr('marble_01', { rep: 0.15, tint: '#ffffff' }), brick = W.pbr('red_brick_03', { rep: 1 }), sand = W.pbr('sandstone_blocks_08', { rep: 0.5, tint: '#c86a4a' }), grassM = W.pbr('leafy_grass', { rep: 3 }), stone = W.pbr('stone_wall', { rep: 1 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.9 });
    // river
    W.river = new THREE.Mesh(new THREE.PlaneGeometry(600, 160), W.waterM('#5a7a70', 0.92, 14)); W.river.rotation.x = -Math.PI / 2; W.river.position.set(0, 0.06, -115); W.add(W.river);
    W.mudBank = W.add(W.box(300, 0.1, 10, W.pbr('mud_cracked_dry_03', { rep: 2, tint: '#7a6048' }), 0, 0.03, -32, 0.002));
    // sinking ghost
    const gm = new THREE.MeshStandardMaterial({ color: 0xdcd8d0, transparent: true, opacity: 0.55 }); W.sink = new THREE.Group(); W.add(W.sink); W.sink.add(W.cyl(R, R, 24, gm, 0, 12, 0, 8), W.sph(11, gm, 0, 26, 0));
    // plinth
    W.plinth = W.add(W.box(60, PT, 60, marble, 0, PT / 2, 0, 0.02)); W.plinthArches = []; for (let i = -5; i <= 5; i++) [[i * 5, 30.02, 0], [i * 5, -30.02, Math.PI], [30.02, i * 5, Math.PI / 2], [-30.02, i * 5, -Math.PI / 2]].forEach(([a, b, ry], k) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(archShape(2.6, 3.8)), dark); if (k < 2) m.position.set(a, 0.6, b); else m.position.set(a, 0.6, b); m.rotation.y = ry; W.plinth.add(m); m.position.y -= PT / 2; m.userData.base = true; });
    // mausoleum: brick core + marble skin
    W.brick = W.cyl(R - 0.15, R - 0.15, 24, brick, 0, PT + 12, 0, 8); W.brick.rotation.y = Math.PI / 8; W.add(W.brick);
    W.skin = W.cyl(R, R, 24, marble, 0, PT + 12, 0, 8); W.skin.rotation.y = Math.PI / 8; W.add(W.skin);
    W.iwans = new THREE.Group(); W.add(W.iwans); const fd = R * Math.cos(Math.PI / 8) + 0.02;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, big = k % 2 === 0; const g = new THREE.Group(); g.rotation.y = a; W.iwans.add(g);
      if (big) { const m = new THREE.Mesh(new THREE.ShapeGeometry(archShape(8.5, 19)), dark); m.position.set(0, PT + 1, fd); g.add(m); const fr = W.box(11.5, 22.5, 0.3, marble, 0, PT + 11.25, fd + 0.1, 0.01); g.add(fr); const m2 = m.clone(); m2.position.z = fd + 0.34; g.add(m2); }
      else { [PT + 1, PT + 12.5].forEach(y => { const m = new THREE.Mesh(new THREE.ShapeGeometry(archShape(4.5, 9.5)), dark); m.position.set(0, y, fd); g.add(m); }); } }
    // calligraphy frame around the south iwan (letters grow towards the top)
    const cc = document.createElement('canvas'); cc.width = 128; cc.height = 1024; const cx = cc.getContext('2d'); cx.fillStyle = '#f6f2ea'; cx.fillRect(0, 0, 128, 1024); cx.strokeStyle = '#141010'; cx.lineCap = 'round';
    for (let y = 1010; y > 10;) { const sz = 14 + (1010 - y) / 1000 * 40; cx.lineWidth = sz * 0.16; cx.beginPath(); for (let k = 0; k < 4; k++) { const x0 = 18 + r() * 80; cx.moveTo(x0, y); cx.bezierCurveTo(x0 + r() * 20, y - sz, x0 - r() * 20, y - sz * 0.5, x0 + r() * 25, y - sz * 0.8); } cx.stroke(); y -= sz * 1.15; }
    const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; const cm = new THREE.MeshStandardMaterial({ map: ct, roughness: 0.5 });
    W.calli = new THREE.Group(); W.add(W.calli); [-5.25, 5.25].forEach(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 20), cm); m.position.set(x, PT + 10.6, fd + 0.3); W.calli.add(m); });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 0.9), new THREE.MeshStandardMaterial({ map: (() => { const t = ct.clone(); t.rotation = Math.PI / 2; t.center.set(0.5, 0.5); t.repeat.set(1, 0.4); t.needsUpdate = true; return t; })() })); top.position.set(0, PT + 21, fd + 0.3); W.calli.add(top);
    // inlay panel (pietra dura) + flying pieces
    const ic = document.createElement('canvas'); ic.width = ic.height = 512; const ix = ic.getContext('2d'); ix.fillStyle = '#f6f3ec'; ix.fillRect(0, 0, 512, 512); ix.strokeStyle = '#3a6a3a'; ix.lineWidth = 6; ix.beginPath(); ix.moveTo(256, 500); ix.bezierCurveTo(240, 380, 280, 260, 256, 120); ix.stroke(); ix.strokeStyle = '#c8b898'; ix.lineWidth = 10; ix.strokeRect(14, 14, 484, 484);
    const it = new THREE.CanvasTexture(ic); it.colorSpace = THREE.SRGBColorSpace; W.panel = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshStandardMaterial({ map: it, roughness: 0.35 })); W.panel.position.set(-9, PT + 3.2, fd + 0.05); W.add(W.panel);
    const cols = [0xb02020, 0xd8a020, 0x2a6a3a, 0x2a4aa0, 0x8a2a6a, 0xc85a20]; W.pieces = [];
    const pp = [[0, 1.4, 0], [-0.4, 1.1, 0.6], [0.4, 1.1, -0.6], [-0.6, 0.4, 0.9], [0.6, 0.4, -0.9], [-0.35, -0.4, 0.5], [0.35, -0.4, -0.5], [0, 0.9, 0], [-0.25, 1.6, 0.3], [0.25, 1.6, -0.3], [0, -1.2, 0], [-0.8, -0.9, 0.8], [0.8, -0.9, -0.8]];
    pp.forEach(([x, y, a], i) => { const m = new THREE.Mesh(i % 3 === 0 ? new THREE.CircleGeometry(0.17, 20) : new THREE.CircleGeometry(0.2, 3), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.25, metalness: 0.05 })); if (i % 3) m.scale.set(0.6, 1.5, 1); m.rotation.z = a; m.userData = { x: -9 + x, y: PT + 3.2 + y, ph: i * 0.18, ox: (r() - 0.5) * 3, oy: (r() - 0.5) * 3 }; W.add(m); W.pieces.push(m); });
    // drum + double dome + chhatris
    W.drum = W.add(W.cyl(10.5, 10.5, 6, marble, 0, PT + 27, 0, 48));
    W.inner = W.add(new THREE.Mesh(new THREE.SphereGeometry(8.2, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2e6d0, roughness: 0.5, side: THREE.DoubleSide }))); W.inner.position.y = PT + 24;
    W.domeM = marble.clone(); W.domeM.transparent = true; W.outer = W.add(new THREE.Mesh(onion(10.5, 21), W.domeM)); W.outer.position.y = PT + 30; W.outer.castShadow = true;
    W.finial = W.group(W.cyl(0.25, 0.4, 5, new THREE.MeshStandardMaterial({ color: 0xc8a040, metalness: 0.9, roughness: 0.3 }), 0, PT + 53, 0, 12));
    W.chh = [[-13, -13], [13, -13], [-13, 13], [13, 13]].map(([x, z]) => W.group(W.cyl(3, 3, 4, marble, x, PT + 26, z, 8), W.add(new THREE.Mesh(onion(3.2, 5), marble)).translateX(x).translateY(PT + 28).translateZ(z)));
    // minarets
    W.mins = [[-27, -27], [27, -27], [-27, 27], [27, 27]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, PT, z); W.add(g); g.add(W.cyl(1.4, 1.8, 40, marble, 0, 20, 0, 16)); [12, 24, 35].forEach(y => g.add(W.cyl(2.3, 2.3, 0.6, marble, 0, y, 0, 16))); g.add(W.cyl(1.9, 1.9, 2.8, marble, 0, 41.4, 0, 8)); const d = new THREE.Mesh(onion(2.1, 3.2), marble); d.position.y = 42.8; g.add(d); g.userData = { ax: Math.sign(x), az: Math.sign(z) }; return g; });
    W.ghost = W.mins[3].clone(); W.ghost.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshStandardMaterial({ color: 0xff8a4a, transparent: true, opacity: 0.45 }); } }); W.add(W.ghost);
    W.arrow = W.add(W.flow([[30, 30, 30], [40, 20, 40], [46, 6, 46]], '#ff8a4a', 0.3, 3));
    // garden: channel, beds, cypress, gateway
    W.add(W.box(6, 0.2, 90, sand, 0, 0.1, 76, 0.01)); W.add(W.box(4.4, 0.1, 88, W.waterM('#6a9ab8', 0.9, 4), 0, 0.22, 76, 0.002));
    [-1, 1].forEach(s => { for (let k = 0; k < 4; k++) W.add(W.box(28, 0.15, 20, grassM, s * 18, 0.08, 42 + k * 22, 0.01)); });
    const cyp = new THREE.MeshStandardMaterial({ color: 0x1e3a1e, roughness: 0.9 }); for (let z = 36; z < 120; z += 6) [-4.5, 4.5].forEach(x => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.9, 6, 10), cyp); m.position.set(x, 3.1, z); m.castShadow = true; W.add(m); });
    W.gate = W.group(W.box(34, 22, 8, sand, 0, 11, 128, 0.02)); const ga = new THREE.Mesh(new THREE.ShapeGeometry(archShape(7, 15)), dark); ga.position.set(0, 0.2, 123.98); ga.rotation.y = Math.PI; W.gate.add(ga);
    for (let i = 0; i < 24; i++) { const x = (r() < 0.5 ? -1 : 1) * (45 + r() * 40), z = -10 + r() * 130; W.place(i % 2 ? 'shrub_04' : 'shrub_03', x, z, 2 + r() * 2, r() * 6); }
    // workers
    W.work = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.25, 0.9, 3, 6), new THREE.MeshStandardMaterial({ color: 0xd8b088, roughness: 0.9 }), 260); W.work.userData.p = [...Array(260)].map(() => { const a = r() * 6.28, d = 32 + r() * 22; return [Math.cos(a) * d, Math.sin(a) * d, r()]; }); W.add(W.work);
    // ---- foundation lab ----
    W.lab = new THREE.Group(); W.lab.position.set(...V); W.add(W.lab); const LB = W.lab;
    LB.add(W.box(46, 18, 6, new THREE.MeshStandardMaterial({ color: 0x6a4a32, roughness: 1 }), 0, -9, -4, 0.01)); LB.add(W.box(46, 0.15, 6, new THREE.MeshStandardMaterial({ color: 0x3a6aa0, transparent: true, opacity: 0.6 }), 0, -5.5, -0.95, 0.001));
    LB.add(W.box(46, 1.2, 6, W.pbr('dry_ground_01', { rep: 2 }), 0, -0.6, -4, 0.01));
    W.wells = [-12, -6, 0, 6, 12].map(x => { const hole = W.cyl(1.6, 1.6, 14, dark, x, -7, -1.4, 20); LB.add(hole); const fill = W.cyl(1.55, 1.55, 14, stone, x, -7, -1.3, 20); LB.add(fill); return { hole, fill }; });
    W.archs = [-9, -3, 3, 9].map(x => { const m = new THREE.Mesh(new THREE.TorusGeometry(3, 0.7, 10, 24, Math.PI), stone); m.position.set(x, -1.3, -1.3); LB.add(m); return m; });
    W.beam = W.box(30, 1.2, 3.4, stone, 0, 0.6, -1.3, 0.01); LB.add(W.beam); W.labPl = W.box(30, PT, 3.4, marble, 0, 1.2 + PT / 2, -1.3, 0.01); LB.add(W.labPl);
    W.loadF = [-12, 0, 12].map(x => { const f = W.flow([[x, 9, 0.6], [x, 2, 0.6], [x, -14, 0.6]], '#ffb04a', 0.18, 4); LB.add(f); return f; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.lab.visible = !!s.xray;
    // sinking ghost
    const sk = sm(pr(t, Wt('sink', 1) - 0.5, Wt('sink', 1) + 2.5)); W.sink.visible = t > LS[1] - 0.2 && t < LS[2]; W.sink.position.y = -6 * sk; W.sink.rotation.z = 0.12 * sk;
    // lab
    W.wells.forEach((w, i) => { const d = sm(pr(t, Wt('wells', 2) - 0.4 + i * 0.3, Wt('wells', 2) + 1.2 + i * 0.3)); w.hole.scale.y = Math.max(0.01, d); w.hole.position.y = -7 * d; w.hole.visible = d > 0.01; const f = sm(pr(t, Wt('stone', 3) - 0.3 + i * 0.25, Wt('stone', 3) + 1.2 + i * 0.25)); w.fill.visible = f > 0.01; w.fill.scale.y = Math.max(0.01, f); w.fill.position.y = -14 + 7 * f; });
    const ar = t > Wt('arches', 3) - 0.3; W.archs.forEach(m => m.visible = ar); W.beam.visible = ar; W.labPl.visible = t > Wt('arches', 3) + 1.2; W.loadF.forEach(f => fl(f, t > Wt('arches', 3) + 1.4, 2));
    // plinth
    const pk = eo(pr(t, LS[4] - 0.2, LS[4] + 2.5)); W.plinth.visible = t > LS[4] - 0.3; W.plinth.scale.y = Math.max(0.01, pk); W.plinth.position.y = PT * pk / 2;
    // walls
    const wk = sm(pr(t, LS[5] - 0.2, Wt('marble', 5) - 0.2)); W.brick.visible = t > LS[5] - 0.3; W.brick.scale.y = Math.max(0.01, wk); W.brick.position.y = PT + 12 * wk;
    const mk = sm(pr(t, Wt('marble', 5) - 0.4, LS[6] - 0.3)); W.skin.visible = mk > 0.01; W.skin.scale.y = Math.max(0.01, mk); W.skin.position.y = PT + 12 * mk; W.iwans.visible = mk > 0.98; W.panel.visible = mk > 0.98;
    W.pieces.forEach(m => { const u = m.userData, k = eo(pr(t, Wt('coloured', 6) - 0.5 + u.ph, Wt('coloured', 6) + 0.5 + u.ph)); m.visible = t > LS[6] - 0.1; m.position.set(u.x + u.ox * (1 - k), u.y + u.oy * (1 - k), R * Math.cos(Math.PI / 8) + 0.08 + 2 * (1 - k)); });
    W.calli.visible = t > LS[10] - 0.3;
    // domes
    const dOn = t > LS[7] - 0.3; W.drum.visible = dOn; W.inner.visible = t > Wt('inner', 7) - 0.4; const ok = eo(pr(t, Wt('outer', 7) - 0.3, Wt('outer', 7) + 1.5)); W.outer.visible = ok > 0.01; W.outer.scale.set(1, Math.max(0.01, ok), 1); W.domeM.opacity = t < LS[8] - 0.3 ? 0.55 : 1; W.domeM.depthWrite = W.domeM.opacity > 0.9; W.finial.visible = ok > 0.98; W.chh.forEach(g => g.visible = ok > 0.5);
    // minarets
    W.mins.forEach((g, i) => { const k = eo(pr(t, LS[8] - 0.2 + i * 0.3, LS[8] + 1.6 + i * 0.3)); g.visible = k > 0.01; g.scale.y = Math.max(0.01, k); const lean = t > Wt('outward', 8) ? 0.03 * sm(pr(t, Wt('outward', 8), Wt('outward', 8) + 1)) : 0; g.rotation.set(-g.userData.az * lean * 0.7, 0, g.userData.ax * -lean * 0.7); });
    const fk = sm(pr(t, Wt('fall', 9) - 0.6, Wt('fall', 9) + 1.6)); W.ghost.visible = t > LS[9] - 0.1 && t < LS[10]; W.ghost.rotation.set(-1.3 * fk * 0.7, 0, -1.3 * fk * 0.7); fl(W.arrow, W.ghost.visible && fk > 0.3, 2);
    // workers
    const wo = t > LS[11] - 0.3 && t < LS[12]; W.work.visible = wo; if (wo) { const m = new THREE.Matrix4(); W.work.userData.p.forEach(([x, z, ph], i) => { m.makeTranslation(x + Math.sin(t * 1.3 + ph * 9) * 0.6, 0.7, z + Math.cos(t * 1.1 + ph * 7) * 0.6); W.work.setMatrixAt(i, m); }); W.work.instanceMatrix.needsUpdate = true; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [14, 3.2, -6], cam2: [12, 3, -9], look: [0, 1, -34], fov: 54, shadow: 40, focus: [4, 0, -22], robot: { at: [4, 0, -22], ry: 3.6, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [55, 14, 70], cam2: [50, 13, 64], look: [0, 6, -4], fov: 54, shadow: 60, focus: [0, 4, 0] });
    sh(L(2), L(4), { cam: [V[0], V[1] - 4, V[2] + 66], cam2: [V[0], V[1] - 3, V[2] + 60], look: [V[0], V[1] - 4, V[2]], fov: 54, shadow: 40, focus: [V[0], V[1] - 4, V[2]], xray: true });
    sh(L(4), L(5), { cam: [70, 26, 85], cam2: [64, 24, 78], look: [0, 4, 0], fov: 52, shadow: 90, focus: [0, 3, 0] });
    sh(L(5), L(6), { cam: [42, 18, 70], cam2: [38, 17, 64], look: [0, 16, 0], fov: 54, shadow: 80, focus: [0, 16, 0] });
    sh(L(6), L(7), { cam: [-8, PT + 3.4, 26], cam2: [-8.6, PT + 3.3, 23.5], look: [-9, PT + 3.2, 17.6], fov: 46, shadow: 12, focus: [-9, PT + 3.2, 17.6] });
    sh(L(7), L(8), { cam: [36, PT + 36, 52], cam2: [32, PT + 38, 46], look: [0, PT + 34, 0], fov: 52, shadow: 70, focus: [0, PT + 34, 0] });
    sh(L(8), L(10), { cam: [95, 26, 95], cam2: [88, 24, 104], look: [0, 22, 0], fov: 54, shadow: 140, focus: [0, 20, 0] });
    sh(L(10), L(11), { cam: [0, PT + 9, 50], cam2: [0, PT + 12, 44], look: [0, PT + 12, 17], fov: 52, shadow: 50, focus: [0, PT + 12, 17.6] });
    sh(L(11), L(12), { cam: [90, 45, 110], cam2: [84, 42, 104], look: [0, 12, 0], fov: 54, shadow: 140, focus: [0, 12, 0] });
    sh(L(12), D + 1, { cam: [0, 4.5, 124], cam2: [0, 5.5, 118], look: [0, 17, 0], fov: 52, shadow: 160, focus: [3, 0, 100], robot: { at: [2.4, 0.2, 99], ry: 0, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['tomb', 0, 'HUGE MARBLE TOMB', 'n'], ['river', 0, 'ON A RIVERBANK', 'n'], ['soft', 1, 'SOFT, WET SOIL', 'p'], ['sink', 1, 'IT COULD SINK', 'p'], ['wells', 2, 'DEEP WELLS', 'n'], ['stone', 3, 'FILLED WITH STONE', 'n'], ['arches', 3, 'JOINED BY ARCHES', 'ok'],
    ['platform', 4, 'RAISED PLATFORM', 'n'], ['brick', 5, 'BRICK CORE', 'n'], ['marble', 5, 'WHITE MARBLE SKIN', 'ok'], ['coloured', 6, 'COLOURED STONE INLAY', 'n'], ['double', 7, 'DOUBLE DOME', 'n'], ['minaret', 8, 'MINARETS LEAN OUTWARD', 'n'], ['away', 9, 'FALLS AWAY FROM THE TOMB', 'ok'],
    ['bigger', 10, 'LETTERS GROW TOWARDS THE TOP', 'ok'], ['twenty', 11, '20,000 WORKERS, 20+ YEARS', 'n'], ['taj', 12, 'TAJ MAHAL', 'ok']],
  pins: [],
}, AS);
