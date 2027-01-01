// Palm island + crescent breakwater. World map at 1:40 (palm crown centre PC, crescent radius CR around it, opening toward the trunk at +z).
// A true-scale (1 unit = 1 m) cut-away section of the breakwater sits out at sea at SP (shot flag cs): sand base, rock core, armour rocks, crane + GPS, a breaking wave.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough, ship } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['coast_sand_01', 'rocky_terrain_02', 'aerial_rocks_02', 'rock_wall_10', 'leafy_grass', 'dirty_concrete'], mod: ['boulder_01', 'shrub_03'] });
const PC = [0, 0, -15], CR = 88, SP = [0, 0, -205], A0 = 0.42, A1 = 2 * Math.PI - 0.42, NSEG = 70, GAPS = [12, 35, 58];

reel({
  env: { hdri: 'goegap', sunI: 3.4, envI: 1.0, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 20, radius: 310, tint: '#9a8a6a' },
  build(W) {
    if (W.ground) W.ground.position.y = -14;
    const r = rngf(136), sand = flat(W.pbr('coast_sand_01', { rep: 6, tint: '#e8d8b0' })), rockT = W.pbr('aerial_rocks_02', { rep: 3, tint: '#b8b0a0' }), coreT = W.pbr('rocky_terrain_02', { rep: 2, tint: '#a8a090' });
    W.sea = W.add(W.pool(600, 600, '#2a7a8a', 0.9, 60)); W.sea.position.y = 0; W.sea.userData.flowDir = [0.02, 0.04];
    // palm island
    W.palm = new THREE.Group(); W.add(W.palm); const trunk = W.box(12, 1.2, 90, sand, 0, 0.3, 40, 2); W.palm.add(trunk);
    for (let k = 0; k < 16; k++) { const a = Math.PI * 0.2 + k / 15 * Math.PI * 1.6, L = 44; const fr = W.box(3.6, 1.0, L, sand, PC[0] + Math.sin(a) * (L / 2 + 6), 0.25, PC[2] + Math.cos(a) * (L / 2 + 6), 1.2); fr.rotation.y = a; W.palm.add(fr);
      const gr = W.box(1.2, 1.1, L - 4, flat(W.pbr('leafy_grass', { rep: 4, tint: '#6a9a4a' })), PC[0] + Math.sin(a) * (L / 2 + 6), 0.3, PC[2] + Math.cos(a) * (L / 2 + 6), 0.4); gr.rotation.y = a; W.palm.add(gr); }
    W.palm.add(W.cyl(10, 11, 1.2, sand, PC[0], 0.3, PC[2], 32));
    W.mainland = W.add(W.box(600, 2, 120, sand, 0, 0.2, 150, 1));
    // crescent breakwater segments
    W.cres = []; for (let i = 0; i < NSEG; i++) { const a0 = lerp(A0, A1, i / NSEG), a1 = lerp(A0, A1, (i + 1) / NSEG); const p0 = [PC[0] + Math.sin(a0) * CR, 0, PC[2] + Math.cos(a0) * CR], p1 = [PC[0] + Math.sin(a1) * CR, 0, PC[2] + Math.cos(a1) * CR];
      const seg = W.line(p0, p1, 2.4, rockT); seg.scale.x = 1; seg.scale.z = 1; seg.position.y = 0.1; W.add(seg); W.cres.push(seg); }
    W.foamOut = W.add(W.flow([...Array(50)].map((_, k) => { const a = lerp(A0, A1, k / 49); return [PC[0] + Math.sin(a) * (CR + 3), 0.4, PC[2] + Math.cos(a) * (CR + 3)]; }), '#ffffff', 0.9, 20));
    W.stale = W.add(new THREE.Mesh(new THREE.CircleGeometry(CR - 2, 64), new THREE.MeshBasicMaterial({ color: 0x6a7a3a, transparent: true, opacity: 0, depthWrite: false }))); W.stale.rotation.x = -Math.PI / 2; W.stale.position.set(PC[0], 0.08, PC[2]);
    W.tideF = GAPS.map(gi => { const a = lerp(A0, A1, (gi + 0.5) / NSEG); return W.add(W.flow([[PC[0] + Math.sin(a) * (CR + 30), 0.5, PC[2] + Math.cos(a) * (CR + 30)], [PC[0] + Math.sin(a) * (CR - 30), 0.5, PC[2] + Math.cos(a) * (CR - 30)]], '#7ae0ff', 1.2, 4)); });
    W.storm = [...Array(8)].map((_, k) => { const a = Math.PI * 0.3 + k * 0.6; return W.add(W.flow([[PC[0] + Math.sin(a) * 110, 0.6, PC[2] + Math.cos(a) * 110], [PC[0] + Math.sin(a) * 52, 0.6, PC[2] + Math.cos(a) * 52]], '#ffffff', 1.4, 3)); });
    W.erode = W.smoke(PC[0], 0.5, PC[2] - 45, 10, 14, 0xd8c8a0, 31); W.add(W.erode);
    // ===== true-scale section at SP =====
    W.cs = new THREE.Group(); W.cs.position.set(...SP); W.add(W.cs); const Lx = 40;
    const ext = (pts, mat) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => s.lineTo(p[0], p[1])); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: Lx, bevelEnabled: false }); const m = new THREE.Mesh(g, mat); m.rotation.y = Math.PI / 2; m.position.x = -Lx / 2; m.castShadow = m.receiveShadow = true; return m; };
    // shape coords: (z, y) -> after rotation.y=+90deg, shape x maps to world -z; so use seaward = +shape x (world -z)
    W.csBed = W.box(Lx, 1, 140, W.pbr('coast_sand_01', { rep: 4, tint: '#a89878' }), 0, -12.5, 0, 0.1); W.cs.add(W.csBed);
    W.csWater = W.box(Lx, 12, 140, seeThrough(0x2a8aa8, 0.15), 0, -6, 0, 0.01); W.cs.add(W.csWater);
    W.base = ext([[38, -12], [-32, -12], [-18, -6], [24, -6]], W.pbr('coast_sand_01', { rep: 0.2, tint: '#d8c090' })); W.cs.add(W.base);
    W.core = ext([[22, -6], [-17, -6], [-5, 2.6], [8, 2.6]], coreT); W.cs.add(W.core);
    const rg = new THREE.DodecahedronGeometry(1, 0); const armorN = 420; W.armor = new THREE.InstancedMesh(rg, W.pbr('rock_wall_10', { rep: 0.5, tint: '#8a8a88' }), armorN); W.armor.castShadow = true; W.cs.add(W.armor);
    W.armorData = []; const dm = new THREE.Object3D(); for (let i = 0; i < armorN; i++) { const u = r(), x = -Lx / 2 + 1 + r() * (Lx - 2); const z = lerp(-34, -8, u), y = lerp(-9.5, 3.4, u); const s = 1.2 + r() * 0.9; W.armorData.push({ x, y, z, s, rx: r() * 3, ry: r() * 3, ord: 1 - u * 0.6 + r() * 0.2 }); }
    W.armorData.sort((a, b) => b.ord - a.ord); W.armorData.forEach((d, i) => d.i = i);
    W.smallRocks = new THREE.InstancedMesh(rg, coreT, 300); W.cs.add(W.smallRocks); for (let i = 0; i < 300; i++) { const u = r(); dm.position.set(-Lx / 2 + r() * Lx, lerp(-5.5, 2.8, u) + 0.2, -(lerp(-16, -5, u) + r() * lerp(38, 13, u))); dm.scale.setScalar(0.3 + r() * 0.3); dm.rotation.set(r() * 3, r() * 3, 0); dm.updateMatrix(); W.smallRocks.setMatrixAt(i, dm.matrix); }
    // hopper ship dumping sand, barge dumping core stone, crane barge + GPS
    W.hopper = ship(W, { len: 46, hull: 0x8a3a2a, boxes: false, seed: 8 }); W.hopper.rotation.y = 0; W.cs.add(W.hopper);
    W.sandF = [...Array(5)].map((_, k) => { const f = W.flow([[-8 + k * 4, 0, 10], [-8 + k * 4, -10, 4]], '#d8c090', 0.5, 3); W.cs.add(f); return f; });
    W.crane = new THREE.Group(); W.cs.add(W.crane); W.crane.position.set(0, 0, -44); W.crane.add(W.box(18, 2.4, 12, M(0x3a3a3a, 0.6, 0.3), 0, 0.6, 0, 0.2)); W.crane.add(W.box(3, 5, 3, M(0xd8a82a, 0.4, 0.3), 0, 4, 0, 0.1));
    W.boom = new THREE.Group(); W.boom.position.set(0, 6, 0); W.crane.add(W.boom); W.boom.add(W.line([0, 0, 0], [0, 14, 26], 0.5, M(0xd8a82a, 0.4, 0.3)));
    W.hookRock = new THREE.Mesh(rg, W.pbr('rock_wall_10', { rep: 0.5, tint: '#8a8a88' })); W.hookRock.scale.setScalar(2); W.cs.add(W.hookRock);
    W.hookLine = W.flow([[0, 20, -18], [0, 6, -18]], '#2a2a2a', 0.06, 0.1); W.cs.add(W.hookLine);
    W.sat = new THREE.Group(); W.cs.add(W.sat); W.sat.position.set(-10, 40, -30); W.sat.add(W.box(2, 2, 2, M(0xd8d8d8, 0.3, 0.8), 0, 0, 0, 0.1)); [-1, 1].forEach(s => W.sat.add(W.box(4, 0.1, 1.8, M(0x1a3a8a, 0.2, 0.6), s * 3.2, 0, 0, 0.02)));
    W.gps = W.flow([[-10, 40, -30], [0, 21, -18]], '#5aff9a', 0.12, 2); W.cs.add(W.gps);
    // wave
    W.wave = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, Lx, 20, 1), new THREE.MeshStandardMaterial({ color: 0x3a9ab0, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9 })); W.wave.rotation.z = Math.PI / 2; W.cs.add(W.wave);
    W.splash = W.smoke(0, 2, -24, 8, 18, 0xffffff, 33); W.cs.add(W.splash);
    W.waveF = [...Array(4)].map((_, k) => { const f = W.flow([[-15 + k * 10, 1.2, -70], [-15 + k * 10, 1.2, -30], [-15 + k * 10, 3, -24]], '#ffffff', 0.35, 2); W.cs.add(f); return f; });
    W.calmF = [...Array(4)].map((_, k) => { const f = W.flow([[-15 + k * 10, 0.6, 8], [-15 + k * 10, 0.6, 30]], '#9ae8ff', 0.12, 2); W.cs.add(f); return f; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const cs = !!W.shot?.cs; W.cs.visible = cs; W.sea.visible = !W.shot?.uw; W.csWater.visible = !!W.shot?.uw;
    // crescent growth line 3, gaps line 10
    const ck = t > LS[3] ? pr(t, LS[3], LS[4] - 0.3) : 0; W.cres.forEach((s, i) => { const gap = GAPS.some(g => i === g || i === g + 1) && t > Wt('openings', 10); s.visible = (i / NSEG < ck || t > LS[4]) && !gap; });
    W.storm.forEach(f => fl(f, t > LS[1] && t < LS[2], 3)); W.erode.userData.update(t, t > LS[1] + 1 && t < LS[2] ? 1 : 0, 2);
    fl(W.foamOut, t > LS[11] - 0.2 && t < LS[12] + 2, 4);
    W.stale.material.opacity = t > LS[9] ? 0.45 * sm(pr(t, LS[9], LS[9] + 1.5)) * (1 - sm(pr(t, LS[10] + 2, LS[11]))) : 0;
    W.tideF.forEach(f => fl(f, t > Wt('openings', 10) + 0.8 && t < LS[11] + 1, 3));
    // section
    const bk = t > LS[4] ? sm(pr(t, LS[4] + 0.6, LS[5] - 0.3)) : 0; W.base.visible = bk > 0.01; W.base.scale.y = Math.max(0.02, bk); W.base.position.y = -12 * (1 - bk);
    W.hopper.visible = t > LS[4] - 0.2 && t < LS[5]; W.hopper.position.set(0, 0, 8); W.sandF.forEach(f => fl(f, t > LS[4] + 0.5 && t < LS[5], 2));
    const ck2 = t > LS[5] ? sm(pr(t, LS[5] + 0.4, LS[6] - 0.3)) : 0; W.core.visible = ck2 > 0.01; W.core.scale.y = Math.max(0.02, ck2); W.core.position.y = -6 * (1 - ck2); W.smallRocks.visible = ck2 > 0.6;
    const ak = t > LS[6] ? pr(t, LS[6], LS[8] - 0.3) : 0; const nShow = Math.floor(ak * W.armorData.length); const dm = new THREE.Object3D();
    W.armorData.forEach(d => { const on = d.i < nShow; dm.position.set(d.x, d.y, d.z); dm.rotation.set(d.rx, d.ry, 0); dm.scale.setScalar(on ? d.s : 0.0001); dm.updateMatrix(); W.armor.setMatrixAt(d.i, dm.matrix); }); W.armor.instanceMatrix.needsUpdate = true;
    const craneOn = t > LS[6] + 0.5 && t < LS[8]; W.crane.visible = craneOn; W.sat.visible = t > LS[7] && t < LS[8]; fl(W.gps, t > LS[7] + 0.3 && t < LS[8], 2);
    const cyc = ((t - LS[6]) % 2.2) / 2.2; W.hookRock.visible = craneOn; W.hookRock.position.set(lerp(6, -4, cyc), lerp(8, 3.5, sm(cyc)), lerp(-14, -20, cyc)); fl(W.hookLine, craneOn, 0.1);
    const wk = t > LS[8] ? pr(t, LS[8], LS[8] + 2.2) : 0, wk2 = t > LS[11] ? pr(t, LS[11] + 0.3, LS[11] + 2.5) : 0; const wv = Math.max(wk < 1 ? wk : 0, wk2 < 1 ? wk2 : 0);
    W.wave.visible = cs && wv > 0 && wv < 1; W.wave.position.set(0, 0, lerp(-70, -26, wv)); W.wave.scale.set(1, 1, lerp(1, 0.4, Math.max(0, wv - 0.7) / 0.3));
    W.splash.userData.update(t, (t > LS[8] + 1.9 && t < LS[9]) || (t > LS[11] + 2.2 && t < LS[12]) ? 1 : 0, 2);
    W.waveF.forEach(f => fl(f, t > LS[8] + 0.5 && t < LS[9], 2)); W.calmF.forEach(f => fl(f, t > LS[8] + 2 && t < LS[9], 0.5));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [120, 90, 150], cam2: [100, 85, 130], look: [0, 0, 0], fov: 56, shadow: 200 });
    sh(L(1), L(2), { cam: [60, 24, -110], cam2: [50, 22, -96], look: [0, 0, -40], fov: 58, shadow: 120 });
    sh(L(2), L(3), { cam: [0, 180, 130], cam2: [0, 175, 110], look: [0, 0, -10], fov: 58, shadow: 240 });
    sh(L(3), L(4), { cam: [150, 110, 60], cam2: [130, 120, 40], look: [0, 0, -15], fov: 60, shadow: 240 });
    sh(L(4), L(5), { cam: [SP[0] + 46, 5, SP[2] - 8], cam2: [SP[0] + 44, 5, SP[2] - 4], look: [SP[0], -8, SP[2] + 2], fov: 58, shadow: 60, cs: true, uw: true });
    sh(L(5), L(6), { cam: [SP[0] + 44, 6, SP[2] - 8], cam2: [SP[0] + 42, 6, SP[2] - 4], look: [SP[0], -4, SP[2] + 2], fov: 58, shadow: 60, cs: true, uw: true });
    sh(L(6), L(7), { cam: [SP[0] + 36, 6, SP[2] - 30], cam2: [SP[0] + 34, 7, SP[2] - 26], look: [SP[0], -2, SP[2] - 14], fov: 58, shadow: 60, cs: true });
    sh(L(7), L(8), { cam: [SP[0] + 40, 20, SP[2] - 40], cam2: [SP[0] + 38, 24, SP[2] - 36], look: [SP[0], 6, SP[2] - 12], fov: 60, shadow: 80, cs: true });
    sh(L(8), L(9), { cam: [SP[0] + 44, 8, SP[2] - 50], cam2: [SP[0] + 42, 8, SP[2] - 44], look: [SP[0], 0, SP[2] - 20], fov: 58, shadow: 80, cs: true });
    sh(L(9), L(10), { cam: [0, 150, 90], cam2: [0, 145, 80], look: [0, 0, -15], fov: 58, shadow: 240 });
    sh(L(10), L(11), { cam: [40, 60, 60], cam2: [30, 56, 50], look: [-50, 0, -60], fov: 58, shadow: 200 });
    sh(L(11), L(12), { cam: [SP[0] + 30, 9, SP[2] - 48], cam2: [SP[0] + 24, 10, SP[2] - 44], look: [SP[0], 1, SP[2] - 20], fov: 60, shadow: 80, cs: true });
    const cF = [SP[0] + 9, 5.8, SP[2] - 6], aF = inView(cF, [SP[0] - 2, 3, SP[2] + 30], 5.5, 3.9, 0.2);
    sh(L(12), D + 1, { cam: cF, cam2: [SP[0] + 9.5, 6, SP[2] - 7], look: [SP[0] - 2, 3, SP[2] + 30], fov: 58, shadow: 30, cs: true, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['palm', 0, 'AN ISLAND LIKE A PALM', 'n'], ['storm', 1, 'STORMS WASH SAND AWAY', 'p'], ['wall', 2, 'A WALL AROUND IT ALL', 'n'], ['crescent', 3, 'A 10+ KM CRESCENT', 'n'], ['sand', 4, 'A SAND BASE', 'n'],
    ['rocks', 5, 'MILLIONS OF TONNES OF ROCK', 'n'], ['biggest', 6, 'BIGGEST ROCKS OUTSIDE', 'n'], ['satellite', 7, 'PLACED BY SATELLITE', 'ok'], ['power', 8, 'WAVES LOSE THEIR POWER', 'ok'], ['stale', 9, 'CALM WATER GOES STALE', 'p'],
    ['openings', 10, 'OPENINGS FLUSH THE WATER', 'ok'], ['safe', 11, 'THE ISLAND STAYS SAFE', 'ok'], ['breakwater', 12, 'PALM JEBEL ALI BREAKWATER', 'ok']],
  pins: [],
}, AS);
