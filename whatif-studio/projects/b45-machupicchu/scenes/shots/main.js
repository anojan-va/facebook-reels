// Machu Picchu — photoreal Three.js build reel. A ridge runs along x with a flat top (|z| < 5, y = TOP); the +z slope falls at 52° from z = 5 to 15
// (terraces sit there in line 2), steeper below to a river. Peak (Huayna Picchu) at x = -48. Section views (xray) at V (terrace) and V2 (plaza).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['alps_field', 'farmland_overcast'], tex: ['leafy_grass', 'stone_wall', 'dirty_concrete', 'dry_ground_01', 'coast_sand_01', 'rocky_terrain_02', 'forest_ground_04'], mod: ['shrub_03', 'shrub_04', 'grass_medium_01'] });
const cl = x => Math.max(0, Math.min(1, x)), TOP = 12, NT = 8, TD = 1.25, TH = 1.6, V = [300, 0, 0], V2 = [300, 0, 40];
const crest = x => TOP + 40 * Math.exp(-(((x + 48) / 11) ** 2)) - (x > 16 ? (x - 16) * 0.9 : 0) - (x < -16 && x > -36 ? 6 * Math.sin((x + 16) / 20 * Math.PI) : 0);
const slope = z => { const a = Math.abs(z); return a < 5 ? 0 : a < 15 ? (a - 5) * TH / TD : 10 * TH / TD + 2.6 * Math.pow(a - 15, 1.12); };
const step = (x, z) => (z > 4.2 && z < 16) ? TH * Math.min(1, (z - 4.2) / 0.8) * (1 - Math.min(1, Math.max(0, (Math.abs(x) - 16) / 3))) : 0;
const H = (x, z) => Math.max(-30, crest(x) - slope(z) * (x < -20 ? 0.8 : 1)) - step(x, z) + 0.25 * Math.sin(x * 0.7) * Math.sin(z * 0.5);
const tTop = i => TOP - (i + 1) * TH, tZ = i => 5 + (i + 1) * TD;

reel({
  env: { hdri: 'alps_field', sunI: 2.6, envI: 0.9 }, ground: { tex: 'leafy_grass', radius: 2 },
  build(W) {
    const r = rngf(45); W.ground.position.y = -80;
    const g = new THREE.PlaneGeometry(260, 200, 260, 200); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); g.computeVertexNormals(); metreUV(g);
    W.terrain = W.add(new THREE.Mesh(g, W.pbr('leafy_grass', { rep: 4, tint: '#b4c094' }))); W.terrain.receiveShadow = true;
    W.river = W.add(W.pool(260, 14, '#5a6a58', 0.9, 20)); W.river.position.set(0, -29.5, 30);
    for (let i = 0; i < 60; i++) { const x = -110 + r() * 220, z = (r() < 0.5 ? -1 : 1) * (16 + r() * 40); W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 2 + r() * 3, r() * 6, H(x, z) - 0.2); }
    // terraces (line 2): stone retaining wall + grass top
    const stoneM = W.pbr('stone_wall', { rep: 1.2, tint: '#bdb7aa' }), grass = W.pbr('leafy_grass', { rep: 3, tint: '#a8b884' });
    W.terr = [...Array(NT)].map((_, i) => { const grp = new THREE.Group(); W.add(grp); const y0 = tTop(i), yb = (i < NT - 1 ? tTop(i + 1) : tTop(i) - TH) - 0.6, zf = tZ(i);
      grp.add(W.box(32, y0 - yb, 0.5, stoneM, 0, (y0 + yb) / 2, zf - 0.25, 0.02)); grp.add(W.box(32, 0.15, TD, grass, 0, y0 - 0.07, zf - TD / 2, 0.01)); grp.add(W.box(32, y0 - yb, TD - 0.4, W.pbr('dry_ground_01', { rep: 1.5, tint: '#7a6a52' }), 0, (y0 + yb) / 2 - 0.08, zf - TD / 2 - 0.25, 0.01)); grp.userData.i = i; return grp; });
    // landslide chunk + runoff (line 1)
    W.chunk = W.add(W.box(5, 1.2, 3.2, W.pbr('leafy_grass', { rep: 2, tint: '#b4c094' }), -3, 0, 0, 0.3)); W.chunk.rotation.x = Math.atan(TH / TD);
    W.runF = [-6, -3, 0, 3, 6].map(x => W.add(W.flow([[x, TOP + 0.3, 3], [x + 0.3, TOP - 6, 9.8], [x, -1, 15.5], [x + 1, -12, 19]], '#9fd4ff', 0.08, 8)));
    // city buildings: granite walls + thatch roofs
    const gran = W.pbr('dirty_concrete', { rep: 0.8, tint: '#cfcac0', normal: 1.4 }), thatch = W.pbr('dry_ground_01', { rep: 0.7, tint: '#c9a45a' }), dark = new THREE.MeshStandardMaterial({ color: 0x1a1714, roughness: 0.9 });
    const trap = (w0, w1, h) => { const s = new THREE.Shape(); s.moveTo(-w0 / 2, 0); s.lineTo(w0 / 2, 0); s.lineTo(w1 / 2, h); s.lineTo(-w1 / 2, h); s.lineTo(-w0 / 2, 0); return new THREE.ShapeGeometry(s); };
    W.houses = [[-9, -2.5, 4, 3.2, 0], [-4, -2.6, 3.6, 3, 0.05], [6.5, -2.4, 4.4, 3.2, -0.04], [10.5, -2.6, 3.4, 3, 0], [-8, 2.2, 3.6, 2.8, 0.02], [9, 2.0, 3.8, 3, 0]].map(([x, z, w, d, ry], i) => { const h = 2.6, grp = new THREE.Group(); grp.position.set(x, TOP, z); grp.rotation.y = ry; W.add(grp);
      const wl = W.box(w, h, d, stoneM, 0, h / 2, 0, 0.03); grp.add(wl); [-1, 1].forEach(sg => { const rf = W.box(w + 0.5, 0.25, d * 0.62, thatch, 0, h + 0.85, sg * d * 0.25, 0.05); rf.rotation.x = sg * 0.95; grp.add(rf); });
      const tr = new THREE.Mesh(trap(0.9, 0.6, 1.7), dark); tr.position.set(-w * 0.2, 0.01, d / 2 + 0.02); grp.add(tr); const tw = new THREE.Mesh(trap(0.45, 0.32, 0.55), dark); tw.position.set(w * 0.22, 1.2, d / 2 + 0.02); grp.add(tw); grp.userData.i = i; return grp; });
    // hero wall (lines 7-9): precisely fitted granite blocks on house H at (2, TOP, 2.4) facing +z
    W.hero = new THREE.Group(); W.hero.position.set(2, TOP, 2.4); W.add(W.hero); W.blocks = [];
    let y = 0; const bh = [0.55, 0.45, 0.5, 0.42, 0.48]; bh.forEach((h, row) => { let x = -2.2; while (x < 2.15) { const w = Math.min(2.2 - x, 0.5 + r() * 0.7); const b = W.box(w - 0.012, h - 0.012, 0.5, gran, x + w / 2, y + h / 2, 0, 0.035); b.userData = { row, x0: x + w / 2, y0: y + h / 2, ph: r() * 6, sx: (r() - 0.5), sy: (r() - 0.5) }; W.hero.add(b); W.blocks.push(b); x += w; } y += h; });
    W.heroH = y; W.door = new THREE.Mesh(trap(0.95, 0.62, 1.75), dark); W.door.position.set(-0.9, 0.01, 0.26); W.hero.add(W.door); W.win = new THREE.Mesh(trap(0.5, 0.34, 0.55), dark); W.win.position.set(1.1, 1.15, 0.26); W.hero.add(W.win);
    W.heroRoof = new THREE.Group(); W.hero.add(W.heroRoof); [-1, 1].forEach(sg => { const rf = W.box(5.0, 0.25, 2.0, thatch, 0, W.heroH + 0.8, -1.4 + sg * 0.85, 0.05); rf.rotation.x = sg * 0.95; W.heroRoof.add(rf); }); W.heroBack = W.box(4.4, W.heroH, 2.8, stoneM, 0, W.heroH / 2, -1.6, 0.03); W.hero.add(W.heroBack);
    W.tiltF = [-1, 1].map(sg => W.add(W.flow([[2 + sg * 2.4, TOP + 0.1, 2.75], [2 + sg * 2.3, TOP + 1.4, 2.7], [2 + sg * 2.15, TOP + 2.6, 2.6]], '#ffd24a', 0.04, 3)));
    // water channel + fountains (line 10)
    W.chan = W.add(W.group(W.box(8, 0.25, 0.4, gran, 12, TOP + 0.12, 4.4, 0.02))); const fz = i => tZ(i) - TD + 0.45;
    W.founts = [0, 1, 2, 3, 4].map(i => { const grp = new THREE.Group(); grp.position.set(7.5, tTop(i), fz(i)); W.add(grp); grp.add(W.box(0.9, 0.35, 0.6, gran, 0, 0.17, 0, 0.03)); const wt = W.box(0.75, 0.02, 0.45, W.waterM('#7aa8b8', 0.8, 1), 0, 0.33, 0, 0.005); grp.add(wt); return grp; });
    W.chanF = W.add(W.flow([[16, TOP + 0.28, 4.4], [9, TOP + 0.28, 4.4], [7.6, TOP + 0.2, 4.6]], '#9fd4ff', 0.06, 6));
    W.fallS = [0, 1, 2, 3, 4].map(i => { const s = W.stream(0.05, TH - 0.2, 0xdfe9ee, 0.4); s.position.set(7.5, (i === 0 ? TOP : tTop(i - 1)) + 0.25, fz(i) - 0.05); return W.add(s); });
    // ---- section (xray) at V: two terraces with layers ----
    W.sec = new THREE.Group(); W.sec.position.set(...V); W.add(W.sec); const L3 = 3;
    const lay = (y0, y1, z0, z1, m) => { const b = W.box(L3, y1 - y0, z1 - z0, m, 0, (y0 + y1) / 2, (z0 + z1) / 2, 0.005); W.sec.add(b); return b; };
    W.secParts = []; [[0, 0], [1, -2.2]].forEach(([k, dy]) => { const zf = k * 2.4, zb = zf - 2.4; W.sec.add(W.box(L3 + 0.02, 2.2, 0.45, stoneM, 0, dy - 1.1 + 0.05, zf - 0.22, 0.02));
      W.secParts.push({ k: 0, m: lay(dy - 2.2, dy - 1.4, zb, zf - 0.45, W.pbr('rocky_terrain_02', { rep: 0.6, tint: '#8a8680' })) }, { k: 1, m: lay(dy - 1.4, dy - 0.85, zb, zf - 0.45, W.pbr('coast_sand_01', { rep: 0.3, tint: '#9a948a' })) },
        { k: 2, m: lay(dy - 0.85, dy - 0.45, zb, zf - 0.45, W.pbr('coast_sand_01', { rep: 0.8, tint: '#d8c49a' })) }, { k: 3, m: lay(dy - 0.45, dy, zb, zf - 0.45, W.pbr('forest_ground_04', { rep: 0.8, tint: '#7a5a3a' })) }); });
    W.rocks = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 26; i++) { const m = W.sph(0.16 + r() * 0.14, W.pbr('rocky_terrain_02', { rep: 0.3, tint: '#8a8680' }), (r() - 0.5) * 2.6, -k * 2.2 - 1.9 + r() * 0.35, k * 2.4 - 2.3 + r() * 1.5); m.position.z = Math.min(m.position.z, k * 2.4 - 0.75); W.sec.add(m); W.rocks.push(m); }
    W.secBed = W.box(L3, 3, 6, W.pbr('dry_ground_01', { rep: 1, tint: '#6a5442' }), 0, -5.9, -1, 0.01); W.sec.add(W.secBed);
    W.secPlants = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const m = W.cyl(0.02, 0.03, 0.4, new THREE.MeshStandardMaterial({ color: 0x5a8a3a }), -1 + i * 0.65, -k * 2.2 + 0.2, k * 2.4 - 1.4, 6); W.sec.add(m); W.secPlants.push(m); }
    W.soakF = [-0.9, 0, 0.9].flatMap(x => [0, 1].map(k => { const f = W.flow([[x, -k * 2.2 + 0.6, k * 2.4 - 1.4], [x, -k * 2.2 - 1.0, k * 2.4 - 1.2], [x + 0.1, -k * 2.2 - 2.05, k * 2.4 - 0.8], [x + 0.1, -k * 2.2 - 2.1, k * 2.4 + 0.4]], '#9fd4ff', 0.04, 5); W.sec.add(f); return f; }));
    W.rainS = [...Array(16)].map((_, i) => { const m = W.box(0.012, 0.35, 0.012, new THREE.MeshBasicMaterial({ color: 0xcfe0ee, transparent: true, opacity: 0.6 }), (r() - 0.5) * 2.8, 0, -4 + r() * 6.5, 0.001); m.userData.ph = r(); W.sec.add(m); return m; });
    // ---- plaza section at V2: plaza + deep broken stone ----
    W.sec2 = new THREE.Group(); W.sec2.position.set(...V2); W.add(W.sec2);
    W.sec2.add(W.box(5, 2.6, 0.5, stoneM, -0.6, 1.3, -1.6, 0.03), W.box(6, 0.3, 4, W.pbr('leafy_grass', { rep: 1, tint: '#a8b884' }), 0, -0.15, 0, 0.01), W.box(6, 0.25, 4, W.pbr('forest_ground_04', { rep: 1 }), 0, -0.42, 0, 0.01));
    W.chips = []; for (let i = 0; i < 160; i++) { const m = W.box(0.14 + r() * 0.16, 0.1 + r() * 0.12, 0.14 + r() * 0.16, W.pbr('rocky_terrain_02', { rep: 0.4, tint: '#9a968e' }), (r() - 0.5) * 5.8, -0.6 - r() * 2.3, (r() - 0.5) * 3.8, 0.03); m.rotation.set(r() * 3, r() * 3, r() * 3); W.sec2.add(m); W.chips.push(m); }
    W.sec2.add(W.box(6, 2.4, 0.02, new THREE.MeshStandardMaterial({ color: 0x3a3630, roughness: 1, transparent: true, opacity: 0.0 }), 0, -1.8, -2, 0.001));
    W.sec2.add(W.box(6, 2, 4, W.pbr('dry_ground_01', { rep: 1, tint: '#6a5442' }), 0, -3.9, 0, 0.01));
    W.drainF = [-2, -0.7, 0.7, 2].map(x => { const f = W.flow([[x, 0.4, 0.8], [x, -0.6, 0.6], [x + 0.2, -1.8, 0.8], [x + 0.6, -2.8, 1.2], [x + 2.5, -2.85, 1.4]], '#9fd4ff', 0.04, 5); W.sec2.add(f); return f; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.terrain.visible = W.river.visible = !xr; W.sec.visible = xr && !s.v2; W.sec2.visible = xr && !!s.v2;
    // landslide
    const sl = sm(pr(t, Wt('slide', 1) - 0.8, LS[2] - 0.3)), a = Math.atan(TH / TD); W.chunk.visible = !xr && t > LS[1] - 0.3 && t < LS[2]; const d = 2 + sl * 13; W.chunk.position.set(-3, TOP - Math.sin(a) * d + 0.2, 5 + Math.cos(a) * d * 0.95 - 0.6);
    W.runF.forEach(f => fl(f, !xr && t > LS[1] - 0.3 && t < LS[2] + 0.2, 1.8));
    // terraces from the top down (line 2), walls emphasised in line 3
    W.terr.forEach(gq => { const i = gq.userData.i, k = eo(pr(t, Wt('giant', 2) - 0.3 + i * 0.35, Wt('giant', 2) + 0.3 + i * 0.35)); gq.visible = !xr && k > 0.01; gq.scale.set(Math.max(0.01, k), 1, 1); });
    // city + hero wall
    W.houses.forEach((hq, i) => { const k = eo(pr(t, LS[7] - 0.2 + i * 0.3, LS[7] + 0.5 + i * 0.3)); hq.visible = !xr && k > 0.01; hq.scale.y = Math.max(0.01, k); });
    W.hero.visible = !xr && t > LS[7] - 0.3; const quake = t > LS[8] - 0.1 && t < Wt('settle', 8) + 0.8 ? (1 - pr(t, Wt('shift', 8), Wt('settle', 8) + 0.8)) : 0;
    W.blocks.forEach((b, i) => { const u = b.userData, k = eo(pr(t, LS[7] + 0.2 + i * 0.12, LS[7] + 0.7 + i * 0.12)); b.visible = k > 0.01; const j = quake * 0.03; b.position.set(u.x0 + Math.sin(t * 40 + u.ph) * j * u.sx * 2, u.y0 + (1 - k) * 1.5 + Math.abs(Math.sin(t * 33 + u.ph)) * j * 1.5, 0); });
    const tk = sm(pr(t, Wt('tilts', 9) - 0.3, Wt('inwards', 9) + 0.5)); W.hero.rotation.x = -0.06 * tk; W.door.visible = W.win.visible = t > Wt('doors', 9) - 0.3; W.heroRoof.visible = t > LS[9] - 0.2; W.heroBack.visible = t > LS[7];
    W.tiltF.forEach(f => fl(f, !xr && t > Wt('tilts', 9) - 0.3 && t < Wt('doors', 9) + 0.5, 1));
    // channel + fountains
    const fOn = !xr && t > LS[10] - 0.3; W.chan.visible = fOn; W.founts.forEach(f => { f.visible = fOn; }); fl(W.chanF, fOn, 1.2); W.fallS.forEach((m, i) => { m.visible = fOn && t > LS[10] + 0.6 + i * 0.4; });
    // section: layers build up (line 4), rain soaks down (line 5)
    const lt = [Wt('rocks', 4), Wt('gravel', 4), Wt('sand', 4), Wt('soil', 4)];
    W.secParts.forEach(({ k, m }) => { m.visible = t > lt[k] - 0.4; }); W.rocks.forEach(m => { m.visible = t > lt[0] - 0.4; }); W.secPlants.forEach(m => { m.visible = t > lt[3] + 0.4; });
    W.soakF.forEach(f => fl(f, t > LS[5] - 0.2, 0.9)); W.rainS.forEach(m => { const f = (t * 1.4 + m.userData.ph) % 1; m.visible = xr && t > LS[5] - 0.3; m.position.y = 3.5 - f * 3.8; });
    W.drainF.forEach(f => fl(f, t > Wt('drains', 6) - 0.6, 0.9));
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [44, 30, 34], cam2: [38, 27, 30], look: [-14, 10, 0], fov: 50, shadow: 60, focus: [0, 10, 0] });
    sh(L(1), L(2), { wx: 'storm', cam: [9, 12, 32], cam2: [7, 11, 28], look: [0, 4, 9], fov: 52, shadow: 30, focus: [0, 5, 9] });
    sh(L(2), L(3), { cam: [20, 13, 30], cam2: [17, 12, 27], look: [0, 5, 9], fov: 50, shadow: 30, focus: [0, 5, 9] });
    sh(L(3), L(4), { cam: [4.5, 9.2, 15.5], cam2: [3.6, 9.0, 14.2], look: [0, 7.5, 9], fov: 46, shadow: 12, focus: [0, 7.5, 9], robot: { at: [1.2, tTop(1), tZ(1) - 0.5], ry: 0.4, anim: 'Idle', seq: [[0.8, 'Yes']] } });
    sh(L(4), L(5), { xray: true, cam: [V[0] + 6.5, 0.6, 7.5], cam2: [V[0] + 5.5, 0.3, 6.5], look: [V[0], -1.6, -0.5], fov: 48, shadow: 10, focus: [V[0], -1.5, 0] });
    sh(L(5), L(6), { xray: true, cam: [V[0] + 5, 1.2, 8], cam2: [V[0] + 4.5, 0.8, 7.2], look: [V[0], -1.4, -0.5], fov: 48, shadow: 10, focus: [V[0], -1.5, 0] });
    sh(L(6), L(7), { xray: true, v2: true, cam: [V2[0] + 6, 1.4, V2[2] + 7], cam2: [V2[0] + 5.2, 1.0, V2[2] + 6.2], look: [V2[0], -1.2, V2[2]], fov: 48, shadow: 10, focus: [V2[0], -1, V2[2]] });
    sh(L(7), L(8), { cam: [3.8, TOP + 1.5, 7.2], cam2: [3.3, TOP + 1.4, 6.3], look: [2, TOP + 1.2, 2.4], fov: 46, shadow: 8, focus: [2, TOP + 1.2, 2.4] });
    sh(L(8), L(9), { cam: [3.3, TOP + 1.4, 6.3], cam2: [3.0, TOP + 1.3, 5.8], look: [2, TOP + 1.2, 2.4], fov: 46, shadow: 8, focus: [2, TOP + 1.2, 2.4], shake: 0.04 });
    sh(L(9), L(10), { cam: [7.5, TOP + 2.2, 9.5], cam2: [6.5, TOP + 2.0, 8.5], look: [2, TOP + 1.4, 2.2], fov: 48, shadow: 12, focus: [2, TOP + 1.4, 2.2] });
    sh(L(10), L(11), { cam: [14, 10.5, 15.5], cam2: [12.5, 10, 14], look: [7.5, 8, 7], fov: 48, shadow: 14, focus: [7.5, 8, 7] });
    sh(L(11), L(12), { cam: [58, 38, 44], cam2: [66, 44, 50], look: [-16, 8, 0], fov: 50, shadow: 80, focus: [0, 10, 0] });
    sh(L(12), D + 1, { cam: [17, TOP + 4.5, 15], cam2: [21, TOP + 7, 19], look: [0, TOP + 1, 1], fov: 52, shadow: 40, focus: [6, TOP + 1, 4], robot: { at: [9, TOP, 4.2], ry: 0.65, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['narrow', 0, 'NARROW MOUNTAIN RIDGE', 'n'], ['rains', 0, 'RAIN ALMOST EVERY DAY', 'p'], ['landslides', 1, 'LANDSLIDES', 'p'], ['terraces', 2, 'TERRACES', 'ok'], ['stone', 3, 'STONE RETAINING WALLS', 'n'],
    ['rocks', 4, 'BIG ROCKS', 'n'], ['gravel', 4, 'GRAVEL', 'n'], ['sand', 4, 'SAND', 'n'], ['soil', 4, 'GOOD SOIL', 'ok'], ['soaks', 5, 'RAIN SOAKS DOWN', 'ok'], ['broken', 6, 'DEEP BROKEN STONE', 'n'], ['drains', 6, 'DRAINS UNDERGROUND', 'ok'],
    ['mortar', 7, 'NO MORTAR', 'ok'], ['earthquake', 8, 'EARTHQUAKE', 'p'], ['settle', 8, 'STONES SETTLE BACK', 'ok'], ['tilts', 9, 'WALLS LEAN INWARDS', 'n'], ['trapezium', 9, 'TRAPEZIUM DOORS', 'ok'], ['fountains', 10, 'STONE FOUNTAINS', 'n'],
    ['five', 11, '500+ YEARS', 'ok'], ['machu', 12, 'MACHU PICCHU', 'ok']],
  pins: [],
}, AS);
