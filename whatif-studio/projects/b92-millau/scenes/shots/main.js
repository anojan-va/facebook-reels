// Millau Viaduct — valley floor y=0 along z, plateaus (top y=60) at |x|>150. Bridge along x at deck y=62, seven piers at x=-120..120.
// Deck is launched from the west plateau (slides +x). Masts + fan cables, wind shields, cars. Cloud layers fill the valley.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['alps_field', 'farmland_overcast'], tex: ['dirty_concrete', 'rock_wall_10', 'leafy_grass', 'forest_ground_04', 'asphalt_02', 'brown_planks_05', 'rusty_metal_02'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const PX = [-120, -80, -40, 0, 40, 80, 120], DY = 62, PH = x => DY - 0.8;

reel({
  env: { hdri: 'alps_field', sunI: 3.2, envI: 1.0, skyRadius: 380, skyHeight: 15 }, ground: { tex: 'leafy_grass', rep: 10, radius: 700, tint: '#7f8a62' },
  build(W) {
    const r = rngf(92), conc = W.pbr('dirty_concrete', { rep: 2, tint: '#eeeae2' }), rock = W.pbr('rock_wall_10', { rep: 6 }), grass = W.pbr('leafy_grass', { rep: 10 });
    [-1, 1].forEach(s => { W.add(W.box(300, 60, 800, rock, s * 300, 30, 0, 1)); W.add(W.box(300, 0.6, 800, grass, s * 300, 60.3, 0, 0.1)); });
    for (let i = 0; i < 90; i++) { const s = i % 2 ? -1 : 1; W.place(i % 3 ? 'shrub_03' : 'shrub_04', s * (160 + r() * 200), -350 + r() * 700, 5 + r() * 5, r() * 6, 60.6); }
    for (let i = 0; i < 60; i++) W.place(i % 2 ? 'shrub_03' : 'shrub_04', -140 + r() * 280, -300 + r() * 600, 5 + r() * 6, r() * 6, 0);
    const riv = new THREE.Mesh(new THREE.PlaneGeometry(14, 900), W.waterM('#4f6a5a', 0.95, 30)); riv.rotation.x = -Math.PI / 2; riv.position.set(20, 0.15, 0); W.add(riv);
    // clouds in the valley: stacked soft layers
    const cm = i => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.09, depthWrite: false });
    W.clouds = []; for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(300, 800), cm(i)); c.rotation.x = -Math.PI / 2; c.position.set(0, 16 + i * 5, 0); W.add(c); W.clouds.push(c); }
    // piers: tapered shaft + split top legs
    W.piers = PX.map((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, 0); const h = 44; g.add(W.box(9, h, 6, conc, 0, h / 2, 0, 0.2)); [-1, 1].forEach(s => g.add(W.box(3.4, DY - h - 0.8, 5, conc, s * 2.6, h + (DY - h - 0.8) / 2, 0, 0.2))); W.add(g); return g; });
    W.splitTops = W.piers.map(g => g.children.slice(1));
    // launch track on west plateau
    W.add(W.box(160, 1.2, 12, conc, -230, 61.2, 0, 0.1));
    // deck group (launches +x)
    const D = new THREE.Group(); W.add(D); W.deck = D;
    D.add(W.box(300, 2.2, 12, W.pbr('rusty_metal_02', { rep: 2, tint: '#9aa0a6' }), 0, DY, 0, 0.05)); D.add(W.box(300, 0.2, 11, W.pbr('asphalt_02', { rep: 4 }), 0, DY + 1.2, 0, 0.01));
    for (let i = 0; i < 30; i++) D.add(W.box(4, 0.08, 0.25, W.mat.white, -145 + i * 10, DY + 1.32, 0, 0.01));
    W.nose = W.box(20, 2.6, 4, W.mat.yellow, 160, DY, 0, 0.05); D.add(W.nose);
    W.jacks = []; PX.forEach(x => { const j = W.box(4, 1.4, 4, W.mat.yellow, x, DY - 1.8, 4.5, 0.05); W.add(j); W.jacks.push(j); });
    // wind shields
    W.shields = [-1, 1].map(s => { const m = W.box(300, 3, 0.15, W.mat.glass, 0, DY + 2.8, s * 5.8, 0.01); D.add(m); return m; });
    // masts + cables (attached to deck group so they ride along)
    W.masts = PX.map(x => { const g = new THREE.Group(); g.position.set(x, DY + 1, 0); g.add(W.box(1.6, 30, 1.6, W.mat.white, 0, 15, 0, 0.05)); D.add(g); return g; });
    W.cables = []; PX.forEach(x => { for (let k = 1; k <= 6; k++) [-1, 1].forEach(s => { const c = W.line(new THREE.Vector3(x, DY + 29 - k * 0.8, 0), new THREE.Vector3(x + s * k * 3.2, DY + 1.3, 0), 0.08, W.mat.galv); D.add(c); W.cables.push([c, k]); }); });
    // cars
    W.cars = [...Array(6)].map((_, i) => { const c = new THREE.Group(); const col = [W.mat.red, W.mat.blue, W.mat.white, W.mat.yellow, W.mat.dark, W.mat.green][i]; c.add(W.box(4.2, 1.1, 1.9, col, 0, 0.75, 0, 0.2)); c.add(W.box(2.4, 0.8, 1.7, W.mat.glass, -0.2, 1.6, 0, 0.2)); c.position.set(-150, DY + 1.3, i % 2 ? 2.6 : -2.6); W.add(c); return c; });
    W.gapArrow = W.flow([[-150, 64, -10], [150, 64, -10]], '#ff8a3a', 0.5, 6); W.add(W.gapArrow);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    const cl = t < LS[2] ? 1 : t < LS[11] ? 0.2 : 0.8; W.clouds.forEach((c, i) => { c.material.opacity = 0.09 * cl; c.position.x = Math.sin(t * 0.1 + i) * 6; });
    fl(W.gapArrow, t > LS[2] - 0.2 && t < LS[3], 6);
    // piers grow line 3
    const pg = pr(t, LS[3], LS[4] - 0.3); W.piers.forEach((g, i) => { const k = Math.max(0.01, Math.min(1, pg * 1.6 - i * 0.1)); g.scale.y = t < LS[3] ? 0.01 : eo(k); g.visible = t > LS[3] - 0.1; });
    // deck: shown on plateau from line 5, launched line 6
    const lp = sm(pr(t, LS[6], LS[7] - 0.3)), dx = lerp(-300, 0, t < LS[6] ? 0 : lp); W.deck.position.x = dx; W.deck.visible = t > LS[5] - 0.2;
    W.nose.visible = t < LS[7]; W.jacks.forEach(j => { j.visible = t > LS[6] - 0.3 && t < LS[7]; j.position.y = DY - 1.8 + 0.25 * Math.sin(t * 8); });
    const mk = pr(t, LS[7], LS[8] - 0.5); W.masts.forEach((m, i) => { const k = Math.max(0.01, Math.min(1, mk * 2 - i * 0.12)); m.visible = t > LS[7]; m.scale.y = eo(k); });
    W.cables.forEach(([c, k]) => c.visible = t > LS[8] + k * 0.35);
    W.shields.forEach(m => m.visible = t > LS[9] - 0.2);
    // cars
    W.cars.forEach((c, i) => { const on = t > LS[11] - 0.5 || (t > LS[10] && t < LS[11]); c.visible = on; const sp = 22, dir = i % 2 ? -1 : 1; const x = ((t - LS[10]) * sp + i * 55) % 340 - 170; c.position.x = dir * x; c.rotation.y = dir > 0 ? 0 : Math.PI; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-100, 80, -150], cam2: [-90, 78, -140], look: [20, 22, 40], fov: 56, shadow: 200, focus: [0, 20, 0] });
    const a1 = [-153, 60.6, -20], l1 = [40, 40, 30], c1 = rob(a1, l1, 8.5, 3);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] - 1, c1[1] + 0.3, c1[2] - 0.5], look: l1, fov: 56, shadow: 100, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [0, 110, -150], cam2: [0, 104, -140], look: [0, 30, 0], fov: 54, shadow: 300, focus: [0, 30, 0] });
    sh(L(3), L(4), { cam: [60, 20, -110], cam2: [56, 24, -100], look: [0, 30, 0], fov: 56, shadow: 200, focus: [0, 30, 0] });
    sh(L(4), L(5), { cam: [14, 54, -26], cam2: [12, 56, -22], look: [0, 50, 0], fov: 54, shadow: 60, focus: [0, 50, 0] });
    sh(L(5), L(6), { cam: [-150, 72, -40], cam2: [-148, 70, -36], look: [-225, 62, 0], fov: 56, shadow: 120, focus: [-230, 62, 0] });
    sh(L(6), L(7), { cam: [-60, 56, -80], cam2: [-50, 58, -74], look: [-60, 58, 0], fov: 56, shadow: 200, focus: [-80, 60, 0] });
    sh(L(7), L(8), { cam: [30, 80, -70], cam2: [24, 82, -62], look: [0, 72, 0], fov: 56, shadow: 160, focus: [0, 72, 0] });
    sh(L(8), L(9), { cam: [18, 66, -18], cam2: [14, 67, -16], look: [0, 80, 0], fov: 58, shadow: 80, focus: [0, 80, 0] });
    sh(L(9), L(10), { cam: [-34, 66.5, -9], cam2: [-30, 66.5, -9], look: [10, 65, 0], fov: 56, shadow: 80, focus: [0, 64, 0] });
    sh(L(10), L(11), { cam: [0, 130, -90], cam2: [8, 126, -84], look: [0, 40, 10], fov: 54, shadow: 300, focus: [0, 60, 0] });
    sh(L(11), L(12), { cam: [-40, 70, -40], cam2: [-30, 70, -38], look: [20, 64, 0], fov: 56, shadow: 160, focus: [0, 64, 0] });
    const aF = [-153, 60.6, -18], lF = [10, 60, 20], cF = rob(aF, lF, 9, 3.2);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 2, cF[1] + 0.6, cF[2] - 2], look: lF, fov: 56, shadow: 200, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['clouds', 0, 'A VALLEY FULL OF CLOUDS', 'n'], ['road', 1, 'A ROAD ACROSS?', 'n'], ['wide', 2, '2.5 KM WIDE', 'p'], ['piers', 3, 'TALLER THAN THE EIFFEL TOWER', 'p'], ['splits', 4, 'SPLIT TOP: IT CAN BEND', 'ok'],
    ['steel', 5, 'STEEL DECK BUILT ON LAND', 'n'], ['push', 6, 'PUSHED OUT, PIER TO PIER', 'n'], ['mast', 7, 'A STEEL MAST ON EACH', 'n'], ['cables', 8, 'CABLES LIKE A HARP', 'ok'], ['shields', 9, 'GLASS WIND SHIELDS', 'ok'],
    ['curves', 10, 'A GENTLE CURVE', 'n'], ['minute', 11, 'ACROSS IN ONE MINUTE', 'ok'], ['viaduct', 12, 'MILLAU VIADUCT', 'ok']],
  pins: [],
}, AS);
