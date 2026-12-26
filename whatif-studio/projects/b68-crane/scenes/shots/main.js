// Tower crane — photoreal Three.js build reel. Mast of lattice sections (3 m) on a concrete base at the origin; top assembly TOP
// (slewing ring, cab, jib along +x, counter-jib with blocks along -x, apex + pendants, trolley + hook) rides on top of the mast.
// Climbing frame + jack open a gap, a new section slides in. Building rises at x≈18. Ties from mast to building at the end.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['dirty_concrete', 'asphalt_02', 'dry_ground_01', 'metal_plate', 'rusty_metal_02'], mod: ['wooden_crate_01', 'barrel_03'] });
const SH = 3, BY = 2, BX = 18, cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'farmland_overcast', sunI: 3.2, envI: 1.2 }, ground: { tex: 'dry_ground_01', rep: 3, radius: 200, tint: '#a89880' },
  build(W) {
    const r = rngf(68);
    const conc = W.pbr('dirty_concrete', { rep: 0.5 }), yel = new THREE.MeshStandardMaterial({ color: 0xe8b820, metalness: 0.5, roughness: 0.4 }), steel = new THREE.MeshStandardMaterial({ color: 0x3a3c40, metalness: 0.8, roughness: 0.35 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x5a7a98, metalness: 0.7, roughness: 0.15 });
    W.add(W.box(60, 0.1, 50, W.pbr('asphalt_02', { rep: 1 }), 8, 0.05, 0, 0.002));
    const lat = (g, a, b, rr = 0.07) => g.add(W.line(new THREE.Vector3(...a), new THREE.Vector3(...b), rr, yel));
    const mastSec = () => { const g = new THREE.Group(); const c = 0.9; [[-c, -c], [c, -c], [-c, c], [c, c]].forEach(([x, z]) => lat(g, [x, 0, z], [x, SH, z], 0.1)); [[[-c, -c], [c, -c]], [[c, -c], [c, c]], [[c, c], [-c, c]], [[-c, c], [-c, -c]]].forEach(([p, q]) => { lat(g, [p[0], 0, p[1]], [q[0], SH, q[1]]); lat(g, [p[0], SH, p[1]], [q[0], SH, q[1]], 0.06); }); return g; };
    // base
    W.base = W.add(W.box(7, BY, 7, conc, 0, BY / 2, 0, 0.01)); W.rebar = W.group(); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if ((i + j) % 2 === 0) W.rebar.add(W.cyl(0.04, 0.04, 1.4, steel, i * 0.9, BY + 0.2, j * 0.9, 6));
    W.masts = [...Array(20)].map((_, i) => { const g = mastSec(); g.position.y = BY + i * SH; W.add(g); return g; });
    W.newSec = mastSec(); W.add(W.newSec);
    // top assembly
    const T = W.TOP = new THREE.Group(); W.add(T);
    T.add(W.cyl(1.4, 1.4, 0.7, steel, 0, 0.35, 0, 32)); W.gear = W.add(new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.12, 6, 48), new THREE.MeshStandardMaterial({ color: 0x9a9aa0, metalness: 0.9, roughness: 0.3 }))); W.gear.rotation.x = Math.PI / 2; T.add(W.gear); W.gear.position.y = 0.35;
    T.add(W.box(2.4, 1.2, 2.4, yel, 0, 1.3, 0, 0.01)); W.cab = W.group(W.box(1.8, 2.2, 1.8, new THREE.MeshStandardMaterial({ color: 0xf0f0f0 }), 1.2, 2.0, 1.8, 0.01), W.box(0.1, 1.2, 1.6, glass, 2.12, 2.3, 1.8, 0.001)); T.add(W.cab);
    W.jib = new THREE.Group(); T.add(W.jib); const JL = 40; [[0, 1.9, -0.9], [0, 1.9, 0.9]].forEach(([x, y, z]) => lat(W.jib, [1.2, y, z], [JL, y, z], 0.1)); lat(W.jib, [1.2, 3.6, 0], [JL, 3.0, 0], 0.1);
    for (let x = 2; x < JL; x += 2) { const yt = lerp(3.6, 3.0, x / JL); lat(W.jib, [x, 1.9, -0.9], [x + 1, yt, 0]); lat(W.jib, [x + 1, yt, 0], [x + 2, 1.9, -0.9]); lat(W.jib, [x, 1.9, 0.9], [x + 1, yt, 0]); lat(W.jib, [x + 1, yt, 0], [x + 2, 1.9, 0.9]); lat(W.jib, [x, 1.9, -0.9], [x, 1.9, 0.9], 0.05); }
    W.cjib = new THREE.Group(); T.add(W.cjib); W.cjib.add(W.box(13, 0.4, 2.2, yel, -7.5, 1.9, 0, 0.01)); [-0.9, 0.9].forEach(z => lat(W.cjib, [-1.2, 2.3, z], [-14, 2.3, z], 0.08));
    W.blocks = [0, 1, 2, 3].map(k => { const m = W.box(1.8, 1.4, 2.4, conc, -12.2, 2.8 + k * 1.42, 0, 0.01); T.add(m); return m; });
    W.winch = W.group(W.cyl(0.5, 0.5, 1.6, steel, -6, 2.6, 0, 16)); W.winch.children[0].rotation.x = Math.PI / 2; T.add(W.winch);
    W.apex = new THREE.Group(); T.add(W.apex); [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].forEach(([x, z]) => lat(W.apex, [x, 2.0, z], [0, 9, 0], 0.1)); lat(W.apex, [0, 9, 0], [JL * 0.55, 3.3, 0], 0.05); lat(W.apex, [0, 9, 0], [-13.5, 2.4, 0], 0.05);
    W.trolley = W.box(1.6, 0.6, 2.0, steel, 10, 1.5, 0, 0.01); T.add(W.trolley);
    W.cable = W.cyl(0.03, 0.03, 1, steel, 0, 0, 0, 6); T.add(W.cable); W.hook = W.box(0.7, 0.9, 0.5, yel, 0, 0, 0, 0.01); T.add(W.hook);
    W.bucket = W.cyl(0.9, 0.7, 1.4, new THREE.MeshStandardMaterial({ color: 0x5a5a5a, metalness: 0.6, roughness: 0.5 }), 0, 0, 0, 16); T.add(W.bucket);
    // climbing frame (in TOP space, around the top two sections) + jack (world)
    W.frame = new THREE.Group(); T.add(W.frame); const fc = 1.4; [[-fc, -fc], [fc, -fc], [-fc, fc], [fc, fc]].forEach(([x, z]) => W.frame.add(W.box(0.3, 7.5, 0.3, new THREE.MeshStandardMaterial({ color: 0x2a6ac8, metalness: 0.4, roughness: 0.4 }), x, -3.75, z, 0.002))); [-7.2, -3.5, -0.2].forEach(y => W.frame.add(W.box(3.1, 0.25, 3.1, new THREE.MeshStandardMaterial({ color: 0x2a6ac8, transparent: true, opacity: 0.0 }), 0, y, 0, 0.001), ...[[0, -fc], [0, fc]].map(([x, z]) => W.box(3.1, 0.25, 0.25, new THREE.MeshStandardMaterial({ color: 0x2a6ac8 }), 0, y, z, 0.001)), ...[[-fc, 0], [fc, 0]].map(([x, z]) => W.box(0.25, 0.25, 3.1, new THREE.MeshStandardMaterial({ color: 0x2a6ac8 }), x, y, 0, 0.001))));
    W.rail = W.box(5, 0.2, 2.2, new THREE.MeshStandardMaterial({ color: 0x2a6ac8 }), 3.4, -3.3, 0, 0.001); W.frame.add(W.rail);
    W.jack = W.cyl(0.22, 0.22, 1, new THREE.MeshStandardMaterial({ color: 0xd8281a, metalness: 0.5, roughness: 0.35 }), -1.4, 0, 0, 16); W.add(W.jack); W.jackRod = W.cyl(0.12, 0.12, 1, new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 0.9, roughness: 0.2 }), -1.4, 0, 0, 12); W.add(W.jackRod);
    W.bolts = [...Array(8)].map(() => W.add(W.sph(0.12, new THREE.MeshBasicMaterial({ color: 0xffe060 }), 0, 0, 0))); W.question = null;
    // building
    W.floors = [...Array(24)].map((_, i) => { const g = new THREE.Group(); g.position.set(BX, i * 3, 0); W.add(g); g.add(W.box(16, 0.35, 16, conc, 0, 0.17, 0, 0.01)); [[-7.6, -7.6], [7.6, -7.6], [-7.6, 7.6], [7.6, 7.6], [0, -7.6], [0, 7.6], [-7.6, 0], [7.6, 0]].forEach(([x, z]) => g.add(W.box(0.5, 2.65, 0.5, conc, x, 1.67, z, 0.002))); if (i % 1 === 0) g.add(W.box(15.4, 2.6, 15.4, new THREE.MeshStandardMaterial({ color: 0x5a7a98, metalness: 0.5, roughness: 0.2, transparent: true, opacity: 0.55 }), 0, 1.65, 0, 0.001)); return g; });
    W.ties = [12, 27, 42].map(y => W.group(W.line(new THREE.Vector3(0.9, y, -0.9), new THREE.Vector3(BX - 8, y, -3), 0.15, yel), W.line(new THREE.Vector3(0.9, y, 0.9), new THREE.Vector3(BX - 8, y, 3), 0.15, yel), W.box(2.4, 0.6, 2.4, new THREE.MeshStandardMaterial({ color: 0x2a6ac8 }), 0, y, 0, 0.002)));
    // site props
    W.beams = W.group(); for (let k = 0; k < 5; k++) W.beams.add(W.box(8, 0.4, 0.3, new THREE.MeshStandardMaterial({ color: 0x8a3a2a, metalness: 0.6, roughness: 0.5 }), -8, 0.2 + k * 0.42, 12, 0.002));
    for (let i = 0; i < 6; i++) W.place(i % 2 ? 'wooden_crate_01' : 'barrel_03', -14 + r() * 8, 6 + r() * 10, 1, r() * 6);
  },
  update(W, C, t) {
    const { Wt, LS } = C;
    // section count, gap
    const a = LS[10], b = LS[11];
    let n = 0; if (t < LS[3]) n = Math.floor(8 * pr(t, Wt('masts', 2) - 1.5, LS[3] - 0.5) + 0.0001); else n = 8;
    let gap = 0, slideX = 6, slideOn = false;
    if (t > LS[9] - 0.2 && t < a) gap = 3 * sm(pr(t, Wt('pushes', 9) - 0.3, Wt('pushes', 9) + 2.0));
    if (t >= a && t < b) { const s1 = eo(pr(t, a, a + 1.6)); if (t < a + 1.8) { gap = 3; slideOn = true; slideX = lerp(5.2, 0, s1); } else { n = 9; gap = 3 * sm(pr(t, a + 2.2, a + 3.0)); if (t > a + 3.0) { slideOn = true; slideX = lerp(5.2, 0, eo(pr(t, a + 3.0, a + 4.4))); } if (t > a + 4.5) { n = 10; gap = 0; slideOn = false; } } }
    if (t >= b) n = 10 + Math.floor(6 * sm(pr(t, b, LS[12] - 0.5)));
    W.masts.forEach((g, i) => g.visible = i < n); W.base.visible = t > Wt('base', 2) - 0.6; W.rebar.visible = W.base.visible && n === 0;
    const mastTop = BY + n * SH, TY = mastTop + gap; W.TOP.position.y = TY;
    const topOn = t > LS[3] - 0.4; W.TOP.visible = topOn;
    const jk = eo(pr(t, LS[3] - 0.3, Wt('jib', 3) + 0.8)); W.jib.scale.x = Math.max(0.01, jk); W.apex.visible = jk > 0.9;
    W.cjib.visible = t > LS[4] - 0.3; W.blocks.forEach((m, k) => { const f = eo(pr(t, Wt('blocks', 4) - 0.4 + k * 0.45, Wt('blocks', 4) + 0.3 + k * 0.45)); m.visible = f > 0.01; m.position.y = 2.8 + k * 1.42 + (1 - f) * 6; }); W.winch.visible = W.cjib.visible;
    W.TOP.rotation.y = Math.PI * 2 * sm(pr(t, Wt('swing', 5) - 0.6, LS[6] - 0.1));
    // trolley + hook (+ bucket or new section)
    let xt = lerp(14, 26, sm(pr(t, Wt('trolley', 3) - 0.5, LS[4]))), hy = -8 - 3 * Math.sin(t * 0.4);
    const holding = t > LS[8] - 0.2 && t < a + 1.8; if (t > LS[8] - 0.4) { xt = lerp(26, 5.2, sm(pr(t, LS[8] - 0.4, LS[8] + 2.5))); hy = lerp(-8, -3.3 - 1.6, sm(pr(t, LS[8], LS[8] + 2.8))); }
    if (holding && t > a) xt = 5.2; if (t > a + 1.8) { xt = 14; hy = -8; }
    W.trolley.visible = W.hook.visible = W.cable.visible = jk > 0.95; W.trolley.position.x = xt; W.hook.position.set(xt, hy + 0.6, 0); W.cable.position.set(xt, (1.5 + hy + 0.6) / 2, 0); W.cable.scale.y = Math.max(0.01, 1.5 - hy - 0.6);
    W.bucket.visible = jk > 0.95 && t < LS[8] - 0.4; W.bucket.position.set(xt, hy - 0.6, 0);
    // new section: hanging (L8-L10) then sliding into the gap
    W.newSec.visible = (holding || slideOn) && t > LS[8] - 0.3;
    if (slideOn) W.newSec.position.set(slideX, mastTop, 0); else W.newSec.position.set(xt, TY + hy - SH, 0);
    W.rail.visible = t > LS[9];
    // climbing frame + jack
    const fk = eo(pr(t, LS[7] - 0.2, LS[7] + 2)); W.frame.visible = t > LS[7] - 0.3 && t < b + 1; W.frame.position.y = -(1 - fk) * 20;
    const jOn = W.frame.visible && fk > 0.95; W.jack.visible = W.jackRod.visible = jOn; const jb = mastTop - 3, jl = 3; W.jack.position.y = jb + jl / 2 - 0.5; W.jack.scale.y = jl - 1; W.jackRod.position.y = jb + jl - 1 + (gap + 1) / 2; W.jackRod.scale.y = gap + 1;
    W.bolts.forEach((m, i) => { const on = (t > a + 1.4 && t < a + 2.2) || (t > a + 4.1 && t < a + 4.9); m.visible = on; const c = i % 4, up = i < 4 ? 0 : SH; m.position.set(c < 2 ? -0.95 : 0.95, mastTop + (t > a + 4.1 ? -SH * 0 : 0) - SH + up, c % 2 ? 0.95 : -0.95); });
    // building + ties
    const nf = t < LS[11] ? Math.floor(lerp(5, 9, pr(t, 0, LS[11]))) : Math.floor(lerp(9, 16, sm(pr(t, b, LS[12] - 0.5)))); W.floors.forEach((g, i) => g.visible = i < nf);
    W.ties.forEach((g, i) => g.visible = t > b && mastTop > [14, 29, 44][i] + 4); W.beams.visible = t < LS[2];
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [42, 9, 46], cam2: [38, 10, 42], look: [14, 10, 0], fov: 54, shadow: 60, focus: [24, 0, 22], robot: { at: [24, 0, 22], ry: 0.8, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [-30, 24, 60], cam2: [-26, 26, 56], look: [10, 16, 0], fov: 54, shadow: 80, focus: [10, 14, 0] });
    sh(L(2), L(3), { cam: [-20, 8, 30], cam2: [-22, 20, 34], look: [0, 12, 0], fov: 54, shadow: 50, focus: [0, 12, 0] });
    sh(L(3), L(4), { cam: [-26, 40, 52], cam2: [-22, 42, 48], look: [12, 30, 0], fov: 54, shadow: 80, focus: [12, 30, 0] });
    sh(L(4), L(5), { cam: [-30, 34, 20], cam2: [-28, 35, 17], look: [-6, 29, 0], fov: 52, shadow: 50, focus: [-8, 30, 0] });
    sh(L(5), L(6), { cam: [-46, 52, 64], cam2: [-42, 54, 60], look: [4, 30, 0], fov: 54, shadow: 100, focus: [0, 28, 0] });
    sh(L(6), L(7), { cam: [-13, 29, 15], cam2: [-12, 30, 14], look: [0, 29, 0], fov: 52, shadow: 40, focus: [0, 28, 0] });
    sh(L(7), L(10), { cam: [-11, 26, 13], cam2: [-10, 28.5, 12], look: [1.5, 27.5, 0], fov: 54, shadow: 40, focus: [1, 27, 0] });
    sh(L(10), L(11), { cam: [-10, 30, 13], cam2: [-10.5, 32, 13.5], look: [1.5, 29.5, 0], fov: 54, shadow: 40, focus: [1, 29, 0] });
    sh(L(11), L(12), { cam: [-52, 38, 86], cam2: [-50, 46, 84], look: [10, 34, 0], fov: 54, shadow: 140, focus: [8, 32, 0] });
    sh(L(12), D + 1, { cam: [-30, 4, 52], cam2: [-32, 4.5, 55], look: [6, 22, 0], fov: 58, shadow: 140, focus: [-10, 0, 30], robot: { at: [-10, 0, 30], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['skyscraper', 0, 'A SKYSCRAPER', 'n'], ['top', 0, 'EVERYTHING GOES TO THE TOP', 'p'], ['taller', 1, 'A CRANE THAT GROWS', 'n'], ['base', 2, 'CONCRETE BASE', 'n'], ['masts', 2, 'MAST SECTIONS', 'n'], ['jib', 3, 'JIB', 'n'], ['trolley', 3, 'TROLLEY + HOOK', 'n'],
    ['blocks', 4, 'COUNTERWEIGHTS', 'ok'], ['gear', 5, 'SLEWING RING', 'n'], ['taller', 6, 'HOW DOES IT GROW?', 'p'], ['climbing', 7, 'CLIMBING FRAME + JACK', 'n'], ['section', 8, 'NEW SECTION READY', 'n'], ['gap', 9, 'JACK OPENS A GAP', 'ok'], ['slides', 10, 'SLIDE IN, BOLT, REPEAT', 'ok'],
    ['ties', 11, 'TIED TO THE BUILDING', 'ok'], ['crane', 12, 'TOWER CRANE', 'ok']],
  pins: [],
}, AS);
