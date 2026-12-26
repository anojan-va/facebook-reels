// Rammed earth house — photoreal Three.js build reel. Site at the origin: soil piles (sand, gravel, clay) mixed at (-6,0,6); stone foundation 0.5 m;
// front wall (z=3) rammed layer by layer (18 × 0.15 m) inside wooden formwork with a rammer; then the other walls, roof overhang and rain.
// LAB (V1, dark): wall cross-section — heat soaks in by day, comes out at night.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'goegap'], tex: ['dry_ground_01', 'castle_wall_slates', 'wood_planks_grey', 'mud_cracked_dry_03', 'coast_sand_01', 'dry_ground_rocks', 'corrugated_iron_02'], mod: ['watering_can_metal_01', 'shrub_03', 'shrub_04', 'wooden_bucket_02', 'dead_tree_trunk_02'] });
const V1 = [0, 0, 800], NL = 18, LH = 0.15, FY = 0.5, cl = x => Math.max(0, Math.min(1, x));
const TINTS = ['#b8875a', '#9a6e48', '#c89a6a', '#8a6040', '#a87850', '#c0905e'];

reel({
  env: { hdri: 'dry_meadow', sunI: 4, envI: 1.1 }, ground: { tex: 'dry_ground_01', rep: 3, radius: 160 },
  build(W) {
    const r = rngf(78);
    const stone = W.pbr('castle_wall_slates', { rep: 1 }), boardM = W.pbr('wood_planks_grey', { rep: 1, tint: '#d8b890' }), layM = TINTS.map(c => W.pbr('coast_sand_01', { rep: 1.2, tint: c }));
    // soil piles
    const pile = (tex, tint, x, z) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.8, 24), new THREE.MeshStandardMaterial({ map: W.pbr(tex, { rep: 1 }).map, color: tint, roughness: 1 })); m.position.set(x, 0.4, z); m.castShadow = true; W.add(m); return m; };
    W.piles = [pile('coast_sand_01', 0xe8d0a0, -7.4, 5.4), pile('dry_ground_rocks', 0xa0a0a0, -6, 7.2), pile('mud_cracked_dry_03', 0xa0603a, -4.6, 5.4)];
    W.mix = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.1, 28), new THREE.MeshStandardMaterial({ map: layM[0].map, color: 0xc8a070, roughness: 1 })); W.mix.position.set(-6, 0.55, 6); W.mix.castShadow = true; W.add(W.mix);
    W.can = W.place('watering_can_metal_01', -6.6, 6.6, 1.6, 0.6, 1.6); W.pourF = W.add(W.flow([[-6.2, 1.9, 6.5], [-6.05, 1.3, 6.2], [-6, 1.05, 6]], '#8ad0ff', 0.04, 3));
    W.ball = W.sph(0.14, new THREE.MeshStandardMaterial({ map: layM[1].map, color: 0xb08858, roughness: 1 }), -4.4, 0.95, 7.2); W.add(W.ball);
    // foundation
    W.found = W.group(W.box(8.9, FY, 0.6, stone, 0, FY / 2, 3, 0.01), W.box(8.9, FY, 0.6, stone, 0, FY / 2, -3, 0.01), W.box(0.6, FY, 5.4, stone, -4.15, FY / 2, 0, 0.01), W.box(0.6, FY, 5.4, stone, 4.15, FY / 2, 0, 0.01));
    // front wall layers (loose height 0.25 → rammed 0.15)
    W.front = [...Array(NL)].map((_, i) => { const m = W.box(8.9, LH, 0.45, layM[i % 6], 0, 0, 3, 0.01); W.add(m); return m; });
    // other walls (side walls have a door gap on +x)
    W.others = W.group(); const H = NL * LH; for (let i = 0; i < NL; i++) { const y = FY + LH * (i + 0.5), m = layM[i % 6]; W.others.add(W.box(8.9, LH, 0.45, m, 0, y, -3, 0.01), W.box(0.45, LH, 5.55, m, -4.22, y, 0, 0.01)); if (i < 14) W.others.add(W.box(0.45, LH, 2.1, m, 4.22, y, -1.72, 0.01), W.box(0.45, LH, 2.1, m, 4.22, y, 1.72, 0.01)); else W.others.add(W.box(0.45, LH, 5.55, m, 4.22, y, 0, 0.01)); }
    W.door = W.box(0.08, 2.05, 1.3, W.pbr('wood_planks_grey', { rep: 1, tint: '#7a5a3a' }), 4.46, FY + 1.03, 0, 0.001); W.others.add(W.door);
    // formwork boards + rammer
    W.boards = [3.32, 2.68].map(z => { const g = new THREE.Group(); g.add(W.box(9.4, 0.9, 0.06, boardM, 0, FY + 0.45, z, 0.01)); for (let x = -4.4; x <= 4.4; x += 1.1) g.add(W.box(0.1, 1.0, 0.1, W.pbr('wood_planks_grey', { rep: 1, tint: '#8a6a4a' }), x, FY + 0.5, z + (z > 3 ? 0.08 : -0.08), 0.001)); W.add(g); g.userData.z = z; return g; });
    W.rammer = W.group(W.cyl(0.035, 0.035, 1.6, W.pbr('wood_planks_grey', { rep: 1, tint: '#8a6a4a' }), 0, 0.8, 0, 8), W.box(0.25, 0.12, 0.25, new THREE.MeshStandardMaterial({ color: 0x4a4a4a, metalness: 0.6, roughness: 0.4 }), 0, 0.06, 0, 0.001));
    W.puffs = [...Array(10)].map(() => { const m = W.sph(0.07, new THREE.MeshStandardMaterial({ color: 0xc8a880, transparent: true, opacity: 0.5, roughness: 1 }), 0, 0, 0); m.userData = { a: r() * 6.28, ph: r() }; W.add(m); return m; });
    // roof + rain
    W.roof = W.group(W.box(11, 0.12, 8.6, W.pbr('corrugated_iron_02', { rep: 1 }), 0, FY + H + 0.18, 0, 0.01), W.box(11, 0.3, 0.12, W.pbr('wood_planks_grey', { rep: 1, tint: '#7a5a3a' }), 0, FY + H + 0.05, 4.3, 0.01), W.box(11, 0.3, 0.12, W.pbr('wood_planks_grey', { rep: 1, tint: '#7a5a3a' }), 0, FY + H + 0.05, -4.3, 0.01));
    W.drops = [...Array(220)].map(() => { const m = W.box(0.025, 0.5, 0.025, new THREE.MeshBasicMaterial({ color: 0xc8d8e8, transparent: true, opacity: 0.55 }), 0, 0, 0, 0.001); let x, z; do { x = -9 + r() * 18; z = -8 + r() * 16; } while (Math.abs(x) < 5.6 && Math.abs(z) < 4.4); m.userData = { x, z, ph: r() }; W.add(m); return m; });
    for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 14 + r() * 30; W.place(i % 2 ? 'shrub_03' : 'shrub_04', Math.cos(a) * d, Math.sin(a) * d, 1.4 + r(), r() * 6); }
    W.place('wooden_bucket_02', -4.8, 4.2, 1, 0.3, 0); W.place('dead_tree_trunk_02', 9, -8, 1.3, 0.5, 0);
    // ===== LAB: wall cross-section =====
    const A = W.lab = new THREE.Group(); A.position.set(...V1); W.add(A);
    for (let i = 0; i < 20; i++) A.add(W.box(1.6, 0.2, 2, layM[i % 6], 0, -2 + i * 0.2 + 0.1, 0, 0.001));
    W.sunL = W.sph(0.6, new THREE.MeshBasicMaterial({ color: 0xffe080 }), -4.5, 3.6, 0); A.add(W.sunL); W.moonL = W.sph(0.45, new THREE.MeshBasicMaterial({ color: 0xe0e8ff }), -4.5, 3.6, 0); A.add(W.moonL);
    W.hot = [...Array(28)].map(() => { const m = W.sph(0.09, new THREE.MeshBasicMaterial({ color: 0xff6a2a }), 0, 0, 0); m.userData = { y: -1.8 + r() * 3.6, ph: r(), d: r() }; A.add(m); return m; });
    W.room = W.box(2.6, 4, 0.1, new THREE.MeshBasicMaterial({ color: 0x5ab0ff, transparent: true, opacity: 0.18, depthWrite: false }), 2.3, 0, -1, 0.001); A.add(W.room);
    W.rays = [0, 1, 2].map(i => { const f = W.flow([[-4.2, 3.2 - i * 0.3, 0.3], [-1.6, 1 - i * 1.1, 0.3], [-0.85, 0.5 - i * 1.1, 0.3]], '#ffe080', 0.06, 3); A.add(f); return f; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.lab.visible = s.set === 1;
    // mixing
    const mk = sm(pr(t, Wt('clay', 2) - 0.5, LS[3] - 0.5)); W.piles.forEach((m, i) => { m.visible = t > Wt(['sand', 'gravel', 'clay'][i], 2) - 0.6 && mk < 0.98; m.position.x = lerp([-7.4, -6, -4.6][i], -6, mk); m.position.z = lerp([5.4, 7.2, 5.4][i], 6, mk); m.scale.setScalar(1 - mk * 0.5); });
    W.mix.visible = mk > 0.3; W.mix.scale.setScalar(Math.max(0.01, (mk - 0.3) / 0.7) * (1 - 0.5 * pr(t, LS[6], LS[8])));
    if (W.can) W.can.visible = t > LS[3] - 0.3 && t < LS[4]; fl(W.pourF, t > LS[3] && t < Wt('squeezed', 3), 3); W.ball.visible = t > Wt('squeezed', 3) - 0.5 && t < LS[4] + 1;
    const fk = eo(pr(t, Wt('foundation', 4) - 0.6, Wt('foundation', 4) + 1.4)); W.found.visible = fk > 0.01; W.found.position.y = -(1 - fk) * FY;
    // ramming
    const tl = i => i === 0 ? [Wt('shovels', 6) - 0.3, LS[7] - 0.3] : [LS[7] + (i - 1) * (LS[8] - 0.6 - LS[7]) / (NL - 1), LS[7] + i * (LS[8] - 0.6 - LS[7]) / (NL - 1)];
    let cur = -1, yTop = FY;
    W.front.forEach((m, i) => { const [a, b] = tl(i); if (t < a) { m.visible = false; return; } m.visible = true; const k = sm(pr(t, a + (b - a) * 0.25, b)); const h = lerp(0.25, LH, k); m.scale.y = h / LH; m.position.y = FY + i * LH + h / 2; if (t < b) cur = i; yTop = FY + i * LH + h; });
    const ramOn = cur >= 0; W.rammer.visible = ramOn; if (ramOn) { const fr = cur === 0 ? 2.2 : 6; const up = Math.abs(Math.sin(t * fr * Math.PI)); W.rammer.position.set(-3 + ((t * 1.3) % 6), yTop + up * 0.45, 3); }
    W.puffs.forEach(m => { const u = m.userData, f = (t * 2 + u.ph) % 1; m.visible = ramOn; m.position.set(W.rammer.position.x + Math.cos(u.a) * f * 0.4, yTop + f * 0.3, 3 + Math.sin(u.a) * f * 0.2); m.material.opacity = 0.5 * (1 - f); });
    const bOn = t > Wt('boards', 5) - 0.6, off = eo(pr(t, LS[8] - 0.3, Wt('away', 8) + 0.8)); W.boards.forEach(g => { g.visible = bOn && off < 0.99; const k = eo(pr(t, Wt('boards', 5) - 0.6, Wt('boards', 5) + 0.9)); g.position.y = (1 - k) * 3 + Math.max(0, yTop - FY - 0.5); g.position.z = (g.userData.z > 3 ? 1 : -1) * off * 1.5; });
    W.others.visible = t > LS[9] - 0.5; W.roof.visible = t > Wt('roof', 11) - 0.6;
    const rain = t > LS[11] + 0.5 && t < LS[12]; W.drops.forEach(m => { const u = m.userData, f = (t * 1.1 + u.ph) % 1; m.visible = rain; m.position.set(u.x, 7 * (1 - f), u.z); });
    if (s.set === 1) { const night = t > Wt('night', 10) - 0.3; W.sunL.visible = !night; W.moonL.visible = night; W.rays.forEach(f => fl(f, !night, 2));
      W.hot.forEach(m => { const u = m.userData; let x; if (!night) { const k = pr(t, LS[9] - 0.3, LS[10] + 1) ; x = lerp(-3.5, -0.75 + u.d * 1.3, cl(k * 1.4 - u.ph * 0.4)); } else { const k = pr(t, Wt('night', 10) - 0.3, LS[11]); x = lerp(-0.75 + u.d * 1.3, 3.2, cl(k * 1.6 - u.ph * 0.5)); } m.position.set(x + Math.sin(t * 2 + u.ph * 9) * 0.04, u.y, 1.15); });
      W.room.material.color.setHex(night ? 0xff9a4a : 0x5ab0ff); W.room.material.opacity = t > Wt('cool', 10) - 0.4 ? 0.22 : 0.08; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [6, 3, 12], cam2: [4.8, 2.8, 10.8], look: [-2.2, 0.9, 3.5], fov: 54, shadow: 30, focus: [-2.5, 0, 4.5], robot: { at: [-2.5, 0, 4.5], ry: 0.9, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [-3.4, 1.0, 8.4], cam2: [-3.2, 0.9, 7.9], look: [-2.4, 0.2, 5], fov: 54, shadow: 14, focus: [-2.5, 0, 4.5], robot: { at: [-2.5, 0, 4.5], ry: 0.3, anim: 'Idle' } });
    sh(L(2), L(4), { cam: [-3.2, 2.6, 10.5], cam2: [-3.8, 2.4, 9.6], look: [-6, 0.6, 6], fov: 52, shadow: 14, focus: [-6, 0.5, 6] });
    sh(L(4), L(6), { cam: [7, 3.5, 11], cam2: [5.5, 3.2, 10], look: [0, 1, 2.5], fov: 54, shadow: 20, focus: [0, 1, 3] });
    sh(L(6), L(7), { cam: [1.6, 5.2, 5.6], cam2: [1.2, 5.0, 5.2], look: [-0.6, 0.6, 3], fov: 50, shadow: 12, focus: [-0.5, 0.7, 3] });
    sh(L(7), L(8), { cam: [4, 6.2, 8], cam2: [3.2, 6.2, 7.2], look: [0, 1.6, 3], fov: 54, shadow: 20, focus: [0, 1.8, 3] });
    sh(L(8), L(9), { cam: [2.6, 1.9, 7.4], cam2: [1.4, 2.0, 6.6], look: [0, 1.8, 3], fov: 52, shadow: 14, focus: [0, 1.8, 3] });
    sh(L(9), L(11), { cam: [V1[0] + 0.5, V1[1] + 1, V1[2] + 14], cam2: [V1[0], V1[1] + 0.8, V1[2] + 12.5], look: [V1[0], V1[1] + 0.6, V1[2]], fov: 52, shadow: 14, focus: [V1[0], V1[1], V1[2]], xray: true, set: 1 });
    sh(L(11), L(12), { cam: [11, 3.2, 13], cam2: [9.5, 3.4, 11.5], look: [0, 2, 0], fov: 56, shadow: 30, focus: [0, 2, 1] });
    sh(L(12), D + 1, { cam: [8, 2.6, 13], cam2: [9, 3, 14.5], look: [0, 1.9, 0.5], fov: 56, shadow: 30, focus: [3.2, 0, 6], robot: { at: [3.2, 0, 6], ry: 0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['cool', 0, 'STRONG, COOL HOUSE', 'n'], ['expensive', 0, 'BRICKS + CEMENT: COSTLY', 'p'], ['feet', 1, 'THE SOIL UNDERFOOT', 'ok'], ['sand', 2, 'SAND + GRAVEL', 'n'], ['clay', 2, 'A LITTLE CLAY', 'n'], ['squeezed', 3, 'HOLDS ITS SHAPE', 'ok'],
    ['foundation', 4, 'STONE FOUNDATION', 'n'], ['boards', 5, 'WOODEN FORMWORK', 'n'], ['rams', 6, 'RAM IT DOWN HARD', 'n'], ['another', 7, 'LAYER BY LAYER', 'n'], ['stripes', 8, 'SOLID AS STONE', 'ok'],
    ['heat', 9, 'WALLS STORE HEAT', 'n'], ['night', 10, 'COOL BY DAY, WARM AT NIGHT', 'ok'], ['roof', 11, 'WIDE ROOF OVERHANG', 'n'], ['rammed', 12, 'RAMMED EARTH HOUSE', 'ok']],
  pins: [],
}, AS);
