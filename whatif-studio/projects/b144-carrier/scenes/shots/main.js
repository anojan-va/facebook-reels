// Aircraft carrier (1 unit = 2 m). Ship along x (bow +x at 84, stern -82), deck at DK, deck width ~38. Catapult slot at z=CZ from x=21 to 80 (catapult under the deck, x-ray).
// Launch jet starts at x=JX. Blast deflector at x=15. Arresting wires at x = -58..-46 (landing jet catches the one at -50).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['asphalt_02', 'metal_plate', 'blue_metal_plate'], mod: [] });
const DK = 10, CZ = -6, JX = 22, BOW = 80, WX = [-58, -54, -50, -46];

const makeJet = (W, col) => { const g = new THREE.Group(), body = M(col, 0.45, 0.6), dark = M(0x2a2e33, 0.5, 0.6);
  const f = W.cyl(0.55, 0.75, 7, body, 0, 0, 0, 16); f.rotation.z = Math.PI / 2; g.add(f); const n = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.4, 16), body); n.rotation.z = -Math.PI / 2; n.position.x = 4.7; g.add(n);
  const wing = new THREE.Shape(); wing.moveTo(1.2, 0); wing.lineTo(-2.2, 0); wing.lineTo(-2.6, 4.2); wing.lineTo(-1.6, 4.2); wing.closePath(); [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(wing, { depth: 0.12, bevelEnabled: false }), body); m.rotation.x = s * Math.PI / 2; m.position.y = -0.05; g.add(m); });
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(-1.6, 0); fin.lineTo(-2.2, 1.9); fin.lineTo(-1.5, 1.9); fin.closePath(); [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.08, bevelEnabled: false }), body); m.position.set(-1.2, 0.35, s * 0.55); m.rotation.x = s * 0.25; g.add(m); });
  const tp = new THREE.Shape(); tp.moveTo(0, 0); tp.lineTo(-1.2, 0); tp.lineTo(-1.4, 1.8); tp.lineTo(-0.8, 1.8); tp.closePath(); [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(tp, { depth: 0.08, bevelEnabled: false }), body); m.rotation.x = s * Math.PI / 2; m.position.set(-2.4, 0, 0); g.add(m); });
  const can = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), new THREE.MeshStandardMaterial({ color: 0x3a4a5a, roughness: 0.05, metalness: 0.6 })); can.scale.set(2.2, 0.8, 0.9); can.position.set(2.3, 0.5, 0); g.add(can);
  g.userData.ab = [-1, 1].map(s => { const d = W.cyl(0.32, 0.32, 0.6, dark, -3.7, -0.05, s * 0.32, 12); d.rotation.z = Math.PI / 2; g.add(d); const a = W.cyl(0.05, 0.3, 2.2, glow(0xff9a3a, 2.0), -5, -0.05, s * 0.32, 12); a.rotation.z = -Math.PI / 2; g.add(a); return a; });
  [[3.2, 0], [-0.6, 1.2], [-0.6, -1.2]].forEach(([x, z]) => { g.add(W.box(0.1, 0.9, 0.1, dark, x, -0.9, z, 0.01)); g.add(W.cyl(0.22, 0.22, 0.16, M(0x1a1a1a, 0.9), x, -1.3, z, 10).rotateX(Math.PI / 2)); });
  g.userData.hook = W.box(1.6, 0.08, 0.08, M(0xd8a82a, 0.5, 0.5), -4.4, -0.7, 0, 0.01); g.userData.hook.rotation.z = 0.35; g.add(g.userData.hook);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
const orient = (m, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); m.position.copy(A).lerp(B, 0.5); m.scale.z = Math.max(0.01, A.distanceTo(B)); m.lookAt(B); };

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'asphalt_02', rep: 20, radius: 330, tint: '#3a4a5a' },
  build(W) {
    if (W.ground) W.ground.position.y = -20;
    const hullM = M(0x7a8088, 0.55, 0.5), deckM = W.pbr('asphalt_02', { rep: 14, tint: '#5a5e62' });
    W.sea = W.add(W.pool(680, 680, '#2a4a6a', 0.92, 70)); W.sea.userData.flowDir = [0.02, 0.04];
    const sh = new THREE.Shape(); [[-82, -17], [-82, 17], [45, 19], [66, 15], [84, 2], [84, -2], [66, -15], [45, -19]].forEach(([x, z], i) => i ? sh.lineTo(x, z) : sh.moveTo(x, z)); sh.closePath();
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 16, bevelEnabled: false }); W.hull = new THREE.Mesh(hg, [deckM, hullM]); W.hull.rotation.x = Math.PI / 2; W.hull.position.y = DK; W.hull.castShadow = W.hull.receiveShadow = true; W.add(W.hull);
    W.hullG = new THREE.Mesh(hg, seeThrough(0xa8b0b8, 0.15)); W.hullG.rotation.x = Math.PI / 2; W.hullG.position.y = DK; W.add(W.hullG); W.xray = [W.hullG];
    const wl = (x0, x1, z, c = 0xf0f0f0, w = 0.35) => W.add(W.box(x1 - x0, 0.03, w, M(c, 0.6), (x0 + x1) / 2, DK + 0.02, z, 0.005));
    wl(-80, 60, 0, 0xf0f0f0, 0.5); wl(-80, 50, -12); wl(-80, 50, 12); wl(18, 82, CZ, 0xe8c83a, 0.25); wl(18, 82, CZ + 1.2, 0xf0f0f0, 0.12); wl(18, 82, CZ - 1.2, 0xf0f0f0, 0.12);
    W.slot = W.add(W.box(60, 0.05, 0.3, M(0x0a0a0a, 0.9), 50.5, DK + 0.03, CZ, 0.005));
    // island + parked jets
    W.island = new THREE.Group(); W.island.position.set(-14, DK, 15); W.add(W.island); W.island.add(W.box(20, 10, 6, hullM, 0, 5, 0, 0.2)); W.island.add(W.box(12, 5, 5, hullM, -1, 12.5, 0, 0.2)); W.island.add(W.box(6, 1.2, 5.6, M(0x1a2028, 0.2, 0.6), 2, 12, 0, 0.05));
    W.island.add(W.cyl(0.3, 0.4, 9, M(0x5a5e62, 0.5, 0.6), -1, 19.5, 0, 8)); W.island.add(W.box(4, 0.3, 0.3, M(0x5a5e62, 0.5, 0.6), -1, 21, 0, 0.02)); W.island.add(W.box(3, 2, 0.3, M(0x3a3e42, 0.5, 0.6), -1, 17, 0, 0.02));
    [[-40, 9], [-30, 9], [-66, -10], [-10, -12]].forEach(([x, z], k) => { const j = makeJet(W, 0x8a9098); j.position.set(x, DK + 1.45, z); j.rotation.y = k < 2 ? -2.3 : 0.4; j.userData.ab.forEach(a => a.visible = false); j.userData.hook.visible = false; W.add(j); });
    // catapult under the deck (x-ray)
    W.cat = [-0.5, 0.5].map(dz => { const m = W.cyl(0.8, 0.8, 60, M(0x7a8a9a, 0.4, 0.7), 50.5, DK - 1.4, CZ + dz, 16); m.rotation.z = Math.PI / 2; W.add(m); W.xray.push(m); return m; });
    W.piston = W.add(W.box(2, 1.2, 1.6, glow(0x5ac8ff, 1.6), JX + 3, DK - 1.4, CZ, 0.05)); W.xray.push(W.piston);
    W.catGlow = W.add(W.flow([[21, DK - 1.4, CZ], [80, DK - 1.4, CZ]], '#5ac8ff', 0.4, 8)); W.xray.push(W.catGlow);
    W.shuttle = W.add(W.box(1.2, 0.35, 0.5, M(0xd8a82a, 0.4, 0.6), JX + 3.6, DK + 0.18, CZ, 0.03)); W.bar = W.add(W.box(1.6, 0.1, 0.1, M(0x2a2a2a, 0.5, 0.6), JX + 3.2, DK + 0.4, CZ, 0.01)); W.bar.rotation.z = -0.35;
    W.steam = W.smoke(50, DK + 0.5, CZ, 6, 30, 0xffffff, 81); W.add(W.steam);
    // blast deflector (hinged at x=15)
    W.jbd = new THREE.Group(); W.jbd.position.set(15.5, DK, CZ); W.add(W.jbd); const pn = W.box(0.35, 4, 9, W.pbr('metal_plate', { rep: 2, tint: '#9aa0a8' }), 0, 2, 0, 0.05); pn.position.set(-0.2, 2, 0); W.jbd.add(pn);
    W.heat = W.smoke(14, DK + 3, CZ, 2.5, 18, 0xd8d0c8, 83); W.add(W.heat);
    // jets
    W.jet = makeJet(W, 0x9aa2aa); W.add(W.jet); W.ghostJet = makeJet(W, 0xd85a4a); W.add(W.ghostJet); W.ghostJet.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.6; } });
    W.lander = makeJet(W, 0x8a929a); W.add(W.lander);
    // arresting wires: static + two live segments
    W.wires = WX.map(x => W.add(W.box(0.1, 0.1, 24, M(0x2a2a2a, 0.4, 0.8), x, DK + 0.12, 0, 0.005)));
    W.wA = W.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1), M(0x2a2a2a, 0.4, 0.8))); W.wB = W.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1), M(0x2a2a2a, 0.4, 0.8)));
    // football-field overlay + wake
    W.fields = [0, 1].map(k => { const m = W.add(W.box(k ? 26 : 52, 0.04, 30, new THREE.MeshBasicMaterial({ color: 0x5ad86a, transparent: true, opacity: 0.45, depthWrite: false }), k ? 52 + 13 - 52 / 2 + 26 / 2 : 0, DK + 0.06, 0, 0.001)); return m; });
    W.fields[0].position.x = -12; W.fields[1].position.x = 27;
    W.wake = [...Array(5)].map((_, k) => W.add(W.flow([[-84, 0.3, (k - 2) * 7], [-250, 0.3, (k - 2) * 16]], '#ffffff', 0.9, 4)));
    W.splash = W.smoke(95, 1, CZ, 4, 20, 0xffffff, 85); W.add(W.splash);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray; W.hull.visible = !xr; W.wake.forEach(f => fl(f, true, 3));
    W.fields.forEach(m => m.visible = t > LS[1] + 0.3 && t < LS[2]);
    // ghost jet rolls off and falls (line 2)
    const gk = pr(t, LS[2] + 0.3, LS[3] - 0.3); W.ghostJet.visible = t > LS[2] && t < LS[3]; { const x = lerp(50, 92, Math.min(1, gk * 1.6)), dt = Math.max(0, gk * 1.6 - 1) * 2.2; W.ghostJet.position.set(x + dt * 6, DK + 1.45 - (x > 84 ? 0 : 0) - 9 * dt * dt, CZ); W.ghostJet.rotation.z = -Math.min(0.9, dt * 0.8); }
    W.splash.userData.update(t, gk > 0.95 && t < LS[3] + 0.5 ? 1 : 0, 2);
    // catapult + launch
    const cOn = t > LS[3]; W.cat.forEach(m => m.visible = xr && cOn); const t0 = LS[8] - 0.6, t1 = t0 + 2.2, u = pr(t, t0, t1), xs = JX + 3.6 + (BOW - JX - 3.6) * u * u;
    W.piston.visible = xr && cOn; W.piston.position.x = xs - 0.6; fl(W.catGlow, xr && cOn && t > LS[3] + 1, 3);
    W.shuttle.visible = t > LS[3] + 1.5; W.shuttle.position.x = t < t1 ? xs : lerp(BOW, JX + 3.6, pr(t, t1 + 1, LS[9])); W.bar.visible = t > LS[4] && t < t1; W.bar.position.x = xs - 0.4;
    W.steam.userData.update(t, t > t0 && t < t1 + 2 ? 1 : 0, 3);
    const jbdK = t > LS[5] ? sm(pr(t, LS[5] + 0.3, LS[5] + 2.3)) : 0, jbdDown = t > t1 + 1.5 ? sm(pr(t, t1 + 1.5, t1 + 3)) : 0; W.jbd.rotation.z = -1.0 * jbdK * (1 - jbdDown) + 0 ;
    W.jbd.rotation.z = (jbdK * (1 - jbdDown)) * 1.0; W.jbd.visible = true;
    // main jet
    const j = W.jet; let x = JX, y = DK + 1.45, pitch = 0;  if (t > t0) x = xs - 3.6 + 0.0;
    if (t > t1) { const dt = t - t1; x = BOW + 15 * dt + 1.2 * dt * dt; y = DK + 1.45 + 1.2 * dt * dt; pitch = Math.min(0.35, dt * 0.35); }
    j.position.set(x, y, CZ); j.rotation.z = pitch; j.visible = t < LS[10];
    const power = t > LS[6] ? 1 : 0; j.userData.ab.forEach(a => { a.visible = power > 0; a.scale.set(1, 0.85 + 0.15 * Math.sin(t * 40), 1); }); W.heat.userData.update(t, t > LS[6] && t < t1 ? 1 : 0, 3);
    j.userData.hook.visible = false;
    // lander + wire
    const L0 = LS[10], lc = L0 + 2.2, la = pr(t, L0, lc); const l = W.lander; l.visible = t > L0 - 0.1; l.userData.ab.forEach(a => a.visible = t < lc); l.userData.hook.rotation.z = 0.9;
    let lx, ly; if (t < lc) { lx = lerp(-220, -46 + 4.4, la); ly = lerp(DK + 34, DK + 1.45, sm(la) * 0.3 + la * 0.7); l.rotation.z = 0.06; } else { const k = sm(pr(t, lc, lc + 1.8)); lx = lerp(-46 + 4.4, -22, k); ly = DK + 1.45; l.rotation.z = 0; }
    l.position.set(lx, ly, 0); const caught = t > lc - 0.15; W.wires[2].visible = !caught; W.wA.visible = W.wB.visible = caught; if (caught) { const hx = lx - 5.6; orient(W.wA, [-50, DK + 0.12, -12], [hx, DK + 0.2, 0]); orient(W.wB, [-50, DK + 0.12, 12], [hx, DK + 0.2, 0]); }
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [14, DK + 2.3, -17], l0 = [JX, DK + 2, CZ], a0 = inView(c0, l0, 4.2, DK, -0.5);
    sh(0, L(1), { cam: c0, cam2: [14.5, DK + 2.4, -17.5], look: l0, fov: 58, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[0.4, 'Yes']] } });
    sh(L(1), L(2), { cam: [-60, 80, -90], cam2: [-50, 78, -84], look: [5, DK, 0], fov: 56, shadow: 140 });
    sh(L(2), L(3), { cam: [104, DK + 2, -42], cam2: [102, DK + 1, -40], look: [84, DK - 4, CZ], fov: 60, shadow: 60 });
    sh(L(3), L(4), { cam: [40, DK + 4, -20], cam2: [44, DK + 3.5, -19], look: [50, DK - 1.5, CZ], fov: 58, shadow: 60, xray: true });
    sh(L(4), L(5), { cam: [JX + 6.5, DK + 1.3, CZ - 3.2], cam2: [JX + 6, DK + 1.1, CZ - 2.9], look: [JX + 3.4, DK + 0.4, CZ], fov: 58, shadow: 12 });
    sh(L(5), L(6), { cam: [8, DK + 3.2, CZ - 12], cam2: [7, DK + 3.5, CZ - 11], look: [16, DK + 1.8, CZ], fov: 58, shadow: 25 });
    sh(L(6), L(7), { cam: [JX + 12, DK + 2.5, CZ - 9], cam2: [JX + 11, DK + 2.4, CZ - 8.5], look: [JX - 2, DK + 1.6, CZ], fov: 58, shadow: 25 });
    sh(L(7), L(8), { cam: [JX + 18, DK + 2.2, CZ - 12], cam2: [JX + 18.5, DK + 2.2, CZ - 12.5], look: [JX + 6, DK + 1.4, CZ], fov: 60, shadow: 40 });
    sh(L(8), L(9), { cam: [BOW + 12, DK + 4.5, CZ - 14], cam2: [BOW + 12, DK + 4.5, CZ - 14.5], look: [BOW - 20, DK + 2, CZ], look2: [BOW + 60, DK + 30, CZ], fov: 62, shadow: 60 });
    sh(L(9), L(10), { cam: [130, 25, -70], cam2: [170, 45, -70], look: [150, 30, CZ], look2: [235, 65, CZ], fov: 60, shadow: 120 });
    sh(L(10), L(11), { cam: [-30, DK + 6, -34], cam2: [-28, DK + 5.5, -32], look: [-60, DK + 4, 0], look2: [-36, DK + 1.5, 0], fov: 60, shadow: 60 });
    sh(L(11), L(12), { cam: [130, 60, 120], cam2: [115, 55, 110], look: [0, DK, 0], fov: 56, shadow: 160 });
    const cF = [-2, DK + 2.2, -22], lF = [-24, DK + 5, 6], aF = inView(cF, lF, 4.2, DK, 0.4);
    sh(L(12), D + 1, { cam: cF, cam2: [-1.6, DK + 2.3, -22.6], look: lF, fov: 60, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['jet', 0, 'LAUNCH A HEAVY JET', 'n'], ['football', 1, 'RUNWAY: 1.5 FOOTBALL FIELDS', 'p'], ['fall', 2, 'IT WOULD FALL INTO THE SEA', 'p'], ['catapult', 3, 'A CATAPULT UNDER THE DECK', 'n'], ['shuttle', 4, 'WHEEL HOOKS THE SHUTTLE', 'n'],
    ['wall', 5, 'A BLAST WALL RISES', 'n'], ['full', 6, 'FULL POWER', 'n'], ['fires', 7, 'THE CATAPULT FIRES', 'n'], ['seconds', 8, '0 TO 200+ KM/H IN 2 S', 'ok'], ['sky', 9, 'INTO THE SKY', 'ok'],
    ['wire', 10, 'A HOOK CATCHES THE WIRE', 'ok'], ['airport', 11, 'A MOVING AIRPORT', 'ok'], ['carrier', 12, 'AIRCRAFT CARRIER', 'ok']],
  pins: [],
}, AS);
