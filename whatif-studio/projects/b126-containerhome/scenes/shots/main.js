// Shipping container home — 40 ft box (L x H x D) along x on concrete blocks (top y=BY). Front face at z=+D/2 gets window + door openings (line 4),
// steel frames (5), insulation (6) and wood lining (7) seen in a cut-away, kitchen/bath/wiring (8), sloping roof (9), second box stacked (10), cosy evening (11).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['corrugated_iron_02', 'dirty_concrete', 'leafy_grass', 'weathered_brown_planks', 'brown_planks_05', 'stone_tiles_02'], mod: ['shrub_03', 'shrub_04', 'potted_plant_02', 'painted_wooden_bench'] });
const L = 12.2, H = 2.6, D = 2.44, BY = 0.5;
const HOLES = [[-3.6, 0.9, 2.2, 1.3], [0, 0.08, 1.0, 2.15], [3.4, 0.9, 2.6, 1.3]]; // [x centre, y bottom, width, height]

reel({
  env: { hdri: 'dry_meadow', sunI: 3.0, envI: 1.0, skyRadius: 380, skyHeight: 10 }, ground: { tex: 'leafy_grass', rep: 4, radius: 420, tint: '#8a9a5a' },
  build(W) {
    const r = rngf(126), steel = W.pbr('corrugated_iron_02', { rep: 1.2, tint: '#c04a2a' }), steel2 = W.pbr('corrugated_iron_02', { rep: 1.2, tint: '#2a5a8a' }), frame = M(0x2a2a2e, 0.4, 0.7), wood = W.pbr('brown_planks_05', { rep: 1.5 });
    const mkBox = (mat) => { const g = new THREE.Group(); g.add(W.box(L, H, 0.06, mat, 0, H / 2, -D / 2, 0.01)); g.add(W.box(0.06, H, D, mat, -L / 2, H / 2, 0, 0.01)); g.add(W.box(0.06, H, D, mat, L / 2, H / 2, 0, 0.01));
      g.add(W.box(L, 0.08, D, mat, 0, H - 0.04, 0, 0.01)); g.add(W.box(L, 0.1, D, M(0x5a4a3a, 0.8), 0, 0.05, 0, 0.01));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => g.add(W.box(0.18, H, 0.18, M(0x3a3a3a, 0.5, 0.6), i * (L / 2 - 0.09), H / 2, j * (D / 2 - 0.09), 0.01))); return g; };
    W.C = mkBox(steel); W.add(W.C); W.C.userData.roof = W.C.children[3];
    W.frontSolid = W.box(L, H, 0.06, steel, 0, H / 2, D / 2, 0.01); W.C.add(W.frontSolid);
    // front wall with holes
    W.frontCut = new THREE.Group(); W.C.add(W.frontCut);
    const xs = [-L / 2, ...HOLES.flatMap(([x, , w]) => [x - w / 2, x + w / 2]), L / 2];
    for (let i = 0; i < xs.length - 1; i++) { const x0 = xs[i], x1 = xs[i + 1], xc = (x0 + x1) / 2, h = HOLES.find(([x, , w]) => xc > x - w / 2 && xc < x + w / 2);
      if (!h) W.frontCut.add(W.box(x1 - x0, H, 0.06, steel, xc, H / 2, D / 2, 0.005));
      else { const [, yb, , hh] = h; if (yb > 0.01) W.frontCut.add(W.box(x1 - x0, yb, 0.06, steel, xc, yb / 2, D / 2, 0.005)); W.frontCut.add(W.box(x1 - x0, H - yb - hh, 0.06, steel, xc, yb + hh + (H - yb - hh) / 2, D / 2, 0.005)); } }
    W.frames = new THREE.Group(); W.C.add(W.frames);
    HOLES.forEach(([x, yb, w, h]) => { const t = 0.1; W.frames.add(W.box(w + 2 * t, t, 0.16, frame, x, yb + h + t / 2, D / 2, 0.01)); if (yb > 0.05) W.frames.add(W.box(w + 2 * t, t, 0.16, frame, x, yb - t / 2, D / 2, 0.01)); [-1, 1].forEach(s => W.frames.add(W.box(t, h, 0.16, frame, x + s * (w / 2 + t / 2), yb + h / 2, D / 2, 0.01))); });
    W.glass = new THREE.Group(); W.C.add(W.glass); HOLES.forEach(([x, yb, w, h], i) => W.glass.add(i === 1 ? W.box(w, h, 0.05, M(0x6a4a2a, 0.6), x, yb + h / 2, D / 2, 0.01) : W.box(w, h, 0.03, M(0x2a3a48, 0.05, 0.6, { transparent: true, opacity: 0.55 }), x, yb + h / 2, D / 2, 0.005)));
    W.winGlow = new THREE.Group(); W.C.add(W.winGlow); HOLES.forEach(([x, yb, w, h], i) => { if (i !== 1) W.winGlow.add(W.box(w - 0.1, h - 0.1, 0.02, glow(0xffc870, 1.6), x, yb + h / 2, D / 2 - 0.05, 0.005)); });
    // sparks while cutting
    W.sparks = [...Array(24)].map(() => { const s = W.sph(0.03, glow(0xffc04a, 3), 0, 0, 0, 6); W.C.add(s); return s; });
    // insulation + lining (inner faces of back/side walls + ceiling)
    const mkLayer = (mat, inset) => { const g = new THREE.Group(); g.add(W.box(L - 2 * inset, H - 0.2 - inset, 0.08, mat, 0, 0.1 + (H - 0.2 - inset) / 2, -D / 2 + inset, 0.01)); [-1, 1].forEach(s => g.add(W.box(0.08, H - 0.2 - inset, D - 2 * inset, mat, s * (L / 2 - inset), 0.1 + (H - 0.2 - inset) / 2, 0, 0.01))); g.add(W.box(L - 2 * inset, 0.08, D - 2 * inset, mat, 0, H - 0.08 - inset, 0, 0.01)); return g; };
    W.insul = mkLayer(M(0xe8d890, 0.95), 0.1); W.C.add(W.insul); W.lining = mkLayer(wood, 0.2); W.C.add(W.lining);
    // interior fit-out
    W.kitchen = new THREE.Group(); W.C.add(W.kitchen); W.kitchen.add(W.box(3.0, 0.9, 0.6, M(0xf2f2ee, 0.5), 3.4, 0.55, -D / 2 + 0.55, 0.02)); W.kitchen.add(W.box(3.02, 0.04, 0.62, M(0x2a2a2a, 0.3), 3.4, 1.02, -D / 2 + 0.55, 0.01)); W.kitchen.add(W.box(0.5, 0.05, 0.4, W.mat.steel, 2.8, 1.05, -D / 2 + 0.5, 0.01));
    W.kitchen.add(W.box(2.6, 0.6, 0.35, M(0xf2f2ee, 0.5), 3.4, 1.9, -D / 2 + 0.42, 0.02));
    W.bath = new THREE.Group(); W.C.add(W.bath); W.bath.add(W.box(0.06, 2.2, D - 0.4, M(0xf2f2ee, 0.5), -4.0, 1.2, 0, 0.01)); W.bath.add(W.box(0.4, 0.4, 0.6, M(0xffffff, 0.2), -5.3, 0.3, -0.6, 0.08)); W.bath.add(W.box(0.9, 0.05, 0.9, M(0xdddddd, 0.2), -5.2, 0.13, 0.5, 0.01));
    W.furn = new THREE.Group(); W.C.add(W.furn); W.furn.add(W.box(2.2, 0.7, 0.9, M(0x3a6a5a, 0.85), -1.5, 0.45, -0.6, 0.15)); W.furn.add(W.sph(0.15, glow(0xffd890, 2.5), 0.5, H - 0.4, 0, 10));
    W.wires = [[[-5.8, 2.3, -1.0], [5.8, 2.3, -1.0]], [[3.4, 2.3, -1.0], [3.4, 1.4, -1.0]], [[-4.6, 2.3, -1.0], [-4.6, 1.2, -1.0]], [[0.5, 2.3, -1.0], [0.5, 2.3, 0]]].map(p => { const f = W.flow(p, '#ffd24a', 0.025, 0.2); W.C.add(f); return f; });
    // blocks, roof, second container, deck
    W.blocks = [-5.6, 0, 5.6].flatMap(x => [-0.9, 0.9].map(z => { const b = W.box(0.6, BY, 0.6, W.pbr('dirty_concrete', { rep: 0.6 }), x, BY / 2, z, 0.02); W.add(b); return b; }));
    W.roofG = new THREE.Group(); W.add(W.roofG); const rp = W.box(L + 1.6, 0.12, D + 2.2, W.pbr('corrugated_iron_02', { rep: 1, tint: '#5a5e62' }), 0, 0.9, 0.2, 0.02); rp.rotation.x = -0.12; W.roofG.add(rp);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => W.roofG.add(W.cyl(0.06, 0.06, j > 0 ? 1.15 : 0.6, frame, i * (L / 2 - 0.2), j > 0 ? 0.42 : 0.3, j * (D / 2 - 0.1), 8)));
    W.C2 = mkBox(steel2); W.C2.add(W.box(L, H, 0.06, steel2, 0, H / 2, D / 2, 0.01)); W.add(W.C2); W.C2.add(W.box(2.4, 1.2, 0.03, M(0x2a3a48, 0.05, 0.6), 2, 1.5, D / 2 + 0.02, 0.005)); W.win2 = W.box(2.3, 1.1, 0.02, glow(0xffc870, 1.6), 2, 1.5, D / 2 - 0.03, 0.005); W.C2.add(W.win2);
    W.deck = new THREE.Group(); W.add(W.deck); W.deck.add(W.box(8, 0.12, 2.4, W.pbr('weathered_brown_planks', { rep: 1.5 }), 0, BY, D / 2 + 1.25, 0.02)); W.deck.add(W.box(1.0, 0.25, 0.6, W.pbr('weathered_brown_planks', { rep: 1 }), 0, 0.2, D / 2 + 2.8, 0.02));
    W.plants = [W.place('potted_plant_02', -2.6, D / 2 + 1.6, 1.0, 0, BY + 0.06), W.place('potted_plant_02', 2.4, D / 2 + 2.0, 0.9, 1, BY + 0.06), W.place('painted_wooden_bench', 1.2, D / 2 + 1.9, 0.8, Math.PI, BY + 0.06)];
    for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = 12 + r() * 40; W.place(i % 2 ? 'shrub_03' : 'shrub_04', Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 3, r() * 6, 0); }
    W.loads = [0, 1, 2].map(i => { const b = W.box(2.4, 1.2, 2.2, W.pbr('dirty_concrete', { rep: 1 }), -4 + i * 4, 0, 0, 0.05); W.add(b); return b; });
    W.stormRain = W.flow([[-8, 8, 4], [-3, 0, 3]], '#cfe8ff', 0.02, 0.3);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray;
    // container arrives line 1, lifted onto blocks line 3
    const drop = t < LS[1] ? 20 : lerp(12, 0, eo(pr(t, LS[1], LS[1] + 2.2)));
    const onBlocks = t > LS[3] ? eo(pr(t, LS[3] + 0.8, LS[3] + 2.4)) : 0;
    W.C.visible = t > LS[1]; W.C.position.y = drop + onBlocks * BY;
    W.blocks.forEach((b, i) => { b.visible = t > LS[3] + i * 0.12; });
    W.loads.forEach((b, i) => { b.visible = t > LS[2] && t < LS[3]; b.position.y = W.C.position.y + H + 0.6 + (1 - eo(pr(t, LS[2] + i * 0.5, LS[2] + i * 0.5 + 0.8))) * 6; });
    const cut = t > Wt('cuts', 4) + 0.6; W.frontSolid.visible = !cut && !xr; W.frontCut.visible = cut && !xr;
    W.sparks.forEach((s, i) => { const on = t > LS[4] && t < LS[5]; s.visible = on; const h = HOLES[i % 3], a = ((t * 2 + i * 0.13) % 1); s.position.set(h[0] - h[2] / 2 + (i % 5) * 0.05, h[1] + h[3] * a + Math.sin(i + t * 20) * 0.08, D / 2 + 0.05 + ((t * 3 + i * 0.37) % 1) * 0.5); });
    W.frames.visible = t > LS[5] + 1 && !xr; W.frames.children.forEach((m, i) => m.visible = t > LS[5] + 1 + i * 0.12);
    W.insul.visible = t > LS[6] + 0.8; W.insul.children.forEach((m, i) => m.scale.y = m.scale.z = 1) ; W.insul.scale.setScalar(1);
    W.insul.children.forEach((m, i) => m.visible = t > LS[6] + 0.8 + i * 0.6);
    W.lining.visible = t > LS[7] + 0.3; W.lining.children.forEach((m, i) => m.visible = t > LS[7] + 0.3 + i * 0.4);
    W.wires.forEach((f, i) => fl(f, t > LS[8] && t < LS[9], 0.6)); W.kitchen.visible = t > Wt('kitchen', 8) - 0.2; W.bath.visible = t > Wt('bathroom', 8) - 0.2; W.furn.visible = t > LS[11] - 1;
    W.glass.visible = t > LS[7] && !xr; W.C.userData.roof.visible = !xr;
    const stack = t > LS[10] ? eo(pr(t, LS[10], LS[10] + 2.4)) : 0; W.C2.visible = t > LS[10]; W.C2.position.set(0, BY + H + (1 - stack) * 10, 0); W.C2.rotation.y = (1 - stack) * 0.3;
    W.roofG.visible = t > LS[9]; W.roofG.position.y = BY + H + (t > LS[10] ? H * stack : 0) + (1 - eo(pr(t, LS[9], LS[9] + 1.5))) * 6;
    const eve = t > LS[11]; W.winGlow.visible = eve; W.win2.visible = eve; W.deck.visible = t > LS[11] - 0.5; W.plants.forEach(p => p.visible = t > LS[11] - 0.5);
    fl(W.stormRain, false);
  },
  shots(C) {
    const { L: Ln } = C, sh = shotList(), Dd = C.DUR;
    const c0 = [8, 1.8, 12], a0 = inView(c0, [0, 1, 0], 4.5, 0, 0.6);
    sh(0, Ln(1), { cam: c0, cam2: [7.6, 1.9, 11.6], look: [0, 1, 0], fov: 56, shadow: 12, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[1.2, 'Yes']] } });
    sh(Ln(1), Ln(2), { cam: [14, 4, 14], cam2: [13, 3.6, 13], look: [0, 2.5, 0], fov: 54, shadow: 16, focus: [0, 1, 0] });
    sh(Ln(2), Ln(3), { cam: [-14, 6, 10], cam2: [-13, 6.2, 9.5], look: [0, 2.5, 0], fov: 54, shadow: 16, focus: [0, 1, 0], wx: 'rain' });
    sh(Ln(3), Ln(4), { cam: [9, 1.0, 6], cam2: [8.6, 1.0, 5.6], look: [3, 0.5, 0], fov: 52, shadow: 10, focus: [3, 0.5, 0] });
    sh(Ln(4), Ln(5), { cam: [1.5, 1.8, 6.5], cam2: [1.2, 1.8, 6.2], look: [-1.5, 1.5, 1.2], fov: 52, shadow: 10, focus: [-1.5, 1.5, 1.2] });
    sh(Ln(5), Ln(6), { cam: [5, 2.0, 5.5], cam2: [4.6, 2.0, 5.2], look: [2.5, 1.6, 1.2], fov: 52, shadow: 10, focus: [2.5, 1.6, 1.2] });
    sh(Ln(6), Ln(7), { cam: [-1, 3.0, 10], cam2: [0, 3.0, 9.5], look: [0, 1.4, 0], fov: 60, shadow: 10, focus: [0, 1.5, 0], xray: true });
    sh(Ln(7), Ln(8), { cam: [1, 3.0, 9.5], cam2: [0, 3.0, 9.2], look: [0, 1.4, 0], fov: 60, shadow: 10, focus: [-1, 1.5, 0], xray: true });
    sh(Ln(8), Ln(9), { cam: [-1.5, 3.2, 9.5], cam2: [-0.5, 3.1, 9.0], look: [0, 1.3, -0.4], fov: 62, shadow: 10, focus: [0, 1.4, 0], xray: true });
    sh(Ln(9), Ln(10), { cam: [12, 6, 12], cam2: [11, 6.2, 11], look: [0, 3, 0], fov: 54, shadow: 16, focus: [0, 2, 0] });
    sh(Ln(10), Ln(11), { cam: [-13, 7, 13], cam2: [-12, 7.5, 12], look: [0, 4, 0], fov: 56, shadow: 18, focus: [0, 3, 0] });
    sh(Ln(11), Ln(12), { cam: [8, 2.2, 11], cam2: [7, 2.4, 10], look: [0, 2.6, 0], fov: 56, shadow: 16, focus: [0, 2, 0], sun: 0.6, envI: 0.35 });
    const cF = [5.5, BY + 1.8, 9.5], aF = [-1.0, BY + 0.06, D / 2 + 1.2];
    sh(Ln(12), Dd + 1, { cam: cF, cam2: [5.9, BY + 1.9, 9.9], look: [0, 2.2, 0], fov: 58, shadow: 14, focus: aF, sun: 0.6, envI: 0.35, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['fast', 0, 'STRONG, CHEAP AND FAST', 'n'], ['steel', 1, 'A GIANT STEEL BOX', 'n'], ['heavy', 2, 'BUILT FOR HEAVY LOADS + STORMS', 'ok'], ['concrete', 3, 'OFF THE DAMP GROUND', 'n'], ['openings', 4, 'CUT THE OPENINGS', 'n'],
    ['welds', 5, 'WELD STEEL FRAMES', 'ok'], ['insulation', 6, 'THICK INSULATION', 'n'], ['wooden', 7, 'WOODEN PANELS', 'n'], ['kitchen', 8, 'WIRING, KITCHEN, BATHROOM', 'n'], ['roof', 9, 'A SLOPING ROOF', 'n'],
    ['stack', 10, 'STACK A SECOND FLOOR', 'ok'], ['cosy', 11, 'NOW A COSY HOME', 'ok'], ['container', 12, 'SHIPPING CONTAINER HOME', 'ok']],
  pins: [],
}, AS);
