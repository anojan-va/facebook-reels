// Roman aqueduct — photoreal Three.js build reel. Springs at x=-30 → gently sloping channel → hill tunnel (x≈-16.5) → two-tier arch bridge over valley (x -7..7) → settling tank (x=18) → city castellum (x=31).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow'], tex: ['leafy_grass', 'dirty_concrete', 'clay_plaster', 'dry_ground_01', 'red_brick_03'],
  mod: ['shrub_03', 'shrub_04', 'rock_07', 'boulder_01', 'grass_medium_01', 'dead_tree_trunk_02'] });
const ss = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
const yc = x => 3.2 - 0.03 * (x + 30);
const hY = (x, z) => { const az = Math.abs(z), off = ss(cl((az - 1.2) / 4));
  let h = yc(Math.min(x, 34)) - 0.5 - 4.8 * (1 - ss(cl((Math.abs(x) - 4) / 3.5))) * (1 - 0.15 * off);
  h += 3.6 * (1 - ss(cl((Math.abs(x + 16.5) - 2.0 - 1.6 * ss(cl((az - 1.6) / 3))) / (0.7 + 1.6 * ss(cl((az - 1.6) / 3)))))) * (1 - 0.3 * ss(cl(az / 12)));
  h += 2.8 * ss(cl((-31.6 - x) / 6)) - 0.7 * (1 - ss(cl(Math.abs(x - 37) / 1.6)));
  return h + 0.18 * Math.sin(x * 0.31 + z * 0.43) * off + 0.1 * Math.sin(z * 0.9 - x * 0.2) * off; };
const NS = 60, segX = i => -30 + i + 0.5;

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 2.6 }, ground: { tex: 'leafy_grass', radius: 1, center: [0, -40, 0] },
  build(W) {
    const r = rngf(27);
    const tg = new THREE.PlaneGeometry(110, 70, 330, 140); tg.rotateX(-Math.PI / 2);
    { const p = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hY(x, z)); uv.setXY(i, x / 5, z / 5); } tg.computeVertexNormals(); }
    W.terr = new THREE.Mesh(tg, W.pbr('leafy_grass', { rep: 1, tint: '#c4c090' })); W.terr.receiveShadow = true; W.add(W.terr);
    W.stone = W.pbr('dirty_concrete', { rep: 0.8, tint: '#e2cfa6' });
    // channel segments (base + 2 walls), water, covers
    const tilt = Math.atan(-0.03); W.seg = []; W.wat = []; W.cov = [];
    W.wA = W.waterM('#5f8f9c', 0.85, 1); W.wB = W.waterM('#5f8f9c', 0.85, 1);
    for (let i = 0; i < NS; i++) { const x = segX(i), y = yc(x); const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = tilt; W.add(g);
      g.add(W.box(1.01, 0.32, 0.86, W.stone, 0, -0.36, 0, 0.01), W.box(1.01, 0.36, 0.13, W.stone, 0, -0.02, 0.365, 0.01), W.box(1.01, 0.36, 0.13, W.stone, 0, -0.02, -0.365, 0.01)); g.children.forEach(c => { c.castShadow = c.receiveShadow = true; });
      W.seg.push(g); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.01, 0.6), x < 17 ? W.wA : W.wB); w.rotation.x = -Math.PI / 2; w.position.y = -0.06; w.renderOrder = 4; g.add(w); W.wat.push(w);
      const c = W.box(1.0, 0.1, 0.92, W.stone, 0, 0.21, 0, 0.01); c.castShadow = true; g.add(c); W.cov.push(c); }
    // two-tier arch bridge over the valley
    const arch = (sh, cx, w, yb, ys, rr) => { const h = new THREE.Path(); h.moveTo(cx - w / 2, yb); h.lineTo(cx + w / 2, yb); h.lineTo(cx + w / 2, ys); h.absarc(cx, ys, rr, 0, Math.PI, false); h.lineTo(cx - w / 2, yb); sh.holes.push(h); };
    const tier = (x0, x1, yb, yt, bay, clear, ys) => { const sh = new THREE.Shape(); sh.moveTo(x0, yb); sh.lineTo(x1, yb); sh.lineTo(x1, yt); sh.lineTo(x0, yt); sh.lineTo(x0, yb);
      for (let cx = x0 + bay / 2; cx < x1; cx += bay) arch(sh, cx, clear, yb + 0.06, ys, clear / 2); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false }); g.translate(0, 0, -0.45);
      { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.5, uv.getY(i) / 2.5); } const m = new THREE.Mesh(g, W.stone); m.castShadow = m.receiveShadow = true; return m; };
    W.bridge = new THREE.Group(); W.bridge.position.y = -3.4; W.add(W.bridge);
    const t1 = tier(-7, 7, 0, 2.8, 2.0, 1.4, 1.5), t2 = tier(-7, 7, 2.8, 5.15, 1.0, 0.68, 4.2); W.bridge.add(t1, t2); W.bridge.add(W.box(14.2, 0.14, 1.0, W.stone, 0, 2.85, 0, 0.01));
    W.archF = []; for (let k = 0; k < 7; k++) { const cx = -6 + k * 2; W.archF.push(W.add(W.flow([[cx - 0.05, -0.9, 0.5], [cx - 0.55, -1.25, 0.5], [cx - 0.95, -2.2, 0.5], [cx - 0.98, -3.2, 0.5]], '#ffd24a', 0.04, 3)), W.add(W.flow([[cx + 0.05, -0.9, 0.5], [cx + 0.55, -1.25, 0.5], [cx + 0.95, -2.2, 0.5], [cx + 0.98, -3.2, 0.5]], '#ffd24a', 0.04, 3))); }
    W.river = W.pool(2.6, 70, '#5a7a74', 0.9, 6); W.river.position.set(0, -2.82, 0); W.add(W.river);
    // tunnel portals
    W.portals = [-19.3, -13.7].map((x, i) => { const g = W.group(W.box(0.3, 1.7, 2.4, W.stone, x, yc(x) + 0.35, 0, 0.03), W.box(0.34, 0.75, 0.9, W.mat.black, x + (i ? 0.02 : -0.02), yc(x) - 0.05, 0, 0.01)); return g; });
    // springs
    W.springs = [[-30.9, -2.2], [-31.2, 1.6], [-29.6, 2.6]].map(([x, z]) => { const d = W.disc(1.0, '#6ea4b0', 0.85); d.position.set(x, hY(x, z) + 0.06, z); W.add(d); return d; });
    W.springF = W.springs.map(d => W.add(W.flow([[d.position.x, d.position.y + 0.05, d.position.z], [-30.2, yc(-30) + 0.3, d.position.z * 0.4], [-29.6, yc(-29.6) - 0.02, 0]], '#bfe8ff', 0.04, 4)));
    // settling tank (x=18)
    const TX = 18, ty = yc(TX); W.tank = W.group(W.box(2.4, 0.9, 0.16, W.stone, TX, ty - 0.45, 0.9, 0.02), W.box(2.4, 0.9, 0.16, W.stone, TX, ty - 0.45, -0.9, 0.02), W.box(0.16, 0.9, 1.96, W.stone, TX - 1.2, ty - 0.45, 0, 0.02), W.box(0.16, 0.9, 1.96, W.stone, TX + 1.2, ty - 0.45, 0, 0.02), W.box(2.4, 0.1, 1.96, W.stone, TX, ty - 0.95, 0, 0.02));
    W.tankW = W.pool(2.24, 1.64, '#6a8e94', 0.6, 2); W.tankW.position.set(TX, ty - 0.1, 0); W.add(W.tankW);
    W.mud = W.box(2.24, 0.02, 1.64, new THREE.MeshStandardMaterial({ color: 0x6a5232, roughness: 1 }), TX, ty - 0.88, 0, 0.004); W.add(W.mud);
    W.grit = new THREE.InstancedMesh(new THREE.SphereGeometry(0.025, 6, 4), new THREE.MeshStandardMaterial({ color: 0x7a5a32, roughness: 1 }), 90); W.grit.frustumCulled = false; W.add(W.grit);
    W.clog = W.box(4, 0.02, 0.58, new THREE.MeshStandardMaterial({ color: 0x7a6040, roughness: 1 }), 23, 0, 0, 0.004); W.clog.rotation.z = tilt; W.add(W.clog);
    W.mudF = [0, 1, 2].map(i => W.add(W.flow([[14 + i * 0.5, yc(14) - 0.05, -0.12 + i * 0.12], [20, yc(20) - 0.05, -0.12 + i * 0.12], [26, yc(26) - 0.05, -0.12 + i * 0.12]], '#c8955a', 0.025, 8)));
    // city: castellum, fountain, baths, homes, foul river, dirty wells
    const cityY = x => hY(x, 0); const CX = 31, cy = yc(30) - 0.1;
    W.castM = W.cyl(1.1, 1.2, 1.4, W.stone, CX, cy - 0.5, 0, 28); W.add(W.castM); W.castW = W.disc(1.0, '#6ea4b0', 0.85); W.castW.position.set(CX, cy + 0.15, 0); W.add(W.castW);
    W.fount = W.group(W.cyl(0.7, 0.75, 0.35, W.stone, 34, hY(34, 3.6) + 0.17, 3.6, 24), W.cyl(0.1, 0.12, 0.7, W.stone, 34, hY(34, 3.6) + 0.5, 3.6, 12)); W.fW = W.disc(0.62, '#7ab4c0', 0.85); W.fW.position.set(34, hY(34, 3.6) + 0.33, 3.6); W.add(W.fW);
    W.fJet = W.stream(0.03, 0.6, 0xdff2ff, 0.45); W.fJet.position.set(34, hY(34, 3.6) + 1.35, 3.6); W.add(W.fJet);
    W.baths = W.group(W.box(3.4, 0.4, 0.2, W.stone, 33.5, hY(33.5, -4) + 0.2, -2.9, 0.02), W.box(3.4, 0.4, 0.2, W.stone, 33.5, hY(33.5, -4) + 0.2, -5.1, 0.02), W.box(0.2, 0.4, 2.4, W.stone, 31.8, hY(33.5, -4) + 0.2, -4, 0.02), W.box(0.2, 0.4, 2.4, W.stone, 35.2, hY(33.5, -4) + 0.2, -4, 0.02));
    W.bathW = W.pool(3.2, 2.0, '#6aa8b4', 0.85, 2); W.bathW.position.set(33.5, hY(33.5, -4) + 0.3, -4); W.add(W.bathW);
    W.pipes = [[[CX + 0.9, cy - 0.6, 0.6], [32.8, cy - 0.7, 2.4], [34, hY(34, 3.6) + 0.3, 3.6]], [[CX + 0.9, cy - 0.6, -0.6], [32.5, cy - 0.7, -2.4], [33.5, hY(33.5, -4) + 0.4, -3.6]], [[CX + 1.0, cy - 0.6, 0], [35, cy - 0.8, 0.4], [39, hY(39, 1) + 0.4, 1]]].map(p => W.add(W.flow(p, '#9fd4ff', 0.05, 5)));
    W.homes = []; for (let i = 0; i < 16; i++) { const x = 36 + (i % 4) * 2.6 + (i > 7 ? 0.8 : 0), z = -7 + Math.floor(i / 4) * 4.2 + r() * 0.6; if (Math.abs(x - 37) < 1.8) continue; const h = W.hut(x, z, 1.8, 1.6, r() * 0.3, { tint: i % 3 ? '#efe2c8' : '#e8cfa8', h: 1.4 }); h.position.y += hY(x, z); W.homes.push(h); }
    W.foul = W.pool(2.4, 70, '#4e3c18', 0.97, 6); W.foul.position.set(37, hY(37, 0) + 0.32, 0); W.add(W.foul);
    W.wells = [[30, 6], [33, 7.5], [29.5, -7]].map(([x, z]) => { const y = hY(x, z); const g = W.group(W.cyl(0.42, 0.45, 0.5, W.stone, x, y + 0.25, z, 20)); const d = W.disc(0.34, '#5a5030', 0.95); d.position.set(x, y + 0.42, z); W.add(d); g.userData.d = d; return g; });
    W.badF = W.add(W.flow([[37, hY(37, 0) + 0.5, -8], [37, hY(37, 0) + 0.5, 0], [37, hY(37, 0) + 0.5, 8]], '#ff8a3a', 0.05, 5));
    W.slopeF = W.add(W.flow([[-29, yc(-29) + 0.5, 0], [-24, yc(-24) + 0.5, 0], [-19, yc(-19) + 0.5, 0]], '#ffd24a', 0.06, 6));
    for (let i = 0; i < 70; i++) { const x = -40 + r() * 84, z = (r() < 0.5 ? -1 : 1) * (3 + r() * 20); if (x > 27 && Math.abs(z) < 9) continue; W.place(['shrub_03', 'shrub_04', 'grass_medium_01', 'rock_07'][i % 4], x, z, 1.2 + r() * 1.4, r() * 6, hY(x, z) - 0.05); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    const front = t < LS[2] ? -31 : t < LS[5] ? lerp(-30, -7, sm(pr(t, Wt('digs', 2), LS[4] - 0.3))) : t < LS[7] ? lerp(-7, 7, pr(t, Wt('arches', 5), LS[6])) : lerp(7, 30.5, pr(t, LS[7], LS[9]));
    const wOn = t > Wt('slope', 3) - 0.5, wFront = front - 0.6;
    W.seg.forEach((g, i) => { g.visible = segX(i) - 0.5 < front; }); W.wat.forEach((w, i) => { w.visible = wOn && segX(i) < wFront; });
    W.cov.forEach((c, i) => { c.visible = t > Wt('covers', 8) - 0.3 + (segX(i) + 30) * 0.03 && !s.open; });
    const bK = eo(pr(t, Wt('builds', 5) - 0.2, Wt('carry', 5) + 0.4)); W.bridge.visible = t > Wt('builds', 5) - 0.2; W.bridge.scale.y = Math.max(0.01, bK);
    W.archF.forEach(f => { f.visible = t > Wt('weight', 6) - 0.3 && t < LS[7]; f.userData.speed = 1.2; });
    W.portals.forEach(p => { p.visible = t > LS[3]; });
    W.springF.forEach(f => { f.visible = t > Wt('springs', 1) - 0.5 && t < LS[5]; f.userData.speed = 1.0; });
    W.slopeF.visible = t > Wt('slope', 3) - 0.3 && t < LS[4]; W.slopeF.userData.speed = 1.2;
    // muddy water (line 9) → settling tank cleans the downstream water (line 10+)
    const muddy = sm(pr(t, Wt('mud', 9) - 0.3, Wt('sand', 9) + 0.3)), clean = sm(pr(t, Wt('sinks', 10) - 0.2, Wt('bottom', 10) + 0.4));
    const MUD = new THREE.Color('#8a6a40'), CLR = new THREE.Color('#5f8f9c'); W.wA.color.copy(CLR).lerp(MUD, muddy * 0.8); W.wB.color.copy(CLR).lerp(MUD, muddy * 0.8 * (1 - clean));
    W.mudF.forEach(f => { f.visible = t > Wt('mud', 9) - 0.3 && t < LS[10]; f.userData.speed = 0.8; });
    const clog = pr(t, Wt('clog', 9) - 0.3, LS[10]); W.clog.visible = t > Wt('clog', 9) - 0.3 && t < Wt('tanks', 10); W.clog.scale.y = 1 + clog * 10; W.clog.position.set(23, yc(23) - 0.2 + clog * 0.1, 0);
    const tOn = t > Wt('tanks', 10) - 0.3; W.tank.visible = W.tankW.visible = W.mud.visible = tOn; W.tank.scale.y = 1; W.mud.scale.y = 1 + 8 * pr(t, Wt('sinks', 10), LS[11]); W.mud.position.y = yc(18) - 0.88 + 0.08 * pr(t, Wt('sinks', 10), LS[11]);
    const segHide = x => tOn && Math.abs(x - 18) < 1.2; W.seg.forEach((g, i) => { if (segHide(segX(i))) g.visible = false; });
    W.grit.visible = tOn && t < LS[12]; if (W.grit.visible) { const rr = rngf(5); for (let i = 0; i < 90; i++) { const f = (t * (0.25 + rr() * 0.2) + rr()) % 1; m4.compose(v.set(16.9 + rr() * 2.2, yc(18) - 0.12 - f * 0.72, -0.75 + rr() * 1.5), q, one); W.grit.setMatrixAt(i, m4); } W.grit.instanceMatrix.needsUpdate = true; }
    // city
    const cityOn = t > LS[11] - 0.3; W.castM.visible = W.castW.visible = cityOn; W.pipes.forEach(f => { f.visible = t > Wt('flows', 11) - 0.3; f.userData.speed = 1.6; });
    W.fJet.visible = t > Wt('fountains', 11) - 0.2; W.bathW.visible = t > Wt('baths', 11) - 0.2; W.fW.visible = W.fJet.visible;
    W.badF.visible = t > Wt('river', 0) - 0.2 && t < LS[1]; W.badF.userData.speed = 0.6;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [42, 3.6, 13], cam2: [40, 3.2, 11.5], look: [32, 0.6, 1], fov: 50, shadow: 16, focus: [33, 0.5, 4], robot: { at: [31.2, hY(31.2, 5.2), 5.2], ry: 0.8, anim: 'Idle', seq: [[2.6, 'No']] } });
    sh(L(1), L(2), { cam: [-23.5, 6.4, 7.5], cam2: [-24.5, 6.0, 6.5], look: [-31, 4.6, 0], fov: 48, shadow: 14, focus: [-31, 4.5, 0] });
    sh(L(2), L(3), { cam: [-24.5, 4.8, 4.6], cam2: [-23.8, 4.6, 4.0], look: [-28, 3.2, 0], look2: [-26.4, 3.1, 0], fov: 48, shadow: 10, focus: [-27, 3.1, 0], robot: { at: [-26.6, yc(-26.6) - 0.45, 1.1], ry: -1.2, anim: 'Idle', seq: [[1.0, 'ThumbsUp']] } });
    sh(L(3), L(4), { cam: [-24, 3.4, 9.5], cam2: [-22, 3.6, 9.5], look: [-24, 2.9, 0], look2: [-22, 2.8, 0], fov: 48, shadow: 14, focus: [-24, 2.8, 0] });
    sh(L(4), L(5), { cam: [-12, 6.8, 6.5], cam2: [-11.2, 6.4, 6.0], look: [0, -1.8, 0], fov: 50, shadow: 16, focus: [-7, 2, 0] });
    sh(L(5), L(6), { cam: [-3, 1.6, 30], cam2: [-1, 1.8, 28], look: [0, -0.4, 0], fov: 50, shadow: 22, focus: [0, 0, 0] });
    sh(L(6), L(7), { cam: [3.2, -1.4, 9.5], cam2: [2.4, -1.2, 8.6], look: [0.8, -1.2, 0], fov: 48, shadow: 12, focus: [1, -1.5, 0.5] });
    sh(L(7), L(8), { cam: [-24.0, 4.4, 2.4], cam2: [-23.2, 4.2, 2.0], look: [-19.3, 3.9, 0], fov: 46, shadow: 10, focus: [-18.6, 3.5, 0] });
    sh(L(8), L(9), { cam: [10.2, yc(10) + 1.3, 2.8], cam2: [11.0, yc(11) + 1.1, 2.4], look: [14.5, yc(14), 0], fov: 46, shadow: 10, focus: [13, yc(13), 0] });
    sh(L(9), L(10), { open: true, cam: [20.4, yc(20) + 0.9, 1.3], cam2: [20.9, yc(21) + 0.8, 1.1], look: [23.2, yc(23) - 0.15, 0], fov: 46, shadow: 8, focus: [22.5, yc(22), 0] });
    sh(L(10), L(11), { open: true, cam: [15.4, yc(15) + 2.0, 3.4], cam2: [15.9, yc(16) + 1.8, 3.1], look: [18, yc(18) - 0.5, 0], fov: 46, shadow: 8, focus: [18, yc(18) - 0.3, 0] });
    sh(L(11), L(12), { cam: [24.5, 4.4, 10], cam2: [25.5, 4.0, 9], look: [32.5, 0.4, 0], fov: 50, shadow: 16, focus: [32, 0.5, 0] });
    sh(L(12), C.DUR + 1, { cam: [-12, 15, 30], cam2: [-10, 18, 34], look: [4, 0, 0], fov: 50, shadow: 40, focus: [0, 0, 0] });
    return sh.list;
  },
  labels: [['clean', 0, 'NO CLEAN WATER', 'p'], ['river', 0, 'FOUL RIVER', 'p'], ['springs', 1, 'CLEAR SPRINGS', 'n'], ['channel', 2, 'STONE CHANNEL', 'n'], ['pumps', 3, 'NO PUMPS', 'p'], ['downhill', 3, 'GENTLE DOWNHILL SLOPE', 'ok'],
    ['valley', 4, 'DEEP VALLEY', 'p'], ['arches', 5, 'STONE ARCHES', 'ok'], ['pillars', 6, 'WEIGHT → PILLARS', 'n'], ['tunnel', 7, 'TUNNEL', 'ok'], ['covers', 8, 'COVERED CHANNEL', 'ok'],
    ['mud', 9, 'MUD + SAND', 'p'], ['clog', 9, 'CLOGS THE CHANNEL', 'p'], ['settling', 10, 'SETTLING TANK', 'ok'], ['tank', 11, 'CITY WATER TANK', 'n'], ['fountains', 11, 'FOUNTAINS · BATHS · HOMES', 'ok'], ['roman', 12, 'ROMAN AQUEDUCT', 'ok']],
  pins: [['ARCH BRIDGE', [0, 1.9, 0.6]], ['TUNNEL', [-16.5, 7.2, 0]], ['SPRINGS', [-30.6, 3.8, 0]]],
}, AS);
