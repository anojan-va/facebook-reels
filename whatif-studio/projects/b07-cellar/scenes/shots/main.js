// Root cellar — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV, canvasTexture } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01'], tex: ['leafy_grass', 'dry_ground_01', 'castle_brick_07', 'clay_plaster', 'corrugated_iron_02'],
  mod: ['wooden_crate_01', 'Lantern_01', 'rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'wooden_barrels_01'] });
const VR = 1.25, WH = 0.9, ZF = 2.0, ZB = -2.2, LEN = ZF - ZB, FAC = ZF + 0.12, KIT = [-6.5, 3.2];

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.8 }, ground: { tex: 'leafy_grass', tint: '#d4d8bc', rep: 2.4 },
  build(W) {
    // farmhouse + kitchen crate (outside, shaded veranda)
    W.house = W.hut(KIT[0] - 0.5, KIT[1] - 2.2, 4.6, 3.6, 0.35, { tint: '#e9dcc8' });
    W.place('shrub_03', 4.2, 1.0, 1.4, 0.4); W.place('shrub_04', -3.2, -3.4, 1.3, 1.1); W.place('rock_07', 2.6, 3.8, 0.8, 0.2); W.place('rock_09', -2.4, 2.6, 0.6, 1.0);
    // natural hill behind
    const grass = W.pbr('leafy_grass', { rep: 2.4, tint: '#c9d2ad', antiTile: true });
    const hg = new THREE.SphereGeometry(6, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2); hg.scale(1.2, 0.55, 0.9); metreUV(hg);
    { const p = hg.attributes.position, r = rngf(4); for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y + Math.sin(p.getX(i) * 0.8) * 0.12 + Math.cos(p.getZ(i) * 1.1) * 0.1 * (y > 0.1 ? 1 : 0)); } hg.computeVertexNormals(); }
    W.hill = new THREE.Mesh(hg, grass); W.hill.position.set(0, -0.6, -5.4); W.hill.receiveShadow = W.hill.castShadow = true; W.add(W.hill);
    // earth cover over the cellar
    const cg = new THREE.SphereGeometry(1, 80, 40, 0, Math.PI * 2, 0, Math.PI / 2); cg.scale(2.7, 3.0, 3.0); metreUV(cg); W.cover = new THREE.Mesh(cg, grass); W.cover.position.set(0, 0, -0.9); W.cover.receiveShadow = W.cover.castShadow = true; W.add(W.cover);
    // dig: dark cut in the hill + soil heap
    W.cut = W.box(2.8, 0.02, 4.2, W.pbr('dry_ground_01', { rep: 1, tint: '#5e4a3a' }), 0, 0.012, 0.0, 0.005); W.add(W.cut);
    const hpg = new THREE.ConeGeometry(1.1, 0.8, 40, 4); metreUV(hpg); W.heap = new THREE.Mesh(hpg, W.pbr('dry_ground_01', { rep: 1, tint: '#8a6e52' })); W.heap.position.set(2.6, 0.4, 2.6); W.heap.castShadow = W.heap.receiveShadow = true; W.add(W.heap);
    // stone vault: side walls + barrel roof + back wall + floor
    const stone = W.pbr('castle_brick_07', { rep: 1.1, tint: '#d8cfc2', side: THREE.DoubleSide });
    W.vault = W.group(); W.vault.add(W.box(0.3, WH, LEN, stone, -VR - 0.15, WH / 2, (ZF + ZB) / 2, 0.02), W.box(0.3, WH, LEN, stone, VR + 0.15, WH / 2, (ZF + ZB) / 2, 0.02));
    { const g = new THREE.CylinderGeometry(VR + 0.3, VR + 0.3, LEN, 48, 1, true, Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); metreUV(g); const m = new THREE.Mesh(g, stone); m.position.set(0, WH, (ZF + ZB) / 2); m.castShadow = m.receiveShadow = true; W.vault.add(m);
      const g2 = new THREE.CylinderGeometry(VR, VR, LEN, 48, 1, true, Math.PI / 2, Math.PI); g2.rotateX(Math.PI / 2); metreUV(g2); const m2 = new THREE.Mesh(g2, stone); m2.position.copy(m.position); m2.receiveShadow = true; W.vault.add(m2); W.roofIn = m2; W.roofOut = m; }
    const backS = new THREE.Shape(); backS.moveTo(-VR - 0.3, 0); backS.lineTo(VR + 0.3, 0); backS.lineTo(VR + 0.3, WH); backS.absarc(0, WH, VR + 0.3, 0, Math.PI, false); backS.lineTo(-VR - 0.3, 0);
    { const g = new THREE.ShapeGeometry(backS, 32); metreUV(g); const m = new THREE.Mesh(g, stone); m.position.z = ZB; m.receiveShadow = true; W.vault.add(m); }
    W.floor = W.box(2 * VR, 0.04, LEN, W.pbr('dry_ground_01', { rep: 1, tint: '#6a5644' }), 0, 0.02, (ZF + ZB) / 2, 0.005); W.vault.add(W.floor);
    // stone facade with arched doorway
    const fs = new THREE.Shape(); fs.moveTo(-2.0, 0); fs.lineTo(2.0, 0); fs.lineTo(2.0, 2.7); fs.lineTo(-2.0, 2.7); fs.lineTo(-2.0, 0);
    const dh = new THREE.Path(); dh.moveTo(-0.55, 0); dh.lineTo(0.55, 0); dh.lineTo(0.55, 1.55); dh.absarc(0, 1.55, 0.55, 0, Math.PI, false); dh.lineTo(-0.55, 0); fs.holes.push(dh);
    { const g = new THREE.ExtrudeGeometry(fs, { depth: 0.35, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 24 }); metreUV(g); W.facade = new THREE.Mesh(g, W.pbr('castle_brick_07', { rep: 1.1, tint: '#d8cfc2' })); W.facade.position.set(0, 0, ZF - 0.2); W.facade.castShadow = W.facade.receiveShadow = true; W.add(W.facade); }
    // insulated double door (two leaves, thick, with straw-packed core look)
    W.doors = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * 0.55, 0, FAC + 0.05); const leaf = W.box(0.55, 2.0, 0.12, W.mat.woodDark, -sx * 0.275, 1.0, 0, 0.01); g.add(leaf, W.box(0.05, 0.1, 0.05, W.mat.dark, -sx * 0.48, 1.05, 0.08, 0.005)); for (const y of [0.4, 1.6]) g.add(W.box(0.5, 0.06, 0.02, W.mat.dark, -sx * 0.275, y, 0.07, 0.004)); W.add(g); return g; });
    W.innerDoor = W.box(1.1, 2.0, 0.08, W.mat.wood, 0, 1.0, ZF - 0.35, 0.01); W.add(W.innerDoor);
    // vent pipes: low inlet at the front, high outlet through the back of the roof
    W.ventLow = W.tube([[VR - 0.3, 0.25, ZF - 0.4], [VR - 0.3, 0.25, ZF + 0.1], [VR - 0.3, 0.25, ZF + 0.8], [VR - 0.3, 0.45, ZF + 1.1]], 0.08, W.mat.pvc, 0.02); W.add(W.ventLow);
    W.ventHigh = W.tube([[-0.3, WH + VR - 0.1, ZB + 0.6], [-0.3, WH + VR + 0.6, ZB + 0.6], [-0.3, 3.6, ZB + 0.6]], 0.08, W.mat.pvc, 0.02); W.add(W.ventHigh); W.cap = W.cyl(0.16, 0.16, 0.04, W.mat.galv, -0.3, 3.75, ZB + 0.6, 24); W.add(W.cap); for (const a of [0, 2.1, 4.2]) W.add(W.line([-0.3 + Math.cos(a) * 0.08, 3.6, ZB + 0.6 + Math.sin(a) * 0.08], [-0.3 + Math.cos(a) * 0.1, 3.75, ZB + 0.6 + Math.sin(a) * 0.1], 0.008, W.mat.galv));
    W.airIn = [0, 1, 2].map(i => W.add(W.flow([[VR - 0.3, 0.45, ZF + 1.5], [VR - 0.3, 0.25, ZF + 0.3], [VR - 0.4 - i * 0.3, 0.2, ZF - 1.0], [-0.2 - i * 0.2, 0.8 + i * 0.3, ZB + 1.2], [-0.3, WH + VR, ZB + 0.6], [-0.3, 3.8, ZB + 0.6], [-0.2, 4.4, ZB + 0.5]], i ? '#ffb070' : '#7fc8ff', 0.02, 7)));
    // stale damp air: haze inside
    W.damp = W.smoke(0, 0.3, (ZF + ZB) / 2, 0.6, 12, 0x8a9a80, 21);
    // shelves + crates of produce
    W.shelves = W.group(); W.produce = [];
    for (const sx of [-1, 1]) { for (const y of [0.35, 0.8]) W.shelves.add(W.box(0.5, 0.04, LEN - 1.2, W.mat.wood, sx * (VR - 0.32), y, (ZF + ZB) / 2 - 0.3, 0.005)); for (const z of [ZB + 0.4, (ZF + ZB) / 2 - 0.3, ZF - 1.0]) W.shelves.add(W.box(0.05, 0.85, 0.05, W.mat.wood, sx * (VR - 0.1), 0.42, z, 0.005), W.box(0.05, 0.85, 0.05, W.mat.wood, sx * (VR - 0.55), 0.42, z, 0.005)); }
    const crate = (x, y, z) => { const c = new THREE.Group(); const w = W.mat.wood; c.add(W.box(0.42, 0.02, 0.3, w, 0, 0.01, 0, 0.004), W.box(0.42, 0.16, 0.02, w, 0, 0.08, 0.14, 0.004), W.box(0.42, 0.16, 0.02, w, 0, 0.08, -0.14, 0.004), W.box(0.02, 0.16, 0.3, w, 0.2, 0.08, 0, 0.004), W.box(0.02, 0.16, 0.3, w, -0.2, 0.08, 0, 0.004)); c.position.set(x, y, z); W.scene.add(c); return { c, top: y + 0.07 }; };
    const potG = new THREE.SphereGeometry(0.04, 12, 8); potG.scale(1.3, 0.9, 1); const carG = new THREE.ConeGeometry(0.016, 0.12, 10); carG.rotateZ(Math.PI / 2); const appG = new THREE.SphereGeometry(0.038, 14, 10);
    const pm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
    const kinds = [[potG, [0.1, 0.05, 0.018]], [carG, [0.45, 0.07, 0.005]], [appG, [0.3, 0.012, 0.01]]];
    W.vegs = kinds.map(([g, col]) => { const m = new THREE.InstancedMesh(g, pm.clone(), 240); m.castShadow = true; m.userData.col = col; m.frustumCulled = false; W.add(m); return m; });
    W.crateSpots = []; for (const sx of [-1, 1]) for (const y of [0.37, 0.82]) for (const z of [ZB + 0.6, (ZF + ZB) / 2 - 0.3, ZF - 1.3]) W.crateSpots.push([sx * (VR - 0.32), y, z]);
    W.cellarCrates = W.crateSpots.map(([x, y, z]) => crate(x, y + 0.02, z)); W.kitchenCrates = [crate(KIT[0], 0, KIT[1]), crate(KIT[0] + 0.5, 0, KIT[1] + 0.1)];
    const place = (mesh, idx, crates) => { const r = rngf(idx * 13 + 7), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1); let n = 0; crates.forEach((cr, ci) => { if ((ci % 3) !== idx) return; for (let k = 0; k < 18; k++) { q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)); m4.compose(new THREE.Vector3(cr.c.position.x + (r() - 0.5) * 0.32, cr.top + r() * 0.06, cr.c.position.z + (r() - 0.5) * 0.2), q, s); mesh.setMatrixAt(n++, m4); } }); mesh.count = n; mesh.instanceMatrix.needsUpdate = true; };
    W.place2 = (crates) => W.vegs.forEach((m, i) => place(m, i, crates));
    W.lantern = W.place('Lantern_01', 0.2, ZF - 1.2, 0.9, 0); W.lantern.position.y = 0.0; W.lamp = new THREE.PointLight(0xffb060, 4, 7, 2); W.lamp.position.set(0.2, 0.6, ZF - 1.2); W.lamp.castShadow = false; W.add(W.lamp);
    // section view: temperature layers
    const secT = (() => { const c = document.createElement('canvas'); c.width = 700; c.height = 1024; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#c4844c'); gr.addColorStop(0.18, '#8e6a4a'); gr.addColorStop(0.45, '#5c5a52'); gr.addColorStop(1, '#3c4a56'); g.fillStyle = gr; g.fillRect(0, 0, 700, 1024); const r = rngf(9); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,22,16' : '170,150,120'},${0.15 + r() * 0.25})`; g.beginPath(); g.arc(r() * 700, r() * 1024, 0.6 + r() * 2.2, 0, 7); g.fill(); } return canvasTexture(c, { srgb: true }); })();
    W.sec = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshStandardMaterial({ map: secT, roughness: 1 })); W.sec.position.set(0, -3, 0); W.secTop = W.box(7, 0.25, 1, grass, 0, 0.12, 0.4, 0.02);
    W.secHot = [...Array(5)].map((_, i) => { const f = W.flow([[-3 + i * 1.5, 3.0, 0.3], [-2.9 + i * 1.5, 1.2, 0.3], [-3 + i * 1.5, 0.3, 0.3]], '#ffb040', 0.02, 3); return f; });
    W.secCold = W.box(2.4, 1.6, 0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.6, 1.4), transparent: true, opacity: 0.25, depthWrite: false }), 0, -3.2, 0.05, 0.02); W.secCold.userData.noAO = true;
    W.add(W.sec, W.secTop, W.secCold, ...W.secHot); W.xray = [W.sec, W.secTop, W.secCold, ...W.secHot];
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, inside = !!s.inside, xr = !!s.xray;
    W.hill.visible = !xr && !inside; W.house.visible = !xr && !inside;
    const dig = pr(t, LS[3], LS[4]); W.cut.visible = t > LS[3] && t < Wt('walls', 4); W.cut.scale.set(1, 1, Math.max(0.01, eo(dig))); W.heap.visible = t > LS[3] && !xr; W.heap.scale.setScalar(0.3 + 0.7 * eo(dig));
    const wK = pr(t, Wt('stone', 4) - 0.3, Wt('walls', 4) + 0.5), aK = pr(t, Wt('arched', 4) - 0.3, Wt('roof', 4) + 0.6), eK = pr(t, Wt('covers', 4) - 0.2, Wt('earth', 4) + 0.8);
    W.vault.visible = wK > 0 && !xr; W.vault.scale.y = Math.max(0.01, eo(wK)); W.roofIn.visible = W.roofOut.visible = aK > 0; W.roofOut.scale.setScalar(1); W.roofIn.material.side = THREE.DoubleSide;
    W.facade.visible = aK > 0 && !xr; W.cover.visible = eK > 0 && !xr && !inside; W.cover.scale.set(1, Math.max(0.01, eo(eK)), 1);
    W.vault.children.forEach(o => { if (o === W.roofIn || o === W.roofOut) o.scale.set(1, aK > 0 ? Math.max(0.01, eo(aK)) : 0.01, 1); });
    const dK = sm(pr(t, Wt('double', 10) - 0.3, Wt('door', 10) + 0.6)); W.doors.forEach((d, i) => { d.visible = t > Wt('double', 10) - 0.3 && !xr; d.position.y = (1 - eo(dK)) * 2.4; d.rotation.y = s.doorOpen ? (i ? -1.3 : 1.3) : 0; }); W.innerDoor.visible = W.doors[0].visible && !inside;
    const vK = pr(t, Wt('vent', 8) - 0.2, Wt('pipes', 8) + 0.6); W.ventLow.visible = W.ventHigh.visible = W.cap.visible = vK > 0 && !xr; W.ventHigh.scale.y = Math.max(0.01, eo(vK));
    W.airIn.forEach((f, i) => { f.visible = t > Wt('low', 8) - 0.2 && t < LS[10]; f.userData.speed = 0.8; });
    const damp = t > LS[6] && t < Wt('vent', 8) + 1.5; W.damp.userData.update(t, damp && inside ? 0.9 : 0, 1.6);
    const shelf = t > LS[11] - 0.2 || (t > LS[5] - 0.2 && t < LS[11]); W.shelves.visible = t > LS[11] - 0.2 && !xr;
    // produce: in the kitchen (lines 0-1) or the cellar (5+)
    const inKitchen = t < LS[2]; W.kitchenCrates.forEach(c => { c.c.visible = inKitchen; }); W.cellarCrates.forEach((c, i) => { c.c.visible = !inKitchen && t > LS[5] - 0.2 && !xr && (t > LS[11] - 0.2 || i % 4 === 0); });
    if (W._where !== (inKitchen ? 'k' : 'c')) { W._where = inKitchen ? 'k' : 'c'; W.place2(inKitchen ? W.kitchenCrates : W.cellarCrates.filter((_, i) => true)); }
    const spoil = inKitchen ? sm(pr(t, Wt('soft', 1) - 0.5, LS[2])) : 0, mould = sm(pr(t, LS[7] - 0.2, LS[7] + 1.2)) * (1 - sm(pr(t, LS[9], LS[10])));
    W.vegs.forEach(m => { const c = m.userData.col; const k = Math.max(spoil, mould); const mc = mould > spoil ? [0.35, 0.42, 0.33] : [0.12, 0.09, 0.05]; m.material.color.setRGB(lerp(c[0], mc[0], k * 0.8), lerp(c[1], mc[1], k * 0.8), lerp(c[2], mc[2], k * 0.8)); m.visible = (inKitchen || (t > LS[5] - 0.2)) && !xr; });
    W.lamp.intensity = inside ? 5 : 0; W.lantern.visible = t > LS[5] - 0.2 && !xr;
    W.secHot.forEach(f => { f.userData.speed = -0.8; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), INS = { inside: true, envI: 0.25, sun: 0.4 };
    sh(0, L(1), { cam: [KIT[0] + 3.2, 1.7, KIT[1] + 4.0], cam2: [KIT[0] + 2.6, 1.5, KIT[1] + 3.2], look: [KIT[0] - 0.4, 1.0, KIT[1] - 1.2], fov: 42, shadow: 6, focus: [KIT[0], 0.5, KIT[1] - 1], robot: { at: [KIT[0] + 1.0, 0, KIT[1] + 0.4], ry: -1.0, anim: 'Idle', seq: [[1.6, 'No']] } });
    sh(L(1), L(2), { cam: [KIT[0] + 0.9, 0.95, KIT[1] + 1.0], look: [KIT[0] + 0.2, 0.3, KIT[1]], fov: 38, shadow: 2.5, focus: [KIT[0] + 0.2, 0.2, KIT[1]] });
    sh(L(2), L(3), { xray: true, cam: [0, 0.4, 9.5], cam2: [0, -1.2, 9.0], look: [0, -1.0, 0], look2: [0, -2.4, 0], fov: 48, shadow: 8, focus: [0, -2, 0] });
    sh(L(3), L(4), { cam: [4.6, 1.8, 6.6], cam2: [4.0, 1.6, 5.8], look: [0, 1.0, 0], fov: 42, shadow: 8, focus: [0, 1, 0], robot: { at: [0.6, 0, 2.6], ry: Math.PI, anim: 'Punch', seq: [[0, 'Punch'], [0.9, 'Punch']] } });
    sh(L(4), Wt('covers', 4), { cam: [3.6, 3.4, 5.6], cam2: [3.2, 3.8, 5.0], look: [0, 1.0, 0], fov: 42, shadow: 7, focus: [0, 1, 0] });
    sh(Wt('covers', 4), L(5), { cam: [5.6, 3.0, 7.4], look: [0, 1.4, -0.6], fov: 42, shadow: 8, focus: [0, 1, 0] });
    sh(L(5), L(6), { ...INS, cam: [0.15, 1.3, ZF - 0.3], cam2: [0.1, 1.25, ZF - 0.8], look: [0, 0.8, ZB], fov: 50, shadow: 4, focus: [0, 1, 0] });
    sh(L(6), L(8), { ...INS, cam: [0.5, 1.1, ZF - 0.6], look: [-0.8, 0.6, -0.5], fov: 46, shadow: 4, focus: [0, 1, 0] });
    sh(L(8), Wt('high', 8), { cam: [4.6, 1.3, 4.6], look: [0.4, 0.8, ZF], fov: 40, shadow: 5, focus: [0, 1, 1] });
    sh(Wt('high', 8), L(9), { cam: [4.2, 4.4, 2.6], look: [-0.3, 3.0, ZB + 0.6], fov: 40, shadow: 5, focus: [0, 2.5, -1] });
    sh(L(9), L(10), { ...INS, cam: [0.9, 1.6, ZF + 0.2], look: [-0.2, 1.0, ZB + 0.8], fov: 52, shadow: 4, focus: [0, 1, 0] });
    sh(L(10), L(11), { cam: [2.6, 1.5, 6.2], cam2: [2.2, 1.4, 5.4], look: [0, 1.1, FAC], fov: 40, shadow: 4, focus: [0, 1, FAC], robot: { at: [1.4, 0, FAC + 1.1], ry: -0.9, anim: 'Idle', seq: [[1.6, 'Yes']] } });
    sh(L(11), L(12), { ...INS, cam: [0.3, 1.0, ZF - 0.5], cam2: [0.2, 0.9, ZF - 0.9], look: [-0.9, 0.6, -0.6], fov: 46, shadow: 4, focus: [0, 1, 0] });
    sh(L(12), L(13), { ...INS, cam: [-0.2, 1.2, ZF - 0.6], look: [0.9, 0.6, -0.8], fov: 46, shadow: 4, focus: [0, 1, 0], robot: { at: [0.0, 0, -0.6], ry: 0.3, anim: 'Idle', seq: [[1.0, 'ThumbsUp']] } });
    sh(L(13), C.DUR + 1, { doorOpen: true, cam: [3.6, 2.0, 7.4], cam2: [5.0, 3.6, 9.4], look: [0, 1.4, 0.4], fov: 42, shadow: 8, focus: [0, 1, 0], robot: { at: [1.3, 0, FAC + 1.0], ry: 0.2, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['fridge', 0, 'NO FRIDGE', 'p'], ['electricity', 0, 'NO ELECTRICITY', 'p'], ['spoil', 1, 'FOOD SPOILS', 'p'], ['temperature', 2, 'STEADY 10 °C UNDERGROUND', 'ok'],
    ['digs', 3, 'DIG INTO THE HILL', 'n'], ['stone', 4, 'MASONRY WALLS', 'n'], ['arched', 4, 'ARCHED ROOF', 'n'], ['earth', 4, 'THICK EARTH COVER', 'n'], ['cool', 5, 'COOL & DARK', 'ok'],
    ['damp', 6, 'DAMP, STALE AIR', 'p'], ['mould', 7, 'MOULD', 'p'], ['vent', 8, 'TWO VENT PIPES', 'n'], ['low', 8, 'LOW: COOL AIR IN', 'n'], ['high', 8, 'HIGH: WARM AIR OUT', 'n'], ['fresh', 9, 'FRESH AIR FLOW', 'ok'],
    ['double', 10, 'INSULATED DOUBLE DOOR', 'n'], ['shelves', 11, 'WOODEN SHELVES', 'n'], ['months', 12, 'FRESH FOR MONTHS', 'ok'], ['cellar', 13, 'ROOT CELLAR', 'ok']],
  pins: [['VENT OUT', [-0.3, 3.9, ZB + 0.6]], ['EARTH COVER', [0.8, 2.5, -0.4]], ['DOUBLE DOOR', [0, 2.2, FAC + 0.2]], ['VENT IN', [VR - 0.3, 0.7, ZF + 1.1]]],
}, AS);
