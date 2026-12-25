// Thames Barrier — photoreal Three.js build reel. River runs along x (sea at +x), banks at |z| > 33 (top y 2.5), riverbed y -4.3.
// Piers across the river at z = ZP; rising sector gates pivot about the z axis at y 0, x 0: a D-shaped steel segment (radius 6, 90°)
// lies flat in a pit with its flat face flush with the riverbed; rotating +90° about z swings it up to stand as a wall facing the sea.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['leafy_grass', 'dirty_concrete', 'castle_wall_slates', 'dry_ground_01', 'red_brick_03', 'brick_wall_02', 'stone_tiles_02', 'clay_plaster'], mod: ['shrub_03', 'shrub_04'] });
const cl = x => Math.max(0, Math.min(1, x)), ZP = [-30, -18, -6, 6, 18, 30], RG = 7, BED = -4.95, BANK = 2.5, PW = 3, GL = 12 - PW;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.2, envI: 0.95 }, ground: { tex: 'leafy_grass', radius: 2 },
  build(W) {
    const r = rngf(46); W.ground.position.y = -60;
    const conc = W.pbr('dirty_concrete', { rep: 2.5, tint: '#c8c4bc' }), wallS = W.pbr('castle_wall_slates', { rep: 2.5, tint: '#a8a49c' }), mud = W.pbr('dry_ground_01', { rep: 4, tint: '#5a4a38' });
    const steel = new THREE.MeshStandardMaterial({ color: 0x6a747c, metalness: 0.7, roughness: 0.45 }), shellM = new THREE.MeshStandardMaterial({ color: 0xdfe4ea, metalness: 1, roughness: 0.18 }), yel = new THREE.MeshStandardMaterial({ color: 0xd8b030, metalness: 0.4, roughness: 0.5 });
    // riverbed (with a pit under the gates) and banks
    W.bedU = W.add(W.box(194, 6, 66, mud, -5.1 - 97, BED - 3, 0, 0.01)); W.bedD = W.add(W.box(194, 6, 66, mud, 5.1 + 97, BED - 3, 0, 0.01)); W.pitF = W.add(W.box(10.2, 3, 66, W.pbr('dirty_concrete', { rep: 1.5, tint: '#6a6660' }), 0, -8.6, 0, 0.01));
    W.bankN = new THREE.Group(); W.bankS = new THREE.Group(); W.add(W.bankN); W.add(W.bankS);
    [[W.bankN, 1], [W.bankS, -1]].forEach(([g, sg]) => { g.add(W.box(400, 14, 110, wallS, 0, BANK - 7, sg * (33 + 55), 0.02)); const top = W.box(400, 0.12, 106, W.pbr('leafy_grass', { rep: 4, tint: '#a8b48c' }), 0, BANK + 0.06, sg * (37 + 53), 0.01); g.add(top); g.add(W.box(400, 0.14, 4, W.pbr('stone_tiles_02', { rep: 2, tint: '#b8b2a8' }), 0, BANK + 0.07, sg * 35, 0.01)); g.add(W.box(400, 0.9, 0.4, wallS, 0, BANK + 0.45, sg * 33.2, 0.02)); });
    // city: riverfront brick rows + distant glass towers
    const bricks = [W.pbr('red_brick_03', { rep: 1.5 }), W.pbr('brick_wall_02', { rep: 1.5, tint: '#c8b8a0' }), W.pbr('clay_plaster', { rep: 2, tint: '#e0d8c8' })], winM = new THREE.MeshStandardMaterial({ color: 0x1e2830, metalness: 0.6, roughness: 0.2 });
    const glass = [0x5a7a90, 0x7a8e9a, 0x405868].map(c => new THREE.MeshStandardMaterial({ color: c, metalness: 0.85, roughness: 0.12 }));
    W.city = []; const bld = (x, z, w, d, h, m, sg, bands) => { const g = new THREE.Group(); g.position.set(x, BANK, z); W.add(g); g.add(W.box(w, h, d, m, 0, h / 2, 0, 0.05)); if (bands) for (let y = 2.2; y < h - 1; y += 3.2) g.add(W.box(w * 0.86, 1.2, 0.12, winM, 0, y, -sg * (d / 2 + 0.03), 0.01)); g.userData.sg = sg; W.city.push(g); return g; };
    [1, -1].forEach(sg => { for (let x = -190; x < 190; x += 0) { const w = 10 + r() * 12; if (Math.abs(x + w / 2 - 14) > 12 || sg < 0) bld(x + w / 2, sg * (48 + r() * 4), w - 1.2, 10 + r() * 6, 8 + r() * 14, bricks[Math.floor(r() * 3)], sg, true); x += w; }
      for (let i = 0; i < 40; i++) { const x = -180 + r() * 360, z = sg * (75 + r() * 60); bld(x, z, 10 + r() * 10, 10 + r() * 10, 20 + r() * 50, r() < 0.55 ? glass[i % 3] : bricks[i % 3], sg, false); }
      for (let i = 0; i < 26; i++) { const x = -190 + i * 15 + r() * 4; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, sg * (38.5 + r()), 2.6 + r(), r() * 6, BANK); } });
    // control building on the south bank
    W.ctrl = W.add(W.group(W.box(16, 8, 10, W.pbr('clay_plaster', { rep: 2, tint: '#f0ece4' }), 14, BANK + 4, -43, 0.1), W.box(15, 1.4, 10.2, winM, 14, BANK + 5.5, -43, 0.01), W.box(3, 12, 3, W.pbr('clay_plaster', { rep: 2, tint: '#f0ece4' }), 6, BANK + 6, -41, 0.05)));
    // water: upstream / downstream planes (seam inside the raised gate at x 5) + flood sheet over the city
    W.wU = W.add(W.pool(205, 66, '#4e6a72', 0.82, 30)); W.wU.position.set(5 - 102.5, 0, 0); W.wD = W.add(W.pool(195, 66, '#4e6a72', 0.82, 30)); W.wD.position.set(5 + 97.5, 0, 0);
    W.flood = W.add(W.pool(400, 280, '#5a6a62', 0.9, 30)); W.flood.position.set(0, 0, 0);
    // piers + shells
    W.piers = ZP.map((z, i) => { const g = new THREE.Group(); g.position.set(0, 0, z); W.add(g); g.add(W.box(13, 14, PW, conc, 0, -4, 0, 0.05)); [-6.5, 6.5].forEach(x => g.add(W.cyl(PW / 2, PW / 2, 14, conc, x, -4, 0, 24)));
      const sh = new THREE.Group(); sh.position.y = 3; g.add(sh); const s1 = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), shellM); s1.scale.set(7.2, 7.5, PW / 2 - 0.05); sh.add(s1);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), shellM); s2.scale.set(4.6, 9.5, PW / 2 - 0.2); s2.position.x = -1.6; sh.add(s2);
      g.userData = { i, sh }; return g; });
    // gates: D segment + spoked end wheels (arms)
    const dShape = new THREE.Shape(); const a0 = -Math.PI * 3 / 4, a1 = -Math.PI / 4; dShape.moveTo(RG * Math.cos(a0), RG * Math.sin(a0)); dShape.absarc(0, 0, RG, a0, a1, false); dShape.lineTo(RG * Math.cos(a0), RG * Math.sin(a0));
    const dGeo = new THREE.ExtrudeGeometry(dShape, { depth: GL - 0.9, bevelEnabled: false, curveSegments: 36 }); dGeo.translate(0, 0, -(GL - 0.9) / 2); metreUV(dGeo);
    const gateM = W.pbr('dirty_concrete', { rep: 2, tint: '#a8b4bc' }); gateM.metalness = 0.6; gateM.roughness = 0.45;
    W.gates = []; for (let i = 0; i < ZP.length - 1; i++) { const zc = (ZP[i] + ZP[i + 1]) / 2, g = new THREE.Group(); g.position.set(0, 0, zc); W.add(g); const dm = new THREE.Mesh(dGeo, gateM); dm.castShadow = true; g.add(dm);
      for (let k = 0; k < 4; k++) { const rib = W.box(0.25, 0.4, GL - 1, steel, RG * Math.cos(a0 + (k + 0.5) / 4 * (a1 - a0)) * 0.98, RG * Math.sin(a0 + (k + 0.5) / 4 * (a1 - a0)) * 0.98, 0, 0.02); rib.rotation.z = a0 + (k + 0.5) / 4 * (a1 - a0) + Math.PI / 2; g.add(rib); }
      const arms = []; [-1, 1].forEach(sg => { const wz = sg * (GL / 2 - 0.25), wg = new THREE.Group(); wg.position.z = wz; g.add(wg); const rim = new THREE.Mesh(new THREE.TorusGeometry(RG + 0.3, 0.32, 10, 64), yel); wg.add(rim); wg.add(W.cyl(0.9, 0.9, 0.7, steel, 0, 0, 0, 24)); wg.children[1].rotation.x = Math.PI / 2;
        [a0, a1, Math.PI / 4, Math.PI * 3 / 4].forEach(a => { const sp = W.box(RG + 0.2, 0.45, 0.35, yel, Math.cos(a) * (RG + 0.2) / 2, Math.sin(a) * (RG + 0.2) / 2, 0, 0.03); sp.rotation.z = a; wg.add(sp); }); arms.push(wg); });
      g.userData = { i, zc, arms }; W.gates.push(g); }
    // hydraulic rams: one per wheel, anchored on the pier top
    const cylG = new THREE.CylinderGeometry(1, 1, 1, 16); cylG.rotateX(Math.PI / 2); cylG.translate(0, 0, 0.5);
    W.rams = []; W.gates.forEach(g => [-1, 1].forEach(sg => { const z = g.userData.zc + sg * (GL / 2 - 0.25), body = new THREE.Mesh(cylG, yel), rod = new THREE.Mesh(cylG, new THREE.MeshStandardMaterial({ color: 0xe8ecef, metalness: 1, roughness: 0.15 })); body.scale.set(0.42, 0.42, 3.4); rod.scale.set(0.18, 0.18, 1); W.add(body); W.add(rod);
      const br = W.add(W.box(1.2, 0.8, 0.9, steel, -7.2, 3.4, z, 0.05)); W.rams.push({ body, rod, br, z, g }); }));
    // ghost wall (line 2) and ship
    W.ghost = W.add(W.box(1.5, 10, 66, new THREE.MeshStandardMaterial({ color: 0xff5a4a, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.5, 0, 0.01));
    const hullM = new THREE.MeshStandardMaterial({ color: 0x1e3a5a, metalness: 0.3, roughness: 0.55 }), redM = new THREE.MeshStandardMaterial({ color: 0x8a2a22, roughness: 0.6 });
    W.ship = new THREE.Group(); W.add(W.ship); W.ship.add(W.box(26, 3, 6, hullM, 0, 0.9, 0, 0.3), W.box(26.1, 1.6, 6.05, redM, 0, -1.2, 0, 0.3), W.box(3.5, 2.8, 5, W.mat.white, -10, 3.8, 0, 0.1), W.box(3.6, 0.8, 5.1, winM, -10, 4.4, 0, 0.02), W.cyl(0.5, 0.5, 2, redM, -11, 6.2, 0, 12));
    const cc = [0xb84a30, 0x2a6a9a, 0x3a8a4a, 0xd8a030, 0x8a8a8a]; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) W.ship.add(W.box(2.9, 2.4, 2.4, new THREE.MeshStandardMaterial({ color: cc[(i * 2 + j) % 5], roughness: 0.6, metalness: 0.3 }), -5.5 + i * 3, 3.6, -1.25 + j * 2.5, 0.03));
    W.wake = W.add(W.flow([[0, 0.1, 0], [20, 0.1, 0]], '#e8f4ff', 0.16, 4));
    W.surgeF = [-20, -8, 4, 16].map(z => W.add(W.flow([[70, 2.5, z], [40, 2.5, z * 0.9], [12, 2.5, z * 0.8]], '#9fd4ff', 0.3, 6)));
    W.riverF = [-16, 0, 16].map(z => W.add(W.flow([[-60, 0.3, z], [-20, 0.3, z], [20, 0.3, z], [70, 0.3, z]], '#9fd4ff', 0.25, 10)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // water levels
    const fb = sm(pr(t, LS[1] + 0.3, LS[1] + 3.6)) * (1 - sm(pr(t, LS[2] - 1.0, LS[2] + 0.1))), surge = sm(pr(t, Wt('rotate', 8), LS[9])) * (1 - sm(pr(t, LS[10] - 0.3, Wt('turn', 10) - 0.4)));
    const uL = 3.3 * fb, dL = 3.3 * fb + 2.4 * surge; W.wU.position.y = uL; W.wD.position.y = dL; W.flood.visible = uL > BANK + 0.05; W.flood.position.y = uL;
    const op = s.see ? 0.38 : 0.82; [W.wU, W.wD].forEach(m => { m.material.opacity = op; });
    W.surgeF.forEach(f => fl(f, (t > LS[1] + 0.5 && t < LS[2] - 0.8) || (t > Wt('rotate', 8) && t < LS[9] + 1), 1.6)); W.surgeF.forEach(f => { f.position.y = Math.max(uL, dL) - 2.4; });
    W.riverF.forEach(f => fl(f, t < LS[1] || (t > LS[10] + 1.5 && t < LS[11]), 1.2));
    // ghost wall + ship
    W.ghost.visible = t > Wt('permanent', 2) - 0.3 && t < LS[3] - 0.2; W.ghost.material.opacity = 0.35 + 0.1 * Math.sin(t * 6);
    let sx = 1e3; if (t > LS[2] && t < LS[3]) sx = lerp(80, 14, eo(pr(t, LS[2], LS[3] - 1))); if (t > LS[5] - 0.5 && t < LS[6]) sx = lerp(55, -45, pr(t, LS[5] - 0.5, LS[6]));
    W.ship.visible = sx < 500; W.ship.position.set(sx, Math.sin(t * 1.3) * 0.08, 0); W.wake.visible = W.ship.visible && t > LS[5] - 0.5; W.wake.position.set(sx + 12, 0, 0);
    // piers rise (line 3)
    W.piers.forEach(p => { const i = p.userData.i, k = eo(pr(t, LS[3] + 0.2 + i * 0.4, LS[3] + 1.2 + i * 0.4)); p.visible = k > 0.01; p.scale.y = Math.max(0.01, k); p.position.y = (1 - k) * -4; p.userData.sh.visible = t > LS[6] - 0.4; });
    // gates drop in (line 4), rotate up (7-8), back down (10)
    const th = Math.PI / 2 * (sm(pr(t, Wt('turn', 7) - 0.2, Wt('stand', 8) + 0.2)) - sm(pr(t, Wt('turn', 10) - 0.3, Wt('flows', 10) + 0.3)));
    W.gates.forEach(g => { const i = g.userData.i, k = sm(pr(t, Wt('steel', 4) - 0.3 + (4 - i) * 0.5, Wt('steel', 4) + 2.7 + (4 - i) * 0.5)); g.visible = k > 0.01; g.position.y = (1 - k) * 12; g.rotation.z = th; g.userData.arms.forEach(a => { a.visible = t > LS[6] - 0.4; }); });
    const v = new THREE.Vector3(); W.rams.forEach(rm => { const on = t > LS[6] + 1.2; rm.body.visible = rm.rod.visible = rm.br.visible = on; if (!on) return; const a = new THREE.Vector3(-7.2, 3.8, rm.z), pin = new THREE.Vector3(-4.2 * Math.sin(th), 4.2 * Math.cos(th), rm.z);
      rm.body.position.copy(a); rm.body.lookAt(pin); const d = a.distanceTo(pin); rm.body.scale.z = Math.min(3.4, d * 0.6); rm.rod.position.copy(a); rm.rod.lookAt(pin); rm.rod.scale.z = d; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [62, 46, 4], cam2: [52, 40, 3], look: [-40, 0, 0], fov: 56, shadow: 90, focus: [0, 0, 0] });
    sh(L(1), L(2), { cam: [30, 10, 12], cam2: [26, 9, 14], look: [-8, 2, 44], fov: 52, shadow: 50, focus: [0, 2, 48] });
    sh(L(2), L(3), { cam: [42, 12, 34], cam2: [38, 11, 30], look: [6, 1, 0], fov: 52, shadow: 60, focus: [8, 1, 0] });
    sh(L(3), L(4), { cam: [36, 15, 42], cam2: [32, 13, 38], look: [0, 1, 0], fov: 52, shadow: 60, focus: [0, 1, 0] });
    sh(L(4), L(5), { see: true, cam: [16, 3.6, 32.2], cam2: [14.5, 3.2, 31.6], look: [0, 0.5, 24], fov: 50, shadow: 30, focus: [0, 0, 26] });
    sh(L(5), L(6), { see: true, cam: [-26, 8, 22], cam2: [-22, 7, 18], look: [4, -1, 0], fov: 50, shadow: 40, focus: [0, -1, 0] });
    sh(L(6), L(7), { see: true, cam: [-11, 3.5, 14.5], cam2: [-9.5, 3, 13.5], look: [-1, 0.5, 7.7], fov: 50, shadow: 20, focus: [0, 0, 7.7] });
    sh(L(7), L(8), { wx: 'drizzle', cam: [-14, 8.5, 13], cam2: [-12.5, 8, 12], look: [-4, 3.5, 7.7], fov: 48, shadow: 20, focus: [-5, 4, 7.7] });
    sh(L(8), L(9), { cam: [46, 14, 22], cam2: [40, 12, 19], look: [0, 1.5, 0], fov: 52, shadow: 60, focus: [0, 2, 0] });
    sh(L(9), L(10), { cam: [20, 5, 45], cam2: [18, 4.8, 42], look: [4, 3, 22], fov: 50, shadow: 40, focus: [5, 3, 26], robot: { at: [12, BANK, 36], ry: 2.6, anim: 'Idle', seq: [[0.8, 'Yes']] } });
    sh(L(10), L(11), { cam: [40, 10, 40], cam2: [36, 9, 36], look: [0, 0, 0], fov: 52, shadow: 60, focus: [0, 0, 0] });
    sh(L(11), L(12), { cam: [-80, 40, 8], cam2: [-95, 48, 10], look: [10, 0, 0], fov: 50, shadow: 120, focus: [0, 0, 0] });
    sh(L(12), D + 1, { cam: [18, 5.2, 46], cam2: [21, 7, 53], look: [2, 3.5, 12], fov: 50, shadow: 60, focus: [12, 3, 34], robot: { at: [14, BANK, 36.5], ry: 0.42, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sea', 0, 'RIVER FLOWS TO THE SEA', 'n'], ['storm', 1, 'STORM SURGE', 'p'], ['flood', 1, 'CITY FLOODS', 'p'], ['ships', 2, 'SHIPS MUST PASS', 'p'], ['piers', 3, 'CONCRETE PIERS', 'n'], ['curved', 4, 'CURVED STEEL GATES', 'n'], ['riverbed', 4, 'FLAT ON THE RIVERBED', 'ok'],
    ['nobody', 5, 'SHIPS PASS OVER', 'ok'], ['arm', 6, 'ARMS ON THE PIERS', 'n'], ['hydraulic', 7, 'HYDRAULIC RAMS', 'n'], ['wall', 8, 'A WALL AGAINST THE SEA', 'ok'], ['five', 9, '5 STOREYS TALL', 'n'], ['three', 9, '3,000+ TONNES', 'n'],
    ['flows', 10, 'RIVER FLOWS AGAIN', 'ok'], ['two', 11, 'CLOSED 200+ TIMES', 'ok'], ['thames', 12, 'THAMES BARRIER', 'ok']],
  pins: [],
}, AS);
