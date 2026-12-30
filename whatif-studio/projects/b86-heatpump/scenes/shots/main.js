// Heat pump — photoreal Three.js build reel. Frosty yard, house at the origin (8 × 6 m), outdoor unit at OU in front of the right corner, chimney.
// X-ray "lab" at V: a refrigerant loop crossing the house wall (x=0): outdoor coil (left) → compressor (bottom) → indoor coil (right) → valve (top) → back.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['leafy_grass', 'white_plaster_02', 'clay_plaster', 'corrugated_iron_02', 'red_brick_03', 'metal_plate', 'brown_planks_05'], mod: ['shrub_03', 'dead_tree_trunk_02', 'boulder_01', 'wooden_crate_01'] });
const OU = [2.6, 0, 4.0], V = [0, 0, 600], cl = x => Math.max(0, Math.min(1, x));
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
// loop path (lab coords): valve top → outdoor coil (serpentine down) → compressor → through wall → indoor coil (serpentine up) → valve
const PTS = [[0, 8.5]]; PTS.push([-5.5, 8.5]); for (let i = 0; i < 4; i++) { const y = 7.8 - i * 1.6; PTS.push([i % 2 ? -5.5 : -8.5, y], [i % 2 ? -8.5 : -5.5, y]); } PTS.push([-5.5, 1.6], [-3, 1.6]); PTS.push([3, 1.6], [5.5, 1.6]);
for (let i = 0; i < 4; i++) { const y = 2.3 + i * 1.6; PTS.push([i % 2 ? 8.5 : 5.5, y], [i % 2 ? 5.5 : 8.5, y]); } PTS.push([5.5, 8.5], [0.01, 8.5]);
const SEG = { evap0: 0.06, evap1: 0.40, comp: 0.46, cond0: 0.54, cond1: 0.88, valve: 0.97 };

reel({
  env: { hdri: 'farmland_overcast', sunI: 1.6, envI: 0.9 }, ground: { tex: 'leafy_grass', rep: 4, radius: 120, tint: '#e6eef2' },
  build(W) {
    const r = rngf(86);
    W.house = W.hut(0, 0, 8, 6, 0, { h: 3.2, wallTex: 'white_plaster_02', tint: '#f2eee8' });
    W.chim = W.box(0.7, 2.4, 0.7, W.pbr('red_brick_03', { rep: 1 }), -2.4, 4.2, -1.2, 0.02); W.add(W.chim);
    W.smk = W.smoke(-2.4, 5.5, -1.2, 0.8, 14, 0x6a6560, 3);
    // outdoor unit
    const U = new THREE.Group(); U.position.set(...OU); W.add(U); W.unit = U;
    U.add(W.box(1.1, 0.85, 0.42, new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.4, metalness: 0.2 }), 0, 0.55, 0, 0.03));
    U.add(W.box(1.12, 0.1, 0.5, new THREE.MeshStandardMaterial({ color: 0x3a3a3a }), 0, 0.08, 0, 0.01));
    const gr = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.6 })); gr.position.set(-0.15, 0.55, 0.215); U.add(gr);
    W.fan = new THREE.Group(); W.fan.position.set(-0.15, 0.55, 0.22); U.add(W.fan); for (let i = 0; i < 3; i++) { const b = W.box(0.08, 0.28, 0.01, new THREE.MeshStandardMaterial({ color: 0x9a9a9a }), 0, 0.14, 0, 0.005); const p = new THREE.Group(); p.rotation.z = i * 2.094; p.add(b); W.fan.add(p); }
    for (let i = 0; i < 6; i++) U.add(W.box(0.66, 0.012, 0.01, new THREE.MeshStandardMaterial({ color: 0x8a8a8a }), -0.15, 0.3 + i * 0.1, 0.225, 0.001));
    W.add(W.tube([[OU[0] + 0.45, 0.6, OU[2] - 0.2], [OU[0] + 0.45, 0.6, 3.2], [OU[0] + 0.45, 1.2, 3.05]], 0.03, new THREE.MeshStandardMaterial({ color: 0xc87a3a, metalness: 0.8, roughness: 0.3 })));
    // cold air with a little heat in it (orange motes), frost breath
    W.motes = [...Array(40)].map(() => { const m = W.sph(0.018, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.6, 0.15) }), 0, 0, 0); m.userData = { x: OU[0] - 3 + r() * 4, y: 0.2 + r() * 1.6, z: OU[2] - 0.5 + r() * 2.5, ph: r() }; W.add(m); return m; });
    W.sunny = false;
    for (let i = 0; i < 24; i++) { const a = r() * 6.28, d = 9 + r() * 40; W.place(i % 3 ? 'shrub_03' : 'dead_tree_trunk_02', Math.cos(a) * d, Math.sin(a) * d, 1 + r(), r() * 6); }
    W.place('wooden_crate_01', -3.6, 3.8, 1, 0.3);
    // ---- lab ----
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.xray = [LB];
    LB.add(W.box(26, 0.3, 6, new THREE.MeshStandardMaterial({ color: 0x40444a, roughness: 0.7 }), 0, -0.15, 0, 0.02));
    LB.add(W.box(0.4, 10.5, 5, new THREE.MeshStandardMaterial({ color: 0xd8cfc0, roughness: 0.9, transparent: true, opacity: 0.35, depthWrite: false }), 0, 5.25, -0.4, 0.01));
    W.lOut = W.box(12.6, 10.6, 0.1, new THREE.MeshBasicMaterial({ color: 0x3a6aa0, transparent: true, opacity: 0.12 }), -6.5, 5.3, -2.6, 0.001); LB.add(W.lOut);
    W.lIn = W.box(12.6, 10.6, 0.1, new THREE.MeshBasicMaterial({ color: 0xb06a3a, transparent: true, opacity: 0.12 }), 6.5, 5.3, -2.6, 0.001); LB.add(W.lIn);
    const curve = new THREE.CurvePath(); for (let i = 0; i < PTS.length - 1; i++) curve.add(new THREE.LineCurve3(new THREE.Vector3(PTS[i][0], PTS[i][1], 0), new THREE.Vector3(PTS[i + 1][0], PTS[i + 1][1], 0))); W.curve = curve;
    W.loopM = new THREE.MeshStandardMaterial({ color: 0xc87a3a, metalness: 0.85, roughness: 0.3 });
    W.loop = new THREE.Mesh(new THREE.TubeGeometry(curve, 900, 0.16, 10, false), W.loopM); LB.add(W.loop);
    // coil fins
    W.fins = [-7, 7].map(x => { const g = new THREE.Group(); for (let i = 0; i < 18; i++) g.add(W.box(0.04, 7.2, 1.4, new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.55 }), x - 1.5 + i * 0.18, x < 0 ? 5.0 : 5.0, 0, 0.001)); LB.add(g); return g; });
    W.comp = new THREE.Group(); W.comp.position.set(-3, 1.6, 0); LB.add(W.comp); W.comp.add(W.cyl(0.9, 0.9, 1.9, new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.5, roughness: 0.4 }), 0, 0, 0, 24)); W.comp.add(W.sph(0.9, new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.5, roughness: 0.4 }), 0, 0.95, 0));
    W.valve = W.box(0.9, 0.7, 0.7, new THREE.MeshStandardMaterial({ color: 0xe8b81a, metalness: 0.6, roughness: 0.3 }), -1.4, 8.5, 0, 0.05); LB.add(W.valve);
    W.lfan = new THREE.Group(); W.lfan.position.set(-11, 5, 0); LB.add(W.lfan); W.lfan.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.1, 8, 32), new THREE.MeshStandardMaterial({ color: 0x5a5a5a }))); W.lfan.rotation.y = Math.PI / 2;
    W.blades = new THREE.Group(); W.lfan.add(W.blades); for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.rotation.z = i * Math.PI / 2; p.add(W.box(0.3, 1.1, 0.04, new THREE.MeshStandardMaterial({ color: 0x9a9aa0, metalness: 0.5 }), 0, 0.6, 0, 0.01)); W.blades.add(p); }
    W.airC = [3, 5, 7].map(y => W.add(W.flow([[V[0] - 13, y, V[2]], [V[0] - 9, y, V[2] + 0.2], [V[0] - 4.5, y, V[2]]], '#bfe4ff', 0.08, 4)));
    W.airH = [3, 5, 7].map(y => W.add(W.flow([[V[0] + 9.4, y, V[2]], [V[0] + 11, y + 0.3, V[2] + 0.2], [V[0] + 13, y + 0.6, V[2]]], '#ff9a4a', 0.1, 4)));
    W.parts = [...Array(110)].map((_, i) => { const m = W.sph(0.2, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0); m.userData = { u: i / 110 }; LB.add(m); return m; });
    W.units = [...Array(5)].map((_, i) => { const m = W.box(1.2, 1.2, 1.2, new THREE.MeshStandardMaterial({ color: i ? 0xff7a2a : 0xf0d020, emissive: i ? 0x401000 : 0x302800 }), i ? 1 + i * 1.7 : -4.5, 11, 0, 0.1); LB.add(m); return m; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.fan.rotation.z = t * (t > LS[4] ? 9 : 0); W.blades.rotation.z = -t * 8;
    W.smk.visible = t > LS[1] - 0.2 && t < LS[2];
    W.motes.forEach(m => { const u = m.userData; m.visible = t > Wt('holds', 2) - 0.8 && t < LS[3]; m.position.set(u.x + Math.sin(t * 0.7 + u.ph * 9) * 0.3, u.y + Math.sin(t + u.ph * 7) * 0.15, u.z); });
    W.unit.visible = t > LS[3] || t < 0;
    // loop builds (line 3)
    const lk = sm(pr(t, Wt('loop', 3) - 0.6, Wt('refrigerant', 3) + 0.6)); W.loop.geometry.setDrawRange(0, Math.floor(W.loop.geometry.index.count * (t < LS[4] ? lk : 1) / 6) * 6);
    W.fins.forEach((g, i) => { g.visible = i === 0 ? t > Wt('coil', 4) - 0.6 : t > Wt('coil', 6) - 0.6; });
    W.comp.visible = t > Wt('compressor', 5) - 0.6; const sq = t > Wt('squeezes', 5) - 0.2 ? 1 + 0.06 * Math.sin(t * 14) : 1; W.comp.scale.set(sq, 1 / sq, sq);
    W.valve.visible = t > Wt('valve', 8) - 0.6;
    W.lfan.visible = t > Wt('fan', 4) - 0.6;
    W.airC.forEach(f => fl(f, t > Wt('fan', 4) - 0.3 && t < LS[11] - 0.3, 2)); W.airH.forEach(f => fl(f, t > Wt('room', 7) - 0.6 && t < LS[11] - 0.3, 2));
    // refrigerant particles — flow starts at line 4; state colour by position; reversed in summer (line 11)
    const flowOn = t > LS[4] - 0.2 && t > lk * 0 + LS[3] + 1, rev = t > Wt('reverses', 11) - 0.2; const gate = [Wt('boils', 4), Wt('squeezes', 5), Wt('flows', 6), Wt('turns', 7), Wt('drops', 8)];
    const sp = 0.05; W.parts.forEach(m => { const u = m.userData; let q = (u.u + (rev ? -1 : 1) * t * sp) % 1; if (q < 0) q += 1; const p = W.curve.getPointAt(q); m.position.copy(p); m.visible = flowOn && t > LS[4] - 0.2;
      // states: cold liquid (deep blue, big) → evaporating gas (pale) → hot gas (red) → condensing (orange liquid) → cold after valve
      let c, sc; if (q < SEG.evap0) { c = [0.1, 0.3, 1.2]; sc = 1; } else if (q < SEG.evap1) { const k = (q - SEG.evap0) / (SEG.evap1 - SEG.evap0); c = [lerp(0.1, 0.6, k), lerp(0.3, 0.9, k), lerp(1.2, 1.3, k)]; sc = lerp(1, 0.6, k); }
      else if (q < SEG.comp) { c = [0.6, 0.9, 1.3]; sc = 0.6; } else if (q < SEG.cond0) { c = [1.8, 0.25, 0.1]; sc = 0.7; } else if (q < SEG.cond1) { const k = (q - SEG.cond0) / (SEG.cond1 - SEG.cond0); c = [lerp(1.8, 1.6, k), lerp(0.25, 0.6, k), 0.1]; sc = lerp(0.7, 1, k); }
      else if (q < SEG.valve) { c = [1.6, 0.6, 0.1]; sc = 1; } else { c = [0.1, 0.3, 1.2]; sc = 1; }
      if (rev) { // summer: indoor coil is the cold side
        const qq = q; if (qq > SEG.cond0 && qq < SEG.cond1) c = [0.3, 0.6, 1.3]; else if (qq > SEG.evap0 && qq < SEG.evap1) c = [1.7, 0.4, 0.1]; }
      m.material.color.setRGB(...c); m.scale.setScalar(sc); });
    W.units.forEach((m, i) => { const k = eo(pr(t, Wt('every', 10) + (i ? 0.8 + i * 0.35 : 0), Wt('every', 10) + 0.4 + (i ? 0.8 + i * 0.35 : 0))); m.visible = k > 0.01 && t < LS[11] && (i < 4 || t > Wt('four', 10) - 0.2); m.scale.setScalar(Math.max(0.01, k)); });
    W.lIn.material.color.setHex(rev ? 0x3a6aa0 : 0xb06a3a); W.lOut.material.color.setHex(rev ? 0xb06a3a : 0x3a6aa0);
    W.airC.forEach(f => f.material && f.material.color && f.material.color.set(rev ? '#ff9a4a' : '#bfe4ff')); W.airH.forEach(f => f.material && f.material.color && f.material.color.set(rev ? '#bfe4ff' : '#ff9a4a'));
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [9, 4, 18], cam2: [8.6, 3.8, 17], look: [0, 1.8, 0], fov: 52, shadow: 18, focus: [0, 1, 0], robot: { at: [5.0, 0, 9.6], ry: face([5, 0, 9.6], [9, 4, 18]), anim: 'Idle' } });
    const c1 = [3.6, 1.5, 11], l1 = [0, 1.8, 0], a1 = [3.0, 0, 8.6];
    sh(L(1), L(2), { cam: [5, 2, 15], cam2: [4.4, 2.2, 13.6], look: [-2.2, 4, -1.2], fov: 52, shadow: 14, focus: [-2, 3, -1] });
    sh(L(2), L(3), { cam: [3.4, 1.1, 7.2], cam2: [3.1, 1.0, 6.6], look: [1.4, 0.8, 3.8], fov: 50, shadow: 8, focus: [1.6, 0.6, 4.2] });
    sh(L(3), L(4), { cam: [V[0], V[1] + 5.5, V[2] + 44], cam2: [V[0], V[1] + 5.5, V[2] + 41], look: [V[0], V[1] + 5, V[2]], fov: 50, shadow: 20, focus: [V[0], 5, V[2]], xray: true });
    sh(L(4), L(5), { cam: [V[0] - 6, V[1] + 5.5, V[2] + 15], cam2: [V[0] - 6.5, V[1] + 5.5, V[2] + 14], look: [V[0] - 8, V[1] + 5, V[2]], fov: 50, shadow: 20, focus: [V[0] - 7, 5, V[2]], xray: true });
    sh(L(5), L(6), { cam: [V[0] - 2, V[1] + 3.5, V[2] + 9], cam2: [V[0] - 2.4, V[1] + 3.2, V[2] + 8], look: [V[0] - 3, V[1] + 2, V[2]], fov: 50, shadow: 14, focus: [V[0] - 3, 2, V[2]], xray: true });
    sh(L(6), L(8), { cam: [V[0] + 6, V[1] + 5.5, V[2] + 15], cam2: [V[0] + 6.6, V[1] + 5.5, V[2] + 14], look: [V[0] + 8, V[1] + 5, V[2]], fov: 50, shadow: 20, focus: [V[0] + 7, 5, V[2]], xray: true });
    sh(L(8), L(9), { cam: [V[0] - 1, V[1] + 8.8, V[2] + 8], cam2: [V[0] - 1.2, V[1] + 8.7, V[2] + 7], look: [V[0] - 1.6, V[1] + 8.2, V[2]], fov: 50, shadow: 14, focus: [V[0] - 1.4, 8.5, V[2]], xray: true });
    sh(L(9), L(10), { cam: [V[0], V[1] + 5.5, V[2] + 44], cam2: [V[0], V[1] + 5.5, V[2] + 41], look: [V[0], V[1] + 5.5, V[2]], fov: 50, shadow: 20, focus: [V[0], 5, V[2]], xray: true });
    sh(L(10), L(11), { cam: [V[0] + 1, V[1] + 7, V[2] + 40], cam2: [V[0] + 1, V[1] + 7.5, V[2] + 38], look: [V[0] + 1, V[1] + 8, V[2]], fov: 50, shadow: 20, focus: [V[0], 8, V[2]], xray: true });
    sh(L(11), L(12), { cam: [V[0], V[1] + 5.5, V[2] + 44], cam2: [V[0], V[1] + 5.5, V[2] + 41], look: [V[0], V[1] + 5, V[2]], fov: 50, shadow: 20, focus: [V[0], 5, V[2]], xray: true });
    const cF = [6.5, 2, 15], lF = [0.6, 1.5, 0], aF = [4.5, 0, 8.9];
    sh(L(12), D + 1, { cam: cF, cam2: [7, 2.3, 16], look: lF, fov: 52, shadow: 16, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['freezing', 0, 'FREEZING OUTSIDE', 'p'], ['costly', 1, 'FUEL: COSTLY + SMOKE', 'p'], ['holds', 2, 'COLD AIR STILL HOLDS HEAT', 'n'], ['refrigerant', 3, 'SEALED LOOP: REFRIGERANT', 'n'], ['boils', 4, 'SOAKS UP HEAT → BOILS', 'n'],
    ['compressor', 5, 'COMPRESSOR = HOTTER', 'n'], ['inside', 6, 'HOT GAS GOES INSIDE', 'n'], ['room', 7, 'HEAT INTO THE ROOM', 'ok'], ['valve', 8, 'EXPANSION VALVE: COLD AGAIN', 'n'], ['round', 9, 'ROUND AND ROUND', 'ok'],
    ['three', 10, '1 IN → 3–4 OUT', 'ok'], ['reverses', 11, 'SUMMER: IT COOLS', 'ok'], ['heat', 12, 'HEAT PUMP', 'ok']],
  pins: [],
}, AS);
