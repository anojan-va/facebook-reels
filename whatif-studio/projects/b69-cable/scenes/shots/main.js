// Undersea internet cable — photoreal Three.js build reel. Main: ocean surface (satellite, cable ship, beach landing station at x>120).
// SEA (V1, dark): seabed with cable along x, light pulses that fade, repeater, plough burying the cable near the coast.
// LAB (V2, dark): stripped cable end showing layers (fibres, gel tube, steel wires, copper, plastic) + garden hose; magnified fibre with laser zigzag.
// GLOBE (V3, dark): stylised globe with glowing cable routes.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['coast_sand_01', 'rock_wall_10', 'dirty_concrete', 'metal_plate'], mod: ['rock_07', 'boulder_01'] });
const V1 = [0, 0, 700], V2 = [0, 0, 1000], V3 = [0, 0, 1300], cz = x => 3 * Math.sin(x * 0.05), cl = x => Math.max(0, Math.min(1, x));
const ll = (lon, lat, R) => { const th = (lon + 180) * Math.PI / 180, ph = (90 - lat) * Math.PI / 180; return new THREE.Vector3(-R * Math.cos(th) * Math.sin(ph), R * Math.cos(ph), R * Math.sin(th) * Math.sin(ph)); };

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.2, envI: 1.1 }, ground: { tex: 'coast_sand_01', radius: 2 },
  build(W) {
    const r = rngf(69); W.ground.position.y = -60;
    const sand = W.pbr('coast_sand_01', { rep: 1 }), conc = W.pbr('dirty_concrete', { rep: 0.5 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x8a9098, metalness: 0.85, roughness: 0.3 }), black = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.5 });
    // ===== main: ocean, satellite, ship, beach =====
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), W.waterM('#2a5a78', 0.95, 30)); W.sea.rotation.x = -Math.PI / 2; W.add(W.sea);
    W.sat = new THREE.Group(); W.add(W.sat); W.sat.position.set(0, 46, -40); W.sat.add(W.box(2, 2, 2.6, new THREE.MeshStandardMaterial({ color: 0xc8a040, metalness: 0.7, roughness: 0.3 }), 0, 0, 0, 0.01)); [-1, 1].forEach(s => W.sat.add(W.box(6, 0.1, 2.2, new THREE.MeshStandardMaterial({ color: 0x1a2a6a, metalness: 0.6, roughness: 0.2 }), s * 4.2, 0, 0, 0.001)));
    W.xMark = new THREE.Group(); W.sat.add(W.xMark); [0.8, -0.8].forEach(a => { const m = W.box(14, 1, 0.3, new THREE.MeshBasicMaterial({ color: 0xff2a1a }), 0, 0, 2, 0.001); m.rotation.z = a; W.xMark.add(m); });
    W.ship = new THREE.Group(); W.add(W.ship); W.ship.add(W.box(60, 7, 14, new THREE.MeshStandardMaterial({ color: 0x1a3a6a, roughness: 0.5 }), 0, 1.5, 0, 0.01), W.box(60.2, 2, 14.2, new THREE.MeshStandardMaterial({ color: 0xe8e8e8 }), 0, 5.6, 0, 0.002), W.box(14, 9, 12, new THREE.MeshStandardMaterial({ color: 0xf0f0f0 }), -18, 11, 0, 0.01), W.box(14.2, 1.4, 12.2, new THREE.MeshStandardMaterial({ color: 0x2a3a4a, metalness: 0.5, roughness: 0.2 }), -18, 13, 0, 0.001));
    W.drum = W.cyl(5, 5, 8, new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.4, roughness: 0.6 }), 6, 11.5, 0, 32); W.drum.rotation.x = Math.PI / 2; W.ship.add(W.drum); W.ship.add(W.cyl(5.3, 5.3, 0.4, steel, 6, 11.5, 4.1, 32), W.cyl(5.3, 5.3, 0.4, steel, 6, 11.5, -4.1, 32)); W.ship.children.slice(-2).forEach(m => m.rotation.x = Math.PI / 2);
    W.chute = W.box(6, 1, 2, steel, 31, 6.5, 0, 0.01); W.chute.rotation.z = -0.35; W.ship.add(W.chute);
    W.shipCable = W.tube([[6, 16.5, 0], [20, 12, 0], [33, 5.5, 0], [37, 0, 0], [40, -6, 0]], 0.25, black); W.ship.add(W.shipCable);
    W.beach = W.add(W.box(200, 3, 120, sand, 220, -0.5, 0, 0.02)); W.station = W.group(W.box(10, 6, 8, conc, 150, 4, -4, 0.02), W.box(2, 3, 0.2, new THREE.MeshStandardMaterial({ color: 0x3a4a5a }), 145, 2.5, 0.05, 0.001));
    W.landCable = W.add(W.tube([[100, -3, 3], [118, -0.4, 3], [124, 1.05, 3], [138, 1.05, 2], [145, 1.05, 0.5]], 0.25, black)); W.manhole = W.add(W.cyl(1.2, 1.2, 0.2, steel, 132, 1.05, 2.5, 20));
    // ===== SEA set =====
    const S = W.seaSet = new THREE.Group(); S.position.set(...V1); W.add(S);
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(260, 120, 80, 40), new THREE.MeshStandardMaterial({ map: sand.map, normalMap: sand.normalMap, color: 0x4a7a8a, roughness: 1 })); bed.rotation.x = -Math.PI / 2; { const p = bed.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.4 * Math.sin(p.getX(i) * 0.3) * Math.cos(p.getY(i) * 0.25)); bed.geometry.computeVertexNormals(); } bed.position.y = -0.3; S.add(bed);
    const cpts = []; for (let x = -110; x <= 110; x += 4) cpts.push([x, 0.2, cz(x)]); W.cPath = new THREE.CatmullRomCurve3(cpts.map(p => new THREE.Vector3(...p)));
    W.seaCable = W.tube(cpts, 0.22, black); S.add(W.seaCable); W.seaCableN = W.seaCable.geometry.index.count;
    W.rep = W.group(); S.add(W.rep); { const m = W.cyl(0.65, 0.65, 3.4, steel, 10, 0.5, cz(10), 24); m.rotation.z = Math.PI / 2; W.rep.add(m); [-1, 1].forEach(s => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.2, 24), steel); c.rotation.z = -s * Math.PI / 2; c.position.set(10 + s * 2.3, 0.5, cz(10)); W.rep.add(c); }); }
    W.pulses = [...Array(24)].map((_, i) => { const m = W.sph(0.32, new THREE.MeshBasicMaterial({ color: 0x7ae8ff, transparent: true }), 0, 0, 0); m.userData.ph = i / 24; S.add(m); return m; });
    W.power = W.flow(cpts.map(([x, y, z]) => [x, y + 0.02, z + 0.3]), '#ffc040', 0.08, 30); S.add(W.power);
    W.snow = [...Array(140)].map(() => { const m = W.sph(0.06, new THREE.MeshBasicMaterial({ color: 0xc8e8f0, transparent: true, opacity: 0.5 }), 0, 0, 0); m.userData = { x: -60 + r() * 140, z: -25 + r() * 50, ph: r() }; S.add(m); return m; });
    for (let i = 0; i < 26; i++) { const x = -100 + r() * 200, z = (r() < 0.5 ? -1 : 1) * (4 + r() * 30); const rk = W.place(i % 2 ? 'rock_07' : 'boulder_01', 0, 0, 0.5 + r() * 1.2, r() * 6); if (rk) { W.scene.remove(rk); rk.position.set(x, -0.2, z); S.add(rk); } }
    S.add(new THREE.Mesh(new THREE.SphereGeometry(160, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0a3448, side: THREE.BackSide, fog: false }))); S.add(new THREE.PointLight(0x9ad8ff, 400, 80, 1.4)); S.children[S.children.length - 1].position.set(0, 18, 10);
    W.plough = new THREE.Group(); S.add(W.plough); W.plough.add(W.box(4, 1.4, 3, new THREE.MeshStandardMaterial({ color: 0xe8b820, metalness: 0.5, roughness: 0.4 }), 0, 0.8, 0, 0.01), W.box(0.4, 2.2, 0.4, new THREE.MeshStandardMaterial({ color: 0xe8b820 }), 1.4, -0.2, 0, 0.001)); [-1.5, 1.5].forEach(z => W.plough.add(W.box(5, 0.3, 0.4, steel, 0, 0.1, z, 0.001)));
    W.tow = W.cyl(0.06, 0.06, 1, steel, 0, 0, 0, 6); S.add(W.tow); W.trench = W.box(1, 0.35, 1.6, new THREE.MeshStandardMaterial({ color: 0x5a7a7a, roughness: 1 }), 0, 0.05, 0, 0.001); S.add(W.trench);
    W.anchor = W.group(W.cyl(0.15, 0.15, 3, steel, 0, 1.5, 0, 8), W.box(2.4, 0.25, 0.25, steel, 0, 0.1, 0, 0.001)); S.add(W.anchor); W.anchorLine = W.cyl(0.05, 0.05, 30, steel, 0, 16, 0, 6); W.anchor.add(W.anchorLine);
    // ===== LAB: stripped cable end + hose + magnified fibre =====
    const Lb = W.lab = new THREE.Group(); Lb.position.set(...V2); W.add(Lb);
    const lay = (rad, x1, mat, seg = 32) => { const L = x1 + 20; const m = W.cyl(rad, rad, L, mat, x1 - L / 2, 0, 0, seg); m.rotation.z = Math.PI / 2; Lb.add(m); return m; };
    W.fibres = []; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, rr = k ? 0.17 : 0; const m = W.cyl(0.05, 0.05, 30, new THREE.MeshStandardMaterial({ color: [0x3a8aff, 0xff6a1a, 0x2ac85a, 0xe8d020, 0xd82a2a, 0xa040d8, 0xe8e8e8, 0x6a4a2a][k], emissive: 0x111111, roughness: 0.3 }), -5, Math.cos(a) * rr, Math.sin(a) * rr, 8); m.rotation.z = Math.PI / 2; Lb.add(m); W.fibres.push(m); }
    W.gel = lay(0.32, 7, new THREE.MeshStandardMaterial({ color: 0xffa040, transparent: true, opacity: 0.45, roughness: 0.2 }));
    W.wires = new THREE.Group(); Lb.add(W.wires); for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; const m = W.cyl(0.075, 0.075, 24.5, steel, -7.75, Math.cos(a) * 0.42, Math.sin(a) * 0.42, 8); m.rotation.z = Math.PI / 2; W.wires.add(m); }
    W.copper = lay(0.56, 2.5, new THREE.MeshStandardMaterial({ color: 0xc87a3a, metalness: 0.9, roughness: 0.25 }));
    W.plastic = lay(0.85, 0, new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.45 }));
    W.hose = W.cyl(0.85, 0.85, 14, new THREE.MeshStandardMaterial({ color: 0x2a9a3a, roughness: 0.5 }), -8, 0, -3.2, 32); W.hose.rotation.z = Math.PI / 2; Lb.add(W.hose);
    W.big = W.cyl(2, 2, 34, new THREE.MeshStandardMaterial({ color: 0xc8e8ff, transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), 0, 0, -30, 40); W.big.rotation.z = Math.PI / 2; Lb.add(W.big);
    const zz = []; for (let k = 0; k <= 16; k++) zz.push([-16 + k * 2, k % 2 ? 1.7 : -1.7, -30]); W.laser = W.flow(zz, '#ff3a2a', 0.16, 10); Lb.add(W.laser); W.laser.userData.curve = 0;
    // ===== GLOBE =====
    const G = W.globe = new THREE.Group(); G.position.set(...V3); W.add(G);
    const mc = document.createElement('canvas'); mc.width = 1024; mc.height = 512; const mx = mc.getContext('2d'); mx.fillStyle = '#123a5e'; mx.fillRect(0, 0, 1024, 512); mx.fillStyle = '#6a7a4a';
    const P = (lon, lat) => [(lon + 180) / 360 * 1024, (90 - lat) / 180 * 512];
    [[[-165, 65], [-140, 70], [-95, 72], [-75, 62], [-60, 50], [-80, 30], [-97, 18], [-105, 22], [-117, 32], [-125, 48], [-150, 58]], [[-80, 10], [-60, 8], [-35, -6], [-40, -22], [-58, -38], [-70, -52], [-75, -40], [-72, -15], [-80, -2]],
     [[-10, 36], [-9, 44], [-5, 58], [10, 63], [30, 70], [70, 73], [110, 76], [140, 72], [170, 66], [160, 58], [135, 45], [122, 30], [108, 20], [100, 8], [95, 16], [80, 8], [72, 20], [57, 25], [48, 30], [35, 36], [26, 40], [12, 44], [3, 43]],
     [[-17, 15], [-16, 28], [-5, 35], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [35, -25], [20, -35], [12, -17], [9, 4], [-8, 5]], [[114, -22], [130, -12], [142, -11], [153, -27], [146, -39], [135, -35], [115, -34]], [[-50, 60], [-25, 70], [-20, 82], [-45, 82], [-55, 75]]]
      .forEach(poly => { mx.beginPath(); poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? mx.lineTo(x, y) : mx.moveTo(x, y); }); mx.closePath(); mx.fill(); });
    const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace; W.earth = new THREE.Mesh(new THREE.SphereGeometry(20, 64, 32), new THREE.MeshStandardMaterial({ map: mt, roughness: 0.7 })); G.add(W.earth);
    const routes = [[-74, 40, 0, 51], [-74, 40, -9, 38], [-80, 25, -43, -23], [-118, 34, 139, 35], [-118, 34, 151, -33], [5, 43, 72, 19], [103, 1, 80, 13], [139, 35, 103, 1], [18, -34, -9, 38], [-38, -4, -17, 15], [-122, 37, -158, 21], [72, 19, 55, 25], [-5, 50, -74, 40], [103, 1, 115, -32], [32, 31, 5, 43]];
    W.routes = routes.map(([a, b, c, d]) => { const p0 = ll(a, b, 1), p1 = ll(c, d, 1), pts = []; for (let k = 0; k <= 40; k++) { const v = p0.clone().lerp(p1, k / 40).normalize().multiplyScalar(20.25); pts.push([v.x, v.y, v.z]); } const f = W.flow(pts, '#7ae8ff', 0.12, 8); W.earth.add(f); return f; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const set = s.set || 0; W.seaSet.visible = set === 1; W.lab.visible = set === 2; W.globe.visible = set === 3; W.sea.visible = !set;
    W.xMark.visible = t > Wt('space', 0) - 0.3; W.sat.visible = t < LS[1] + 0.5; W.sat.rotation.y = t * 0.1;
    // ship
    W.ship.position.set(lerp(20, -20, pr(t, LS[9], LS[10] + 3)), 0, 0); W.drum.rotation.y = t * 0.5; W.ship.visible = t > LS[9] - 1 && t < LS[10] + 1;
    // sea set: pulses fade over distance (line 7), repeater refresh (line 8), plough (line 10)
    if (set === 1) {
      const fade = t > LS[7] - 0.3; const repOn = t > Wt('repeater', 8) - 0.5; W.rep.visible = repOn; fl(W.power, repOn && t > Wt('powered', 8) - 0.5, 3);
      W.pulses.forEach(m => { const u = (t * 0.07 + m.userData.ph) % 1, p = W.cPath.getPointAt(u); m.position.copy(p).y += 0.05; const x = p.x; let b = 1; if (fade) { if (repOn) b = x < 10 ? cl(1 - (x + 110) / 160) : cl(1 - (x - 10) / 160); else b = cl(1 - (x + 110) / 180); } m.material.opacity = 0.15 + 0.85 * b; m.scale.setScalar(0.5 + 0.7 * b); m.visible = t < LS[10] - 0.3; });
      W.snow.forEach(m => { const u = m.userData, f = (t * 0.05 + u.ph) % 1; m.position.set(u.x + Math.sin(t * 0.3 + u.ph * 9) * 0.5, 14 - f * 14, u.z); });
      const pOn = t > LS[10] - 0.3; const px = lerp(40, 80, pr(t, LS[10], LS[11])); W.plough.visible = W.tow.visible = W.trench.visible = pOn; W.plough.position.set(px, 0, cz(px)); W.tow.position.set(px + 10, 9, cz(px)); W.tow.scale.y = 22; W.tow.rotation.z = 0.48;
      W.trench.scale.x = Math.max(0.01, px - 36); W.trench.position.set((px + 36) / 2 - 2, 0.05, cz(px)); W.trench.rotation.y = 0;
      const buried = pOn ? Math.floor(W.seaCableN * cl((px - 2 + 110) / 220) / 6) * 6 : W.seaCableN; W.seaCable.geometry.setDrawRange(0, pOn ? W.seaCableN : W.seaCableN); if (pOn) { W.seaCable.geometry.setDrawRange(0, Math.floor(W.seaCableN * cl((36 + 110) / 220) / 6) * 6); W.seaCable2 = W.seaCable2 || null; }
      W.cableAhead = W.cableAhead || (() => { const pts = []; for (let x = 36; x <= 110; x += 2) pts.push([x, 0.2, cz(x)]); const m = W.tube(pts, 0.22, W.seaCable.material); W.seaSet.add(m); m.userData.n = m.geometry.index.count; return m; })();
      W.cableAhead.visible = pOn; W.cableAhead.geometry.setDrawRange(Math.floor(W.cableAhead.userData.n * cl((px - 36) / 74) / 6) * 6, W.cableAhead.userData.n);
      const an = pr(t, LS[10] - 0.2, Wt('plough', 10)); W.anchor.visible = t > LS[10] - 0.3 && t < Wt('plough', 10) + 0.5; W.anchor.position.set(lerp(30, 56, an), Math.max(0, 6 - an * 12), cz(56) + 2); W.anchor.rotation.z = -0.5;
    }
    // lab: layers in order
    if (set === 2) {
      W.fibres.forEach(m => m.visible = true); const g = t > Wt('gel', 4) - 0.4, st = t > Wt('steel', 5) - 0.4, cu = t > Wt('copper', 5) - 0.4, pl = t > Wt('plastic', 6) - 0.4;
      W.gel.visible = g; W.wires.visible = st; W.copper.visible = cu; W.plastic.visible = pl; W.hose.visible = t > Wt('hose', 6) - 0.6;
      const mag = t > LS[3] - 0.3 && t < LS[4]; W.big.visible = mag; fl(W.laser, mag, 6);
    }
    if (set === 3) { W.earth.rotation.y = t * 0.12; W.routes.forEach((f, i) => fl(f, t > LS[11] + i * 0.2, 2)); }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [6, 5, 36], cam2: [5, 6, 32], look: [0, 38, -38], fov: 56, shadow: 80, focus: [0, 40, -40] });
    sh(L(1), L(2), { cam: [V1[0] - 22, V1[1] + 5, V1[2] + 16], cam2: [V1[0] - 18, V1[1] + 4, V1[2] + 13], look: [V1[0], V1[1], V1[2]], fov: 54, shadow: 40, focus: [V1[0] - 5, V1[1], V1[2]], xray: true, set: 1 });
    sh(L(2), L(3), { cam: [V2[0] + 13, V2[1] + 2.4, V2[2] + 6], cam2: [V2[0] + 11.5, V2[1] + 2, V2[2] + 5], look: [V2[0] + 8, V2[1], V2[2]], fov: 46, shadow: 20, focus: [V2[0] + 8, V2[1], V2[2]], xray: true, set: 2 });
    sh(L(3), L(4), { cam: [V2[0] + 4, V2[1] + 3, V2[2] - 14], cam2: [V2[0] - 2, V2[1] + 2.5, V2[2] - 15], look: [V2[0], V2[1], V2[2] - 30], fov: 52, shadow: 30, focus: [V2[0], V2[1], V2[2] - 30], xray: true, set: 2 });
    sh(L(4), L(7), { cam: [V2[0] + 14, V2[1] + 4.5, V2[2] + 9], cam2: [V2[0] + 10, V2[1] + 4, V2[2] + 10], look: [V2[0] + 2, V2[1], V2[2] - 1], fov: 50, shadow: 30, focus: [V2[0] + 2, V2[1], V2[2]], xray: true, set: 2 });
    sh(L(7), L(9), { cam: [V1[0] - 30, V1[1] + 7, V1[2] + 18], cam2: [V1[0] - 20, V1[1] + 6, V1[2] + 16], look: [V1[0] + 15, V1[1], V1[2]], fov: 54, shadow: 40, focus: [V1[0] + 5, V1[1], V1[2]], xray: true, set: 1 });
    sh(L(9), L(10), { cam: [75, 24, 62], cam2: [68, 22, 56], look: [0, 6, 0], fov: 54, shadow: 120, focus: [0, 6, 0] });
    sh(L(10), L(11), { cam: [V1[0] + 46, V1[1] + 7, V1[2] + 18], cam2: [V1[0] + 56, V1[1] + 6, V1[2] + 16], look: [V1[0] + 62, V1[1], V1[2]], fov: 54, shadow: 40, focus: [V1[0] + 60, V1[1], V1[2]], xray: true, set: 1 });
    sh(L(11), L(12), { cam: [V3[0] + 8, V3[1] + 16, V3[2] + 82], cam2: [V3[0] + 4, V3[1] + 12, V3[2] + 76], look: [V3[0], V3[1], V3[2]], fov: 52, shadow: 60, focus: [V3[0], V3[1], V3[2]], xray: true, set: 3 });
    sh(L(12), D + 1, { cam: [120, 5, 26], cam2: [118, 5.5, 29], look: [146, 3, 0], fov: 54, shadow: 60, focus: [136, 1, 8], robot: { at: [136, 1, 8], ry: -0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['space', 0, 'NOT THROUGH SPACE', 'p'], ['ocean', 1, 'ALONG THE SEABED', 'ok'], ['glass', 2, 'GLASS FIBRES', 'n'], ['laser', 3, 'FLASHES OF LASER LIGHT', 'n'], ['gel', 4, 'GEL-FILLED TUBE', 'n'], ['steel', 5, 'STEEL WIRES', 'n'], ['copper', 5, 'COPPER LAYER', 'n'],
    ['plastic', 6, 'PLASTIC JACKET', 'n'], ['hose', 6, 'AS THICK AS A GARDEN HOSE', 'ok'], ['weak', 7, 'LIGHT GROWS WEAK', 'p'], ['repeater', 8, 'REPEATER BOOSTS IT', 'ok'], ['ship', 9, 'CABLE-LAYING SHIP', 'n'], ['plough', 10, 'BURIED BY A PLOUGH', 'ok'],
    ['hundreds', 11, 'HUNDREDS OF CABLES', 'ok'], ['cable', 12, 'UNDERSEA INTERNET CABLE', 'ok']],
  pins: [],
}, AS);
