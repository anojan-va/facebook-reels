// Hagia Sophia — photoreal Three.js build reel. Square bay: 4 piers (inner faces at ±15), 4 great arches (r 15, springing y 26, crown 41),
// pendentives = sphere R=15√2 centred (0,26,0) clipped to the square outside the r=15 circle, drum ring of 40 windows (y 41..44),
// shallow dome (equator-first geometry revealed bottom-up), half domes east/west (±x), exterior shell + buttresses at the end.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'dry_meadow'], tex: ['stone_tiles_02', 'white_plaster_02', 'brick_wall_02', 'marble_01', 'damaged_plaster'], mod: ['shrub_03', 'potted_plant_02'] });
const SP = 26, RA = 15, RP = 15 * Math.SQRT2, TOPC = 41, cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 3.3, envI: 1.2 }, ground: { tex: 'stone_tiles_02', rep: 2, radius: 220, tint: '#d8d0c0' },
  build(W) {
    const r = rngf(65);
    const stoneM = W.pbr('brick_wall_02', { rep: 0.4, tint: '#e8d8c8' }), plaster = W.pbr('white_plaster_02', { rep: 0.3, tint: '#e8b8a0' }), marble = W.pbr('marble_01', { rep: 0.3 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xc8a050, metalness: 0.5, roughness: 0.45, side: THREE.DoubleSide }), lead = new THREE.MeshStandardMaterial({ color: 0x7c848a, metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide });
    W.add(W.box(46, 0.4, 46, marble, 0, 0.2, 0, 0.01));
    // site outline
    W.outline = new THREE.Group(); W.add(W.outline); [[0, -17.5, 35, 0.3], [0, 17.5, 35, 0.3], [-17.5, 0, 0.3, 35], [17.5, 0, 0.3, 35]].forEach(([x, z, w, d]) => W.outline.add(W.box(w, 0.05, d, new THREE.MeshBasicMaterial({ color: 0xffb040 }), x, 0.45, z, 0.001)));
    // piers
    W.piers = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const m = W.box(5, SP, 5, stoneM, a * 17.5, SP / 2, b * 17.5, 0.02); W.add(m); m.userData = { a, b }; return m; });
    // arches
    const as = new THREE.Shape(); as.absarc(0, 0, RA + 1.8, 0, Math.PI, false); as.absarc(0, 0, RA, Math.PI, 0, true); const ag = new THREE.ExtrudeGeometry(as, { depth: 4, bevelEnabled: false, curveSegments: 32 }); ag.translate(0, 0, -2);
    W.arches = [[0, -17, 0], [0, 17, 0], [-17, 0, Math.PI / 2], [17, 0, Math.PI / 2]].map(([x, z, ry]) => { const m = new THREE.Mesh(ag, stoneM); m.position.set(x, SP, z); m.rotation.y = ry; m.castShadow = true; W.add(m); return m; });
    // pendentives (rows from the corners inward, for bottom-up reveal)
    const NT = 160, NS = 14, pos = [], idx = []; for (let j = 0; j <= NS; j++) { const s = 1 - j / NS; for (let i = 0; i <= NT; i++) { const th = i / NT * Math.PI * 2, rm = RA / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th))), rr = lerp(RA, rm, s); pos.push(rr * Math.cos(th), SP + Math.sqrt(Math.max(0, RP * RP - rr * rr)), rr * Math.sin(th)); } }
    for (let j = 0; j < NS; j++) for (let i = 0; i < NT; i++) { const a = j * (NT + 1) + i, b = a + NT + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setIndex(idx); pg.computeVertexNormals(); W.pend = W.add(new THREE.Mesh(pg, gold)); W.pend.userData.row = NT * 6;
    W.ring = W.add(new THREE.Mesh(new THREE.TorusGeometry(RA + 0.3, 0.35, 8, 96), new THREE.MeshBasicMaterial({ color: 0xffd060 }))); W.ring.rotation.x = Math.PI / 2; W.ring.position.y = TOPC + 0.1;
    // drum: 40 piers between windows + base ring
    W.drum = new THREE.Group(); W.add(W.drum); W.drum.add(Object.assign(W.cyl(RA + 1.2, RA + 1.2, 0.6, stoneM, 0, TOPC + 0.3, 0, 64), {})); for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; const m = W.box(1.0, 3, 1.4, stoneM, Math.cos(a) * (RA + 0.6), TOPC + 2.1, Math.sin(a) * (RA + 0.6), 0.01); m.rotation.y = -a; W.drum.add(m); }
    // dome (equator first)
    const dg = new THREE.SphereGeometry(RA + 1.0, 64, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); dg.rotateX(Math.PI); W.dome = W.add(new THREE.Mesh(dg, lead)); W.dome.position.y = TOPC + 3.5; W.dome.scale.y = 0.55; W.dome.userData.n = dg.index.count; W.dome.castShadow = true;
    W.ribs = new THREE.Group(); W.add(W.ribs); for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, pts = []; for (let q = 0; q <= 12; q++) { const ph = q / 12 * Math.PI / 2; pts.push([Math.cos(a) * (RA + 1.15) * Math.cos(ph), TOPC + 3.5 + Math.sin(ph) * (RA + 1.15) * 0.72, Math.sin(a) * (RA + 1.15) * Math.cos(ph)]); } W.ribs.add(W.tube(pts, 0.18, lead)); }
    // half domes + supporting walls (±x)
    W.halves = [1, -1].map(s => { const g = new THREE.Group(); W.add(g); const d = new THREE.Mesh(new THREE.SphereGeometry(RA, 40, 16, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, Math.PI / 2), lead); d.position.set(s * 17, SP, 0); g.add(d); const wl = new THREE.Mesh(new THREE.CylinderGeometry(RA, RA, SP, 40, 1, true, s > 0 ? 0 : Math.PI, Math.PI), new THREE.MeshStandardMaterial({ map: plaster.map, color: 0xe8b8a0, roughness: 0.9, side: THREE.DoubleSide })); wl.position.set(s * 17, SP / 2, 0); g.add(wl); return g; });
    W.thrust = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => W.add(W.flow([[a * 12, TOPC + 2, b * 12], [a * 19, TOPC - 1, b * 19], [a * 26, SP + 4, b * 26]], '#ff4a2a', 0.4, 3)));
    W.hold = [1, -1].map(s => W.add(W.flow([[s * 34, SP + 6, 0], [s * 26, SP + 10, 0], [s * 19, TOPC - 1, 0]], '#4ad8ff', 0.4, 3)));
    W.ghost = W.add(W.sph(RA, new THREE.MeshStandardMaterial({ color: 0xff9a5a, transparent: true, opacity: 0.35, depthWrite: false }), 0, TOPC + 4, 0));
    // light rays through the windows
    const rayM = new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false });
    W.rays = new THREE.Group(); W.add(W.rays); for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2 + 0.08; W.rays.add(W.line(new THREE.Vector3(Math.cos(a) * RA, TOPC + 2, Math.sin(a) * RA), new THREE.Vector3(Math.cos(a + 0.5) * 7, 1, Math.sin(a + 0.5) * 7), 0.3, rayM)); }
    // earthquake debris
    W.debris = [...Array(14)].map(() => { const m = W.box(1 + r(), 0.6, 1 + r(), lead, 0, 0, 0, 0.001); m.userData = { x: (r() - 0.5) * 16, z: (r() - 0.5) * 16, ph: r() * 0.4 }; return W.add(m); });
    // exterior shell, buttresses, outer domes lead
    W.ext = new THREE.Group(); W.add(W.ext); [-1, 1].forEach(s => { W.ext.add(W.box(70, 27, 6, plaster, 0, 13.5, s * 22.5, 0.02)); W.ext.add(W.box(9, 38, 9, plaster, -17.5, 19, s * 25, 0.02), W.box(9, 38, 9, plaster, 17.5, 19, s * 25, 0.02)); W.ext.add(W.box(6, 27, 45, plaster, s * 35, 13.5, 0, 0.02)); const ty = new THREE.Mesh(new THREE.CircleGeometry(RA, 40, 0, Math.PI), new THREE.MeshStandardMaterial({ map: plaster.map, color: 0xe8b8a0, roughness: 0.9, side: THREE.DoubleSide })); ty.position.set(0, SP, s * 18.6); W.ext.add(ty); for (let k = 0; k < 7; k++) W.ext.add(W.box(1.4, 3.2, 0.2, new THREE.MeshStandardMaterial({ color: 0x2a2620 }), -9 + k * 3, SP + 4, s * (18.6 + 0.15), 0.001)); });
    W.people = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.3, 1.1, 3, 6), new THREE.MeshStandardMaterial({ color: 0x5a4a3a }), 50); { const m = new THREE.Matrix4(); for (let i = 0; i < 50; i++) { m.makeTranslation(-25 + r() * 50, 0.9, 32 + r() * 25); W.people.setMatrixAt(i, m); } } W.add(W.people);
    for (let i = 0; i < 18; i++) { const a = r() * 6.28, d = 60 + r() * 50; W.place('shrub_03', Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 2, r() * 6); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.outline.visible = t < LS[3];
    const pOn = t > LS[1] - 0.3; W.ghost.visible = t > LS[1] && t < LS[3];
    const ak = eo(pr(t, LS[3] - 0.2, LS[4] - 0.4));
    const spread = sm(pr(t, Wt('pushes', 6) - 0.3, Wt('pushes', 6) + 1.5)) * (1 - sm(pr(t, Wt('holding', 7) - 1, Wt('holding', 7) + 0.8)));
    W.piers.forEach(m => { m.visible = pOn; const k = eo(pr(t, LS[1] - 0.3, LS[1] + 1.5)); m.scale.y = Math.max(0.01, k); m.position.set(m.userData.a * (17.5 + spread * 1.2), SP * k / 2, m.userData.b * (17.5 + spread * 1.2)); });
    W.arches.forEach((m, i) => { const k = eo(pr(t, LS[3] - 0.2 + i * 0.5, LS[3] + 1.5 + i * 0.5)); m.visible = k > 0.01; m.scale.set(1 + spread * 0.08, Math.max(0.01, k), 1); m.position.y = SP - 1 + k; const sx = i < 2 ? 0 : 1; if (i < 2) m.position.z = Math.sign(m.position.z) * (17 + spread * 1.2); else m.position.x = Math.sign(m.position.x) * (17 + spread * 1.2); });
    const pk = sm(pr(t, Wt('corners', 4) - 0.5, LS[5] + 0.5)); W.pend.visible = pk > 0.01; W.pend.geometry.setDrawRange(0, Math.ceil(pk * 14) * W.pend.userData.row);
    W.ring.visible = t > Wt('circle', 5) - 0.3 && t < LS[6] + 0.5;
    W.thrust.forEach(f => fl(f, t > Wt('pushes', 6) - 0.3 && t < Wt('holding', 7), 2.5)); W.hold.forEach(f => fl(f, t > Wt('holding', 7) - 0.5 && t < LS[8], 2.5));
    const hk = eo(pr(t, Wt('half', 7) - 0.5, Wt('half', 7) + 1.2)); W.halves.forEach(g => { g.visible = hk > 0.01; g.scale.set(1, Math.max(0.01, hk), 1); });
    const drumOn = t > LS[6] - 0.5; W.drum.visible = drumOn;
    const dk = sm(pr(t, LS[8] - 0.2, LS[9] - 0.4)); const quake = t > LS[10] && t < Wt('rebuilt', 10); const re = sm(pr(t, Wt('rebuilt', 10) - 0.3, LS[11] - 0.5));
    W.dome.visible = dk > 0.01; W.dome.geometry.setDrawRange(0, Math.floor(W.dome.userData.n * (quake ? 0.55 : dk) / 6) * 6); W.dome.scale.y = 0.55 + 0.17 * re; W.ribs.visible = re > 0.5;
    W.ghost.material.opacity = 0.35;
    W.debris.forEach(m => { const u = m.userData, f = pr(t, LS[10] + u.ph, LS[10] + u.ph + 1.6); m.visible = t > LS[10] && t < Wt('rebuilt', 10) + 1; m.position.set(u.x, lerp(TOPC + 10, 1, f * f), u.z); m.rotation.set(f * 3, f * 2, 0); });
    W.rays.visible = t > LS[9] - 0.3 && t < LS[10];
    W.ext.visible = t > LS[11] - 0.4; W.people.visible = t > LS[11] - 0.4;
    // camera shake during the earthquake
    if (quake && W.camera) { W.camera.position.x += Math.sin(t * 47) * 0.35; W.camera.position.y += Math.sin(t * 61) * 0.25; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [16, 6, 42], cam2: [14, 5, 38], look: [0, 3, 0], fov: 52, shadow: 40, focus: [0, 0.4, 8], robot: { at: [0, 0.4, 8], ry: 0.3, anim: 'Idle' } });
    sh(L(1), L(3), { cam: [55, 30, 75], cam2: [50, 28, 68], look: [0, 22, 0], fov: 54, shadow: 80, focus: [0, 20, 0] });
    sh(L(3), L(4), { cam: [52, 20, 58], cam2: [48, 22, 54], look: [0, 25, 0], fov: 54, shadow: 80, focus: [0, 25, 0] });
    sh(L(4), L(5), { cam: [6, 4, 9], cam2: [4, 4, 7], look: [-2, 40, -3], fov: 60, shadow: 50, focus: [0, 32, 0] });
    sh(L(5), L(6), { cam: [42, 62, 42], cam2: [38, 64, 38], look: [0, 34, 0], fov: 52, shadow: 80, focus: [0, 36, 0] });
    sh(L(6), L(7), { cam: [8, 34, 82], cam2: [6, 34, 76], look: [0, 33, 0], fov: 54, shadow: 80, focus: [0, 33, 0] });
    sh(L(7), L(8), { cam: [72, 42, 52], cam2: [66, 40, 58], look: [0, 30, 0], fov: 54, shadow: 100, focus: [0, 30, 0] });
    sh(L(8), L(9), { cam: [38, 60, 48], cam2: [34, 58, 44], look: [0, 44, 0], fov: 52, shadow: 80, focus: [0, 44, 0] });
    sh(L(9), L(10), { cam: [7, 5, 11], cam2: [5, 5, 9], look: [-1, 44, -2], fov: 62, shadow: 50, focus: [0, 40, 0] });
    sh(L(10), L(11), { cam: [48, 44, 64], cam2: [44, 42, 60], look: [0, 40, 0], fov: 54, shadow: 100, focus: [0, 40, 0] });
    sh(L(11), L(12), { cam: [95, 32, 120], cam2: [88, 30, 112], look: [0, 30, 0], fov: 54, shadow: 160, focus: [0, 30, 0] });
    sh(L(12), D + 1, { cam: [16, 5, 116], cam2: [18, 6.5, 122], look: [0, 21, 0], fov: 56, shadow: 160, focus: [13, 0, 98], robot: { at: [13, 0, 98], ry: 0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['biggest', 0, 'BIGGEST OPEN SPACE', 'n'], ['round', 1, 'ROUND DOME', 'n'], ['square', 1, 'SQUARE BUILDING', 'p'], ['circle', 2, 'CIRCLE ON A SQUARE?', 'p'], ['arches', 3, 'FOUR GREAT ARCHES', 'n'], ['pendentives', 4, 'PENDENTIVES', 'ok'], ['perfect', 5, 'A PERFECT CIRCLE', 'ok'],
    ['outwards', 6, 'DOME PUSHES OUTWARDS', 'p'], ['half', 7, 'HALF DOMES HOLD IT IN', 'ok'], ['thin', 8, 'THIN BRICKS, THICK MORTAR', 'n'], ['forty', 9, '40 WINDOWS', 'ok'], ['ribs', 10, 'REBUILT WITH RIBS', 'ok'], ['thousand', 11, 'BIGGEST CATHEDRAL FOR 1,000 YEARS', 'n'], ['sophia', 12, 'HAGIA SOPHIA', 'ok']],
  pins: [],
}, AS);
