// Tree house: big tree at origin (trunk r~0.55). Two big bolts at y=BY on ±x, brackets, two beams along z at x=±BXO, deck top y=DY with a gap around the trunk,
// walls + roof with the trunk passing through, railing, ladder on -z, rope bridge from the +x door to a second tree at x=TX2. Upper tree sways on line 6.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['alps_field', 'farmland_overcast'], tex: ['bark_brown_02', 'forest_ground_04', 'leafy_grass', 'weathered_brown_planks', 'brown_planks_05', 'wood_planks_grey'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const BY = 4, BXO = 0.78, DY = 4.62, HS = 2.1, WH = 2.2, TX2 = 11, TR = 0.55;

reel({
  env: { hdri: 'alps_field', sunI: 3.0, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'leafy_grass', rep: 6, radius: 420, tint: '#7a9a5a' },
  build(W) {
    const r = rngf(130), bark = W.pbr('bark_brown_02', { rep: 2 }), plank = W.pbr('weathered_brown_planks', { rep: 1 }), beamM = W.pbr('brown_planks_05', { rep: 1, tint: '#9a7a5a' }), steel = M(0x5a5c60, 0.35, 0.85), rope = M(0xb89a6a, 0.9);
    const leafM = [0x4a7a2a, 0x3a6a22, 0x5a8a32].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
    const trunkGeo = (r0, r1, h, seed) => { const g = new THREE.CylinderGeometry(r1, r0, h, 24, 24); const p = g.attributes.position; const rr = rngf(seed); const ph = [...Array(6)].map(() => rr() * 6.28);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x); const k = 1 + 0.06 * Math.sin(a * 5 + ph[0] + y * 0.7) + 0.04 * Math.sin(a * 9 + ph[1] - y * 1.3) + (y < -h / 2 + 0.8 ? 0.35 * (1 - (y + h / 2) / 0.8) ** 2 : 0); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; };
    const tree = (x, z, seed, s = 1) => { const G = new THREE.Group(); G.position.set(x, 0, z); G.scale.setScalar(s); const rr = rngf(seed);
      const low = new THREE.Mesh(trunkGeo(TR, TR * 0.92, 7, seed), bark); low.position.y = 3.5; low.castShadow = low.receiveShadow = true; G.add(low);
      const up = new THREE.Group(); up.position.y = 7; G.add(up); const ut = new THREE.Mesh(trunkGeo(TR * 0.92, 0.28, 7, seed + 1), bark); ut.position.y = 3.5; ut.castShadow = true; up.add(ut);
      for (let b = 0; b < 7; b++) { const a = b / 7 * 6.28 + rr(), y0 = 0.5 + b * 0.8, L = 3 + rr() * 2; const br = W.line([0, y0, 0], [Math.cos(a) * L, y0 + 1.6 + rr(), Math.sin(a) * L], 0.14 - b * 0.01, bark); up.add(br);
        for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + rr() * 0.8, 1), leafM[k % 3]); l.position.set(Math.cos(a) * L * (0.6 + rr() * 0.5) + (rr() - 0.5) * 1.5, y0 + 1.8 + rr() * 1.5, Math.sin(a) * L * (0.6 + rr() * 0.5) + (rr() - 0.5) * 1.5); l.scale.y = 0.7; l.castShadow = true; up.add(l); } }
      for (let k = 0; k < 10; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + rr(), 1), leafM[k % 3]); l.position.set((rr() - 0.5) * 3, 6.5 + rr() * 2, (rr() - 0.5) * 3); l.castShadow = true; up.add(l); }
      W.add(G); return { G, low, up }; };
    W.T = tree(0, 0, 130); W.T2 = tree(TX2, 1.5, 131, 0.85);
    // cut-away trunk (line 3): see-through shell + heartwood rings
    W.cutT = W.cyl(TR + 0.02, TR + 0.02, 1.6, seeThrough(0x8a6a4a, 0.3), 0, BY, 0, 32); W.add(W.cutT);
    W.heart = W.cyl(0.18, 0.18, 1.6, M(0x9a7048, 0.8), 0, BY, 0, 20); W.add(W.heart);
    // nails + disease (line 1)
    W.nails = new THREE.Group(); W.add(W.nails); for (let i = 0; i < 26; i++) { const a = r() * 6.28, y = 1.6 + r() * 1.4; const n = W.cyl(0.012, 0.012, 0.18, M(0x8a8a8a, 0.4, 0.9), Math.cos(a) * (TR + 0.02), y, Math.sin(a) * (TR + 0.02), 6); n.rotation.z = Math.PI / 2; n.rotation.y = -a; W.nails.add(n);
      const sp = W.sph(0.025 + r() * 0.02, M(0x2a1a10, 0.9), Math.cos(a) * (TR - 0.01), y - 0.05, Math.sin(a) * (TR - 0.01), 8); sp.scale.set(1, 2.2, 1); W.nails.add(sp); }
    // bolts: stud deep into trunk, boss + bracket outside
    W.bolts = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0, BY, 0); W.add(g);
      const stud = W.cyl(0.05, 0.05, 1.1, steel, s * (TR - 0.35), 0, 0, 14); stud.rotation.z = Math.PI / 2; g.add(stud);
      const boss = W.cyl(0.09, 0.09, 0.3, steel, s * (TR + 0.12), 0, 0, 16); boss.rotation.z = Math.PI / 2; g.add(boss);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.07, 10, 20), bark); collar.rotation.y = Math.PI / 2; collar.position.x = s * (TR - 0.02); g.add(collar);
      const br = new THREE.Group(); br.position.x = s * BXO; g.add(br); br.add(W.box(0.3, 0.05, 0.36, steel, 0, 0.17, 0, 0.01)); [-1, 1].forEach(q => br.add(W.box(0.3, 0.2, 0.02, steel, 0, 0.27, q * 0.18, 0.005)));
      br.add(W.box(0.14, 0.16, 0.12, steel, -s * 0.12, 0.08, 0, 0.01));
      return { g, stud, boss, collar, br }; });
    W.grow = [-1, 1].map(s => W.add(W.flow([...Array(14)].map((_, k) => { const a = k / 13 * 6.28; return [s * (TR + 0.01), BY + Math.sin(a) * 0.22, Math.cos(a) * 0.22]; }), '#7aff6a', 0.015, 0.2)));
    // beams along z
    W.beams = [-1, 1].map(s => { const b = W.box(0.2, 0.3, 4.6, beamM, s * BXO, BY + 0.34, 0, 0.02); b.castShadow = true; W.add(b); return b; });
    W.slideF = [-1, 1].map(q => W.add(W.flow([[-BXO - 0.25, BY + 0.34, q * 0.5], [-BXO - 0.25, BY + 0.34, q * 1.2]], '#ffd24a', 0.04, 0.2)));
    // deck (joists + planks with a gap around the trunk)
    W.deck = new THREE.Group(); W.add(W.deck);
    for (let i = 0; i < 5; i++) { const x = -HS + 0.1 + i * (2 * HS - 0.2) / 4; if (Math.abs(x) < TR + 0.2) { [-1, 1].forEach(q => W.deck.add(W.box(0.1, 0.18, HS - TR - 0.15, beamM, x, BY + 0.58, q * (HS + TR + 0.15) / 2, 0.01))); continue; } W.deck.add(W.box(0.1, 0.18, 2 * HS, beamM, x, BY + 0.58, 0, 0.01)); }
    W.planks = []; for (let i = 0; i < 21; i++) { const z = -HS + 0.1 + i * 0.2; const gap = Math.abs(z) < TR + 0.12; const mk = (x0, x1) => { const p = W.box(x1 - x0, 0.04, 0.18, plank, (x0 + x1) / 2, DY, z, 0.005); p.receiveShadow = true; W.deck.add(p); W.planks.push(p); };
      if (gap) { const w = Math.sqrt(Math.max(0, (TR + 0.12) ** 2 - z * z)); mk(-HS, -w - 0.03); mk(w + 0.03, HS); } else mk(-HS, HS); }
    W.gapRing = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.1, 0.02, 8, 40), glow(0x7aff6a, 1.6)); W.gapRing.rotation.x = Math.PI / 2; W.gapRing.position.y = DY + 0.04; W.add(W.gapRing);
    // walls (front -z half open as a porch): walls on +z half + sides, door on +x
    W.house = new THREE.Group(); W.add(W.house); const wallM = W.pbr('wood_planks_grey', { rep: 1, tint: '#b89a7a' });
    const hz0 = -0.6; W.house.add(W.box(2 * HS, WH, 0.08, wallM, 0, DY + WH / 2, HS - 0.04, 0.01));
    W.house.add(W.box(0.08, WH, HS - hz0, wallM, -HS + 0.04, DY + WH / 2, (HS + hz0) / 2, 0.01));
    W.house.add(W.box(0.08, WH, 0.6, wallM, HS - 0.04, DY + WH / 2, HS - 0.3, 0.01)); W.house.add(W.box(0.08, WH, 0.5, wallM, HS - 0.04, DY + WH / 2, hz0 + 0.25, 0.01)); W.house.add(W.box(0.08, 0.5, 1.6, wallM, HS - 0.04, DY + WH - 0.25, 0.7, 0.01));
    W.house.add(W.box(2 * HS, WH, 0.08, wallM, 0, DY + WH / 2, hz0, 0.01)); W.house.add(W.box(0.9, 0.9, 0.09, M(0x1a2430, 0.05, 0.6), -1, DY + 1.3, hz0, 0.01));
    W.roof = new THREE.Group(); W.add(W.roof); const shM = W.pbr('brown_planks_05', { rep: 1.2, tint: '#5a4a3a' }); [-1, 1].forEach(s => { const p = W.box(2 * HS + 0.6, 0.08, HS + 0.5, shM, 0, DY + WH + 0.55, s * (HS + 0.5) / 2 * 0.98 + 0.2, 0.01); p.rotation.x = s * 0.45; W.roof.add(p); });
    W.rail = new THREE.Group(); W.add(W.rail); for (let i = 0; i <= 8; i++) { const x = -HS + i * HS / 4; if (i < 8) W.rail.add(W.box(0.05, 0.9, 0.05, beamM, x, DY + 0.45, -HS + 0.04, 0.005)); } W.rail.add(W.box(2 * HS, 0.06, 0.08, beamM, 0, DY + 0.9, -HS + 0.04, 0.005)); W.rail.add(W.box(0.06, 0.06, HS + hz0, beamM, -HS + 0.04, DY + 0.9, (-HS + hz0) / 2, 0.005));
    // ladder on -z side (left part), rope bridge from +x door to tree 2
    W.ladder = new THREE.Group(); W.add(W.ladder); [-0.25, 0.25].forEach(dx => W.ladder.add(W.line([1.2 + dx, 0, -HS - 1.3], [1.2 + dx, DY + 0.9, -HS - 0.06], 0.04, beamM))); for (let k = 1; k < 13; k++) { const f = k / 13; W.ladder.add(W.line([0.95, f * (DY + 0.9), -HS - 1.3 + f * 1.24], [1.45, f * (DY + 0.9), -HS - 1.3 + f * 1.24], 0.025, beamM)); }
    W.bridge = new THREE.Group(); W.add(W.bridge); const bx0 = HS, bx1 = TX2 - 1.5, sag = 0.5, bz = 0.7; const by = x => DY - sag * Math.sin(Math.PI * (x - bx0) / (bx1 - bx0));
    for (let k = 0; k < 24; k++) { const x = bx0 + 0.15 + k * (bx1 - bx0 - 0.3) / 23; W.bridge.add(W.box(0.2, 0.04, 0.8, plank, x, by(x), bz, 0.005)); }
    [-0.42, 0.42].forEach(dz => { const pts = [...Array(20)].map((_, k) => { const x = bx0 + k * (bx1 - bx0) / 19; return [x, by(x) + 0.9, bz + dz]; }); W.bridge.add(W.flow(pts, '#b89a6a', 0.02, 0.01)); const low = pts.map(p => [p[0], p[1] - 0.9, p[2]]); W.bridge.add(W.flow(low, '#b89a6a', 0.02, 0.01)); });
    W.bridge.children.forEach(m => { if (m.userData) m.userData.speed = 0; });
    W.p2 = W.box(2.4, 0.12, 2.4, plank, TX2 - 0.3, DY, 1.5, 0.01); W.add(W.p2);
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 8 + r() * 30; W.place(i % 3 ? 'shrub_04' : 'boulder_01', Math.cos(a) * d, Math.sin(a) * d - 6, 1 + r() * 2, r() * 6, 0); }
    for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = 30 + r() * 40; tree(Math.cos(a) * d, Math.sin(a) * d, 200 + i, 0.8 + r() * 0.4); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const cut = !!W.shot?.cut;
    W.cutT.visible = cut; W.heart.visible = cut; W.T.low.visible = !cut;
    W.nails.visible = t > LS[1] - 0.2 && t < LS[2];
    W.bolts.forEach(({ g, stud, boss, collar, br }, i) => { const k = eo(pr(t, LS[2] + i * 0.5, LS[2] + 2 + i * 0.5)); g.visible = t > LS[2]; g.position.x = (i ? 1 : -1) * 1.2 * (1 - k);
      collar.visible = t > LS[3] + 1.5; collar.scale.setScalar(sm(pr(t, LS[3] + 1.5, LS[4])) * (1 + 0.3 * sm(pr(t, LS[11], LS[12])))); br.visible = t > LS[4] + i * 0.4; });
    W.grow.forEach(f => fl(f, (t > LS[3] + 1.5 && t < LS[4]) || (t > LS[11] && t < LS[12]), 0.8));
    W.beams.forEach((b, i) => { b.visible = t > LS[5] + i * 0.6; b.position.y = BY + 0.34 + (1 - eo(pr(t, LS[5] + i * 0.6, LS[5] + i * 0.6 + 1.2))) * 1.5; });
    const sway = t > LS[6] && t < LS[7] ? Math.sin((t - LS[6]) * 2.4) * 0.05 * sm(pr(t, LS[6], LS[6] + 1)) : 0; W.T.up.rotation.z = sway; W.T.up.rotation.x = sway * 0.4;
    W.beams[0].position.z = t > LS[6] && t < LS[7] ? sway * 2.4 : W.beams[0].position.z * 0 + 0;
    W.slideF.forEach(f => fl(f, t > LS[6] + 0.8 && t < LS[7], 1));
    W.deck.visible = t > LS[7] - 0.2; W.planks.forEach((p, i) => p.visible = t > LS[7] + i * 0.05);
    W.deck.children.forEach(m => { if (!W.planks.includes(m)) m.visible = t > LS[7] - 0.2; });
    W.gapRing.visible = t > LS[8] + 0.3 && t < LS[9]; W.gapRing.scale.setScalar(1 + 0.05 * Math.sin(t * 6));
    W.house.visible = t > Wt('walls', 9) - 0.1; W.house.children.forEach((m, i) => m.visible = t > Wt('walls', 9) + i * 0.15);
    W.roof.visible = t > Wt('roof', 9) - 0.1; W.rail.visible = t > Wt('railing', 9) - 0.1;
    W.ladder.visible = t > LS[10] - 0.1; W.bridge.visible = t > Wt('bridge', 10) - 0.2; W.bridge.children.forEach((m, i) => m.visible = t > Wt('bridge', 10) - 0.2 + i * 0.04);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [4.5, 1.8, -7.5], a0 = inView(c0, [0, 4, 0], 3.6, 0, 0.8);
    sh(0, L(1), { cam: c0, cam2: [4.2, 2.2, -7], look: [0, 4.5, 0], look2: [0, 6, 0], fov: 60, shadow: 12, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.4, 'No']] } });
    sh(L(1), L(2), { cam: [1.2, 2.4, -1.7], cam2: [1.1, 2.3, -1.55], look: [0, 2.3, 0], fov: 48, shadow: 4, focus: [0, 2.3, 0] });
    sh(L(2), L(3), { cam: [2.6, BY + 0.3, -2.6], cam2: [2.3, BY + 0.3, -2.3], look: [0, BY, 0], fov: 50, shadow: 5, focus: [0, BY, 0] });
    sh(L(3), L(4), { cam: [0.2, BY + 0.5, -2.4], cam2: [0.15, BY + 0.45, -2.1], look: [0, BY, 0], fov: 50, shadow: 5, focus: [0, BY, 0], cut: true });
    sh(L(4), L(5), { cam: [1.9, BY + 0.6, -1.6], cam2: [1.7, BY + 0.6, -1.4], look: [BXO * 0.6, BY + 0.15, 0], fov: 48, shadow: 4, focus: [BXO, BY, 0] });
    sh(L(5), L(6), { cam: [3.5, BY + 1.6, -4], cam2: [3.2, BY + 1.7, -3.6], look: [0, BY + 0.3, 0], fov: 52, shadow: 6, focus: [0, BY, 0] });
    sh(L(6), L(7), { cam: [7, BY + 3, -7], cam2: [6.5, BY + 3.2, -6.5], look: [0, BY + 3, 0], fov: 60, shadow: 14, focus: [0, BY, 0] });
    sh(L(7), L(8), { cam: [4, DY + 3.5, -5], cam2: [3.7, DY + 3.4, -4.6], look: [0, DY, 0], fov: 52, shadow: 8, focus: [0, DY, 0] });
    sh(L(8), L(9), { cam: [0.9, DY + 2.2, -1.9], cam2: [0.8, DY + 2.0, -1.7], look: [0, DY, 0], fov: 50, shadow: 4, focus: [0, DY, 0] });
    sh(L(9), L(10), { cam: [6, DY + 2.5, -7], cam2: [5.5, DY + 2.2, -6.5], look: [0, DY + 1.2, 0], fov: 54, shadow: 10, focus: [0, DY, 0] });
    sh(L(10), L(11), { cam: [6, 2.5, -8], cam2: [7, 3, -7.5], look: [3, DY - 0.5, 0], look2: [6, DY, 0.5], fov: 58, shadow: 14, focus: [4, DY, 0] });
    sh(L(11), L(12), { cam: [3, 1.5, -10], cam2: [2.5, 2.5, -9.5], look: [0, 6, 0], fov: 62, shadow: 16, focus: [0, 5, 0] });
    const aF = [0.15, DY + 0.03, -1.45], cF = [3.8, DY + 1.8, -5.6];
    sh(L(12), D + 1, { cam: cF, cam2: [4.1, DY + 2, -6.0], look: [0.5, DY + 1.2, 0], fov: 56, shadow: 10, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['hurt', 0, "DON'T HURT THE TREE", 'p'], ['nails', 1, 'NAILS LET DISEASE IN', 'p'], ['bolts', 2, 'A FEW BIG STEEL BOLTS', 'n'], ['heals', 3, 'THE TREE HEALS AROUND IT', 'ok'], ['bracket', 4, 'A STRONG BRACKET', 'n'],
    ['beams', 5, 'TWO BIG BEAMS', 'n'], ['slide', 6, 'BEAMS CAN SLIDE', 'ok'], ['platform', 7, 'A FLAT PLATFORM', 'n'], ['gaps', 8, 'GAPS: ROOM TO GROW', 'ok'], ['walls', 9, 'WALLS, ROOF, RAILING', 'n'],
    ['ladder', 10, 'LADDER + ROPE BRIDGE', 'n'], ['healthy', 11, 'THE TREE STAYS HEALTHY', 'ok'], ['tree', 12, 'TREE HOUSE', 'ok']],
  pins: [],
}, AS);
