// Eiffel Tower at 1:3 scale — base corners (±21,±21), platform 1 at y=19, platform 2 at y=38, top room y=90, antenna to 100.
// Lattice members carry userData.y (their top); update() shows members below the current build height. Riveting set-piece at RV.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat } from '/library/kit110.js';
const AS = await assets({ hdri: ['alps_field', 'farmland_overcast'], tex: ['leafy_grass', 'dry_ground_01', 'dirty_concrete', 'rusty_metal_02', 'stone_tiles_02'], mod: ['shrub_03', 'shrub_04', 'wooden_crate_01'] });
const w = y => y < 38 ? lerp(21, 6.8, Math.pow(y / 38, 0.75)) : lerp(6.8, 1.3, Math.pow((y - 38) / 52, 0.8)); // half-width of the tower at height y
const cw = y => lerp(7, 2.6, Math.min(1, y / 38)); // leg column width below platform 2
const RV = [46, 0, 18];

reel({
  env: { hdri: 'alps_field', sunI: 3.2, envI: 1.0, skyRadius: 400, skyHeight: 12 }, ground: { tex: 'leafy_grass', rep: 12, radius: 420, tint: '#8a9a66' },
  build(W) {
    const r = rngf(112), iron = M(0x6a4e3c, 0.55, 0.55), ironT = M(0x6a4e3c, 0.6, 0.5);
    W.mem = []; const L = (a, b, rr, m = iron) => { const l = W.line(a, b, rr, m); l.userData.y = Math.max(a[1], b[1]); l.userData.y0 = Math.min(a[1], b[1]); W.add(l); W.mem.push(l); return l; };
    const S = 3.2; // segment height
    // four legs up to y=38
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
      const C = y => { const o = w(y) - cw(y) / 2; return [sx * o, sz * o]; };
      const P = (y, i, j) => { const [cx, cz] = C(y), h = cw(y) / 2; return [cx + i * h, y, cz + j * h]; };
      for (let y = 0; y < 38; y += S) { const y2 = Math.min(38, y + S);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], q, A) => { L(P(y, i, j), P(y2, i, j), 0.32); const [i2, j2] = A[(q + 1) % 4]; L(P(y, i, j), P(y2, i2, j2), 0.1, ironT); L(P(y2, i, j), P(y, i2, j2), 0.1, ironT); });
        if (Math.round(y / S) % 3 === 0) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], q, A) => { const [i2, j2] = A[(q + 1) % 4]; L(P(y, i, j), P(y, i2, j2), 0.14, ironT); }); }
    });
    // single spire 38..90
    for (let y = 38; y < 90; y += S) { const y2 = Math.min(90, y + S), P = (yy, i, j) => [i * w(yy), yy, j * w(yy)];
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], q, A) => { L(P(y, i, j), P(y2, i, j), 0.28); const [i2, j2] = A[(q + 1) % 4]; L(P(y, i, j), P(y2, i2, j2), 0.08, ironT); L(P(y2, i, j), P(y, i2, j2), 0.08, ironT); }); }
    // arches (first level) and platforms
    W.arches = [0, 1, 2, 3].map(q => { const a = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.45, 8, 48, Math.PI), iron); a.position.set(0, 4.5, 0); const g = new THREE.Group(); g.rotation.y = q * Math.PI / 2; a.position.z = 15.8; g.add(a); a.castShadow = true; W.add(g); return g; });
    const deckM = W.pbr('rusty_metal_02', { rep: 3, tint: '#7a5a44' });
    W.p1 = W.add(W.box(2 * w(19) + 3, 2.2, 2 * w(19) + 3, deckM, 0, 19, 0, 0.1)); W.p1r = W.add(W.box(2 * w(19) + 3.2, 0.9, 2 * w(19) + 3.2, iron, 0, 20.6, 0, 0.05));
    W.p2 = W.add(W.box(2 * w(38) + 3, 1.6, 2 * w(38) + 3, deckM, 0, 38, 0, 0.1));
    W.top = new THREE.Group(); W.add(W.top); W.top.add(W.box(4, 3, 4, iron, 0, 91.5, 0, 0.1)); W.top.add(W.box(4.4, 0.4, 4.4, deckM, 0, 93.2, 0, 0.05)); W.top.add(W.box(3.6, 1.2, 3.6, M(0xffd890, 0.3, 0, { emissive: 0x6a4a20 }), 0, 91.8, 0, 0.02));
    W.top.add(W.cyl(0.25, 0.35, 7, W.mat.white, 0, 97, 0, 12));
    // foundations
    const conc = W.pbr('dirty_concrete', { rep: 2 }); W.found = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => { const o = w(0) - cw(0) / 2; return W.add(W.box(10, 3, 10, conc, sx * o, -1.2, sz * o, 0.2)); });
    W.pits = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => { const o = w(0) - cw(0) / 2; const p = W.box(12, 0.3, 12, flat(W.pbr('dry_ground_01', { rep: 3, tint: '#8a7050' })), sx * o, 0.02, sz * o, 0.05); W.add(p); return p; });
    W.add(W.box(70, 0.06, 70, flat(W.pbr('stone_tiles_02', { rep: 4, tint: '#c8bca8' })), 0, 0.03, 0, 0.01));
    // wind ribbons
    W.wind = [-6, 2, 10, 18].map((y, i) => W.add(W.flow([[-70, 8 + y * 2.2, -10 + i * 6], [0, 8 + y * 2.2, -8 + i * 6], [70, 8 + y * 2.2, -6 + i * 6]], '#bfe6ff', 0.35, 10)));
    // numbered pieces yard
    W.yard = new THREE.Group(); W.add(W.yard); W.yard.position.set(34, 0, -20);
    for (let i = 0; i < 14; i++) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = '#6a4e3c'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#f2ead8'; g.font = 'bold 44px sans-serif'; g.fillText('N° ' + (1200 + Math.floor(r() * 8000)), 40, 48); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const b = W.box(4, 0.35, 0.5, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6, metalness: 0.4 }), (i % 4) * 0.2, 0.2 + Math.floor(i / 4) * 0.36, (i % 4) * 0.6 - 0.9 + (Math.floor(i / 4) % 2) * 0.1, 0.02); b.material.map.repeat.set(0.25, 2); W.yard.add(b); }
    ['wooden_crate_01', 'wooden_crate_01'].forEach((m, i) => { const c = W.place(m, 38 + i * 1.4, -17.5, 1.2, i, 0); });
    // riveting set-piece: two overlapping plates on a trestle + row of rivets
    W.rv = new THREE.Group(); W.rv.position.set(...RV); W.add(W.rv); W.rv.add(W.box(2.4, 0.1, 0.5, iron, 0, 0.95, 0, 0.01)); W.rv.add(W.box(2.4, 0.1, 0.5, iron, 0.6, 1.03, 0.05, 0.01)); W.rv.add(W.box(0.2, 0.9, 0.5, W.mat.woodDark, -1, 0.45, 0, 0.02)); W.rv.add(W.box(0.2, 0.9, 0.5, W.mat.woodDark, 1.2, 0.45, 0, 0.02));
    W.rivets = [...Array(7)].map((_, i) => { const m = new THREE.MeshStandardMaterial({ color: 0x4a3a30, roughness: 0.5, metalness: 0.6, emissive: new THREE.Color(0xff5a10), emissiveIntensity: 0 }); const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8, 0, 6.3, 0, 1.6), m); s.position.set(-0.1 + i * 0.22, 1.08, 0.05); W.rv.add(s); return s; });
    W.forge = W.fire(RV[0] - 2, 0.6, RV[2] - 0.6, 0.35, 12, 5); W.rv.add(W.box(0.8, 0.6, 0.8, M(0x3a3a3a, 0.8), -2, 0.3, -0.6, 0.05));
    // climbing cranes (at build front)
    W.cranes = [0, 1, 2, 3].map(q => { const g = new THREE.Group(); g.add(W.box(0.5, 6, 0.5, W.mat.yellow, 0, 3, 0, 0.02)); g.add(W.box(8, 0.4, 0.4, W.mat.yellow, 2.5, 6, 0, 0.02)); g.add(W.line([6, 6, 0], [6, 3, 0], 0.03, W.mat.black)); g.add(W.box(1.5, 0.3, 0.3, iron, 6, 2.9, 0, 0.02)); g.rotation.y = q * Math.PI / 2 + 0.6; W.add(g); return g; });
    // paint sweep band
    W.paint = M(0x7a5a3a, 0.5, 0.45);
    for (let i = 0; i < 50; i++) { const a = r() * 6.28, d = 75 + r() * 100; W.place(i % 2 ? 'shrub_03' : 'shrub_04', Math.cos(a) * d, Math.sin(a) * d, 4 + r() * 4, r() * 6, 0); }
    // river
    const rv = W.add(W.pool(60, 800, '#4a6a6a', 0.92, 20)); rv.position.set(-120, 0.18, 0);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    // build height: demo lattice piece in line 3 (low), legs to 19 during line 7, to 38 during line 8, to 90 during line 9
    let H = -1; if (t > LS[3] - 0.2 && t < LS[7]) H = 7; if (t >= LS[7]) H = lerp(7, 21, sm(pr(t, LS[7], LS[8] - 0.2))); if (t >= LS[8]) H = lerp(21, 40, sm(pr(t, LS[8], LS[9] - 0.2))); if (t >= LS[9]) H = lerp(40, 91, sm(pr(t, LS[9], LS[10] - 0.3)));
    const painted = t > Wt('seven', 11) + 0.3; const pH = lerp(100, -1, pr(t, Wt('seven', 11) + 0.3, LS[12] - 0.3));
    W.mem.forEach(m => { m.visible = m.userData.y <= H + 0.01; });
    W.arches.forEach(a => a.visible = t > LS[7] + 1.2); W.p1.visible = W.p1r.visible = t > LS[7] + 2; W.p2.visible = t > LS[9] - 0.2; W.top.visible = t > LS[10] - 0.2;
    W.found.forEach((f, i) => { const k = eo(pr(t, LS[2] + 0.3 + i * 0.5, LS[2] + 1.2 + i * 0.5)); f.visible = k > 0.01; f.position.y = lerp(-4, -1.2, k); }); W.pits.forEach(p => p.visible = t > LS[2] - 0.2 && t < LS[2] + 3.5);
    W.wind.forEach(f => fl(f, (t > LS[1] && t < LS[2]) || (t > LS[4] && t < LS[5]), 12));
    W.yard.visible = t > LS[5] - 0.3;
    const rk = pr(t, LS[6], LS[7]); W.rivets.forEach((s, i) => { const hot = pr(rk, i / 8, i / 8 + 0.05), cool = pr(rk, i / 8 + 0.1, i / 8 + 0.35); s.visible = rk > i / 8; s.material.emissiveIntensity = t > LS[6] ? 3.5 * hot * (1 - cool) : 0; }); W.forge.userData.update(t, t > LS[6] - 0.3 && t < LS[7] + 0.5 ? 1 : 0);
    W.cranes.forEach((c, q) => { const on = t > LS[8] - 0.2 && t < LS[10]; c.visible = on; const y = Math.min(H, 88); const ww = w(y); c.position.set(Math.cos(q * Math.PI / 2 + 0.785) * ww * 1.2, y, Math.sin(q * Math.PI / 2 + 0.785) * ww * 1.2); c.rotation.y = q * Math.PI / 2 + Math.sin(t * 0.8 + q) * 0.5; });
    // paint: fresh coat sweeps down the tower
    W.mem.forEach(m => { if (!m.userData.orig) m.userData.orig = m.material; m.material = painted && m.userData.y > pH ? W.paint : m.userData.orig; });
    W.paint.color.setHex(0xa8743e);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const a0 = [4, 0, 30], c0 = rob(a0, [0, 2, 0], 8, 2.6);
    sh(0, L(1), { cam: [60, 30, 110], cam2: [50, 26, 96], look: [0, 4, 0], fov: 54, shadow: 80, focus: [0, 0, 0] });
    sh(L(1), L(2), { cam: c0, cam2: [c0[0] + 1, c0[1] + 0.4, c0[2] - 0.5], look: [0, 6, 0], fov: 56, shadow: 30, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.5, 'Yes']] } });
    sh(L(2), L(3), { cam: [45, 34, 60], cam2: [40, 30, 52], look: [0, 0, 0], fov: 54, shadow: 60, focus: [0, 0, 0] });
    sh(L(3), L(4), { cam: [26, 5, 28], cam2: [24, 6, 25], look: [14, 4, 14], fov: 50, shadow: 25, focus: [14, 3, 14] });
    sh(L(4), L(5), { cam: [60, 14, 44], cam2: [58, 16, 40], look: [0, 8, 0], fov: 56, shadow: 60, focus: [0, 5, 0] });
    sh(L(5), L(6), { cam: [42, 3, -12], cam2: [41, 2.6, -13], look: [34.5, 0.6, -20], fov: 48, shadow: 12, focus: [34.5, 0.6, -20] });
    const a6 = [RV[0] + 0.1, 0, RV[2] + 0.75], c6 = [RV[0] + 1.6, 1.8, RV[2] - 2.6];
    sh(L(6), L(7), { cam: c6, cam2: [c6[0] - 0.3, c6[1], c6[2] - 0.3], look: [RV[0], 1.0, RV[2]], fov: 46, shadow: 8, focus: [RV[0], 1, RV[2]], robot: { at: a6, ry: Math.PI, anim: 'Punch', seq: [[0.9, 'Punch'], [1.8, 'Punch'], [2.7, 'Punch']] } });
    sh(L(7), L(8), { cam: [56, 16, 56], cam2: [52, 20, 50], look: [0, 12, 0], fov: 56, shadow: 60, focus: [0, 10, 0] });
    sh(L(8), L(9), { cam: [50, 30, 46], cam2: [46, 40, 42], look: [0, 28, 0], look2: [0, 36, 0], fov: 56, shadow: 70, focus: [0, 30, 0] });
    sh(L(9), L(10), { cam: [90, 30, 90], cam2: [96, 40, 96], look: [0, 40, 0], look2: [0, 50, 0], fov: 58, shadow: 120, focus: [0, 40, 0] });
    sh(L(10), L(11), { cam: [14, 96, 18], cam2: [12, 95, 14], look: [0, 90, 0], fov: 54, shadow: 30, focus: [0, 90, 0] });
    sh(L(11), L(12), { cam: [80, 60, 60], cam2: [78, 54, 58], look: [0, 46, 0], look2: [0, 30, 0], fov: 58, shadow: 120, focus: [0, 40, 0] });
    const aF = [36.0, 0, 88.0], lF = [0, 34, 0], cF = [38, 0.9, 92];
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 0.6, cF[1] + 0.1, cF[2] + 1], look: [0, 34, 0], fov: 62, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['tallest', 0, 'THE TALLEST TOWER ON EARTH', 'n'], ['two', 1, 'ONLY 2 YEARS', 'p'], ['foundations', 2, '4 CONCRETE FOUNDATIONS', 'n'], ['lattice', 3, 'AN IRON LATTICE', 'n'], ['wind', 4, 'WIND PASSES THROUGH', 'ok'],
    ['eighteen', 5, '18,000 NUMBERED PIECES', 'n'], ['rivets', 6, 'HOT RIVETS', 'n'], ['lean', 7, 'LEGS MEET AT PLATFORM 1', 'n'], ['cranes', 8, 'CRANES CLIMB THE TOWER', 'n'], ['spire', 9, 'ONE TALL SPIRE', 'ok'],
    ['room', 10, 'A ROOM AT THE TOP', 'ok'], ['paint', 11, '60 TONNES OF PAINT', 'n'], ['eiffel', 12, 'EIFFEL TOWER', 'ok']],
  pins: [],
}, AS);
