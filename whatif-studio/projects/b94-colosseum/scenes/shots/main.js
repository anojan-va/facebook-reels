// Colosseum hypogeum lifts — elliptical amphitheatre (arena floor y=4, semi-axes 22 x 14), stone seating tiers with a crowd (instanced),
// outer arched wall. Under the floor (y 0..4): maze of brick walls + cages (revealed in x-ray by hiding the floor).
// Lab at V: one lift shaft in cross-section — cage on ropes over a pulley to a capstan drum turned by workers, counterweight, trap door.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['sandstone_blocks_08', 'coast_sand_01', 'red_brick_03', 'brown_planks_05', 'weathered_brown_planks', 'dirty_concrete', 'rusty_metal_02', 'castle_brick_07'], mod: ['shrub_03'] });
const V = [0, 0, 700], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const EA = 22, EB = 14, FY = 4;

function lion(W) {
  const g = new THREE.Group(), fur = new THREE.MeshStandardMaterial({ color: 0xc8954a, roughness: 0.8 }), mane = new THREE.MeshStandardMaterial({ color: 0x7a4a1e, roughness: 0.9 });
  g.add(W.box(1.7, 0.8, 0.7, fur, 0, 0.95, 0, 0.3)); g.add(W.sph(0.62, mane, 0.95, 1.25, 0)); g.add(W.sph(0.36, fur, 1.25, 1.25, 0));
  [[-0.6, -0.22], [-0.6, 0.22], [0.6, -0.22], [0.6, 0.22]].forEach(([x, z]) => g.add(W.cyl(0.11, 0.1, 0.65, fur, x, 0.33, z, 8)));
  const tl = W.cyl(0.05, 0.05, 0.9, fur, -1.15, 1.1, 0, 6); tl.rotation.z = 0.9; g.add(tl); return g;
}
function worker(W, col) { const g = new THREE.Group(); g.add(W.cyl(0.22, 0.26, 1.0, new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }), 0, 0.9, 0, 10)); g.add(W.sph(0.18, new THREE.MeshStandardMaterial({ color: 0xb07a52, roughness: 0.7 }), 0, 1.6, 0)); [-0.1, 0.1].forEach(x => g.add(W.cyl(0.07, 0.07, 0.6, W.mat.woodDark, x, 0.3, 0, 6))); return g; }

reel({
  env: { hdri: 'dry_meadow', sunI: 3.3, envI: 1.0, skyRadius: 300, skyHeight: 6 }, ground: { tex: 'coast_sand_01', rep: 6, radius: 300, tint: '#b8a888' },
  build(W) {
    const r = rngf(94), stone = W.pbr('sandstone_blocks_08', { rep: 2, tint: '#e6d2b0' }), sand = W.pbr('coast_sand_01', { rep: 4, tint: '#d8c49a' }), brick = W.pbr('red_brick_03', { rep: 2 }), wood = W.mat.wood;
    const ring = (s, n, w, h, d, y, m, ex = 0) => { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, x = EA * s * Math.cos(a), z = EB * s * Math.sin(a), tx = -EA * Math.sin(a), tz = EB * Math.cos(a); const L = Math.hypot(tx, tz) * s * Math.PI * 2 / n * 1.06; const b = W.box(L, h, d, m, x, y, z, 0.02); b.rotation.y = -Math.atan2(tz, tx); W.add(b); if (ex) ex(b, a, x, z); } };
    // podium wall + seating tiers + outer wall
    ring(1.0, 64, 0, FY + 2.2, 1.2, (FY + 2.2) / 2, stone);
    W.seats = []; for (let k = 0; k < 9; k++) ring(1.07 + k * 0.075, 72, 0, 1.1, 1.9, FY + 2.2 + k * 1.1 + 0.55, stone);
    const wy = FY + 2.2 + 9 * 1.1; ring(1.8, 80, 0, wy + 6, 1.6, (wy + 6) / 2, stone, (b, a, x, z) => { for (let f = 0; f < 3; f++) { const ar = W.box(1.4, 3.4, 1.7, new THREE.MeshStandardMaterial({ color: 0x2a241c, roughness: 1 }), 0, -((wy + 6) / 2) + 3 + f * 5.6, 0, 0.3); b.add(ar); } });
    // crowd (instanced boxes on the tiers)
    const N = 1800, cg = new THREE.BoxGeometry(0.42, 0.9, 0.4), cm = new THREE.MeshStandardMaterial({ roughness: 0.85 }); W.crowd = new THREE.InstancedMesh(cg, cm, N); W.crowdY = [];
    const m4 = new THREE.Matrix4(), col = new THREE.Color(), pal = [0xe8e0d0, 0xb03a2e, 0x2e5a8a, 0xd8b04a, 0x6a8a4a, 0x8a4a8a, 0xf0ead8];
    for (let i = 0; i < N; i++) { const k = Math.floor(r() * 9), a = r() * Math.PI * 2, s = 1.07 + k * 0.075, y = FY + 2.2 + k * 1.1 + 1.1 + 0.45; m4.makeTranslation(EA * s * Math.cos(a), y, EB * s * Math.sin(a)); W.crowd.setMatrixAt(i, m4); W.crowdY.push([EA * s * Math.cos(a), y, EB * s * Math.sin(a), r() * 6]); W.crowd.setColorAt(i, col.setHex(pal[i % pal.length])); }
    W.add(W.crowd);
    // arena floor (ellipse) with trap door
    const fs = new THREE.Shape(); fs.absellipse(0, 0, EA - 0.5, EB - 0.5, 0, Math.PI * 2, false);
    W.floor = new THREE.Mesh(new THREE.ShapeGeometry(fs, 64), sand); W.floor.rotation.x = -Math.PI / 2; W.floor.position.y = FY; W.floor.receiveShadow = true; W.add(W.floor);
    W.trap = new THREE.Group(); W.trap.position.set(-1.5, FY + 0.03, 3); const tp = W.box(3, 0.12, 3, W.mat.woodDark, 1.5, 0, 0, 0.01); W.trap.add(tp); W.add(W.trap);
    // hypogeum: maze walls + cages
    const hy = new THREE.Group(); W.add(hy); W.hypo = hy;
    hy.add(W.box(2 * EA, 0.2, 2 * EB, W.pbr('dirty_concrete', { rep: 3, tint: '#8a7a64' }), 0, 0.1, 0, 0.01));
    for (let i = -4; i <= 4; i++) hy.add(W.box(0.5, FY - 0.2, 2 * EB * Math.sqrt(1 - Math.pow(i * 4.6 / EA, 2)) - 1, brick, i * 4.6, FY / 2, 0, 0.02));
    hy.add(W.box(2 * EA - 4, FY - 0.2, 0.5, brick, 0, FY / 2, 0, 0.02));
    for (let i = 0; i < 6; i++) { const c = new THREE.Group(); c.position.set(-11.5 + i * 4.6, 0.2, -6); for (let b = 0; b < 6; b++) c.add(W.cyl(0.05, 0.05, 2, W.mat.woodDark, -0.9 + b * 0.36, 1, 1, 6)); c.add(W.box(2, 0.12, 2, wood, 0, 2.05, 0, 0.01)); c.add(W.box(2, 0.12, 2, wood, 0, 0.06, 0, 0.01)); if (i % 2 === 0) { const l = lion(W); l.scale.setScalar(0.7); c.add(l); } hy.add(c); }
    // arena lion (rises through the trap door)
    W.lion = lion(W); W.lion.scale.setScalar(1.15); W.add(W.lion);
    // ---- lab: lift shaft cross-section ----
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    LB.add(W.box(30, 0.6, 4, W.pbr('dirty_concrete', { rep: 2, tint: '#8a7a64' }), 0, -0.3, 0, 0.02));
    [-3.2, 3.2].forEach(x => LB.add(W.box(0.8, 12, 3.6, brick, x, 6, -0.4, 0.02)));
    LB.add(W.box(14, 0.5, 3.6, sand, -9.6, 12.2, -0.4, 0.01)); LB.add(W.box(10, 0.5, 3.6, sand, 8.6, 12.2, -0.4, 0.01));
    W.lTrap = new THREE.Group(); W.lTrap.position.set(-2.8, 12.25, 0); W.lTrap.add(W.box(5.6, 0.25, 3, W.mat.woodDark, 2.8, 0, 0, 0.01)); LB.add(W.lTrap);
    W.cage = new THREE.Group(); LB.add(W.cage); W.cage.add(W.box(4.6, 0.25, 3, wood, 0, 0, 0, 0.01)); W.cage.add(W.box(4.6, 0.2, 3, wood, 0, 3, 0, 0.01));
    for (let b = 0; b < 9; b++) W.cage.add(W.cyl(0.05, 0.05, 3, W.mat.woodDark, -2.2 + b * 0.55, 1.5, 1.4, 6));
    W.lLion = lion(W); W.lLion.position.set(0, 0.12, 0); W.cage.add(W.lLion);
    W.pul = W.cyl(0.7, 0.7, 0.4, W.mat.woodDark, 0, 14.4, 0, 20); W.pul.rotation.x = Math.PI / 2; LB.add(W.pul); LB.add(W.box(5, 0.4, 0.4, W.mat.woodDark, 0, 15.2, 0, 0.01));
    W.drum = W.cyl(1.1, 1.1, 2.4, W.mat.wood, 8, 1.8, 0, 24); LB.add(W.drum); W.cap = new THREE.Group(); W.cap.position.set(8, 3.2, 0); LB.add(W.cap);
    for (let i = 0; i < 4; i++) { const p = W.box(6, 0.18, 0.18, W.mat.woodDark, 0, 0, 0, 0.01); p.rotation.y = i * Math.PI / 4; W.cap.add(p); }
    W.workers = [0, 1, 2, 3].map(i => { const w = worker(W, [0x8a6a4a, 0xa89a7a, 0x6a5a4a, 0xb08a5a][i]); LB.add(w); return w; });
    W.cw = W.box(1.6, 1.6, 1.6, W.pbr('dirty_concrete', { rep: 1 }), -0.0, 6, -1.5, 0.05); LB.add(W.cw);
    W.ropeA = W.line(new THREE.Vector3(-0.6, 14.4, 0), new THREE.Vector3(-0.6, 3, 0), 0.06, W.mat.woodDark); LB.add(W.ropeA);
    W.ropeB = W.line(new THREE.Vector3(0.6, 14.4, 0), new THREE.Vector3(8, 2.6, 0), 0.06, W.mat.woodDark); LB.add(W.ropeB);
    W.ropeC = W.line(new THREE.Vector3(0, 14.4, -1.5), new THREE.Vector3(0, 6.8, -1.5), 0.05, W.mat.woodDark); LB.add(W.ropeC);
    W.up = W.add(W.flow([[V[0] - 3.9, V[1] + 2, V[2] + 1.8], [V[0] - 3.9, V[1] + 11, V[2] + 1.8]], '#ff8a3a', 0.12, 3));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.lab.visible = xr && !!s.lab; W.floor.visible = !(xr && !s.lab) || t < LS[2] - 0.2; W.hypo.visible = t > LS[2] - 0.3;
    // crowd bounce: idle sway, cheer at line 11
    const cheer = t > LS[10] + 0.6 ? 1 : 0.15, m4 = new THREE.Matrix4();
    for (let i = 0; i < W.crowdY.length; i += 1) { const [x, y, z, ph] = W.crowdY[i]; m4.makeTranslation(x, y + Math.max(0, Math.sin(t * 9 + ph)) * 0.35 * cheer, z); W.crowd.setMatrixAt(i, m4); }
    W.crowd.instanceMatrix.needsUpdate = true;
    // lab lift: rises during lines 6-8, trap opens line 9
    const lift = sm(pr(t, Wt('ropes', 6), LS[9] - 0.2)), cy = lerp(0.5, 12.35, lift); W.cage.position.y = cy;
    W.drum.rotation.y = W.cap.rotation.y = lift * 10; W.workers.forEach((w, i) => { const a = W.cap.rotation.y + i * Math.PI / 2 + 0.4; w.position.set(8 + Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6); w.rotation.y = -a; });
    W.cw.position.y = lerp(11.8, 3, lift); W.cw.visible = t > LS[8] - 0.4; W.ropeC.visible = W.cw.visible;
    const op = sm(pr(t, Wt('trap', 9) - 0.3, Wt('trap', 9) + 0.8)); W.lTrap.rotation.z = op * 1.6; W.trap.rotation.z = op * 1.6;
    fl(W.up, xr && t > Wt('ropes', 6) && t < LS[9], 2);
    // arena lion: hidden below until line 10, then leaps
    const lj = pr(t, LS[10], LS[10] + 1.4); W.lion.visible = t > LS[10] - 0.2;
    W.lion.position.set(lerp(0, 5, lj), FY + lerp(-1.6, 0, Math.min(1, lj * 2.5)) + Math.sin(Math.min(1, lj) * Math.PI) * 2.2, lerp(4.5, 1, lj)); W.lion.rotation.y = -0.4;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [0, 46, 58], cam2: [8, 42, 52], look: [0, 4, 0], fov: 56, shadow: 80, focus: [0, 4, 0] });
    const a1 = [0, FY, 6], l1 = [0, 12, -30], c1 = rob(a1, l1, 8.5, 2.8);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.5, c1[1] + 0.2, c1[2]], look: l1, fov: 56, shadow: 50, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [8, 26, 26], cam2: [6, 24, 22], look: [0, 0, 0], fov: 54, shadow: 60, focus: [0, 2, 0], xray: true });
    sh(L(3), L(4), { cam: [-14, 9, 13], cam2: [-12, 8, 11], look: [0, 1, -2], fov: 56, shadow: 40, focus: [0, 2, 0], xray: true });
    sh(L(4), L(5), { cam: [-2.3, 6.5, 4], cam2: [-2.3, 6, 3], look: [-2.3, 0.8, -6], fov: 54, shadow: 30, focus: [-2.3, 1, -6], xray: true });
    sh(L(5), L(6), { cam: [V[0] + 2, V[1] + 8, V[2] + 34], cam2: [V[0] + 2, V[1] + 8, V[2] + 30], look: [V[0] + 2, V[1] + 7.5, V[2]], fov: 52, shadow: 40, focus: [V[0], 7, V[2]], xray: true, lab: true });
    sh(L(6), L(7), { cam: [V[0] + 4, V[1] + 9, V[2] + 22], cam2: [V[0] + 3, V[1] + 9, V[2] + 19], look: [V[0] + 3, V[1] + 8, V[2]], fov: 54, shadow: 40, focus: [V[0], 8, V[2]], xray: true, lab: true });
    sh(L(7), L(8), { cam: [V[0] + 14, V[1] + 6, V[2] + 11], cam2: [V[0] + 13, V[1] + 5.5, V[2] + 10], look: [V[0] + 8, V[1] + 1.5, V[2]], fov: 54, shadow: 30, focus: [V[0] + 8, 1, V[2]], xray: true, lab: true });
    sh(L(8), L(9), { cam: [V[0] + 3, V[1] + 9, V[2] + 20], cam2: [V[0] + 2, V[1] + 9, V[2] + 18], look: [V[0], V[1] + 8, V[2]], fov: 54, shadow: 40, focus: [V[0], 8, V[2]], xray: true, lab: true });
    sh(L(9), L(10), { cam: [V[0] + 2, V[1] + 14, V[2] + 14], cam2: [V[0] + 2, V[1] + 15, V[2] + 12], look: [V[0], V[1] + 12, V[2]], fov: 54, shadow: 30, focus: [V[0], 12, V[2]], xray: true, lab: true });
    sh(L(10), L(11), { cam: [4.2, 6.8, 12.4], cam2: [4.6, 6.6, 11.8], look: [4.3, 5.4, 1.6], fov: 60, shadow: 40, focus: [2, 5, 2] });
    sh(L(11), L(12), { cam: [-4, 24, 15], cam2: [4, 25, 14], look: [0, 8, -10], fov: 58, shadow: 80, focus: [0, 6, 0] });
    const aF = [7, FY, 3], lF = [2, 7, -30], cF = rob(aF, lF, 7.5, 3.2);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 1.5, cF[1] + 0.5, cF[2]], look: lF, fov: 56, shadow: 60, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['thousands', 0, 'THOUSANDS WAITING', 'n'], ['surprise', 1, 'A SURPRISE FROM NOWHERE', 'n'], ['maze', 2, 'A MAZE UNDER THE FLOOR', 'n'], ['hypogeum', 3, 'THE HYPOGEUM', 'n'], ['cages', 4, 'ANIMALS WAIT IN CAGES', 'n'],
    ['lifts', 5, 'WOODEN LIFTS IN SHAFTS', 'n'], ['drum', 6, 'ROPES AROUND A DRUM', 'n'], ['poles', 7, 'WORKERS TURN THE DRUM', 'n'], ['counterweights', 8, 'COUNTERWEIGHTS HELP', 'ok'], ['trap', 9, 'TRAP DOOR OPENS', 'ok'],
    ['lion', 10, 'A LION APPEARS!', 'ok'], ['wild', 11, 'THE CROWD GOES WILD', 'ok'], ['colosseum', 12, 'COLOSSEUM LIFTS', 'ok']],
  pins: [],
}, AS);
