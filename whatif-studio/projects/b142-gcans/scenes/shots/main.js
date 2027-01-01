// Underground flood channel (1 unit = 2 m). Five shafts at x = -100..100 (z=0), radius SR, floor at -SD; tunnel along x at y=TY.
// Small rivers along z at x = shaft-12; big river at x in [155,195]. Pressure hall x [106,145], y [-32,-22], z [-44,44] with 59 pillars; pumps on its east wall lift water to the big river.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['dirty_concrete', 'asphalt_02', 'white_plaster_02', 'stone_tiles_02', 'metal_plate'], mod: ['shrub_03'] });
const SX = [-100, -50, 0, 50, 100], SR = 8, SD = 34, TY = -29, TR = 4, HX0 = 106, HX1 = 145, HY0 = -32, HY1 = -22, HZ = 44, RX0 = 155, RX1 = 195;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'asphalt_02', rep: 60, radius: 330, tint: '#7a7a78' },
  build(W) {
    const r = rngf(142), conc = W.pbr('dirty_concrete', { rep: 3, tint: '#c8c4bc' }), plaster = W.pbr('white_plaster_02', { rep: 1, tint: '#e0dcd4' });
    // rivers
    W.rivers = SX.slice(0, 4).map(x => { const p = W.add(W.pool(8, 300, '#4a6a6a', 0.9, 10)); p.position.set(x - 12, 0.05, 0); p.userData.flowDir = [0, 0.05]; return p; });
    W.big = W.add(W.pool(RX1 - RX0, 600, '#3a5a5a', 0.9, 20)); W.big.position.set((RX0 + RX1) / 2, 0.06, 0); W.big.userData.flowDir = [0, 0.06];
    W.cityWater = W.add(W.pool(330, 300, '#5a6a5a', 0.85, 30)); W.cityWater.position.set(-15, 0.1, 0);
    // city
    W.city = []; for (let i = 0; i < 320; i++) { const x = -190 + r() * 340, z = -140 + r() * 280; if (x > RX0 - 12) continue; if (SX.slice(0, 4).some(s => Math.abs(x - (s - 12)) < 8)) continue; if (SX.some(s => Math.hypot(x - s, z) < SR + 6)) continue; if (Math.abs(z - 30) < 5 || Math.abs(z + 30) < 5) continue; if (x > 125 && Math.abs(z) < 24) continue;
      const w = 4 + r() * 6, d = 4 + r() * 6, h = 3 + r() ** 2 * 18; const b = W.box(w, h, d, r() < 0.5 ? plaster : conc, x, h / 2, z, 0.1); b.castShadow = true; W.add(b); W.city.push(b); }
    // shaft caps at surface
    W.caps = SX.map(x => { const m = new THREE.Mesh(new THREE.TorusGeometry(SR + 0.6, 0.6, 8, 40), conc); m.rotation.x = Math.PI / 2; m.position.set(x, 0.4, 0); W.add(m); const d = new THREE.Mesh(new THREE.CircleGeometry(SR, 40), M(0x0a0a0a, 0.9)); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.08, 0); W.add(d); return d; });
    // x-ray: shafts, tunnel, hall ghost, water
    W.xray = []; const gM = seeThrough(0xd8d4cc, 0.2);
    W.shafts = SX.map(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(SR, SR, SD, 32, 1, true), gM); m.position.set(x, -SD / 2, 0); W.add(m); W.xray.push(m); return m; });
    W.shW = SX.map(x => { const m = W.cyl(SR - 0.2, SR - 0.2, 1, M(0x3a8ab8, 0.2, 0.1), x, -SD, 0, 32); m.material.transparent = true; m.material.opacity = 0.8; W.add(m); W.xray.push(m); return m; });
    const tg = new THREE.CylinderGeometry(TR, TR, 1, 24, 1, true); tg.rotateZ(Math.PI / 2); W.tunnel = new THREE.Mesh(tg, gM); W.add(W.tunnel); W.xray.push(W.tunnel);
    W.tbm = W.add(W.cyl(TR + 0.2, TR + 0.2, 3, M(0xd8a82a, 0.4, 0.6), 0, TY, 0, 24)); W.tbm.rotation.z = Math.PI / 2; W.xray.push(W.tbm);
    W.tFlow = [0, 1, 2].map(k => { const f = W.flow([[SX[0], TY - 2 + k * 1.5, (k - 1) * 1.6], [HX0 + 4, TY - 2 + k * 1.5, (k - 1) * 1.6]], '#5ac8ff', 0.5, 6); W.add(f); W.xray.push(f); return f; });
    W.hallG = W.add(W.box(HX1 - HX0, HY1 - HY0, 2 * HZ, gM, (HX0 + HX1) / 2, (HY0 + HY1) / 2, 0, 0.01)); W.xray.push(W.hallG);
    W.hallW = W.add(W.box(HX1 - HX0 - 0.4, 1, 2 * HZ - 0.4, M(0x3a8ab8, 0.2, 0.1), (HX0 + HX1) / 2, HY0, 0, 0.01)); W.hallW.material.transparent = true; W.hallW.material.opacity = 0.75; W.xray.push(W.hallW);
    W.intake = SX.slice(0, 4).map(x => { const f = W.flow([[x - 12, 0.6, 0], [x - SR + 1, 0.6, 0], [x - SR + 1.5, -SD + 2, 0]], '#7ad8ff', 0.9, 4); W.add(f); return f; });
    // shuttle (x-ray, in shaft 3)
    W.shuttle = new THREE.Group(); W.shuttle.position.set(0, -SD, 0); W.add(W.shuttle); W.xray.push(W.shuttle); const sg = glow(0xffd24a, 1.0);
    W.shuttle.add(W.cyl(2.2, 2.2, 24, M(0xd8782a, 0.6), 0, 12, 0, 20)); W.shuttle.add(W.cyl(0.1, 2.2, 3.5, M(0xd8782a, 0.6), 0, 25.7, 0, 20)); [-1, 1].forEach(s => { W.shuttle.add(W.cyl(0.9, 0.9, 23, M(0xf0f0f0, 0.5), s * 3.3, 11.5, 0, 14)); W.shuttle.add(W.cyl(0.1, 0.9, 2.5, M(0xf0f0f0, 0.5), s * 3.3, 24.2, 0, 14)); });
    W.shuttle.add(W.box(3, 18, 2.4, M(0xf4f4f4, 0.5), 0, 10, 3.2, 0.5)); const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.lineTo(5, 0); wing.lineTo(0, 9); wing.closePath(); [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(wing, { depth: 0.3, bevelEnabled: false }), M(0xe8e8e8, 0.5)); m.scale.x = s; m.position.set(s * 1.4, 2, 3); W.shuttle.add(m); });
    // hall interior (inside shots)
    W.hall = new THREE.Group(); W.add(W.hall); const hb = new THREE.Mesh(new THREE.BoxGeometry(HX1 - HX0, HY1 - HY0, 2 * HZ), W.pbr('dirty_concrete', { rep: 8, tint: '#b8b4ac' })); hb.material.side = THREE.BackSide; hb.position.set((HX0 + HX1) / 2, (HY0 + HY1) / 2, 0); hb.receiveShadow = true; W.hall.add(hb);
    let np = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 12; j++) { if (np >= 59) break; const x = HX0 + 4 + i * (HX1 - HX0 - 8) / 4, z = -HZ + 6 + j * (2 * HZ - 12) / 11; const p = W.box(1.2, HY1 - HY0, 3.6, W.pbr('dirty_concrete', { rep: 1, tint: '#d0ccc4' }), x, (HY0 + HY1) / 2, z, 0.05); p.castShadow = true; W.hall.add(p); np++; }
    for (let k = 0; k < 6; k++) { const L = new THREE.PointLight(0xfff0dc, 260, 45, 1.3); L.position.set(HX0 + 6 + (k % 2) * 27, HY1 - 1.5, -30 + Math.floor(k / 2) * 30); W.hall.add(L); W.hall.add(W.sph(0.35, glow(0xfff4dc, 2), L.position.x, L.position.y + 0.8, L.position.z, 8)); }
    W.people = [...Array(5)].map((_, k) => { const g = new THREE.Group(); g.position.set(HX0 + 10 + k * 4, HY0, -20 + k * 2.5); W.hall.add(g); g.add(W.cyl(0.22, 0.22, 0.8, M([0x2a4a8a, 0xd84a2a, 0xe8c84a][k % 3], 0.7), 0, 0.5, 0, 8)); g.add(W.sph(0.16, M(0xe8c8a8, 0.6), 0, 1.05, 0, 8)); g.add(W.cyl(0.24, 0.24, 0.12, M(0xf0e04a, 0.5), 0, 1.2, 0, 8)); return g; });
    W.hallWater = W.box(HX1 - HX0 - 0.4, 0.2, 2 * HZ - 0.4, M(0x3a7a9a, 0.15, 0.2), (HX0 + HX1) / 2, HY0 + 0.1, 0, 0.01); W.hallWater.material.transparent = true; W.hallWater.material.opacity = 0.85; W.hall.add(W.hallWater);
    // pumps + pipes + station + outlet
    W.pumps = [-12, -4, 4, 12].map(z => { const g = new THREE.Group(); g.position.set(HX1 - 2.5, HY0 + 2.5, z); W.add(g); g.add(W.cyl(2, 2, 3, M(0x4a6a9a, 0.4, 0.7), 0, 0, 0, 24).rotateZ(Math.PI / 2)); g.add(W.cyl(0.8, 0.8, 3.5, M(0x3a3a3a, 0.5, 0.6), -1, 2.5, 0, 12)); return g; });
    W.rotors = W.pumps.map(g => { const m = W.box(0.2, 3.4, 0.5, M(0xd8d8d8, 0.3, 0.8), 1.6, 0, 0, 0.02); g.add(m); return m; });
    W.pipes = [-12, -4, 4, 12].map(z => { const a = W.line([HX1 + 1, HY0 + 2.5, z], [HX1 + 3, HY0 + 2.5, z], 1.1, M(0x5a6a7a, 0.4, 0.7)); const b = W.line([HX1 + 3, HY0 + 2.5, z], [HX1 + 3, 1.5, z], 1.1, M(0x5a6a7a, 0.4, 0.7)); const c = W.line([HX1 + 3, 1.5, z], [RX0 + 1, 1.5, z], 1.1, M(0x5a6a7a, 0.4, 0.7)); [a, b, c].forEach(m => W.add(m)); W.xray.push(a, b); return [a, b, c]; });
    W.station = W.add(W.box(12, 7, 34, conc, 148, 3.5, 0, 0.2)); W.station.castShadow = true;
    W.pumpF = [-12, -4, 4, 12].map(z => { const f = W.flow([[HX1 - 4, HY0 + 2.5, z], [HX1 + 3, HY0 + 2.5, z], [HX1 + 3, 1.5, z], [RX0 + 1, 1.5, z], [RX0 + 6, 0.2, z]], '#8ae0ff', 0.7, 8); W.add(f); return f; });
    W.outSplash = [-12, -4, 4, 12].map(z => { const s = W.smoke(RX0 + 5, 0.8, z, 2.5, 12, 0xffffff, 60 + z); W.add(s); return s; });
    for (let i = 0; i < 40; i++) W.place('shrub_03', RX0 - 6 - r() * 4, -140 + r() * 280, 2 + r() * 2, r() * 6, 0);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray, ins = !!W.shot?.inside;
    W.hall.visible = ins; W.city.forEach(b => b.visible = !ins && !xr); W.station.visible = !xr;
    // surface flood (line 1) and river levels
    const cw = t > LS[1] && t < LS[2] ? sm(pr(t, LS[1] + 0.5, LS[2] - 0.5)) : 0; W.cityWater.visible = cw > 0.01; W.cityWater.position.y = 0.1 + cw * 1.2;
    const rise = (t > LS[1] && t < LS[2]) || (t > LS[5] && t < LS[9]) ? 0.6 : 0; W.rivers.forEach(p => p.position.y = lerp(p.position.y, 0.05 + rise, 0.2));
    // shafts + tunnel
    const sk = t > LS[3] ? sm(pr(t, LS[3], LS[3] + 2)) : 0; W.shafts.forEach((m, i) => { m.visible = xr && sk > 0.01; m.scale.y = Math.max(0.02, sk); m.position.y = -SD * sk / 2; });
    W.caps.forEach(d => d.visible = t > LS[3]);
    const tk = t > LS[4] ? sm(pr(t, LS[4], LS[5] - 0.3)) : 0, tx1 = lerp(SX[0], HX0, tk); W.tunnel.visible = xr && tk > 0.01; W.tunnel.scale.x = Math.max(0.1, tx1 - SX[0]); W.tunnel.position.set((SX[0] + tx1) / 2, TY, 0); W.tbm.visible = xr && tk > 0 && tk < 1; W.tbm.position.x = tx1;
    W.shuttle.visible = xr && t > LS[3] + 2.1 && t < LS[4];
    // flood into shafts, through tunnel, into hall
    const fk = t > LS[5] + 0.5 ? sm(pr(t, LS[5] + 0.5, LS[6] + 1)) : 0, dr = t > LS[9] ? sm(pr(t, LS[9] + 1, LS[11])) : 0; const lvl = fk * (1 - dr);
    W.shW.forEach(m => { m.visible = xr && lvl > 0.02; const h = SD * 0.7 * lvl; m.scale.y = Math.max(0.02, h); m.position.y = -SD + h / 2; });
    W.intake.forEach(f => fl(f, t > LS[5] + 0.3 && t < LS[7], 3));
    W.tFlow.forEach(f => fl(f, xr && t > LS[6] - 0.5 && t < LS[11], 5));
    const hk = t > LS[6] ? sm(pr(t, LS[6] + 0.5, LS[7])) : 0, hl = hk * (1 - dr); W.hallW.visible = xr && hl > 0.02; const hh = (HY1 - HY0) * 0.6 * hl; W.hallW.scale.y = Math.max(0.02, hh); W.hallW.position.y = HY0 + hh / 2;
    W.hallWater.visible = t > LS[9]; W.hallWater.scale.y = Math.max(0.05, 6 * (1 - dr)); W.hallWater.position.y = HY0 + 0.1 * W.hallWater.scale.y;
    W.people.forEach(p => p.visible = t < LS[9]);
    // pumps
    const pOn = t > LS[9] + 0.5 && t < LS[11] + 1; W.rotors.forEach((m, k) => m.rotation.x = pOn ? t * 9 + k : 0); W.pumpF.forEach(f => fl(f, pOn, t > LS[10] ? 9 : 6)); W.outSplash.forEach(s => s.userData.update(t, pOn ? 1 : 0, 2));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-60, 95, 175], cam2: [-50, 90, 160], look: [0, 0, 0], fov: 56, shadow: 200 });
    sh(L(1), L(2), { cam: [-52, 6, 40], cam2: [-50, 5.5, 37], look: [-64, 2, 20], fov: 60, shadow: 60, wx: 'drizzle' });
    const c2 = [-34, 1.8, 30.5], l2 = [-60, 6, 29], a2 = inView(c2, l2, 4, 0, 0.35);
    sh(L(2), L(3), { cam: c2, cam2: [-33.5, 1.9, 30.6], look: l2, fov: 60, shadow: 20, focus: a2, robot: { at: a2, ry: face(a2, c2), anim: 'No' } });
    sh(L(3), L(4), { cam: [30, 6, 95], cam2: [24, 2, 88], look: [0, -16, 0], fov: 58, shadow: 100, xray: true });
    sh(L(4), L(5), { cam: [10, -8, 110], cam2: [20, -10, 105], look: [10, -28, 0], fov: 60, shadow: 100, xray: true });
    sh(L(5), L(6), { cam: [-72, 14, 34], cam2: [-76, 12, 30], look: [-105, -12, 0], fov: 60, shadow: 60, xray: true });
    sh(L(6), L(7), { cam: [150, 14, 95], cam2: [145, 10, 88], look: [95, -24, 0], fov: 58, shadow: 100, xray: true });
    sh(L(7), L(8), { cam: [HX0 + 4, HY0 + 1.8, -40], cam2: [HX0 + 5, HY0 + 2, -34], look: [HX0 + 14, HY0 + 5, 20], fov: 64, shadow: 40, inside: true });
    sh(L(8), L(9), { cam: [HX0 + 18, HY0 + 1.5, 38], cam2: [HX0 + 19, HY0 + 1.8, 34], look: [HX0 + 24, HY0 + 7, -30], fov: 66, shadow: 40, inside: true });
    sh(L(9), L(9) + 2.8, { cam: [HX1 - 14, HY0 + 3, 20], cam2: [HX1 - 13, HY0 + 3, 18], look: [HX1 - 2, HY0 + 2.5, 0], fov: 60, shadow: 30, inside: true });
    sh(L(9) + 2.8, L(10), { cam: [124, 14, 46], cam2: [128, 13, 42], look: [RX0 + 4, 0, 0], fov: 58, shadow: 80 });
    sh(L(10), L(11), { cam: [RX0 + 22, 6, 30], cam2: [RX0 + 20, 6, 27], look: [RX0 + 2, 1, 0], fov: 58, shadow: 50 });
    sh(L(11), L(12), { cam: [-40, 45, 120], cam2: [-34, 42, 110], look: [0, 0, 0], fov: 58, shadow: 160 });
    const cF = [RX0 - 20, 1.8, 36], lF = [RX0 + 10, 2, 6], aF = inView(cF, lF, 4, 0, -0.35);
    sh(L(12), D + 1, { cam: cF, cam2: [RX0 - 20.5, 1.9, 36.6], look: lF, fov: 60, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['rivers', 0, 'LOW LAND, MANY RIVERS', 'n'], ['flood', 1, 'TYPHOONS FLOOD THE STREETS', 'p'], ['underground', 2, 'NO SPACE? GO UNDERGROUND', 'n'], ['shuttle', 3, 'SHAFTS AS TALL AS A SHUTTLE', 'n'], ['six', 4, 'A 6 KM TUNNEL', 'n'],
    ['shafts', 5, 'FLOODWATER POURS IN', 'n'], ['hall', 6, 'INTO A HUGE HALL', 'n'], ['pillars', 7, '59 CONCRETE PILLARS', 'n'], ['temple', 8, 'THE UNDERGROUND TEMPLE', 'ok'], ['pumps', 9, 'GIANT PUMPS', 'n'],
    ['two', 10, '200 TONNES PER SECOND', 'ok'], ['dry', 11, 'THE CITY STAYS DRY', 'ok'], ['Tokyo', 12, 'TOKYO FLOOD TUNNEL', 'ok']],
  pins: [],
}, AS);
