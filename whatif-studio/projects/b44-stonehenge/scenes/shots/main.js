// Stonehenge — photoreal Three.js build reel (real scale). Circle centred at origin, sarsen circle radius R, uprights at angles k*12°
// (position (R sinθ, R cosθ), wide face tangential). NE axis = (0.7, -0.7): heel stone + low sun that way.
// Demo upright = θ 0 at (0, R): dragged on a sledge along +z → slides into its pit at line 7 → pulled upright. Lintel 0 spans uprights 0 and 1.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['leafy_grass', 'rocky_terrain_02', 'dry_ground_01', 'weathered_brown_planks', 'bark_brown_02'], mod: ['grass_medium_01'] });
const cl = x => Math.max(0, Math.min(1, x)), R = 15, HS = 4.1, BUR = 1.2, D2R = Math.PI / 180, NE = [0.707, -0.707], DR = 26, HEEL = 33;
const up = th => [R * Math.sin(th * D2R), R * Math.cos(th * D2R)];

reel({
  env: { hdri: 'dry_meadow', sunI: 2.6, sunDir: [0.62, 0.32, -0.7] }, ground: { tex: 'leafy_grass', rep: 3, radius: 130, tint: '#c8cca8' },
  build(W) {
    const r = rngf(44), stone = W.pbr('dirty_concrete', { rep: 1.4, tint: '#cdc6b6', normal: 1.6 }), blue = W.pbr('dirty_concrete', { rep: 1.0, tint: '#8e98a4', normal: 1.6 }), wood = W.pbr('weathered_brown_planks', { rep: 1 }), log = W.pbr('bark_brown_02', { rep: 1 });
    const slab = (w, h, d, m) => { const b = W.box(w, h, d, m, 0, 0, 0, 0.18); b.scale.set(1 + (r() - 0.5) * 0.12, 1 + (r() - 0.5) * 0.06, 1 + (r() - 0.5) * 0.2); return b; };
    // sarsen circle uprights (index 0 is the demo stone, handled separately)
    W.ups = []; for (let k = 0; k < 30; k++) { const th = k * 12, [x, z] = up(th), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = th * D2R; const s = slab(2.1, HS + BUR, 1.1, stone); s.position.y = (HS + BUR) / 2 - BUR; g.add(s);
      [-0.62, 0.62].forEach(dx => g.add(W.cyl(0.18, 0.2, 0.22, stone, dx, HS + 0.1, 0, 14))); g.userData.k = k; W.ups.push(W.add(g)); }
    W.lins = []; for (let k = 0; k < 30; k++) { const th = k * 12 + 6, rr = R * Math.cos(6 * D2R), g = new THREE.Group(); g.position.set(rr * Math.sin(th * D2R), HS + 0.42, rr * Math.cos(th * D2R)); g.rotation.y = th * D2R; g.add(slab(3.25, 0.8, 1.0, stone)); g.userData.k = k; W.lins.push(W.add(g)); }
    // trilithons: horseshoe opening to the NE
    W.tri = [-60, -30, 0, 30, 60].map((da, i) => { const a = (135 + 180 + da) * D2R, rr = 8.5, h = [5.6, 6.2, 7.3, 6.2, 5.6][i], g = new THREE.Group(); g.position.set(rr * Math.sin(a), 0, rr * Math.cos(a)); g.rotation.y = a; W.add(g);
      [-1.15, 1.15].forEach(dx => { const s = slab(2.0, h + BUR, 1.2, stone); s.position.set(dx, (h + BUR) / 2 - BUR, 0); g.add(s); }); const l = slab(4.6, 1.0, 1.1, stone); l.position.y = h + 0.5; g.add(l); return g; });
    W.blues = [...Array(34)].map((_, k) => { const a = (k / 34 * 360 + 3) * D2R, rr = 12, s = slab(0.9, 2.0 + r() * 0.6 + BUR, 0.6, blue); s.position.set(rr * Math.sin(a), (2.2 + BUR) / 2 - BUR, rr * Math.cos(a)); s.rotation.y = a; return W.add(s); });
    W.heel = W.add(slab(2.6, 4.9 + BUR, 2.0, stone)); W.heel.position.set(NE[0] * HEEL, (4.9 + BUR) / 2 - BUR, NE[1] * HEEL); W.heel.rotation.set(0.12, 0.6, 0.06);
    // ditch + bank (grow round in line 1)
    W.ditchM = new THREE.MeshStandardMaterial({ color: 0x3a2e22, roughness: 1 }); W.ditch = W.add(new THREE.Mesh(new THREE.RingGeometry(DR - 1.2, DR + 1.2, 128, 1, 0, 0.01), W.ditchM)); W.ditch.rotation.x = -Math.PI / 2; W.ditch.position.y = 0.02;
    W.bankM = W.pbr('leafy_grass', { rep: 1, tint: '#a8a880' }); W.bank = W.add(new THREE.Mesh(new THREE.TorusGeometry(DR + 3, 1.3, 10, 128, 0.01), W.bankM)); W.bank.rotation.x = -Math.PI / 2; W.bank.scale.z = 0.35; W.bank.position.y = 0;
    W.setRing = k => { const a = Math.max(0.01, k * Math.PI * 2 * 0.96); W.ditch.geometry.dispose(); W.ditch.geometry = new THREE.RingGeometry(DR - 1.2, DR + 1.2, 128, 1, -Math.PI / 4 + 0.13, a); W.bank.geometry.dispose(); W.bank.geometry = new THREE.TorusGeometry(DR + 3, 1.3, 10, 128, a); W.bank.rotation.z = -Math.PI / 4 + 0.13; };
    W.antler = W.carry(W.group(W.cyl(0.03, 0.04, 0.6, new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: 0.6 }), 0, 0, 0, 8)), 1, [0, -0.1, 0]);
    // sun glow on the NE horizon
    const gc = document.createElement('canvas'); gc.width = gc.height = 128; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,250,230,1)'); gr.addColorStop(0.3, 'rgba(255,210,150,0.45)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128); const glowT = new THREE.CanvasTexture(gc); glowT.colorSpace = THREE.SRGBColorSpace;
    W.sunG = W.add(new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: glowT, color: new THREE.Color(3, 2.4, 1.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))); W.sunG.position.set(NE[0] * 125, 4, NE[1] * 125); W.sunG.lookAt(0, 4, 0); W.sunG.userData.noAO = true;
    W.halo = W.add(new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshBasicMaterial({ map: glowT, color: new THREE.Color(0.8, 0.5, 0.25), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))); W.halo.position.set(NE[0] * 124, 5, NE[1] * 124); W.halo.lookAt(0, 5, 0);
    W.sunF = [-1, 0, 1].map(k => W.add(W.flow([[NE[0] * 60 + k * 3, 3, NE[1] * 60 + k * 3], [NE[0] * 25, 2, NE[1] * 25], [k * 2, 1.5, -k * 2]], '#ffd24a', 0.18, 6)));
    W.axisF = W.add(W.flow([[-NE[0] * 9, 1.4, -NE[1] * 9], [0, 1.4, 0], [NE[0] * HEEL, 1.6, NE[1] * HEEL], [NE[0] * 90, 3.5, NE[1] * 90]], '#ffd24a', 0.12, 14));
    // bluestones arriving from far away (line 2)
    W.farF = W.add(W.flow([[-110, 2, 60], [-60, 2.5, 40], [-25, 1.5, 28], [-8, 0.8, 24]], '#9fd4ff', 0.25, 12));
    W.stg = [...Array(5)].map((_, i) => { const s = slab(0.9, 2.3, 0.6, blue); s.rotation.z = Math.PI / 2; s.position.set(-11 + i * 1.6, 0.35, 23 + (i % 2) * 0.6); return W.add(s); });
    // demo stone: pivot group at its base; lies along +z on the sledge, slides into the pit, then stands up
    W.demo = new THREE.Group(); W.add(W.demo); const ds = slab(2.1, HS + BUR, 1.1, stone); ds.position.y = (HS + BUR) / 2; W.demo.add(ds); [-0.62, 0.62].forEach(dx => W.demo.add(W.cyl(0.18, 0.2, 0.22, stone, dx, HS + BUR + 0.1, 0, 14)));
    W.sledge = new THREE.Group(); W.add(W.sledge); [-0.75, 0.75].forEach(x => { const rn = W.box(0.25, 0.25, 6.8, log, x, 0.13, 0, 0.08); W.sledge.add(rn); }); for (let i = 0; i < 6; i++) W.sledge.add(W.box(2.0, 0.12, 0.2, wood, 0, 0.3, -2.8 + i * 1.1, 0.02));
    W.ropesT = [-0.4, 0.4].map(x => { const m = W.box(0.04, 0.04, 1, new THREE.MeshStandardMaterial({ color: 0xa08a5a, roughness: 0.9 }), 0, 0, 0, 0.01); m.geometry.translate(0, 0, 0.5); m.userData.x = x; return W.add(m); });
    W.rails = [...Array(16)].map((_, i) => { const m = W.cyl(0.14, 0.14, 2.6, log, 0, 0.14, R + 3 + i * 1.6, 10); m.rotation.z = Math.PI / 2; return W.add(m); });
    // people pulling
    const cloth = [0x7a5a3a, 0x5a4a32, 0x8a6a42, 0x6a5a4a], skin = new THREE.MeshStandardMaterial({ color: 0xb08060, roughness: 0.7 });
    W.ppl = [...Array(26)].map((_, i) => { const g = new THREE.Group(); g.add(W.cyl(0.2, 0.24, 1.05, new THREE.MeshStandardMaterial({ color: cloth[i % 4], roughness: 0.9 }), 0, 0.62, 0, 10), W.sph(0.13, skin, 0, 1.3, 0), W.cyl(0.07, 0.07, 0.5, skin, 0, 0.9, -0.25, 6)); g.children[2].rotation.x = 1.3; g.userData = { side: i % 2 ? 1 : -1, n: Math.floor(i / 2), ph: r() * 6 }; return W.add(g); });
    // pit (dark hole decal + spoil heap) and A-frame
    W.pit = W.add(new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshStandardMaterial({ color: 0x1e160f, roughness: 1 }))); W.pit.rotation.x = -Math.PI / 2; W.pit.position.set(0, 0.025, R + 0.2); W.pit.scale.y = 1.6;
    W.ramp = W.add(W.box(1.6, 0.02, 2.4, new THREE.MeshStandardMaterial({ color: 0x3a2c1e, roughness: 1 }), 0, 0.022, R + 2.4, 0.005));
    W.spoil = W.add(W.sph(1.3, W.pbr('dry_ground_01', { rep: 1, tint: '#9a8060' }), 2.8, -0.5, R + 0.8)); W.spoil.scale.set(1, 0.55, 1.2);
    W.aframe = W.add(W.group(W.line([-1.3, 0, R - 4.2], [0, 5.2, R - 4.6], 0.11, log), W.line([1.3, 0, R - 4.2], [0, 5.2, R - 4.6], 0.11, log), W.line([0, 0, R - 6.5], [0, 5.2, R - 4.6], 0.1, log)));
    // timber crib for the lintel (line 8)
    W.crib = []; const cx = up(6)[0] * (R + 1.8) / R, cz = up(6)[1] * (R + 1.8) / R; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.set(cx, 0.22 + i * 0.44, cz); g.rotation.y = 6 * D2R + (i % 2) * Math.PI / 2; [-0.9, 0.9].forEach(o => { const m = W.cyl(0.21, 0.21, 2.8, log, o, 0, 0, 10); m.rotation.z = Math.PI / 2; g.add(m); }); W.crib.push(W.add(g)); }
    for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = 30 + r() * 70; W.place('grass_medium_01', Math.cos(a) * d, Math.sin(a) * d, 1.5 + r() * 2, r() * 6); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const sunOn = t < LS[1] || t > LS[10] - 0.3; W.sunG.visible = W.halo.visible = sunOn; W.sunF.forEach(f => fl(f, t > Wt('longest', 0) - 0.5 && t < LS[1], 1.6));
    // ditch + bank
    const dk = sm(pr(t, Wt('digs', 1) - 0.3, LS[2] - 0.3)); if (Math.abs((W._dk ?? -1) - dk) > 0.003) { W.setRing(dk); W._dk = dk; } W.ditch.visible = W.bank.visible = t > Wt('digs', 1) - 0.3;
    if (W.antler) W.antler.visible = t > LS[1] && t < LS[2];
    fl(W.farF, t > Wt('hills', 2) - 0.8 && t < LS[3], 2.0); W.stg.forEach((m, i) => { m.visible = t > Wt('hills', 2) + i * 0.5 && t < LS[10] - 0.3; });
    // final circle appears in line 10 (two demo uprights + lintel 0 earlier)
    const t10 = LS[10] - 0.4; W.ups.forEach(g => { const k = g.userData.k; let on, kk = 1; if (k === 0) on = false; else if (k === 1) { on = t > LS[8] - 0.4; kk = eo(pr(t, LS[8] - 0.4, LS[8] + 0.4)); } else { const t0 = t10 + ((k * 7) % 30) * 0.05; kk = eo(pr(t, t0, t0 + 0.5)); on = kk > 0.01; } g.visible = on; g.scale.set(1, Math.max(0.01, kk), 1); });
    W.lins.forEach(g => { const k = g.userData.k; if (k === 0) return; const t0 = t10 + 0.6 + ((k * 11) % 30) * 0.05, kk = eo(pr(t, t0, t0 + 0.5)); g.visible = kk > 0.01 && k !== 29; g.position.y = HS + 0.42 + (1 - kk) * 2; });
    W.tri.forEach((g, i) => { const kk = eo(pr(t, t10 + 1.0 + i * 0.25, t10 + 1.6 + i * 0.25)); g.visible = kk > 0.01; g.scale.set(1, Math.max(0.01, kk), 1); });
    W.blues.forEach((m, i) => { const kk = eo(pr(t, t10 + 0.2 + i * 0.04, t10 + 0.7 + i * 0.04)); m.visible = kk > 0.01; m.scale.y = Math.max(0.01, kk); });
    W.heel.visible = t > LS[10] - 0.2 || t < LS[1]; W.heel.visible = t > LS[10] - 0.2; fl(W.axisF, t > Wt('sun', 10) - 0.4 && t < LS[11], 2.0);
    // demo stone path
    const zA = R + 16, zB = R + 5.4; const drag = sm(pr(t, Wt('pull', 5) - 0.4, LS[6] - 0.2)); const bz = lerp(zA, zB, drag);
    const slide = sm(pr(t, LS[7] - 0.1, Wt('upright', 7) - 0.4)), lift = sm(pr(t, Wt('upright', 7) - 0.4, LS[8] - 0.3));
    let px = 0, py = 0.38, pz = bz - 0.1, rx = Math.PI / 2;
    if (t > LS[7] - 0.1) { pz = lerp(zB - 0.1, R, slide); py = lerp(0.38, -BUR, slide); rx = lerp(Math.PI / 2, Math.PI * 0.36, slide) * (1 - lift); }
    W.demo.position.set(px, py, pz); W.demo.rotation.x = rx; W.demo.visible = t > LS[3] - 0.3;
    W.sledge.visible = t > Wt('sledge', 4) - 0.5 && t < LS[7] + 0.4; W.sledge.position.set(0, 0, (t > LS[7] - 0.1 ? zB : bz) + 2.2); W.sledge.position.y = t > LS[7] - 0.1 ? -slide * 0.2 : 0;
    W.rails.forEach((m, i) => { m.visible = t > Wt('rails', 4) - 0.6 + i * 0.06 && t < LS[8]; });
    // people: pull the sledge (line 5-6), then pull the stone upright from beyond the A-frame (line 7)
    const pOn = t > LS[5] - 0.3 && t < LS[8]; const upPh = t > LS[7] - 0.1;
    W.ppl.forEach(g => { const u = g.userData; g.visible = pOn; const walk = (!upPh && drag > 0 && drag < 1) || (upPh && lift > 0 && lift < 1); const z0 = upPh ? R - 7 - u.n * 0.95 : bz - 2.0 - u.n * 0.95; g.position.set(u.side * 0.55, walk ? Math.abs(Math.sin(t * 6 + u.ph)) * 0.05 : 0, z0); g.rotation.x = -0.25; g.rotation.y = Math.PI; });
    const nP = W.ppl.length / 2; W.ropesT.forEach(m => { const from = upPh ? new THREE.Vector3(0, 0, 0).copy(W.demo.localToWorld(new THREE.Vector3(m.userData.x * 0.5, HS + BUR - 0.3, 0))) : new THREE.Vector3(m.userData.x, 0.45, bz - 0.1); const to = upPh ? new THREE.Vector3(m.userData.x * 1.4, 0.9, R - 7 - nP * 0.95) : new THREE.Vector3(m.userData.x * 1.4, 0.9, bz - 2 - nP * 0.95);
      m.visible = pOn; m.position.copy(from); m.lookAt(to); m.scale.z = from.distanceTo(to); });
    W.pit.visible = t > Wt('hole', 6) - 0.6 && t < LS[8]; W.ramp.visible = W.pit.visible && t > Wt('sloping', 6) - 0.4; W.spoil.visible = t > Wt('hole', 6) - 0.6 && t < LS[10];
    W.aframe.visible = t > LS[7] + 0.4 && t < LS[8] + 0.6;
    // lintel 0 on the crib
    const nl = Math.min(9, Math.floor(pr(t, Wt('platform', 8) - 0.6, Wt('time', 8) + 0.4) * 9.99)), slideIn = sm(pr(t, LS[9] - 0.3, Wt('joints', 9) - 0.2)), drop2 = sm(pr(t, Wt('joints', 9) - 0.2, Wt('lock', 9) + 0.2));
    W.crib.forEach((g, i) => { g.visible = t > LS[8] - 0.2 && i < nl && t < LS[10] - 0.3; });
    const L0 = W.lins[0], rr0 = R * Math.cos(6 * D2R), rr = lerp(R + 1.8, rr0, slideIn), a0 = 6 * D2R; L0.visible = t > LS[8] - 0.2; L0.position.set(rr * Math.sin(a0), t < LS[9] - 0.3 ? 0.22 + nl * 0.44 + 0.62 : lerp(HS + 1.0, HS + 0.42, drop2), rr * Math.cos(a0));
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-34, 6, 40], cam2: [-30, 5.5, 34], look: [8, 1.5, -8], fov: 52, shadow: 50, focus: [0, 1, 0] });
    sh(L(1), L(2), { cam: [-16, 26, 58], cam2: [-12, 24, 52], look: [0, 0, 6], fov: 52, shadow: 70, focus: [0, 0, 10], robot: { at: [-1.5, 0, DR + 0.2], ry: 2.6, anim: 'Idle', seq: [[0.3, 'Punch'], [1.3, 'Punch'], [2.3, 'Punch']] } });
    sh(L(2), L(3), { cam: [8, 9, 44], cam2: [4, 8, 40], look: [-14, 1.5, 22], fov: 52, shadow: 30, focus: [-8, 1, 24] });
    sh(L(3), L(4), { cam: [7, 2.4, R + 23], cam2: [6, 2.2, R + 21.5], look: [0, 0.9, R + 16], fov: 46, shadow: 12, focus: [0, 0.8, R + 16], robot: { at: [-2.1, 0, R + 17.6], ry: 0.7, anim: 'Idle', seq: [[1.2, 'No']] } });
    sh(L(4), L(5), { cam: [6.5, 3.2, R + 23], cam2: [5.5, 3, R + 21], look: [0, 0.5, R + 13], fov: 48, shadow: 16, focus: [0, 0.5, R + 14] });
    sh(L(5), L(6), { cam: [10, 4.5, R + 12], cam2: [9, 4.2, R + 8], look: [0, 1, R + 8], fov: 50, shadow: 24, focus: [0, 1, R + 6] });
    sh(L(6), L(7), { cam: [5.5, 4.2, R + 6.5], cam2: [5, 3.8, R + 5.8], look: [0, 0, R + 1.2], fov: 46, shadow: 12, focus: [0, 0, R + 1] });
    sh(L(7), L(8), { cam: [11, 3.8, R + 7], cam2: [10, 4.2, R + 5.5], look: [0, 1.6, R + 0.5], fov: 50, shadow: 22, focus: [0, 2, R - 1] });
    sh(L(8), L(9), { cam: [9, 4.6, R + 11], cam2: [8, 5.0, R + 10], look: [1.6, 3, R + 0.5], fov: 48, shadow: 14, focus: [1.6, 2.5, R + 0.8] });
    sh(L(9), L(10), { cam: [6.5, HS + 2.6, R + 6.5], cam2: [5.8, HS + 2.2, R + 5.6], look: [1.4, HS + 0.2, R - 0.2], fov: 44, shadow: 10, focus: [1.6, HS, R] });
    sh(L(10), L(11), { cam: [-30, 26, 34], cam2: [-26, 22, 30], look: [3, 1, -3], fov: 52, shadow: 60, focus: [0, 2, 0] });
    sh(L(11), L(12), { cam: [-5, 1.7, 5], cam2: [-3, 1.7, 3], look: [NE[0] * HEEL, 2.6, NE[1] * HEEL], fov: 46, shadow: 40, focus: [6, 2, -6] });
    sh(L(12), D + 1, { cam: [-20, 8.5, 40], cam2: [-24, 11, 48], look: [0, 2.2, 2], fov: 50, shadow: 50, focus: [0, 2, 8], robot: { at: [-4, 0, R + 6.5], ry: -0.45, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['longest', 0, 'LONGEST + SHORTEST DAYS', 'n'], ['ditch', 1, 'DITCH AND BANK', 'n'], ['antler', 1, 'ANTLER PICKS', 'n'], ['two', 2, '200+ KM AWAY', 'n'], ['twenty-five', 3, '25 TONNES', 'p'], ['wheels', 3, 'NO WHEELS, NO METAL', 'p'],
    ['sledge', 4, 'WOODEN SLEDGE', 'n'], ['rails', 4, 'TIMBER RAILS', 'n'], ['dozens', 5, 'DOZENS OF PEOPLE', 'ok'], ['sloping', 6, 'SLOPING PIT', 'n'], ['upright', 7, 'ROPES + A-FRAME', 'ok'], ['platform', 8, 'TIMBER PLATFORM', 'n'],
    ['bumps', 9, 'BUMPS + SOCKETS', 'n'], ['lock', 9, 'LOCKED IN PLACE', 'ok'], ['sun', 10, 'LINED UP WITH THE SUN', 'ok'], ['heel', 11, 'MIDSUMMER SUNRISE', 'ok'], ['stonehenge', 12, 'STONEHENGE', 'ok']],
  pins: [],
}, AS);
