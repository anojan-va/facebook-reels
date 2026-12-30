// Tidal barrage power station — photoreal Three.js build reel. Bay at z 0..130 between headlands (land top y 9 at |x|>60 and z>130),
// open sea at z<0. Barrage across the mouth at z=0 (y 0..10): six turbine tunnels, four sluice gates, powerhouse on top.
// Sea level S(t) and bay level B(t) follow the story. Lab at V (x-ray): cross-section through one tunnel with a bulb turbine.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['dirty_concrete', 'rock_wall_10', 'leafy_grass', 'coast_sand_01', 'metal_plate'], mod: ['shrub_03', 'boulder_01', 'rock_09'] });
const V = [0, 0, 900], BW = 60, cl = x => Math.max(0, Math.min(1, x));
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const TX = [-45, -33, -21, 21, 33, 45], GX = [-9, -3, 3, 9];

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.2, envI: 1.0 }, ground: { tex: 'coast_sand_01', rep: 6, radius: 500, tint: '#9a8a70' },
  build(W) {
    const r = rngf(90);
    const conc = W.pbr('dirty_concrete', { rep: 2 }), rock = W.pbr('rock_wall_10', { rep: 5 }), grass = W.pbr('leafy_grass', { rep: 6 });
    // land around the bay
    [[-BW - 60, 120, 120, 300], [BW + 60, 120, 120, 300], [0, 200, 120, 140]].forEach(([x, z, w, d]) => { W.add(W.box(w, 9, d, rock, x, 4.5, z, 0.5)); W.add(W.box(w, 0.4, d, grass, x, 9.1, z, 0.1)); });
    // headland rocky ends dipping into the sea
    [-1, 1].forEach(s => W.add(W.box(40, 7, 30, rock, s * (BW + 30), 3.5, -12, 1)));
    // water
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700), W.waterM('#2a5a6a', 0.95, 60)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.set(0, 3, -352); W.add(W.sea);
    W.bay = new THREE.Mesh(new THREE.PlaneGeometry(2 * BW, 132), W.waterM('#2f6670', 0.95, 12)); W.bay.rotation.x = -Math.PI / 2; W.bay.position.set(0, 3, 64); W.add(W.bay);
    // barrage
    const B = new THREE.Group(); W.add(B); W.bar = B;
    B.add(W.box(2 * BW, 10, 8, conc, 0, 5, 0, 0.1)); B.add(W.box(2 * BW, 0.3, 6, new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.9 }), 0, 10.15, 0, 0.01));
    [-1, 1].forEach(s => B.add(W.box(2 * BW, 0.9, 0.3, conc, 0, 10.6, s * 3.6, 0.02)));
    TX.forEach(x => { B.add(W.box(6, 4, 0.2, new THREE.MeshStandardMaterial({ color: 0x0e1214, roughness: 1 }), x, 2.2, -4.05, 0.01)); B.add(W.box(6, 4, 0.2, new THREE.MeshStandardMaterial({ color: 0x0e1214, roughness: 1 }), x, 2.2, 4.05, 0.01)); });
    W.gates = GX.map(x => { const g = W.box(5, 6, 0.6, new THREE.MeshStandardMaterial({ color: 0x3a5a7a, metalness: 0.6, roughness: 0.4 }), x, 3, -4.4, 0.03); B.add(g); B.add(W.box(0.8, 9, 1.4, conc, x - 2.9, 14.5, -4.4, 0.02)); B.add(W.box(0.8, 9, 1.4, conc, x + 2.9, 14.5, -4.4, 0.02)); B.add(W.box(6.6, 1, 1.6, conc, x, 19.4, -4.4, 0.02)); return g; });
    W.ph = W.box(30, 7, 8, W.pbr('metal_plate', { rep: 2, tint: '#d8dcdc' }), 34, 13.5, 0, 0.1); B.add(W.ph);
    W.pylons = [[74, 42], [96, 72], [118, 102]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 9, z); [-1, 1].forEach(s => g.add(W.box(0.4, 18, 0.4, new THREE.MeshStandardMaterial({ color: 0x9aa0a4, metalness: 0.7 }), s * 1.5, 9, 0, 0.01))); g.add(W.box(6, 0.4, 0.4, new THREE.MeshStandardMaterial({ color: 0x9aa0a4, metalness: 0.7 }), 0, 17, 0, 0.01)); W.add(g); return g; });
    W.power = [W.flow([[49, 16, 0], [74, 26, 42], [96, 26, 72], [118, 26, 102]], '#ffd84a', 0.25, 8)].map(f => W.add(f));
    // flows: open mouth tide (no barrage), sluice inflow, turbine outflow
    W.mouth = [...Array(8)].map((_, i) => W.add(W.flow([[-50 + i * 14, 3.2, -40], [-50 + i * 14, 3.2, 0], [-50 + i * 14, 3.2, 40]], '#e8f4ff', 0.25, 6)));
    W.gin = GX.map(x => W.add(W.flow([[x, 4, -24], [x, 3.4, -5], [x, 3.4, 5], [x, 4, 30]], '#e8f4ff', 0.4, 6)));
    W.tout = TX.map(x => W.add(W.flow([[x, 3, 20], [x, 2.2, 4], [x, 2.2, -5], [x, 1.8, -34]], '#e8f4ff', 0.5, 6)));
    W.moon = W.sph(8, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.3, 1.25) }), -50, 60, -110); W.add(W.moon);
    for (let i = 0; i < 40; i++) { const s = i % 2 ? -1 : 1; W.place(i % 3 ? 'shrub_03' : 'boulder_01', s * (BW + 10 + r() * 80), 20 + r() * 200, 3 + r() * 3, r() * 6, 9.3); }
    // ---- lab: cross-section through a tunnel (z horizontal on screen, viewed from +x) ----
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    LB.add(W.box(4, 0.6, 60, new THREE.MeshStandardMaterial({ color: 0x5a5048, roughness: 1 }), 0, -0.3, 0, 0.02));
    LB.add(W.box(4.2, 5.4, 12, conc, 0, 7.3, 0, 0.05)); LB.add(W.box(4.2, 0.6, 12, conc, 0, 0.3, 0, 0.05));
    W.lBay = W.box(3.8, 1, 24, new THREE.MeshStandardMaterial({ color: 0x3a8ab0, roughness: 0.2, transparent: true, opacity: 0.55, depthWrite: false }), 0, 0, 18, 0.01); LB.add(W.lBay);
    W.lSea = W.box(3.8, 1, 24, new THREE.MeshStandardMaterial({ color: 0x2a6a90, roughness: 0.2, transparent: true, opacity: 0.55, depthWrite: false }), 0, 0, -18, 0.01); LB.add(W.lSea);
    W.lTun = W.box(3.6, 4, 12, new THREE.MeshStandardMaterial({ color: 0x3a8ab0, transparent: true, opacity: 0.3, depthWrite: false }), 0, 2.6, 0, 0.01); LB.add(W.lTun);
    W.gen = W.cyl(1.0, 1.0, 3, new THREE.MeshStandardMaterial({ color: 0x8a8a90, metalness: 0.7, roughness: 0.3, emissive: 0x000000 }), 0, 2.6, 1.8, 24); W.gen.rotation.x = Math.PI / 2; LB.add(W.gen); LB.add(W.sph(1.0, W.gen.material, 0, 2.6, 3.3));
    W.rotor = new THREE.Group(); W.rotor.position.set(0, 2.6, -0.2); LB.add(W.rotor); W.rotor.add(W.sph(0.55, new THREE.MeshStandardMaterial({ color: 0xe8b81a, metalness: 0.6, roughness: 0.3 }), 0, 0, 0));
    for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.rotation.z = i * Math.PI / 2; const b = W.box(0.5, 1.5, 0.12, new THREE.MeshStandardMaterial({ color: 0xe8b81a, metalness: 0.6, roughness: 0.3 }), 0, 1.1, 0, 0.02); b.rotation.y = 0.5; p.add(b); W.rotor.add(p); }
    W.lStrut = W.box(0.3, 1.6, 0.3, conc, 0, 4.0, 1.8, 0.01); LB.add(W.lStrut);
    W.lGate = W.box(3.8, 4.2, 0.4, new THREE.MeshStandardMaterial({ color: 0x3a5a7a, metalness: 0.6 }), 0, 2.6, -5.8, 0.02); LB.add(W.lGate);
    W.lFlow = [1.6, 2.6, 3.6].map(y => W.add(W.flow([[V[0] + 2.1, y, V[2] + 6], [V[0] + 2.1, y, V[2]], [V[0] + 2.1, y, V[2] - 6]], '#e8f4ff', 0.08, 4)));
    W.lCable = W.add(W.flow([[V[0] + 2.1, 3.6, V[2] + 2.5], [V[0] + 2.1, 7, V[2] + 2.5], [V[0] + 2.1, 10.4, V[2] + 3]], '#ffd84a', 0.08, 3));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.lab.visible = xr;
    // levels
    let S, Bv; if (t < LS[3]) { S = Bv = 3 + 1.8 * Math.sin(t * 0.9); }
    else if (t < LS[5]) { S = Bv = 2; }
    else if (t < LS[6]) { S = lerp(2, 5.2, sm(pr(t, LS[5], LS[5] + 2.5))); Bv = lerp(2, 5, sm(pr(t, LS[5] + 0.8, LS[6] - 0.2))); }
    else if (t < LS[7]) { S = 5.2; Bv = 5; }
    else if (t < LS[8]) { S = lerp(5.2, 1.0, sm(pr(t, LS[7], LS[8] - 0.4))); Bv = 5; }
    else if (t < LS[10]) { S = 1.0; Bv = lerp(5, 3.2, pr(t, LS[8] + 0.5, LS[10])); }
    else if (t < LS[11]) { S = lerp(1.0, 4.2, sm(pr(t, LS[10], LS[11]))); Bv = 3.2; }
    else { S = 3.4 + 0.6 * Math.sin(t * 0.5); Bv = 3.4; }
    W.sea.position.y = S; W.bay.position.y = Bv;
    const bk = eo(pr(t, Wt('barrage', 3) - 1.2, Wt('bay', 3) + 0.8)); W.bar.visible = bk > 0.01; W.bar.scale.set(1, Math.max(0.01, bk), Math.max(0.01, bk) > 0.01 ? 1 : 0.01);
    const tide = Math.cos(t * 0.9); W.mouth.forEach(f => { fl(f, t < LS[3] + 0.5, tide > 0 ? 3 : -3); });
    const gOpen = (t > Wt('gates', 5) - 0.3 && t < Wt('close', 6) - 0.2) || t > LS[11]; W.gates.forEach(g => { g.position.y = 3 + (gOpen ? 7 : 0); }); W.gin.forEach(f => fl(f, t > Wt('gates', 5) && t < Wt('close', 6) - 0.2, 3));
    const run = t > Wt('open', 8) - 0.3 && t < LS[10]; W.tout.forEach(f => fl(f, run, 3));
    W.power.forEach(f => fl(f, t > Wt('generator', 9) - 0.2, 3)); W.pylons.forEach(g => g.visible = t > LS[9] - 0.2);
    W.moon.visible = (t > LS[2] && t < LS[3]) || t > LS[11];
    // lab
    const lv = (m, h, zc) => { m.scale.y = Math.max(0.01, h); m.position.y = h / 2; };
    lv(W.lBay, Bv + 1.2); lv(W.lSea, S + 1.2);
    const labRun = (t > Wt('open', 8) - 0.3 && t < LS[10]) || t > Wt('both', 10) - 0.4, rev = t > Wt('both', 10) - 0.4 && t < LS[11];
    W.lGate.visible = !labRun && t > LS[4] + 0.6 && t < LS[8]; W.lTun.visible = labRun || t < LS[4] + 0.6;
    const spd = labRun ? (rev ? -5 : 5) : 0; W.rotor.rotation.z = t * spd; W.lFlow.forEach(f => fl(f, labRun && xr, rev ? -3 : 3)); fl(W.lCable, labRun && t > Wt('generator', 9) - 0.3 && xr, 3);
    W.gen.material.emissive.setRGB(labRun && t > Wt('generator', 9) - 0.3 ? 0.3 : 0, labRun && t > Wt('generator', 9) - 0.3 ? 0.22 : 0, 0);
    if (rev) { W.lFlow.forEach(f => f.userData.speed = -3); }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [40, 34, -110], cam2: [34, 30, -96], look: [0, 2, 40], fov: 56, shadow: 200, focus: [0, 3, 0] });
    const c1 = [82, 12.2, 18], l1 = [0, 3, -10], a1 = [74.5, 9.3, 15.3];
    sh(L(1), L(2), { cam: c1, cam2: [81, 12.3, 17.5], look: l1, fov: 54, shadow: 50, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [30, 8, 60], cam2: [26, 9, 56], look: [-50, 52, -110], fov: 56, shadow: 100, focus: [0, 3, 0] });
    sh(L(3), L(4), { cam: [70, 30, -60], cam2: [60, 28, -52], look: [0, 4, 0], fov: 56, shadow: 160, focus: [0, 4, 0] });
    sh(L(4), L(5), { cam: [V[0] + 26, V[1] + 6, V[2]], cam2: [V[0] + 24, V[1] + 6, V[2]], look: [V[0], V[1] + 5, V[2]], fov: 52, shadow: 40, focus: [V[0], 4, V[2]], xray: true });
    sh(L(5), L(6), { cam: [26, 22, -50], cam2: [22, 20, -44], look: [0, 3, 10], fov: 56, shadow: 100, focus: [0, 3, 0] });
    sh(L(6), L(7), { cam: [14, 12, -26], cam2: [12, 11, -23], look: [0, 4, -4], fov: 54, shadow: 60, focus: [0, 4, -4] });
    sh(L(7), L(8), { cam: [84, 14, -44], cam2: [78, 13, -40], look: [16, 3, 0], fov: 56, shadow: 100, focus: [20, 3, 0] });
    sh(L(8), L(9), { cam: [V[0] + 24, V[1] + 6, V[2] + 1], cam2: [V[0] + 21, V[1] + 5, V[2] + 1], look: [V[0], V[1] + 4, V[2]], fov: 52, shadow: 40, focus: [V[0], 4, V[2]], xray: true });
    sh(L(9), L(10), { cam: [V[0] + 12, V[1] + 4, V[2] + 6], cam2: [V[0] + 11, V[1] + 4.5, V[2] + 5], look: [V[0], V[1] + 3, V[2] + 1.5], fov: 52, shadow: 30, focus: [V[0], 3, V[2] + 1.5], xray: true });
    sh(L(10), L(11), { cam: [V[0] + 24, V[1] + 6, V[2] - 1], cam2: [V[0] + 21, V[1] + 5, V[2] - 1], look: [V[0], V[1] + 4, V[2]], fov: 52, shadow: 40, focus: [V[0], 4, V[2]], xray: true });
    sh(L(11), L(12), { cam: [60, 50, 160], cam2: [50, 44, 150], look: [-50, 50, -110], fov: 56, shadow: 200, focus: [0, 4, 0] });
    const cF = [86, 12.4, 24], lF = [0, 6, -4], aF = [76.6, 9.3, 20.5];
    sh(L(12), D + 1, { cam: cF, cam2: [90, 13, 28], look: lF, fov: 56, shadow: 160, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['twice', 0, 'TWICE A DAY: IN AND OUT', 'n'], ['electricity', 1, 'WATER → ELECTRICITY?', 'n'], ['exactly', 2, 'TIDES: 100% PREDICTABLE', 'ok'], ['barrage', 3, 'A BARRAGE', 'n'], ['turbines', 4, 'TUNNELS, TURBINES, SLUICE GATES', 'n'],
    ['fills', 5, 'GATES OPEN: BAY FILLS', 'n'], ['trap', 6, 'GATES CLOSE: WATER TRAPPED', 'n'], ['difference', 7, 'BIG HEIGHT DIFFERENCE', 'p'], ['spins', 8, 'WATER RUSHES OUT', 'ok'], ['generator', 9, 'GENERATOR → ELECTRICITY', 'ok'],
    ['both', 10, 'SOME SPIN BOTH WAYS', 'ok'], ['moon', 11, 'PULLED BY THE MOON', 'ok'], ['tidal', 12, 'TIDAL POWER STATION', 'ok']],
  pins: [],
}, AS);
