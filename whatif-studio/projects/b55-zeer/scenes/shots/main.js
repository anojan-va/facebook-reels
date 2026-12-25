// Clay pot fridge (zeer) — photoreal Three.js build reel at real scale. Big pot at the origin, small pot inside on a sand bed, wet sand
// in the gap, wet cloth lid. Section views (shot.cut) swap in 270-degree lathe versions with capped cut faces facing +z.
// Village: mud huts with thatch, a pool for the "step out of the pool" moment, a veggie table in the sun.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['mud_cracked_dry_03', 'clay_plaster', 'clay_block_wall', 'brown_planks_05', 'stone_wall', 'coast_sand_01'], mod: ['dead_tree_trunk_02', 'watering_can_metal_01', 'wooden_bucket_02', 'shrub_04', 'rock_09'] });
const cl = x => Math.max(0, Math.min(1, x));
const BIG = [[0.0, 0], [0.15, 0], [0.3, 0.08], [0.38, 0.3], [0.36, 0.52], [0.3, 0.66], [0.315, 0.7]], SB = 0.085;
const SMALL = [[0.0, 0], [0.1, 0], [0.2, 0.05], [0.27, 0.25], [0.26, 0.42], [0.23, 0.53], [0.245, 0.55]].map(([r, y]) => [r, y + SB]);
const rAt = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const u = (y - P[i - 1][1]) / Math.max(1e-6, P[i][1] - P[i - 1][1]); return lerp(P[i - 1][0], P[i][0], u); } return P[P.length - 1][0]; };
const wallProf = (P, th) => { const o = P.slice(1).map(p => [p[0], p[1]]); const inn = P.slice(1).map(([r, y], i) => [Math.max(0.001, r - th), Math.max(th, y + (i === 0 ? th : 0))]).reverse(); return [[0, 0], ...o, ...inn, [0, th]]; };

reel({
  env: { hdri: 'goegap', sunI: 3.6, envI: 0.9 }, ground: { tex: 'mud_cracked_dry_03', rep: 2.5, radius: 120, tint: '#d8b890' },
  build(W) {
    const r = rngf(55);
    const clayT = W.pbr('clay_plaster', { rep: 0.4, tint: '#c8724a' }), mud = W.pbr('clay_block_wall', { rep: 2, tint: '#c89a70' }), wood = W.pbr('brown_planks_05', { rep: 1 }), stone = W.pbr('stone_wall', { rep: 1, tint: '#c8b8a0' });
    W.clayM = new THREE.MeshStandardMaterial({ color: 0xc8704a, roughness: 0.85, map: clayT.map, normalMap: clayT.normalMap, side: THREE.DoubleSide }); W.clayIn = new THREE.MeshStandardMaterial({ color: 0xa85a3a, roughness: 0.9, side: THREE.DoubleSide });
    W.sandM = new THREE.MeshStandardMaterial({ color: 0xd8c098, roughness: 0.95, side: THREE.DoubleSide });
    // village
    for (let i = 0; i < 7; i++) { const a = -2.2 + i * 0.55, d = 11 + r() * 6, x = Math.cos(a) * d, z = -Math.abs(Math.sin(a)) * d - 3, rr = 2 + r(); W.add(W.cyl(rr, rr, 2.4, mud, x, 1.2, z, 24)); const roof = new THREE.Mesh(new THREE.ConeGeometry(rr + 0.6, 2.2, 24), new THREE.MeshStandardMaterial({ color: 0xb89858, roughness: 1, map: W.pbr('brown_planks_05', { rep: 0.3, tint: '#d8b870' }).map })); roof.position.set(x, 3.5, z); roof.castShadow = true; W.add(roof); W.add(W.box(0.9, 1.6, 0.1, new THREE.MeshStandardMaterial({ color: 0x3a2a1a }), x + Math.sin(-a) * 0, 0.8, z + rr, 0.01)); }
    W.place('dead_tree_trunk_02', 3.5, -4, 1.4, 0.6); W.place('dead_tree_trunk_02', -7, -8, 1.8, 2); for (let i = 0; i < 12; i++) W.place(i % 2 ? 'shrub_04' : 'rock_09', -15 + r() * 30, -14 + r() * 8, 0.6 + r() * 0.8, r() * 6);
    // veggie table in the sun (line 0)
    W.add(W.group(W.box(1.4, 0.05, 0.7, wood, 2.2, 0.8, 0.6, 0.01), ...[[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].map(([a, b]) => W.box(0.05, 0.8, 0.05, wood, 2.2 + a, 0.4, 0.6 + b, 0.005))));
    W.veg = []; const tomato = (x, y, z, s = 1, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); const m = new THREE.MeshStandardMaterial({ color: 0xd8301a, roughness: 0.3 }); const b = W.sph(0.035 * s, m, 0, 0.03 * s, 0); b.scale.y = 0.85; g.add(b); for (let k = 0; k < 5; k++) { const l = W.box(0.022 * s, 0.003, 0.006, new THREE.MeshStandardMaterial({ color: 0x3a7a2a }), 0, 0.06 * s, 0, 0.001); l.rotation.y = k * 1.25; l.position.x = Math.cos(k * 1.25) * 0.008; l.position.z = -Math.sin(k * 1.25) * 0.008; g.add(l); } g.userData.m = m; (parent || W.scene).add(g); return g; };
    for (let i = 0; i < 9; i++) W.veg.push(tomato(1.75 + (i % 5) * 0.12, 0.825, 0.45 + Math.floor(i / 5) * 0.14 + (r() - 0.5) * 0.03));
    for (let i = 0; i < 3; i++) { const m = new THREE.MeshStandardMaterial({ color: 0xe8781a, roughness: 0.5 }); const c = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.16, 10), m); c.rotation.z = Math.PI / 2; c.position.set(2.45, 0.845, 0.4 + i * 0.1); c.userData.m = m; W.add(c); W.veg.push(c); }
    // pool (line 1)
    W.add(W.box(3.4, 0.3, 2.4, stone, -6, 0.15, 1.5, 0.03)); const pw = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.0), W.waterM('#4a98b0', 0.8, 2)); pw.rotation.x = -Math.PI / 2; pw.position.set(-6, 0.31, 1.5); W.add(pw);
    W.mist = [...Array(30)].map(() => { const m = W.sph(0.012, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false }), 0, 0, 0); m.userData = { a: r() * 6.28, d: 0.15 + r() * 0.2, h: 0.2 + r() * 1.0, ph: r() }; return W.add(m); });
    W.coldF = [...Array(4)].map((_, i) => W.add(W.flow([[-4.1 + Math.cos(i * 1.6) * 0.3, 0.5 + i * 0.2, 2.9 + Math.sin(i * 1.6) * 0.3], [-4.1 + Math.cos(i * 1.6) * 0.5, 1.3 + i * 0.2, 2.9 + Math.sin(i * 1.6) * 0.5]], '#ff6a3a', 0.02, 2)));
    // droplet close-up (line 2) on a clay tile
    W.add(W.box(0.3, 0.03, 0.3, clayT, -3.0, 0.4, 3.6, 0.005)); W.add(W.box(0.06, 0.385, 0.06, wood, -3.0, 0.19, 3.6, 0.005));
    W.drop = W.add(W.sph(0.022, new THREE.MeshStandardMaterial({ color: 0xd8f0ff, roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.75 }), -3.0, 0.415, 3.6)); W.drop.scale.y = 0.55;
    W.vap = [...Array(16)].map(() => { const m = W.sph(0.004, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0, 0); m.userData = { a: r() * 6.28, ph: r() }; return W.add(m); });
    W.dropF = [-1, 0, 1].map(k => W.add(W.flow([[-3.0 + k * 0.012, 0.425, 3.6], [-3.0 + k * 0.03, 0.5, 3.6], [-3.0 + k * 0.05, 0.58, 3.6]], '#ff6a3a', 0.003, 2)));
    // pots: full + cut versions
    const lathe = (pts, m, cut) => { const g = new THREE.Group(); const v = pts.map(p => new THREE.Vector2(p[0], p[1])); const L = new THREE.Mesh(new THREE.LatheGeometry(v, 64, cut ? Math.PI / 4 : 0, cut ? Math.PI * 1.5 : Math.PI * 2), m); L.castShadow = L.receiveShadow = true; g.add(L);
      if (cut) { const sh = new THREE.Shape(v); [Math.PI / 4, Math.PI / 4 + Math.PI * 1.5].forEach(ph => { const c = new THREE.Mesh(new THREE.ShapeGeometry(sh), W.clayIn === m ? m : (m === W.sandM ? W.sandM : W.clayIn)); c.rotation.y = ph - Math.PI / 2; c.material.side = THREE.DoubleSide; g.add(c); }); } return g; };
    const bigP = wallProf(BIG, 0.025), smP = wallProf(SMALL.map(([r, y]) => [r, y - SB]), 0.02);
    const sandP = [[0, 0.025]]; for (let y = 0.025; y <= 0.6; y += 0.02) sandP.push([rAt(BIG, y) - 0.025, y]); for (let y = 0.6; y >= SB; y -= 0.02) sandP.push([rAt(SMALL, Math.max(SB, y)) + 0.002, y]); sandP.push([0, SB]);
    W.potB = { full: W.add(lathe(bigP, W.clayM, false)), cut: W.add(lathe(bigP, W.clayM, true)) };
    W.potS = new THREE.Group(); W.add(W.potS); W.potSf = lathe(smP, W.clayM, false); W.potSc = lathe(smP, W.clayM, true); W.potS.add(W.potSf, W.potSc);
    W.sand = { full: W.add(lathe(sandP, W.sandM, false)), cut: W.add(lathe(sandP, W.sandM, true)) };
    W.sandFall = [...Array(40)].map(() => { const m = W.sph(0.006, W.sandM, 0, 0, 0); m.userData = { a: r() * 6.28, ph: r() }; return W.add(m); });
    // water pour stream (line 6) + watering can
    W.stream = W.add(W.cyl(0.006, 0.01, 0.5, new THREE.MeshStandardMaterial({ color: 0xc8e8ff, transparent: true, opacity: 0.6, roughness: 0.02 }), 0.3, 0.95, 0, 8));
    W.can = W.place('watering_can_metal_01', 0.62, 0.05, 1.0, Math.PI, 1.05); W.can0 = W.can && W.can.position.clone();
    // seep droplets through the wall (line 7), vapour + heat (line 8)
    W.seep = [...Array(40)].map(() => { const m = W.sph(0.0045, new THREE.MeshStandardMaterial({ color: 0x5ab8ff, emissive: 0x2a78ff, emissiveIntensity: 0.8 }), 0, 0, 0); m.userData = { y: 0.12 + r() * 0.48, a: Math.PI / 4 + 0.02 + (r() < 0.5 ? 0 : Math.PI * 1.5 - 0.04), ph: r() }; return W.add(m); });
    W.vapor = [...Array(40)].map(() => { const m = W.sph(0.018, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false }), 0, 0, 0); m.userData = { y: 0.1 + r() * 0.55, a: r() * 6.28, ph: r() }; return W.add(m); });
    W.heatF = [0.22, 0.38, 0.52].flatMap(y => [Math.PI * 0.6, Math.PI, Math.PI * 1.4].map(a => W.add(W.flow([[Math.sin(a) * 0.12, y, Math.cos(a) * 0.12], [Math.sin(a) * 0.3, y, Math.cos(a) * 0.3], [Math.sin(a) * 0.55, y + 0.05, Math.cos(a) * 0.55]], '#ff5a2a', 0.008, 2))));
    // wet cloth lid (line 9)
    const cg = new THREE.CircleGeometry(0.4, 48, 0); cg.rotateX(-Math.PI / 2); const cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const d = Math.hypot(cp.getX(i), cp.getZ(i)); cp.setY(i, d < 0.31 ? -0.02 * (1 - d / 0.31) : -(d - 0.31) * 1.2); } cg.computeVertexNormals();
    W.cloth = W.add(new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: 0x8a7a62, roughness: 0.9, side: THREE.DoubleSide }))); W.cloth.position.y = 0.705; W.cloth.castShadow = true;
    // thermometers (line 10)
    const therm = (x, y, z, col, txt) => { const g = new THREE.Group(); g.position.set(x, y, z); W.add(g); g.add(W.cyl(0.008, 0.008, 0.22, new THREE.MeshStandardMaterial({ color: 0xeeeeee, transparent: true, opacity: 0.4 }), 0, 0.12, 0, 12), W.sph(0.014, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.4 }), 0, 0.01, 0)); const liq = W.cyl(0.004, 0.004, 1, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.4 }), 0, 0, 0, 8); g.add(liq);
      const c = document.createElement('canvas'); c.width = 256; c.height = 112; const x2 = c.getContext('2d'); x2.fillStyle = 'rgba(20,20,22,0.85)'; x2.beginPath(); x2.roundRect(0, 0, 256, 112, 24); x2.fill(); x2.fillStyle = '#' + col.toString(16).padStart(6, '0'); x2.font = 'bold 80px sans-serif'; x2.textAlign = 'center'; x2.fillText(txt, 128, 86);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); sp.scale.set(0.16, 0.07, 1); sp.position.y = 0.32; g.add(sp); g.userData.liq = liq; return g; };
    W.thOut = therm(0.62, 0, 0.25, 0xff4a2a, '38°C'); W.thIn = therm(0.04, SB + 0.03, 0.03, 0x3aa8ff, '24°C');
    // fresh veggies inside the small pot (line 11) + day counter
    W.inVeg = []; for (let i = 0; i < 6; i++) W.inVeg.push(tomato(Math.cos(i) * 0.1, SB + 0.03 + (i > 3 ? 0.06 : 0), Math.sin(i) * 0.1, 1.0));
    W.dc = document.createElement('canvas'); W.dc.width = 256; W.dc.height = 96; W.dct = new THREE.CanvasTexture(W.dc); W.day = new THREE.Sprite(new THREE.SpriteMaterial({ map: W.dct, depthTest: false })); W.day.scale.set(0.3, 0.11, 1); W.day.position.set(0, 0.84, 0.15); W.add(W.day); W.lastDay = -1;
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, cut = !!s.cut;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // spoiling veggies in the sun
    const sp = sm(pr(t, 1.5, LS[1] - 0.5)); W.veg.forEach((g, i) => { const m = g.userData.m; if (!m) return; m.color.setHex(0xffffff); const c0 = new THREE.Color(i < 9 ? 0xd8301a : 0xe8781a), c1 = new THREE.Color(0x5a3a1a); m.color.copy(c0.lerp(c1, sp * (0.6 + (i % 3) * 0.15))); g.scale.setScalar(1 - sp * 0.15); });
    // pool mist + droplet evaporation
    W.mist.forEach(m => { const u = m.userData, f = (t * 0.4 + u.ph) % 1; m.visible = t > LS[1] - 0.2 && t < LS[2]; m.position.set(-4.1 + Math.cos(u.a) * u.d * (1 + f), u.h + f * 0.8, 2.9 + Math.sin(u.a) * u.d * (1 + f)); m.material.opacity = 0.4 * (1 - f); });
    W.coldF.forEach(f => fl(f, t > Wt('cold', 1) - 0.4 && t < LS[2], 1));
    const ev = pr(t, LS[2], LS[3]); W.drop.scale.set(1 - ev * 0.7, 0.55 * (1 - ev * 0.7), 1 - ev * 0.7);
    W.vap.forEach(m => { const u = m.userData, f = (t * 0.6 + u.ph) % 1; m.visible = t > LS[2] - 0.2 && t < LS[3]; m.position.set(-3.0 + Math.cos(u.a) * 0.01 * (1 + f * 3), 0.425 + f * 0.15, 3.6 + Math.sin(u.a) * 0.01 * (1 + f * 3)); m.scale.setScalar(1 + f * 2); m.material.opacity = 0.5 * (1 - f); });
    W.dropF.forEach(f => fl(f, t > Wt('heat', 2) - 0.4 && t < LS[3], 0.6));
    // pots
    const potsOn = t > LS[3] - 0.3; W.potB.full.visible = potsOn && !cut; W.potB.cut.visible = potsOn && cut; W.potSf.visible = potsOn && !cut; W.potSc.visible = potsOn && cut; W.potS.visible = potsOn;
    const pk = eo(pr(t, LS[4] - 0.1, LS[4] + 1.8)); W.potS.position.set(lerp(0.75, 0, pk), lerp(-SB, 0, pk) + Math.sin(pk * Math.PI) * 0.75, lerp(0.15, 0, pk)); W.potB.full.position.x = W.potB.cut.position.x = t < LS[4] - 0.1 ? -0.1 : 0;
    const sk = sm(pr(t, LS[5] - 0.1, LS[6] - 0.3)); [W.sand.full, W.sand.cut].forEach(g => { g.scale.y = Math.max(0.02, sk); g.position.y = 0.025 * (1 - sk); }); W.sand.full.visible = sk > 0.01 && !cut; W.sand.cut.visible = sk > 0.01 && cut;
    W.sandFall.forEach(m => { const u = m.userData, f = (t * 1.5 + u.ph) % 1; m.visible = t > LS[5] - 0.1 && t < LS[6] - 0.3; m.position.set(Math.cos(u.a) * 0.31, 1.0 - f * 0.45, Math.sin(u.a) * 0.31); });
    const soak = sm(pr(t, LS[6], LS[7] - 0.5)); W.sandM.color.set(new THREE.Color(0xd8c098).lerp(new THREE.Color(0x7a6040), soak));
    const pourOn = t > LS[6] - 0.2 && t < LS[7] - 0.4 || (t > Wt('adds', 11) - 0.4 && t < LS[12] - 0.3); W.stream.visible = pourOn; W.stream.position.set(0.3, 0.95, 0.0);
    if (W.can) { W.can.visible = pourOn || (t > LS[6] - 0.8 && t < LS[7]) ; W.can.rotation.z = pourOn ? 0.55 : 0; }
    const wet = sm(pr(t, Wt('seeps', 7), LS[8])); W.clayM.color.set(new THREE.Color(0xc8704a).lerp(new THREE.Color(0x7a4028), wet));
    W.seep.forEach(m => { const u = m.userData, f = (t * 0.5 + u.ph) % 1, R0 = rAt(BIG, u.y) - 0.03, rr = R0 + f * 0.04; m.visible = t > Wt('holes', 7) - 0.3 && t < LS[8] && cut; m.position.set(Math.sin(u.a) * rr, u.y + Math.sin(f * 20 + u.ph * 9) * 0.003, Math.cos(u.a) * rr); });
    W.vapor.forEach(m => { const u = m.userData, f = (t * 0.3 + u.ph) % 1, R0 = rAt(BIG, u.y) + 0.01; m.visible = t > LS[8] - 0.2 && t < LS[10] && u.a > Math.PI / 4 && u.a < Math.PI * 1.75; m.position.set(Math.sin(u.a) * (R0 + f * 0.1), u.y + f * 0.35, Math.cos(u.a) * (R0 + f * 0.1)); m.scale.setScalar(1 + f * 2); m.material.opacity = 0.25 * (1 - f); });
    W.heatF.forEach(f => fl(f, t > Wt('heat', 8) - 0.4 && t < LS[9], 0.6));
    W.cloth.visible = t > Wt('cloth', 9) - 0.4 && !cut; W.cloth.position.y = 0.705 + (1 - eo(pr(t, Wt('cloth', 9) - 0.4, Wt('cloth', 9) + 0.6))) * 0.4;
    const thOn = t > LS[10] - 0.2 && t < LS[11]; W.thOut.visible = W.thIn.visible = thOn; const cool = sm(pr(t, LS[10], LS[10] + 2));
    [[W.thOut, 0.17], [W.thIn, lerp(0.17, 0.1, cool)]].forEach(([g, h]) => { g.userData.liq.scale.y = h; g.userData.liq.position.y = 0.02 + h / 2; });
    W.inVeg.forEach(g => g.visible = t > LS[11] - 0.3 && cut);
    const dOn = t > LS[11] - 0.2 && t < LS[12]; W.day.visible = dOn; const day = Math.max(1, Math.round(lerp(1, 21, pr(t, LS[11], Wt('adds', 11) - 0.5)))); if (dOn && day !== W.lastDay) { W.lastDay = day; const x = W.dc.getContext('2d'); x.clearRect(0, 0, 256, 96); x.fillStyle = 'rgba(20,20,22,0.85)'; x.beginPath(); x.roundRect(0, 0, 256, 96, 22); x.fill(); x.fillStyle = '#ffd24a'; x.font = 'bold 60px sans-serif'; x.textAlign = 'center'; x.fillText('DAY ' + day, 128, 70); W.dct.needsUpdate = true; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [3.4, 1.35, 2.7], cam2: [3.1, 1.2, 2.3], look: [2.1, 0.85, 0.55], fov: 50, shadow: 6, focus: [2.1, 0.85, 0.55] });
    sh(L(1), L(2), { cam: [-2.6, 1.3, 5.6], cam2: [-2.9, 1.2, 5.2], look: [-4.3, 0.8, 2.6], fov: 50, shadow: 6, focus: [-4.1, 0.7, 2.9], robot: { at: [-4.1, 0, 2.9], ry: 0.5, anim: 'Idle' } });
    sh(L(2), L(3), { cam: [-2.88, 0.47, 3.75], cam2: [-2.91, 0.46, 3.71], look: [-3.0, 0.44, 3.6], fov: 42, shadow: 1, focus: [-3.0, 0.43, 3.6] });
    sh(L(3), L(5), { cam: [0.4, 1.25, 2.2], cam2: [0.3, 1.2, 2.0], look: [0.2, 0.4, 0], fov: 48, shadow: 3, focus: [0.2, 0.4, 0] });
    sh(L(5), L(7), { cam: [0.15, 1.15, 1.45], cam2: [0.1, 1.05, 1.3], look: [0, 0.38, 0], fov: 48, shadow: 2.5, focus: [0, 0.35, 0], cut: true });
    sh(L(7), L(8), { cam: [0.62, 0.55, 0.95], cam2: [0.55, 0.52, 0.85], look: [0.2, 0.36, 0.15], fov: 42, shadow: 1, focus: [0.26, 0.36, 0.26], cut: true });
    sh(L(8), L(9), { cam: [0.5, 0.75, 1.45], cam2: [0.45, 0.7, 1.3], look: [0, 0.38, 0], fov: 48, shadow: 2.5, focus: [0, 0.35, 0], cut: true });
    sh(L(9), L(10), { cam: [0.9, 1.3, 1.6], cam2: [0.8, 1.15, 1.4], look: [0, 0.5, 0], fov: 48, shadow: 3, focus: [0, 0.6, 0] });
    sh(L(10), L(11), { cam: [0.75, 0.85, 1.65], cam2: [0.7, 0.8, 1.5], look: [0.33, 0.38, 0], fov: 48, shadow: 2.5, focus: [0.2, 0.3, 0], cut: true });
    sh(L(11), L(12), { cam: [0.1, 1.15, 1.25], cam2: [0.05, 1.05, 1.1], look: [0, 0.3, 0], fov: 50, shadow: 2.5, focus: [0, 0.3, 0], cut: true });
    sh(L(12), D + 1, { cam: [1.3, 1.3, 3.0], cam2: [1.6, 1.45, 3.4], look: [0.4, 0.5, 0], fov: 50, shadow: 6, focus: [0.8, 0.5, 0.3], robot: { at: [1.05, 0, 0.05], ry: -0.8, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['electricity', 0, 'NO ELECTRICITY', 'p'], ['spoil', 0, 'FOOD SPOILS IN A DAY', 'p'], ['cold', 1, 'WET SKIN FEELS COLD', 'n'], ['evaporates', 2, 'EVAPORATION TAKES HEAT', 'ok'], ['clay', 3, 'TWO CLAY POTS', 'n'], ['inside', 4, 'SMALL INSIDE BIG', 'n'], ['sand', 5, 'SAND IN THE GAP', 'n'],
    ['soaked', 6, 'SOAK THE SAND', 'n'], ['holes', 7, 'CLAY HAS TINY HOLES', 'n'], ['seeps', 7, 'WATER SEEPS OUT', 'n'], ['heat', 8, 'EVAPORATION PULLS HEAT OUT', 'ok'], ['cloth', 9, 'WET CLOTH LID', 'n'], ['ten', 10, '10°C+ COOLER INSIDE', 'ok'], ['weeks', 11, 'FRESH FOR WEEKS', 'ok'], ['fridge', 12, 'CLAY POT FRIDGE', 'ok']],
  pins: [],
}, AS);
