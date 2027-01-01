// Tuned mass damper (1 unit = 1 m, tower compressed to ~175). Tower group pivots at its base: rotation.z = A(t) sin(wt).
// Damper room inside the top: ball (r 2.75) hangs from 8 cables off a ceiling plate at y=152, centre y=BC; 8 shock absorbers to the floor at y=FL.
// Ball local x = -B(t) sin(wt) (swings against the sway). Cut-away: tower shell hidden, ghost shell + room plates shown (W.xray).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['asphalt_02', 'dirty_concrete', 'stone_tiles_02', 'white_plaster_02'], mod: ['shrub_03', 'potted_plant_02'] });
const BC = 138, FL = 133.8, CE = 152, BR = 2.75, W0 = 2 * Math.PI / 6;
const key = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (t < K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], sm((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[K.length - 1][1]; };
const orient = (m, A, B) => { m.position.copy(A).lerp(B, 0.5); m.scale.set(1, Math.max(0.01, A.distanceTo(B)), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.0, skyRadius: 330, skyHeight: 10 }, ground: { tex: 'asphalt_02', rep: 60, radius: 330, tint: '#7a7670' },
  build(W) {
    const r = rngf(149), glass = M(0x4a7a80, 0.08, 0.9), frame = M(0x8a9498, 0.4, 0.7);
    // plaza + city
    W.add(W.box(90, 0.2, 90, W.pbr('stone_tiles_02', { rep: 18 }), 0, 0.1, 0, 0.05));
    for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = 70 + r() * 160, h = 10 + r() * 45, w = 12 + r() * 14; if (Math.abs(Math.cos(a) * d) < 30 && Math.sin(a) * d > 40) continue; const b = W.box(w, h, w, r() < 0.5 ? M(0x8a9aa4, 0.2, 0.6) : W.pbr('white_plaster_02', { rep: 3, tint: '#c8c4bc' }), Math.cos(a) * d, h / 2, Math.sin(a) * d, 0.2); b.castShadow = true; W.add(b); }
    for (let i = 0; i < 10; i++) W.place('potted_plant_02', -20 + (i % 5) * 10, i < 5 ? 30 : -30, 2.2, 0);
    // tower
    const T = W.tower = new THREE.Group(); W.add(T); W.secs = []; W.ghost = [];
    const podium = W.box(44, 26, 44, M(0x6a7a80, 0.2, 0.7), 0, 13, 0, 0.3); T.add(podium); W.secs.push(podium);
    for (let k = 0; k < 8; k++) { const y0 = 26 + k * 15.5, g = new THREE.CylinderGeometry(17, 13, 15.5, 4, 1); g.rotateY(Math.PI / 4); const m = new THREE.Mesh(g, glass); m.position.y = y0 + 7.75; m.castShadow = true; T.add(m); W.secs.push(m);
      const band = W.box(24.5, 0.6, 24.5, frame, 0, y0 + 15.3, 0, 0.05); T.add(band); W.secs.push(band); const gh = new THREE.Mesh(g, seeThrough(0x9ab8c8, 0.08)); gh.position.y = y0 + 7.75; T.add(gh); W.ghost.push(gh); }
    const spire = W.cyl(0.6, 3, 24, frame, 0, 162, 0, 10); T.add(spire); W.secs.push(spire); const cap = W.box(16, 4, 16, frame, 0, 150, 0, 0.2); T.add(cap); W.secs.push(cap);
    // damper room (inside tower group)
    const D = new THREE.Group(); T.add(D); W.room = D;
    const floor = W.box(22, 0.5, 22, W.pbr('dirty_concrete', { rep: 3, tint: '#8a8680' }), 0, FL - 0.25, 0, 0.05); D.add(floor); const ceil = W.box(20, 0.6, 20, M(0x4a4e52, 0.5, 0.6), 0, CE + 0.3, 0, 0.05); D.add(ceil);
    const rail = M(0x2a2a2a, 0.4, 0.6); for (let k = 0; k < 24; k++) { const a = k / 24 * 6.28; D.add(W.cyl(0.04, 0.04, 1.1, rail, Math.cos(a) * 6.5, FL + 0.55, Math.sin(a) * 6.5, 6)); } const rr = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.05, 6, 64), rail); rr.rotation.x = Math.PI / 2; rr.position.y = FL + 1.1; D.add(rr);
    W.people = []; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + 0.3; if (Math.abs(Math.atan2(Math.sin(a - 0.97), Math.cos(a - 0.97))) < 0.7 || Math.abs(Math.atan2(Math.sin(a + 0.76), Math.cos(a + 0.76))) < 0.6) continue; const d = 7.5 + r() * 2.5, g = new THREE.Group(); g.position.set(Math.cos(a) * d, FL, Math.sin(a) * d); g.add(W.cyl(0.22, 0.22, 1.1, M([0x2a4a8a, 0xd84a2a, 0x3a3a3a, 0x6a8a4a, 0xe8e8e8][k % 5], 0.7), 0, 0.55, 0, 8)); g.add(W.sph(0.17, M(0xe8c8a8, 0.6), 0, 1.3, 0, 8)); D.add(g); W.people.push(g); }
    W.ball = new THREE.Group(); D.add(W.ball); const gold = M(0xe0b040, 0.22, 1.0); W.ball.add(W.sph(BR, gold, 0, 0, 0, 40)); for (let k = -3; k <= 3; k++) { const y = k * 0.75, rad = Math.sqrt(BR * BR - y * y) + 0.01; const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.03, 6, 48), M(0x8a6a2a, 0.4, 0.9)); ring.rotation.x = Math.PI / 2; ring.position.y = y; W.ball.add(ring); }
    W.ball.children.forEach(o => o.castShadow = true);
    const cm = M(0x3a3a3a, 0.4, 0.8), dm = M(0xd8d8d8, 0.3, 0.8);
    W.cables = [...Array(8)].map((_, k) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 8), cm); D.add(m); m.userData.a = k / 8 * 6.28; return m; });
    W.damp = [...Array(8)].map((_, k) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1, 10), dm); D.add(g); g.userData.a = k / 8 * 6.28 + 0.2; return g; });
    W.dampBase = W.damp.map(g => { const a = g.userData.a; const b = W.box(0.8, 0.5, 0.8, M(0x3a3a3a, 0.5, 0.6), Math.cos(a) * 5, FL + 0.25, Math.sin(a) * 5, 0.05); D.add(b); return b; });
    W.xray = [...W.ghost];
    // wind + weather
    W.wind = [...Array(9)].map((_, k) => W.add(W.flow([[-170, 60 + k * 12, -30 + (k % 3) * 20], [-60, 62 + k * 12, -20 + (k % 3) * 20], [60, 58 + k * 12, -25 + (k % 3) * 20], [170, 60 + k * 12, -30 + (k % 3) * 20]], '#e8f4ff', 0.25, 6)));
  },
  update(W, C, t) {
    const { LS } = C, xr = !!W.shot?.xray;
    const A = key([[0, 0.004], [LS[1], 0.006], [LS[1] + 2, 0.035], [LS[5], 0.03], [LS[8], 0.02], [LS[9], 0.004], [LS[9] + 1, 0.012], [LS[10], 0.01], [LS[10] + 1, 0.004], [LS[11], 0.006], [LS[12], 0.0]], t);
    const ph = Math.sin(W0 * t), T = W.tower; T.rotation.z = A * ph;
    W.secs.forEach(m => m.visible = !xr);
    const bOn = t > LS[3]; const drop = bOn ? eo(pr(t, LS[3] + 0.2, LS[3] + 2.2)) : 0;
    const B = key([[0, 0], [LS[5], 0], [LS[5] + 1.5, 1.0], [LS[8], 0.8], [LS[9], 0.25], [LS[9] + 1, 1.4], [LS[10], 1.3], [LS[10] + 1, 0.3], [LS[11], 0.5], [LS[12], 0.15]], t);
    const bx = -B * ph, by = BC + (1 - drop) * 10 + (1 - Math.cos(bx / 12)) * 12; W.ball.visible = bOn; W.ball.position.set(bx, by, 0);
    W.cables.forEach(m => { const a = m.userData.a; m.visible = bOn; orient(m, new THREE.Vector3(Math.cos(a) * 2.2, CE, Math.sin(a) * 2.2), new THREE.Vector3(bx + Math.cos(a) * 1.6, by + 2.2, Math.sin(a) * 1.6)); });
    const dOn = t > LS[7]; W.damp.forEach((g, k) => { const a = g.userData.a; g.visible = dOn; W.dampBase[k].visible = dOn; orient(g, new THREE.Vector3(Math.cos(a) * 5, FL + 0.5, Math.sin(a) * 5), new THREE.Vector3(bx + Math.cos(a) * 1.9, by - 1.9, Math.sin(a) * 1.9)); });
    W.people.forEach(p => p.visible = t > LS[10]);
    const wOn = (t > LS[1] && t < LS[3]) || (t > LS[5] && t < LS[6]) || t > LS[9] && t < LS[10] || (t > LS[11] && t < LS[12]); W.wind.forEach(f => { f.visible = wOn && !xr; f.userData.speed = t > LS[9] ? 6 : 4; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [8, 1.9, 88], l0 = [0, 22, 0], a0 = inView(c0, l0, 5.5, 0.2, 0.45);
    sh(0, L(1), { cam: c0, cam2: [8.4, 2, 89], look: l0, fov: 62, shadow: 60, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(3), { cam: [70, 150, 95], cam2: [64, 146, 90], look: [0, 128, 0], fov: 56, shadow: 120 });
    sh(L(3), L(4), { cam: [15, 141, 22], cam2: [14, 140.5, 21], look: [0, 141, 0], fov: 58, shadow: 30, xray: true });
    sh(L(4), L(5), { cam: [7, 137, 9], cam2: [6.5, 137.5, 8.5], look: [0, 138, 0], fov: 58, shadow: 20, xray: true });
    sh(L(5), L(7), { cam: [0, 122, 95], cam2: [0, 124, 90], look: [0, 118, 0], fov: 56, shadow: 120, xray: true });
    sh(L(7), L(8), { cam: [7, 134.8, 8], cam2: [6.5, 135, 7.5], look: [0, 135.2, 0], fov: 60, shadow: 20, xray: true });
    sh(L(8), L(9), { cam: [24, 140, 36], cam2: [22, 140, 33], look: [0, 136, 0], fov: 58, shadow: 40, xray: true });
    sh(L(9), L(10), { cam: [11, 139, 15], cam2: [10, 139, 14], look: [0, 138, 0], fov: 58, shadow: 30, xray: true, wx: 'drizzle' });
    sh(L(10), L(11), { cam: [8.5, 135.6, -8], cam2: [8, 135.8, -7.5], look: [0, 137.8, 0], fov: 60, shadow: 25, xray: true });
    sh(L(11), L(12), { cam: [60, 110, 85], cam2: [56, 108, 80], look: [0, 110, 0], fov: 58, shadow: 120 });
    const cF = [6.5, FL + 1.75, 9.5], lF = [0, BC - 0.5, 0], aF = inView(cF, lF, 4.3, FL, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [6.8, FL + 1.8, 9.9], look: lF, fov: 62, shadow: 25, xray: true, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['tall', 0, 'A VERY TALL TOWER', 'n'], ['sways', 1, 'THE TOP SWAYS', 'p'], ['calm', 2, 'CALM IT DOWN', 'n'], ['ball', 3, 'A GIANT STEEL BALL', 'n'], ['six', 4, '600+ TONNES', 'n'],
    ['other', 5, 'IT SWINGS THE OTHER WAY', 'n'], ['against', 6, 'PULLING AGAINST THE SWAY', 'ok'], ['absorbers', 7, 'SHOCK ABSORBERS', 'n'], ['dies', 8, 'THE SWAY DIES AWAY', 'ok'], ['metre', 9, 'SWINGS 1 M OR MORE', 'n'],
    ['gold', 10, 'PAINTED GOLD', 'ok'], ['calmly', 11, 'CALM, EVEN IN A STORM', 'ok'], ['damper', 12, 'TUNED MASS DAMPER', 'ok']],
  pins: [],
}, AS);
