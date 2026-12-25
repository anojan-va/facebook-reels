// Maglev — photoreal Three.js build reel. Elevated T-guideway along x: deck top DY, deck half-width DW, stator packs under the deck edges.
// Train (group W.T, nose +x, length 25, centre x) wraps the deck: arms hook under the edges with electromagnets just below the stators.
// Conventional rail line at ground level z = -14 (line 0). Station platform beside the guideway at x -20..20, z 2.3..7.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['leafy_grass', 'dirty_concrete', 'asphalt_02', 'weathered_brown_planks', 'rusty_metal_02', 'stone_tiles_02'], mod: ['shrub_03', 'shrub_04'] });
const cl = x => Math.max(0, Math.min(1, x)), DY = 8.6, DW = 1.7, SY = 7.95, GX0 = -420, GX1 = 820, TL = 25;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.4, envI: 0.95 }, ground: { tex: 'leafy_grass', rep: 3, radius: 400, tint: '#b4c094' },
  build(W) {
    const r = rngf(51);
    const conc = W.pbr('dirty_concrete', { rep: 2, tint: '#d2cec6' }), steel = new THREE.MeshStandardMaterial({ color: 0x8a9298, metalness: 0.9, roughness: 0.3 }), dark = new THREE.MeshStandardMaterial({ color: 0x24272a, metalness: 0.6, roughness: 0.45 });
    const copper = new THREE.MeshStandardMaterial({ color: 0xc87a3a, metalness: 0.9, roughness: 0.3 }), magM = new THREE.MeshStandardMaterial({ color: 0xd84a2a, metalness: 0.4, roughness: 0.4 }), white = new THREE.MeshStandardMaterial({ color: 0xf0f2f4, metalness: 0.3, roughness: 0.25 }), blue = new THREE.MeshStandardMaterial({ color: 0x1e5aa8, metalness: 0.4, roughness: 0.3 }), glass = new THREE.MeshStandardMaterial({ color: 0x162432, metalness: 0.9, roughness: 0.08 });
    // guideway: segments + pillars (rise in line 3)
    W.gw = []; for (let x = GX0; x < GX1; x += 25) { const g = new THREE.Group(); g.position.x = x + 12.5; W.add(g); g.add(W.box(25.05, 0.5, DW * 2, conc, 0, DY - 0.25, 0, 0.03), W.box(25.05, 1.5, 1.6, conc, 0, DY - 1.25, 0, 0.03), W.box(25.05, 0.15, 0.42, steel, 0, SY + 0.075, DW - 0.25, 0.01), W.box(25.05, 0.15, 0.42, steel, 0, SY + 0.075, -DW + 0.25, 0.01), W.box(25.05, 0.06, 0.1, steel, 0, DY + 0.03, DW - 0.05, 0.005), W.box(25.05, 0.06, 0.1, steel, 0, DY + 0.03, -DW + 0.05, 0.005));
      g.add(W.box(1.4, DY - 2, 1.4, conc, -12.5, (DY - 2) / 2, 0, 0.05)); g.userData.x = x; W.gw.push(g); }
    // coils (instanced, near the station) on the stator undersides
    const cg = new THREE.BoxGeometry(0.32, 0.09, 0.36); const N = 2 * Math.floor(160 / 0.5); W.coils = new THREE.InstancedMesh(cg, copper, N); const mm = new THREE.Matrix4(); let n = 0;
    for (let x = -80; x < 80; x += 0.5) [-1, 1].forEach(sg => { mm.makeTranslation(x, SY - 0.03, sg * (DW - 0.25)); W.coils.setMatrixAt(n++, mm); }); W.coils.count = n; W.add(W.coils);
    W.wave = [-1, 1].map(sg => { const m = W.box(6, 0.12, 0.44, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.6, 3.2), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }), 0, SY - 0.03, sg * (DW - 0.25), 0.02); return W.add(m); });
    W.waveF = [-1, 1].map(sg => W.add(W.flow([[-60, SY - 0.25, sg * (DW - 0.25)], [100, SY - 0.25, sg * (DW - 0.25)]], '#7ac8ff', 0.05, 30)));
    // station platform
    W.plat = W.add(W.group(W.box(40, 0.3, 4.7, W.pbr('stone_tiles_02', { rep: 1.5, tint: '#c8c2b8' }), 0, DY + 0.0, 4.65, 0.02), W.box(40, 0.3, 0.3, new THREE.MeshStandardMaterial({ color: 0xffd040 }), 0, DY + 0.16, 2.45, 0.01), ...[-15, -5, 5, 15].flatMap(x => [W.box(0.8, DY - 0.15, 0.8, conc, x, (DY - 0.15) / 2, 5, 0.05), W.cyl(0.08, 0.08, 3.2, steel, x, DY + 1.7, 6.4, 10)]), W.box(40, 0.15, 4.6, white, 0, DY + 3.3, 5.0, 0.05)));
    // ground rail line
    W.add(W.box(840, 0.3, 4, W.pbr('asphalt_02', { rep: 2, tint: '#8a8680' }), 200, 0.15, -14, 0.01)); for (let x = -400; x < 800; x += 1.6) W.add(W.box(0.25, 0.14, 2.6, W.pbr('weathered_brown_planks', { rep: 1 }), x, 0.37, -14, 0.01)); [-0.72, 0.72].forEach(z => W.add(W.box(1240, 0.15, 0.08, steel, 200, 0.5, -14 + z, 0.005)));
    // conventional train (line 0)
    W.old = new THREE.Group(); W.add(W.old); for (let c = 0; c < 3; c++) { const x0 = -c * 21; W.old.add(W.box(20, 3.2, 3, white, x0, 2.6, 0, 0.3), W.box(20.05, 0.9, 3.05, blue, x0, 2.4, 0, 0.05), W.box(20.05, 0.8, 3.05, glass, x0, 3.3, 0, 0.05));
      [-7, -5.4, 5.4, 7].forEach(x => [-0.72, 0.72].forEach(z => { const w = W.cyl(0.45, 0.45, 0.1, dark, x0 + x, 0.98, z, 18); w.rotation.x = Math.PI / 2; W.old.add(w); })); }
    W.old.position.z = -14; W.sparks = [...Array(30)].map(() => { const m = W.sph(0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.4, 0.6) }), 0, 0, 0); m.userData = { ph: r(), x: [-7, 7, -28, -14, -35][Math.floor(r() * 5)] + (r() - 0.5), z: -14 + (r() < 0.5 ? -0.72 : 0.72), vx: (r() - 0.5) * 2, vy: 1 + r() * 2 }; return W.add(m); });
    // maglev train: body + nose, arms + magnets + sensors
    W.T = new THREE.Group(); W.add(W.T); const T = W.T, FY = DY + 0.16;
    T.add(W.box(TL - 6, 3.3, 3.7, white, -3, FY + 1.8, 0, 0.5), W.box(TL - 6.02, 0.9, 3.72, glass, -3, FY + 2.4, 0, 0.1), W.box(TL - 6.02, 0.35, 3.72, blue, -3, FY + 1.1, 0, 0.05), W.box(TL - 6.02, 0.5, 3.6, dark, -3, FY + 0.15, 0, 0.05));
    const nose = W.sph(1, white, 6.5, FY + 1.8, 0); nose.scale.set(6.2, 1.65, 1.85); T.add(nose); const nw = W.sph(1, glass, 8.0, FY + 2.35, 0); nw.scale.set(3.6, 0.8, 1.5); T.add(nw);
    const nb = W.sph(1, blue, 6.5, FY + 1.1, 0); nb.scale.set(6.0, 0.25, 1.87); T.add(nb);
    W.arms = []; W.mags = []; W.sens = [];
    [-1, 1].forEach(sg => { const z0 = sg * (DW + 0.25); T.add(W.box(TL - 2, 1.55, 0.18, dark, -0.5, FY - 0.62, z0, 0.03)); const hook = W.box(TL - 2, 0.32, 0.75, dark, -0.5, SY - 0.55, sg * (DW - 0.12), 0.03); T.add(hook); W.arms.push(hook);
      const mg = W.box(TL - 2.2, 0.14, 0.42, magM, -0.5, SY - 0.33, sg * (DW - 0.25), 0.01); T.add(mg); W.mags.push(mg); for (let x = -12; x < 11; x += 1.2) T.add(W.box(0.06, 0.15, 0.44, copper, x, SY - 0.33, sg * (DW - 0.25), 0.005));
      const sn = W.box(0.18, 0.1, 0.18, new THREE.MeshStandardMaterial({ color: 0x30ff70, emissive: 0x30ff70, emissiveIntensity: 1 }), -12.0, SY - 0.31, sg * (DW - 0.62), 0.01); T.add(sn); W.sens.push(sn); });
    W.liftF = [-1, 1].map(sg => { const f = W.flow([[-12.6, SY - 0.4, sg * (DW - 0.25)], [-12.6, SY + 0.1, sg * (DW - 0.25)]], '#ffd24a', 0.04, 2); W.add(f); return f; });
    W.scanF = W.add(W.flow([[-12.6, SY - 0.28, DW - 0.62], [-12.6, SY - 0.02, DW - 0.62], [-12.6, SY - 0.28, DW - 0.62]], '#30ff70', 0.015, 3));
    W.airF = [-1, 0, 1].map(k => { const f = W.flow([[20, FY + 1.8 + k * 1.2, k * 0.6], [13, FY + 1.8 + k * 1.4, k * 0.8], [5, FY + 3.6 + k * 0.4, k * 1.7], [-15, FY + 3.6 + k * 0.4, k * 2.0]], '#d8f0ff', 0.06, 6); T.add(f); return f; });
    W.streaks = [...Array(14)].map((_, i) => { const m = W.box(14, 0.03, 0.03, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), 0, FY + 0.5 + r() * 4, (r() < 0.5 ? -1 : 1) * (2.3 + r() * 1.5), 0.001); m.userData.ph = r(); T.add(m); return m; });
    // bar magnets (line 2)
    const mag = () => { const g = new THREE.Group(); g.add(W.box(0.55, 0.32, 0.32, new THREE.MeshStandardMaterial({ color: 0xd83030, roughness: 0.4 }), 0.275, 0, 0, 0.03), W.box(0.55, 0.32, 0.32, new THREE.MeshStandardMaterial({ color: 0x2a5ad8, roughness: 0.4 }), -0.275, 0, 0, 0.03)); W.add(g); return g; };
    W.mA = mag(); W.mA.position.set(3 - 40, 1.4, 6); W.mB = mag(); W.mB.position.set(6 - 40, 1.4, 6);
    W.fieldF = [-0.12, 0.12].map(y => W.add(W.flow([[3.55 - 40, 1.4 + y, 6], [4.4 - 40, 1.4 + y * 2, 6], [5.4 - 40, 1.4 + y, 6]], '#ffd24a', 0.025, 4)));
    W.pushF = [-1, 1].map(sg => W.add(W.flow([[3.6 - 40, 1.4, 6], [4.2 - 40, 1.4 + sg * 0.5, 6], [4.4 - 40, 1.4 + sg * 1.0, 6]], '#ff6a4a', 0.025, 3)));
    for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = 25 + r() * 120, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(z) < 8 || Math.abs(z + 14) < 6) continue; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 2 + r() * 3, r() * 6); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // conventional train (line 0)
    const oOn = t < LS[1]; W.old.visible = oOn; const ox = lerp(-140, 160, pr(t, 0, LS[1])); W.old.position.set(ox, Math.sin(t * 47) * 0.03 + Math.sin(t * 31) * 0.02, -14); W.old.rotation.x = Math.sin(t * 23) * 0.006;
    W.sparks.forEach(m => { const u = m.userData, f = (t * 3 + u.ph) % 1; m.visible = oOn && t > Wt('wear', 0) - 0.5; m.position.set(ox + u.x - f * u.vx * 1.5 - f * 4, 0.55 + f * u.vy - f * f * 3, u.z + (u.ph - 0.5) * f); });
    // guideway rises (line 3)
    const gk = t > LS[1] - 0.6; W.gw.forEach(g => { const d = Math.abs(g.userData.x + 12.5), k = eo(pr(t, LS[1] - 0.6 + d / 200, LS[1] + 0.4 + d / 200)); g.visible = k > 0.01; g.scale.y = Math.max(0.01, k); });
    W.coils.visible = t > Wt('coils', 7) - 0.5; W.plat.visible = t > LS[1] + 1.2;
    // train
    const tOn = t > LS[1] - 0.3; W.T.visible = tOn; const lift = sm(pr(t, Wt('lifts', 5) - 0.3, Wt('centimetre', 5) + 0.3)); let tx = 0;
    if (t > LS[9] - 0.2 && t < LS[10]) { const u = t - (LS[9] - 0.2); tx = 3.2 * u * u; }
    if (t >= LS[10] && t < LS[11]) tx = lerp(70, 160, pr(t, LS[10], LS[11]));
    if (t >= LS[11] && t < LS[12]) tx = lerp(-45, 115, pr(t, LS[11], LS[12]));
    const drop = t > LS[3] - 0.3 && t < LS[5] ? -0.07 : 0; W.T.position.set(tx, (t < LS[3] - 0.3 ? 0 : drop * (1 - lift)) + (t < LS[5] ? 0 : 0), 0); if (t > LS[5]) W.T.position.y = -0.07 * (1 - lift);
    W.liftF.forEach(f => fl(f, t > LS[4] && t < LS[6], 0.8)); W.sens.forEach(m => { m.material.emissiveIntensity = t > LS[6] - 0.3 && t < LS[7] ? (Math.sin(t * 30) > 0 ? 2 : 0.2) : 0.6; }); fl(W.scanF, t > LS[6] - 0.3 && t < LS[7], 4);
    W.mags.forEach(m => { m.material.emissive = new THREE.Color(t > Wt('electromagnets', 4) - 0.3 && t < LS[7] ? 0x401000 : 0x000000); });
    // magnetic wave (lines 8-9)
    const wOn = t > Wt('switches', 8) - 0.3 && t < LS[11]; W.wave.forEach(m => { m.visible = wOn; const p = t < LS[9] - 0.2 ? ((t * 25) % 160) - 60 : tx + 16 + Math.sin(t * 2) * 0.5; m.position.x = p; }); W.waveF.forEach(f => fl(f, wOn && t < LS[9], 6));
    W.airF.forEach(f => fl(f, t > LS[10] - 0.2 && t < LS[12], 4)); W.streaks.forEach(m => { m.visible = t > LS[11] - 0.2 && t < LS[12]; m.position.x = -((t * 3 + m.userData.ph) % 1) * 60 + 20; });
    // bar magnets (line 2)
    const mOn = t > LS[2] - 0.3 && t < LS[3]; W.mA.visible = W.mB.visible = mOn; const att = eo(pr(t, Wt('pull', 2) - 0.6, Wt('pull', 2) + 0.4)), flip = sm(pr(t, Wt('same', 2) - 0.5, Wt('same', 2) + 0.1)), rep = eo(pr(t, Wt('push', 2) - 0.3, Wt('push', 2) + 0.6));
    W.mB.rotation.y = Math.PI * (1 - flip); W.mB.position.x = -40 + (t < Wt('same', 2) - 0.5 ? lerp(6, 4.15, att) : lerp(4.6, 6.8, rep)); if (flip > 0 && flip < 1) W.mB.position.x = -40 + lerp(4.15, 4.6, flip);
    W.fieldF.forEach(f => fl(f, mOn && t < Wt('same', 2) - 0.5, 1.2)); W.pushF.forEach(f => fl(f, mOn && t > Wt('same', 2), 1.2));
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [12, 2.0, -5.5], cam2: [10, 2.2, -6], look: [-6, 1.2, -14], fov: 50, shadow: 30, focus: [0, 1, -14], shake: 0.03 });
    sh(L(1), L(2), { cam: [24, 11, 24], cam2: [21, 10.5, 21], look: [0, 9.5, 0], fov: 50, shadow: 40, focus: [0, 9.5, 0] });
    sh(L(2), L(3), { cam: [-37.0, 1.5, 13.2], cam2: [-37.0, 1.5, 12.6], look: [-37.0, 1.45, 6], fov: 50, shadow: 8, focus: [-35.6, 1.4, 6], robot: { at: [-33.6, 0, 8.6], ry: -0.5, anim: 'Idle' } });
    sh(L(3), L(4), { cam: [45, 14, 32], cam2: [40, 13, 29], look: [0, 7, 0], fov: 52, shadow: 70, focus: [0, 7, 0] });
    sh(L(4), L(5), { cam: [-19.5, 7.3, -3.6], cam2: [-18.5, 7.35, -3.3], look: [-12.5, 7.9, -1.2], fov: 48, shadow: 10, focus: [-12.5, 8, 0] });
    sh(L(5), L(6), { cam: [-14.8, 7.95, 2.1], cam2: [-14.4, 7.92, 1.95], look: [-12.5, 7.75, 1.4], fov: 42, shadow: 6, focus: [-12.5, 7.7, 1.45] });
    sh(L(6), L(7), { cam: [-15, 7.9, 2.3], cam2: [-14.6, 7.85, 2.1], look: [-12.3, 7.75, 1.1], fov: 42, shadow: 6, focus: [-12.3, 7.7, 1.1] });
    sh(L(7), L(8), { cam: [-24, 6.9, 3.6], cam2: [-23, 7.0, 3.3], look: [-19, 7.9, 1.4], fov: 46, shadow: 8, focus: [-19, 7.9, 1.4] });
    sh(L(8), L(9), { cam: [-30, 6.2, -8], cam2: [-27, 6.4, -7], look: [0, 7.8, 0], fov: 50, shadow: 30, focus: [-10, 7.8, 0] });
    sh(L(9), L(10), { cam: [42, 9.5, 15], cam2: [44, 9.6, 14], look: [18, 9.5, 0], fov: 50, shadow: 40, focus: [20, 9.5, 0] });
    sh(L(10), L(11), { cam: [95, 11.5, 13], cam2: [100, 11.5, 12], look: [110, 9.8, 0], fov: 50, shadow: 40, focus: [110, 9.5, 0] });
    sh(L(11), L(12), { cam: [45, 10.5, 15], cam2: [47, 10.5, 15], look: [22, 9.6, 0], fov: 54, shadow: 30, focus: [240, 9.5, 0] });
    sh(L(12), D + 1, { cam: [17, 10.8, 16], cam2: [20, 11.6, 19.5], look: [3, 9.8, 2], fov: 50, shadow: 30, focus: [9, 9.4, 3.6], robot: { at: [9, DY + 0.15, 3.6], ry: 0.57, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['wheels', 0, 'STEEL WHEELS ON RAILS', 'n'], ['wear', 0, 'WEAR OUT + SHAKE', 'p'], ['touches', 1, 'NEVER TOUCH THE TRACK', 'ok'], ['opposite', 2, 'OPPOSITES PULL', 'n'], ['same', 2, 'SAME POLES PUSH', 'n'], ['guideway', 3, 'T-SHAPED GUIDEWAY', 'n'],
    ['electromagnets', 4, 'ELECTROMAGNETS PULL UP', 'n'], ['centimetre', 5, '1 CM GAP', 'ok'], ['sensors', 6, 'GAP SENSORS', 'n'], ['thousands', 6, 'THOUSANDS OF TIMES A SECOND', 'n'], ['coils', 7, 'COILS OF WIRE', 'n'], ['races', 8, 'A MAGNETIC WAVE', 'n'],
    ['surfer', 9, 'RIDING THE WAVE', 'ok'], ['air', 10, 'ONLY AIR SLOWS IT', 'ok'], ['six', 11, '600+ KM/H', 'ok'], ['maglev', 12, 'MAGLEV TRAIN', 'ok']],
  pins: [],
}, AS);
