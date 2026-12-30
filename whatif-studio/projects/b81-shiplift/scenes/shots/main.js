// Ship lift — photoreal Three.js build reel. River along z: dam across x at z -6..0 (top y 30), lake upstream (z<-6, y=28), river downstream (z>0, y=0).
// Lift shaft at x 13..27, z 4..38: four concrete towers, a steel water tank (chamber) that rides from y=0 to y=28, ropes over pulleys to counterweights,
// pinions climbing toothed racks. Upper approach trough crosses the dam at x 15..25. Ship sails along z.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'dry_meadow'], tex: ['dirty_concrete', 'rock_wall_10', 'blue_metal_plate', 'metal_plate', 'leafy_grass', 'rusty_metal_02'], mod: ['shrub_03', 'boulder_01', 'rock_07'] });
const TOP = 28, CX = 20, CZ = 21, CL = 26, CW = 7, cl = x => Math.max(0, Math.min(1, x));
const onAx = (c, l, f, y = 0) => [c[0] + (l[0] - c[0]) * f, y, c[2] + (l[2] - c[2]) * f], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.6, envI: 1.0 }, ground: { tex: 'leafy_grass', rep: 6, radius: 400 },
  build(W) {
    const r = rngf(81);
    const conc = W.pbr('dirty_concrete', { rep: 3 }), rock = W.pbr('rock_wall_10', { rep: 4 }), steel = W.pbr('blue_metal_plate', { rep: 2, metal: 0.8, tint: '#b8c4cc' }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2e33, metalness: 0.7, roughness: 0.4 });
    // valley sides
    [-1, 1].forEach(s => { const m = W.box(80, 60, 400, rock, s * 100, 20, 0, 0.5); W.add(m); });
    // river + lake
    W.river = new THREE.Mesh(new THREE.PlaneGeometry(130, 220), W.waterM('#2f6f78', 0.94, 30)); W.river.rotation.x = -Math.PI / 2; W.river.position.set(0, 0.12, 110); W.add(W.river);
    W.lake = new THREE.Mesh(new THREE.PlaneGeometry(130, 220), W.waterM('#2f6f78', 0.94, 30)); W.lake.rotation.x = -Math.PI / 2; W.lake.position.set(0, TOP, -116); W.add(W.lake);
    W.lakeBed = W.box(130, TOP - 1, 220, rock, 0, (TOP - 1) / 2, -116, 0.1); W.add(W.lakeBed);
    // dam (gap at x 13..27 for the upper approach)
    W.add(W.box(73, 31, 8, conc, -23.5, 15.5, -3, 0.2)); W.add(W.box(33, 31, 8, conc, 43.5, 15.5, -3, 0.2)); W.add(W.box(14, 24.5, 8, conc, 20, 12.25, -3, 0.2));
    // upper approach trough across the dam, out to the shaft
    const trough = new THREE.Group(); W.add(trough); trough.add(W.box(10, 1, 14, steel, CX, 24, 0, 0.05)); [-1, 1].forEach(s => trough.add(W.box(0.5, 5.5, 14, steel, CX + s * 5, 27, 0, 0.05)));
    W.troughW = W.box(9.4, 0.1, 14, W.waterM('#2f6f78', 0.9, 4), CX, TOP, 0, 0.01); W.add(W.troughW);
    W.upGate = W.box(9.2, 4.2, 0.4, dark, CX, 26.8, 6.6, 0.02); W.add(W.upGate);
    // shaft: towers + top beams
    W.tow = []; [[12, 4.5], [28, 4.5], [12, 37.5], [28, 37.5]].forEach(([x, z]) => { const m = W.box(4, 46, 5, conc, x, 23, z, 0.1); W.add(m); W.tow.push(m); });
    W.beams = W.group(); W.beams.add(W.box(20, 3, 6, conc, CX, 47, 4.5, 0.1)); W.beams.add(W.box(20, 3, 6, conc, CX, 47, 37.5, 0.1)); W.beams.add(W.box(4, 3, 30, conc, 12, 47, CZ, 0.1)); W.beams.add(W.box(4, 3, 30, conc, 28, 47, CZ, 0.1)); W.add(W.beams);
    // racks (yellow toothed strips) on the inner tower faces
    const yel = new THREE.MeshStandardMaterial({ color: 0xe8b81a, metalness: 0.5, roughness: 0.4 });
    W.racks = [[14.1, 7.2], [25.9, 7.2], [14.1, 34.8], [25.9, 34.8]].map(([x, z]) => { const g = new THREE.Group(); g.add(W.box(0.4, 44, 0.8, yel, x, 22, z, 0.01)); for (let y = 1; y < 44; y += 1.2) g.add(W.box(0.5, 0.45, 0.9, yel, x + Math.sign(CX - x) * 0.3, y, z, 0.01)); W.add(g); return g; });
    // chamber (steel tank) group
    const C = new THREE.Group(); W.add(C); W.ch = C;
    C.add(W.box(CW + 1, 0.8, CL, steel, 0, -2.9, 0, 0.05)); [-1, 1].forEach(s => C.add(W.box(0.5, 5.2, CL, steel, s * (CW / 2 + 0.25), -0.5, 0, 0.05)));
    for (let z = -CL / 2 + 1; z < CL / 2; z += 3) [-1, 1].forEach(s => C.add(W.box(0.3, 3.6, 0.3, dark, s * (CW / 2 + 0.55), -1.3, z, 0.01)));
    W.chW = W.box(CW, 0.1, CL - 0.6, W.waterM('#2f6f78', 0.9, 4), 0, -0.1, 0, 0.01); C.add(W.chW);
    W.gN = W.box(CW + 0.4, 5.2, 0.4, dark, 0, -0.5, -CL / 2, 0.02); W.gS = W.box(CW + 0.4, 5.2, 0.4, dark, 0, -0.5, CL / 2, 0.02); C.add(W.gN, W.gS);
    W.pins = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => { const g = W.cyl(1.0, 1.0, 0.5, yel, sx * (CW / 2 + 1.1), -1.5, sz * (CL / 2 - 0.8), 16); g.rotation.z = Math.PI / 2; C.add(g); return g; });
    W.clamps = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => { const m = W.box(0.9, 1.4, 1.4, new THREE.MeshStandardMaterial({ color: 0xd8301a, roughness: 0.5 }), sx * (CW / 2 + 1.4), 0.4, sz * (CL / 2 - 2.6), 0.02); C.add(m); return m; });
    W.chGlow = W.box(CW + 1.2, 4.4, CL + 0.4, new THREE.MeshBasicMaterial({ color: 0x7ad0ff, transparent: true, opacity: 0.0, depthWrite: false }), 0, -1.2, 0, 0.01); C.add(W.chGlow);
    // ropes + counterweights (outside the towers)
    const ropeM = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.6, roughness: 0.5 });
    W.ropeX = [10, 30]; W.ropes = []; W.cws = [];
    [-1, 1].forEach(s => [10, 16, 22, 28, 32].forEach(z => { const rp = W.box(0.18, 1, 0.18, ropeM, CX + s * 3.6, 0, z, 0.001); W.add(rp); W.ropes.push({ m: rp, s, z, outer: false });
      const ro = W.box(0.18, 1, 0.18, ropeM, CX + s * 12.4, 0, z, 0.001); W.add(ro); W.ropes.push({ m: ro, s, z, outer: true });
      const cw = W.box(1.8, 3, 1.8, conc, CX + s * 12.4, 0, z, 0.05); W.add(cw); W.cws.push({ m: cw, s, z }); }));
    W.pulleys = [-1, 1].map(s => { const g = new THREE.Group(); [10, 16, 22, 28, 32].forEach(z => { const p = W.cyl(1, 1, 0.4, dark, CX + s * 8, 49.2, z, 20); p.rotation.x = Math.PI / 2; p.rotation.z = Math.PI / 2; g.add(p); }); W.add(g); return g; });
    // ship
    const S = new THREE.Group(); W.add(S); W.ship = S; const hullM = new THREE.MeshStandardMaterial({ color: 0x9a2a22, roughness: 0.55, metalness: 0.2 }), deckM = new THREE.MeshStandardMaterial({ color: 0x3a3a38, roughness: 0.8 }), whiteM = new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.5 });
    S.add(W.box(5, 2.2, 18, hullM, 0, 0.2, 0, 0.3)); S.add(W.box(4.8, 0.2, 17.6, deckM, 0, 1.35, 0, 0.02)); S.add(W.box(4, 3, 3.5, whiteM, 0, 2.9, 6.5, 0.1)); S.add(W.box(4.2, 0.3, 4, deckM, 0, 4.5, 6.5, 0.02));
    for (let i = 0; i < 3; i++) S.add(W.box(4, 1.4, 3, new THREE.MeshStandardMaterial({ color: [0x2a6a9a, 0xd8a020, 0x3a8a4a][i], roughness: 0.6 }), 0, 2.1, -5 + i * 3.4, 0.05));
    // old-style lock staircase ghost
    W.locks = [...Array(5)].map((_, i) => { const m = W.box(9, 5.6, 10, new THREE.MeshStandardMaterial({ color: 0x9ad0ff, transparent: true, opacity: 0.35, depthWrite: false }), -26, 2.8 + i * 5.6 - 2.8, 30 - i * 10, 0.05); m.scale.y = 1; W.add(m); return m; });
    // quay on the east bank, where Volt stands
    W.add(W.box(16, 2, 90, conc, 42, 0.5, 70, 0.1));
    // scenery
    for (let i = 0; i < 26; i++) { const x = (r() < 0.5 ? -1 : 1) * (50 + r() * 8), z = 20 + r() * 150; W.place(i % 3 ? 'shrub_03' : 'boulder_01', x, z, 2 + r() * 2, r() * 6); }
  },
  update(W, C, t) {
    const { Wt, LS } = C;
    // chamber appears and its level
    const bk = eo(pr(t, Wt('tank', 3) - 1.2, Wt('tank', 3) + 0.6)); const chOn = t > Wt('steel', 3) - 0.3;
    const lift = sm(pr(t, Wt('rises', 8) - 1.6, Wt('top', 9) + 0.4)); const lev = lift * TOP;
    W.ch.visible = chOn; W.ch.position.set(CX, lev + 0.1 + (1 - bk) * 0.0, CZ); W.ch.scale.y = Math.max(0.02, bk);
    W.chW.visible = t > Wt('water', 3) - 0.2;
    // gates
    const gIn = t > Wt('close', 4) - 0.3; W.gS.position.y = gIn ? -0.5 : 4.4; W.gN.position.y = (t > Wt('opens', 10) - 0.4) ? 4.4 : -0.5;
    W.upGate.position.y = (t > Wt('opens', 10) - 0.4) ? 31 : 26.8;
    W.gN.visible = W.gS.visible = chOn;
    // ship path: waits downstream, sails in (line 4), rides up, sails out (line 10)
    const sin = sm(pr(t, Wt('sails', 4) - 0.4, Wt('close', 4) - 0.4)), sout = sm(pr(t, Wt('opens', 10), LS[11] + 2.5));
    let z = lerp(78, CZ - 1, sin), y = 0.1; if (t > LS[5]) y = lev + 0.1; if (sout > 0) z = lerp(CZ - 1, -40, sout); if (sout > 0.5) y = TOP;
    W.ship.position.set(CX, y, z);
    // weight balance glow (line 5)
    W.chGlow.material.opacity = 0.22 * Math.sin(Math.PI * pr(t, Wt('weighs', 5) - 0.3, LS[6] - 0.2));
    // ropes & counterweights (line 6 onwards)
    const rOn = t > Wt('ropes', 6) - 0.4, cwOn = t > Wt('counterweight', 6) - 0.6;
    W.ropes.forEach(o => { const top = 49; if (!o.outer) { const yb = lev + 0.8; o.m.visible = rOn; o.m.scale.y = Math.max(0.01, top - yb); o.m.position.y = (top + yb) / 2; } else { const yc = 46 - lev - 3; o.m.visible = cwOn; o.m.scale.y = Math.max(0.01, top - yc); o.m.position.y = (top + yc) / 2; } });
    W.cws.forEach(o => { o.m.visible = cwOn; o.m.position.y = 46 - lev - 4.5; });
    W.pulleys.forEach(g => { g.visible = rOn; g.children.forEach(p => { p.rotation.y = lev * 0.6; }); });
    W.racks.forEach(g => { g.visible = t > Wt('racks', 8) - 1.2 || t > LS[9]; });
    W.pins.forEach(p => { p.rotation.x = lev * 1.2; p.visible = t > Wt('gears', 8) - 0.6; });
    W.clamps.forEach((m, i) => { const k = sm(pr(t, Wt('grip', 11) - 0.4, Wt('grip', 11) + 0.6)); m.visible = t > Wt('safety', 11) - 0.5; m.position.x = Math.sign(m.position.x) * (CW / 2 + 1.4 + 0.5 * k); m.material.emissive = new THREE.Color(k > 0.5 ? 0x501008 : 0); });
    // lock ghost (line 2)
    W.locks.forEach((m, i) => { const k = eo(pr(t, Wt('locks', 2) - 0.3 + i * 0.35, Wt('locks', 2) + 0.4 + i * 0.35)); m.visible = k > 0.01 && t < LS[3]; m.scale.y = Math.max(0.01, k); });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    const c0 = [46, 22, 120], l0 = [10, 22, -40];
    sh(0, L(1), { cam: [60, 30, 130], cam2: [52, 26, 112], look: [0, 18, -20], fov: 54, shadow: 150, focus: [10, 10, 10] });
    const c1 = [44, 3.6, 108], l1 = [20, 14, 20], a1 = [41.5, 1.5, 96];
    sh(L(1), L(2), { cam: c1, cam2: [44.5, 3.8, 106], look: l1, fov: 54, shadow: 40, focus: a1, robot: { at: a1, ry: face(a1, c1) + 0.5, anim: 'Idle' } });
    sh(L(2), L(3), { cam: [0, 26, 68], cam2: [-4, 24, 62], look: [-26, 8, 12], fov: 54, shadow: 80, focus: [-26, 10, 10] });
    sh(L(3), L(4), { cam: [CX + 3, 18, 72], cam2: [CX + 2, 16, 64], look: [CX, 0, CZ], fov: 52, shadow: 60, focus: [CX, 0, CZ] });
    sh(L(4), L(5), { cam: [CX - 2, 10, 84], cam2: [CX - 1, 9, 74], look: [CX, 0, CZ + 4], fov: 52, shadow: 60, focus: [CX, 0, CZ + 10] });
    sh(L(5), L(6), { cam: [44, 14, 46], cam2: [42, 13, 42], look: [CX, 1, CZ], fov: 50, shadow: 40, focus: [CX, 0, CZ] });
    sh(L(6), L(8), { cam: [62, 28, 66], cam2: [58, 32, 60], look: [CX, 22, CZ], fov: 54, shadow: 90, focus: [CX, 20, CZ] });
    sh(L(8), L(9), { cam: [46, 8, 52], cam2: [46, 22, 52], look: [CX, 8, CZ], look2: [CX, 22, CZ], fov: 52, shadow: 50, focus: [CX, 12, CZ] });
    sh(L(9), L(10), { cam: [62, 36, 74], cam2: [58, 38, 68], look: [CX, 24, CZ], fov: 54, shadow: 100, focus: [CX, 24, CZ] });
    sh(L(10), L(11), { cam: [CX + 2, 54, 62], cam2: [CX + 2, 52, 44], look: [CX, 28, -6], look2: [CX, 28, -30], fov: 54, shadow: 80, focus: [CX, 28, 0] });
    sh(L(11), L(12), { cam: [40, 36, 44], cam2: [38, 35, 40], look: [CX + 3, 28, CZ + 3], fov: 50, shadow: 40, focus: [CX + 3, 28, CZ + 3] });
    const cF = [48, 4.4, 112], lF = [18, 22, 10], aF = [42, 1.5, 98];
    sh(L(12), D + 1, { cam: cF, cam2: [49, 5, 116], look: lF, fov: 56, shadow: 120, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['higher', 0, '100+ M HIGHER', 'p'], ['ships', 1, 'SHIPS NEED TO CROSS', 'n'], ['hours', 2, 'LOCKS: HOURS', 'p'], ['tank', 3, 'STEEL TANK OF WATER', 'n'], ['gates', 4, 'GATES CLOSE', 'n'],
    ['weighs', 5, 'SAME WEIGHT, SHIP OR NOT', 'ok'], ['counterweight', 6, 'COUNTERWEIGHTS', 'n'], ['push', 7, 'BALANCED', 'ok'], ['racks', 8, 'GEARS ON TOOTHED RACKS', 'n'], ['forty', 9, '~40 MINUTES', 'ok'],
    ['lake', 10, 'OUT ONTO THE LAKE', 'ok'], ['safety', 11, 'SAFETY LOCKS', 'n'], ['lift', 12, 'SHIP LIFT', 'ok']],
  pins: [],
}, AS);
