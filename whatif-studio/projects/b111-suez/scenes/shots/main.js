// Suez Canal — desert land (top y=3) either side of a canal along z (x -6..6), north sea z<-110, south sea z>110, sea level y=2.2.
// Bitter lake basin around z 20..60. Dig fill shrinks north->south, dredger, stone banks, flood, convoys, bypass lane at x=+22 (z -70..-10).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, ship } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'farmland_overcast'], tex: ['coast_sand_01', 'dry_ground_01', 'rock_wall_10', 'stone_wall'], mod: ['rock_07', 'boulder_01'] });
const SEA = 2.2, LZ = [20, 60];

reel({
  env: { hdri: 'goegap', sunI: 3.4, envI: 1.0, skyRadius: 420, skyHeight: 14 }, ground: { tex: 'coast_sand_01', rep: 30, radius: 900, tint: '#c8ae84' },
  build(W) {
    const r = rngf(111), sand = flat(W.pbr('coast_sand_01', { rep: 40, tint: '#d8bc8c' })), fillM = flat(W.pbr('dry_ground_01', { rep: 20, tint: '#c09a6a' })), stone = W.pbr('stone_wall', { rep: 3, tint: '#b8aa90' });
    // land blocks (gap for canal, wider gap at the lake)
    const land = (x0, x1, z0, z1) => W.add(W.box(x1 - x0, 3, z1 - z0, sand, (x0 + x1) / 2, 1.5, (z0 + z1) / 2, 0.2));
    land(-600, -6, -110, LZ[0]); land(-600, -6, LZ[1], 110); land(6, 600, LZ[1], 110);
    land(6, 16, -110, LZ[0]); land(28, 600, -110, LZ[0]); land(16, 28, -110, -70); land(16, 28, -10, LZ[0]);
    land(-600, -34, LZ[0], LZ[1]); land(34, 600, LZ[0], LZ[1]);
    // bypass lane cut (x 16..28, z -70..-10) in the east block -> separate fill that disappears on line 10
    W.byFill = W.add(W.box(12, 3.02, 60, sand, 22, 1.51, -40, 0.05));
    // lake basin: low water before flooding, rises to sea level
    W.lake = W.add(W.pool(68, LZ[1] - LZ[0], '#3f8a8a', 0.9, 8)); W.lake.position.set(0, 0.8, (LZ[0] + LZ[1]) / 2);
    W.salt = W.add(W.box(66, 0.5, LZ[1] - LZ[0] - 2, M(0xe8e2d4, 0.9), 0, 0.25, (LZ[0] + LZ[1]) / 2, 0.1));
    // seas
    [-1, 1].forEach(s => { const p = W.add(W.pool(1800, 700, '#2f6f8a', 0.93, 30)); p.position.set(0, SEA, s * 460); });
    // canal fill (the sand still to dig), two parts: north of lake and south of lake; scaled along z
    W.fillN = W.add(W.box(12, 3.0, 130, fillM, 0, 1.5, -45, 0.05)); W.fillN.geometry.translate(0, 0, 65); W.fillN.position.z = -110;
    W.fillS = W.add(W.box(12, 3.0, 50, fillM, 0, 1.5, 60, 0.05)); W.fillS.geometry.translate(0, 0, 25); W.fillS.position.z = 60;
    // canal water (grows north->south), bypass water
    W.cw = W.add(W.pool(12, 220, '#2f7a8e', 0.92, 10)); W.cw.geometry.translate(0, -110, 0); W.cw.position.set(0, SEA, -110);
    W.bw = W.add(W.pool(12, 60, '#2f7a8e', 0.92, 10)); W.bw.position.set(22, SEA, -40);
    // stone banks
    W.banks = []; [-1, 1].forEach(s => { for (let i = 0; i < 11; i++) { const z = -105 + i * 20; if (z > LZ[0] - 8 && z < LZ[1] + 8) continue; const b = W.box(1.2, 3.2, 20, stone, s * 5.6, 1.6, z, 0.2); b.rotation.z = s * 0.35; W.add(b); W.banks.push(b); } });
    // spoil heaps along banks (grow while digging)
    W.heaps = []; for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, z = -104 + Math.floor(i / 2) * 18; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, 6.3, 0, 1.6), sand); h.scale.set(5, 1.2, 7); h.position.set(s > 0 ? 38 : -24, 3, z); h.receiveShadow = h.castShadow = true; W.add(h); h.userData.z = z; W.heaps.push(h); }
    // dredger: hull + inclined bucket ladder
    W.dr = new THREE.Group(); W.add(W.dr); W.dr.add(W.box(14, 1.6, 6, M(0x6a4a2a, 0.7), 0, 0.3, 0, 0.1)); W.dr.add(W.box(3, 3, 3, W.mat.white, -4, 2.4, 0, 0.05)); W.dr.add(W.cyl(0.4, 0.4, 3, W.mat.black, -4, 5, 0, 12));
    W.ladder = new THREE.Group(); W.ladder.position.set(4, 1.2, 0); W.ladder.rotation.z = -0.7; W.dr.add(W.ladder); W.ladder.add(W.box(9, 0.5, 1.2, W.mat.rust, 3.5, 0, 0, 0.05));
    W.buckets = [...Array(8)].map((_, i) => { const b = W.box(0.9, 0.7, 1.3, W.mat.dark, i, 0.5, 0, 0.05); W.ladder.add(b); return b; });
    W.drSmoke = W.smoke(0, 0, 0, 1.2, 10, 0x6a6560, 3);
    // diggers (worker crowd) = robot + small shovels of sand puffs
    W.puffs = [...Array(6)].map((_, i) => W.smoke(0, 0, 0, 0.9, 8, 0xc8a87a, 20 + i));
    // ships
    W.conv = [...Array(8)].map((_, i) => { const s = ship(W, { len: 30, seed: 7 + i * 3, hull: [0x20324a, 0x3a2a22, 0x2a3a2a, 0x403a52][i % 4] }); s.scale.setScalar(0.5); W.add(s); return s; });
    W.big = ship(W, { len: 30, seed: 3 }); W.big.scale.setScalar(0.5); W.add(W.big);
    // long way round arrow + shortcut arrow + length arrow
    W.around = W.add(W.flow([[0, 10, -130], [-150, 20, -190], [-260, 24, 0], [-150, 20, 190], [0, 10, 130]], '#ff8a3a', 2.6, 14));
    W.cut = W.add(W.flow([[0, 9, -150], [0, 9, 0], [0, 9, 150]], '#7adf7a', 1.2, 10));
    W.len = W.add(W.flow([[-9, 6, -108], [-9, 6, 108]], '#ffd24a', 0.7, 10));
    for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1; W.place(i % 3 ? 'rock_07' : 'boulder_01', s * (20 + r() * 120), -100 + r() * 200, 1 + r() * 2.5, r() * 6, 3); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    fl(W.around, t < LS[1] + 0.2, 10); fl(W.len, t > LS[2] && t < LS[3], 8); fl(W.cut, t > LS[11] - 0.2 && t < LS[12], 10);
    // digging line 4..8: north fill shrinks from z=-110 toward lake, south fill from z=60 to 110
    const dk = sm(pr(t, LS[4] + 0.3, LS[8] - 0.5)); W.fillN.scale.z = Math.max(0.001, 1 - dk); W.fillN.position.z = -110 + 130 * dk; W.fillN.visible = dk < 0.999;
    W.fillS.scale.z = Math.max(0.001, 1 - dk); W.fillS.position.z = 60 + 50 * dk; W.fillS.visible = dk < 0.999;
    W.heaps.forEach(h => { const k = sm(pr(t, LS[4] + 0.3 + (h.userData.z + 104) / 208 * 6, LS[4] + 2 + (h.userData.z + 104) / 208 * 6)); h.visible = k > 0.01; h.scale.set(5, 1.2 * k + 0.01, 7); });
    const front = -110 + 130 * dk; W.puffs.forEach((p, i) => { p.position.set(-4 + i * 1.6, 1, front + 2); p.userData.update(t, t > LS[4] && t < LS[5] ? 1 : 0, 3); });
    // dredger works in the flooded north section during line 5
    const drOn = t > LS[5] - 0.2 && t < LS[6]; W.dr.visible = drOn; W.dr.position.set(0, 1.5, lerp(-100, -80, pr(t, LS[5], LS[6]))); W.dr.rotation.y = Math.PI / 2; W.dr.scale.setScalar(0.55);
    W.buckets.forEach((b, i) => { b.position.x = ((i + t * 1.5) % 8); }); W.drSmoke.position.set(W.dr.position.x, 4.4, W.dr.position.z - 2.2); W.drSmoke.userData.update(t, drOn ? 1 : 0, 6);
    // water: north section partly flooded during dredging, full flood from line 8
    const fk = sm(pr(t, LS[8], LS[9] - 0.3)); const wl = t < LS[5] - 0.2 ? 0 : t < LS[8] ? 30 : 30 + 190 * fk; W.cw.visible = wl > 0.5; W.cw.scale.y = Math.max(0.001, wl / 220); W.cw.position.y = t < LS[8] ? 1.5 : SEA;
    W.lake.position.y = lerp(0.8, SEA, sm(pr(t, LS[8] + 1, LS[9]))); W.salt.visible = t < LS[8] + 2;
    W.banks.forEach((b, i) => { const k = eo(pr(t, LS[7] + i * 0.12, LS[7] + 0.6 + i * 0.12)); b.visible = k > 0.01; b.position.y = 1.6 - (1 - k) * 4; });
    // bypass lane
    const bk = pr(t, LS[10], LS[10] + 1.5); W.byFill.visible = bk < 0.99; W.byFill.scale.z = Math.max(0.001, 1 - bk); W.bw.visible = bk > 0.98;
    // ships
    const sea = (s, x, y, z, ry) => { s.position.set(x, y, z); s.rotation.y = ry; };
    W.big.visible = t < LS[1] + 0.2 || (t > LS[11] - 0.2);
    if (t < LS[1] + 0.2) sea(W.big, -40, SEA, -180, Math.PI); else { const z = lerp(-150, 200, pr(t, LS[11] - 0.2, C.DUR)); sea(W.big, 0, SEA, z, -Math.PI / 2); }
    const conv = t > LS[9] - 0.2 && t < LS[11] - 0.2, t9 = t - LS[9];
    W.conv.forEach((s, i) => { s.visible = conv; const j = i % 4;
      if (i < 4) sea(s, 0, SEA, -100 + t9 * 7 - j * 14, -Math.PI / 2);
      else if (t < LS[10] + 1.5) { s.position.set(-16 + j * 10, SEA, 40); s.rotation.y = 0.35; }
      else sea(s, 22, SEA, -14 - (t - LS[10] - 1.5) * 7 - j * 14, Math.PI / 2); if (i >= 4 && t > LS[10] + 1.5 && s.position.z < -68) s.visible = false; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [110, 140, 150], cam2: [104, 134, 140], look: [-70, 0, 20], fov: 56, shadow: 300, focus: [0, 0, 0] });
    const a1 = [12, 3, -20], l1 = [0, 2, 60], c1 = rob(a1, l1, 8, 2.4);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 1, c1[1] + 0.3, c1[2] - 0.5], look: [0, 3, 30], fov: 56, shadow: 40, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [-80, 90, -160], cam2: [-70, 86, -146], look: [0, 0, 0], fov: 54, shadow: 250, focus: [0, 0, 0] });
    sh(L(3), L(4), { cam: [-60, 30, -160], cam2: [-50, 28, -150], look: [0, 2, -110], fov: 54, shadow: 120, focus: [0, 2, -110] });
    sh(L(4), L(5), { cam: [30, 20, -120], cam2: [34, 24, -100], look: [0, 2, -70], look2: [0, 2, -50], fov: 56, shadow: 80, focus: [0, 2, -70] });
    sh(L(5), L(6), { cam: [16, 8, -108], cam2: [15, 8, -98], look: [0, 1.5, -88], fov: 54, shadow: 40, focus: [0, 1.5, -90] });
    sh(L(6), L(7), { cam: [60, 60, -10], cam2: [64, 56, 0], look: [0, 0, 40], fov: 56, shadow: 120, focus: [0, 0, 40] });
    sh(L(7), L(8), { cam: [14, 9, -60], cam2: [13, 8.5, -56], look: [0, 2, -40], fov: 54, shadow: 40, focus: [0, 2, -42] });
    sh(L(8), L(9), { cam: [24, 36, -150], cam2: [20, 40, -136], look: [0, 0, -40], look2: [0, 0, 20], fov: 56, shadow: 150, focus: [0, 0, -50] });
    sh(L(9), L(10), { cam: [70, 60, 90], cam2: [64, 56, 80], look: [0, 0, 20], fov: 56, shadow: 150, focus: [0, 0, 20] });
    sh(L(10), L(11), { cam: [70, 50, -10], cam2: [64, 48, -16], look: [10, 0, -40], fov: 56, shadow: 120, focus: [10, 0, -40] });
    sh(L(11), L(12), { cam: [110, 140, 150], cam2: [104, 134, 140], look: [-60, 0, 20], fov: 56, shadow: 300, focus: [0, 0, 0] });
    const aF = [12, 3, -14], lF = [0, 2, 20], cF = rob(aF, lF, 8, 2.4);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 1.5, cF[1] + 0.8, cF[2] - 1], look: [0, 3, 10], fov: 56, shadow: 60, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['around', 0, 'ALL THE WAY AROUND AFRICA', 'p'], ['shortcut', 1, 'A SHORTCUT?', 'n'], ['two', 2, '~200 KM OF DESERT', 'n'], ['locks', 3, 'SAME SEA LEVEL: NO LOCKS', 'ok'], ['dig', 4, 'DIGGING THE TRENCH', 'n'],
    ['dredgers', 5, 'DREDGERS SCOOP UNDERWATER', 'n'], ['lakes', 6, 'THROUGH TWO SALTY LAKES', 'ok'], ['stone', 7, 'STONE BANKS', 'n'], ['sea', 8, 'LET THE SEA IN', 'ok'], ['convoy', 9, 'CONVOYS: NORTH AND SOUTH', 'n'],
    ['second', 10, 'A SECOND LANE', 'ok'], ['seven', 11, '~7,000 KM SAVED', 'ok'], ['suez', 12, 'SUEZ CANAL', 'ok']],
  pins: [],
}, AS);
