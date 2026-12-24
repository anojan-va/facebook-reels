// Great Pyramid — photoreal Three.js build reel. Stepped core of textured stone layers, sledge haul with wet sand, ramp, granite chamber, white casing.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['coast_sand_01', 'clay_block_wall', 'castle_brick_07', 'clay_plaster', 'brown_planks_05', 'rocky_terrain_02', 'dirty_concrete'],
  mod: ['shrub_03', 'shrub_04', 'ceramic_pot', 'rock_07', 'rock_09', 'boulder_01'] });
const NL = 14, LH = 0.45, HB = 5, PH = NL * LH, edge = k => HB * (1 - k / NL);
const cl = x => Math.max(0, Math.min(1, x));
const uvW = (g, sx = 1, sy = 1) => { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const u = ay > 0.5 ? p.getX(i) : ax > 0.5 ? p.getZ(i) : p.getX(i), v = ay > 0.5 ? p.getZ(i) : p.getY(i); uv.setXY(i, u / sx, v / sy); } };

reel({
  env: { hdri: 'goegap', sunI: 3.4 }, ground: { tex: 'coast_sand_01', tint: '#ecd2a6', rep: 4, radius: 80 },
  build(W) {
    const r = rngf(26);
    W.stoneM = W.pbr('dirty_concrete', { rep: 1, tint: '#e9d3a4' }); W.stoneM.map && (W.stoneM.map.wrapS = W.stoneM.map.wrapT = THREE.RepeatWrapping);
    W.layers = []; for (let k = 0; k < NL; k++) { const s = 2 * edge(k); const g = new THREE.BoxGeometry(s, LH, s); uvW(g, 1.6, LH * 2); g.translate(0, LH / 2, 0); const m = new THREE.Mesh(g, W.stoneM); m.position.y = k * LH; m.castShadow = m.receiveShadow = true; W.add(m); W.layers.push(m); }
    // levelled base + water channel grid
    W.base = W.box(2 * HB + 0.8, 0.06, 2 * HB + 0.8, W.pbr('clay_plaster', { rep: 0.4, tint: '#efe0c0' }), 0, 0.03, 0, 0.01); W.add(W.base);
    W.chan = []; for (let i = -2; i <= 2; i++) for (const ax of [0, 1]) { const a = [ax ? i * 2.2 : -HB, 0.08, ax ? -HB : i * 2.2], b = [ax ? i * 2.2 : HB, 0.08, ax ? HB : i * 2.2]; W.chan.push(W.add(W.flow([a, [(a[0] + b[0]) / 2, 0.08, (a[2] + b[2]) / 2], b], '#7cc8ff', 0.05, 6))); }
    // casing (smooth white limestone) + gold cap
    const HC = (NL + 1) * LH, cg = new THREE.ConeGeometry((HB * (NL + 1) / NL + 0.05) * Math.SQRT2, HC, 4, 1); cg.rotateY(Math.PI / 4); cg.translate(0, HC / 2, 0);
    W.caseM = new THREE.MeshPhysicalMaterial({ color: 0xe6dac2, roughness: 0.55, clearcoat: 0.1, transparent: true, opacity: 0 }); W.casing = new THREE.Mesh(cg, W.caseM); W.casing.castShadow = true; W.add(W.casing);
    W.cap = W.cyl(0.0, 0.6, 0.5, new THREE.MeshPhysicalMaterial({ color: 0xffc94a, metalness: 1, roughness: 0.2 })  , 0, HC - 0.24, 0, 4); W.cap.rotation.y = Math.PI / 4; W.add(W.cap);
    // burial chamber (ghost shot)
    const gran = W.pbr('dirty_concrete', { rep: 0.6, tint: '#8a6a66' }); W.chamber = W.group(W.box(1.8, 0.05, 1.0, gran, 0, 1.8, 0, 0.01), W.box(0.08, 0.7, 1.0, gran, -0.9, 2.15, 0, 0.01), W.box(0.08, 0.7, 1.0, gran, 0.9, 2.15, 0, 0.01), W.box(1.8, 0.7, 0.08, gran, 0, 2.15, -0.5, 0.01), W.box(0.9, 0.35, 0.4, gran, 0.2, 2.0, 0, 0.02));
    W.beams = [...Array(5)].map((_, i) => { const b = W.box(1.95, 0.16, 0.19, gran, 0, 2.6 + (i % 2) * 0.0, -0.4 + i * 0.2, 0.02); W.chamber.add(b); return b; });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) W.chamber.add(W.box(1.95, 0.12, 0.17, gran, 0, 2.95 + j * 0.3, -0.4 + i * 0.2, 0.02));
    W.gal = W.box(0.3, 0.3, 4.2, gran, 0, 1.4, 2.6, 0.01); W.gal.rotation.x = 0.45; W.add(W.gal);
    // ramp: wedge of mud brick, grows with the pyramid (west face)
    const wsh = new THREE.Shape(); wsh.moveTo(0, 0); wsh.lineTo(1, 0); wsh.lineTo(1, 1); wsh.lineTo(0, 0); const wg = new THREE.ExtrudeGeometry(wsh, { depth: 1, bevelEnabled: false }); wg.translate(0, 0, -0.5);
    W.rampM = W.pbr('clay_block_wall', { rep: 1.5, tint: '#b08a62' }); W.ramp = new THREE.Mesh(wg, W.rampM); W.ramp.castShadow = W.ramp.receiveShadow = true; W.add(W.ramp);
    // quarry (east): cliff with cut steps + loose blocks
    const qM = W.pbr('dirty_concrete', { rep: 0.35, tint: '#e6cfa0' }); W.quarry = W.group(W.box(6, 2.6, 4, qM, 17, 1.3, -6, 0.1), W.box(3, 1.6, 2.2, qM, 15.0, 0.8, -3.3, 0.06), W.box(1.4, 0.8, 1.2, qM, 13.4, 0.4, -4.6, 0.04));
    W.qBlocks = [...Array(6)].map((_, i) => { const b = W.box(0.9, 0.6, 0.6, W.stoneM, 12.6 + (i % 3) * 1.1, 0.3, -2.2 + Math.floor(i / 3) * 0.9, 0.03); b.rotation.y = r() * 0.3; b.castShadow = true; return b; });
    W.cuts = [...Array(3)].map((_, i) => W.add(W.flow([[13.8 + i * 1.0, 1.65, -2.3], [13.8 + i * 1.0, 1.65, -3.2], [13.8 + i * 1.0, 1.65, -4.2]], '#ffd24a', 0.04, 4)));
    W.tool = W.group(W.box(0.06, 0.5, 0.06, W.mat.wood, 14.4, 1.9, -2.6, 0.01), W.box(0.2, 0.1, 0.1, W.mat.copper, 14.4, 2.16, -2.6, 0.01));
    // sledge with block, workers, rope, pot
    W.sledge = new THREE.Group(); W.add(W.sledge); const wd = W.mat.wood;
    for (const z of [-0.32, 0.32]) { const rn = W.box(1.8, 0.1, 0.12, wd, 0, 0.05, z, 0.03); W.sledge.add(rn); const tip = W.box(0.35, 0.1, 0.12, wd, -1.0, 0.13, z, 0.03); tip.rotation.z = -0.5; W.sledge.add(tip); }
    for (let i = 0; i < 6; i++) W.sledge.add(W.box(0.14, 0.06, 0.84, wd, -0.7 + i * 0.28, 0.13, 0, 0.01));
    W.block = W.box(1.1, 0.75, 0.72, W.stoneM, 0.05, 0.54, 0, 0.03); W.block.castShadow = true; W.sledge.add(W.block);
    const skin = new THREE.MeshPhysicalMaterial({ color: 0x8a5a38, roughness: 0.6 }), cloth = new THREE.MeshPhysicalMaterial({ color: 0xf2ecdc, roughness: 0.9 });
    const man = () => { const g = new THREE.Group(); g.add(W.cyl(0.09, 0.11, 0.3, cloth, 0, 0.42, 0, 12), W.cyl(0.075, 0.09, 0.3, skin, 0, 0.72, 0, 12), W.sph(0.08, skin, 0, 0.95, 0, 14), W.cyl(0.035, 0.035, 0.3, skin, 0.03, 0.15, 0.05, 8), W.cyl(0.035, 0.035, 0.3, skin, -0.03, 0.15, -0.05, 8)); g.children.forEach(c => { c.castShadow = true; }); return g; };
    W.men = []; for (let i = 0; i < 6; i++) { const m = man(); m.position.set(-1.9 - Math.floor(i / 2) * 0.55, 0, i % 2 ? 0.28 : -0.28); m.rotation.z = 0.35; W.sledge.add(m); W.men.push(m); }
    for (const z of [-0.28, 0.28]) W.sledge.add(W.line([-0.95, 0.2, z * 0.6], [-3.4, 0.62, z], 0.012, W.mat.woodDark));
    W.pourer = man(); W.pourer.position.set(-0.75, 0.16, 0); W.pourer.scale.setScalar(0.9); W.sledge.add(W.pourer);
    W.pot = W.place('ceramic_pot', 0, 0, 0.5, 0, 0); W.pot.position.set(-0.98, 0.95, 0.12); W.pot.rotation.z = 1.3; W.sledge.add(W.pot);
    W.pourF = W.flow([[-1.1, 0.95, 0.12], [-1.35, 0.5, 0.1], [-1.5, 0.03, 0.06]], '#9fd8ff', 0.03, 4); W.sledge.add(W.pourF);
    W.wet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.0), new THREE.MeshPhysicalMaterial({ color: 0x7a5c3a, roughness: 0.25, transparent: true, opacity: 0, depthWrite: false })); W.wet.rotation.x = -Math.PI / 2; W.wet.position.set(0, 0.012, 8); W.add(W.wet);
    W.ruts = [-0.32, 0.32].map(z => { const m = W.box(1, 0.02, 0.16, new THREE.MeshStandardMaterial({ color: 0x9a7a52, roughness: 1 }), 0, 0.01, 8 + z, 0.004); return m; });
    W.stuckF = W.add(W.flow([[0, 0.5, 8], [0.6, 0.7, 8], [1.2, 0.5, 8]], '#ff8a3a', 0.04, 3));
    W.liftF = W.add(W.flow([[-8, 0.3, 4], [-6.5, 2.2, 2.6], [-4.5, 3.0, 1.5]], '#ff8a3a', 0.06, 5));
    W.rampF = W.add(W.flow([[-12, 0.6, 0], [-8, 1.8, 0], [-4.2, 3.4, 0]], '#ffd24a', 0.06, 6));
    W.climb = [...Array(4)].map(() => W.box(0.7, 0.45, 0.5, W.stoneM, 0, 0, 0, 0.02));
    // Nile + reeds
    W.nile = W.pool(200, 14, '#4d6a6a', 0.92, 10); W.nile.position.set(0, 0.03, 34); W.add(W.nile);
    for (let i = 0; i < 40; i++) { const x = -40 + r() * 80, z = 26 + r() * 2.5; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 1.4 + r(), r() * 6); }
    for (let i = 0; i < 24; i++) { const a = r() * 6.28, d = 14 + r() * 20; W.place(['rock_07', 'rock_09', 'boulder_01'][i % 3], Math.cos(a) * d, Math.sin(a) * d * 0.6 - 6, 0.6 + r() * 1.2, r() * 6); }
    W.sunF = [...Array(5)].map((_, i) => W.add(W.flow([[-6 + i * 0.6, 9, -6], [-3 + i * 0.6, 6, -2], [-1 + i * 0.5, 3.5, 1.2]], '#fff2b0', 0.04, 4)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    // pyramid height in layers
    const nL = t < LS[4] ? 0 : t < LS[7] ? 2 : t < LS[8] ? lerp(2, 6, sm(pr(t, LS[7], LS[8]))) : t < LS[9] ? lerp(6, 8, pr(t, LS[8], LS[9])) : lerp(8, NL, sm(pr(t, LS[9], LS[10] - 0.2)));
    W.layers.forEach((m, k) => { m.visible = k < nL - 0.001; m.scale.y = Math.max(0.01, cl(nL - k)); });
    const top = Math.min(nL, NL) * LH;
    const ghost = !!s.ghost; if (W.stoneM.transparent !== ghost) W.stoneM.needsUpdate = true; W.stoneM.transparent = ghost; W.stoneM.opacity = ghost ? 0.22 : 1; W.stoneM.depthWrite = !ghost;
    W.chamber.visible = W.gal.visible = ghost; W.beams.forEach((b, i) => { b.visible = t > Wt('roofed', 10) - 0.3 + i * 0.2; });
    W.base.visible = t > Wt('levelling', 1) - 0.5; W.base.scale.y = 1; W.chan.forEach(f => { f.visible = t > Wt('levelling', 1) && t < LS[2]; f.userData.speed = 0.8; });
    const cK = sm(pr(t, Wt('covers', 11) - 0.3, Wt('shines', 11) + 0.4)); W.caseM.opacity = cK; W.casing.visible = cK > 0.01; W.caseM.depthWrite = cK > 0.95; W.cap.visible = t > Wt('white', 11) && !ghost;
    // ramp follows the top, on the west side
    const rampOn = !ghost && t > Wt('ramps', 8) - 0.4 && t < Wt('covers', 11); W.ramp.visible = rampOn && top > 0.2; const rH = top, x1 = -edge(Math.max(0, nL - 1)) - 0.05, run = rH * 3.2;
    W.ramp.scale.set(run, rH, 1.4); W.ramp.position.set(x1 - run, 0, 0.6); W.ramp.visible = W.ramp.visible && sm(pr(t, Wt('ramps', 8) - 0.4, Wt('rubble', 8))) > 0.01;
    W.rampF.visible = rampOn && t < LS[10]; W.rampF.userData.speed = 1.4;
    W.climb.forEach((b, i) => { b.visible = t > LS[9] && t < LS[10]; const f = ((t - LS[9]) * 0.25 + i * 0.25) % 1; b.position.set(lerp(x1 - run, x1, f), f * rH + 0.24, 0.6); b.rotation.z = Math.atan2(rH, run); });
    // quarry
    W.cuts.forEach(f => { f.visible = t > LS[2] && t < LS[3]; f.userData.speed = 1; }); W.tool.visible = t > LS[2] - 0.2 && t < LS[3]; W.tool.rotation.z = Math.sin(t * 9) * 0.25;
    W.qBlocks.forEach((b, i) => { b.visible = t > Wt('blocks', 2) - 0.3 + i * 0.25; });
    // sledge haul
    const sOn = t > LS[3] - 0.2 && t < LS[7]; W.sledge.visible = sOn; let sx = 9.5, sink = 0;
    if (t < LS[4]) sx = 10.5; else if (t < LS[6]) { sx = lerp(10.5, 9.6, sm(pr(t, LS[4], Wt('dig', 5) + 0.4))); sink = sm(pr(t, Wt('dig', 5) - 0.3, Wt('stuck', 5) + 0.2)); }
    else { sink = 1 - sm(pr(t, Wt('pours', 6), Wt('firm', 6))); sx = lerp(9.6, 5.0, sm(pr(t, Wt('firm', 6) - 0.3, LS[7]))); }
    W.sledge.position.set(sx, -0.09 * sink, 8); W.sledge.rotation.z = -0.05 * sink;
    W.men.forEach((m, i) => { const pull = t > LS[4]; m.rotation.z = pull ? 0.45 + Math.sin(t * 5 + i) * 0.05 : 0.05; m.position.y = pull ? Math.abs(Math.sin(t * 5 + i)) * 0.03 : 0; });
    const pouring = t > Wt('pours', 6) - 0.3 && t < LS[7]; W.pourer.visible = W.pot.visible = t > LS[6] - 0.3; W.pourF.visible = pouring; W.pourF.userData.speed = 1.6;
    W.wet.material.opacity = 0.55 * sm(pr(t, Wt('pours', 6), Wt('sand', 6, 1) + 0.6)) * (t < LS[7] ? 1 : 0); W.wet.scale.set(6.2, 1, 1); W.wet.position.x = Math.min(sx - 1.6, 8.2) - 2.2;
    W.ruts.forEach(m => { m.visible = t > Wt('dig', 5) && t < LS[7]; m.scale.x = Math.max(0.2, 10.8 - sx); m.position.x = sx + 0.9 + m.scale.x / 2 - 0.5; });
    W.stuckF.visible = t > Wt('stuck', 5) - 0.2 && t < LS[6]; W.stuckF.position.set(sx - 0.6, 0, 0); W.stuckF.userData.speed = 1;
    W.liftF.visible = t > Wt('harder', 7) - 0.3 && t < LS[8]; W.liftF.userData.speed = 1.2;
    W.sunF.forEach(f => { f.visible = t > Wt('shines', 11) - 0.2 && t < LS[12]; f.userData.speed = 1.4; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [3, 1.6, 13], cam2: [2, 2.2, 11.5], look: [0, 2.6, 0], fov: 50, shadow: 16, focus: [0, 1, 4], robot: { at: [1.6, 0, 7.6], ry: -0.3, anim: 'Idle', seq: [[1.4, 'Wave']] } });
    sh(L(1), L(2), { cam: [9, 7, 12], cam2: [7, 8, 10], look: [0, 0, 0], fov: 50, shadow: 16, focus: [0, 0, 0], robot: { at: [6.4, 0, 2.4], ry: -1.2, anim: 'Idle', seq: [[2.2, 'ThumbsUp']] } });
    sh(L(2), L(3), { cam: [10.2, 2.2, 2.6], cam2: [10.8, 2.0, 2.0], look: [15, 1, -3.6], fov: 48, shadow: 10, focus: [14, 1, -3] });
    sh(L(3), L(4), { cam: [12.6, 1.0, 10.6], cam2: [12.2, 0.9, 10.0], look: [10.5, 0.5, 8], fov: 46, shadow: 8, focus: [10.5, 0.4, 8] });
    sh(L(4), L(5), { cam: [6.2, 1.4, 11.2], cam2: [6.8, 1.3, 10.8], look: [9.0, 0.5, 8], fov: 48, shadow: 10, focus: [9, 0.4, 8] });
    sh(L(5), L(6), { cam: [10.6, 0.55, 9.4], cam2: [10.4, 0.5, 9.2], look: [9.4, 0.15, 8.0], fov: 44, shadow: 6, focus: [9.6, 0.1, 8] });
    sh(L(6), L(7), { cam: [6.0, 1.2, 10.4], cam2: [4.6, 1.2, 10.4], look: [8.2, 0.4, 8.0], look2: [5.8, 0.4, 8.0], fov: 46, shadow: 8, focus: [7, 0.4, 8] });
    sh(L(7), L(8), { cam: [-9, 3.2, 9], cam2: [-8, 3.6, 8.2], look: [0, 1.6, 0], fov: 50, shadow: 16, focus: [0, 1, 0] });
    sh(L(8), L(9), { cam: [-14, 3.4, 8], cam2: [-13, 4.0, 7], look: [-5, 1.6, 0], fov: 50, shadow: 18, focus: [-6, 1, 0] });
    sh(L(9), L(10), { cam: [-15, 6, 13], cam2: [-13, 7.5, 12], look: [0, 3, 0], fov: 50, shadow: 22, focus: [0, 2, 0] });
    sh(L(10), L(11), { ghost: true, cam: [6.8, 4.4, 7.4], cam2: [5.6, 3.9, 6.2], look: [0, 2.4, 0], fov: 46, shadow: 12, focus: [0, 2.3, 0] });
    sh(L(11), L(12), { cam: [12, 2.4, 14], cam2: [10, 3.4, 12], look: [0, 3, 0], fov: 50, shadow: 22, focus: [0, 2, 0] });
    sh(L(12), L(13), { cam: [-4, 0.8, 22], cam2: [-6, 1.6, 26], look: [0, 3.4, 0], fov: 46, shadow: 24, focus: [0, 2, 0] });
    sh(L(13), C.DUR + 1, { cam: [14, 2.0, 15], cam2: [17, 3.0, 19], look: [0, 3, 0], fov: 50, shadow: 26, focus: [0, 2, 0], robot: { at: [4.6, 0, 7.0], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['tomb', 0, 'A TOMB FOREVER', 'n'], ['flat', 1, 'PERFECTLY FLAT BASE', 'ok'], ['limestone', 2, 'LIMESTONE QUARRY', 'n'], ['two', 3, '2+ TONNES EACH', 'p'], ['sledges', 4, 'WOODEN SLEDGE', 'n'],
    ['stuck', 5, 'STUCK IN SAND', 'p'], ['water', 6, 'WET THE SAND', 'ok'], ['slides', 6, 'IT SLIDES!', 'ok'], ['harder', 7, 'HARDER TO LIFT', 'p'], ['ramps', 8, 'MUD-BRICK RAMPS', 'ok'],
    ['layer', 9, 'LAYER BY LAYER', 'n'], ['granite', 10, 'GRANITE BEAMS', 'n'], ['white', 11, 'WHITE LIMESTONE CASING', 'ok'], ['tallest', 12, 'TALLEST FOR ~4000 YEARS', 'n'], ['pyramid', 13, 'GREAT PYRAMID OF GIZA', 'ok']],
  pins: [['GOLD CAPSTONE', [0, PH + 0.6, 0]], ['WHITE CASING', [2.2, 2.6, 2.2]], ['FLAT BASE', [4.4, 0.2, 5.0]]],
}, AS);
