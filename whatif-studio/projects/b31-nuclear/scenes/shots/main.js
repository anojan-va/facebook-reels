// Nuclear power plant — photoreal Three.js build reel. Containment at origin (cut = back halves only), turbine hall x 6..14, cooling towers x=22, city x 40..60; atom "void" at (-30,6,0); pellet bench at (-20,0,8).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, canvasTexture } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast'], tex: ['dirty_concrete', 'leafy_grass', 'metal_plate', 'clay_plaster', 'brown_planks_05'], mod: ['shrub_03', 'shrub_04'] });
const cl = x => Math.max(0, Math.min(1, x)), BH = [Math.PI / 2, Math.PI], AV = new THREE.Vector3(-30, 12, 0);

reel({
  env: { hdri: 'farmland_overcast', sunI: 1.8 }, ground: { tex: 'leafy_grass', tint: '#b8c098', rep: 4, radius: 90 },
  build(W) {
    const r = rngf(31), conc = W.pbr('dirty_concrete', { rep: 0.8, tint: '#dcdad4' }); conc.side = THREE.DoubleSide; const steelD = new THREE.MeshPhysicalMaterial({ color: 0xa8adb2, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
    W.pad = W.box(30, 0.1, 12, W.pbr('dirty_concrete', { rep: 3, tint: '#bcbab4' }), 8, 0.05, 0, 0.01); W.add(W.pad);
    // containment (full + cut)
    const cyl = (rr, h, y, mat, half) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, h, 64, 1, true, ...(half ? BH : [0, Math.PI * 2])), mat); m.position.y = y; m.castShadow = m.receiveShadow = true; W.add(m); return m; };
    const dome = (rr, y, mat, half) => { const m = new THREE.Mesh(new THREE.SphereGeometry(rr, 64, 24, ...(half ? [Math.PI, Math.PI] : [0, Math.PI * 2]), 0, Math.PI / 2), mat); m.position.y = y; m.castShadow = true; W.add(m); return m; };
    W.cont = { full: [cyl(3, 4, 2, conc, false), dome(3, 4, conc, false)], cut: [cyl(3, 4, 2, conc, true), dome(3, 4, conc, true)] };
    // reactor vessel + core
    W.vess = { full: cyl(0.8, 2.3, 1.65, steelD, false), cut: cyl(0.8, 2.3, 1.65, steelD, true) }; W.vessTop = W.add(W.sph(0.8, steelD, -0.8, 2.8, 0, 32)); W.vessTop.scale.y = 0.45; [W.vess.full, W.vess.cut].forEach(m => { m.position.x = -0.8; });
    W.coreM = new THREE.MeshPhysicalMaterial({ color: 0x8a8e92, metalness: 0.7, roughness: 0.35, emissive: new THREE.Color(1, 0.35, 0.1), emissiveIntensity: 0 });
    const fa = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = i * 0.135, z = j * 0.135; if (Math.hypot(x, z) < 0.6 && z < 0.08) fa.push([x, z]); }
    W.fuel = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 1.2, 0.11), W.coreM, fa.length); { const m4 = new THREE.Matrix4(); fa.forEach(([x, z], i) => { m4.makeTranslation(-0.8 + x, 1.5, z); W.fuel.setMatrixAt(i, m4); }); } W.add(W.fuel);
    W.crPos = fa.filter((_, i) => i % 3 === 0).map(([x, z]) => [x + 0.067, z + 0.067]); W.crods = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1.3, 0.035), new THREE.MeshPhysicalMaterial({ color: 0x1a1c1e, metalness: 0.6, roughness: 0.4 }), W.crPos.length); W.crods.frustumCulled = false; W.add(W.crods);
    W.crDrive = W.box(1.2, 0.08, 0.7, W.mat.dark, -0.8, 0, -0.1, 0.01); W.add(W.crDrive);
    W.coreL = new THREE.PointLight(0xff7a30, 0, 3, 2); W.coreL.position.set(-0.8, 1.6, 0.7); W.add(W.coreL);
    W.coreUp = [-0.4, -0.15, 0.1, 0.35].map(x => W.add(W.flow([[-0.8 + x, 0.85, 0.12], [-0.8 + x, 1.5, 0.12], [-0.8 + x, 2.2, 0.12]], '#7cc8ff', 0.025, 4)));
    // steam generator + pressurizer + loops
    W.sg = { full: cyl(0.45, 3.4, 2.1, steelD, false), cut: cyl(0.45, 3.4, 2.1, steelD, true) }; [W.sg.full, W.sg.cut].forEach(m => { m.position.x = 1.5; m.position.z = -0.6; });
    W.sgTubes = [0, 1, 2].map(i => W.add(W.tube([[1.25 + i * 0.05, 0.6, -0.6], [1.25 + i * 0.05, 2.6 + i * 0.1, -0.6], [1.5, 2.9 + i * 0.12, -0.6], [1.75 - i * 0.05, 2.6 + i * 0.1, -0.6], [1.75 - i * 0.05, 0.6, -0.6]], 0.025, W.mat.copper, 0.3, 40)));
    W.przr = W.group(W.cyl(0.25, 0.25, 1.8, steelD, 0.5, 1.4, 1.5, 24), W.sph(0.25, steelD, 0.5, 2.3, 1.5, 16)); W.gauge = W.group(W.cyl(0.16, 0.16, 0.04, W.mat.white, 0.5, 1.6, 1.78, 24).rotateX(Math.PI / 2)); W.needle = W.box(0.012, 0.13, 0.01, W.mat.red, 0.5, 1.6, 1.81, 0.002); W.add(W.needle);
    const hotM = new THREE.MeshPhysicalMaterial({ color: 0xb04030, metalness: 0.6, roughness: 0.4 }), coldM = new THREE.MeshPhysicalMaterial({ color: 0x3a6aa0, metalness: 0.6, roughness: 0.4 });
    W.hotLeg = W.add(W.tube([[-0.05, 2.1, -0.2], [0.6, 2.1, -0.4], [1.1, 0.7, -0.6]], 0.09, hotM, 0.3, 30)); W.coldLeg = W.add(W.tube([[1.5, 0.45, -0.6], [0.8, 0.45, 0.2], [-0.05, 1.0, 0.3]], 0.09, coldM, 0.3, 30));
    W.priF = [W.add(W.flow([[-0.05, 2.1, -0.2], [0.6, 2.1, -0.4], [1.1, 0.7, -0.6]], '#ff6a3a', 0.06, 4)), W.add(W.flow([[1.5, 0.45, -0.6], [0.8, 0.45, 0.2], [-0.05, 1.0, 0.3]], '#ff9a6a', 0.06, 4))];
    const steamP = [[1.5, 3.9, -0.6], [1.5, 4.6, -0.6], [3.4, 4.6, -0.6], [5.6, 2.6, 0], [6.8, 1.5, 0]]; W.steamPipe = W.add(W.tube(steamP, 0.12, W.mat.galv, 0.3, 60)); W.steamF = W.add(W.flow(steamP, '#ffffff', 0.09, 8));
    const fwP = [[8.0, 0.4, 0.6], [5.0, 0.4, 0.8], [2.6, 0.4, 0.4], [1.9, 0.6, -0.4]]; W.fwPipe = W.add(W.tube(fwP, 0.08, coldM, 0.3, 40)); W.fwF = W.add(W.flow(fwP, '#7cc8ff', 0.06, 6));
    // turbine hall (cut: front wall + roof hidden)
    const wall = W.pbr('clay_plaster', { rep: 1, tint: '#d8d8d2' }); W.hall = { back: W.add(W.box(8.2, 4, 0.15, wall, 10, 2, -2, 0.02)), ends: W.add(W.group(W.box(0.15, 4, 4, wall, 5.9, 2, 0, 0.02), W.box(0.15, 4, 4, wall, 14.1, 2, 0, 0.02))), front: W.add(W.box(8.2, 4, 0.15, wall, 10, 2, 2, 0.02)), roof: W.add(W.box(8.4, 0.2, 4.2, W.pbr('metal_plate', { rep: 1.5, tint: '#8a9098' }), 10, 4.1, 0, 0.02)) };
    W.rotor = new THREE.Group(); W.rotor.position.set(0, 1.5, 0); W.add(W.rotor); const rs = W.cyl(0.12, 0.12, 6.2, W.mat.steel, 9.5, 0, 0, 16); rs.rotation.z = Math.PI / 2; W.rotor.add(rs);
    for (let k = 0; k < 9; k++) { const x = 7.0 + k * 0.38, rr = 0.35 + k * 0.05, d = new THREE.Group(); d.position.x = x; W.rotor.add(d); for (let i = 0; i < 22; i++) { const b = W.box(0.03, rr, 0.07, W.mat.galv, 0, rr / 2 + 0.14, 0, 0.004); const p = new THREE.Group(); p.rotation.x = i / 22 * 6.283; b.rotation.y = 0.5; p.add(b); d.add(p); } }
    W.tCase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 3.6, 40, 1, true, ...BH), steelD); W.tCase.rotation.z = Math.PI / 2; W.tCase.position.set(8.5, 1.5, 0); W.add(W.tCase);
    W.gen = W.group(W.cyl(0.75, 0.75, 1.8, new THREE.MeshPhysicalMaterial({ color: 0x2f6a48, metalness: 0.5, roughness: 0.35 }), 11.8, 1.5, 0, 32).rotateZ(Math.PI / 2), W.box(1.8, 0.4, 1.4, W.mat.dark, 11.8, 0.6, 0, 0.02));
    W.cond = W.box(3.6, 0.6, 1.4, steelD, 8.5, 0.4, 0, 0.02); W.add(W.cond);
    W.elecF = W.add(W.flow([[12.8, 1.5, 0], [14.6, 3.4, 0], [16, 7.6, 0.0], [26, 7.6, 9], [36, 7.6, 9], [44, 3, 4]], '#ffd24a', 0.07, 16));
    // cooling towers + plumes + cooling water
    const tp = []; for (let i = 0; i <= 20; i++) { const y = i / 20 * 10, k = (y - 7) / 7; tp.push(new THREE.Vector2(2.2 + 1.4 * k * k * (y < 7 ? 1 : 0.5), y)); } const tg = new THREE.LatheGeometry(tp, 64); const tM = W.pbr('dirty_concrete', { rep: 2, tint: '#d6d4cc' }); tM.side = THREE.DoubleSide;
    W.towers = [[22, -4.5], [22, 5.0]].map(([x, z]) => { const m = new THREE.Mesh(tg, tM); m.position.set(x, 0, z); m.castShadow = true; W.add(m); return m; });
    W.puffs = []; W.towers.forEach((tw, ti) => { for (let i = 0; i < 14; i++) { const p = W.sph(1, new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 1, transparent: true, opacity: 0.5, depthWrite: false }), tw.position.x, 10, tw.position.z, 18); p.userData = { ti, k: i / 14 }; W.add(p); W.puffs.push(p); } });
    const cwP = [[10, 0.25, 0.9], [16, 0.25, 0.9], [20, 0.25, 0.9], [22, 0.6, 0.6]]; W.cwPipe = W.add(W.tube(cwP, 0.14, coldM, 0.3, 40)); W.cwF = W.add(W.flow(cwP, '#7cc8ff', 0.08, 8));
    W.heatF = W.towers.map(tw => W.add(W.flow([[tw.position.x, 2, tw.position.z], [tw.position.x, 6, tw.position.z], [tw.position.x, 11, tw.position.z]], '#ff9a4a', 0.12, 4)));
    // pylons + city
    W.pylons = [16, 26, 36].map((x, i) => { const z = i ? 9 : 0, g = W.group(W.box(0.3, 8, 0.3, W.mat.galv, x, 4, z, 0.01), W.box(3.2, 0.12, 0.12, W.mat.galv, x, 7.6, z, 0.01), W.box(2.2, 0.12, 0.12, W.mat.galv, x, 6.6, z, 0.01)); return g; });
    const winT = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 256); const rr = rngf(4); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) if (rr() < 0.6) { g.fillStyle = `rgba(255,${200 + rr() * 50},${120 + rr() * 60},1)`; g.fillRect(6 + x * 20, 6 + y * 16, 12, 9); } const t = canvasTexture(c, { srgb: true }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    W.cityM = new THREE.MeshStandardMaterial({ color: 0x6a7280, roughness: 0.6, emissiveMap: winT, emissive: new THREE.Color(1.4, 1.1, 0.8), emissiveIntensity: 0.9 });
    W.city = []; for (let i = 0; i < 40; i++) { const x = 42 + r() * 20, z = -12 + r() * 24, h = 2 + r() * r() * 12, w = 1.6 + r() * 2; const b = W.box(w, h, w, W.cityM, x, h / 2, z, 0.02); b.castShadow = true; W.add(b); W.city.push(b); }
    // atom void
    W.void = W.sph(9, new THREE.MeshBasicMaterial({ color: 0x05070c, side: THREE.BackSide }), AV.x, AV.y, AV.z, 32); W.add(W.void);
    const nuc = (n) => { const g = new THREE.Group(); const pM = new THREE.MeshPhysicalMaterial({ color: 0xc8402a, roughness: 0.35, clearcoat: 0.6 }), nM = new THREE.MeshPhysicalMaterial({ color: 0x9aa4b0, roughness: 0.35, clearcoat: 0.6 }); const rr = rngf(n);
      for (let i = 0; i < 26; i++) { const v = new THREE.Vector3(rr() - 0.5, rr() - 0.5, rr() - 0.5).normalize().multiplyScalar(Math.cbrt(rr()) * 0.26); const s = W.sph(0.075, i % 2 ? pM : nM, v.x, v.y, v.z, 12); s.userData.half = v.x > 0 ? 1 : -1; g.add(s); } W.add(g); return g; };
    W.nucA = nuc(3); W.nucA.position.copy(AV); W.others = [[1.6, 0.8, -0.6], [1.8, -0.9, 0.3], [-1.7, 0.2, 0.6]].map(([x, y, z], i) => { const g = nuc(10 + i); g.position.set(AV.x + x, AV.y + y, AV.z + z); return g; });
    W.neut = [0, 1, 2].map(() => W.sph(0.07, new THREE.MeshStandardMaterial({ color: 0xdde4ee, emissive: new THREE.Color(0.6, 0.8, 1.2), emissiveIntensity: 1.5 }), 0, 0, 0, 12)); W.neut.forEach(n => W.add(n));
    W.flashL = new THREE.PointLight(0xffd080, 0, 6, 2); W.add(W.flashL);
    W.chain = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffa040, emissive: new THREE.Color(1.6, 0.6, 0.15), emissiveIntensity: 1 }), 90); W.chain.frustumCulled = false; W.add(W.chain);
    W.chainP = [...Array(90)].map((_, i) => { const a = i * 2.399, rr = 0.3 + Math.sqrt(i / 90) * 3.2; return [AV.x + Math.cos(a) * rr, AV.y + Math.sin(a) * rr * 0.7, AV.z - 1 + ((i * 7) % 10) / 10 - 0.5, rr]; });
    // pellet bench
    W.bench = W.group(W.box(3.4, 0.08, 1.4, W.pbr('brown_planks_05', { rep: 0.6 }), -20, 0.9, 8, 0.01), W.box(0.1, 0.9, 0.1, W.mat.dark, -21.6, 0.45, 7.4, 0.01), W.box(0.1, 0.9, 0.1, W.mat.dark, -18.4, 0.45, 7.4, 0.01), W.box(0.1, 0.9, 0.1, W.mat.dark, -21.6, 0.45, 8.6, 0.01), W.box(0.1, 0.9, 0.1, W.mat.dark, -18.4, 0.45, 8.6, 0.01));
    const pelM = new THREE.MeshPhysicalMaterial({ color: 0x3a3a3c, metalness: 0.3, roughness: 0.5 }); W.pellets = [...Array(12)].map((_, i) => { const p = W.cyl(0.08, 0.08, 0.13, pelM, 0, 0, 0, 20); p.rotation.z = Math.PI / 2; W.add(p); return p; });
    W.rodT = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 2.0, 24, 1, true, Math.PI / 2, Math.PI), new THREE.MeshPhysicalMaterial({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.2, side: THREE.DoubleSide })); W.rodT.position.set(-20.2, 1.04, 8.2); W.rodT.rotation.z = Math.PI / 2; W.add(W.rodT);
    W.bundle = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 10), new THREE.MeshPhysicalMaterial({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.25 }), 25); { const m4 = new THREE.Matrix4(); for (let i = 0; i < 25; i++) { m4.makeTranslation(-18.9 + (i % 5) * 0.08, 1.5, 7.9 + Math.floor(i / 5) * 0.08); W.bundle.setMatrixAt(i, m4); } } W.add(W.bundle);
    W.grids = [1.1, 1.5, 1.9].map(y => W.add(W.box(0.42, 0.03, 0.42, W.mat.steel, -18.74, y, 8.06, 0.004)));
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = 14 + r() * 24; W.place(i % 2 ? 'shrub_03' : 'shrub_04', Math.cos(a) * d + 8, Math.sin(a) * d * 0.6 + 14, 1.4 + r(), r() * 6); }
    W.hotF = W.add(W.flow([[-0.8, 2.4, 0.3], [-0.8, 3.4, 0.5], [-0.8, 4.4, 0.6]], '#ff6a3a', 0.07, 3));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    const domeClosed = t > Wt('dome', 11) - 0.2, cut = !!s.cut && !domeClosed;
    W.cont.full.forEach(m => { m.visible = !cut; }); W.cont.cut.forEach(m => { m.visible = cut; }); W.cont.cut[1].visible = cut && t < Wt('dome', 11) + 0.6;
    [['vess'], ['sg']].forEach(([k]) => { W[k].full.visible = !cut && false; W[k].cut.visible = cut; }); W.vessTop.visible = !cut;
    W.hall.front.visible = W.hall.roof.visible = !s.hallCut;
    const inVoid = !!s.void; W.void.visible = inVoid; [W.nucA, ...W.others].forEach(g => { g.visible = inVoid && t < LS[3] + 0.2; }); W.chain.visible = inVoid && t > LS[3] - 0.2;
    // fission (line 2): nucleus A splits; neutrons fly to 3 others which split
    const sp = sm(pr(t, Wt('splits', 2) - 0.1, Wt('splits', 2) + 0.9)); W.nucA.children.forEach(c => { c.position.x += 0; }); W.nucA.children.forEach(c => { c.userData.base = c.userData.base || c.position.clone(); c.position.copy(c.userData.base).add(new THREE.Vector3(c.userData.half * sp * 0.7, sp * 0.2 * c.userData.half, 0)); });
    const nf = pr(t, Wt('fires', 2), Wt('more', 2)); W.neut.forEach((n, i) => { n.visible = inVoid && t > Wt('fires', 2) - 0.1 && t < LS[3]; n.position.copy(AV).lerp(W.others[i].position, nf); });
    W.others.forEach((g, i) => { const k = sm(pr(t, Wt('more', 2) + 0.1 * i, Wt('atoms', 2) + 0.6)); g.children.forEach(c => { c.userData.base = c.userData.base || c.position.clone(); c.position.copy(c.userData.base).add(new THREE.Vector3(c.userData.half * k * 0.5, 0, 0)); }); });
    W.flashL.position.copy(AV).add(new THREE.Vector3(0, 0, 1)); W.flashL.intensity = inVoid ? (t > Wt('splits', 2) - 0.1 && t < Wt('splits', 2) + 1 ? 30 * (1 - pr(t, Wt('splits', 2), Wt('splits', 2) + 1)) : 0) + (t > LS[3] ? 25 * sm(pr(t, LS[3], LS[4])) : 0) : 0;
    if (W.chain.visible) { const f = pr(t, LS[3] - 0.2, Wt('heat', 3) + 0.3); W.chainP.forEach(([x, y, z, rr], i) => { const on = rr / 3.5 < f; const pulse = on ? 0.6 + 0.6 * Math.abs(Math.sin(t * 6 + i)) : 0.001; m4.compose(v.set(x, y, z), q, new THREE.Vector3(pulse, pulse, pulse)); W.chain.setMatrixAt(i, m4); }); W.chain.instanceMatrix.needsUpdate = true; }
    // core heat: rises in lines 3-4, settles once control rods are in (line 5)
    const rodIn = sm(pr(t, Wt('lower', 5) - 0.2, Wt('slows', 5) + 0.4)); const heat = t < LS[3] ? 0.15 : (0.35 + 0.65 * sm(pr(t, LS[4], Wt('overheat', 4) + 0.4))) * (1 - 0.7 * rodIn);
    W.coreM.emissiveIntensity = heat * 1.6; W.coreL.intensity = heat * 8; W.hotF.visible = t > Wt('fast', 4) - 0.3 && t < LS[5] + 0.5 && !!s.cut; W.hotF.userData.speed = 1.6;
    W.crods.visible = t > Wt('control', 5) - 0.4; W.crDrive.visible = W.crods.visible; const ry = lerp(3.0, 1.55, rodIn); W.crPos.forEach(([x, z], i) => { m4.makeTranslation(-0.8 + x, ry, z); W.crods.setMatrixAt(i, m4); }); W.crods.instanceMatrix.needsUpdate = true; W.crDrive.position.y = ry + 0.7;
    const fl = (f, on, sp2) => { f.visible = on; f.userData.speed = sp2; };
    W.coreUp.forEach(f => fl(f, t > Wt('water', 6) - 0.3 && t < LS[8], 1.6)); W.priF.forEach(f => fl(f, t > Wt('carrying', 6) - 0.3, 1.6));
    W.needle.rotation.z = -2.2 * sm(pr(t, Wt('pressure', 7) - 0.4, Wt('boiling', 7))) + 1.1; W.needle.position.set(0.5 + Math.sin(-W.needle.rotation.z) * 0.05, 1.6 + Math.cos(W.needle.rotation.z) * 0.05, 1.81);
    fl(W.steamF, t > Wt('steam', 8) - 0.3, 2.4); fl(W.fwF, t > Wt('second', 8) - 0.3, 1.4);
    const tSpin = sm(pr(t, Wt('spins', 9) - 0.6, Wt('spins', 9) + 0.8)); W.rotor.rotation.x = t * 9 * tSpin;
    fl(W.elecF, t > Wt('electricity', 9) - 0.4, 2.6); fl(W.cwF, t > Wt('cooled', 10) - 0.4, 1.4); W.heatF.forEach(f => fl(f, t > Wt('leftover', 10) - 0.4 && t < LS[11], 1.2));
    const plume = t > Wt('towers', 10) - 0.6 ? 1 : 0.0; W.puffs.forEach(p => { const tw = W.towers[p.userData.ti], k = (t * 0.06 + p.userData.k) % 1; p.visible = plume > 0 || t < LS[1]; p.position.set(tw.position.x + k * 4, 10 + k * 9, tw.position.z + Math.sin(k * 5 + p.userData.ti) * 0.8); p.scale.setScalar(1.6 + k * 3.2); p.material.opacity = 0.55 * (1 - k); });
    // bench: pellets slide into the rod (line 1), bundle of rods
    const pk = pr(t, Wt('pellets', 1) - 0.3, Wt('sealed', 1) + 0.3); W.pellets.forEach((p, i) => { const f = cl(pk * 14 - i); p.position.set(lerp(-21.6, -21.05 + i * 0.14, f), 1.04, lerp(7.55, 8.2, f)); p.visible = t < LS[2] + 0.5; });
    W.bundle.visible = t > Wt('long', 1) - 0.3; W.grids.forEach(g => { g.visible = W.bundle.visible; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [64, 4.5, 22], cam2: [62, 5.2, 20], look: [46, 4, 0], fov: 48, shadow: 30, focus: [50, 3, 0] });
    sh(L(1), L(2), { cam: [-20.4, 1.95, 10.0], cam2: [-18.7, 2.2, 10.0], look: [-20.4, 1.0, 8.1], look2: [-18.8, 1.4, 8.0], fov: 46, shadow: 4, focus: [-20, 1, 8] });
    sh(L(2), L(3), { void: true, cam: [AV.x + 0.2, AV.y + 0.3, 3.6], cam2: [AV.x + 0.1, AV.y + 0.2, 4.4], look: [AV.x + 0.1, AV.y, 0], fov: 50 });
    sh(L(3), L(4), { void: true, cam: [AV.x, AV.y, 7.0], cam2: [AV.x, AV.y, 8.5], look: [AV.x, AV.y, -1], fov: 50 });
    sh(L(4), L(5), { cut: true, cam: [-0.6, 2.2, 4.2], cam2: [-0.7, 2.0, 3.8], look: [-0.8, 1.6, 0], fov: 46, shadow: 8, focus: [-0.8, 1.5, 0] });
    sh(L(5), L(6), { cut: true, cam: [-0.5, 3.0, 2.6], cam2: [-0.6, 2.8, 2.3], look: [-0.8, 1.9, 0], fov: 46, shadow: 6, focus: [-0.8, 1.8, 0] });
    sh(L(6), L(7), { cut: true, cam: [0.4, 2.0, 2.4], cam2: [0.1, 1.9, 2.2], look: [-0.6, 1.5, 0], fov: 48, shadow: 6, focus: [-0.4, 1.5, 0] });
    sh(L(7), L(8), { cut: true, cam: [0.9, 2.2, 4.6], cam2: [0.7, 2.0, 4.0], look: [0.5, 1.6, 1.2], fov: 46, shadow: 8, focus: [0.5, 1.6, 1.5] });
    sh(L(8), L(9), { cut: true, cam: [2.8, 2.6, 4.6], cam2: [3.6, 3.4, 5.2], look: [1.5, 2.4, -0.6], look2: [3, 3, -0.4], fov: 48, shadow: 8, focus: [1.5, 2.2, -0.6] });
    sh(L(9), L(10), { hallCut: true, cut: true, cam: [9.4, 5.0, 7.4], cam2: [10.2, 4.6, 6.8], look: [9.6, 1.4, 0], fov: 50, shadow: 12, focus: [9.6, 1.4, 0] });
    sh(L(10), L(11), { hallCut: true, cam: [6, 3.0, 24], cam2: [8, 4.0, 26], look: [20, 6.5, 0], fov: 52, shadow: 30, focus: [20, 5, 0] });
    sh(L(11), L(12), { cut: true, cam: [-7, 5.5, 11], cam2: [-8, 6.5, 12.5], look: [0.5, 3, 0], fov: 48, shadow: 16, focus: [0, 3, 0] });
    sh(L(12), C.DUR + 1, { cam: [11, 9, 44], cam2: [11, 11, 50], look: [11, 6, 0], fov: 50, shadow: 40, focus: [12, 3, 0], robot: { at: [-4.4, 0, 6.4], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['electricity', 0, 'POWER DAY + NIGHT', 'n'], ['coal', 0, 'NO COAL', 'ok'], ['pellets', 1, 'URANIUM PELLETS', 'n'], ['rods', 1, 'FUEL RODS', 'n'], ['splits', 2, 'ATOM SPLITS → HEAT', 'n'], ['neutrons', 2, 'NEUTRONS', 'n'],
    ['chain', 3, 'CHAIN REACTION', 'ok'], ['overheat', 4, 'TOO FAST = OVERHEAT', 'p'], ['control', 5, 'CONTROL RODS', 'ok'], ['slows', 5, 'REACTION SLOWS', 'ok'], ['water', 6, 'WATER CARRIES HEAT', 'n'], ['pressure', 7, 'HIGH PRESSURE: NO BOILING', 'n'],
    ['second', 8, 'SECOND LOOP → STEAM', 'ok'], ['turbine', 9, 'TURBINE', 'n'], ['generator', 9, 'GENERATOR', 'ok'], ['towers', 10, 'COOLING TOWERS', 'n'], ['dome', 11, 'STEEL + CONCRETE DOME', 'ok'], ['nuclear', 12, 'NUCLEAR POWER PLANT', 'ok']],
  pins: [['REACTOR DOME', [0, 7.2, 0]], ['TURBINE HALL', [10, 4.6, 0]], ['COOLING TOWERS', [22, 10.6, 0]]],
}, AS);
