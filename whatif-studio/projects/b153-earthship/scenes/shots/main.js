// Earthship (1 unit = 1 m). U-shaped rammed-tyre wall: back wall z=-3 (x -5.6..5.6), side walls x=+-6 (z -2.6..2.2), 8 courses of 0.29.
// Earth berm behind/around, roof at y=2.6, tilted glass front from (z 3.5, y 2.6) to (z 4.6, y 0.45). Sun from the south (+z).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['dry_ground_rocks', 'dirty_concrete', 'mud_cracked_dry_03', 'white_plaster_02'], mod: ['shrub_03', 'shrub_04', 'potted_plant_02', 'boulder_01'] });
const CH = 0.29, NC = 8, RY = 2.6, GZ0 = 3.5, GZ1 = 4.6, GY1 = 0.45;

reel({
  env: { hdri: 'goegap', sunI: 3.2, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'mud_cracked_dry_03', rep: 60, radius: 330, tint: '#c8a888' },
  build(W) {
    const r = rngf(153), dirt = W.pbr('dry_ground_rocks', { rep: 4, tint: '#a8845a' }), conc = W.pbr('dirty_concrete', { rep: 2, tint: '#c8c0b4' });
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = 16 + r() * 60; W.place(i % 3 ? (i % 2 ? 'shrub_03' : 'shrub_04') : 'boulder_01', Math.cos(a) * d, Math.sin(a) * d, 1.2 + r() * 2, r() * 6); }
    // tyre courses
    const P = []; for (let c = 0; c < NC; c++) { const y = 0.14 + c * CH, o = c % 2 ? 0.39 : 0; for (let x = -5.6 + o; x <= 5.61; x += 0.78) P.push([x, y, -3]); [-6, 6].forEach(x => { for (let z = -2.2 + o; z <= 2.3; z += 0.78) P.push([x, y, z]); }); }
    W.NT = P.length; const tg = new THREE.TorusGeometry(0.3, 0.13, 8, 20); tg.rotateX(Math.PI / 2); W.tyres = new THREE.InstancedMesh(tg, M(0x1a1a1a, 0.92, 0.0), W.NT); W.fills = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.29, 0.29, 0.22, 14), dirt, W.NT);
    W.tyres.castShadow = W.fills.castShadow = true; W.tyres.receiveShadow = true; W.add(W.tyres); W.add(W.fills); W.P = P; W._m = new THREE.Matrix4();
    // loose pile
    W.pileP = [...Array(40)].map(() => [9 + r() * 3, 0.14 + Math.floor(r() * 3) * 0.27, 5 + r() * 3, r() * 0.4]); W.pile = new THREE.InstancedMesh(tg, M(0x1a1a1a, 0.92, 0.0), 40); W.pile.castShadow = true; W.add(W.pile);
    // hero tyre + hammer
    W.hero = new THREE.Group(); W.hero.position.set(9, 0, 2.6); W.add(W.hero); W.hero.add(new THREE.Mesh(tg, M(0x1a1a1a, 0.92, 0)).translateY(0.14)); W.heroFill = W.cyl(0.29, 0.29, 0.22, dirt, 0, 0.14, 0, 14); W.hero.add(W.heroFill);
    W.hammer = new THREE.Group(); W.hammer.position.set(0.9, 0.9, 0); W.hero.add(W.hammer); W.hammer.add(W.cyl(0.03, 0.03, 0.9, M(0x8a6a4a, 0.7), -0.45, 0, 0, 6).rotateZ(Math.PI / 2)); W.hammer.add(W.box(0.15, 0.3, 0.15, M(0x4a4a4a, 0.4, 0.8), -0.9, 0, 0, 0.02));
    W.dust = W.smoke(9, 0.3, 2.6, 0.6, 12, 0xc8a070, 53); W.add(W.dust);
    // berm
    const tr = new THREE.Shape(); tr.moveTo(0, 0); tr.lineTo(0, 2.95); tr.lineTo(-1, 2.95); tr.lineTo(-9, 0); tr.closePath();
    const bb = new THREE.Mesh(new THREE.ExtrudeGeometry(tr, { depth: 17, bevelEnabled: false }), dirt); bb.rotation.y = -Math.PI / 2; bb.position.set(8.5, 0, -3.35); // shape x -> world z
    W.berm = new THREE.Group(); W.add(W.berm); W.berm.add(bb);
    [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tr, { depth: 6.2, bevelEnabled: false }), dirt); m.rotation.y = s > 0 ? Math.PI : 0; m.position.set(s * 6.35, 0, s > 0 ? 2.6 : -3.6); W.berm.add(m); });
    W.berm.traverse(o => { if (o.isMesh) o.receiveShadow = o.castShadow = true; });
    // roof, glass front, knee wall
    W.roof = W.add(W.box(13.2, 0.3, 7.8, W.pbr('white_plaster_02', { rep: 3, tint: '#d8d0c4' }), 0, RY + 0.15, 0.3, 0.05)); W.gutter = W.add(W.box(13.2, 0.15, 0.2, M(0x8a8e92, 0.4, 0.7), 0, RY + 0.05, 4.25, 0.01));
    W.knee = W.add(W.box(12.6, GY1, 0.35, conc, 0, GY1 / 2, GZ1, 0.02));
    W.front = new THREE.Group(); W.add(W.front); const gl = Math.hypot(GZ1 - GZ0, RY - GY1), ga = Math.atan2(GZ1 - GZ0, RY - GY1); W.front.position.set(0, (RY + GY1) / 2, (GZ0 + GZ1) / 2); W.front.rotation.x = ga;
    W.front.add(W.box(12.4, gl, 0.04, seeThrough(0xcfe8f0, 0.22), 0, 0, 0, 0.005)); for (let x = -6.2; x <= 6.21; x += 1.55) W.front.add(W.box(0.08, gl, 0.1, M(0x6a4a2a, 0.6), x, 0, 0, 0.01)); W.front.add(W.box(12.4, 0.08, 0.1, M(0x6a4a2a, 0.6), 0, 0, 0, 0.01));
    // planters + plants
    W.planter = W.add(W.box(11.6, 0.6, 0.9, conc, 0, 0.3, 3.9, 0.03)); W.plants = []; for (let i = 0; i < 9; i++) { const m = W.place(i % 2 ? 'shrub_04' : 'potted_plant_02', -5 + i * 1.25, 3.9, i % 2 ? 0.7 : 1.6, r() * 6, 0.6); if (m) W.plants.push(m); }
    // bottle wall (interior, x=0)
    W.bw = new THREE.Group(); W.add(W.bw); W.bw.add(W.box(0.3, RY, 5.2, conc, 0, RY / 2, -0.4, 0.02)); const cols = [0x3aa85a, 0x2a6ad8, 0xd8a02a, 0xc83a3a, 0x8ad8e8];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { if ((i + j) % 3 === 0) continue; const b = W.cyl(0.07, 0.07, 0.32, glow(cols[(i * 7 + j) % 5], 1.4), 0, 0.35 + j * 0.3, -2.7 + i * 0.58, 10); b.rotation.z = Math.PI / 2; W.bw.add(b); }
    W.inLight = new THREE.PointLight(0xffd8a0, 18, 14, 1.6); W.inLight.position.set(0, 2.1, 1); W.add(W.inLight);
    // water system
    W.tank = W.add(W.cyl(1.1, 1.1, 2, M(0x5a6a5a, 0.6, 0.3), 8.2, 1, -4.5, 20)); W.pipe = W.add(W.box(0.12, 2.6, 0.12, M(0x8a8e92, 0.4, 0.7), 6.7, 1.4, 4.2, 0.01));
    W.rainF = W.add(W.flow([[-6, RY + 0.4, 0], [6.6, RY + 0.25, 4.2], [6.7, 0.3, 4.2], [7.2, 0.2, -2], [8.2, 2.1, -4.5]], '#6ac8ff', 0.1, 6)); W.drinkF = W.add(W.flow([[8.2, 0.4, -4.5], [5, 0.9, -2.2], [2.5, 1.0, -2.6]], '#8ae8ff', 0.08, 4)); W.filter = W.add(W.box(0.6, 0.8, 0.5, M(0x2a5a9a, 0.5, 0.4), 2.2, 0.4, -2.6, 0.03));
    // solar panels
    W.panels = [...Array(4)].map((_, k) => { const g = new THREE.Group(); g.position.set(-4.5 + k * 3, RY + 0.3, 1); g.rotation.x = -0.45; W.add(g); g.add(W.box(2.6, 0.06, 1.6, M(0x1a2a5a, 0.15, 0.7), 0, 0.5, 0, 0.02)); g.add(W.box(0.1, 0.8, 0.1, M(0x8a8e92, 0.4, 0.7), 0, 0.1, 0.4, 0.01)); return g; });
    // heat flows
    W.sunF = [...Array(5)].map((_, k) => W.add(W.flow([[-4 + k * 2, 9, 14], [-4 + k * 2, 1.2, -2.8]], '#ffd84a', 0.08, 8))); W.heatF = [...Array(5)].map((_, k) => W.add(W.flow([[-4 + k * 2, 0.6 + (k % 3) * 0.6, -2.7], [-4 + k * 2, 1.2, 1.5]], '#ff8a3a', 0.08, 4)));
  },
  update(W, C, t) {
    const { LS } = C, night = !!W.shot?.night, fl = (f, on, sp = 2) => { f.visible = on; f.userData.speed = sp; };
    const ns = t < LS[3] ? 0 : Math.floor(W.NT * pr(t, LS[3] + 0.2, LS[4] - 0.3)); const v = new THREE.Vector3(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), z0 = new THREE.Vector3(1e-5, 1e-5, 1e-5);
    W.P.forEach((p, i) => { const on = i < ns; W._m.compose(v.set(...p), q, on ? one : z0); W.tyres.setMatrixAt(i, W._m); W._m.compose(v.set(p[0], p[1] + 0.01, p[2]), q, on ? one : z0); W.fills.setMatrixAt(i, W._m); }); W.tyres.instanceMatrix.needsUpdate = W.fills.instanceMatrix.needsUpdate = true;
    const pileN = t < LS[1] ? 0 : Math.max(0, 40 - Math.floor(40 * pr(t, LS[3], LS[4]))); W.pileP.forEach((p, i) => { W._m.compose(v.set(p[0], p[1], p[2]), q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), p[3]), i < pileN ? one : z0); W.pile.setMatrixAt(i, W._m); }); W.pile.instanceMatrix.needsUpdate = true;
    W.hero.visible = t > LS[2] - 0.1 && t < LS[3]; const fk = pr(t, LS[2] + 0.2, LS[2] + 1.6); W.heroFill.scale.set(1, Math.max(0.05, fk), 1); W.heroFill.position.y = 0.03 + 0.11 * fk;
    const hm = t > LS[2] + 1.6 ? ((t - LS[2] - 1.6) % 0.8) / 0.8 : 0; W.hammer.rotation.z = hm < 0.6 ? lerp(0, 1.5, hm / 0.6) : lerp(1.5, 0, (hm - 0.6) / 0.4); W.hammer.rotation.z = -W.hammer.rotation.z + 0.1;
    W.dust.userData.update(t, hm > 0.9 && t < LS[3] ? 1 : 0, 2);
    const bk = sm(pr(t, LS[4] + 0.3, LS[5] - 0.5)); W.berm.visible = bk > 0.01; W.berm.scale.y = Math.max(0.01, bk);
    const rk = t > LS[6] - 0.2; [W.roof, W.gutter, W.knee, W.front].forEach(m => m.visible = rk); if (rk) { const gk = sm(pr(t, LS[6], LS[6] + 1.6)); W.front.scale.set(1, Math.max(0.01, gk), 1); }
    W.planter.visible = t > LS[7]; W.plants.forEach((m, i) => { m.visible = t > LS[7] + 0.3 + i * 0.15; });
    W.bw.visible = t > LS[8]; W.inLight.intensity = night ? 30 : t > LS[7] ? 14 : 0;
    W.tank.visible = W.pipe.visible = W.filter.visible = t > LS[9]; fl(W.rainF, t > LS[9] + 0.5 && t < LS[10], 2.5); fl(W.drinkF, t > LS[9] + 1.5 && t < LS[10], 2);
    W.panels.forEach((g, k) => { const pk = sm(pr(t, LS[10] + k * 0.3, LS[10] + 0.9 + k * 0.3)); g.visible = pk > 0.01; g.scale.setScalar(Math.max(0.01, pk)); });
    const rel = t > C.Wt('release', 5); W.sunF.forEach(f => fl(f, t > LS[5] + 0.3 && t < LS[6] && !rel, 3)); W.heatF.forEach(f => fl(f, t > LS[5] && t < LS[6] && rel, 1.5));
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    const c0 = [4, 1.6, 10], l0 = [0, 1, 0], a0 = inView(c0, l0, 3.8, 0, 0.45);
    sh(0, L(1), { cam: c0, cam2: [4.3, 1.65, 10.4], look: l0, fov: 60, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [15, 2, 10], cam2: [14.5, 1.9, 9.6], look: [10.5, 0.4, 6], fov: 58, shadow: 20 });
    sh(L(2), L(3), { cam: [10.6, 1.2, 4.3], cam2: [10.4, 1.1, 4.1], look: [9, 0.3, 2.6], fov: 56, shadow: 8 });
    sh(L(3), L(4), { cam: [9, 4.5, 10], cam2: [8, 4.2, 9.5], look: [0, 1, -1], fov: 58, shadow: 20 });
    sh(L(4), L(5), { cam: [-15, 8, 15], cam2: [-13, 7.5, 14], look: [0, 1, -2], fov: 58, shadow: 30 });
    const tr = Wt('release', 5);
    sh(L(5), tr, { cam: [9, 3, 12], cam2: [8.5, 3, 11.5], look: [0, 1.5, -2], fov: 58, shadow: 20 });
    sh(tr, L(6), { cam: [6.5, 2.4, 7], cam2: [6, 2.3, 6.5], look: [0, 1.1, -2.5], fov: 60, shadow: 15, night: true });
    sh(L(6), L(7), { cam: [8, 2.2, 12], cam2: [7.5, 2.1, 11.5], look: [0, 1.4, 3], fov: 58, shadow: 20 });
    sh(L(7), L(8), { cam: [-5.2, 1.5, 3.2], cam2: [-4.8, 1.45, 3.3], look: [3, 0.7, 4], fov: 60, shadow: 12 });
    sh(L(8), L(9), { cam: [2.8, 1.5, 1.8], cam2: [2.5, 1.5, 1.6], look: [0, 1.2, -0.6], fov: 58, shadow: 10 });
    sh(L(9), L(10), { cam: [13, 5, 10], cam2: [12.5, 4.8, 9.5], look: [4, 1.8, -1], fov: 58, shadow: 25, wx: 'drizzle' });
    sh(L(10), L(11), { cam: [5, 6, 10], cam2: [4.5, 6.2, 9.5], look: [0, 2.8, 1], fov: 58, shadow: 20 });
    sh(L(11), L(12), { cam: [11, 2.2, 14], cam2: [10, 2.1, 13.5], look: [0, 1.4, 2], fov: 58, shadow: 25, night: true });
    const cF = [3.5, 1.6, 11], lF = [0, 1.5, 3], aF = inView(cF, lF, 3.8, 0, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [3.8, 1.65, 11.4], look: lF, fov: 62, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['heater', 0, 'NO HEATER, NO A/C', 'n'], ['tyres', 1, 'HUNDREDS OF OLD TYRES', 'n'], ['pounds', 2, 'FILLED WITH EARTH, POUNDED', 'n'], ['bricks', 3, 'STACKED LIKE BRICKS', 'n'], ['hillside', 4, 'BUILT INTO A HILLSIDE', 'n'],
    ['soak', 5, 'WALLS STORE THE HEAT', 'n'], ['glass', 6, 'A TILTED GLASS FRONT', 'n'], ['plants', 7, 'A GARDEN INSIDE', 'ok'], ['bottles', 8, 'WALLS OF CANS AND BOTTLES', 'n'], ['rain', 9, 'RAIN BECOMES DRINKING WATER', 'ok'],
    ['Solar', 10, 'SOLAR POWER', 'ok'], ['comfortable', 11, 'COMFORTABLE ALL YEAR', 'ok'], ['Earthship', 12, 'EARTHSHIP', 'ok']],
  pins: [],
}, AS);
