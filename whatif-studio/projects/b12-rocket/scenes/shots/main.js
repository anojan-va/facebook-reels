// Rocket stove — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow'], tex: ['dry_ground_01', 'clay_plaster', 'corrugated_iron_02', 'bark_brown_02', 'dirty_concrete', 'rusty_metal_02'],
  mod: ['rock_09', 'ceramic_pot', 'wooden_bucket_02', 'planter_pot_clay'] });
const S = [0, 0, -0.6], CR = 0.065, DR = 0.21, DH = 0.66, FZ = 0.36;   // stove centre, chimney radius, drum radius/height, feed length

reel({
  env: { hdri: 'dry_meadow', envI: 0.7 }, ground: { tex: 'dry_ground_01', rep: 2 },
  build(W) {
    // ---- open-sided kitchen: back + side wall, slanted roof ----
    const plaster = W.pbr('clay_plaster', { rep: 0.8, tint: '#d9c4a4' });
    W.add(W.box(4.4, 2.5, 0.16, plaster, 0, 1.25, -1.7, 0.02), W.box(0.16, 2.5, 3.2, plaster, -2.2, 1.25, -0.1, 0.02));
    const roof = W.box(4.8, 0.05, 3.6, W.pbr('corrugated_iron_02', { rep: 1, metal: 1, tint: '#9a958c' }), 0, 2.6, -0.2, 0.005); roof.rotation.x = 0.1; W.add(roof);
    for (const x of [2.1]) W.add(W.cyl(0.05, 0.06, 2.5, W.mat.woodDark, x, 1.25, 1.35, 10));
    W.add(W.box(1.2, 0.05, 0.4, W.mat.woodDark, 1.2, 1.3, -1.48, 0.01)); W.place('ceramic_pot', 0.9, -1.45, 0.5, 0, 1.33); W.place('planter_pot_clay', 1.5, -1.45, 0.5, 0, 1.33); W.place('wooden_bucket_02', 1.5, -0.9, 0.9, 0.4);
    W.soot = W.patch('dry_ground_01', 0.8, S[0], S[2], { tint: '#2a2420', rep: 1 });
    // ---- firewood: big pile (open fire) and the small bundle later ----
    const bark = W.pbr('bark_brown_02', { rep: [0.5, 1] }), r = rngf(4); const logG = new THREE.CylinderGeometry(0.045, 0.05, 0.9, 10); logG.rotateZ(Math.PI / 2);
    W.pile = new THREE.InstancedMesh(logG, bark, 60); W.pile.castShadow = W.pile.receiveShadow = true; W.add(W.pile);
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 60; i++) { const row = Math.floor(i / 12), k = i % 12; q.setFromEuler(new THREE.Euler(0, (r() - 0.5) * 0.15, 0)); m4.compose(new THREE.Vector3(-1.5 + (r() - 0.5) * 0.05, 0.05 + row * 0.088, -1.45 + k * 0.095 + (row % 2) * 0.045), q, new THREE.Vector3(1, 1, 1)); W.pile.setMatrixAt(i, m4); } W.pile.instanceMatrix.needsUpdate = true; }
    W.pile.position.set(0.3, 0, 0.35);
    W.bundle = W.group(); for (let i = 0; i < 7; i++) { const st = W.cyl(0.012, 0.014, 0.6, bark, 0, 0.02 + Math.floor(i / 4) * 0.025, (i % 4) * 0.03, 6); st.rotation.z = Math.PI / 2; W.bundle.add(st); } W.bundle.position.set(-0.9, 0, -0.1);
    // ---- three-stone open fire with a sooty pot ----
    W.stones = [0, 1, 2].map(i => W.place('rock_09', S[0] + Math.cos(i * 2.1 + 0.4) * 0.2, S[2] + Math.sin(i * 2.1 + 0.4) * 0.2, 0.3, i));
    W.oLogs = W.group(); for (let i = 0; i < 4; i++) { const l = W.cyl(0.025, 0.03, 0.5, bark, S[0], 0.04, S[2], 8); l.rotation.set(Math.PI / 2, 0, i * Math.PI / 4); l.rotation.order = 'YXZ'; l.rotation.y = i * 0.8; W.oLogs.add(l); }
    W.fireO = W.fire(S[0], 0.03, S[2], 0.32, 14, 3); W.smokeO = W.smoke(S[0], 0.4, S[2], 0.45, 14, 0x5e5a56, 5); W.smokeRoom = W.smoke(-0.4, 1.7, -0.9, 0.6, 16, 0x6a6662, 9); W.smokeRoom2 = W.smoke(0.6, 1.9, -0.4, 0.55, 14, 0x625e5a, 10);
    W.heatO = [...Array(7)].map((_, i) => { const a = i * 0.9; return W.add(W.flow([[S[0] + Math.cos(a) * 0.1, 0.4, S[2] + Math.sin(a) * 0.1], [S[0] + Math.cos(a) * 0.4, 0.9, S[2] + Math.sin(a) * 0.4], [S[0] + Math.cos(a) * 0.9, 1.5, S[2] + Math.sin(a) * 0.9]], '#ff8a3a', 0.007, 3)); });
    const potM = new THREE.MeshPhysicalMaterial({ color: 0x2a2826, metalness: 0.7, roughness: 0.55, roughnessMap: W.rough });
    W.pot = W.group(W.cyl(0.16, 0.14, 0.17, potM, 0, 0.085, 0, 40), W.cyl(0.165, 0.165, 0.015, potM, 0, 0.175, 0, 40), W.cyl(0.02, 0.02, 0.025, W.mat.black, 0, 0.195, 0, 12)); W.pot.position.set(S[0], 0.2, S[2]);
    W.steam = W.smoke(S[0], DH + 0.32, S[2], 0.16, 8, 0xe8e8e8, 15); W.steamO = W.smoke(S[0], 0.46, S[2], 0.16, 8, 0xe8e8e8, 16);
    // ---- the rocket stove: L-tube, shelf, sticks, drum + insulation (x>0 halves hide in cut views) ----
    const steelM = new THREE.MeshPhysicalMaterial({ color: 0x5a5c5e, metalness: 0.8, roughness: 0.45, roughnessMap: W.rough, side: THREE.DoubleSide, emissive: 0xff5a1a, emissiveIntensity: 0 }); W.steelM = steelM;
    const half = (rad, h, m, pos, axisZ, keepNeg) => { const g = new THREE.CylinderGeometry(rad, rad, h, 48, 1, true, keepNeg ? Math.PI : 0, Math.PI); if (axisZ) g.rotateX(Math.PI / 2); const o = new THREE.Mesh(g, m); o.position.set(...pos); o.castShadow = o.receiveShadow = true; W.add(o); return o; };
    W.stove = []; W.cutHide = [];
    const chH = DH - 0.06, chY = 0.06 + chH / 2, fdY = 0.12;
    for (const neg of [true, false]) { const a = half(CR, chH, steelM, [S[0], chY, S[2]], false, neg), b = half(CR, FZ, steelM, [S[0], fdY, S[2] + FZ / 2], true, neg); W.stove.push(a, b); if (!neg) W.cutHide.push(a, b); }
    W.shelf = W.box(0.002 + CR * 1.9, 0.006, FZ * 0.95, steelM, S[0], fdY, S[2] + FZ * 0.55, 0.001); W.add(W.shelf); W.stove.push(W.shelf);
    W.sticks = W.group(); for (let i = 0; i < 4; i++) { const st = W.cyl(0.011, 0.012, 0.6, bark, (i - 1.5) * 0.026, 0.13 + (i % 2) * 0.016, 0, 6); st.rotation.x = Math.PI / 2; W.sticks.add(st); }
    const drumM = W.pbr('rusty_metal_02', { rep: 0.6, metal: 1, tint: '#9a9a96' }); drumM.side = THREE.DoubleSide;
    W.drum = []; for (const neg of [true, false]) { const d = half(DR, DH, drumM, [S[0], DH / 2, S[2]], false, neg); W.drum.push(d); if (!neg) W.cutHide.push(d); }
    W.lid = new THREE.Mesh(new THREE.RingGeometry(CR, DR, 48), drumM); W.lid.rotation.x = -Math.PI / 2; W.lid.position.set(S[0], DH, S[2]); W.add(W.lid); W.drum.push(W.lid);
    // insulation: back half-annulus + the cut face strips
    const insM = new THREE.MeshStandardMaterial({ color: 0xb8ad98, roughness: 1, normalMap: W.rip, normalScale: new THREE.Vector2(2.5, 2.5), roughnessMap: W.rough, side: THREE.DoubleSide });
    W.ins = [half(DR - 0.008, DH - 0.02, insM, [S[0], DH / 2, S[2]], false, true)];
    for (const [z0, z1, y0] of [[-DR + 0.01, -CR, 0.02], [CR, DR - 0.01, fdY + CR + 0.005]]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, DH - 0.02 - y0), insM); pl.rotation.y = Math.PI / 2; pl.position.set(S[0] + 0.001, y0 + (DH - 0.02 - y0) / 2, S[2] + (z0 + z1) / 2); W.add(pl); W.ins.push(pl); }
    // pot stand tabs + skirt
    W.tabs = W.group(); for (let k = 0; k < 3; k++) { const a = k * 2.094; W.tabs.add(W.box(0.09, 0.035, 0.012, W.mat.dark, S[0] + Math.cos(a) * 0.1, DH + 0.017, S[2] + Math.sin(a) * 0.1, 0.002)); W.tabs.children[k].rotation.y = -a; }
    W.skirt = []; for (const neg of [true, false]) { const sk = half(0.2, 0.2, W.mat.galv.clone(), [S[0], DH + 0.12, S[2]], false, neg); sk.material.side = THREE.DoubleSide; W.skirt.push(sk); if (!neg) W.cutHide.push(sk); }
    // ---- fire + flows inside the stove ----
    W.fireF = W.fire(S[0], fdY + 0.01, S[2] + 0.06, 0.09, 10, 11); W.fireC = W.fire(S[0], 0.2, S[2], 0.09, 12, 12); W.fireTop = W.fire(S[0], DH + 0.01, S[2], 0.1, 10, 13);
    W.air = W.add(W.flow([[S[0], 0.085, S[2] + FZ + 0.35], [S[0], 0.09, S[2] + FZ], [S[0], 0.09, S[2] + 0.06]], '#7ec8ff', 0.007, 5));
    W.hot = W.add(W.flow([[S[0], fdY + 0.03, S[2] + FZ - 0.05], [S[0], fdY + 0.035, S[2] + 0.03], [S[0], 0.3, S[2]], [S[0], DH + 0.15, S[2]]], '#ff9a3a', 0.008, 7));
    W.loss = [...Array(8)].map((_, i) => { const a = i * 0.785, y = 0.2 + (i % 4) * 0.12; return W.add(W.flow([[S[0] + Math.sin(a) * CR, y, S[2] + Math.cos(a) * CR], [S[0] + Math.sin(a) * 0.3, y + 0.08, S[2] + Math.cos(a) * 0.3]], '#ff6a2a', 0.005, 2)); });
    W.around = [0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047, c = Math.cos(a), s2 = Math.sin(a); return W.add(W.flow([[S[0], DH + 0.01, S[2]], [S[0] + c * 0.1, DH + 0.04, S[2] + s2 * 0.1], [S[0] + c * 0.175, DH + 0.08, S[2] + s2 * 0.175], [S[0] + c * 0.18, DH + 0.3, S[2] + s2 * 0.18]], '#ff9a3a', 0.005, 3)); });
    W.smokeFeed = W.smoke(S[0], fdY + 0.05, S[2] + FZ + 0.05, 0.2, 10, 0x5e5a56, 21); W.smokeTop = W.smoke(S[0], DH + 0.25, S[2], 0.25, 10, 0x6a6662, 22);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, cut = !!s.cut;
    // open fire era (lines 0-2)
    const open = t < LS[3]; W.stones.forEach(o => { o.visible = open; }); W.oLogs.visible = open; W.fireO.userData.update(t, open ? 1 : 0); W.smokeO.userData.update(t, open ? 1 : 0, 2.2); W.smokeRoom.userData.update(t, t > LS[1] - 0.5 && open ? 0.8 : 0, 0.4); W.smokeRoom2.userData.update(t, t > LS[1] && open ? 0.7 : 0, 0.3);
    W.heatO.forEach(f => { f.visible = t > Wt('heat', 1) - 0.3 && open; f.userData.speed = 1.0; });
    W.pile.visible = t < LS[12] && !cut; W.bundle.visible = t > LS[12] - 0.2;
    // stove build
    const b = pr(t, Wt('tube', 3) - 0.4, Wt('chimney', 3) + 0.4); W.stove.forEach((o, i) => { o.visible = b > 0 && !(cut && W.cutHide.includes(o)); o.scale.setScalar(Math.max(0.01, eo(pr(b, 0, 1)))); });
    const drumOn = t > Wt('drum', 7) - 0.5, insOn = t > Wt('insulation', 7) - 0.4; W.drum.forEach(o => { o.visible = drumOn && !(cut && W.cutHide.includes(o)); o.position.y = o === W.lid ? DH + (1 - eo(pr(t, Wt('drum', 7) - 0.5, Wt('drum', 7) + 0.3))) * 0.6 : DH / 2 + (1 - eo(pr(t, Wt('drum', 7) - 0.5, Wt('drum', 7) + 0.3))) * 0.6; });
    W.ins.forEach(o => { o.visible = insOn && (cut || !drumOn); o.scale.y = Math.max(0.01, sm(pr(t, Wt('insulation', 7) - 0.4, Wt('insulation', 7) + 1.0))); });
    // sticks slide in, fire
    const stOn = t > Wt('sticks', 4) - 0.3; W.sticks.visible = stOn; W.sticks.position.set(S[0], 0, S[2] + FZ + 0.2 - 0.25 * sm(pr(t, Wt('slides', 4), Wt('sticks', 4) + 0.6)));
    const lit = t > Wt('lights', 4); const choke = t > Wt('chokes', 9) - 0.2 && t < Wt('stand', 10) + 0.3, hotter = t > LS[8], skirtOn = t > Wt('skirt', 11) - 0.4;
    const fk = lit ? (choke ? 0.35 : hotter ? 1.3 : 0.9) : 0; W.fireF.userData.update(t, fk); W.fireC.userData.update(t, cut && lit ? fk : 0);
    W.fireTop.userData.update(t, lit && hotter && !choke && !W.pot.visible ? 1 : 0);
    W.air.visible = lit && cut && !choke; W.hot.visible = lit && cut && !choke; W.air.userData.speed = W.hot.userData.speed = hotter ? 2.0 : 1.2;
    const loss = t > LS[6] - 0.2 && t < Wt('wraps', 7); W.loss.forEach(f => { f.visible = loss; f.userData.speed = 0.8; }); W.steelM.emissiveIntensity = loss ? 0.25 + 0.1 * Math.sin(t * 5) : (lit && !insOn ? 0.08 : 0);
    W.smokeTop.userData.update(t, lit && !hotter ? 0.6 : 0, 1.8); W.smokeFeed.userData.update(t, choke ? 0.8 : 0, 0.8);
    // pot: on the open fire, then on top of the stove, raised by tabs
    const potStove = t > Wt('pot', 9) - 0.4; W.pot.visible = open || potStove; const standOn = t > Wt('stand', 10) - 0.3; W.tabs.visible = standOn;
    if (open) W.pot.position.set(S[0], 0.2, S[2]); else W.pot.position.set(S[0], DH + 0.005 + (standOn ? 0.035 : 0) + (1 - eo(pr(t, Wt('pot', 9) - 0.4, Wt('pot', 9) + 0.2))) * 0.5, S[2]);
    W.around.forEach(f => { f.visible = standOn && lit && cut; f.userData.speed = 1.4; f.scale.set(skirtOn ? 0.98 : 1.15, 1, skirtOn ? 0.98 : 1.15); });
    W.skirt.forEach(o => { o.visible = skirtOn && !(cut && W.cutHide.includes(o)); o.position.y = DH + 0.12 + (1 - eo(pr(t, Wt('skirt', 11) - 0.4, Wt('skirt', 11) + 0.3))) * 0.4; });
    W.steam.userData.update(t, t > LS[12] - 0.5 ? 0.6 : 0, 1.2); W.steamO.userData.update(t, open && t > 2 ? 0.5 : 0, 1.2);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), F = [S[0], 0.3, S[2]];
    sh(0, L(1), { cam: [2.4, 1.2, 2.4], cam2: [2.1, 1.05, 2.0], look: [0, 0.4, -0.6], fov: 40, shadow: 4, focus: F });
    sh(L(1), L(2), { cam: [3.2, 1.7, 3.4], cam2: [3.0, 1.9, 3.0], look: [-0.3, 1.2, -0.8], fov: 44, shadow: 5, focus: [0, 1, -0.6] });
    sh(L(2), L(3), { cam: [0.4, 1.0, 1.4], cam2: [0.2, 0.9, 1.1], look: [-1.2, 0.35, -0.8], fov: 40, shadow: 3, focus: [-1.2, 0.3, -0.8] });
    sh(L(3), L(4), { cam: [1.4, 0.85, 1.0], cam2: [1.2, 0.75, 0.8], look: [0, 0.3, -0.45], fov: 40, shadow: 3, focus: F, robot: { at: [-0.8, 0, 0.1], ry: 2.0, anim: 'Idle', seq: [[1.0, 'Yes']] } });
    sh(L(4), L(5), { cam: [0.75, 0.42, 0.75], cam2: [0.6, 0.38, 0.6], look: [0, 0.14, -0.35], fov: 38, shadow: 2, focus: [0, 0.12, -0.3] });
    sh(L(5), L(7), { cut: true, envI: 0.45, cam: [1.6, 0.42, -0.4], cam2: [1.45, 0.4, -0.42], look: [0, 0.32, -0.42], fov: 40, shadow: 2, focus: F });
    sh(L(7), L(8), { cut: true, envI: 0.45, cam: [1.5, 0.45, -0.42], cam2: [1.4, 0.44, -0.44], look: [0, 0.33, -0.45], fov: 40, shadow: 2, focus: F });
    sh(L(8), L(9), { cam: [1.0, 0.95, 0.5], cam2: [0.85, 0.85, 0.35], look: [0, 0.6, -0.6], fov: 40, shadow: 3, focus: [0, 0.6, -0.6], robot: { at: [-0.9, 0, 0.0], ry: 2.0, anim: 'Idle', seq: [[2.0, 'ThumbsUp']] } });
    sh(L(9), L(10), { cam: [0.85, 0.7, 0.55], cam2: [0.8, 0.62, 0.45], look: [0, 0.45, -0.5], fov: 40, shadow: 2, focus: F });
    sh(L(10), L(11), { cut: true, envI: 0.45, cam: [0.85, 0.78, -0.45], cam2: [0.75, 0.76, -0.5], look: [0, 0.7, -0.6], fov: 38, shadow: 2, focus: [0, 0.7, -0.6] });
    sh(L(11), L(12), { cut: true, envI: 0.45, cam: [0.9, 0.86, -0.3], cam2: [0.85, 0.82, -0.4], look: [0, 0.72, -0.6], fov: 38, shadow: 2, focus: [0, 0.72, -0.6] });
    sh(L(12), L(13), { cam: [1.6, 1.05, 1.5], cam2: [1.4, 0.95, 1.3], look: [-0.4, 0.45, -0.6], fov: 40, shadow: 3, focus: [-0.3, 0.4, -0.5], robot: { at: [-0.7, 0, 0.45], ry: 1.8, anim: 'Idle', seq: [[2.2, 'ThumbsUp']] } });
    sh(L(13), C.DUR + 1, { cam: [2.4, 1.4, 2.6], cam2: [3.2, 2.0, 3.6], look: [-0.2, 0.6, -0.7], fov: 42, shadow: 5, focus: [0, 0.5, -0.6], robot: { at: [-0.9, 0, 0.3], ry: 1.2, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['fire', 0, 'OPEN FIRE', 'n'], ['smoke', 1, 'SMOKE', 'p'], ['heat', 1, 'HEAT ESCAPES', 'p'], ['firewood', 2, 'HUGE PILE OF WOOD', 'p'], ['tube', 3, 'L-SHAPED TUBE', 'n'], ['chimney', 3, 'TALL CHIMNEY', 'n'],
    ['sticks', 4, 'THIN STICKS', 'n'], ['air', 5, 'AIR IN', 'n'], ['hot', 5, 'HOT GAS UP', 'ok'], ['loses', 6, 'HEAT LOSS', 'p'], ['insulation', 7, 'INSULATION', 'n'], ['hotter', 8, 'HOTTER FIRE', 'ok'], ['smoke', 8, 'SMOKE BURNS UP', 'ok'],
    ['chokes', 9, 'CHOKES THE FIRE', 'p'], ['stand', 10, 'POT STAND', 'n'], ['gap', 10, 'SMALL GAP', 'n'], ['skirt', 11, 'POT SKIRT', 'n'], ['fraction', 12, 'A FRACTION OF THE WOOD', 'ok'], ['rocket', 13, 'ROCKET STOVE', 'ok']],
  pins: [['FEED', [S[0], 0.2, S[2] + FZ + 0.1]], ['INSULATED DRUM', [S[0] - 0.25, 0.4, S[2]]], ['POT SKIRT', [S[0], DH + 0.3, S[2]]]],
}, AS);
