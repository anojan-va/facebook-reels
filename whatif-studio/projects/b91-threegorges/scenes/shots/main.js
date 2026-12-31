// Three Gorges Dam — valley along z (river flows toward -z), cliffs at |x|>46, dam across at z=0. Downstream town at z -70.
// Diversion channel on +x side, ship locks staircase on -x side (x -40..-30), lab (x-ray) at V: dam section with penstock + turbine.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['dirty_concrete', 'rock_wall_10', 'leafy_grass', 'forest_ground_04', 'red_brick_03', 'white_plaster_02', 'brown_planks_05', 'rusty_metal_02', 'metal_plate'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const V = [0, 0, 900], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const DH = 34, NB = 12;

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.0, envI: 1.0 }, ground: { tex: 'forest_ground_04', rep: 8, radius: 600, tint: '#7a7a62' },
  build(W) {
    const r = rngf(91), conc = W.pbr('dirty_concrete', { rep: 3, tint: '#ece8de' }), rock = W.pbr('rock_wall_10', { rep: 6 }), grass = W.pbr('leafy_grass', { rep: 8 });
    // cliffs both sides, stepped for a gorge look
    [-1, 1].forEach(s => { [[46, 40], [70, 56], [100, 70]].forEach(([x, h], i) => { W.add(W.box(30 + i * 10, h, 700, rock, s * (x + 10 + i * 5), h / 2, 0, 1)); W.add(W.box(30 + i * 10, 0.5, 700, grass, s * (x + 10 + i * 5), h + 0.2, 0, 0.1)); }); });
    for (let i = 0; i < 70; i++) { const s = i % 2 ? -1 : 1; W.place(i % 3 ? 'shrub_03' : 'shrub_04', s * (60 + r() * 60), -300 + r() * 600, 4 + r() * 4, r() * 6, i % 5 ? 40.5 : 56.5); }
    // river bed water: downstream + upstream (lake)
    W.down = new THREE.Mesh(new THREE.PlaneGeometry(92, 340), W.waterM('#5f6a4a', 0.95, 20)); W.down.rotation.x = -Math.PI / 2; W.down.position.set(0, 2, -174); W.add(W.down);
    W.lake = new THREE.Mesh(new THREE.PlaneGeometry(92, 360), W.waterM('#4f6a5a', 0.95, 20)); W.lake.rotation.x = -Math.PI / 2; W.lake.position.set(0, 2, 184); W.add(W.lake);
    W.gap = new THREE.Mesh(new THREE.PlaneGeometry(92, 10), W.waterM('#5f6a4a', 0.95, 4)); W.gap.rotation.x = -Math.PI / 2; W.gap.position.set(0, 2, 0); W.add(W.gap);
    // flooded town downstream (left bank shelf at x -30..-44)
    W.town = []; for (let i = 0; i < 10; i++) { const x = -34 + (i % 2) * 6 - 4, z = -60 - Math.floor(i / 2) * 9; const h = W.hut(x, z, 4.5, 4, r() * 0.4, { h: 3, wallTex: i % 2 ? 'white_plaster_02' : 'red_brick_03' }); h.position.y = 2.2; W.town.push(h); }
    W.add(W.box(20, 2.2, 60, W.pbr('forest_ground_04', { rep: 4 }), -36, 1.1, -78, 0.2));
    W.flood = new THREE.Mesh(new THREE.PlaneGeometry(26, 70), W.waterM('#6a6248', 0.85, 6)); W.flood.rotation.x = -Math.PI / 2; W.flood.position.set(-34, 3.6, -78); W.add(W.flood);
    // diversion channel (+x side)
    W.chan = W.box(10, 0.3, 120, new THREE.MeshStandardMaterial({ color: 0x4a4436, roughness: 1 }), 38, 2.3, 0, 0.05); W.add(W.chan);
    W.chanW = new THREE.Mesh(new THREE.PlaneGeometry(9, 120), W.waterM('#5f6a4a', 0.95, 8)); W.chanW.rotation.x = -Math.PI / 2; W.chanW.position.set(38, 2.6, 0); W.add(W.chanW);
    // dam: rows of blocks that appear in sequence
    W.blocks = []; for (let j = 0; j < NB; j++) for (let i = 0; i < 9; i++) { const b = W.box(9.6, DH / NB - 0.05, 12 - j * 0.55, conc, -40 + i * 10 + 0.0, (j + 0.5) * DH / NB, -j * 0.27, 0.05); W.add(b); W.blocks.push([b, j, i]); }
    W.crest = W.box(96, 1.2, 6, conc, 0, DH + 0.6, -3, 0.05); W.add(W.crest);
    W.spill = []; for (let i = 0; i < 7; i++) { const g = W.box(2.2, 6, 0.4, new THREE.MeshStandardMaterial({ color: 0x2a3a48, metalness: 0.5, roughness: 0.5 }), -18 + i * 6, DH - 4, 2.6, 0.02); W.add(g); W.spill.push(g); }
    W.ph = W.box(70, 10, 10, W.pbr('metal_plate', { rep: 3, tint: '#d8dcdc' }), 0, 5, -14, 0.1); W.add(W.ph);
    // ship locks: five chambers stepping down along -z on x=-30 shelf inside left cliff
    W.locks = []; for (let i = 0; i < 5; i++) { const z = 30 - i * 16, y = 30 - i * 7; W.add(W.box(2, y + 4, 16, conc, -26, (y + 4) / 2, z, 0.05)); W.add(W.box(2, y + 4, 16, conc, -38, (y + 4) / 2, z, 0.05)); const w = new THREE.Mesh(new THREE.PlaneGeometry(10, 15.6), W.waterM('#4f6a5a', 0.95, 2)); w.rotation.x = -Math.PI / 2; w.position.set(-32, y, z); W.add(w); W.locks.push(w); W.add(W.box(10, 0.6, 0.6, new THREE.MeshStandardMaterial({ color: 0x2a3a48, metalness: 0.5 }), -32, y + 1, z - 8, 0.02)); }
    W.ship = new THREE.Group(); W.ship.add(W.box(3.6, 1.4, 10, W.mat.white, 0, 0.5, 0)); W.ship.add(W.box(2.6, 1.6, 2.4, W.mat.red, 0, 1.9, -3)); W.add(W.ship);
    // flows
    W.rflow = [-30, -15, 0, 15, 30].map(x => W.add(W.flow([[x, 2.3, 120], [x, 2.3, 0], [x, 2.3, -200]], '#e8f4ff', 0.35, 8)));
    W.cflow = [36, 40].map(x => W.add(W.flow([[x, 2.9, 60], [x, 2.9, -60]], '#e8f4ff', 0.35, 6)));
    W.sflow = [-12, 0, 12].map(x => W.add(W.flow([[x, DH - 3, 4], [x, DH - 6, -4], [x, 6, -16], [x, 2.4, -60]], '#e8f4ff', 0.5, 6)));
    W.pylons = [[-60, -30], [-90, -60], [-120, -90]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 56.7, z); [-1, 1].forEach(s => g.add(W.box(0.5, 22, 0.5, W.mat.galv, s * 2, 11, 0, 0.01))); g.add(W.box(8, 0.5, 0.5, W.mat.galv, 0, 21, 0, 0.01)); W.add(g); return g; });
    W.power = W.add(W.flow([[-20, 10, -18], [-60, 78, -30], [-90, 78, -60], [-120, 78, -90]], '#ffd84a', 0.4, 8));
    // lab: dam cross-section seen from +x
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    const sh = new THREE.Shape(); sh.moveTo(6, 0); sh.lineTo(6, 34); sh.lineTo(2, 34); sh.lineTo(-22, 0); sh.closePath();
    const sec = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }), conc); sec.rotation.y = Math.PI / 2; sec.position.set(-1.5, 0, 0); LB.add(sec);
    LB.add(W.box(3.2, 1, 80, new THREE.MeshStandardMaterial({ color: 0x5a5048, roughness: 1 }), 0, -0.5, 0, 0.02));
    W.lWater = W.box(2.8, 1, 30, new THREE.MeshStandardMaterial({ color: 0x3a8ab0, transparent: true, opacity: 0.55, depthWrite: false }), 0, 15, 21, 0.01); LB.add(W.lWater);
    W.pen = W.tube([new THREE.Vector3(0, 24, 6.2), new THREE.Vector3(0, 20, 2), new THREE.Vector3(0, 8, -10), new THREE.Vector3(0, 3, -18)], 1.1, new THREE.MeshStandardMaterial({ color: 0x3a8ab0, transparent: true, opacity: 0.45, depthWrite: false })); LB.add(W.pen);
    W.rot = new THREE.Group(); W.rot.position.set(0, 3, -20); LB.add(W.rot); for (let i = 0; i < 6; i++) { const b = W.box(0.2, 1.8, 0.5, W.mat.brass, 0, 0.9, 0, 0.02); const p = new THREE.Group(); p.rotation.x = i * Math.PI / 3; p.add(b); W.rot.add(p); }
    W.gen = W.cyl(1.8, 1.8, 2.4, new THREE.MeshStandardMaterial({ color: 0x8a8a90, metalness: 0.7, roughness: 0.3, emissive: 0x000000 }), 0, 6, -20, 32); LB.add(W.gen); LB.add(W.box(0.4, 3, 0.4, W.mat.steel, 0, 4.2, -20, 0.01));
    W.lf = [0.4, -0.4].map(o => W.add(W.flow([[V[0] + 1.7, V[1] + 24 + o, V[2] + 6.2], [V[0] + 1.7, V[1] + 20 + o, V[2] + 2], [V[0] + 1.7, V[1] + 8 + o, V[2] - 10], [V[0] + 1.7, V[1] + 3 + o, V[2] - 18], [V[0] + 1.7, V[1] + 2, V[2] - 30]], '#e8f4ff', 0.15, 4)));
    W.arrows = [24, 16, 8].map(y => { const a = W.box(0.3, 0.6, 6 + (34 - y) * 0.25, new THREE.MeshBasicMaterial({ color: 0xff8a3a }), 1.7, y, 8 + (34 - y) * 0.12, 0.02); LB.add(a); return a; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray; W.lab.visible = xr;
    const fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    // flood (line 0), receding later
    W.flood.visible = t < LS[3]; W.flood.position.y = 3.3 + 0.3 * Math.sin(t);
    const chan = sm(pr(t, Wt('channel', 3) - 0.5, LS[4] - 0.5)); W.chan.visible = W.chanW.visible = t > LS[3] - 0.3 && t < LS[8]; W.chanW.material.opacity = 0.95 * chan;
    const div = t > LS[4] - 0.5 && t < LS[7]; W.cflow.forEach(f => fl(f, div && t > Wt('river', 3)));
    // dam build
    const bp = pr(t, LS[4], LS[5] + 2.5) * NB, done = t > LS[5] + 2.5;
    W.blocks.forEach(([b, j]) => { const k = Math.max(0, Math.min(1, bp - j)); b.visible = t > LS[4] && k > 0; b.scale.y = Math.max(0.01, eo(k)); });
    const full = t > LS[5] + 2; W.crest.visible = full; W.spill.forEach(g => g.visible = full); W.ph.visible = t > LS[5];
    W.gap.visible = t < LS[4] + 1;
    // lake level
    const lk = t < LS[7] ? 2 : lerp(2, 30, sm(pr(t, LS[7], LS[8] - 0.4))); W.lake.position.y = lk;
    W.rflow.forEach(f => fl(f, t < LS[4] || (t > LS[0] && t < LS[3]), 4));
    W.sflow.forEach(f => fl(f, t > LS[8] - 0.3 && t < LS[10], 3));
    // locks: ship climbs steps during line 10
    const lp = Math.min(4.99, pr(t, LS[10], LS[11] - 0.3) * 5), si = 4 - Math.floor(lp);
    W.ship.visible = t > LS[10] - 0.5 && t < LS[11] + 0.5; W.ship.position.set(-32, 30 - si * 7 + 0.2, 30 - si * 16);
    W.pylons.forEach(g => g.visible = t > LS[11] - 0.4); fl(W.power, t > LS[11] - 0.2, 4);
    // lab
    const run = xr && t > Wt('pipes', 9) - 0.4; W.rot.rotation.x = run ? t * 6 : 0; W.lf.forEach(f => fl(f, run));
    W.gen.material.emissive.setRGB(run && t > Wt('turbines', 9) ? 0.3 : 0, run && t > Wt('turbines', 9) ? 0.22 : 0, 0);
    W.arrows.forEach(a => a.visible = xr && t < LS[7]); W.pen.visible = xr && t > LS[9] - 0.5; W.rot.visible = W.gen.visible = t > LS[9] - 0.5;
    W.lWater.scale.y = 30; W.lWater.position.y = 15;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-6, 10, -116], cam2: [-10, 9, -110], look: [-34, 3.5, -76], fov: 54, shadow: 80, focus: [-34, 3, -70] });
    const a1 = [43, 40.7, -50], l1 = [0, 10, 20], c1 = rob(a1, l1, 7, 5);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.5, c1[1] + 0.2, c1[2] - 0.5], look: l1, fov: 56, shadow: 60, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [0, 70, -200], cam2: [0, 64, -180], look: [0, 10, 40], fov: 52, shadow: 200, focus: [0, 4, 0] });
    sh(L(3), L(4), { cam: [26, 52, -72], cam2: [24, 50, -66], look: [38, 2, 4], fov: 54, shadow: 120, focus: [38, 2, 0] });
    sh(L(4), L(5), { cam: [30, 30, -80], cam2: [26, 32, -74], look: [0, 10, 0], fov: 54, shadow: 140, focus: [0, 10, 0] });
    sh(L(5), L(6), { cam: [10, 6, -64], cam2: [8, 5, -58], look: [0, 28, 0], fov: 58, shadow: 140, focus: [0, 20, 0] });
    sh(L(6), L(7), { cam: [V[0] + 70, V[1] + 18, V[2] + 4], cam2: [V[0] + 64, V[1] + 18, V[2] + 4], look: [V[0], V[1] + 16, V[2] + 4], fov: 50, shadow: 60, focus: [V[0], 16, V[2]], xray: true });
    sh(L(7), L(8), { cam: [20, 64, -50], cam2: [18, 66, -40], look: [0, 10, 120], fov: 56, shadow: 200, focus: [0, 20, 60] });
    sh(L(8), L(9), { cam: [-12, 30, -150], cam2: [-14, 28, -140], look: [-20, 6, -40], fov: 54, shadow: 140, focus: [-30, 3, -70] });
    sh(L(9), L(10), { cam: [V[0] + 70, V[1] + 16, V[2] - 4], cam2: [V[0] + 62, V[1] + 15, V[2] - 4], look: [V[0], V[1] + 14, V[2] - 4], fov: 50, shadow: 60, focus: [V[0], 10, V[2]], xray: true });
    sh(L(10), L(11), { cam: [-6, 46, -40], cam2: [-8, 44, -34], look: [-32, 16, 0], fov: 56, shadow: 100, focus: [-32, 20, 0] });
    sh(L(11), L(12), { cam: [30, 70, -170], cam2: [26, 66, -160], look: [-20, 30, 0], fov: 54, shadow: 200, focus: [0, 20, 0] });
    const aF = [43, 40.7, -56], lF = [0, 18, 10], cF = rob(aF, lF, 7, 5);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 2, cF[1] + 0.6, cF[2] - 2], look: lF, fov: 56, shadow: 160, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['floods', 0, 'FLOODS EVERY SUMMER', 'n'], ['power', 1, 'STOP FLOODS + MAKE POWER', 'n'], ['narrow', 2, 'A NARROW VALLEY', 'n'], ['channel', 3, 'MOVE THE RIVER ASIDE', 'n'], ['concrete', 4, 'CONCRETE, BLOCK BY BLOCK', 'n'],
    ['metres', 5, '180 M TALL', 'p'], ['weight', 6, 'ITS WEIGHT HOLDS THE WATER', 'ok'], ['lake', 7, 'A 600 KM LAKE', 'p'], ['dry', 8, 'TOWNS STAY DRY', 'ok'], ['turbines', 9, '32 TURBINES', 'ok'],
    ['locks', 10, '5-STEP SHIP LOCKS', 'n'], ['electricity', 11, 'BIGGEST POWER STATION ON EARTH', 'ok'], ['gorges', 12, 'THREE GORGES DAM', 'ok']],
  pins: [],
}, AS);
