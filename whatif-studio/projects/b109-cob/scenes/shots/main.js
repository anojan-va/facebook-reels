// Cob house — curved oval footprint around origin, stone base, wall of instanced cob lumps in 8 layers (door at +x, windows at ±z and -x).
// Mixing tarp at T. Roof cone. Cut flag hides roof + front lumps (z>0.3) to show heat flows.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'farmland_overcast'], tex: ['leafy_grass', 'clay_plaster', 'rock_wall_10', 'bark_brown_02', 'coast_sand_01'], mod: ['shrub_03', 'shrub_04', 'wooden_bucket_02', 'barrel_03', 'potted_plant_02'] });
const T = [7.5, 0, 5.5], NL = 8, LH = 0.3, B0 = 0.5, NS = 46, face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const pt = (th, k = 1) => { const f = (1 + 0.06 * Math.sin(3 * th)) * k; return [3.6 * Math.cos(th) * f, 2.8 * Math.sin(th) * f]; };
const tang = th => { const a = pt(th - 0.01), b = pt(th + 0.01); return Math.atan2(-(b[1] - a[1]), b[0] - a[0]); };
const adiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const opening = (th, k) => (adiff(th, 0) < 0.2 && k <= 6) || ((adiff(th, Math.PI / 2) < 0.17 || adiff(th, -Math.PI / 2) < 0.17 || adiff(th, Math.PI) < 0.15) && k >= 3 && k <= 5);

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 3.2, envI: 1.0, skyRadius: 200, skyHeight: 10 }, ground: { tex: 'leafy_grass', rep: 30, radius: 400, tint: '#9aa868' },
  build(W) {
    const r = rngf(109);
    // wall lumps
    W.lumpM = W.pbr('clay_plaster', { rep: 1, tint: '#a8744a' }); W.lumpM.emissive = new THREE.Color(0xff5a1a); W.lumpM.emissiveIntensity = 0;
    W.lumps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 12, 8), W.lumpM, NL * NS); W.lumps.frustumCulled = false; W.lumps.castShadow = W.lumps.receiveShadow = true; W.add(W.lumps);
    W.L = []; for (let k = 0; k < NL; k++) for (let j = 0; j < NS; j++) { const th = (j + (k % 2) * 0.5) / NS * Math.PI * 2 - Math.PI, p = pt(th); W.L.push({ th, k, j, x: p[0], z: p[1], y: B0 + LH * (k + 0.5), ry: tang(th), skip: opening(th, k), s: 0.9 + r() * 0.2 }); }
    W.dmy = new THREE.Object3D();
    // stone base
    W.stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.22, 0), W.pbr('rock_wall_10', { rep: 1, tint: '#9a9488' }), 2 * 60); W.stones.frustumCulled = false; W.stones.castShadow = true; W.add(W.stones);
    W.S = []; for (let k = 0; k < 2; k++) for (let j = 0; j < 60; j++) { const th = (j + k * 0.5) / 60 * Math.PI * 2 - Math.PI; if (adiff(th, 0) < 0.16) continue; [-0.17, 0.17].forEach(o => { const p = pt(th, 1 + o / 3.2); W.S.push({ th, x: p[0], z: p[1], y: 0.14 + k * 0.24, rx: r() * 3, ry: r() * 3, s: 0.9 + r() * 0.4 }); }); }
    W.stones.count = Math.min(W.S.length, 120); W.S = W.S.slice(0, 120);
    // frames
    const fr = (th, y0, h, w) => { const g = new THREE.Group(), p = pt(th); g.position.set(p[0], y0, p[1]); g.rotation.y = tang(th); W.add(g);
      [[-w / 2, h / 2], [w / 2, h / 2]].forEach(([x, y]) => g.add(W.box(0.09, h, 0.55, W.mat.woodDark, x, y, 0, 0.01))); g.add(W.box(w + 0.18, 0.12, 0.6, W.mat.woodDark, 0, h, 0, 0.01)); if (y0 > 0.6) g.add(W.box(w + 0.18, 0.08, 0.6, W.mat.woodDark, 0, 0, 0, 0.01)); return g; };
    W.frames = [fr(0, B0, 2.05, 1.2), fr(Math.PI / 2, B0 + 0.9, 0.9, 0.85), fr(-Math.PI / 2, B0 + 0.9, 0.9, 0.85), fr(Math.PI, B0 + 0.9, 0.9, 0.75)];
    W.door = W.box(1.0, 1.95, 0.08, W.pbr('bark_brown_02', { rep: 1, tint: '#7a5232' }), 0, 0, 0, 0.01); W.frames[0].add(W.door); W.door.position.set(0, 0.98, 0.05);
    // roof
    W.roof = new THREE.Group(); W.add(W.roof); const thatch = W.pbr('bark_brown_02', { rep: 3, tint: '#c8a060' });
    const rc = new THREE.Mesh(new THREE.ConeGeometry(5.4, 2.4, 40, 1, true), thatch); rc.material.side = THREE.DoubleSide; rc.scale.set(1, 1, 0.82); rc.castShadow = true; W.roof.add(rc); W.roof.add(W.cyl(0.12, 0.12, 0.4, W.mat.woodDark, 0, 1.3, 0, 8));
    // tarp + materials
    const tarp = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshStandardMaterial({ color: 0x2a6ab8, roughness: 0.6 })); tarp.rotation.x = -Math.PI / 2; tarp.position.set(T[0], 0.03, T[2]); W.add(tarp); W.tarp = tarp;
    const pile = (c, x, z, rr, h) => { const m = new THREE.Mesh(new THREE.ConeGeometry(rr, h, 24), new THREE.MeshStandardMaterial({ color: c, roughness: 1 })); m.position.set(x, h / 2, z); m.castShadow = true; W.add(m); m.userData.p0 = [x, h / 2, z]; return m; };
    W.clay = pile(0x8a5a3a, T[0] - 2.6, T[2] - 1.6, 0.9, 0.8); W.sand = pile(0xd8bc8a, T[0] - 0.6, T[2] - 2.6, 0.8, 0.7);
    W.bale = W.box(1.2, 0.6, 0.7, W.pbr('coast_sand_01', { rep: 1, tint: '#e8c860' }), T[0] + 1.8, 0.3, T[2] - 2.2, 0.06); W.add(W.bale);
    W.barrel = W.place('barrel_03', T[0] + 2.6, T[2], 1, 0, 0);
    W.mix = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9a6a44, roughness: 1 })); W.mix.position.set(T[0], 0.03, T[2]); W.mix.castShadow = true; W.add(W.mix);
    W.straw = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.35, 4), new THREE.MeshStandardMaterial({ color: 0xe8c860, roughness: 0.8 }), 140); W.straw.frustumCulled = false; W.add(W.straw);
    W.SW = [...Array(140)].map(() => ({ a: r() * 6.28, d: r() * 0.9, h: r(), rx: r() * 3, rz: r() * 3, dl: r() }));
    W.handful = W.sph(0.18, W.lumpM, 0, 0, 0); W.add(W.handful);
    // heat flows
    W.hIn = [-1.6, 0, 1.6].map(x => W.add(W.flow([[x + 6, 9, -9], [x * 1.2, 1.6, -2.9]], '#ffb84a', 0.07, 5)));
    W.hOut = [-1.5, 0, 1.5].map(x => W.add(W.flow([[x * 1.15, 1.4, -2.6], [x * 0.5, 1.6, -0.8], [x * 0.2, 1.4, 0.6]], '#ff7a2a', 0.07, 4)));
    // growth (500 years)
    W.grow = [...Array(14)].map((_, i) => { const th = r() * 6.28, p = pt(th, 1.25 + r() * 0.3); return W.place(i % 3 ? 'shrub_03' : 'shrub_04', p[0], p[1], 1, r() * 6, 0); }); W.grow.forEach(g => g.userData.s = 0.8 + Math.random() * 0.6);
    W.pot = W.place('potted_plant_02', 4.6, 1.3, 1.2, 0, 0);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, cut = !!s.cut, d = W.dmy;
    // build times per layer
    const lt = k => k === 0 ? [LS[5] + 0.6, LS[6]] : k <= 5 ? [lerp(LS[6], LS[7] - 0.2, (k - 1) / 5), lerp(LS[6], LS[7] - 0.2, k / 5)] : [lerp(LS[7], LS[8] - 0.4, (k - 6) / 2), lerp(LS[7], LS[8] - 0.4, (k - 5) / 2)];
    let last = null;
    W.L.forEach((l, i) => { const [a, b] = lt(l.k), tb = lerp(a, b, l.j / NS), k = eo(pr(t, tb, tb + 0.25)); const hide = l.skip || k <= 0 || (cut && l.z > 0.3);
      d.position.set(l.x, l.y, l.z); d.rotation.set(0, l.ry, 0); const sq = 1 + 0.3 * (1 - k); d.scale.set(hide ? 0 : 0.92 * l.s * sq, hide ? 0 : 0.38 * k, hide ? 0 : 1.15); d.updateMatrix(); W.lumps.setMatrixAt(i, d.matrix); if (!l.skip && k > 0 && k < 1) last = l; });
    W.lumps.instanceMatrix.needsUpdate = true;
    W.S.forEach((st, i) => { const tb = lerp(LS[2] + 0.3, LS[3] - 0.6, i / W.S.length), k = eo(pr(t, tb, tb + 0.3)), hide = k <= 0 || (cut && st.z > 0.3); d.position.set(st.x, st.y + 1.5 * (1 - k), st.z); d.rotation.set(st.rx, st.ry, 0); d.scale.setScalar(hide ? 0 : st.s); d.updateMatrix(); W.stones.setMatrixAt(i, d.matrix); }); W.stones.instanceMatrix.needsUpdate = true;
    // materials pop in
    const pop = (o, w, base = 1) => { const k = eo(pr(t, Wt(w, 1) - 0.1, Wt(w, 1) + 0.4)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * base); };
    const mixK = sm(pr(t, LS[3] + 0.5, LS[4] - 0.5));
    pop(W.clay, 'clay', 1 - mixK * 0.85); pop(W.sand, 'sand', 1 - mixK * 0.85); pop(W.bale, 'straw'); pop(W.barrel, 'water');
    W.tarp.visible = t > LS[3] - 0.3; const used = sm(pr(t, LS[5], LS[8])); W.mix.visible = t > LS[3] + 0.3; W.mix.scale.set(Math.max(0.01, mixK) * (1 - 0.6 * used), Math.max(0.01, mixK * 0.5 * (1 - 0.5 * used) * (1 + 0.15 * Math.sin(t * 9) * (t < LS[4] ? 1 : 0))), Math.max(0.01, mixK) * (1 - 0.6 * used));
    const sk = pr(t, Wt('straw', 4), LS[5] - 0.3); W.SW.forEach((w, i) => { const k = eo(pr(sk, w.dl * 0.5, w.dl * 0.5 + 0.5)); d.position.set(T[0] + Math.cos(w.a) * w.d, lerp(2.5 + w.h, 0.2 + w.h * 0.3, k), T[2] + Math.sin(w.a) * w.d); d.rotation.set(w.rx, 0, w.rz); d.scale.setScalar(sk > 0 && t < LS[8] ? 1 : 0); d.updateMatrix(); W.straw.setMatrixAt(i, d.matrix); }); W.straw.instanceMatrix.needsUpdate = true;
    if (t > LS[9]) [W.clay, W.sand, W.bale, W.barrel, W.tarp, W.mix].forEach(o => o.visible = false);
    // handful in flight
    const hOn = t > LS[5] + 0.4 && t < LS[7] - 0.5 && last; W.handful.visible = !!hOn; if (hOn) { const a = s.robot ? s.robot.at : [5, 0, -2], hk = (t * 1.3) % 1; W.handful.position.set(lerp(a[0], last.x, hk), lerp(1.1, last.y + 0.3, hk) + Math.sin(hk * Math.PI) * 0.6, lerp(a[2], last.z, hk)); }
    // frames, roof
    W.frames.forEach((f, i) => { const tf = LS[8] + 0.3 + i * 0.5, k = eo(pr(t, tf, tf + 0.6)); f.visible = k > 0 && !(cut && f.position.z > 0.3); f.scale.setScalar(Math.max(0.01, k)); }); W.door.visible = t > LS[11] - 1;
    const rk = eo(pr(t, Wt('roof', 9) - 0.2, Wt('roof', 9) + 1.4)); W.roof.visible = rk > 0 && !cut; W.roof.position.y = B0 + NL * LH + 1.15 + 5 * (1 - rk);
    // heat
    const tn = Wt('night', 10); W.hIn.forEach(f => { f.visible = cut && t < tn - 0.2 && t > LS[10]; f.userData.speed = 3; }); W.hOut.forEach(f => { f.visible = cut && t >= tn - 0.2 && t < LS[11]; f.userData.speed = 2; });
    W.lumpM.emissiveIntensity = t > LS[10] && t < LS[11] ? (t < tn ? 0.25 * pr(t, LS[10], tn) : 0.25 * (1 - pr(t, tn, LS[11]) * 0.5)) : 0;
    // growth
    W.grow.forEach((g, i) => { const k = sm(pr(t, LS[11] + i * 0.15, LS[11] + 1.6 + i * 0.15)); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k) * g.userData.s); }); W.pot.visible = t > LS[11];
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const a0 = [1.5, 0, 3.5], l0 = [-4, 1, -4], c0 = rob(a0, l0, 7, 1.8);
    sh(0, L(1), { cam: c0, cam2: [c0[0] + 0.5, c0[1], c0[2] + 0.6], look: [-1, 1.4, -1], fov: 54, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[3.2, 'No']] } });
    sh(L(1), L(2), { cam: [T[0] + 2, 3.4, T[2] + 5.5], cam2: [T[0] + 1, 3.2, T[2] + 5.2], look: [T[0] - 0.4, 0.5, T[2] - 1.2], fov: 54, shadow: 15, focus: [T[0], 0.5, T[2] - 1] });
    sh(L(2), L(3), { cam: [6, 5.5, 8], cam2: [5, 5, 8.4], look: [0, 0.3, 0], fov: 54, shadow: 15, focus: [0, 0.3, 0] });
    const a3 = [T[0], 0.35, T[2]];
    sh(L(3), L(4), { cam: [T[0] + 3, 2.4, T[2] + 4.6], cam2: [T[0] + 2.6, 2.3, T[2] + 4.2], look: [T[0], 0.9, T[2]], fov: 54, shadow: 12, focus: a3, robot: { at: a3, ry: face(a3, [T[0] + 3, 2.4, T[2] + 4.6]), anim: 'Walking' } });
    sh(L(4), L(5), { cam: [T[0] + 2.2, 2.6, T[2] + 3], cam2: [T[0] + 1.8, 2.4, T[2] + 2.8], look: [T[0], 0.4, T[2]], fov: 54, shadow: 12, focus: [T[0], 0.4, T[2]] });
    const p5 = pt(-0.55, 1.45), a5 = [p5[0], 0, p5[1]];
    sh(L(5), L(6), { cam: [8.5, 3.2, -1.5], cam2: [8, 3, -2.2], look: [2.4, 0.8, -1.8], fov: 54, shadow: 15, focus: a5, robot: { at: a5, ry: face(a5, [0, 0, 0]), anim: 'Idle' } });
    sh(L(6), L(7), { cam: [9, 4.6, 6], cam2: [8, 4.2, 7], look: [0, 1.4, 0], fov: 54, shadow: 15, focus: [0, 1.4, 0], robot: { at: a5, ry: face(a5, [0, 0, 0]), anim: 'Idle' } });
    sh(L(7), L(8), { cam: [1.5, 11, 6], cam2: [-1.5, 11, 6], look: [0, 1, 0], fov: 54, shadow: 15, focus: [0, 1, 0] });
    sh(L(8), L(9), { cam: [9.5, 2.6, 3], cam2: [9, 2.4, 4], look: [3.2, 1.4, 0], fov: 54, shadow: 15, focus: [3.6, 1.4, 0] });
    sh(L(9), L(10), { cam: [11, 4.2, 10], cam2: [10, 4, 11], look: [0, 2.4, 0], fov: 54, shadow: 20, focus: [0, 2.4, 0] });
    const tn = C.Wt('night', 10);
    sh(L(10), tn - 0.2, { cam: [3, 6.5, 9.5], cam2: [2.4, 6.3, 9], look: [0, 1.2, -0.6], fov: 54, shadow: 20, focus: [0, 1.2, -1], cut: true });
    sh(tn - 0.2, L(11), { cam: [2.4, 6.3, 9], cam2: [2, 6.2, 8.6], look: [0, 1.2, -0.6], fov: 54, shadow: 20, focus: [0, 1.2, -1], cut: true, night: true });
    sh(L(11), L(12), { cam: [12, 3, -5], cam2: [11, 3.2, 7], look: [0, 2, 0], fov: 54, shadow: 25, focus: [0, 2, 0] });
    const aF = [5.4, 0, 1.6], lF = [0, 1.5, 0], cF = rob(aF, lF, 8, 2);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 0.3, cF[1] + 0.2, cF[2] + 0.6], look: [1.5, 1.8, 0], fov: 56, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['bricks', 0, 'NO BRICKS, CEMENT OR WOOD', 'p'], ['clay', 1, 'CLAY, SAND, STRAW, WATER', 'n'], ['stone', 2, 'STONE BASE', 'n'], ['stomps', 3, 'MIX WITH YOUR FEET', 'n'], ['straw', 4, 'STRAW = REINFORCEMENT', 'n'],
    ['cob', 5, '"COB"', 'n'], ['layer', 6, 'LAYER BY LAYER', 'n'], ['curves', 7, 'THICK, CURVED WALLS', 'ok'], ['frames', 8, 'WINDOW + DOOR FRAMES', 'n'], ['roof', 9, 'WIDE ROOF', 'ok'],
    ['heat', 10, 'STORES HEAT, RELEASES AT NIGHT', 'ok'], ['five', 11, '500 YEARS', 'ok'], ['cob', 12, 'COB HOUSE', 'ok']],
  pins: [],
}, AS);
