// Yurt (1 unit = 1 m). Wall radius R=3, lattice wall 1.5 high, door at +z (theta 0 in three.js cylinders = +z), crown ring r 0.7 at y 3.2 on two posts.
// Roof poles from wall top to ring; felt layers (line 8) + white canvas with ropes (line 9); stove + chimney (line 10).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['dry_ground_rocks', 'dirty_concrete'], mod: ['shrub_03', 'boulder_01', 'wooden_bucket_02'] });
const R = 3, WH = 1.5, CY = 3.2, CR = 0.7, NP = 48, GAP = 0.18;
const orient = (m, A, B) => { m.position.copy(A).lerp(B, 0.5); m.scale.set(1, Math.max(0.01, A.distanceTo(B)), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
const noiseTex = (base, spots, n = 2500) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rngf(11); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { g.fillStyle = spots[Math.floor(r() * spots.length)]; g.globalAlpha = 0.25; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 1 + r() * 2); } g.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); return t; };

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.8, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 60, radius: 330, tint: '#8a9a60' },
  build(W) {
    const r = rngf(155), wood = M(0xd8702a, 0.55, 0.05), wood2 = M(0xb88a5a, 0.6, 0.05);
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = 14 + r() * 80; W.place(i % 3 ? 'shrub_03' : 'boulder_01', Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 1.5, r() * 6); }
    W.sheep = [...Array(7)].map((_, k) => { const g = new THREE.Group(); g.position.set(-8 + r() * 6, 0, -6 - r() * 8); g.rotation.y = r() * 6; W.add(g); const b = W.sph(0.5, M(0xeeeae0, 0.95), 0, 0.65, 0, 14); b.scale.set(1.3, 0.9, 0.9); g.add(b); g.add(W.sph(0.2, M(0x2a2420, 0.7), 0.7, 0.75, 0, 10)); [[-0.35, -0.2], [-0.35, 0.2], [0.35, -0.2], [0.35, 0.2]].forEach(([x, z]) => g.add(W.cyl(0.05, 0.05, 0.4, M(0x2a2420, 0.7), x, 0.2, z, 6))); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; });
    W.add(W.cyl(R + 0.2, R + 0.2, 0.08, M(0x8a5a3a, 0.8), 0, 0.04, 0, 48));
    // flat lattice panel (line 2)
    W.panel = new THREE.Group(); W.panel.position.set(0, 0, 5); W.add(W.panel); for (let i = 0; i < 30; i++) [-1, 1].forEach(s => { const sl = W.box(0.03, WH * 1.3, 0.03, wood2, -3 + i * 0.2, WH / 2, 0, 0.005); sl.rotation.z = s * 0.6; W.panel.add(sl); });
    // circular lattice
    W.slats = []; for (let i = 0; i < 64; i++) { const th = i / 64 * 6.283; if (Math.abs(Math.atan2(Math.sin(th), Math.cos(th))) < GAP + 0.05) continue; [-1, 1].forEach(s => { const g = new THREE.Group(); g.position.set(R * Math.sin(th), WH / 2, R * Math.cos(th)); g.rotation.y = th; const sl = W.box(0.03, WH * 1.25, 0.03, wood2, 0, 0, 0, 0.005); sl.rotation.z = s * 0.6; g.add(sl); W.add(g); g.userData.th = th; W.slats.push(g); }); }
    W.band = W.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.03, 6, 96), wood)); W.band.rotation.x = Math.PI / 2; W.band.position.y = WH;
    // door
    W.door = new THREE.Group(); W.door.position.set(0, 0, R); W.add(W.door); [[-0.45, 0.75, 0.1, 1.5], [0.45, 0.75, 0.1, 1.5], [0, 1.52, 1.0, 0.1]].forEach(([x, y, w, h]) => W.door.add(W.box(w, h, 0.12, wood, x, y, 0, 0.01))); W.doorLeaf = W.box(0.8, 1.42, 0.05, M(0xc8402a, 0.5), 0, 0.73, 0.04, 0.01); W.door.add(W.doorLeaf);
    for (let i = 0; i < 4; i++) W.door.add(W.box(0.7, 0.05, 0.06, M(0xe8c82a, 0.5), 0, 0.3 + i * 0.35, 0.08, 0.005));
    // crown + posts
    W.crown = new THREE.Group(); W.add(W.crown); const cr = new THREE.Mesh(new THREE.TorusGeometry(CR, 0.07, 8, 40), wood); cr.rotation.x = Math.PI / 2; W.crown.add(cr); for (let k = 0; k < 4; k++) { const sp = W.box(CR * 2, 0.05, 0.05, wood, 0, 0.1, 0, 0.01); sp.rotation.y = k * Math.PI / 4; W.crown.add(sp); }
    W.posts = [-0.45, 0.45].map(x => W.add(W.cyl(0.06, 0.06, CY, wood, x, CY / 2, 0, 8)));
    // roof poles
    W.poles = [...Array(NP)].map((_, k) => { const th = k / NP * 6.283, m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), wood); orient(m, new THREE.Vector3(R * Math.sin(th), WH, R * Math.cos(th)), new THREE.Vector3(CR * Math.sin(th), CY, CR * Math.cos(th))); W.add(m); return m; });
    // felt + canvas
    const felt = new THREE.MeshStandardMaterial({ map: noiseTex('#cfc6b4', ['#8a8070', '#efe8d8', '#a89a84']), roughness: 1, side: THREE.DoubleSide });
    const canv = new THREE.MeshStandardMaterial({ map: noiseTex('#f2efe6', ['#d8d4c8', '#ffffff'], 800), roughness: 0.85, side: THREE.DoubleSide });
    W.feltW = W.add(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.06, R + 0.06, WH, 64, 1, true, GAP, 6.283 - 2 * GAP), felt)); W.feltW.position.y = WH / 2;
    W.feltR = W.add(new THREE.Mesh(new THREE.CylinderGeometry(CR + 0.05, R + 0.25, CY - WH + 0.05, 64, 1, true), felt)); W.feltR.position.y = (CY + WH) / 2 + 0.02;
    W.canW = W.add(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.12, R + 0.12, WH, 64, 1, true, GAP, 6.283 - 2 * GAP), canv)); W.canW.position.y = WH / 2;
    W.canR = W.add(new THREE.Mesh(new THREE.CylinderGeometry(CR + 0.08, R + 0.35, CY - WH + 0.1, 64, 1, true), canv)); W.canR.position.y = (CY + WH) / 2 + 0.05;
    [W.feltW, W.feltR, W.canW, W.canR].forEach(m => { m.castShadow = true; m.receiveShadow = true; });
    W.ropes = [0.45, 1.05].map(y => { const t = new THREE.Mesh(new THREE.TorusGeometry(R + 0.15, 0.025, 6, 96), M(0x7a5a3a, 0.8)); t.rotation.x = Math.PI / 2; t.position.y = y; W.add(t); return t; });
    for (let k = 0; k < 8; k++) { const th = k / 8 * 6.283 + 0.2, m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 5), M(0x7a5a3a, 0.8)); orient(m, new THREE.Vector3((R + 0.36) * Math.sin(th), WH + 0.02, (R + 0.36) * Math.cos(th)), new THREE.Vector3((CR + 0.1) * Math.sin(th), CY + 0.05, (CR + 0.1) * Math.cos(th))); W.add(m); W.ropes.push(m); }
    // stove
    W.stove = new THREE.Group(); W.add(W.stove); W.stove.add(W.box(0.7, 0.55, 0.5, M(0x1e1e20, 0.5, 0.7), 0, 0.35, 0, 0.03)); W.stove.add(W.box(0.3, 0.2, 0.02, glow(0xff8a2a, 2.5), 0, 0.35, 0.26, 0.005)); W.stove.add(W.cyl(0.08, 0.08, 4.2, M(0x2a2a2a, 0.5, 0.7), 0, 2.6, -0.1, 10));
    W.fire = new THREE.PointLight(0xffa050, 0, 9, 1.6); W.fire.position.set(0, 1, 0.6); W.add(W.fire); W.doorGlow = new THREE.PointLight(0xffa050, 0, 6, 1.6); W.doorGlow.position.set(0, 1, R + 0.8); W.add(W.doorGlow);
    W.chSmoke = W.smoke(0, 4.8, -0.1, 0.5, 18, 0xd8d8d8, 55); W.add(W.chSmoke);
  },
  update(W, C, t) {
    const { LS } = C, xr = !!W.shot?.xray, night = !!W.shot?.night;
    const un = sm(pr(t, LS[2] + 0.3, LS[3] - 0.5)); W.panel.visible = t > LS[2] && t < LS[3]; W.panel.scale.x = 0.1 + 0.9 * un;
    const sweep = pr(t, LS[3] + 0.1, LS[4] - 0.4) * 6.283; W.slats.forEach(g => { const d = ((g.userData.th - GAP) + 6.283) % 6.283; g.visible = t > LS[3] && d < sweep; }); W.band.visible = t > LS[4] - 0.4;
    const dk = sm(pr(t, LS[4], LS[4] + 1.2)); W.door.visible = dk > 0.01; W.door.scale.y = Math.max(0.01, dk); W.doorLeaf.rotation.y = night ? -1.1 : 0; W.doorLeaf.position.x = night ? -0.35 : 0;
    const rk = sm(pr(t, LS[5] + 0.3, LS[6] - 0.5)); W.crown.visible = W.posts.every(() => true) && t > LS[5]; W.crown.position.y = lerp(0.3, CY, rk); W.posts.forEach(p => { p.visible = t > LS[5]; p.scale.y = Math.max(0.05, lerp(0.1, 1, rk)); p.position.y = W.crown.position.y / 2; });
    W.poles.forEach((m, k) => m.visible = t > LS[6] + 0.2 + (k / NP) * 3.2);
    const fk = t > LS[8] + 0.2, ck = t > LS[9] + 0.2; const fs = sm(pr(t, LS[8] + 0.2, LS[8] + 1.8)), cs = sm(pr(t, LS[9] + 0.2, LS[9] + 1.8));
    W.feltW.visible = fk && !xr; W.feltW.scale.y = Math.max(0.01, fs); W.feltW.position.y = WH / 2 * fs; W.feltR.visible = fk && !xr && fs > 0.6;
    W.canW.visible = ck && !xr; W.canW.scale.y = Math.max(0.01, cs); W.canW.position.y = WH / 2 * cs; W.canR.visible = ck && !xr && cs > 0.5; W.ropes.forEach(m => m.visible = ck && !xr && cs > 0.95);
    W.stove.visible = t > LS[10]; W.fire.intensity = t > LS[10] ? (night ? 14 : 6) : 0; W.doorGlow.intensity = night ? 8 : 0; W.chSmoke.userData.update(t, t > LS[10] + 0.5 ? 1 : 0, 1.2);
    W.sheep.forEach((s, k) => { s.rotation.y += 0; s.children[1].position.y = 0.75 - 0.25 * (0.5 + 0.5 * Math.sin(t * 0.8 + k)); });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    const c0 = [5, 1.6, 9], l0 = [-2, 1, -2], a0 = inView(c0, l0, 3.8, 0, 0.45);
    sh(0, L(1), { cam: c0, cam2: [5.4, 1.65, 9.4], look: l0, fov: 60, shadow: 25, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    const c1 = [4.8, 1.6, 8.8];
    sh(L(1), L(2), { cam: c1, cam2: [4.6, 1.6, 8.6], look: [a0[0], 0.8, a0[2]], fov: 56, shadow: 15, focus: a0, robot: { at: a0, ry: face(a0, c1), anim: 'Idle', seq: [[0.3, 'Yes']] } });
    sh(L(2), L(3), { cam: [2.5, 1.8, 10.5], cam2: [2.2, 1.7, 10.2], look: [0, 0.7, 5], fov: 58, shadow: 12 });
    sh(L(3), L(4), { cam: [5, 3.6, 7], cam2: [5.5, 3.8, 6.5], look: [0, 0.6, 0], fov: 58, shadow: 12 });
    sh(L(4), L(5), { cam: [1.6, 1.5, 6.6], cam2: [1.4, 1.45, 6.3], look: [0, 1, R], fov: 56, shadow: 10 });
    sh(L(5), L(6), { cam: [4.6, 2.6, 6.2], cam2: [4.2, 2.8, 5.8], look: [0, 2.4, 0], fov: 58, shadow: 12 });
    sh(L(6), L(7), { cam: [5.2, 3.8, 6], cam2: [4.8, 3.9, 5.5], look: [0, 2.2, 0], fov: 58, shadow: 12 });
    sh(L(7), L(8), { cam: [1.2, 1.1, 1.6], cam2: [1, 1.1, 1.3], look: [0, CY, 0], fov: 64, shadow: 10 });
    sh(L(8), L(9), { cam: [6, 2.6, 7.2], cam2: [5.6, 2.5, 6.8], look: [0, 1.6, 0], fov: 58, shadow: 12 });
    sh(L(9), L(10), { cam: [6.8, 2.9, 7.8], cam2: [6.4, 2.8, 7.4], look: [0, 1.7, 0], fov: 58, shadow: 12 });
    sh(L(10), L(11), { cam: [4.6, 2.4, 5.8], cam2: [4.3, 2.3, 5.4], look: [0, 1.4, 0], fov: 58, shadow: 12, xray: true });
    const tw = Wt('inside', 11);
    sh(L(11), tw, { cam: [7, 2, 9.5], cam2: [6.6, 1.95, 9], look: [0, 1.6, 0], fov: 58, shadow: 15, night: true, wx: 'drizzle' });
    sh(tw, L(12), { cam: [1.9, 1.3, 1.7], cam2: [1.7, 1.3, 1.5], look: [-0.4, 0.9, -0.6], fov: 62, shadow: 10, night: true });
    const cF = [4.2, 1.6, 8.6], lF = [0, 1.5, 1.5], aF = inView(cF, lF, 3.8, 0, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [4.5, 1.65, 9], look: lF, fov: 62, shadow: 15, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['freezing', 0, 'FREEZING WINTERS, ON THE MOVE', 'n'], ['pack', 1, 'PACK IT UP IN HOURS', 'n'], ['lattice', 2, 'A FOLDING LATTICE', 'n'], ['circle', 3, 'STOOD UP IN A CIRCLE', 'n'], ['door', 4, 'A DOOR FRAME', 'n'],
    ['ring', 5, 'A RING ON TWO POLES', 'n'], ['poles', 6, 'POLES UP TO THE RING', 'n'], ['umbrella', 7, 'LIKE AN UMBRELLA', 'ok'], ['felt', 8, 'THICK WOOL FELT', 'n'], ['canvas', 9, 'CANVAS, TIED WITH ROPES', 'n'],
    ['stove', 10, 'A STOVE IN THE CENTRE', 'n'], ['cosy', 11, 'WARM AND COSY INSIDE', 'ok'], ['yurt', 12, 'YURT', 'ok']],
  pins: [],
}, AS);
