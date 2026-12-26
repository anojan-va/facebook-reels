// Clay bread oven — photoreal Three.js build reel. Courtyard at the origin: stone base (0.9 m), fire-brick floor, sand dome mould,
// thick clay dome (doorway cut), clay-straw insulation, sand dug out, fire for 2 h, ashes raked, bread baked by stored heat (see-through view).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'dry_meadow'], tex: ['castle_wall_slates', 'red_brick_03', 'coast_sand_01', 'clay_plaster', 'dry_ground_01', 'weathered_brown_planks', 'clay_block_wall'], mod: ['wooden_crate_01', 'barrel_03', 'planter_pot_clay', 'painted_wooden_bench', 'wooden_bucket_02', 'shrub_03'] });
const BY = 0.9, FL = BY + 0.08, cl = x => Math.max(0, Math.min(1, x));
const dome = (r, w, h, mat, side) => { const g = new THREE.SphereGeometry(r, 120, 60, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed(); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; const P = [], N = [], U = [];
  for (let i = 0; i < p.count; i += 3) { let cx = 0, cy = 0, cz = 0; for (let j = 0; j < 3; j++) { cx += p.getX(i + j) / 3; cy += p.getY(i + j) / 3; cz += p.getZ(i + j) / 3; } if (w > 0 && cz > 0 && ((Math.abs(cx) < w && cy < 0.24) || (cx * cx + (cy - 0.24) * (cy - 0.24) < w * w))) continue; for (let j = 0; j < 3; j++) { P.push(p.getX(i + j), p.getY(i + j), p.getZ(i + j)); N.push(n.getX(i + j), n.getY(i + j), n.getZ(i + j)); U.push(u.getX(i + j) * 4, u.getY(i + j) * 2); } }
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ng.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const m = new THREE.Mesh(ng, mat); if (side) m.material.side = side; m.castShadow = true; m.receiveShadow = true; m.position.y = FL; return m; };

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 3.8, envI: 1.1 }, ground: { tex: 'dry_ground_01', rep: 3, radius: 120 },
  build(W) {
    const r = rngf(79);
    const stone = W.pbr('castle_wall_slates', { rep: 1 }), brick = W.pbr('red_brick_03', { rep: 1, tint: '#e0c0a0' }), sandT = W.pbr('coast_sand_01', { rep: 1 }), clayT = W.pbr('clay_plaster', { rep: 1 });
    W.base = W.group(W.box(2.6, BY, 2.6, stone, 0, BY / 2, 0, 0.01));
    W.bricks = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const x = -1.05 + i * 0.35, z = -1.05 + j * 0.35; if (x * x + z * z > 1.15) continue; const m = W.box(0.33, 0.08, 0.33, brick, x, BY + 0.04, z, 0.001); W.add(m); W.bricks.push(m); }
    W.sand = dome(0.82, 0, 0, new THREE.MeshStandardMaterial({ map: sandT.map, normalMap: sandT.normalMap, color: 0xe8d4a8, roughness: 1 })); W.add(W.sand);
    W.clayM = new THREE.MeshStandardMaterial({ map: clayT.map, normalMap: clayT.normalMap, color: 0xa86a48, roughness: 0.95, transparent: true, opacity: 1, emissive: 0x000000 });
    W.clay = dome(1.0, 0.3, 0.55, W.clayM, THREE.DoubleSide); W.add(W.clay); W.clayIn = dome(0.84, 0.3, 0.55, new THREE.MeshStandardMaterial({ color: 0x5a3420, roughness: 1, side: THREE.BackSide, emissive: 0x000000 })); W.add(W.clayIn);
    const sc = document.createElement('canvas'); sc.width = sc.height = 256; const sx = sc.getContext('2d'); sx.fillStyle = '#b8945a'; sx.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { sx.strokeStyle = r() < 0.5 ? 'rgba(232,200,120,0.8)' : 'rgba(120,90,50,0.6)'; sx.lineWidth = 1.2; const x = r() * 256, y = r() * 256, a = r() * 6.28; sx.beginPath(); sx.moveTo(x, y); sx.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); sx.stroke(); }
    const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; st.wrapS = st.wrapT = THREE.RepeatWrapping;
    W.strawM = new THREE.MeshStandardMaterial({ map: st, roughness: 1, transparent: true, opacity: 1 }); W.straw = dome(1.14, 0.32, 0.6, W.strawM, THREE.DoubleSide); W.add(W.straw);
    W.arch = W.add(new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.075, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ map: clayT.map, color: 0x9a6040, roughness: 1 }))); W.arch.position.set(0, FL + 0.24, 1.08); W.posts = [-0.31, 0.31].map(x => W.add(W.box(0.15, 0.26, 0.2, new THREE.MeshStandardMaterial({ map: clayT.map, color: 0x9a6040, roughness: 1 }), x, FL + 0.12, 1.08, 0.001)));
    // clay mixing pit
    W.pit = W.add(W.box(1.8, 0.05, 1.8, W.pbr('weathered_brown_planks', { rep: 1 }), -3.2, 0.03, 1.6, 0.001)); W.mixM = new THREE.MeshStandardMaterial({ map: clayT.map, color: 0xd8b888, roughness: 1 }); W.mixPile = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.18, 28), W.mixM); W.mixPile.position.set(-3.2, 0.12, 1.6); W.add(W.mixPile);
    W.prints = [...Array(8)].map((_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.08, 10), new THREE.MeshStandardMaterial({ color: 0x6a4028, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(-3.6 + (i % 4) * 0.25, 0.215, 1.3 + Math.floor(i / 4) * 0.5); W.add(m); return m; });
    W.dug = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 20), new THREE.MeshStandardMaterial({ map: sandT.map, color: 0xe8d4a8, roughness: 1 })); W.dug.position.set(1.0, 0.2, 2.0); W.add(W.dug);
    // fire, smoke, embers, bread, door
    W.fireL = new THREE.PointLight(0xff7a2a, 0, 6, 1.5); W.fireL.position.set(0, FL + 0.35, 0); W.add(W.fireL);
    W.flames = [...Array(9)].map((_, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.45, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffa020 : 0xff5a10, transparent: true, opacity: 0.85 })); m.userData = { x: (r() - 0.5) * 0.6, z: (r() - 0.5) * 0.5, ph: r() }; W.add(m); return m; });
    W.logs = W.group(); for (let i = 0; i < 4; i++) { const m = W.cyl(0.05, 0.05, 0.6, new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: 1, emissive: 0x2a0a00 }), 0, FL + 0.06, 0, 8); m.rotation.set(Math.PI / 2, 0, i * 0.8); W.logs.add(m); }
    W.smoke = [...Array(14)].map(() => { const m = W.sph(0.12, new THREE.MeshStandardMaterial({ color: 0x8a8a8a, transparent: true, opacity: 0.4, roughness: 1, depthWrite: false }), 0, 0, 0); m.userData = { ph: r(), a: r() * 6.28 }; W.add(m); return m; });
    W.embers = [...Array(12)].map(() => { const m = W.sph(0.04, new THREE.MeshBasicMaterial({ color: 0xff5a1a }), 0, 0, 0); m.userData = { x: (r() - 0.5) * 0.5, ph: r() }; W.add(m); return m; });
    W.breadM = new THREE.MeshStandardMaterial({ color: 0xe8d0a0, roughness: 0.7 }); W.bread = [[-0.3, -0.2], [0.25, -0.25], [0, 0.25], [-0.32, 0.3], [0.32, 0.2]].map(([x, z]) => { const m = W.sph(0.16, W.breadM, x, FL + 0.08, z); m.scale.set(1.25, 0.6, 0.9); W.add(m); return m; });
    W.heatF = [...Array(6)].map((_, i) => { const a = i / 6 * Math.PI * 2; const f = W.flow([[Math.cos(a) * 0.8, FL + 0.5, Math.sin(a) * 0.8], [Math.cos(a) * 0.4, FL + 0.25, Math.sin(a) * 0.4]], '#ff7a3a', 0.035, 2); W.add(f); return f; });
    W.door = W.add(W.box(0.72, 0.62, 0.05, W.pbr('weathered_brown_planks', { rep: 1, tint: '#9a7a5a' }), 0, FL + 0.28, 1.17, 0.001));
    W.board = W.add(W.box(1.2, 0.05, 0.6, W.pbr('weathered_brown_planks', { rep: 1, tint: '#c8a070' }), 2.0, 0.85, 1.6, 0.001)); W.add(W.box(0.1, 0.8, 0.1, W.pbr('weathered_brown_planks', { rep: 1 }), 2.0, 0.4, 1.6, 0.001));
    W.loaves = [0, 1, 2].map(i => { const m = W.sph(0.15, new THREE.MeshStandardMaterial({ color: 0x9a5a28, roughness: 0.6 }), 1.65 + i * 0.35, 0.93, 1.6); m.scale.set(1.25, 0.6, 0.9); W.add(m); return m; });
    W.place('wooden_crate_01', -2.4, -1.8, 1, 0.3, 0); W.place('barrel_03', -3.4, -1.2, 1, 0, 0); W.place('planter_pot_clay', 3, -1.6, 1.2, 0, 0); W.place('wooden_bucket_02', -2.2, 2.8, 1, 0.5, 0);
    W.add(W.box(14, 2.2, 0.4, W.pbr('clay_block_wall', { rep: 1 }), 0, 1.1, -4.5, 0.01)); W.add(W.box(0.4, 2.2, 9, W.pbr('clay_block_wall', { rep: 1 }), -7, 1.1, 0, 0.01));
    for (let i = 0; i < 10; i++) { const a = r() * 6.28, d = 12 + r() * 20; W.place('shrub_03', Math.cos(a) * d, Math.sin(a) * d, 1.4 + r(), r() * 6); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const bk = eo(pr(t, LS[1] - 0.3, LS[1] + 1.4)); W.base.visible = bk > 0.01; W.base.position.y = -(1 - bk) * BY;
    W.bricks.forEach((m, i) => m.visible = t > Wt('bricks', 2) - 0.6 + i * 0.05);
    const sk = sm(pr(t, Wt('sand', 3) - 0.5, Wt('dome', 3) + 0.5)), dig = sm(pr(t, Wt('digs', 7) - 0.3, LS[8] - 0.3)); W.sand.visible = sk > 0.01 && dig < 0.99; W.sand.scale.set(sk * (1 - dig * 0.98), sk * (1 - dig), sk * (1 - dig * 0.98)); W.dug.visible = dig > 0.02; W.dug.scale.setScalar(dig);
    const mOn = t > LS[4] - 0.5 && t < LS[6]; W.pit.visible = W.mixPile.visible = mOn; const mk = sm(pr(t, LS[4], Wt('stamps', 4) + 1)); W.mixM.color.setRGB(lerp(0.85, 0.66, mk), lerp(0.72, 0.42, mk), lerp(0.53, 0.28, mk)); W.prints.forEach((m, i) => m.visible = mOn && t > Wt('feet', 4) - 0.3 + i * 0.15);
    const ck = eo(pr(t, Wt('packs', 5) - 0.4, Wt('doorway', 5) - 0.2)); W.clay.visible = W.clayIn.visible = ck > 0.01; W.clay.scale.setScalar(Math.max(0.01, 0.82 + 0.18 * ck)); W.arch.visible = t > Wt('doorway', 5) - 0.2; W.posts.forEach(m => m.visible = W.arch.visible);
    const stk = eo(pr(t, Wt('straw', 6) - 0.5, LS[7] - 0.5)); W.straw.visible = stk > 0.01; W.straw.scale.setScalar(Math.max(0.01, 0.88 + 0.12 * stk));
    const dry = sm(pr(t, LS[7] - 0.3, Wt('digs', 7))); W.strawM.color.setRGB(lerp(0.85, 1.1, dry), lerp(0.85, 1.05, dry), lerp(0.85, 0.95, dry));
    // fire
    const fire = t > Wt('fire', 8) - 0.4 && t < Wt('ashes', 10) - 0.3, heat = sm(pr(t, Wt('fire', 8), LS[10])) * (1 - 0.3 * sm(pr(t, LS[10], LS[12])));
    W.logs.visible = fire; W.fireL.intensity = fire ? 8 + 3 * Math.sin(t * 13) : heat * 2; W.flames.forEach(m => { const u = m.userData, f = (t * 1.8 + u.ph) % 1; m.visible = fire; m.position.set(u.x, FL + 0.18 + f * 0.25, u.z); m.scale.set(1 - f * 0.6, 0.7 + Math.sin(t * 15 + u.ph * 9) * 0.25, 1 - f * 0.6); });
    W.smoke.forEach(m => { const u = m.userData, f = (t * 0.25 + u.ph) % 1; m.visible = fire; m.position.set(Math.sin(u.a + t * 0.5) * 0.15 * f, FL + 0.65 + f * 2.2, 1.15 + f * 0.3); m.scale.setScalar(0.6 + f * 2); m.material.opacity = 0.35 * (1 - f); });
    W.clayIn.material.emissive.setRGB(0.55 * heat, 0.12 * heat, 0.02 * heat);
    const rake = t > Wt('ashes', 10) - 0.4 && t < Wt('bread', 10); W.embers.forEach(m => { const u = m.userData, f = (t * 0.9 + u.ph) % 1; m.visible = rake; m.position.set(u.x, FL + 0.03, lerp(-0.3, 1.6, f)); });
    const bOn = t > Wt('bread', 10) - 0.3 && t < LS[12]; W.bread.forEach(m => m.visible = bOn); const bake = sm(pr(t, LS[11], LS[12] - 0.3)); W.breadM.color.setRGB(lerp(0.91, 0.6, bake), lerp(0.82, 0.36, bake), lerp(0.63, 0.16, bake));
    W.door.visible = t > Wt('closes', 10) - 0.2 && t < LS[12]; const see = s.see ? 0.25 : 1; W.clayM.opacity = see; W.strawM.opacity = see; W.clayM.depthWrite = W.strawM.depthWrite = see === 1; W.door.material && (W.door.material.transparent = true, W.door.material.opacity = s.see ? 0.25 : 1);
    W.heatF.forEach(f => fl(f, !!s.see, 1.5)); W.loaves.forEach(m => m.visible = t >= LS[12] - 0.2); W.board.visible = true;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [4.5, 2.2, 6.5], cam2: [4, 2.1, 5.8], look: [-1.0, 0.9, 0.3], fov: 54, shadow: 14, focus: [-1.8, 0, 1.2], robot: { at: [-1.8, 0, 1.2], ry: 0.8, anim: 'Idle' } });
    sh(L(1), L(3), { cam: [3.2, 2.6, 4.6], cam2: [2.8, 2.4, 4.0], look: [0, 0.7, 0], fov: 52, shadow: 12, focus: [0, 0.8, 0] });
    sh(L(3), L(4), { cam: [2.6, 2.2, 3.6], cam2: [2.2, 2.0, 3.1], look: [0, 1.1, 0], fov: 52, shadow: 10, focus: [0, 1.2, 0] });
    sh(L(4), L(5), { cam: [-1.2, 1.8, 4.6], cam2: [-1.6, 1.6, 4.2], look: [-3.2, 0.3, 1.6], fov: 52, shadow: 12, focus: [-3.2, 0.2, 1.6] });
    sh(L(5), L(7), { cam: [2.3, 2.0, 3.6], cam2: [1.9, 1.9, 3.2], look: [0, 1.25, 0.3], fov: 52, shadow: 10, focus: [0, 1.3, 0.3] });
    sh(L(7), L(8), { cam: [1.3, 1.5, 3.4], cam2: [1.0, 1.4, 3.0], look: [0.2, 1.1, 0.8], fov: 52, shadow: 10, focus: [0.2, 1.1, 0.8] });
    sh(L(8), L(10), { cam: [0.9, 1.5, 3.4], cam2: [0.6, 1.6, 3.0], look: [0, 1.35, 0.5], fov: 52, shadow: 10, focus: [0, 1.2, 0.5] });
    sh(L(10), L(11), { cam: [0.6, 1.45, 3.0], cam2: [0.4, 1.4, 2.7], look: [0, 1.1, 0.5], fov: 52, shadow: 10, focus: [0, 1.1, 0.5] });
    sh(L(11), L(12), { cam: [1.8, 2.4, 2.8], cam2: [1.5, 2.3, 2.4], look: [0, 1.0, 0], fov: 50, shadow: 10, focus: [0, 1.0, 0], see: true });
    sh(L(12), D + 1, { cam: [4.6, 2.2, 7.4], cam2: [5, 2.4, 8.0], look: [0.6, 1.0, 0.6], fov: 54, shadow: 14, focus: [1.2, 0, 2.6], robot: { at: [1.2, 0, 2.6], ry: 0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['village', 0, 'BREAD FOR THE VILLAGE', 'n'], ['electric', 0, 'NO ELECTRIC OVEN', 'p'], ['stone', 1, 'STONE BASE', 'n'], ['bricks', 2, 'FIRE-BRICK FLOOR', 'n'], ['mould', 3, 'SAND DOME = MOULD', 'n'], ['clay', 4, 'CLAY + SAND', 'n'],
    ['doorway', 5, 'THICK CLAY + DOORWAY', 'n'], ['straw', 6, 'CLAY-STRAW INSULATION', 'n'], ['hollow', 7, 'NOW IT\'S HOLLOW', 'ok'], ['hours', 8, 'FIRE FOR ~2 HOURS', 'n'], ['scorching', 9, 'WALLS STORE THE HEAT', 'ok'], ['closes', 10, 'BREAD IN, DOOR CLOSED', 'n'],
    ['evenly', 11, 'BAKED BY STORED HEAT', 'ok'], ['oven', 12, 'CLAY BREAD OVEN', 'ok']],
  pins: [],
}, AS);
