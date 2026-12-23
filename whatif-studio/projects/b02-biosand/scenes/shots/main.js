// Biosand water filter — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow'], tex: ['dry_ground_rocks', 'dry_ground_01', 'clay_plaster', 'corrugated_iron_02', 'coast_sand_01', 'rocky_terrain_02'],
  mod: ['wooden_bucket_02', 'rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'dead_tree_trunk_02', 'nettle_plant', 'ceramic_pot', 'painted_wooden_bench'] });
const BW = 0.5, BH = 1.0, WT = 0.05, IN = BW - 2 * WT, POND = [-4.2, -3.2];
const Y = { g: 0.06, c: 0.16, s: 0.26, top: 0.78 }; // gravel top, coarse top, fine-sand base, sand surface

reel({
  env: { hdri: 'dry_meadow' }, ground: { tex: 'dry_ground_rocks' },
  build(W) {
    W.hut(5.2, -5.5, 4.4, 3.6, -0.4); W.hut(-7.5, 3.5, 3.8, 3.2, 1.2);
    W.place('dead_tree_trunk_02', 2.5, -8.5, 1, 0.5); W.place('shrub_03', -2.4, -5.5, 1.3, 0.3); W.place('shrub_04', -6.8, -2.0, 1.2, 0.9); W.place('nettle_plant', -3.0, -1.8, 1.4, 0.2); W.place('nettle_plant', -5.6, -4.6, 1.3, 1.2);
    W.place('rock_07', -2.8, -2.6, 0.7, 0.3); W.place('rock_09', -5.7, -1.9, 0.6, 1.1); W.place('rock_09', -3.1, -4.4, 0.5, 2.3);
    // muddy pond
    W.patch('dry_ground_01', 2.6, POND[0], POND[1], { tint: '#6a523e', rep: 2 });
    W.pond = W.disc(1.9, '#4a3a26', 0.96); W.pond.scale.set(1.25, 1, 1); W.pond.position.set(POND[0], 0.02, POND[1]); W.pond.material.roughness = 0.4; W.pond.material.specularIntensity = 0.25; W.pond.material.opacity = 1; W.pond.material.transparent = false; W.pond.material.depthWrite = true; W.pond.material.envMapIntensity = 0.35; W.pond.material.color.set('#3d2c1a'); W.add(W.pond);
    // filter shell: 4 concrete walls on a low plinth (front wall hidden in cut-away)
    const sh = W.shell = W.group(); const C = W.mat.concrete;
    const wall = (w, d, x, z) => W.box(w, BH, d, C, x, BH / 2 + 0.1, z, 0.012);
    W.front = wall(BW, WT, 0, BW / 2 - WT / 2); sh.add(wall(BW, WT, 0, -BW / 2 + WT / 2), wall(WT, BW, -BW / 2 + WT / 2, 0), wall(WT, BW, BW / 2 - WT / 2, 0), W.front, W.box(BW + 0.12, 0.1, BW + 0.12, C, 0, 0.05, 0, 0.01));
    W.lid = W.box(BW + 0.06, 0.035, BW + 0.06, W.mat.wood, 0, BH + 0.12, 0, 0.008); W.add(W.lid);
    // media layers (inside, y measured from inner floor at 0.1)
    const lay = (tex, tint, rep, h, y) => { const m = W.pbr(tex, { rep, tint }); const b = W.box(IN - 0.002, h, IN - 0.002, m, 0, 0.1 + y + h / 2, 0, 0.004); W.add(b); return b; };
    W.gravel = lay('rocky_terrain_02', '#b8b2a8', 0.35, Y.g, 0); W.coarse = lay('coast_sand_01', '#c9b08a', 0.3, Y.c - Y.g, Y.g); W.fine = lay('coast_sand_01', '#e8d6b6', 0.25, Y.top - Y.c, Y.c);
    W.layers = [W.gravel, W.coarse, W.fine];
    // standing water above sand, the living layer, crater
    W.stand = W.box(IN - 0.004, 0.06, IN - 0.004, new THREE.MeshPhysicalMaterial({ color: 0x6b6a4e, roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false, normalMap: W.rip, envMapIntensity: 1.2 }), 0, 0.1 + Y.top + 0.03, 0, 0.002); W.stand.renderOrder = 5; W.add(W.stand);
    W.bio = W.box(IN - 0.003, 0.012, IN - 0.003, new THREE.MeshStandardMaterial({ color: 0x5d7a2e, roughness: 0.8, transparent: true, opacity: 0 }), 0, 0.1 + Y.top + 0.006, 0, 0.002); W.add(W.bio);
    W.crater = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a7458, roughness: 1, side: THREE.BackSide })); W.crater.rotation.x = Math.PI; W.crater.position.set(0.02, 0.1 + Y.top - 0.08, 0.02); W.add(W.crater);
    W.rush = [0, 1, 2].map(i => W.add(W.flow([[0.02 + i * 0.02, 0.1 + Y.top, 0.02], [0.03, 0.4, 0.03], [0.02 + i * 0.01, 0.12, 0.02]], '#a8743a', 0.012, 4)));
    const tr = rngf(31); W.trickle = [...Array(7)].map((_, i) => { const r = tr; const x = (r() - 0.5) * 0.3, z = (r() - 0.5) * 0.3; return W.add(W.flow([[x, 0.1 + Y.top, z], [x * 0.9 + 0.02, 0.5, z], [x, 0.14, z * 0.9]], '#8fd0ff', 0.007, 3)); });
    // diffuser plate with hole grid
    const holes = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#000'; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { g.beginPath(); g.arc(12 + i * 21, 12 + j * 21, 3.2, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); return t; })();
    const dm = W.mat.steel.clone(); dm.alphaMap = holes; dm.alphaTest = 0.5; dm.side = THREE.DoubleSide; dm.color.set(0x9a9fa4); dm.roughness = 0.6;
    W.diff = new THREE.Mesh(new THREE.PlaneGeometry(IN - 0.01, IN - 0.01), dm); W.diff.rotation.x = -Math.PI / 2; W.diff.position.set(0, 0.1 + BH - 0.12, 0); W.diff.castShadow = true; W.add(W.diff);
    W.diffRim = W.box(IN - 0.005, 0.03, IN - 0.005, W.mat.steel, 0, 0.1 + BH - 0.12, 0, 0.004); W.diffRim.scale.set(1, 1, 1); W.diffRim.material = W.mat.galv; W.add(W.diffRim); W.diffRim.visible = false;
    W.drips = [...Array(16)].map((_, i) => { const s = W.stream(0.004, 0.12, 0x8a7a5a, 0.5); s.position.set(-0.14 + (i % 4) * 0.095, 0.1 + BH - 0.12, -0.14 + Math.floor(i / 4) * 0.095); W.add(s); return s; });
    // germs (red) and organisms (green)
    const dot = (c, n) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshBasicMaterial({ color: c }), n); m.frustumCulled = false; m.userData.noAO = true; W.add(m); return m; };
    W.germs = dot(new THREE.Color(3, 0.4, 0.3), 60); W.orgs = dot(new THREE.Color(0.6, 2.4, 0.5), 90);
    // outlet: pipe from inner floor, out through the side, up to just above sand level, spout
    const ox = BW / 2 + 0.035, top = 0.1 + Y.top + 0.05;
    W.outlet = W.tube([[0, 0.13, 0], [0.12, 0.13, 0], [ox - 0.03, 0.13, 0], [ox, 0.16, 0], [ox, 0.5, 0], [ox, top - 0.03, 0], [ox + 0.03, top, 0], [ox + 0.14, top, 0], [ox + 0.17, top - 0.04, 0]], 0.018, W.mat.pvc, 0.02, 160); W.add(W.outlet);
    W.outJet = W.stream(0.009, top - 0.3, 0xe6f2f8, 0.4); W.outJet.position.set(ox + 0.17, top - 0.05, 0); W.add(W.outJet);
    W.levelLine = W.box(IN + 0.12, 0.004, 0.004, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.6, 3) }), 0.05, top, BW / 2 + 0.01, 0.001); W.levelLine.userData.noAO = true; W.add(W.levelLine);
    // clean covered bucket on a stool
    W.stool = W.box(0.36, 0.22, 0.36, W.mat.woodDark, ox + 0.17, 0.11, 0, 0.01); W.add(W.stool);
    W.cb = W.group(W.cyl(0.13, 0.11, 0.26, W.mat.white, 0, 0.35, 0, 40), W.cyl(0.14, 0.14, 0.02, W.mat.blue, 0, 0.49, 0, 40)); W.cb.position.set(ox + 0.17, 0, 0);
    W.cbHole = W.cyl(0.02, 0.02, 0.022, W.mat.dark, 0, 0.5, 0, 16); W.cb.add(W.cbHole);
    // muddy bucket held above, pouring
    W.mb = W.place('wooden_bucket_02', 0, 0, 0.62, 0); W.mbWater = W.disc(0.1, '#5a4228', 0.96); W.add(W.mbWater);
    W.pourJet = W.stream(0.011, 0.3, 0x9a7a56, 0.38); W.add(W.pourJet);
    W.pondBucket = W.place('wooden_bucket_02', POND[0] + 2.0, POND[1] + 1.4, 0.8, 0.4); W.pondW = W.disc(0.12, '#5a4228', 0.96); W.pondW.position.set(POND[0] + 2.0, 0.27, POND[1] + 1.4); W.add(W.pondW);
    W.place('painted_wooden_bench', 1.6, -1.2, 1, -0.5); W.pot = W.place('ceramic_pot', 1.3, -1.25, 0.45, 0.2); W.pot.position.y = 0.46;
    // firewood pile (boiling problem) + kettle-like pot on stones
    W.fireG = W.group(); W.fireG.position.set(-1.8, 0, 1.6);
    for (let i = 0; i < 6; i++) { const l = W.cyl(0.035, 0.04, 0.6, W.pbr('dry_ground_01', { rep: 0.5, tint: '#6a5038' }), 0, 0.04, 0, 10); l.rotation.z = Math.PI / 2; l.rotation.y = i * 1.05; W.fireG.add(l); }
    for (let i = 0; i < 3; i++) { const r = W.place('rock_09', 0, 0, 0.22, i * 2.1); W.fireG.add(r); r.position.set(Math.cos(i * 2.1) * 0.22, 0, Math.sin(i * 2.1) * 0.22); }
    W.fire = W.fire(-1.8, 0.05, 1.6, 0.28, 12, 5); W.smoke = W.smoke(-1.8, 0.5, 1.6, 0.22, 8, 0x8a8580, 6);
    W.hideInXray = [];
  },
  update(W, C, t) {
    const { Wt, LS } = C, xr = !!W.shot.xray, s = W.shot;
    W.front.visible = !s.cut; W.lid.visible = t > LS[12] - 0.2 || t < LS[2];
    const shellK = pr(t, LS[2], LS[2] + 1.6); W.shell.visible = shellK > 0; W.shell.position.y = (1 - eo(shellK)) * 2.5; W.lid.position.y = BH + 0.12 + (W.shell.position.y);
    if (t < LS[2] + 0.1) W.lid.visible = false;
    const gk = pr(t, Wt('gravel', 3) - 0.1, Wt('gravel', 3) + 0.8), ck = pr(t, Wt('coarse', 3) - 0.1, Wt('coarse', 3) + 0.8), fk = pr(t, Wt('fine', 3) - 0.1, Wt('fine', 3) + 1.2);
    [[W.gravel, gk, 0, Y.g], [W.coarse, ck, Y.g, Y.c - Y.g], [W.fine, fk, Y.c, Y.top - Y.c]].forEach(([m, k, y0, h]) => { m.visible = k > 0.001; m.scale.y = Math.max(0.01, k); m.position.y = 0.1 + y0 + (h * k) / 2; });
    // pouring muddy water (line 4, 5) — bucket tilts above filter
    const pour = (t > LS[4] && t < LS[6]) || (t > Wt('spreads', 6) && t < LS[7]);
    W.mb.visible = W.mbWater.visible = pour; W.pourJet.visible = pour && t > LS[4] + 0.6;
    if (pour) { W.mb.position.set(-0.05, BH + 0.32, 0.05); W.mb.rotation.set(0, 0, -0.9); W.mbWater.visible = false; W.pourJet.position.set(0.05, BH + 0.38, 0.05); W.pourJet.scale.y = 1 + (t > LS[6] ? 0 : 0.4); }
    const hole = t > Wt('digs', 5) && t < LS[6] + 0.4; W.crater.visible = hole; W.crater.scale.setScalar(hole ? eo(pr(t, Wt('digs', 5), Wt('digs', 5) + 1)) : 0.01);
    W.rush.forEach(f => { f.visible = hole && s.cut && t > Wt('rushes', 5) - 0.3; f.userData.speed = 2.0; });
    W.trickle.forEach(f => { f.visible = s.cut && ((t > Wt('trickles', 4) - 0.3 && t < LS[5]) || (t > Wt('gently', 6) && t < LS[7] + 1)); f.userData.speed = 0.5; });
    const dK = pr(t, Wt('diffuser', 6) - 0.2, Wt('diffuser', 6) + 0.8); W.diff.visible = dK > 0; W.diff.position.y = 0.1 + BH - 0.12 + (1 - eo(dK)) * 0.6;
    W.drips.forEach((d, i) => { d.visible = t > Wt('spreads', 6) && t < LS[7] && s.cut; });
    // standing water level: dries in line 9, restored in 10
    const dry = sm(pr(t, Wt('dries', 9) - 0.3, Wt('dries', 9) + 1.2)) * (1 - sm(pr(t, Wt('rises', 10), Wt('rises', 10) + 1.5)));
    W.stand.visible = t > LS[4] + 1 && dry < 0.98; W.stand.scale.y = 1 - dry;
    const bioK = sm(pr(t, Wt('living', 7) - 0.3, LS[8] - 0.4)); W.bio.material.opacity = 0.85 * bioK; W.bio.material.color.setRGB(lerp(0.36, 0.42, dry), lerp(0.48, 0.33, dry), lerp(0.18, 0.22, dry));
    // organisms + germs (cut views from line 7)
    const sh2 = s.cut && t > LS[7] - 0.2; W.orgs.visible = sh2 && bioK > 0.2; W.germs.visible = sh2 && t > LS[8] - 0.1 && t < LS[9];
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
    if (W.orgs.visible) { const r = rngf(901); for (let i = 0; i < 90; i++) { const k = (1 - dry * 0.9) * bioK; sc.setScalar(k); m4.compose(new THREE.Vector3((r() - 0.5) * 0.36 + Math.sin(t * 2 + i) * 0.005, 0.1 + Y.top + 0.012 + r() * 0.01, (r() - 0.5) * 0.36), q, sc); W.orgs.setMatrixAt(i, m4); } W.orgs.instanceMatrix.needsUpdate = true; }
    if (W.germs.visible) { sc.setScalar(1); const r = rngf(701); for (let i = 0; i < 60; i++) { const f = ((t - LS[8]) * 0.35 + r()) % 1; const y = 0.1 + Y.top + 0.12 - f * 0.12; const alive = f < 0.92 ? 1 : 0.001; sc.setScalar(alive); m4.compose(new THREE.Vector3((r() - 0.5) * 0.36, y, (r() - 0.5) * 0.36), q, sc); W.germs.setMatrixAt(i, m4); } W.germs.instanceMatrix.needsUpdate = true; }
    const oK = pr(t, Wt('outlet', 10) - 0.2, Wt('outlet', 10) + 1.0); W.outlet.visible = oK > 0 || t > LS[11]; W.outlet.scale.y = t > LS[11] ? 1 : Math.max(0.01, eo(oK));
    W.levelLine.visible = t > Wt('keeping', 10) && t < LS[11];
    W.outJet.visible = t > Wt('clear', 11) - 0.2; W.stool.visible = W.cb.visible = t > LS[11] - 0.1;
    W.outJet.scale.y = 0.62;
    const fon = t > LS[1] - 0.1 && t < LS[2]; W.fire.userData.update(t, fon ? 1 : 0); W.smoke.userData.update(t, fon ? 0.6 : 0, 1.6);
    W.fireG.visible = fon;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), F = [0, 0.6, 0];
    sh(0, L(1), { cam: [-1.2, 1.4, 1.6], cam2: [-1.6, 1.5, 2.2], look: [POND[0], 0.2, POND[1]], fov: 42, shadow: 7, focus: [POND[0] + 1, 0, POND[1] + 1], robot: { at: [POND[0] + 2.4, 0, POND[1] + 1.1], ry: -2.0, anim: 'Idle', seq: [[2.5, 'No']] } });
    sh(L(1), L(2), { cam: [-0.4, 1.0, 3.4], look: [-1.8, 0.3, 1.6], fov: 40, shadow: 4, focus: [-1.8, 0, 1.6] });
    sh(L(2), L(3), { cam: [1.6, 1.3, 2.4], cam2: [1.4, 1.2, 2.1], look: [0, 0.55, 0], fov: 40, shadow: 4, focus: F, robot: { at: [-0.65, 0, 0.45], ry: 1.3, anim: 'Idle', seq: [[1.5, 'Wave']] } });
    sh(L(3), L(4), { cut: true, cam: [0.25, 0.75, 1.9], look: [0, 0.6, 0], fov: 38, shadow: 2, focus: F });
    sh(L(4), Wt('trickles', 4), { cam: [1.1, 1.6, 1.5], look: [0, 0.95, 0], fov: 40, shadow: 2.5, focus: F, robot: { at: [-0.55, 0, 0.35], ry: 1.2, anim: 'Idle' } });
    sh(Wt('trickles', 4), L(5), { cut: true, cam: [0.25, 0.8, 1.9], look: [0, 0.62, 0], fov: 38, shadow: 2, focus: F });
    sh(L(5), L(6), { cut: true, cam: [0.2, 1.4, 1.3], cam2: [0.15, 1.3, 1.15], look: [0, 0.75, 0], fov: 38, shadow: 2, focus: F });
    sh(L(6), Wt('spreads', 6), { cam: [0.6, 1.75, 0.8], look: [0, 0.95, 0], fov: 40, shadow: 2, focus: F });
    sh(Wt('spreads', 6), L(7), { cut: true, cam: [0.15, 1.35, 1.4], look: [0, 0.8, 0], fov: 38, shadow: 2, focus: F });
    sh(L(7), L(9), { cut: true, cam: [0.1, 1.05, 0.95], cam2: [0.08, 1.0, 0.8], look: [0, 0.86, 0], fov: 36, shadow: 1.5, focus: F });
    sh(L(9), L(10), { cut: true, cam: [0.1, 1.05, 0.95], look: [0, 0.86, 0], fov: 38, shadow: 1.5, focus: F });
    sh(L(10), L(11), { cut: true, cam: [0.55, 0.75, 1.5], cam2: [0.5, 0.75, 1.3], look: [0.15, 0.55, 0], fov: 38, shadow: 2.5, focus: F });
    sh(L(11), L(12), { cam: [1.2, 0.85, 1.25], look: [0.4, 0.55, 0], fov: 40, shadow: 2.5, focus: [0.4, 0.4, 0], robot: { at: [-0.3, 0, 0.75], ry: 0.6, anim: 'Idle', seq: [[2.0, 'ThumbsUp']] } });
    sh(L(12), L(13), { cam: [1.9, 1.2, 2.4], look: [0.1, 0.6, 0], fov: 38, shadow: 3.5, focus: F, robot: { at: [-0.65, 0, 0.35], ry: 1.1, anim: 'Yes' } });
    sh(L(13), C.DUR + 1, { cam: [1.6, 1.0, 2.0], cam2: [2.4, 1.9, 3.2], look: [0.2, 0.6, 0], fov: 40, shadow: 4, focus: F, robot: { at: [-0.65, 0, 0.35], ry: 1.1, anim: 'Idle', seq: [[0.4, 'Wave']] } });
    return sh.list;
  },
  labels: [['muddy', 0, 'MUDDY POND', 'p'], ['sick', 0, 'WATER-BORNE DISEASE', 'p'], ['firewood', 1, 'TOO MUCH FIREWOOD', 'p'], ['concrete', 2, 'CONCRETE BOX', 'n'],
    ['gravel', 3, 'GRAVEL', 'n'], ['coarse', 3, 'COARSE SAND', 'n'], ['fine', 3, 'FINE SAND', 'n'], ['trickles', 4, 'SLOW FILTERING', 'ok'],
    ['digs', 5, 'SAND DISTURBED', 'p'], ['rushes', 5, 'DIRTY WATER PASSES', 'p'], ['diffuser', 6, 'DIFFUSER PLATE', 'n'], ['gently', 6, 'GENTLE FLOW', 'ok'],
    ['living', 7, 'BIOLAYER', 'n'], ['germs', 8, 'GERMS EATEN', 'ok'], ['dries', 9, 'BIOLAYER DIES', 'p'], ['outlet', 10, 'OUTLET PIPE', 'n'], ['keeping', 10, '5 CM WATER ABOVE SAND', 'ok'],
    ['clear', 11, 'CLEAN WATER', 'ok'], ['covered', 11, 'COVERED BUCKET', 'n'], ['fire', 12, 'NO FIRE', 'ok'], ['chemicals', 12, 'NO CHEMICALS', 'ok'], ['biosand', 13, 'BIOSAND FILTER', 'ok']],
  pins: [['DIFFUSER PLATE', [0, 1.0, 0.25]], ['SAND FILTER', [-0.1, 0.55, 0.25]], ['OUTLET PIPE', [0.29, 0.75, 0]], ['CLEAN BUCKET', [0.45, 0.52, 0]]],
}, AS);
