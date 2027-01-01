// Living root bridge (1 unit = 1 m). River along z, x in [-6,6], surface y=-3; banks top y=0. Fig tree on the left bank at (-9.5,0,0).
// Old plank bridge rots (line 0). Hollow-trunk guide across at y=0.3 (line 3). Roots tied (4) grow along it (5) into the far bank (6); weave + handrail roots (7); stones (8); thick roots, guide decays (9); leaves (10); moss + people crossing (11).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['dry_ground_rocks', 'rock_wall_10'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const RYW = -3, GY = 0.3, TX = -9.5;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tubeM = (pts, r, mat, seg = 90) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 6), mat);
const grow = (m, f) => m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * Math.max(0.0005, Math.min(1, f))));

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.2, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 60, radius: 330, tint: '#4a5a34' },
  build(W) {
    const r = rngf(160); W.ground.position.y = -4;
    const bankM = W.pbr('rock_wall_10', { rep: 6, tint: '#6a7050' }), topM = W.pbr('dry_ground_rocks', { rep: 12, tint: '#4a5a30' });
    [-1, 1].forEach(s => { W.add(W.box(54, 4, 200, bankM, s * 33, -2, 0, 0.3)).receiveShadow = true; W.add(W.box(54, 0.06, 200, topM, s * 33, 0.03, 0, 0.01)).receiveShadow = true; });
    W.river = W.pool(12.2, 200, 0x4a6a58, 0.88, 10); W.river.position.set(0, RYW, 0); W.add(W.river);
    for (let i = 0; i < 14; i++) W.place('boulder_01', (r() < 0.5 ? -1 : 1) * (4 + r() * 1.8), (r() - 0.5) * 60, 1 + r() * 1.5, r() * 6, RYW - 0.2);
    // jungle
    const leafM = [M(0x2a5a2a, 0.85), M(0x3a6a2a, 0.85), M(0x234a28, 0.85)], barkM = M(0x3e3226, 0.9);
    const tree = (x, z, h) => { const g = new THREE.Group(); g.position.set(x, 0, z); W.add(g); g.add(W.cyl(0.18 * h / 10, 0.3 * h / 10, h, barkM, 0, h / 2, 0, 7)); for (let k = 0; k < 4; k++) { const b = W.sph(h * 0.22, leafM[k % 3], (r() - 0.5) * h * 0.3, h * (0.85 + r() * 0.2), (r() - 0.5) * h * 0.3, 9); b.scale.y = 0.7; b.castShadow = true; g.add(b); } return g; };
    for (let i = 0; i < 90; i++) { const s = r() < 0.5 ? -1 : 1, x = s * (7.5 + r() * 40), z = (r() - 0.5) * 140; if (x < -6 && x > -22 && z > 2 && z < 22) continue; if (Math.abs(z) < 4 && Math.abs(x) < 14) continue; tree(x, z, 8 + r() * 10); }
    for (let i = 0; i < 50; i++) { const s = r() < 0.5 ? -1 : 1, x = s * (6.8 + r() * 20), z = (r() - 0.5) * 60; if (Math.abs(z) < 1.5 && Math.abs(x) < 9) continue; W.place(i % 2 ? 'shrub_04' : 'shrub_03', x, z, 0.8 + r() * 1.2, r() * 6, 0.05); }
    // fig tree
    W.fig = new THREE.Group(); W.fig.position.set(TX, 0, 0); W.add(W.fig); W.fig.add(W.cyl(0.9, 1.3, 11, barkM, 0, 5.5, 0, 12));
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, m = tubeM([[Math.cos(a) * 2, 0, Math.sin(a) * 2], [Math.cos(a) * 1.2, 1.5, Math.sin(a) * 1.2], [Math.cos(a) * 0.8, 4, Math.sin(a) * 0.8]], 0.3, barkM, 16); W.fig.add(m); }
    [[2.8, 5.5, 1.2], [3.2, 6.5, -1.4], [1.8, 7.5, 0.2], [-2.5, 6.5, 1.8], [-1.6, 7, -2.2]].forEach(([x, y, z]) => { W.fig.add(tubeM([[0, y - 1.5, 0], [x * 0.5, y, z * 0.5], [x, y + 0.6, z]], 0.22, barkM, 12)); const c = W.sph(3, leafM[Math.floor(r() * 3)], x, y + 2.2, z, 12); c.scale.y = 0.6; c.castShadow = true; W.fig.add(c); });
    const airM = M(0x7a6a50, 0.85); for (let k = 0; k < 16; k++) { const x = 0.8 + r() * 2.4, z = (r() - 0.5) * 3, y0 = 5 + r() * 2; W.fig.add(tubeM([[x, y0, z], [x + 0.1, y0 - 2, z + 0.05], [x + 0.05, 0.8 + r() * 1.5, z]], 0.03, airM, 10)); }
    // old plank bridge
    W.old = new THREE.Group(); W.add(W.old); const rotM = M(0x3a3a2a, 0.95); W.planks = []; for (let x = -6.6; x <= 6.6; x += 0.45) { const y = GY - 1.2 * (1 - (x / 6.6) ** 2); if (r() < 0.15) continue; const p = W.box(0.38, 0.06, 1.3, rotM, x, y, 0, 0.01); p.rotation.y = (r() - 0.5) * 0.15; p.castShadow = true; W.old.add(p); W.planks.push(p); }
    [-0.65, 0.65].forEach(z => W.old.add(tubeM([[-7, 1.1, z], [-3.5, 0.2, z], [0, -0.1, z], [3.5, 0.2, z], [7, 1.1, z]], 0.025, M(0x5a4a30, 0.9), 40)));
    W.fallP = W.planks[Math.floor(W.planks.length / 2)];
    // guide
    W.guide = new THREE.Group(); W.add(W.guide); const gm = W.cyl(0.2, 0.22, 15.5, M(0x7a6040, 0.85), 0, 0, 0, 14); gm.rotation.z = Math.PI / 2; W.guide.add(gm); W.guide.position.set(0, GY, 0); W.guideM = gm.material;
    W.ties = [-6.5, -5.8, -5.1].map(x => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 6, 20), M(0xa89060, 0.8)); t.rotation.y = Math.PI / 2; t.position.set(x, GY, 0); t.scale.z = 0.7; W.add(t); return t; });
    // roots
    W.rootM = M(0x6a5038, 0.85); W.roots = [];
    const zs = [-0.75, -0.55, -0.35, 0.35, 0.55, 0.75];
    zs.forEach((z0, k) => { const yb = 3.5 + (k % 3) * 0.7; W.roots.push(W.add(tubeM([[TX + 0.9, yb, z0 * 1.4], [-7.8, 1.3, z0 * 1.1], [-6.2, GY + 0.08, z0], [-3, GY + 0.06, z0], [0, GY + 0.04, z0], [3, GY + 0.06, z0], [6.2, GY + 0.08, z0], [7.2, GY - 0.2, z0 * 1.3], [8.4, -0.9, z0 * 1.7]], 0.065, W.rootM))); });
    W.weave = []; for (let k = 0; k < 8; k++) { const ph = k * 0.8, pts = []; for (let i = 0; i <= 24; i++) { const x = -7 + i * (14.5 / 24); pts.push([x, GY + 0.05 + 0.12 * Math.sin(x * 1.3 + ph), 0.62 * Math.sin(x * 0.9 + ph)]); } pts.unshift([TX + 0.8, 3 + (k % 4) * 0.5, (k % 2 ? 0.6 : -0.6)]); pts.push([8.4, -0.8, (k % 2 ? 0.8 : -0.8)]); W.weave.push(W.add(tubeM(pts, 0.045, W.rootM, 120))); }
    W.rails = [-0.95, 0.95].map(z => W.add(tubeM([[TX + 0.8, 5, z * 1.5], [-7, 1.6, z], [-3.5, 1.15, z], [0, 1.05, z], [3.5, 1.15, z], [7, 1.6, z], [8.3, 0, z * 1.4]], 0.07, W.rootM)));
    W.posts = []; for (let x = -5; x <= 5.01; x += 1.25) [-0.9, 0.9].forEach(z => W.posts.push(W.add(tubeM([[x, GY, z * 0.75], [x + 0.08, 0.7, z * 0.95], [x, 1.05 + 0.02 * Math.abs(x), z]], 0.035, W.rootM, 10))));
    W.thick = zs.map((z0, k) => W.add(tubeM([[TX + 0.9, 3.2 + k * 0.2, z0], [-7.6, 0.9, z0 * 0.9], [-6, GY - 0.05, z0 * 0.8], [0, GY - 0.12, z0 * 0.8], [6, GY - 0.05, z0 * 0.8], [7.4, -0.3, z0], [8.6, -1.2, z0 * 1.4]], 0.11, W.rootM)));
    // stones
    W.stones = []; for (let x = -6.2; x <= 6.2; x += 0.42) for (let z = -0.5; z <= 0.51; z += 0.34) { const s = W.box(0.36 + r() * 0.05, 0.08, 0.3, M([0x7a7a70, 0x8a8478, 0x6a6a62][Math.floor(r() * 3)], 0.8), x + (r() - 0.5) * 0.06, GY + 0.2, z + (r() - 0.5) * 0.05, 0.03); s.rotation.y = (r() - 0.5) * 0.3; W.add(s); W.stones.push(s); }
    // leaves on roots
    W.leaves = []; for (let i = 0; i < 90; i++) { const x = -6.5 + r() * 13, z = (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.35), y = 0.55 + r() * 0.6; const l = W.sph(0.09 + r() * 0.06, leafM[i % 3], x, y, z, 6); l.scale.set(1.4, 0.5, 1); W.add(l); W.leaves.push(l); }
    // people
    W.people = [0, 1].map(k => { const g = new THREE.Group(); W.add(g); g.add(W.cyl(0.17, 0.2, 0.9, M([0xb84a2a, 0x2a6a9a][k], 0.7), 0, 0.95, 0, 10)); g.add(W.sph(0.13, M(0x8a5a3a, 0.7), 0, 1.55, 0, 10)); [-0.08, 0.08].forEach(z => g.add(W.cyl(0.06, 0.06, 0.55, M(0x2a2a2a, 0.7), 0, 0.28, z, 6))); return g; });
  },
  update(W, C, t) {
    const { LS } = C; W.ground.position.y = -4;
    W.old.visible = t < LS[1]; const fp = pr(t, LS[0] + 2.2, LS[0] + 3.4); W.fallP.position.y = lerp(GY - 0.0, RYW - 0.6, fp * fp); W.fallP.rotation.z = fp * 2;
    const gk = sm(pr(t, LS[3] + 0.2, LS[3] + 1.8)); W.guide.visible = gk > 0.01 && t < LS[10]; W.guide.position.x = lerp(-16, 0, gk); W.guide.position.y = GY + (1 - gk) * 0.6;
    const decay = sm(pr(t, LS[9] + 0.5, LS[10] - 0.2)); W.guideM.color.setRGB(lerp(0.48, 0.2, decay), lerp(0.38, 0.18, decay), lerp(0.25, 0.12, decay)); W.guide.scale.set(1, 1 - 0.5 * decay, 1 - 0.5 * decay);
    W.ties.forEach((m, k) => m.visible = t > LS[4] + 0.6 + k * 0.6 && t < LS[9]);
    const rf = t < LS[4] ? 0 : t < LS[5] ? lerp(0.12, 0.3, sm(pr(t, LS[4] + 0.3, LS[5]))) : t < LS[6] ? lerp(0.3, 0.86, pr(t, LS[5], LS[6])) : lerp(0.86, 1, sm(pr(t, LS[6], LS[6] + 2)));
    W.roots.forEach((m, k) => { m.visible = rf > 0; grow(m, rf - (k % 3) * 0.02); });
    const wf = pr(t, LS[7] + 0.2, LS[8] - 0.2); W.weave.forEach((m, k) => { m.visible = t > LS[7]; grow(m, wf * 1.15 - k * 0.03); }); W.rails.forEach(m => { m.visible = t > LS[7] + 0.6; grow(m, pr(t, LS[7] + 0.6, LS[8])); });
    W.posts.forEach((m, k) => { m.visible = t > LS[8] + (k / W.posts.length) * 2.5; });
    W.stones.forEach((s, k) => { const x = s.position.x; s.visible = t > LS[8] + 0.3 + ((x + 6.2) / 12.4) * 2.4; });
    const th = pr(t, LS[9] + 0.2, LS[10] - 0.3); W.thick.forEach(m => { m.visible = t > LS[9]; grow(m, th); });
    W.leaves.forEach((l, k) => { const f = sm(pr(t, LS[10] + 0.2 + (k % 20) * 0.08, LS[10] + 1 + (k % 20) * 0.08)); l.visible = f > 0.01; l.scale.set(1.4 * f, 0.5 * f, f); });
    const moss = sm(pr(t, LS[11], LS[11] + 1.5)); W.rootM.color.setRGB(lerp(0.42, 0.3, moss), lerp(0.31, 0.36, moss), lerp(0.22, 0.18, moss), THREE.SRGBColorSpace);
    W.people.forEach((p, k) => { const u = pr(t, LS[11] + k * 0.8, LS[12] + 0.5 + k * 0.8); p.visible = t > LS[11] && u < 1 && u > 0; const x = lerp(-8, 8, u); p.position.set(x, x < -6.2 || x > 6.2 ? 0 : GY + 0.24, (k ? -0.2 : 0.2)); p.rotation.y = Math.PI / 2; p.position.y += Math.abs(Math.sin(t * 7 + k)) * 0.04; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-7.5, 1.6, 6.5], cam2: [-7, 1.55, 6], look: [0, -0.6, 0], fov: 58, shadow: 30, wx: 'drizzle' });
    const c1 = [-10, 1.7, 10], l1 = [-9, 1.2, 2], a1 = inView(c1, l1, 3.8, 0, 0.45);
    sh(L(1), L(2), { cam: c1, cam2: [-10.3, 1.75, 10.4], look: l1, fov: 60, shadow: 20, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[0.2, 'Yes']] } });
    sh(L(2), L(3), { cam: [-2, 2.5, 11], cam2: [-2.5, 3, 10.5], look: [-9, 4.5, 0], fov: 60, shadow: 25 });
    sh(L(3), L(4), { cam: [-12, 3.2, 8], cam2: [-11.5, 3, 7.5], look: [0, 0, 0], fov: 58, shadow: 25 });
    sh(L(4), L(5), { cam: [-5.5, 1.5, 2.8], cam2: [-5.7, 1.45, 2.6], look: [-6.8, 0.6, 0], fov: 54, shadow: 10 });
    sh(L(5), L(6), { cam: [1.5, 2.3, 5.5], cam2: [1, 2.2, 5], look: [-2.5, 0.3, 0], fov: 58, shadow: 15 });
    sh(L(6), L(7), { cam: [4.2, 1.3, 5], cam2: [4.5, 1.25, 4.7], look: [7.6, -0.5, 0], fov: 56, shadow: 12 });
    sh(L(7), L(8), { cam: [-1, 2.6, 4.8], cam2: [-0.5, 2.5, 4.5], look: [0.5, 0.4, 0], fov: 58, shadow: 12 });
    sh(L(8), L(9), { cam: [-7.2, 2.1, 1.6], cam2: [-7, 2.05, 1.5], look: [0, 0.2, 0], fov: 56, shadow: 12 });
    sh(L(9), L(10), { cam: [-8, 2.2, 12], cam2: [-7, 2.3, 11.5], look: [0, 0.4, 0], fov: 58, shadow: 25 });
    sh(L(10), L(11), { cam: [2.5, 1.5, 3.2], cam2: [2.3, 1.45, 3], look: [0, 0.6, 0], fov: 56, shadow: 10, wx: 'drizzle' });
    sh(L(11), L(12), { cam: [-12, 4, 15], cam2: [-11, 3.6, 14], look: [0, 0.5, 0], fov: 58, shadow: 30 });
    const cF = [-4.6, 1.5, 2.9], lF = [-2, 0.9, 0], aF = [-2, GY + 0.24, 0];
    sh(L(12), D + 1, { cam: cF, cam2: [-4.8, 1.52, 3.1], look: lF, fov: 60, shadow: 15, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['rot', 0, 'WOODEN BRIDGES ROT', 'p'], ['lasts', 1, 'A BRIDGE THAT LASTS', 'n'], ['fig', 2, 'A FIG TREE WITH AERIAL ROOTS', 'n'], ['guide', 3, 'A HOLLOW TRUNK AS A GUIDE', 'n'], ['ties', 4, 'ROOTS TIED TO THE GUIDE', 'n'],
    ['grow', 5, 'YEAR AFTER YEAR', 'n'], ['soil', 6, 'ROOTED IN THE FAR BANK', 'ok'], ['weaves', 7, 'ROOTS TWIST AND JOIN', 'n'], ['stones', 8, 'A STONE PATH', 'n'], ['stronger', 9, 'STRONGER EVERY YEAR', 'ok'],
    ['alive', 10, "IT'S ALIVE, IT DOESN'T ROT", 'ok'], ['hundreds', 11, 'HUNDREDS OF YEARS OLD', 'ok'], ['bridge', 12, 'LIVING ROOT BRIDGE', 'ok']],
  pins: [],
}, AS);
