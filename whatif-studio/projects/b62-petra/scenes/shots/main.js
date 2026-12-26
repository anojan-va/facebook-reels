// Petra — photoreal Three.js build reel. Cliff face at z=0 facing +z; plaza x[-20,20] z[0,45]; the Siq (narrow winding canyon) runs from
// z=45 to z=140, centre c(z), gap 4.4 m, walls ~50 m. Treasury-style facade carved top-down (an uncarved rock "cover" shrinks downward).
// Dam + diversion tunnel at the Siq entrance (z~142), water channel + clay pipe along the left Siq wall, settling basins, cistern, garden fountain.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['rock_wall_10', 'sandstone_blocks_08', 'dry_ground_rocks', 'clay_plaster', 'coast_sand_01'], mod: ['shrub_03', 'shrub_04', 'boulder_01', 'rock_09', 'potted_plant_02'] });
const c = z => z < 45 ? 0 : 6 * Math.sin((z - 45) * 0.045), FH = 36, cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'goegap', sunI: 3.8, envI: 1.5 }, ground: { tex: 'dry_ground_rocks', rep: 3, radius: 220, tint: '#c8a080' },
  build(W) {
    const r = rngf(62);
    const rock = W.pbr('rock_wall_10', { rep: 0.05, tint: '#f0b898' }), rockF = W.pbr('rock_wall_10', { rep: 0.12, tint: '#f8c8a8' }), sand = W.pbr('sandstone_blocks_08', { rep: 1, tint: '#d8a080' }), clay = W.pbr('clay_plaster', { rep: 1, tint: '#b8643a' });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a100c, roughness: 1 });
    // massif around the plaza
    W.add(W.box(120, 70, 40, rock, 0, 35, -20, 0.05)); W.add(W.box(40, 60, 45, rock, -40, 30, 22.5, 0.05)); W.add(W.box(40, 60, 45, rock, 40, 30, 22.5, 0.05));
    W.add(W.box(60, 60, 30, rock, -32.2, 30, 60, 0.05)); W.add(W.box(60, 60, 30, rock, 32.2, 30, 60, 0.05));
    // the Siq walls (segments following c(z)), 18 m thick
    W.siqL = []; for (let z = 45; z < 142; z += 4) { const zc = z + 2, dx = (c(z + 4) - c(z)) / 4, a = Math.atan(dx), h = 56;
      [-1, 1].forEach(s => { const m = W.box(18, h, 4.6, rock, c(zc) + s * (2.2 + 9), h / 2, zc, 0.05); m.rotation.y = -a; W.add(m); }); }
    // the facade (Treasury style)
    const F = W.F = new THREE.Group(); W.add(F); const fac = (m) => { F.add(m); return m; };
    fac(W.box(26, FH, 0.6, rockF, 0, FH / 2, 0.1, 0.02));
    [-9, -5.4, -1.8, 1.8, 5.4, 9].forEach(x => { fac(W.cyl(0.55, 0.6, 11.4, rockF, x, 6.2, 1.5, 20)); fac(W.box(1.5, 0.6, 1.5, rockF, x, 0.3, 1.5, 0.01)); fac(W.box(1.5, 0.8, 1.5, rockF, x, 12.2, 1.5, 0.01)); });
    fac(W.box(21.5, 1.6, 2.2, rockF, 0, 13.4, 1.4, 0.01)); const ps = new THREE.Shape(); ps.moveTo(-6, 0); ps.lineTo(6, 0); ps.lineTo(0, 3.4); ps.closePath(); const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(ps, { depth: 1.4, bevelEnabled: false }), rockF); ped.position.set(0, 14.2, 0.9); ped.castShadow = true; fac(ped);
    fac(W.box(4, 8, 0.5, dark, 0, 4, 0.45, 0.01)); [-6.5, 6.5].forEach(x => fac(W.box(1.8, 3.2, 0.4, dark, x, 4.5, 0.5, 0.01)));
    fac(W.box(24, 1.2, 2.0, rockF, 0, 18.4, 1.2, 0.01));
    fac(W.cyl(3.0, 3.0, 9.5, rockF, 0, 23.8, 1.0, 28)); [-2.6, -0.9, 0.9, 2.6].forEach(x => fac(W.cyl(0.4, 0.42, 9, rockF, x, 23.6, 1.0 + Math.sqrt(Math.max(0, 11.6 - x * x)), 16)));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 3.2, 28), rockF); roof.position.set(0, 30.2, 1.0); roof.castShadow = true; fac(roof); fac(W.sph(0.9, rockF, 0, 32.3, 1.0)); fac(W.cyl(0.35, 0.5, 1.4, rockF, 0, 33.3, 1.0, 12));
    [-1, 1].forEach(s => { [7.2, 10.6].forEach(x => fac(W.cyl(0.4, 0.42, 9, rockF, s * x, 23.6, 1.3, 16))); fac(W.box(5.4, 1.1, 1.8, rockF, s * 8.9, 28.6, 1.3, 0.01)); const hs = new THREE.Shape(); hs.moveTo(0, 0); hs.lineTo(s * 2.7, 0); hs.lineTo(0, 1.8); hs.closePath(); const h = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 1.2, bevelEnabled: false }), rockF); h.position.set(s * 6.2, 29.15, 0.7); fac(h); fac(W.box(1.4, 2.6, 0.4, dark, s * 8.9, 23, 0.4, 0.01)); });
    // statues (simple figures) between lower columns
    [-7.2, -3.6, 3.6, 7.2].forEach(x => { const g = new THREE.Group(); g.position.set(x, 1.4, 0.7); g.add(W.cyl(0.35, 0.45, 2.6, rockF, 0, 1.3, 0, 10), W.sph(0.32, rockF, 0, 2.9, 0)); fac(g); });
    // uncarved rock cover + dust
    W.cover = W.box(27, 1, 4, rock, 0, 0.5, 1.6, 0.05); W.add(W.cover);
    W.dust = [...Array(40)].map(() => { const m = W.sph(0.07, new THREE.MeshStandardMaterial({ color: 0xe8c8a8, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0, 0); m.userData = { x: -12 + r() * 24, ph: r() }; return W.add(m); });
    // small tombs on the side cliffs
    W.tombs = []; [[-20, 14], [-20, 30], [20, 10], [20, 26], [20, 38], [-20, 40]].forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; W.add(g); const w = 5 + (i % 2) * 2, h = 8 + (i % 3) * 3; g.add(W.box(w, h, 0.5, rockF, 0, h / 2, 0.2, 0.02), W.box(1.6, 3, 0.4, dark, 0, 1.5, 0.35, 0.01), W.box(w + 0.6, 0.6, 0.8, rockF, 0, h - 1.5, 0.5, 0.01)); for (let k = 0; k < 4; k++) g.add(W.box(0.8, 1 + k * 0.2, 0.6, rockF, -w / 2 + 0.6 + k * (w - 1.2) / 3, h + 0.5, 0.3, 0.01)); W.tombs.push(g); });
    // flood water in the Siq + flows
    W.flood = new THREE.Group(); W.add(W.flood); const fm = W.waterM('#8a6a48', 0.9, 2); for (let z = 30; z < 160; z += 4) { const m = W.box(z < 45 ? 30 : 4.4, 0.1, 4.4, fm, c(z + 2), 0.6, z + 2, 0.002); m.rotation.y = -Math.atan((c(z + 4) - c(z)) / 4); W.flood.add(m); }
    W.floodF = [-1, 0, 1].map(dx => W.add(W.flow([...Array(30)].map((_, i) => { const z = 175 - i * 5; return [c(z) + dx, 0.8, z]; }), '#e8d8b8', 0.12, 14)));
    // dam + diversion tunnel at the entrance
    W.dam = W.add(W.box(24, 4, 2.5, sand, c(142) + 2, 2, 145, 0.02)); W.tunnel = W.group(W.box(30, 26, 20, rock, c(142) + 24, 13, 152, 0.05), W.box(0.2, 5, 4.2, dark, c(142) + 8.95, 2.5, 152, 0.01));
    W.divF = [-1, 0, 1].map(dx => W.add(W.flow([[c(170) + dx, 0.8, 175], [c(160) + dx, 0.8, 160], [c(150) + 3 + dx, 0.8, 149.5], [c(142) + 9.2, 1.2, 152 + dx]], '#e8d8b8', 0.12, 6)));
    // channel + clay pipe along the left wall, settling basins
    const pp = []; for (let z = 140; z >= 40; z -= 2) pp.push([c(z) - 2.0, 1.2, z]); pp.push([-6, 1.0, 34], [-2.2, 0.9, 24]);
    W.groove = W.add(W.tube(pp.map(([x, y, z]) => [x - 0.04, y, z]), 0.16, dark)); W.pipe = W.add(W.tube(pp, 0.1, clay)); W.pipeF = W.add(W.flow(pp.map(([x, y, z]) => [x + 0.12, y + 0.02, z]), '#8ad8ff', 0.05, 30));
    W.basins = [78, 100, 120].map(z => { const g = W.group(W.box(0.7, 0.45, 0.8, sand, c(z) - 1.95, 0.95, z, 0.01), W.box(0.6, 0.02, 0.7, W.waterM('#7a8a7a', 0.85, 1), c(z) - 1.95, 1.16, z, 0.002)); return g; });
    W.mud = [...Array(16)].map(() => { const m = W.sph(0.02, new THREE.MeshStandardMaterial({ color: 0x5a4028 }), 0, 0, 0); m.userData = { dx: (r() - 0.5) * 0.4, dz: (r() - 0.5) * 0.5, ph: r() }; return W.add(m); });
    // cistern on the left plaza wall with rain runnels
    W.cist = W.group(W.box(0.3, 2.6, 3.4, dark, -19.9, 1.4, 20, 0.01), W.box(0.6, 0.5, 4, sand, -19.7, 2.9, 20, 0.01));
    W.runF = [[-19.6, 22, 8], [-19.6, 18, 26], [-19.6, 26, 34]].map(([x, y, z]) => W.add(W.flow([[x, y, z], [x, y * 0.5, lerp(z, 20, 0.5)], [x, 3.0, 20]], '#8ad8ff', 0.08, 5)));
    W.rainA = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 4), new THREE.MeshBasicMaterial({ color: 0xc8d8e4, transparent: true, opacity: 0.45 }), 500); W.rainA.userData.p = [...Array(500)].map(() => [r() * 2 - 1, r() * 2 - 1, r()]); W.rainA.frustumCulled = false; W.add(W.rainA);
    // garden + fountain
    W.garden = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, x = Math.cos(a) * (7 + r() * 4), z = 24 + Math.sin(a) * (6 + r() * 3); W.garden.push(W.place(i % 3 ? 'shrub_04' : 'shrub_03', x, z, 1.4 + r() * 0.8, r() * 6)); }
    W.fount = W.group(W.cyl(2.2, 2.3, 0.7, sand, 0, 0.35, 24, 32), W.cyl(2.0, 2.0, 0.05, W.waterM('#5aa8c8', 0.8, 1), 0, 0.62, 24, 32), W.cyl(0.3, 0.4, 1.4, sand, 0, 1.0, 24, 12));
    W.jet = [...Array(30)].map(() => { const m = W.sph(0.05, new THREE.MeshStandardMaterial({ color: 0xc8e8ff, transparent: true, opacity: 0.7 }), 0, 0, 0); m.userData = { a: r() * 6.28, ph: r() }; return W.add(m); });
    for (let i = 0; i < 10; i++) W.place(i % 2 ? 'boulder_01' : 'rock_09', -16 + r() * 32, 3 + r() * 40, 0.4 + r() * 0.6, r() * 6);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // carving top-down
    const cut = FH * (1 - sm(pr(t, Wt('top', 3) - 0.6, LS[4] + 0.6))); W.cover.scale.y = Math.max(0.01, cut); W.cover.position.y = cut / 2; W.cover.visible = cut > 0.05;
    W.dust.forEach(m => { const u = m.userData, f = (t * 0.6 + u.ph) % 1; m.visible = cut > 0.5 && cut < FH - 0.2 && t > LS[2]; m.position.set(u.x + f * 0.5, cut + 0.2 - f * 2.5, 3.8 + f); m.scale.setScalar(1 + f * 2); });
    // flood
    const fOn = t < LS[1] - 0.3; W.flood.visible = fOn; W.floodF.forEach(f => fl(f, fOn, 4));
    W.dam.visible = t > LS[6] - 0.3; W.dam.scale.y = Math.max(0.02, eo(pr(t, LS[6] - 0.3, LS[6] + 1))); W.dam.position.y = 2 * W.dam.scale.y; W.divF.forEach(f => fl(f, t > Wt('tunnel', 6) && t < LS[7], 3));
    // channel + pipe
    const pOn = t > LS[7] - 0.3; W.groove.visible = pOn; W.pipe.visible = t > Wt('pipes', 7) - 0.5; fl(W.pipeF, t > Wt('pipes', 7), 2.5);
    W.basins.forEach(g => g.visible = t > LS[8] - 0.4); W.mud.forEach(m => { const u = m.userData, f = (t * 0.4 + u.ph) % 1; m.visible = t > LS[8] && t < LS[9]; m.position.set(c(78) - 1.95 + u.dx * 0.6, 1.15 - f * 0.35, 78 + u.dz * 0.6); });
    W.cist.visible = t > LS[9] - 0.4; W.runF.forEach(f => fl(f, t > LS[9] && t < LS[10], 2));
    const rn = (t > LS[9] && t < LS[10]) || t < LS[1] - 0.5; W.rainA.visible = rn; if (rn) { const m = new THREE.Matrix4(), cp = W.camera?.position || new THREE.Vector3(); W.rainA.userData.p.forEach(([a, b, ph], i) => { m.makeTranslation(cp.x + a * 14, cp.y + 14 - ((t * 1.1 + ph) % 1) * 22, cp.z + b * 14 - 8); W.rainA.setMatrixAt(i, m); }); W.rainA.instanceMatrix.needsUpdate = true; }
    // gardens + fountain
    const gOn = t > LS[10] - 0.3; W.garden.forEach(g => g && (g.visible = gOn)); W.fount.visible = gOn;
    W.jet.forEach(m => { const u = m.userData, f = (t * 0.8 + u.ph) % 1; m.visible = gOn; m.position.set(Math.cos(u.a) * f * 1.4, 1.7 + Math.sin(f * Math.PI) * 1.2, 24 + Math.sin(u.a) * f * 1.4); });
    W.tombs.forEach(g => g.visible = t > LS[10] - 0.3);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [c(95) + 0.6, 3.2, 95], cam2: [c(88) + 0.5, 3.0, 88], look: [c(70), 2.2, 70], fov: 54, shadow: 25, focus: [c(80), 1, 80] });
    sh(L(1), L(2), { cam: [6, 2.6, 30], cam2: [5.5, 2.5, 28], look: [0, 9, 0], fov: 52, shadow: 30, focus: [2.5, 1, 18], robot: { at: [2.5, 0, 18], ry: 0.4, anim: 'Idle' } });
    sh(L(2), L(4), { cam: [12, 13, 43], cam2: [10, 13.5, 41], look: [0, 18, 0], fov: 56, shadow: 50, focus: [0, 18, 0] });
    sh(L(4), L(5), { cam: [c(56) - 0.6, 3.0, 62], cam2: [c(50) - 0.5, 3.2, 54], look: [0, 15, 0], fov: 54, shadow: 50, focus: [0, 15, 0] });
    sh(L(5), L(6), { cam: [c(100) + 40, 120, 150], cam2: [c(95) + 36, 112, 140], look: [c(80), 0, 78], fov: 54, shadow: 80, focus: [c(80), 0, 80] });
    sh(L(6), L(7), { cam: [c(142) - 8, 10, 170], cam2: [c(142) - 6, 9, 166], look: [c(142) + 5, 2, 148], fov: 54, shadow: 40, focus: [c(142) + 3, 2, 146] });
    sh(L(7), L(8), { cam: [c(72) + 1.3, 1.9, 70], cam2: [c(74) + 1.2, 1.8, 72.5], look: [c(80) - 1.9, 1.2, 80], fov: 50, shadow: 8, focus: [c(78) - 1.9, 1.2, 78] });
    sh(L(8), L(9), { cam: [c(77) + 0.1, 1.9, 76.4], cam2: [c(77) + 0.0, 1.85, 76.7], look: [c(78) - 1.95, 1.05, 78.3], fov: 46, shadow: 3, focus: [c(78) - 1.95, 1.05, 78] });
    sh(L(9), L(10), { cam: [-8, 5, 32], cam2: [-9, 4.6, 30], look: [-20, 7, 19], fov: 52, shadow: 25, focus: [-20, 5, 20] });
    sh(L(10), L(11), { cam: [10, 6, 41], cam2: [9, 5.5, 39], look: [0, 2, 20], fov: 52, shadow: 30, focus: [0, 1, 24] });
    sh(L(11), L(12), { cam: [15, 18, 43], cam2: [13, 22, 42], look: [0, 12, 8], fov: 56, shadow: 60, focus: [0, 12, 8] });
    sh(L(12), D + 1, { cam: [9, 3.2, 42], cam2: [10, 3.8, 44], look: [1, 9, 8], fov: 54, shadow: 40, focus: [3, 1, 30], robot: { at: [3, 0, 30], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['rains', 0, 'ALMOST NO RAIN', 'p'], ['floods', 0, 'FLASH FLOODS', 'p'], ['rock', 1, 'A CITY IN THE ROCK', 'n'], ['sandstone', 2, 'SOFT SANDSTONE', 'n'], ['carves', 2, 'CARVE INWARDS', 'ok'], ['scaffolding', 3, 'TOP DOWN, NO SCAFFOLDING', 'ok'], ['cliff', 4, 'ONE SINGLE CLIFF', 'n'],
    ['siq', 5, 'THE SIQ', 'n'], ['dam', 6, 'DAM', 'n'], ['tunnel', 6, 'FLOODS SENT AWAY', 'ok'], ['pipes', 7, 'CHANNELS + CLAY PIPES', 'n'], ['clean', 8, 'SETTLING BASINS', 'ok'], ['cisterns', 9, 'RAIN INTO CISTERNS', 'n'], ['fountains', 10, 'GARDENS + FOUNTAINS', 'ok'], ['thousands', 11, 'TENS OF THOUSANDS LIVED HERE', 'n'], ['petra', 12, 'PETRA', 'ok']],
  pins: [],
}, AS);
