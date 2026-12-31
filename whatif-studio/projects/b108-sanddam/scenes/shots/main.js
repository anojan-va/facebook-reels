// Sand dam — dry river along x (flow +x), channel |z|<10. Rock y 0..2, sand bed y 2..BED(4), banks y 0..7 at |z|>10.
// Dam wall at x 0 (trench through sand to rock). Upstream sand (x<0) builds up to 7.3. Section shots (shot.sec): near bank hidden, sand see-through.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['coast_sand_01', 'dry_ground_01', 'rock_wall_10', 'dirty_concrete', 'rusty_metal_02'], mod: ['shrub_03', 'shrub_04', 'dead_tree_trunk_02', 'rock_07', 'wooden_bucket_02'] });
const V = [0, 0, -700], BED = 4, BK = 7, TOP = 7.3, face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const PUMP = [6, BK, -12.6];

reel({
  env: { hdri: 'goegap', sunI: 3.4, envI: 1.0, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'dry_ground_01', rep: 40, radius: 600, tint: '#c8a878' },
  build(W) {
    const r = rngf(108), sandM = W.pbr('coast_sand_01', { rep: 1, tint: '#d8b888' }), bankM = W.pbr('dry_ground_01', { rep: 1, tint: '#b89068' }), rockM = W.pbr('rock_wall_10', { rep: 1, tint: '#8a7a6a' });
    const bx = (x0, x1, y0, y1, z0, z1, m) => { const b = W.box(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0.01); b.receiveShadow = b.castShadow = true; W.add(b); return b; };
    bx(-150, 150, 0, 2, -10, 10, rockM);
    W.bedM = W.pbr('coast_sand_01', { rep: 1, tint: '#d8b888' }); W.bedM.transparent = true; bx(-150, -0.9, 2, BED, -10, 10, W.bedM); bx(0.9, 150, 2, BED, -10, 10, sandM); W.fillS = bx(-0.9, 0.9, 2, BED, -10, 10, sandM);
    bx(-150, 150, 0, BK, -80, -10, bankM); W.near = bx(-150, 150, 0, BK, 10, 80, bankM);
    // upstream sand build-up (see-through in section shots)
    W.upM = W.pbr('coast_sand_01', { rep: 1, tint: '#d8b888' }); W.upM.transparent = true;
    W.up = bx(-150, -0.6, BED, BED + 1, -10, 10, W.upM); W.up.geometry.translate(0, -0.5, 0); W.up.position.y = BED;
    W.sandAll = [W.up]; W.bedUp = W.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), sandM)); W.bedUp.visible = false;
    // see-through sand overlay for section (water inside)
    W.wIn = bx(-150, -0.62, 2.05, 3, -9.9, 9.9, new THREE.MeshBasicMaterial({ color: 0x3a8ad8, transparent: true, opacity: 0.5, depthWrite: false })); W.wIn.geometry.translate(0, -0.475, 0); W.wIn.position.y = 2.05;
    W.secSand = bx(-150, -0.62, 2.02, BED - 0.02, -9.95, 9.95, new THREE.MeshStandardMaterial({ color: 0xd8b888, transparent: true, opacity: 0.35, depthWrite: false, roughness: 1 }));
    // dam wall
    W.wall = bx(-0.6, 0.6, 0, 1, -10.6, 10.6, W.pbr('dirty_concrete', { rep: 3, tint: '#c8c4bc' })); W.wall.geometry.translate(0, 0.5, 0); W.wall.position.y = 2;
    // vegetation + rocks on banks
    for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 160, z = (r() < 0.5 ? -1 : 1) * (12 + r() * 50); W.place(r() < 0.5 ? 'shrub_03' : 'shrub_04', x, z, 1 + r() * 1.5, r() * 6, BK); }
    [[-30, -16], [24, 18], [-60, 20], [50, -24]].forEach(([x, z]) => W.place('dead_tree_trunk_02', x, z, 2.2, r() * 6, BK));
    for (let i = 0; i < 25; i++) W.place('rock_07', (r() < 0.5 ? -1 : 1) * (45 + r() * 90), (r() - 0.5) * 16, 0.3 + r() * 0.5, r() * 6, BED);
    // flood water
    const wm = W.waterM('#7a5a3a', 0.92, 1); W.flood = bx(-150, 150, BED, BED + 1, -10, 10, wm); W.flood.geometry.translate(0, -0.5, 0);
    W.wUp = bx(-150, -0.6, 0, 1, -10, 10, W.waterM('#7a5a3a', 0.92, 1)); W.wUp.geometry.translate(0, -0.5, 0);
    W.wDn = bx(0.6, 150, BED, BED + 0.6, -10, 10, W.waterM('#7a5a3a', 0.92, 1));
    W.spill = W.stream(9, 3.4, '#a88a6a', 0.45); W.spill.scale.set(1, 1, 0.12); W.spill.position.set(0.8, TOP + 0.6, 0); W.add(W.spill); W.spill.rotation.y = Math.PI / 2;
    W.fl = [-6, -2, 2, 6].map(z => W.add(W.flow([[-60, BED + 1.1, z], [0, BED + 1.1, z], [60, BED + 1.1, z]], '#f0e0c8', 0.08, 12)));
    // rain
    const rp = []; for (let i = 0; i < 2500; i++) { const x = (r() - 0.5) * 80, y = r() * 30, z = (r() - 0.5) * 60; rp.push(x, y, z, x + 0.1, y - 0.8, z); } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
    W.rainL = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xc8d4e0, transparent: true, opacity: 0.45 })); W.rainL.frustumCulled = false; W.add(W.rainL);
    // sun + evaporation arrows (section)
    W.sun = W.sph(3, new THREE.MeshBasicMaterial({ color: 0xffe07a }), -14, 26, -14); W.add(W.sun);
    W.evap = [-12, -8, -4].map(x => W.add(W.flow([[x - 6, 22, -4], [x, TOP + 0.3, 0], [x + 4, 16, 3]], '#ffb84a', 0.12, 5)));
    // pipe + pump
    W.pipe = W.add(W.tube([[-4, 2.7, -6], [3, 2.7, -6], [6, 2.7, -9.4], [6, BK + 0.15, -9.9], [6, BK + 0.15, -12.4]], 0.14, W.mat.steel, 0.02));
    W.pump = new THREE.Group(); W.pump.position.set(...PUMP); W.add(W.pump); const pm = W.pbr('rusty_metal_02', { rep: 1, tint: '#5a7a9a' });
    W.pump.add(W.box(1.2, 0.2, 1.2, W.pbr('dirty_concrete', { rep: 1 }), 0, 0.1, 0, 0.02)); W.pump.add(W.cyl(0.18, 0.2, 1.5, pm, 0, 0.95, 0, 20)); 
    W.spout = W.cyl(0.06, 0.06, 0.5, pm, 0.3, 1.2, 0, 10); W.spout.rotation.z = Math.PI / 2; W.pump.add(W.spout);
    W.handle = new THREE.Group(); W.handle.position.set(0, 1.75, 0); W.pump.add(W.handle); W.handle.add(W.box(1.4, 0.07, 0.07, pm, -0.55, 0, 0, 0.02));
    W.jet = W.stream(0.05, 0.75, '#8ac8ff', 0.6); W.jet.position.set(0.55, 1.2, 0); W.pump.add(W.jet);
    W.bucket = W.place('wooden_bucket_02', PUMP[0] + 0.55, PUMP[2], 1, 0, BK + 0.2);
    // grains lab
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB; const gm = new THREE.MeshStandardMaterial({ color: 0xd8b07a, roughness: 0.8 });
    const gi = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.4, 1), gm, 260); gi.frustumCulled = false; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    for (let i = 0; i < 260; i++) { const s = 0.7 + r() * 0.6; sc.set(s, s * (0.7 + r() * 0.4), s); q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)); m4.compose(new THREE.Vector3((r() - 0.5) * 8, (r() - 0.5) * 8, (r() - 0.5) * 2), q, sc); gi.setMatrixAt(i, m4); } LB.add(gi);
    W.labW = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1, 2.2), new THREE.MeshBasicMaterial({ color: 0x3a8ae8, transparent: true, opacity: 0.55, depthWrite: false })); W.labW.geometry.translate(0, 0.5, 0); W.labW.position.y = -4.2; LB.add(W.labW);
    W.drops = [-2.5, 0, 2.5].map(x => W.add(W.flow([[V[0] + x, V[1] + 6, V[2] + 1.3], [V[0] + x + 0.5, V[1] + 2, V[2] + 1.3], [V[0] + x - 0.4, V[1] - 2, V[2] + 1.3]], '#7ac8ff', 0.08, 5)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, sec = !!s.sec;
    W.lab.visible = xr; W.near.visible = !sec;
    // trench + wall
    const dk = sm(pr(t, LS[4] + 0.3, LS[4] + 2.6)); W.fillS.visible = dk < 1; W.fillS.scale.y = Math.max(0.01, 1 - dk); W.fillS.position.y = 2 + (BED - 2) * (1 - dk) / 2;
    const wk = sm(pr(t, LS[5] + 0.2, LS[6] - 0.6)); W.wall.visible = wk > 0; W.wall.scale.y = Math.max(0.01, (TOP + 0.3 - 2) * wk);
    // sand build-up
    const sk = sm(pr(t, LS[6] + 1, LS[8] - 0.5)); W.up.scale.y = Math.max(0.01, (TOP - BED) * sk); W.up.visible = sk > 0.005;
    W.upM.opacity = W.bedM.opacity = sec ? 0.3 : 1; W.upM.depthWrite = W.bedM.depthWrite = !sec;
    const sTop = BED + (TOP - BED) * sk;
    // water inside sand (section only)
    const wl = t < LS[8] ? 0 : 2.05 + (sTop - 0.4 - 2.05) * sm(pr(t, LS[8], LS[9])); W.wIn.visible = sec && wl > 2.1; W.wIn.scale.y = Math.max(0.01, wl - 2.05);
    W.secSand.visible = false;
    // floods
    const f1 = t > LS[1] && t < LS[2] + 0.5 ? Math.min(sm(pr(t, LS[1] + 0.2, LS[1] + 1.2)), 1 - sm(pr(t, Wt('gone', 1) - 0.3, Wt('gone', 1) + 0.9))) : 0;
    W.flood.visible = f1 > 0.01; W.flood.scale.y = Math.max(0.01, 1.1 * f1);
    const storm = t > LS[6] && t < LS[8] - 0.3, f2 = storm ? Math.min(sm(pr(t, LS[6], LS[6] + 1)), 1 - sm(pr(t, LS[8] - 1.3, LS[8] - 0.3))) : 0;
    W.wUp.visible = f2 > 0.01; W.wUp.position.y = 2; W.wUp.scale.y = Math.max(0.01, lerp(BED, TOP + 0.4, f2) - 2);
    W.wDn.visible = f2 > 0.01; W.wDn.scale.y = Math.max(0.01, f2); W.spill.visible = f2 > 0.3;
    W.fl.forEach(f => { f.visible = false; f.userData.speed = 8; f.position.y = f2 > 0.4 ? TOP - BED + 0.2 : f1 - 1; });
    // rain
    const rOn = storm && !xr; W.rainL.visible = rOn; if (rOn) { W.rainL.position.y = -((t * 22) % 30); }
    // sun / evaporation
    W.sun.visible = W.evap[0].visible = sec && t > LS[9]; W.evap.forEach(f => { f.visible = sec && t > LS[9] + 0.4 && t < LS[10]; f.userData.speed = 3; });
    // pipe + pump
    W.pipe.visible = t > LS[10] + 0.2; const pk = sm(pr(t, LS[10] + 0.2, LS[10] + 1.8)); W.pipe.geometry.setDrawRange(0, Math.floor(W.pipe.geometry.index.count * pk / 6) * 6);
    W.pump.visible = t > Wt('pump', 10) - 0.2; W.pump.position.y = PUMP[1] + 2 * (1 - eo(pr(t, Wt('pump', 10) - 0.2, Wt('pump', 10) + 0.6)));
    const pumping = t > LS[11] + 0.3; W.handle.rotation.z = pumping ? 0.35 * Math.sin((t - LS[11]) * 5) : 0.2; W.jet.visible = pumping && Math.sin((t - LS[11]) * 5) < 0.4; W.bucket.visible = t > LS[11] - 0.2;
    W.drops.forEach(f => { f.visible = xr; f.userData.speed = 2; }); W.labW.scale.y = Math.max(0.01, 8.4 * sm(pr(t, Wt('soaks', 8), LS[9] - 0.2)));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [34, 17, 26], cam2: [28, 16, 22], look: [-4, 4, 0], fov: 56, shadow: 60, focus: [0, 4, 0] });
    sh(L(1), L(2), { cam: [22, 15, 26], cam2: [18, 14, 24], look: [-8, 4.5, 0], fov: 56, shadow: 60, focus: [0, 4.5, 0] });
    const a2 = [-3, BED, 3], l2 = [-30, 5, -2], c2 = rob(a2, l2, 7, 2);
    sh(L(2), L(3), { cam: c2, cam2: [c2[0] + 0.5, c2[1], c2[2] + 0.5], look: [-20, 5, -2], fov: 54, shadow: 30, focus: a2, robot: { at: a2, ry: face(a2, c2), anim: 'Idle' } });
    sh(L(3), L(4), { cam: [10, 7, 26], cam2: [8, 6.6, 24], look: [-2, 3, 0], fov: 54, shadow: 40, focus: [0, 2.5, 0], sec: true });
    sh(L(4), L(5), { cam: [9, 11, 12], cam2: [8, 10, 10], look: [0, 3, 0], fov: 54, shadow: 40, focus: [0, 3, 0] });
    sh(L(5), L(6), { cam: [12, 9, 16], cam2: [10, 8.5, 14], look: [0, 4.5, 0], fov: 54, shadow: 40, focus: [0, 4.5, 0] });
    sh(L(6), L(7), { cam: [22, 15, 22], cam2: [18, 14, 20], look: [-4, 6, 0], fov: 56, shadow: 50, focus: [0, 6, 0] });
    sh(L(7), L(8), { cam: [12, 10, 18], cam2: [14, 11, 16], look: [-6, 6, 0], fov: 56, shadow: 50, focus: [0, 6, 0], sec: true });
    sh(L(8), L(9), { cam: [V[0], V[1] + 0.5, V[2] + 12], cam2: [V[0] + 0.6, V[1] + 0.3, V[2] + 11], look: [V[0], V[1], V[2]], fov: 50, shadow: 20, focus: [V[0], V[1], V[2] + 1], xray: true });
    sh(L(9), L(10), { cam: [-6, 11, 30], cam2: [-5, 10.5, 28], look: [-8, 9, 0], fov: 58, shadow: 50, focus: [-6, 5, 0], sec: true });
    sh(L(10), L(11), { cam: [16, 11, 8], cam2: [15, 10.5, 6], look: [2, 6, -8], fov: 56, shadow: 40, focus: [4, 6, -8] });
    const a11 = [PUMP[0] - 1.3, BK, PUMP[2] + 0.4];
    sh(L(11), L(12), { cam: [PUMP[0] + 3, BK + 2.2, PUMP[2] + 5], cam2: [PUMP[0] + 2.5, BK + 2, PUMP[2] + 4.4], look: [PUMP[0] - 0.4, BK + 1, PUMP[2]], fov: 52, shadow: 20, focus: [PUMP[0], BK + 1, PUMP[2]], robot: { at: a11, ry: face(a11, PUMP), anim: 'Idle' } });
    const aF = [PUMP[0] - 1.2, BK, PUMP[2] + 1.6], lF = [-6, 5, 0], cF = rob(aF, lF, 8, 2.2);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 0.5, cF[1] + 0.2, cF[2] - 0.4], look: [-6, 5.5, 0], fov: 56, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['dry', 0, 'DRY MOST OF THE YEAR', 'p'], ['gone', 1, 'RAIN RUSHES PAST... GONE', 'p'], ['keep', 2, 'KEEP IT FOR THE DRY SEASON', 'n'], ['rock', 3, 'SOLID ROCK BELOW', 'n'], ['trench', 4, 'TRENCH DOWN TO ROCK', 'n'],
    ['concrete', 5, 'CONCRETE WALL', 'n'], ['sand', 6, 'RAIN BRINGS SAND', 'n'], ['buried', 7, 'WALL BURIED IN SAND', 'ok'], ['grains', 8, 'WATER BETWEEN THE GRAINS', 'ok'], ['evaporate', 9, 'NO EVAPORATION, STAYS CLEAN', 'ok'],
    ['pump', 10, 'PIPE + HAND PUMP', 'n'], ['still', 11, 'STILL WATER TO PUMP', 'ok'], ['dam', 12, 'SAND DAM', 'ok']],
  pins: [],
}, AS);
