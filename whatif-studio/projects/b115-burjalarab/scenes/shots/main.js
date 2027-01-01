// Burj Al Arab at 1:3 — beach x<-93 (top y=1.5), sea y=0.6, man-made island centred at origin (radius 25, top y=2).
// Rock ring -> sand fill -> piles (x-ray, in sand below) -> hollow wave blocks -> sail-shaped tower (lofted triangles), fabric front, exoskeleton arcs.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, seeThrough, glow } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'farmland_overcast'], tex: ['coast_sand_01', 'dirty_concrete', 'asphalt_02', 'rock_wall_10'], mod: ['rock_07', 'rock_09', 'boulder_01'] });
const H = 100, IY = 2, IR = 25;
const xb = u => lerp(15, 3, Math.pow(u, 1.6)), xf = u => lerp(-15, 3, Math.pow(u, 1.5)), hw = u => 11 * (1 - Math.pow(u, 1.4));

reel({
  env: { hdri: 'goegap', sunI: 3.4, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 10, radius: 420, tint: '#c8b088' },
  build(W) {
    const r = rngf(115), sandM = flat(W.pbr('coast_sand_01', { rep: 12, tint: '#e0c898' })), conc = W.pbr('dirty_concrete', { rep: 2, tint: '#d8d2c6' });
    W.xray = [];
    W.sea = W.add(W.pool(1000, 1000, '#2a8aa0', 0.9, 40)); W.sea.position.set(0, 0.6, 0);
    W.add(W.box(500, 1.5, 700, sandM, -93 - 250, 0.75, 0, 0.3));
    // hotels on the beach
    for (let i = 0; i < 8; i++) { const h = 14 + r() * 30; W.add(W.box(14, h, 18, M([0xe8e0d0, 0xd8d0c0, 0xc8d0d8][i % 3], 0.5), -130 - r() * 40, h / 2, -150 + i * 40, 0.2)); }
    // rock ring
    W.rocks = []; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.28, d = IR + 1 + r() * 2; const rk = W.place(['rock_07', 'rock_09', 'boulder_01'][i % 3], Math.cos(a) * d, Math.sin(a) * d, 2.4 + r() * 1.6, r() * 6, 0.3); rk.userData.y = 0.3; W.rocks.push(rk); }
    // sand fill (rises)
    W.fill = W.add(W.cyl(IR, IR + 1.5, IY, sandM, 0, IY / 2, 0, 64)); W.fill.geometry.translate(0, IY / 2, 0); W.fill.position.y = 0;
    W.deck = W.add(W.cyl(IR - 1, IR - 1, 0.3, conc, 0, IY + 0.15, 0, 64));
    // x-ray: sand under the island + piles + friction arrows
    W.under = W.add(W.cyl(IR + 6, IR + 6, 18, seeThrough(0xc8a878, 0.22), 0, -9, 0, 48)); W.xray.push(W.under);
    W.piles = []; for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * (IR - 3); const p = W.cyl(0.45, 0.45, 16, conc, Math.cos(a) * d, IY - 8, Math.sin(a) * d, 12); W.add(p); W.piles.push(p); }
    W.fric = []; [[-6, 0], [5, 4], [0, -8]].forEach(([x, z]) => { for (let k = 0; k < 4; k++) { const y = -1 - k * 3.5; [-1, 1].forEach(s => W.fric.push(W.add(W.flow([[x + s * 3, y - 1.2, z], [x + s * 0.6, y, z]], '#ffd24a', 0.14, 2)))); } });
    // hollow wave-breaking blocks (square frames) in two rows around the edge
    W.blocks = []; for (let i = 0; i < 64; i++) { const row = i % 2, a = (i / 64) * 6.28 + row * 0.05, d = IR + 2.4 + row * 2.2; const g = new THREE.Group(); const s = 1.9;
      [[0, s / 2 - 0.2, 0, s, 0.4, s], [0, -s / 2 + 0.2, 0, s, 0.4, s], [s / 2 - 0.2, 0, 0, 0.4, s, s], [-s / 2 + 0.2, 0, 0, 0.4, s, s]].forEach(([x, y, z, w, h, dd]) => g.add(W.box(w, h, dd, conc, x, y, z, 0.05)));
      g.position.set(Math.cos(a) * d, 1.6 + row * 0.6, Math.sin(a) * d); g.rotation.set(0, -a, 0.2 + r() * 0.3); W.add(g); W.blocks.push(g); }
    // waves hitting the blocks
    W.waves = [...Array(6)].map((_, i) => { const z = -12 + i * 5; return W.add(W.flow([[60, 1.2, z], [30, 1.1, z * 1.05], [IR + 3, 1.6, z * 0.9], [IR + 1.5, 2.6, z * 0.9]], '#e8f6ff', 0.35, 4)); });
    // ---- tower: lofted triangle (front corners + back apex), window-striped walls
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#eef0f0'; g.fillRect(0, 0, 64, 512); for (let y = 0; y < 512; y += 16) { g.fillStyle = '#3a5a70'; g.fillRect(0, y + 4, 64, 8); }
    const wt = new THREE.CanvasTexture(cv); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(6, 3);
    const wallM = new THREE.MeshPhysicalMaterial({ map: wt, roughness: 0.3, metalness: 0.2, clearcoat: 0.6, side: THREE.DoubleSide });
    const N = 40, pos = [], uv = [], idx = []; const ring = u => { const y = IY + 0.3 + u * H; return [[xf(u), y, -hw(u)], [xb(u), y, 0], [xf(u), y, hw(u)]]; };
    for (let i = 0; i <= N; i++) { const u = i / N, P = ring(u); P.forEach((p, k) => { pos.push(...p); uv.push(k / 2, u); }); }
    for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k, b = a + 1, c = a + 3, d = b + 3; idx.push(a, c, b, b, c, d); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tg.setIndex(idx); tg.computeVertexNormals();
    W.tower = new THREE.Mesh(tg, wallM); W.tower.castShadow = true; W.add(W.tower);
    // fabric front: curved membrane between the two front corners
    const fp = [], fu = [], fi = [], NS = 12; for (let i = 0; i <= N; i++) { const u = i / N, y = IY + 0.3 + u * H; for (let j = 0; j <= NS; j++) { const v = j / NS, z = lerp(-hw(u), hw(u), v), bulge = Math.sin(v * Math.PI) * 5 * (1 - u * 0.7); fp.push(xf(u) - bulge, y, z); fu.push(v, u); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1; fi.push(a, b, c, b, d, c); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); fg.setIndex(fi); fg.computeVertexNormals();
    W.fabM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.55, sheen: 1, side: THREE.DoubleSide, emissive: 0x000000, transparent: true, opacity: 0.96 });
    W.fab = new THREE.Mesh(fg, W.fabM); W.fab.castShadow = true; W.add(W.fab);
    // steel exoskeleton: big arcs outside the front corners + cross braces; back mast
    const st = M(0xf2f2f0, 0.35, 0.5); W.exo = new THREE.Group(); W.add(W.exo);
    [-1, 1].forEach(s => { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([xf(u) + 1.5, IY + 0.3 + u * H, s * (hw(u) + 1.6)]); } W.exo.add(W.tube(pts, 0.9, st, 0.5)); const pb = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pb.push([lerp(xf(u), xb(u), 0.6), IY + 0.3 + u * H, s * (hw(u) * 0.4 + 1.2)]); } W.exo.add(W.tube(pb, 0.6, st, 0.5));
      for (let i = 0; i < 7; i++) { const u1 = i / 7, u2 = (i + 1) / 7; W.exo.add(W.line([xf(u1) + 1.5, IY + u1 * H, s * (hw(u1) + 1.6)], [lerp(xf(u2), xb(u2), 0.6), IY + u2 * H, s * (hw(u2) * 0.4 + 1.2)], 0.35, st)); W.exo.add(W.line([lerp(xf(u1), xb(u1), 0.6), IY + u1 * H, s * (hw(u1) * 0.4 + 1.2)], [xf(u2) + 1.5, IY + u2 * H, s * (hw(u2) + 1.6)], 0.35, st)); } });
    W.exo.add(W.cyl(0.5, 0.9, 18, st, 4, IY + H + 6, 0, 16));
    W.heli = new THREE.Group(); W.add(W.heli); W.heli.add(W.cyl(6, 6, 0.6, M(0x2a2a2e, 0.6), 4, IY + H * 0.78, 16, 48)); W.heli.add(W.box(2, 0.8, 12, st, 5, IY + H * 0.78 - 0.6, 9, 0.1));
    // causeway to the beach
    W.road = W.add(W.tube([[-IR + 2, IY, 0], [-50, IY, -10], [-96, 1.6, -14]], 3.2, W.pbr('asphalt_02', { rep: 4 }), 0.5, 48)); W.road.scale.y = 0.15; W.road.position.y = 1.5;
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; }, xr = !!W.shot?.xray, night = !!W.shot?.night;
    W.sea.visible = !xr;
    W.rocks.forEach((rk, i) => { const k = eo(pr(t, LS[2] + i / 90 * 3, LS[2] + 0.5 + i / 90 * 3)); rk.visible = k > 0.01; rk.position.y = 0.3 + (1 - k) * 8; });
    const fk = sm(pr(t, LS[3] + 0.2, LS[4] - 0.3)); W.fill.visible = fk > 0.01; W.fill.scale.y = Math.max(0.01, fk); W.deck.visible = t > LS[7];
    const pk = pr(t, LS[4], LS[5] - 0.2); W.piles.forEach((p, i) => { const on = pk > i / 46; p.visible = on && (xr || t > LS[4] - 0.1); });
    W.fric.forEach(f => fl(f, xr && t > LS[5], 2));
    W.blocks.forEach((b, i) => { const k = eo(pr(t, LS[6] + i / 64 * 2.5, LS[6] + 0.4 + i / 64 * 2.5)); b.visible = k > 0.01; b.scale.setScalar(Math.max(0.01, k)); });
    W.waves.forEach(f => fl(f, t > LS[7] && t < LS[8], 6));
    const tk = sm(pr(t, LS[8], LS[9] - 0.2)); W.tower.visible = W.exo.visible = tk > 0.01; W.tower.scale.y = W.exo.scale.y = Math.max(0.01, tk);
    W.fab.visible = t > LS[9] + 0.3; W.fab.scale.y = Math.max(0.01, sm(pr(t, LS[9] + 0.3, LS[10] - 0.3))); W.heli.visible = t > LS[10]; W.road.visible = t > LS[10];
    const hue = (t * 0.12) % 1; W.fabM.emissive.setHSL(hue, 0.9, night ? 0.35 : 0);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-150, 30, 80], cam2: [-140, 28, 70], look: [0, 4, 0], fov: 54, shadow: 80, focus: [0, 0, 0] });
    const a1 = [-98, 1.5, 8], c1 = rob(a1, [0, 4, 0], 7, 2.2);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] - 0.6, c1[1] + 0.3, c1[2] + 0.5], look: [0, 4, 0], fov: 50, shadow: 30, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[1.2, 'Yes']] } });
    sh(L(2), L(3), { cam: [50, 30, 60], cam2: [44, 28, 54], look: [0, 0, 0], fov: 54, shadow: 60, focus: [0, 0, 0] });
    sh(L(3), L(4), { cam: [-40, 24, 46], cam2: [-36, 26, 40], look: [0, 0, 0], fov: 54, shadow: 60, focus: [0, 0, 0] });
    sh(L(4), L(5), { cam: [30, 0, 50], cam2: [26, -4, 46], look: [0, -4, 0], fov: 56, shadow: 50, focus: [0, -4, 0], xray: true });
    sh(L(5), L(6), { cam: [16, -6, 28], cam2: [14, -6, 25], look: [0, -6, -2], fov: 56, shadow: 40, focus: [0, -6, 0], xray: true });
    sh(L(6), L(7), { cam: [46, 14, 30], cam2: [42, 12, 26], look: [IR, 1.5, 5], fov: 52, shadow: 30, focus: [IR, 1.5, 5] });
    sh(L(7), L(8), { cam: [46, 5, 12], cam2: [44, 4.5, 10], look: [IR + 2, 1.6, 0], fov: 50, shadow: 25, focus: [IR, 1.6, 0] });
    sh(L(8), L(9), { cam: [90, 40, 90], cam2: [84, 46, 84], look: [0, 40, 0], fov: 56, shadow: 100, focus: [0, 40, 0] });
    sh(L(9), L(10), { cam: [-90, 30, 50], cam2: [-84, 36, 46], look: [0, 46, 0], fov: 56, shadow: 100, focus: [0, 46, 0] });
    const tn = C.Wt('night', 10);
    sh(L(10), tn, { cam: [-110, 24, -40], cam2: [-106, 26, -38], look: [0, 46, 0], fov: 56, shadow: 100, focus: [0, 46, 0] });
    sh(tn, L(11), { cam: [-106, 26, -38], cam2: [-100, 28, -34], look: [0, 46, 0], fov: 56, shadow: 100, focus: [0, 46, 0], night: true });
    sh(L(11), L(12), { cam: [-170, 50, 90], cam2: [-160, 48, 84], look: [0, 44, 0], fov: 56, shadow: 120, focus: [0, 44, 0] });
    const aF = [-96, 1.5, 19.6], cF = [-108, 3.2, 22];
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 1, cF[1] + 0.4, cF[2] + 0.6], look: [0, 28, 0], fov: 66, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sea', 0, 'OUT IN THE SEA. NO LAND.', 'p'], ['island', 1, 'FIRST: AN ISLAND', 'n'], ['rocks', 2, 'A RING OF HUGE ROCKS', 'n'], ['sand', 3, 'FILLED WITH SAND', 'n'], ['piles', 4, '230 CONCRETE PILES', 'n'],
    ['squeezing', 5, 'HELD UP BY SAND FRICTION', 'ok'], ['hollow', 6, 'HOLLOW BLOCKS, FULL OF HOLES', 'n'], ['power', 7, 'WAVES LOSE THEIR POWER', 'ok'], ['sail', 8, 'A STEEL FRAME LIKE A SAIL', 'n'], ['fabric', 9, 'A WHITE FABRIC WALL', 'n'],
    ['colour', 10, 'COLOURS AT NIGHT', 'ok'], ['three', 11, '300+ M TALL', 'ok'], ['arab', 12, 'BURJ AL ARAB', 'ok']],
  pins: [],
}, AS);
