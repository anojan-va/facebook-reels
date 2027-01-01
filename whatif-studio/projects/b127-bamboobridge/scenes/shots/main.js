// Bamboo truss bridge — river along x (water y=0.5), bridge along z spanning z -SP..SP, banks |z|>SP with top y=BK. Deck y=DY.
// Side trusses at x=±HW (Warren + verticals), under-deck poles, flattened-bamboo floor, roof. Workbench set-piece at WB for lines 2, 6, 7.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['leafy_grass', 'forest_ground_04', 'dirty_concrete', 'rock_wall_10', 'weathered_brown_planks'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const SP = 12, BK = 3, DY = 3.3, HW = 2.2, TH = 2.4, WB = [10, BK, 20];

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.0, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'forest_ground_04', rep: 4, radius: 420, tint: '#6a5a42' },
  build(W) {
    const r = rngf(127);
    // bamboo texture
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, '#a88a48'); gr.addColorStop(0.5, '#d8c07a'); gr.addColorStop(1, '#a88a48'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    g.fillStyle = '#7a5a2a'; g.fillRect(0, 0, 64, 10); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(0, 10, 64, 4);
    const bt = new THREE.CanvasTexture(cv); bt.colorSpace = THREE.SRGBColorSpace; bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(1, 5);
    W.bam = new THREE.MeshStandardMaterial({ map: bt, roughness: 0.45, metalness: 0.05 }); const bam = W.bam;
    const bt2 = bt.clone(); bt2.needsUpdate = true; bt2.repeat.set(1, 18); const bamLong = new THREE.MeshStandardMaterial({ map: bt2, roughness: 0.45 });
    const greenStalk = new THREE.MeshStandardMaterial({ color: 0x5a8a3a, roughness: 0.5 }), leaf = new THREE.MeshStandardMaterial({ color: 0x4a7a2a, roughness: 0.8 });
    const grass = flat(W.pbr('leafy_grass', { rep: 6, tint: '#7a9a4a' }));
    W.river = W.add(W.pool(500, 2 * SP + 2, '#4a6a5a', 0.93, 18)); W.river.position.set(0, 0.5, 0); W.river.userData.flowDir = [0.1, 0.0];
    [-1, 1].forEach(s => { W.add(W.box(500, BK, 200, grass, 0, BK / 2, s * (SP + 100), 0.2)); W.add(W.box(500, BK - 0.4, 2, W.pbr('rock_wall_10', { rep: 4 }), 0, (BK - 0.4) / 2, s * (SP + 0.6), 0.5)); });
    // bamboo grove on both banks
    W.grove = [];
    for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1, x = -40 + r() * 80, z = s * (SP + 6 + r() * 30); if (x > -12 && x < 18 && Math.abs(z) < SP + 30) continue;
      const h = 8 + r() * 6, lean = (r() - 0.5) * 0.15; const st = W.cyl(0.05, 0.07, h, greenStalk, x, BK + h / 2, z, 6); st.rotation.z = lean; W.add(st); W.grove.push(st);
      for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.45 + r() * 0.3, 7, 5), leaf); l.scale.set(1, 0.28, 1.8); l.rotation.set((r() - 0.5) * 0.6, r() * 6, (r() - 0.5) * 0.6); const f = 0.55 + k * 0.065; l.position.set(x - Math.sin(lean) * h * f + (r() - 0.5) * 1.2, BK + h * f, z + (r() - 0.5) * 1.2); W.add(l); W.grove.push(l); } }
    // drying rack
    W.rack = new THREE.Group(); W.add(W.rack); [-3, 3].forEach(x => { W.rack.add(W.line([WB[0] + x - 8, BK, WB[2] - 0.8], [WB[0] + x - 8, BK + 1.2, WB[2] - 0.8], 0.06, W.mat.woodDark)); W.rack.add(W.line([WB[0] + x - 8, BK, WB[2] + 0.8], [WB[0] + x - 8, BK + 1.2, WB[2] + 0.8], 0.06, W.mat.woodDark)); W.rack.add(W.line([WB[0] + x - 8, BK + 1.2, WB[2] - 0.9], [WB[0] + x - 8, BK + 1.2, WB[2] + 0.9], 0.06, W.mat.woodDark)); });
    W.dryPoles = [...Array(10)].map((_, i) => { const p = W.line([WB[0] - 13, BK + 1.3 + Math.floor(i / 5) * 0.2, WB[2] - 0.6 + (i % 5) * 0.3], [WB[0] - 3, BK + 1.3 + Math.floor(i / 5) * 0.2, WB[2] - 0.6 + (i % 5) * 0.3], 0.09, bamLong); W.rack.add(p); return p; });
    // trusses
    W.members = []; const mem = (a, b, rr, m, order) => { const l = W.line(a, b, rr, m); l.userData.o = order; W.add(l); l.castShadow = true; W.members.push(l); return l; };
    const N = 12, dz = 2 * SP / N;
    [-1, 1].forEach(s => { const x = s * HW;
      for (let i = 0; i < N; i++) { const z0 = -SP + i * dz, z1 = z0 + dz; mem([x, DY, z0], [x, DY, z1], 0.11, bamLong, 0); mem([x, DY + TH, z0], [x, DY + TH, z1], 0.11, bamLong, 0.35);
        mem([x, DY, z0], [x, DY + TH, z0], 0.09, bam, 0.2 + i / N * 0.4); mem(i % 2 ? [x, DY + TH, z0] : [x, DY, z0], i % 2 ? [x, DY, z1] : [x, DY + TH, z1], 0.09, bam, 0.5 + i / N * 0.5); }
      mem([x, DY, SP], [x, DY + TH, SP], 0.09, bam, 0.6); });
    for (let i = 0; i <= N; i++) W.members.push(Object.assign(W.add(W.line([-HW, DY + TH, -SP + i * dz], [HW, DY + TH, -SP + i * dz], 0.07, bam)), { userData: { o: 0.9 } }));
    W.triGlow = []; for (let i = 0; i < N; i++) { const z0 = -SP + i * dz, z1 = z0 + dz, top = i % 2 === 0; const sh = new THREE.Shape(); if (top) { sh.moveTo(z0, 0); sh.lineTo(z1, 0); sh.lineTo(z1, TH); } else { sh.moveTo(z0, TH); sh.lineTo(z1, TH); sh.lineTo(z0, 0); } sh.closePath();
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); m.rotation.y = -Math.PI / 2; m.position.set(HW + 0.05, DY, 0); W.add(m); W.triGlow.push(m); }
    W.loadF = [-6, 0, 6].map(z => W.add(W.flow([[HW + 0.2, DY + TH + 1.5, z], [HW + 0.2, DY + TH, z], [HW + 0.2, DY, z + 2], [HW + 0.2, DY - 0.2, z + 5]], '#ff7a3a', 0.1, 0.6)));
    // under-deck long poles
    W.under = [-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => { const p = W.line([x, DY - 0.25, -SP - 2.5], [x, DY - 0.25, SP + 2.5], 0.13, bamLong); W.add(p); p.castShadow = true; return p; });
    // floor of flattened bamboo
    W.floor = new THREE.Group(); W.add(W.floor); for (let i = 0; i < 48; i++) { const pl = W.box(2 * HW, 0.05, 0.48, new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.11, 0.45, 0.5 + r() * 0.12), roughness: 0.7 }), 0, DY + 0.1, -SP + 0.25 + i * 0.5, 0.01); pl.receiveShadow = true; W.floor.add(pl); }
    // roof
    W.roof = new THREE.Group(); W.add(W.roof); const thatch = new THREE.MeshStandardMaterial({ color: 0x8a7a4a, roughness: 0.95 }); [-1, 1].forEach(s => { const p = W.box(2.9, 0.12, 2 * SP + 1.4, thatch, s * 1.25, DY + TH + 0.9, 0, 0.02); p.rotation.z = -s * 0.6; W.roof.add(p); }); W.roof.add(W.line([0, DY + TH + 1.75, -SP - 0.7], [0, DY + TH + 1.75, SP + 0.7], 0.1, bamLong));
    // workbench set-piece: test pole (line 2), joint cut-away (6), bolt (7)
    W.bench = W.box(3.5, 0.9, 1.4, W.pbr('weathered_brown_planks', { rep: 1 }), WB[0], BK + 0.45, WB[2], 0.03); W.add(W.bench);
    W.testPole = W.line([WB[0] - 1.6, BK + 1.05, WB[2]], [WB[0] + 1.6, BK + 1.05, WB[2]], 0.08, bam); W.add(W.testPole);
    W.pulls = [-1, 1].map(s => W.add(W.flow([[WB[0] + s * 1.6, BK + 1.05, WB[2]], [WB[0] + s * 3.0, BK + 1.05, WB[2]]], '#ff5a3a', 0.08, 0.3)));
    W.joint = new THREE.Group(); W.joint.position.set(WB[0], BK + 1.3, WB[2]); W.add(W.joint);
    const jp = W.cyl(0.16, 0.16, 1.6, seeThrough(0xd8c07a, 0.35), 0, 0, 0, 20); jp.rotation.z = Math.PI / 2; W.joint.add(jp);
    W.jpOpaque = W.cyl(0.16, 0.16, 1.2, bam, -1.4, 0, 0, 20); W.jpOpaque.rotation.z = Math.PI / 2; W.joint.add(W.jpOpaque);
    W.hole = W.cyl(0.045, 0.045, 0.34, W.mat.black, 0.4, 0, 0, 12); W.hole.rotation.x = Math.PI / 2; W.joint.add(W.hole);
    W.concFill = W.cyl(0.14, 0.14, 0.75, W.pbr('dirty_concrete', { rep: 0.3 }), 0.4, 0, 0, 20); W.concFill.rotation.z = Math.PI / 2; W.joint.add(W.concFill);
    W.jp2 = W.cyl(0.14, 0.14, 1.4, bam, 0.4, 0.75, 0, 20); W.jp2.rotation.z = -0.6; W.jp2.position.set(0.82, 0.62, 0); W.joint.add(W.jp2);
    W.bolt = new THREE.Group(); W.joint.add(W.bolt); W.bolt.add(W.cyl(0.035, 0.035, 0.8, W.mat.steel, 0, 0, 0, 12)); W.bolt.add(W.cyl(0.07, 0.07, 0.05, W.mat.steel, 0, 0.4, 0, 6)); W.bolt.add(W.cyl(0.07, 0.07, 0.05, W.mat.steel, 0, -0.4, 0, 6)); W.bolt.rotation.x = Math.PI / 2;
    W.boltArrow = W.flow([[0.4, 0, 1.2], [0.4, 0, 0.2]], '#ffd24a', 0.03, 0.2); W.joint.add(W.boltArrow);
    // truck
    W.truck = new THREE.Group(); W.add(W.truck); const tc = M(0x2a6ab0, 0.35, 0.4, { clearcoat: 0.6 });
    W.truck.add(W.box(1.8, 1.5, 1.7, tc, 0, 1.15, 1.4, 0.1)); W.truck.add(W.box(1.75, 0.6, 0.05, M(0x1a2430, 0.05, 0.6), 0, 1.45, 2.26, 0.01)); W.truck.add(W.box(1.9, 0.6, 2.6, M(0x8a8a8a, 0.5, 0.4), 0, 0.75, -0.8, 0.05));
    W.truck.add(W.box(1.9, 0.5, 2.6, W.pbr('weathered_brown_planks', { rep: 1 }), 0, 1.3, -0.8, 0.02));
    [[0.9, 1.4], [-0.9, 1.4], [0.9, -1.4], [-0.9, -1.4]].forEach(([x, z]) => { const w = W.cyl(0.38, 0.38, 0.25, W.mat.rubber, x, 0.38, z, 16); w.rotation.z = Math.PI / 2; W.truck.add(w); });
    W.truck.traverse(m => { if (m.isMesh) m.castShadow = true; });
    for (let i = 0; i < 10; i++) W.place('boulder_01', -30 + r() * 60, (i % 2 ? 1 : -1) * (SP + 1 + r()), 1 + r() * 2, r() * 6, 0.3);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    // truss builds on line 4, fully by line 5
    const tb = pr(t, LS[4], LS[5] + 0.5); W.members.forEach(m => m.visible = tb > m.userData.o * 0.95 || t > LS[5] + 0.5);
    W.triGlow.forEach((m, i) => m.visible = t > LS[5] + 0.3 + i * 0.12 && t < LS[6]); W.loadF.forEach(f => fl(f, t > LS[5] + 1 && t < LS[6], 1.2));
    W.under.forEach((p, i) => p.visible = t > LS[8] + i * 0.3);
    W.floor.visible = t > LS[9]; W.floor.children.forEach((p, i) => p.visible = t > LS[9] + i * 0.04);
    W.roof.visible = t > Wt('roof', 9) - 0.2;
    W.rack.visible = t > LS[3] - 0.2; W.dryPoles.forEach((p, i) => p.visible = t > LS[3] + 0.5 + i * 0.15);
    // workbench set-piece
    W.testPole.visible = t > LS[2] - 0.2 && t < LS[3]; W.pulls.forEach(f => fl(f, t > LS[2] + 0.8 && t < LS[3], 1.2));
    const j = t > LS[6] - 0.2 && t < LS[8]; W.joint.visible = j; W.concFill.visible = t > Wt('fills', 6); W.concFill.scale.y = Math.max(0.02, eo(pr(t, Wt('fills', 6), Wt('fills', 6) + 1.5)));
    W.hole.visible = t > Wt('drills', 6) && t < LS[7] + 0.5; W.bolt.visible = t > LS[7]; W.bolt.position.set(0.4, 0, lerp(1.0, 0, eo(pr(t, LS[7], LS[7] + 1.5)))); fl(W.boltArrow, t > LS[7] && t < LS[7] + 1.6, 1);
    // truck crossing line 11+
    const tk = pr(t, LS[11] - 0.3, LS[12] + 1.5); W.truck.visible = t > LS[11] - 0.3 && t < LS[12] + 1.5; W.truck.position.set(0, DY + 0.13 - 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (tk * 40 - 8) / 24))), lerp(-SP - 8, SP + 8, tk));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [8, BK + 1.9, SP + 12], a0 = inView(c0, [0, 2, -SP], 4.5, BK, 0.7);
    sh(0, L(1), { cam: c0, cam2: [7.6, BK + 2, SP + 11.6], look: [0, 2, -SP], fov: 56, shadow: 14, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.3, 'No']] } });
    sh(L(1), L(2), { cam: [-4, BK + 2.5, SP + 24], cam2: [-5, BK + 3.5, SP + 23], look: [-22, BK + 6, SP + 18], fov: 58, shadow: 20, focus: [-4, BK, SP + 14] });
    sh(L(2), L(3), { cam: [WB[0] + 1.2, BK + 1.9, WB[2] + 3.6], cam2: [WB[0] + 1, BK + 1.9, WB[2] + 3.4], look: [WB[0], BK + 1.05, WB[2]], fov: 52, shadow: 6, focus: [WB[0], BK + 1, WB[2]] });
    sh(L(3), L(4), { cam: [WB[0] - 4, BK + 2.6, WB[2] + 7], cam2: [WB[0] - 4.5, BK + 2.6, WB[2] + 6.6], look: [WB[0] - 8, BK + 1.2, WB[2]], fov: 54, shadow: 10, focus: [WB[0] - 8, BK + 1, WB[2]] });
    sh(L(4), L(5), { cam: [14, 9, 18], cam2: [13, 9.5, 16], look: [0, DY + 1, 0], fov: 56, shadow: 24, focus: [0, DY, 0] });
    sh(L(5), L(6), { cam: [13, DY + 1.6, 4], cam2: [12.5, DY + 1.8, 3], look: [HW, DY + 1.2, 0], fov: 56, shadow: 20, focus: [HW, DY, 0] });
    sh(L(6), L(7), { cam: [WB[0] + 0.9, BK + 1.9, WB[2] + 2.2], cam2: [WB[0] + 0.8, BK + 1.9, WB[2] + 2.0], look: [WB[0] + 0.3, BK + 1.35, WB[2]], fov: 48, shadow: 5, focus: [WB[0], BK + 1.3, WB[2]] });
    sh(L(7), L(8), { cam: [WB[0] + 1.6, BK + 1.8, WB[2] + 1.6], cam2: [WB[0] + 1.5, BK + 1.8, WB[2] + 1.5], look: [WB[0] + 0.4, BK + 1.3, WB[2] + 0.2], fov: 48, shadow: 5, focus: [WB[0] + 0.4, BK + 1.3, WB[2]] });
    sh(L(8), L(9), { cam: [8, 1.6, 7], cam2: [7, 1.7, 6], look: [0, DY - 0.2, -2], fov: 56, shadow: 20, focus: [0, DY, 0] });
    sh(L(9), L(10), { cam: [0.6, DY + 1.6, SP + 5], cam2: [0.5, DY + 1.6, SP + 3.5], look: [0, DY + 0.8, 0], fov: 60, shadow: 16, focus: [0, DY, SP] });
    sh(L(10), L(11), { cam: [26, 9, -3], cam2: [24, 9.5, -2], look: [0, DY + 1, 0], fov: 54, shadow: 30, focus: [0, DY, 0], sun: 2.2 });
    sh(L(11), L(12), { cam: [12, DY + 1.8, SP + 6], cam2: [12, DY + 2, SP + 4], look: [0, DY + 1, -4], look2: [0, DY + 1, 6], fov: 56, shadow: 24, focus: [0, DY, 0] });
    const cF = [-9, BK + 1.9, SP + 11], aF = inView(cF, [0, DY + 1.5, 0], 4.5, BK, -0.7);
    sh(L(12), D + 1, { cam: cF, cam2: [-9.4, BK + 2, SP + 11.5], look: [0, DY + 1.5, 0], fov: 58, shadow: 16, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['steel', 0, 'STEEL IS TOO EXPENSIVE', 'p'], ['bamboo', 1, 'BAMBOO GROWS FAST', 'n'], ['strong', 2, 'AS STRONG AS STEEL (PULLED)', 'ok'], ['dries', 3, 'CUT AND DRIED', 'n'], ['truss', 4, 'A TRUSS OF TRIANGLES', 'n'],
    ['triangles', 5, 'WEIGHT SPREADS OUT', 'ok'], ['concrete', 6, 'ENDS FILLED WITH CONCRETE', 'n'], ['bolts', 7, 'STEEL BOLTS: NO SPLITTING', 'ok'], ['deck', 8, 'POLES BANK TO BANK', 'n'], ['floor', 9, 'FLOOR + ROOF', 'n'],
    ['decades', 10, 'LASTS FOR DECADES', 'ok'], ['truck', 11, 'A SMALL TRUCK CAN CROSS', 'ok'], ['bridge', 12, 'BAMBOO BRIDGE', 'ok']],
  pins: [],
}, AS);
