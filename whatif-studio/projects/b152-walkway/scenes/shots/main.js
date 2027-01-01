// Moving walkway (1 unit = 1 m). Airport hall along x; walkway from x=-20 to 20 at z=0 in a pit (z +-1, depth 1.3).
// Pallet loop: top run y=-0.05 (-20 -> 20), arc round +20 axle, bottom run upside down y=-0.89, arc round -20 axle. Instanced pallets.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['asphalt_02', 'dirty_concrete', 'stone_tiles_02', 'white_plaster_02'], mod: ['potted_plant_02', 'painted_wooden_bench'] });
const XA = -20, XB = 20, RA = 0.42, AY = -0.47, TOPY = -0.05, BOTY = AY - RA, PL = 0.4, RUN = XB - XA, ARC = Math.PI * RA, LT = 2 * RUN + 2 * ARC, NP = Math.floor(LT / PL), V = 0.9;
const loopPt = s => { s = ((s % LT) + LT) % LT; if (s < RUN) return [XA + s, TOPY, 0]; s -= RUN; if (s < ARC) { const a = Math.PI / 2 - s / RA; return [XB + Math.cos(a) * RA, AY + Math.sin(a) * RA, Math.PI / 2 - a]; } s -= ARC; if (s < RUN) return [XB - s, BOTY, Math.PI]; s -= RUN; const a = -Math.PI / 2 - s / RA; return [XA + Math.cos(a) * RA, AY + Math.sin(a) * RA, Math.PI / 2 - a]; };
const grooves = () => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#3a3e42'; for (let y = 0; y < 256; y += 10) g.fillRect(0, y, 64, 4); g.fillStyle = '#e8c82a'; g.fillRect(0, 0, 64, 10); g.fillRect(0, 246, 64, 10); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const railTex = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#141414'; g.fillRect(0, 0, 256, 16); g.fillStyle = '#3a3a3a'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 6, 16); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(40, 1); return t; };

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.4, envI: 1.3, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'asphalt_02', rep: 60, radius: 330, tint: '#6a6a68' },
  build(W) {
    if (W.ground) W.ground.position.y = -2.5; const r = rngf(152), tile = W.pbr('stone_tiles_02', { rep: 30, tint: '#e0dcd4' }), conc = W.pbr('dirty_concrete', { rep: 4, tint: '#a8a49c' }), steel = M(0xb8c0c8, 0.3, 0.85);
    W.slabN = W.add(W.box(200, 0.3, 13, tile, 0, -0.15, 7.5, 0.02)); W.slabS = W.add(W.box(200, 0.3, 13, tile, 0, -0.15, -7.5, 0.02));
    [-1, 1].forEach(s => W.add(W.box(78, 0.3, 2, tile, s * 60.5, -0.15, 0, 0.02)));
    W.cover = W.add(W.box(43, 0.3, 2, tile, 0, -0.15, 0, 0.02));
    W.pitN = W.add(W.box(43, 1.3, 0.2, conc, 0, -0.8, 1.1, 0.02)); W.add(W.box(43, 0.2, 2.2, conc, 0, -1.55, 0, 0.02)); W.add(W.box(43, 1.3, 0.2, conc, 0, -0.8, -1.1, 0.02)); [-21.6, 21.6].forEach(x => W.add(W.box(0.2, 1.3, 2.2, conc, x, -0.8, 0, 0.02)));
    // hall: glass wall, gate wall, columns, roof beams
    W.add(W.box(200, 9, 0.2, seeThrough(0xd8e8f0, 0.18), 0, 4.5, -14, 0.01)); for (let x = -100; x <= 100; x += 6) W.add(W.box(0.2, 9, 0.3, steel, x, 4.5, -14, 0.01));
    W.add(W.box(200, 9, 0.3, W.pbr('white_plaster_02', { rep: 20, tint: '#e8e4dc' }), 0, 4.5, 14.1, 0.02));
    for (let i = 0; i < 6; i++) { const x = -45 + i * 18; W.add(W.box(5, 1.2, 0.1, M(0x1a2a4a, 0.4, 0.3), x, 5.5, 13.9, 0.05)); W.add(W.box(1.4, 0.8, 0.12, M(0xe8c82a, 0.4, 0.3), x - 1.5, 5.5, 13.85, 0.05)); }
    for (let x = -60; x <= 60; x += 12) [-9, 9].forEach(z => W.add(W.cyl(0.35, 0.35, 9, M(0xe8e8e8, 0.4, 0.4), x, 4.5, z, 16)));
    for (let x = -96; x <= 96; x += 4) W.add(W.box(0.3, 0.6, 28, steel, x, 9.2, 0, 0.02));
    for (let i = 0; i < 8; i++) { W.place('potted_plant_02', -50 + i * 14, 11.5, 2, 0); W.place('painted_wooden_bench', -46 + i * 14, 11.8, 1, Math.PI); }
    for (let k = 0; k < 3; k++) { const p = new THREE.Group(); p.position.set(-60 + k * 55, 0, -45 - k * 6); W.add(p); p.add(W.cyl(2, 2, 30, M(0xf0f0f0, 0.4, 0.3), 0, 3.5, 0, 24).rotateZ(Math.PI / 2)); p.add(W.box(8, 0.5, 34, M(0xe8e8e8, 0.4, 0.3), 2, 3, 0, 0.2)); p.add(W.box(3, 5, 0.4, M(0x2a4a8a, 0.4, 0.3), -13, 7, 0, 0.1)); }
    // pallets
    const pm = new THREE.MeshStandardMaterial({ map: grooves(), roughness: 0.4, metalness: 0.8 }); W.pal = new THREE.InstancedMesh(new THREE.BoxGeometry(PL - 0.02, 0.06, 1.3), pm, NP); W.pal.castShadow = true; W.pal.receiveShadow = true; W.add(W.pal); W._m = new THREE.Matrix4(); W._q = new THREE.Quaternion(); W._e = new THREE.Euler();
    W.chain = [TOPY - 0.05, BOTY + 0.05].map(y => [-0.7, 0.7].map(z => W.add(W.box(RUN, 0.05, 0.05, M(0x3a3a3a, 0.4, 0.8), 0, y, z, 0.01))));
    W.sprk = [XA, XB].map(x => { const g = new THREE.Group(); g.position.set(x, AY, 0); W.add(g); [-0.7, 0.7].forEach(z => { const w = W.cyl(RA - 0.03, RA - 0.03, 0.08, M(0x5a5e62, 0.4, 0.8), 0, 0, z, 16); w.rotation.x = Math.PI / 2; g.add(w); for (let k = 0; k < 6; k++) { const sp = W.box(0.06, RA * 1.8, 0.06, M(0xe8c82a, 0.4, 0.6), 0, 0, z, 0.01); sp.rotation.z = k * Math.PI / 6; g.add(sp); } }); g.add(W.cyl(0.08, 0.08, 1.5, steel, 0, 0, 0, 8).rotateX(Math.PI / 2)); return g; });
    W.motor = W.add(W.box(0.8, 0.6, 0.7, M(0x2a5a9a, 0.4, 0.6), XB + 0.9, -0.95, 0.3, 0.05)); W.belt = W.add(W.box(0.9, 0.06, 0.1, M(0x1a1a1a, 0.6, 0.4), XB + 0.45, -0.7, 0.3, 0.01)); W.belt.rotation.z = 0.5;
    // combs + landing plates
    W.combs = [XA - 0.2, XB + 0.2].map((x, k) => { const g = new THREE.Group(); g.position.set(x, 0, 0); W.add(g); const s = k ? 1 : -1; g.add(W.box(1.2, 0.04, 1.5, M(0x8a8e92, 0.35, 0.85), s * 0.6, 0.02, 0, 0.01)); for (let i = 0; i < 24; i++) { const tooth = W.box(0.3, 0.03, 0.03, M(0xe8c82a, 0.4, 0.6), -s * 0.1, 0.0, -0.62 + i * 0.054, 0.005); tooth.rotation.z = s * 0.2; g.add(tooth); } return g; });
    // balustrades + handrails
    const rt = railTex(); W.railMat = new THREE.MeshStandardMaterial({ map: rt, roughness: 0.6 }); W.bal = new THREE.Group(); W.add(W.bal);
    [-0.82, 0.82].forEach(z => { W.bal.add(W.box(RUN + 0.6, 0.9, 0.04, seeThrough(0xd8eef8, 0.22), 0, 0.5, z, 0.005)); W.bal.add(W.box(RUN + 0.6, 0.12, 0.12, steel, 0, 0.06, z, 0.02)); const rail = W.box(RUN + 0.8, 0.07, 0.11, W.railMat, 0, 1.0, z, 0.03); W.bal.add(rail); [XA - 0.4, XB + 0.4].forEach(x => { const tr = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.045, 8, 24, Math.PI), M(0x141414, 0.6)); tr.position.set(x, 0.55, z); tr.rotation.z = x > 0 ? -Math.PI / 2 : Math.PI / 2; W.bal.add(tr); }); });
    W.xray = [];
    // people
    const person = (col, bag) => { const g = new THREE.Group(); g.add(W.cyl(0.2, 0.18, 0.85, M(0x2a2e3a, 0.7), 0, 0.42, 0, 10)); g.add(W.cyl(0.24, 0.22, 0.65, M(col, 0.7), 0, 1.15, 0, 10)); g.add(W.sph(0.15, M(0xe8c8a8, 0.6), 0, 1.62, 0, 10)); if (bag) { g.add(W.box(0.35, 0.55, 0.2, M(bag, 0.5, 0.3), -0.45, 0.33, 0.3, 0.05)); g.add(W.cyl(0.015, 0.015, 0.5, M(0x3a3a3a, 0.4, 0.7), -0.3, 0.8, 0.3, 6).rotateZ(0.5)); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); W.add(g); return g; };
    W.walkers = [...Array(8)].map((_, k) => person([0xd84a2a, 0x2a6a9a, 0x6a8a4a, 0xe8c82a][k % 4], [0x3a3a3a, 0x8a2a4a, 0x2a4a8a][k % 3]));
    W.riders = [...Array(6)].map((_, k) => person([0x2a6a9a, 0xd87a2a, 0x8a4aaa][k % 3], k % 2 ? 0x3a3a3a : 0x5a8aca));
    W.fast = person(0xd82a4a, 0x2a2a2a); W.dig = W.smoke(0, 0, 0, 8, 30, 0xc8b8a0, 52); W.add(W.dig);
  },
  update(W, C, t) {
    const { LS } = C, xr = !!W.shot?.xray;
    W.slabN.visible = W.pitN.visible = !xr;
    const dig = pr(t, LS[2] + 0.2, LS[2] + 2.2); W.cover.visible = dig < 1; W.cover.position.y = -0.15 - dig * 1.2; W.dig.position.set(0, 0.3, 0); W.dig.userData.update(t, t > LS[2] && t < LS[3] ? 1 : 0, 1.5);
    const built = pr(t, LS[3] + 0.3, LS[4] - 0.5), nShow = t < LS[3] ? 0 : Math.floor(NP * built); const off = t > LS[4] + 0.5 ? (t - LS[4] - 0.5) * V : 0;
    for (let i = 0; i < NP; i++) { const p = loopPt(i * PL + off); W._e.set(0, 0, -p[2]); W._q.setFromEuler(W._e); W._m.compose(new THREE.Vector3(p[0], p[1], 0), W._q, (i < nShow ? new THREE.Vector3(1, 1, 1) : new THREE.Vector3(1e-5, 1e-5, 1e-5))); W.pal.setMatrixAt(i, W._m); } W.pal.instanceMatrix.needsUpdate = true;
    W.chain.flat().forEach(m => m.visible = t > LS[3]); W.sprk.forEach(g => { g.visible = t > LS[3]; g.rotation.z = -off / RA; }); W.motor.visible = W.belt.visible = t > LS[4];
    W.combs.forEach(g => g.visible = t > LS[8] - 0.2 || t > LS[11]);
    const bk = sm(pr(t, LS[7] + 0.2, LS[7] + 1.8)); W.bal.visible = bk > 0.01 && !xr; W.bal.scale.y = Math.max(0.01, bk); W.railMat.map.offset.x = -off / (RUN + 0.8) * 40;
    W.walkers.forEach((p, k) => { const dir = k % 2 ? 1 : -1, z = (k % 4 < 2 ? 3.2 : -3.4) + (k % 3) * 0.6, ph = ((t * 1.3 / 120 + k * 0.13) % 1); p.position.set(dir * lerp(-60, 60, ph), 0, z); p.rotation.y = dir > 0 ? 0 : Math.PI; p.position.y = Math.abs(Math.sin(t * 7 + k)) * 0.03; });
    const ride = t > LS[9] - 0.3; W.riders.forEach((p, k) => { p.visible = ride; const x = XA + 0.3 + ((t * V + k * 6.8) % (RUN - 0.6)); p.position.set(x, 0, k % 2 ? 0.25 : -0.25); p.rotation.y = 0; });
    W.fast.visible = t > LS[10] - 0.2 && t < LS[11]; { const x = lerp(-6, 6, pr(t, LS[10], LS[11])); W.fast.position.set(x, Math.abs(Math.sin(t * 8)) * 0.03, 0.2); }
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [-30, 1.6, 5.5], l0 = [-10, 1.4, 0], a0 = inView(c0, l0, 3.6, 0, 0.45);
    sh(0, L(1), { cam: c0, cam2: [-29.5, 1.65, 5.2], look: l0, fov: 60, shadow: 30, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [-28.8, 1.6, 5], cam2: [-29, 1.65, 5.2], look: [a0[0], 0.9, a0[2]], fov: 56, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, [-28.8, 1.6, 5]), anim: 'Idle', seq: [[0.3, 'Yes']] } });
    sh(L(2), L(3), { cam: [-26, 4, 6], cam2: [-25, 3.8, 5.5], look: [-10, -0.8, 0], fov: 58, shadow: 30 });
    sh(L(3), L(4), { cam: [-10, 0.1, 7], cam2: [-9, 0.1, 6.8], look: [-16, -0.6, 0], fov: 58, shadow: 20, xray: true });
    sh(L(4), L(5), { cam: [23.5, 0.3, 4.5], cam2: [23.2, 0.2, 4.2], look: [XB + 0.3, -0.6, 0], fov: 58, shadow: 10, xray: true });
    sh(L(5), L(6), { cam: [2.5, 1.3, 2.2], cam2: [2.2, 1.2, 2], look: [0, 0, 0], fov: 56, shadow: 10 });
    sh(L(6), L(7), { cam: [5, -0.4, 4.5], cam2: [4.5, -0.45, 4.2], look: [0, -0.6, 0], fov: 58, shadow: 10, xray: true });
    sh(L(7), L(8), { cam: [-3, 1.7, 3.6], cam2: [-2.6, 1.65, 3.4], look: [2, 0.8, 0.6], fov: 58, shadow: 15 });
    sh(L(8), L(9), { cam: [22, 0.9, 1.6], cam2: [21.8, 0.8, 1.45], look: [XB + 0.1, 0, 0], fov: 56, shadow: 8 });
    sh(L(9), L(10), { cam: [-24, 2.2, 3.5], cam2: [-23, 2.1, 3.2], look: [-5, 1, 0], fov: 58, shadow: 30 });
    sh(L(10), L(11), { cam: [0, 1.7, 6.5], cam2: [0.5, 1.7, 6.3], look: [1, 1, 0], fov: 60, shadow: 20 });
    sh(L(11), L(12), { cam: [-42, 6, 11], cam2: [-38, 5.5, 10], look: [10, 1.5, 0], fov: 58, shadow: 60 });
    const cF = [28, 1.7, 3.6], lF = [16, 1, 0], aF = inView(cF, lF, 3.8, 0, -0.35);
    sh(L(12), D + 1, { cam: cF, cam2: [28.3, 1.75, 3.9], look: lF, fov: 62, shadow: 25, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['heavy', 0, 'FAR GATES, HEAVY BAGS', 'p'], ['floor', 1, 'LET THE FLOOR CARRY THEM', 'n'], ['pit', 2, 'A LONG SHALLOW PIT', 'n'], ['chain', 3, 'PLATES LINKED LIKE A CHAIN', 'n'], ['motor', 4, 'A MOTOR TURNS THE WHEEL', 'n'],
    ['flat', 5, 'A FLAT MOVING FLOOR', 'ok'], ['upside', 6, 'RETURNING UPSIDE DOWN', 'n'], ['handrails', 7, 'MOVING HANDRAILS', 'n'], ['comb', 8, 'A COMB LIFTS SHOES OFF', 'n'], ['glide', 9, 'STEP ON AND GLIDE', 'ok'],
    ['twice', 10, 'WALK = TWICE AS FAST', 'ok'], ['easy', 11, 'THE LONG WALK IS EASY', 'ok'], ['walkway', 12, 'MOVING WALKWAY', 'ok']],
  pins: [],
}, AS);
