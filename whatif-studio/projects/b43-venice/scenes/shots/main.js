// Venice — photoreal Three.js build reel. Lagoon water at y = 0; island mud top at MY (just under water), soft mud down to CY, hard clay below.
// Our building sits at the origin (footprint 6 x 5). 'xray' shots show a section through the ground at z = 0 (only things with z < 0).
// Canal runs along x between z = 3.5 and 7.5; the city is built in line 9.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['dry_ground_01', 'mud_cracked_dry_03', 'clay_plaster', 'red_brick_03', 'marble_01', 'stone_tiles_02', 'weathered_brown_planks', 'castle_wall_slates', 'stone_wall', 'bark_brown_02'], mod: ['grass_medium_01', 'weed_plant_02'] });
const cl = x => Math.max(0, Math.min(1, x)), MY = -0.4, CY = -4.2, PX = 3, PZ = 2.5, SP = 0.4;

reel({
  env: { hdri: 'dry_meadow', sunI: 2.8 }, ground: { tex: 'dry_ground_01', radius: 2 },
  build(W) {
    const r = rngf(43); W.ground.position.y = -60;
    // lagoon + islands
    W.lagoon = W.add(W.pool(400, 400, '#3e5a56', 0.86, 30)); W.lagoon.position.y = 0;
    W.lagoonFloor = W.add(W.box(400, 0.1, 400, new THREE.MeshStandardMaterial({ color: 0x3a3a2c, roughness: 1 }), 0, -1.6, 0, 0.01));
    const mudM = W.pbr('mud_cracked_dry_03', { rep: 2, tint: '#7a6a52' });
    W.islands = [[0, 0, 9, 7], [-22, 14, 7, 5], [18, -16, 8, 6], [26, 18, 5, 4], [-28, -18, 9, 6]].map(([x, z, a, b]) => { const m = W.sph(1, mudM, x, -0.9, z); m.scale.set(a, 1.15, b); W.add(m); return m; });
    W.reeds = []; for (let i = 0; i < 40; i++) { const k = i % 5, isl = [[0, 0, 9, 7], [-22, 14, 7, 5], [18, -16, 8, 6], [26, 18, 5, 4], [-28, -18, 9, 6]][k], a = r() * 6.28, d = 0.6 + r() * 0.35; const x = isl[0] + Math.cos(a) * isl[2] * d, z = isl[1] + Math.sin(a) * isl[3] * d; W.reeds.push(W.place(i % 2 ? 'grass_medium_01' : 'weed_plant_02', x, z, 1.4 + r(), r() * 6, 0.1)); }
    // rowboats (line 0)
    const hullM = W.pbr('weathered_brown_planks', { rep: 1, tint: '#9a7a5a' });
    W.rowboats = [...Array(4)].map((_, i) => { const g = new THREE.Group(); g.add(W.box(0.9, 0.35, 3, hullM, 0, 0.05, 0, 0.12), W.box(0.5, 0.25, 0.7, hullM, 0, 0.18, 1.5, 0.1)); g.add(W.cyl(0.14, 0.16, 0.5, new THREE.MeshStandardMaterial({ color: [0x6a3a2a, 0x2a4a6a, 0x5a5a2a, 0x7a2a2a][i] }), 0, 0.5, -0.3, 10), W.sph(0.12, new THREE.MeshStandardMaterial({ color: 0xc89a7a }), 0, 0.86, -0.3)); g.userData = { x0: 30 + i * 5, z0: 36 + (i % 2) * 6, ph: r() * 6 }; return W.add(g); });
    // section ground (xray only): soft mud + hard clay + shallow water over the mud
    W.secMud = W.add(W.box(18, MY - CY, 9, W.pbr('mud_cracked_dry_03', { rep: 1.5, tint: '#6a5a44' }), 0, (MY + CY) / 2, -7.5, 0.01));
    W.secClay = W.add(W.box(18, 2.4, 9, W.pbr('clay_plaster', { rep: 1.5, tint: '#8a6a52' }), 0, CY - 1.2, -7.5, 0.01));
    const ghostM = (c, o) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.9, transparent: true, opacity: o, depthWrite: false });
    W.secMudF = W.add(W.box(18, MY - CY, 3, ghostM(0x6a5a44, 0.32), 0, (MY + CY) / 2, -1.5, 0.005)); W.secMudF.renderOrder = 3;
    W.secClayF = W.add(W.box(18, 2.4, 3, ghostM(0x8a6a52, 0.45), 0, CY - 1.2, -1.5, 0.005)); W.secClayF.renderOrder = 3;
    W.secWater = W.add(W.box(18, -MY, 12, W.waterM('#4a7a86', 0.55, 1), 0, MY / 2, -6, 0.005)); W.secWater.renderOrder = 4;
    W.sec = [W.secMud, W.secClay, W.secWater, W.secMudF, W.secClayF];
    // sinking stone house (line 1)
    W.sink = W.add(W.box(5, 4, 4.5, W.pbr('stone_wall', { rep: 1, tint: '#c8bca8' }), 0, MY + 2, -0.5, 0.05));
    // poles
    const poleM = new THREE.MeshPhysicalMaterial({ color: 0xb08a5a, roughness: 0.75, map: W.T.bark_brown_02?.map || null }); W.poleM = poleM;
    W.poles = []; for (let ix = 0; ix <= 2 * PX / SP; ix++) for (let iz = 0; iz <= 2 * PZ / SP; iz++) { const x = -PX + ix * SP, z = -PZ + iz * SP; const m = W.cyl(0.085, 0.06, -0.05 - CY + 0.5, poleM, x, ( -0.05 + CY - 0.5) / 2 + MY + 0.05 - MY, z, 10); m.userData = { x, z, ix, iz, k: (ix + iz * 0.3) / (2 * PX / SP + 4) }; W.poles.push(W.add(m)); }
    W.poleTop = MY + 0.02; W.poles.forEach(m => { m.geometry.translate(0, -m.geometry.parameters.height / 2, 0); m.position.y = W.poleTop; });
    W.hammer = W.add(W.box(0.5, 0.6, 0.5, W.mat.rust, 0, 2, 0, 0.05)); W.frame = W.add(W.group(W.box(0.1, 4, 0.1, W.mat.woodDark, -0.5, 2, 0, 0.01), W.box(0.1, 4, 0.1, W.mat.woodDark, 0.5, 2, 0, 0.01), W.box(1.2, 0.12, 0.12, W.mat.woodDark, 0, 4, 0, 0.01)));
    // rot pole (line 4)
    W.rotPole = W.add(W.cyl(0.1, 0.08, 6, new THREE.MeshPhysicalMaterial({ color: 0xb08a5a, roughness: 0.8 }), 4.6, -1.6, -0.6, 12));
    W.rotSpots = [...Array(14)].map((_, i) => { const a = r() * 6.28, y = 0.15 + r() * 1.2; const m = W.sph(0.03 + r() * 0.035, new THREE.MeshStandardMaterial({ color: [0x3a4a2a, 0x2a2a20, 0x5a5a3a][i % 3], roughness: 1 }), 4.6 + Math.cos(a) * 0.09, y, -0.6 + Math.sin(a) * 0.09); return W.add(m); });
    W.bubbles = [...Array(30)].map((_, i) => { const m = W.sph(0.025 + r() * 0.02, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.6 }), -7 + r() * 14, MY, -0.3 - r() * 4); m.userData = { y0: MY, ph: r() }; return W.add(m); });
    W.minF = [...Array(10)].map((_, i) => { const x = -2.6 + i * 0.6, z = -0.15; return W.add(W.flow([[x + 0.3, -3.2, z + 0.1], [x + 0.12, -2.6, z + 0.05], [x, -2.0, z]], '#e8f4ff', 0.02, 3)); });
    W.oxF = [...Array(6)].map((_, i) => W.add(W.flow([[-6 + i * 2.4, 1.4, -0.3], [-6 + i * 2.4 + 0.2, 0.3, -0.3], [-6 + i * 2.4, MY + 0.08, -0.3]], '#9fd4ff', 0.035, 3)));
    W.blockF = [...Array(6)].map((_, i) => W.add(W.flow([[-2.4 + i * 1, MY + 0.05, -0.12], [-2.4 + i * 1, -0.05, -0.12], [-2.4 + i * 1, 0.25, -0.12]], '#ff6a3a', 0.035, 2)));
    // planks + stone layer + our building
    const plank = W.pbr('weathered_brown_planks', { rep: 1, tint: '#8a6a4a' }); W.planks = [];
    for (let i = 0; i < 14; i++) W.planks.push(W.add(W.box(6.6, 0.1, 0.36, plank, 0, MY + 0.08, -2.5 + i * 0.38, 0.01)));
    for (let i = 0; i < 17; i++) W.planks.push(W.add(W.box(0.36, 0.1, 5.4, plank, -3.1 + i * 0.38, MY + 0.18, 0, 0.01)));
    W.stone = W.add(W.box(6.4, 1.2, 5.2, W.pbr('marble_01', { rep: 1, tint: '#f2efe6' }), 0, MY + 0.23 + 0.6, 0, 0.02)); W.SY = MY + 1.43;
    // city blocks (fondamenta) + buildings
    const pave = W.pbr('stone_tiles_02', { rep: 1.6, tint: '#d8cfc0' });
    W.blocks = [[0, -6.5, 34, 19], [0, 11.5, 34, 8]].map(([x, z, w, d]) => W.add(W.box(w, 0.9, d, pave, x, W.SY - 0.45, z, 0.02)));
    W.blocks.push(W.add(W.box(20, 0.9, 1.2, pave, -12.5, W.SY - 0.45, 2.9, 0.02)), W.add(W.box(20, 0.9, 1.2, pave, 12.5, W.SY - 0.45, 2.9, 0.02)));
    W.frontQuay = W.add(W.box(6.4, 0.9, 1.0, pave, 0, W.SY - 0.45, 3.0, 0.02));
    const cols = ['#d9a070', '#c8735a', '#e3c08a', '#b65a48', '#e8d0a8', '#d08a6a'], winM = new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 0.4 }), roofM = W.pbr('castle_wall_slates', { rep: 1, tint: '#b0603c' });
    W.bld = []; const B = (x, z, w, d, h, ci, face, o = {}) => { const g = new THREE.Group(); g.position.set(x, W.SY, z); W.add(g); g.add(W.box(w, h, d, W.pbr('clay_plaster', { rep: 2.2, tint: cols[ci % cols.length] }), 0, h / 2, 0, 0.04));
      const nf = Math.max(1, Math.floor(h / 2.6)), nw = Math.max(1, Math.floor(w / 1.4)); for (let f = 0; f < nf; f++) for (let k = 0; k < nw; k++) { const wx = -w / 2 + (k + 0.5) * w / nw, wy = 1.3 + f * 2.5; const wm = W.box(o.arch ? 0.5 : 0.55, o.arch ? 1.4 : 1.1, 0.06, winM, wx, wy, face * (d / 2 + 0.01), 0.01); g.add(wm); if (o.arch) g.add(W.cyl(0.25, 0.25, 0.06, winM, wx, wy + 0.7, face * (d / 2 + 0.01), 16)).children; }
      g.children.filter(m => m.geometry?.type === 'CylinderGeometry').forEach(m => { m.rotation.x = Math.PI / 2; });
      const rf = W.box(w + 0.3, 0.12, d + 0.3, roofM, 0, h + 0.06, 0, 0.01); g.add(rf); g.userData.k = W.bld.length; W.bld.push(g); return g; };
    W.ours = B(0, 0, 6, 4.8, 7.5, 0, 1);
    [[-7.5, 0, 6.5, 4.8, 9, 1], [7.5, 0, 6.5, 4.8, 8, 2], [-13.5, 0, 5, 4.8, 7, 3], [13.5, 0, 5, 4.8, 9.5, 4]].forEach(a => B(...a, 1));
    [[-13, 11, 6, 6, 8, 5], [-7, 11, 5.5, 6, 10, 2], [8, 11, 5, 6, 8.5, 3], [13.5, 11, 5.5, 6, 7.5, 1]].forEach(a => B(...a, -1));
    W.palace = B(0.5, 11, 9, 6, 11, 4, -1, { arch: true });
    [[-10, -7, 8, 6, 9, 3], [10, -8, 7, 7, 8, 5], [0, -7.5, 6, 6, 8, 1]].forEach(a => B(...a, 1));
    W.camp = new THREE.Group(); W.camp.position.set(-6, W.SY, -12); W.add(W.camp); const br = W.pbr('red_brick_03', { rep: 1, tint: '#c88a6a' }); W.camp.add(W.box(2.4, 17, 2.4, br, 0, 8.5, 0, 0.03), W.box(2.8, 2.2, 2.8, W.pbr('marble_01', { rep: 1 }), 0, 18.1, 0, 0.03)); const pyr = new THREE.Mesh(new THREE.ConeGeometry(1.9, 4, 4), new THREE.MeshPhysicalMaterial({ color: 0x5a7a6a, metalness: 0.5, roughness: 0.4 })); pyr.position.y = 21.2; pyr.rotation.y = Math.PI / 4; W.camp.add(pyr);
    W.church = new THREE.Group(); W.church.position.set(8, W.SY, -13); W.add(W.church); W.church.add(W.box(9, 8, 8, W.pbr('marble_01', { rep: 2, tint: '#eee8dc' }), 0, 4, 0, 0.04)); const dm = W.sph(3.2, new THREE.MeshPhysicalMaterial({ color: 0x8a9a92, metalness: 0.5, roughness: 0.45 }), 0, 8, 0); dm.scale.y = 1.1; W.church.add(W.cyl(3.0, 3.0, 1.4, W.pbr('marble_01', { rep: 2 }), 0, 8.4, 0, 32), dm);
    // canal boats (line 10+)
    W.vap = new THREE.Group(); W.add(W.vap); W.vap.add(W.box(7, 1.0, 2.2, W.mat.white, 0, 0.2, 0, 0.2), W.box(4.2, 1.2, 1.9, new THREE.MeshPhysicalMaterial({ color: 0xd8dcd8, roughness: 0.3, clearcoat: 0.5 }), -0.4, 1.3, 0, 0.1), W.box(4.3, 0.5, 2.0, W.mat.glass, -0.4, 1.4, 0, 0.05), W.box(7.1, 0.12, 2.25, W.mat.yellow, 0, 0.62, 0, 0.02));
    W.gond = new THREE.Group(); W.add(W.gond); const gm = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: 0.25, clearcoat: 0.8 }); W.gond.add(W.box(0.9, 0.35, 6, gm, 0, 0.1, 0, 0.15)); [-1, 1].forEach(s => { const e = W.box(0.25, 0.9, 0.6, gm, 0, 0.5, s * 3.0, 0.08); e.rotation.x = s * 0.5; W.gond.add(e); }); W.gond.add(W.cyl(0.13, 0.15, 0.6, new THREE.MeshStandardMaterial({ color: 0xffffff }), 0, 0.6, -2.2, 12), W.cyl(0.14, 0.14, 0.06, new THREE.MeshStandardMaterial({ color: 0x1a1a1a }), 0, 1.0, -2.2, 16), W.sph(0.12, new THREE.MeshStandardMaterial({ color: 0xc89a7a }), 0, 1.05, -2.2), W.line([0.3, 0.9, -2.2], [0.5, -0.2, -3.2], 0.025, W.mat.wood));
    W.poles2 = [[-2, 3.7], [2.2, 3.7]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(W.cyl(0.1, 0.1, 3.2, new THREE.MeshStandardMaterial({ color: 0xf2f0ea }), 0, 1.2, 0, 12)); for (let k = 0; k < 4; k++) g.add(W.cyl(0.105, 0.105, 0.25, new THREE.MeshStandardMaterial({ color: 0x2a4aa8 }), 0, 0.5 + k * 0.6, 0, 12)); return W.add(g); });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.lagoon.visible = !xr; W.lagoonFloor.visible = !xr; W.sec.forEach(m => { m.visible = xr; });
    const city = t > LS[9] - 0.4; W.islands.forEach((m, i) => { m.visible = !xr && (i > 0 || !city); }); W.reeds.forEach((m, i) => { m.visible = !xr && t < LS[2] && (i % 5 !== 0); });
    W.rowboats.forEach((g, i) => { const u = g.userData, k = cl(t / 6); g.visible = t < LS[1]; g.position.set(lerp(u.x0, 6 + i * 3, k), 0.05 + Math.sin(t * 2 + u.ph) * 0.03, lerp(u.z0, 12 + i * 2, k)); g.rotation.y = Math.atan2(-(u.x0 - 6), -(u.z0 - 12)) + Math.PI; });
    // sinking house
    const sk = sm(pr(t, Wt('sink', 1) - 1.0, LS[2] - 0.2)); W.sink.visible = t > LS[1] - 0.3 && t < LS[2]; W.sink.position.y = MY + 2 - sk * 2.2; W.sink.rotation.z = sk * 0.12;
    // poles: first three driven one at a time (line 2), then the rest fill in (line 3)
    const n0 = [W.poles.find(p => p.userData.ix === 7 && p.userData.iz === 2), W.poles.find(p => p.userData.ix === 4 && p.userData.iz === 2), W.poles.find(p => p.userData.ix === 10 && p.userData.iz === 2)];
    const td = [Wt('drives', 2) - 0.2, Wt('mud', 2), Wt('clay', 2) + 0.3];
    let hx = 0, hy = 4;
    W.poles.forEach(m => { const u = m.userData, j = n0.indexOf(m); let k, on;
      if (j >= 0) { k = eo(pr(t, td[j], td[j] + 1.6)); on = t > td[j] - 0.4; if (t > td[j] - 0.4 && t < td[j] + 1.8) { hx = u.x; hy = W.poleTop + 4.2 * (1 - k) + 0.6 + Math.abs(Math.sin(t * 7)) * 0.4; } }
      else { const t0 = LS[3] - 0.2 + u.k * 3.2; k = eo(pr(t, t0, t0 + 0.5)); on = t > t0; }
      m.visible = on && (!xr || u.z < 0.01); m.position.y = W.poleTop + (1 - k) * 4.2; });
    W.hammer.visible = W.frame.visible = t > LS[2] - 0.2 && t < LS[3] - 0.1; W.hammer.position.set(hx, hy, 0); W.frame.position.x = hx;
    const mk = sm(pr(t, Wt('minerals', 6) - 0.3, Wt('harder', 6) + 0.5)); W.poleM.color.set('#b08a5a').lerp(new THREE.Color('#6a5e50'), mk);
    // rot pole + oxygen
    const rOn = t > LS[4] - 0.3 && t < LS[6]; W.rotPole.visible = rOn; W.rotSpots.forEach((m, i) => { m.visible = rOn && t > LS[4] + 0.2 + i * 0.08; });
    W.bubbles.forEach(m => { const u = m.userData, f = ((t * 0.35 + u.ph) % 1); m.visible = t > LS[5] - 0.2 && t < LS[6]; m.position.y = u.y0 + f * (-MY - 0.02); });
    W.oxF.forEach(f => fl(f, t > Wt('oxygen', 5) - 0.5 && t < LS[6], 1.2)); W.minF.forEach(f => fl(f, t > Wt('minerals', 6) - 0.3 && t < LS[7], 0.8));
    // planks, stone, water blocked
    W.planks.forEach((m, i) => { m.visible = t > Wt('planks', 7) - 0.8 + i * 0.07 && (!xr || m.position.z - 0.2 < 0.01 || m.geometry.parameters.depth > 3); });
    const stk = eo(pr(t, Wt('stone', 8) - 0.4, Wt('stone', 8) + 0.6)); W.stone.visible = stk > 0.01; W.stone.scale.y = Math.max(0.01, stk); W.stone.position.y = MY + 0.23 + 0.6 * stk;
    W.blockF.forEach(f => fl(f, t > Wt('salty', 8) - 0.3 && t < LS[9], 0.8));
    // city
    W.bld.forEach((g, i) => { const k = eo(pr(t, (g === W.ours ? Wt('houses', 9) - 0.6 : LS[9] - 0.2 + (i % 7) * 0.35), (g === W.ours ? Wt('houses', 9) + 0.4 : LS[9] + 0.8 + (i % 7) * 0.35))); g.visible = k > 0.01 && !xr; g.scale.set(1, Math.max(0.01, k), 1); });
    W.palace.visible = W.palace.visible && t > Wt('palaces', 9) - 0.6;
    const ck = eo(pr(t, Wt('churches', 9) - 0.5, Wt('churches', 9) + 0.6)); [W.camp, W.church].forEach(g => { g.visible = ck > 0.01 && !xr; g.scale.set(1, Math.max(0.01, ck), 1); });
    W.blocks.forEach(m => { m.visible = city && !xr; }); W.frontQuay.visible = city && !xr;
    // boats
    const bOn = t > LS[10] - 0.3; W.vap.visible = W.gond.visible = bOn && !xr; W.poles2.forEach(g => { g.visible = bOn && !xr && t < LS[12]; });
    W.vap.position.set(lerp(6, -30, pr(t, LS[10] - 0.3, LS[12])), 0.05 + Math.sin(t * 1.7) * 0.03, 5.9); W.gond.position.set(lerp(-18, -8, pr(t, LS[10], C.DUR)), 0.08, 4.6); W.gond.rotation.y = Math.PI / 2;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [34, 14, 46], cam2: [28, 11, 38], look: [6, 0, 8], fov: 50, shadow: 50, focus: [6, 0, 6] });
    sh(L(1), L(2), { xray: true, cam: [0, -0.6, 15], cam2: [0, -0.9, 13.5], look: [0, -1.3, -1], fov: 50, shadow: 14, focus: [0, -1, -1] });
    sh(L(2), L(3), { xray: true, cam: [3, -0.8, 11.5], cam2: [2.4, -1.2, 10.5], look: [0, -1.9, -1], fov: 50, shadow: 12, focus: [0, -2, -1], robot: { at: [-2.2, MY, -0.8], ry: 0.6, anim: 'Idle', seq: [[0.8, 'Punch'], [2.6, 'Punch']] } });
    sh(L(3), L(4), { xray: true, cam: [6.5, 2.8, 11], cam2: [5.5, 2.2, 10], look: [0, -1.6, -1.5], fov: 50, shadow: 14, focus: [0, -1.5, -1.5] });
    sh(L(4), L(5), { xray: true, cam: [8, 0.6, 7.5], cam2: [7.4, 0.5, 6.8], look: [4.4, -0.2, -0.6], fov: 46, shadow: 8, focus: [4.6, 0, -0.6] });
    sh(L(5), L(6), { xray: true, cam: [3, -0.4, 9], cam2: [2.4, -0.8, 8.2], look: [0, -1.6, -1], fov: 50, shadow: 10, focus: [0, -1.5, -1] });
    sh(L(6), L(7), { xray: true, cam: [1.4, -2.0, 5], cam2: [1.0, -2.2, 4.4], look: [0, -2.4, -1], fov: 48, shadow: 8, focus: [0, -2.4, -1] });
    sh(L(7), L(8), { xray: true, cam: [6, 1.6, 9.5], cam2: [5.4, 1.2, 8.6], look: [0, -0.4, -1], fov: 48, shadow: 10, focus: [0, -0.3, -1] });
    sh(L(8), L(9), { xray: true, cam: [5.5, 1.6, 8.5], cam2: [5, 1.4, 7.8], look: [0, 0.2, -1], fov: 48, shadow: 10, focus: [0, 0.3, -1] });
    sh(L(9), L(10), { cam: [32, 22, 36], cam2: [28, 19, 32], look: [0, 4, 0], fov: 50, shadow: 40, focus: [0, 3, 0] });
    sh(L(10), L(11), { cam: [12, 2.4, 5.4], cam2: [10, 2.3, 5.6], look: [-4, 2, 5.4], fov: 50, shadow: 20, focus: [0, 1, 5] });
    sh(L(11), L(12), { cam: [44, 28, 54], cam2: [52, 34, 64], look: [0, 3, 0], fov: 50, shadow: 60, focus: [0, 3, 0] });
    sh(L(12), D + 1, { cam: [9.5, 3.4, 6.6], cam2: [12.5, 4.6, 6.9], look: [-1, 3.6, 1.6], fov: 54, shadow: 22, focus: [0, 2, 2], robot: { at: [0.5, W_SY(), 3.05], ry: 0.9, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['lagoon', 0, 'SHALLOW LAGOON', 'n'], ['muddy', 0, 'MUDDY ISLANDS', 'n'], ['sink', 1, 'SOFT MUD — IT SINKS', 'p'], ['poles', 2, 'WOODEN POLES', 'n'], ['clay', 2, 'DOWN TO HARD CLAY', 'ok'],
    ['thousands', 3, 'THOUSANDS PER BUILDING', 'n'], ['rot', 4, 'WON\u2019T IT ROT?', 'p'], ['oxygen', 5, 'NO OXYGEN = NO ROT', 'ok'], ['minerals', 6, 'MINERALS HARDEN IT', 'ok'], ['planks', 7, 'WOODEN PLANKS', 'n'],
    ['stone', 8, 'WATERPROOF STONE', 'ok'], ['houses', 9, 'HOUSES', 'n'], ['churches', 9, 'CHURCHES', 'n'], ['palaces', 9, 'PALACES', 'n'], ['canals', 10, 'CANALS', 'n'], ['buses', 10, 'BOATS = BUSES', 'ok'],
    ['thousand', 11, '1,000+ YEARS', 'ok'], ['venice', 12, 'VENICE', 'ok']],
  pins: [],
}, AS);
function W_SY() { return -0.4 + 1.43; }
