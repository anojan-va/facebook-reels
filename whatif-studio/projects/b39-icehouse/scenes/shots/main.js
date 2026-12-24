// Ice house — photoreal Three.js build reel. Pit (r 2, top y0=0.7, floor -3.3) at the origin in a hillside rising toward -z; terrain heightfield with a hole. cut = xray section at z=0 (terrain hidden, front halves hidden, soil face shown). Summer table x=-12, melting shed x=-30, winter lake x=-60.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow'], tex: ['leafy_grass', 'dry_ground_01', 'dirty_concrete', 'weathered_brown_planks', 'brown_planks_05', 'clay_plaster', 'corrugated_iron_02', 'castle_brick_07'], mod: ['shrub_03', 'shrub_04'] });
const Y0 = 0.7, FL = -3.3, PR = 2.0, BH = 0.5, SD = 0.08, NL = 6, cl = x => Math.max(0, Math.min(1, x));
const hf = (x, z) => { const h = 3 * (1 + Math.tanh((-z - 4) / 4)) * cl(1 - (Math.abs(x) - 13) / 6), d = Math.hypot(x, z), k = cl(1 - (d - 3) / 2.5); return lerp(h, Y0, k * k * (3 - 2 * k)); };

reel({
  env: { hdri: 'dry_meadow', sunI: 2.6 }, ground: { tex: 'leafy_grass', rep: 8, radius: 160 },
  build(W) {
    const r = rngf(39), stone = W.pbr('dirty_concrete', { rep: 2.2, tint: '#b8b0a2' }); stone.side = THREE.DoubleSide; const wood = W.pbr('weathered_brown_planks', { rep: 1 }), dirt = W.pbr('dry_ground_01', { rep: 2, tint: '#8a6a4a' }); dirt.side = THREE.DoubleSide;
    // terrain with a pit hole
    { const g = new THREE.PlaneGeometry(60, 60, 150, 150); g.rotateX(-Math.PI / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, hf(a.getX(i), a.getZ(i))); const idx = g.index.array, keep = []; for (let i = 0; i < idx.length; i += 3) { let cx = 0, cz = 0; for (let k = 0; k < 3; k++) { cx += a.getX(idx[i + k]); cz += a.getZ(idx[i + k]); } if (Math.hypot(cx / 3, cz / 3) > PR + 0.05) keep.push(idx[i], idx[i + 1], idx[i + 2]); } g.setIndex(keep); g.computeVertexNormals(); W.terrain = new THREE.Mesh(g, W.pbr('leafy_grass', { rep: 18 })); W.terrain.receiveShadow = true; W.add(W.terrain); }
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = 5 + r() * 18, x = Math.cos(a) * d, z = Math.sin(a) * d - 4; if (z > 2 && Math.abs(x) < 3) continue; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 2 + r() * 3.5, r() * 6, hf(x, z) - 0.1); }
    // pit: raw earth (digging), stone lining halves, floor, roof halves
    const half = (rr, h, mat, back, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, h, 48, 1, true, back ? Math.PI / 2 : -Math.PI / 2, Math.PI), mat); m.position.y = y; m.receiveShadow = true; W.add(m); return m; };
    W.earthW = [half(PR + 0.02, 1, dirt, true, 0), half(PR + 0.02, 1, dirt, false, 0)]; W.floor = W.add(W.cyl(PR, PR, 0.05, dirt, 0, FL, 0, 48));
    W.wall = [half(PR - 0.01, Y0 - FL, stone, true, (Y0 + FL) / 2), half(PR - 0.01, Y0 - FL, stone, false, (Y0 + FL) / 2)]; W.rim = W.add(new THREE.Mesh(new THREE.TorusGeometry(PR + 0.1, 0.14, 8, 48).rotateX(Math.PI / 2), stone)); W.rim.position.y = Y0 + 0.05;
    const thatch = W.pbr('weathered_brown_planks', { rep: 2, tint: '#a88a60' }); thatch.side = THREE.DoubleSide; W.roof = [0, 1].map(k => { const m = new THREE.Mesh(new THREE.ConeGeometry(PR + 0.9, 2.3, 48, 1, true, k ? Math.PI / 2 : -Math.PI / 2, Math.PI), thatch); m.position.y = Y0 + 0.15 + 1.15; m.castShadow = true; W.add(m); return m; });
    W.posts = [...Array(8)].map((_, i) => W.add(W.cyl(0.07, 0.07, 0.4, wood, Math.cos(i * 0.785) * (PR + 0.45), Y0 + 0.2, Math.sin(i * 0.785) * (PR + 0.45), 8)));
    // section face (cut): soil plane at z=0 with the pit hole
    const sh = new THREE.Shape(); sh.moveTo(-7, -6); sh.lineTo(7, -6); sh.lineTo(7, Y0); sh.lineTo(-7, Y0); sh.lineTo(-7, -6); const hole = new THREE.Path(); hole.moveTo(-PR, FL - 0.03); hole.lineTo(PR, FL - 0.03); hole.lineTo(PR, Y0 + 0.01); hole.lineTo(-PR, Y0 + 0.01); hole.lineTo(-PR, FL - 0.03); sh.holes.push(hole);
    const secM = W.pbr('dry_ground_01', { rep: 0.6, tint: '#7a5a3c' }); W.section = W.add(W.group(W.box(5, Y0 + 6, 0.02, secM, -PR - 2.5, (Y0 - 6) / 2, -0.01, 0.001), W.box(5, Y0 + 6, 0.02, secM, PR + 2.5, (Y0 - 6) / 2, -0.01, 0.001), W.box(2 * PR, 6 + FL - 0.03, 0.02, secM, 0, (FL - 0.03 - 6) / 2, -0.01, 0.001))); W.grassLine = W.add(W.box(14, 0.12, 0.05, new THREE.MeshStandardMaterial({ color: 0x4a7a2a, roughness: 0.9 }), 0, Y0 - 0.02, 0, 0.004));
    W.wallSec = W.add(W.group(W.box(0.3, Y0 - FL, 0.02, stone, -PR - 0.15, (Y0 + FL) / 2, 0.005, 0.004), W.box(0.3, Y0 - FL, 0.02, stone, PR + 0.15, (Y0 + FL) / 2, 0.005, 0.004)));
    // ice blocks + sawdust layers
    W.iceM = new THREE.MeshPhysicalMaterial({ color: 0xcfe8f4, roughness: 0.12, transmission: 0.35, thickness: 0.4, transparent: true, opacity: 0.92, clearcoat: 1 });
    W.cells = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = i * 0.6, z = j * 0.6; if (Math.hypot(x, z) < PR - 0.38) W.cells.push([x, z]); }
    W.ice = new THREE.InstancedMesh(new THREE.BoxGeometry(0.56, BH, 0.56), W.iceM, W.cells.length * NL); W.ice.castShadow = true; W.ice.frustumCulled = false; W.add(W.ice);
    W.sawM = new THREE.MeshStandardMaterial({ color: 0xc89a5a, roughness: 1 }); W.saw = [...Array(NL + 1)].map((_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(PR - 0.03, PR - 0.03, SD, 48, 1, false, Math.PI / 2, Math.PI), W.sawM); m.receiveShadow = m.castShadow = true; return W.add(m); });
    W.sawBack = W.saw.map(m => m); W.puddle = W.add(W.cyl(PR - 0.03, PR - 0.03, 0.01, W.waterM('#5a8aa0', 0.85, 1), 0, FL + 0.04, 0, 48));
    // drain with U-trap + outlet
    const dp = [[0, FL, 0.3], [0, FL - 0.45, 0.3], [0.12, FL - 0.72, 0.3], [0.3, FL - 0.48, 0.3], [0.36, FL - 0.42, 0.4], [2, FL - 0.7, 2.6], [3.6, -1.6, 7], [3.9, -0.1, 11], [4.0, 0.05, 12.5]];
    W.drain = W.add(W.tube(dp, 0.07, new THREE.MeshPhysicalMaterial({ color: 0x8a5a3a, roughness: 0.6 }), 0.2, 120)); W.grate = W.add(W.cyl(0.14, 0.14, 0.03, W.mat.dark, 0, FL + 0.05, 0.3, 16));
    W.trapW = W.add(W.tube([[0.0, FL - 0.55, 0.3], [0.12, FL - 0.72, 0.3], [0.26, FL - 0.55, 0.3]], 0.06, new THREE.MeshPhysicalMaterial({ color: 0x3a8ab0, roughness: 0.1, emissive: new THREE.Color(0.05, 0.2, 0.35) }), 0.3, 20));
    W.drainF = W.add(W.flow(dp, '#8fd8ff', 0.05, 14)); W.warmF = W.add(W.flow([[4.0, 0.1, 12.5], [3.9, -0.1, 11], [3.6, -1.6, 7], [2, FL - 0.7, 2.6], [0.4, FL - 0.45, 0.4]], '#ff7a3a', 0.06, 10));
    W.meltF = [-1, 0, 1].map(x => W.add(W.flow([[x * 0.6, FL + 0.9, 0.3], [x * 0.6, FL + 0.45, 0.3], [x * 0.6 + 0.1, FL + 0.08, 0.3]], '#8fd8ff', 0.03, 3)));
    W.heatUp = [-0.9, 0.3, 1.1].map(x => W.add(W.flow([[x, FL + 0.04, 0.3], [x, FL + 0.35, 0.3], [x, FL + 0.6, 0.3]], '#ff7a3a', 0.035, 3)));
    // entrance corridor (+z, downhill) with two doors
    W.corr = W.add(W.group(W.box(0.15, 1.9, 2.4, stone, -0.7, Y0 + 0.95, 3.3, 0.02), W.box(0.15, 1.9, 2.4, stone, 0.7, Y0 + 0.95, 3.3, 0.02), W.box(1.7, 0.15, 2.6, wood, 0, Y0 + 1.95, 3.3, 0.02)));
    W.doors = [2.25, 4.45].map(z => { const g = new THREE.Group(); g.position.set(-0.6, Y0, z); W.add(g); g.add(W.box(1.2, 1.75, 0.07, W.pbr('brown_planks_05', { rep: 0.5 }), 0.6, 0.88, 0, 0.01)); g.add(W.cyl(0.03, 0.03, 0.08, W.mat.dark, 1.05, 0.9, 0.06, 8)); return g; });
    W.sunF = [0, 1, 2].map(i => W.add(W.flow([[-6 + i * 3, 12, -14], [-3 + i * 2, 6, -6], [-0.8 + i * 0.8, 2.6, -1.4]], '#ffd24a', 0.07, 4)));
    W.coldF = W.add(W.flow([[0, Y0 + 0.4, 1.5], [0, Y0 + 0.4, 3.3], [0, Y0 + 0.4, 4.3]], '#8fd8ff', 0.06, 4));
    // summer table (line 0)
    W.table = W.add(W.group(W.box(1.4, 0.05, 0.8, wood, -12, 0.78, 6, 0.01), ...[[-0.6, -0.32], [0.6, -0.32], [-0.6, 0.32], [0.6, 0.32]].map(([x, z]) => W.box(0.05, 0.76, 0.05, wood, -12 + x, 0.38, 6 + z, 0.004))));
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.8, transparent: true, opacity: 0.4 }); W.add(W.cyl(0.04, 0.035, 0.12, glassM, -12.2, 0.87, 6.1, 18), W.cyl(0.036, 0.032, 0.08, new THREE.MeshPhysicalMaterial({ color: 0xd8a040, roughness: 0.1, transparent: true, opacity: 0.8 }), -12.2, 0.85, 6.1, 18), W.cyl(0.07, 0.06, 0.2, W.pbr('clay_plaster', { rep: 0.3, tint: '#c8885a' }), -11.9, 0.9, 5.95, 18));
    [[-11.6, 6.15, 0xc8402a], [-11.5, 6.0, 0xe0b030], [-11.65, 5.95, 0x8a5a2a]].forEach(([x, z, c]) => W.add(W.sph(0.05, new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6 }), x, 0.85, z, 14)));
    W.hot0 = [-12.2, -11.9, -11.6].map(x => W.add(W.flow([[x, 0.95, 6.05], [x + 0.03, 1.2, 6.05], [x - 0.02, 1.5, 6.05]], '#ff7a3a', 0.02, 3)));
    // melting shed (line 2) at x=-30
    W.shed = W.add(W.group(W.box(3, 2.2, 0.1, wood, -30, 1.1, -1.4, 0.01), W.box(0.1, 2.2, 2.8, wood, -31.5, 1.1, 0, 0.01), W.box(0.1, 2.2, 2.8, wood, -28.5, 1.1, 0, 0.01), W.box(3.3, 0.08, 3.2, W.pbr('corrugated_iron_02', { rep: 1 }), -30, 2.25, 0, 0.01), W.box(3, 0.04, 2.8, W.pbr('brown_planks_05', { rep: 1 }), -30, 0.02, 0, 0.004)));
    W.shedIce = [...Array(6)].map((_, i) => W.add(W.box(0.56, BH, 0.56, W.iceM, -30.6 + (i % 3) * 0.6, BH / 2 + 0.04 + Math.floor(i / 3) * BH, -0.5, 0.03))); W.shedPud = W.add(W.cyl(1.2, 1.2, 0.01, W.waterM('#5a7a8a', 0.85, 1), -30, 0.05, 0, 32));
    W.shedHeat = [-31, -30, -29].map(x => W.add(W.flow([[x, 2.6, 1.6], [x, 1.5, 0.6], [x + 0.2, 0.8, -0.3]], '#ff7a3a', 0.04, 3)));
    // winter lake (line 1) at x=-60
    const snow = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.85 }); W.snow = W.add(W.cyl(26, 26, 0.12, snow, -60, 0.06, 0, 64)); W.lake = W.add(W.cyl(12, 12, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xbcd8e4, roughness: 0.15, clearcoat: 1 }), -60, 0.13, -6, 64));
    W.cutLines = W.add(W.group(...[...Array(7)].map((_, i) => W.box(0.02, 0.005, 4.2, W.mat.dark, -61.8 + i * 0.6, 0.142, -2.1, 0.001)), ...[...Array(7)].map((_, i) => W.box(3.6, 0.005, 0.02, W.mat.dark, -60, 0.142, -4.2 + i * 0.6, 0.001))));
    W.lakeIce = [...Array(5)].map((_, i) => W.add(W.box(0.56, 0.45, 0.56, W.iceM, -60.9 + i * 0.6, 0.0, -0.6, 0.03))); W.sawB = W.add(W.box(0.9, 0.18, 0.012, W.mat.steel, -59.3, 0.4, -0.3, 0.003));
    W.flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 6, 4), snow, 300); W.flakes.frustumCulled = false; W.add(W.flakes); W.flD = [...Array(300)].map(() => [r() * 14 - 67, r() * 6, r() * 12 - 8]);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3();
    const cut = !!s.cut; W.terrain.visible = !cut; W.section.visible = W.grassLine.visible = W.wallSec.visible = cut; W.wallSec.visible = cut && t > Wt('stone', 4) - 0.3;
    // dig (line 3)
    const dig = sm(pr(t, Wt('digs', 3) - 0.3, Wt('cool', 3) + 0.4)), depth = (Y0 - FL) * Math.max(0.02, dig); W.earthW.forEach((m, k) => { m.scale.y = depth; m.position.y = Y0 - depth / 2; m.visible = t > Wt('digs', 3) - 0.3 && !(cut && k === 1); }); W.floor.position.y = Y0 - depth; W.floor.visible = t > Wt('digs', 3) - 0.3;
    const wallK = eo(pr(t, Wt('stone', 4) - 0.4, Wt('walls', 4) + 0.4)); W.wall.forEach((m, k) => { m.visible = wallK > 0.01 && !(cut && k === 1); m.scale.y = Math.max(0.01, wallK); m.position.y = FL + (Y0 - FL) * wallK / 2; }); W.rim.visible = wallK > 0.98;
    const roofK = eo(pr(t, Wt('roof', 4) - 0.5, Wt('top', 4) + 0.3)); W.roof.forEach((m, k) => { m.visible = roofK > 0.01 && !s.noRoof && !(cut && k === 1); m.position.y = Y0 + 1.3 + (1 - roofK) * 3; }); W.posts.forEach(p => { p.visible = roofK > 0.5; });
    // packing: layers appear through lines 5-6, sawdust from line 6
    const packed = t < LS[5] - 0.2 ? 0 : t < LS[6] ? 2 * pr(t, LS[5] - 0.2, LS[6]) : 2 + (NL - 2) * pr(t, LS[6], LS[7] - 0.3); const sawOn = t > Wt('sawdust', 6) - 0.5;
    const melt = sm(pr(t, Wt('melting', 7) - 0.3, LS[8])) * (1 - sm(pr(t, Wt('drain', 8), LS[9])));
    let n = 0; const nc = W.cells.length; for (let L = 0; L < NL; L++) { const yb = FL + 0.03 + (sawOn ? SD : 0) + L * (BH + (sawOn ? SD : 0.005)); W.cells.forEach(([x, z], i) => { const f = cl((packed - L) * nc - i), sc = f > 0 && !(cut && z > -0.05) ? 1 : 0.0001, shr = L === 0 ? 1 - 0.22 * melt : 1; m4.compose(v.set(x, yb + BH * shr / 2, z + (1 - eo(f)) * 0.0), q, new THREE.Vector3(sc * (L === 0 ? 1 - 0.08 * melt : 1), sc * shr, sc)); W.ice.setMatrixAt(n++, m4); }); }
    W.ice.instanceMatrix.needsUpdate = true; W.ice.visible = t > LS[5] - 0.3;
    W.saw.forEach((m, i) => { m.visible = sawOn && i <= Math.ceil(packed) && i > 0; m.position.y = FL + 0.03 + SD + i * (BH + SD) - SD / 2 - 0.0; }); W.saw[0].visible = sawOn; W.saw[0].position.y = FL + 0.03 + SD / 2;
    W.puddle.visible = melt > 0.02; W.puddle.position.y = FL + 0.04 + melt * 0.12;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.meltF.forEach(f => fl(f, cut && t > Wt('melting', 7) - 0.3 && t < LS[8] + 1, 1)); W.heatUp.forEach(f => fl(f, cut && t > Wt('below', 7) - 0.6 && t < LS[8], 0.8));
    const drainOn = t > Wt('drain', 8) - 0.5; W.drain.visible = W.grate.visible = W.trapW.visible = drainOn; fl(W.drainF, drainOn && t < LS[9] && cut, 1.2); fl(W.warmF, drainOn && t > Wt('warm', 8) - 0.5 && t < LS[9] && cut, 1.0);
    // warm air flow stops at the trap: shrink its tube toward the trap
    const doorOn = t > Wt('entrance', 9) - 0.5; W.corr.visible = doorOn && !cut; W.doors.forEach((d, i) => { d.visible = doorOn && !cut; d.rotation.y = -1.3 * (1 - sm(pr(t, Wt('two', 9) + i * 0.6, Wt('doors', 9) + 0.4 + i * 0.6))); });
    W.sunF.forEach(f => fl(f, t > Wt('sun', 9) - 0.5 && t < LS[10], 1.2)); fl(W.coldF, t > Wt('doors', 9) && t < LS[10], 0.8);
    // line 0 / 1 / 2 sets
    W.hot0.forEach(f => fl(f, t < LS[1], 0.9));
    const sk = sm(pr(t, Wt('saws', 1) - 0.2, LS[2])); W.lakeIce.forEach((b, i) => { const k = cl(sk * 5 - i); b.position.y = 0.0 + k * 0.38; b.position.z = -0.6 + k * 1.6 + i * 0.0; }); W.sawB.position.x = -59.3 + Math.sin(t * 9) * 0.18; W.sawB.visible = t > Wt('saws', 1) - 0.5 && t < LS[2];
    W.flakes.visible = t > LS[1] - 0.3 && t < LS[2]; if (W.flakes.visible) { W.flD.forEach(([x, y, z], i) => { m4.makeTranslation(x + Math.sin(t + i) * 0.2, ((y - t * 0.8) % 6 + 6) % 6, z); W.flakes.setMatrixAt(i, m4); }); W.flakes.instanceMatrix.needsUpdate = true; }
    const mk = sm(pr(t, Wt('stored', 2) - 0.2, LS[3])); W.shedIce.forEach((b, i) => { const sc = Math.max(0.02, 1 - mk * (0.6 + (i % 3) * 0.12)); b.scale.set(sc, sc, sc); b.position.y = BH * sc / 2 + 0.04 + Math.floor(i / 3) * BH * sc; }); W.shedPud.scale.setScalar(0.3 + mk); W.shedHeat.forEach(f => fl(f, t > LS[2] - 0.2 && t < LS[3], 1.0));
  },
  shots(C) {
    const { L } = C, sh = shotList();
    sh(0, L(1), { cam: [-10.6, 1.35, 8.0], cam2: [-10.8, 1.3, 7.7], look: [-12, 0.9, 6], fov: 46, shadow: 3, focus: [-11.9, 0.9, 6] });
    sh(L(1), L(2), { wx: 'cloud', cam: [-56.5, 2.0, 5.5], cam2: [-57, 1.8, 5.0], look: [-60, 0.3, -0.5], fov: 48, shadow: 6, focus: [-60, 0.3, -0.5], robot: { at: [-58.6, 0.12, 0.1], ry: -0.9, anim: 'Idle', seq: [[0.6, 'ThumbsUp']] } });
    sh(L(2), L(3), { cam: [-27.6, 1.7, 4.2], cam2: [-27.9, 1.6, 3.7], look: [-30.1, 0.5, -0.4], fov: 48, shadow: 5, focus: [-30, 0.5, -0.4] });
    sh(L(3), L(4), { noRoof: true, cam: [3.6, 3.8, 6.2], cam2: [3.2, 3.4, 5.6], look: [0, -0.8, 0], fov: 48, shadow: 8, focus: [0, -0.5, 0], robot: { at: [-2.3, Y0, -1.5], ry: 0.9, anim: 'Idle', seq: [[0.6, 'ThumbsUp']] } });
    sh(L(4), L(5), { cam: [5.5, 3.6, 8.5], cam2: [5.0, 3.2, 8.0], look: [0, 0.6, 0], fov: 48, shadow: 10, focus: [0, 0.6, 0] });
    sh(L(5), L(6), { cut: true, xray: true, cam: [0.4, 0.4, 9.5], cam2: [0.2, 0.2, 9.0], look: [0, -1.4, 0], fov: 48 });
    sh(L(6), L(7), { cut: true, xray: true, cam: [1.4, -0.6, 6.8], cam2: [1.2, -0.8, 6.4], look: [0, -1.8, 0], fov: 48 });
    sh(L(7), L(8), { cut: true, xray: true, cam: [0.9, -2.2, 5.4], cam2: [0.8, -2.4, 5.1], look: [0, -3.1, 0], fov: 48 });
    sh(L(8), L(9), { cut: true, xray: true, cam: [2.6, -2.4, 7.6], cam2: [2.4, -2.6, 7.2], look: [0.8, -3.8, 1.2], fov: 50 });
    sh(L(9), L(10), { cam: [4.2, 2.2, 10.5], cam2: [3.6, 2.4, 9.8], look: [0, 1.2, 2.6], fov: 48, shadow: 10, focus: [0, 1, 3] });
    sh(L(10), L(11), { cut: true, xray: true, cam: [0.2, 0.6, 9.2], cam2: [0.0, 0.4, 8.6], look: [0, -1.3, 0], fov: 48 });
    sh(L(11), C.DUR + 1, { cam: [6.5, 2.8, 11.5], cam2: [7.5, 3.4, 13], look: [0, 1.2, 0.5], fov: 48, shadow: 12, focus: [0, 1, 1.5], robot: { at: [1.5, Y0, 5.4], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['cold', 0, 'NO FRIDGES', 'p'], ['freezes', 1, 'LAKE FREEZES THICK', 'n'], ['blocks', 1, 'BLOCKS OF ICE', 'n'], ['melts', 2, 'MELTS IN WEEKS', 'p'], ['pit', 3, 'DEEP PIT', 'n'], ['cool', 3, 'COOL, SHADY GROUND', 'ok'], ['stone', 4, 'THICK STONE WALLS', 'n'], ['roof', 4, 'ROOF', 'n'],
    ['tightly', 5, 'PACKED TIGHT', 'ok'], ['sawdust', 6, 'SAWDUST LAYERS', 'n'], ['insulator', 6, 'GREAT INSULATOR', 'ok'], ['melting', 7, 'MELTWATER COLLECTS', 'p'], ['drain', 8, 'DRAIN', 'n'], ['bend', 8, 'WATER-TRAP BEND', 'ok'],
    ['sun', 9, 'FACES AWAY FROM SUN', 'n'], ['doors', 9, 'TWO DOORS', 'ok'], ['summer', 10, 'LASTS ALL SUMMER', 'ok'], ['ice', 11, 'ICE HOUSE', 'ok']],
  pins: [],
}, AS);
