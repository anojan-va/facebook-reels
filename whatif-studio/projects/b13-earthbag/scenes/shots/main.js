// Earthbag dome house — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['dry_ground_01', 'dry_ground_rocks', 'clay_plaster', 'damaged_plaster', 'corrugated_iron_02', 'brown_planks_05'],
  mod: ['rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'wooden_bucket_02', 'plastic_jerrycan', 'wooden_crate_01'] });
const R0 = 2.2, H = 3.0, BH = 0.135, DOOR = 0.36, DOORH = 1.75, RU = [5.6, 0, -3.4], HEAP = [2.9, 0, 1.8];
const ROWS = []; for (let i = 0; ; i++) { const y = i * BH, r = R0 * Math.sqrt(Math.max(0, 1 - (y / H) ** 2)); if (r < 0.5) break; ROWS.push({ y, r }); }

reel({
  env: { hdri: 'goegap' }, ground: { tex: 'dry_ground_01', rep: 2.2 },
  build(W, C) {
    const r = rngf(3);
    // ---- flood ruins ----
    const pl = W.pbr('damaged_plaster', { rep: 0.8, tint: '#cdb89a' });
    const wall = (w, h, x, z, ry, tilt) => { const b = W.box(w, h, 0.18, pl, 0, h / 2, 0, 0.02); const g = new THREE.Group(); g.add(b); g.position.set(RU[0] + x, 0, RU[2] + z); g.rotation.set(tilt, ry, 0); W.add(g); return g; };
    wall(2.6, 1.3, 0, -1.2, 0, 0.05); wall(1.4, 0.8, -1.4, 0.1, Math.PI / 2, -0.1); wall(1.1, 0.5, 1.3, 0.3, Math.PI / 2 + 0.2, 0.3); wall(1.8, 0.25, 0.2, 1.2, 0.1, 1.45);
    const sheet = W.box(2.2, 0.03, 1.4, W.pbr('corrugated_iron_02', { rep: 1, metal: 1, tint: '#9c7a5a' }), RU[0] - 0.2, 0.35, RU[2], 0.005); sheet.rotation.set(0.25, 0.4, 0.15); W.add(sheet);
    for (let i = 0; i < 7; i++) { const p = W.box(1.2 + r() * 0.8, 0.04, 0.14, W.mat.woodDark, RU[0] + (r() - 0.5) * 3, 0.03 + r() * 0.1, RU[2] + 0.6 + (r() - 0.5) * 2, 0.004); p.rotation.set((r() - 0.5) * 0.3, r() * 3, (r() - 0.5) * 0.2); W.add(p); }
    const mud = W.pool(3.4, 2.4, '#5a4a36', 0.94, 1.5); mud.material.envMapIntensity = 0.3; mud.material.roughness = 0.3; mud.position.set(RU[0] + 0.4, 0.02, RU[2] + 1.6); W.add(mud);
    W.place('plastic_jerrycan', RU[0] + 1.6, RU[2] + 1.0, 1, 1.2); W.place('wooden_crate_01', RU[0] - 1.6, RU[2] + 1.4, 0.8, 0.5, 0); W.place('shrub_03', -5, -4, 1.3, 0.2); W.place('shrub_04', 6, 4.5, 1.2, 1.4); W.place('rock_07', -4, 3.5, 0.9, 0.6);
    // ---- expensive wood stack, free soil heap, the bag being filled ----
    W.planks = W.group(); for (let i = 0; i < 6; i++) W.planks.add(W.box(2.0, 0.05, 0.2, W.pbr('brown_planks_05', { rep: 0.5 }), 4.2, 0.03 + i * 0.05, 2.7 + (i % 2) * 0.03, 0.004));
    const hg = new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (r() - 0.5) * 0.1; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } hg.computeVertexNormals(); } metreUV(hg);
    W.heap = new THREE.Mesh(hg, W.pbr('dry_ground_rocks', { rep: 0.7, tint: '#8a6a4a' })); W.heap.scale.set(1.0, 0.55, 0.85); W.heap.position.set(...HEAP); W.heap.castShadow = W.heap.receiveShadow = true; W.add(W.heap);
    // woven polypropylene bag material
    const wc = document.createElement('canvas'); wc.width = wc.height = 256; { const g = wc.getContext('2d'); g.fillStyle = '#c9b48e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 4) { g.fillStyle = `rgba(255,255,255,${0.10 + (i % 8 ? 0.05 : 0)})`; g.fillRect(i, 0, 2, 256); g.fillStyle = 'rgba(60,40,20,0.12)'; g.fillRect(0, i, 256, 2); } for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(90,60,30,${Math.random() * 0.12})`; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 10, 0, 7); g.fill(); } }
    const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(2, 1);
    W.bagM = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.85, normalMap: W.rip, normalScale: new THREE.Vector2(0.4, 0.4) });
    const bg = new THREE.BoxGeometry(0.52, BH * 1.22, 0.34, 8, 3, 5); { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.25, z = p.getZ(i) / 0.17, y = p.getY(i); const k = (1 - 0.35 * Math.abs(x) ** 4) * (1 - 0.25 * Math.abs(z) ** 4); p.setY(i, y * Math.max(0.25, k)); p.setX(i, p.getX(i) * (1 - 0.08 * Math.abs(y / (BH * 0.55)) ** 2)); } bg.computeVertexNormals(); }
    W.bagG = bg;
    W.fillBag = new THREE.Mesh(bg, W.bagM); W.fillBag.rotation.z = Math.PI / 2; W.fillBag.castShadow = true; W.fillBag.position.set(2.2, 0.25, 2.3); W.add(W.fillBag);
    // ---- the dome: one instance per bag, rows corbel inward ----
    const list = []; ROWS.forEach((R, i) => { const n = Math.max(5, Math.floor(2 * Math.PI * R.r / 0.47)), off = (i % 2) * 0.5; for (let k = 0; k < n; k++) { let a = (k + off) / n * Math.PI * 2; if (a > Math.PI) a -= Math.PI * 2; const door = R.y < DOORH && Math.abs(a) < DOOR; if (door) continue; list.push({ i, a, r: R.r, y: R.y + BH / 2, over: R.y >= DOORH && Math.abs(a) < DOOR + 0.1 }); } });
    W.bags = list; W.bagI = new THREE.InstancedMesh(bg, W.bagM, list.length); W.bagI.castShadow = W.bagI.receiveShadow = true; W.bagI.frustumCulled = false; W.add(W.bagI);
    { const c = new THREE.Color(); list.forEach((b, j) => W.bagI.setColorAt(j, c.setScalar(0.85 + r() * 0.15))); }
    W.cap = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), W.bagM); W.cap.scale.y = 0.4; W.cap.position.y = ROWS.length * BH; W.cap.castShadow = true; W.add(W.cap);
    // barbed wire: two strands on top of each row, with barbs
    W.wires = ROWS.map((R, i) => { const g = new THREE.Group(); for (const dr of [-0.08, 0.08]) { const m = new THREE.Mesh(new THREE.TorusGeometry(R.r + dr, 0.004, 4, 160), W.mat.galv); m.rotation.x = Math.PI / 2; m.position.y = R.y + BH * 1.02; g.add(m); for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, bb = W.box(0.025, 0.004, 0.004, W.mat.galv, Math.sin(a) * (R.r + dr), R.y + BH * 1.02, Math.cos(a) * (R.r + dr), 0); bb.rotation.set(0.5, a, 0.7); g.add(bb); } } W.add(g); return g; });
    // door frame
    W.frame = W.group(W.box(0.1, DOORH, 0.32, W.mat.wood, -0.72, DOORH / 2, R0 - 0.02, 0.01), W.box(0.1, DOORH, 0.32, W.mat.wood, 0.72, DOORH / 2, R0 - 0.02, 0.01), W.box(1.6, 0.12, 0.36, W.mat.wood, 0, DOORH + 0.06, R0 - 0.06, 0.01));
    W.ghost = W.group(); for (let k = -2; k <= 2; k++) { const m = new THREE.Mesh(bg, W.bagM); const a = k * 0.17; m.position.set(Math.sin(a) * (R0 - 0.2), DOORH + 0.07, Math.cos(a) * (R0 - 0.2)); m.rotation.y = a; m.castShadow = true; W.ghost.add(m); }
    // plaster shell in horizontal bands (door hole kept open)
    const plM = W.pbr('clay_plaster', { rep: 1.2, tint: '#d8b994' }); plM.side = THREE.DoubleSide;
    W.bands = ROWS.map((R, i) => { const P0 = i ? ROWS[i - 1] : null; const pts = [P0 ? new THREE.Vector2(P0.r + 0.24, P0.y + BH * 1.12) : new THREE.Vector2(R.r + 0.24, 0), new THREE.Vector2(R.r + 0.24, R.y + BH * 1.12)]; const door = R.y < DOORH; const g = new THREE.LatheGeometry(pts, 96, door ? DOOR : 0, door ? Math.PI * 2 - DOOR * 2 : Math.PI * 2); metreUV(g); const m = new THREE.Mesh(g, plM); m.castShadow = m.receiveShadow = true; W.add(m); return m; });
    W.plCap = new THREE.Mesh(new THREE.SphereGeometry(0.66, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), plM); W.plCap.scale.y = 0.42; W.plCap.position.y = ROWS.length * BH + 0.02; W.plCap.scale.x = W.plCap.scale.z = (ROWS[ROWS.length - 1].r + 0.24) / 0.66; W.add(W.plCap);
    W.reveal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.5), plM); W.reveal.position.set(0, DOORH + 0.15, R0 + 0.1); W.add(W.reveal);
    // inside light at night, heat flows by day
    W.inLight = new THREE.PointLight(0xffb060, 0, 7, 2); W.inLight.position.set(0, 1.1, 0.4); W.add(W.inLight);
    W.doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.34, DOORH - 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 0.48, 0.2) })); W.doorGlow.position.set(0, DOORH / 2, R0 - 1.4); W.doorGlow.userData.noAO = true; W.add(W.doorGlow);
    W.heat = [...Array(6)].map((_, i) => { const a = -0.9 + i * 0.36, p = [Math.sin(a) * 2.6, 2.2 + (i % 2) * 0.4, Math.cos(a) * 2.6]; return W.add(W.flow([[p[0] * 2.2, p[1] + 3.0, p[2] * 2.2], [p[0] * 1.5, p[1] + 1.4, p[2] * 1.5], p], '#ff8a3a', 0.014, 4)); });
    W.rays = [...Array(6)].map((_, i) => { const a = -0.8 + i * 0.32, p = [Math.sin(a) * 2.1, 1.0 + (i % 3) * 0.5, Math.cos(a) * 2.1]; return W.add(W.flow([[p[0] * 3, p[1] + 4.5, p[2] * 3], [p[0] * 1.6, p[1] + 1.6, p[2] * 1.6], p], '#ffe07a', 0.007, 4)); });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, night = !!s.night, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    // fill bag
    W.fillBag.visible = t > LS[2] - 0.3 && t < LS[3]; W.fillBag.scale.set(Math.max(0.05, sm(pr(t, Wt('fills', 2), LS[3] - 0.5))), 1, 1);
    W.heap.scale.y = 0.55 * (1 - 0.35 * sm(pr(t, LS[2], LS[9])));
    // when each row appears
    const NB = ROWS.filter(R => R.y < DOORH).length, rowT = i => i < 2 ? lerp(Wt('lays', 3), LS[4] - 0.8, i / 2) : i < 4 ? lerp(Wt('row', 5), LS[6] - 0.6, (i - 2) / 2) : ROWS[i].y < DOORH ? lerp(LS[6], LS[7] - 0.4, (i - 4) / Math.max(1, NB - 4)) : lerp(Wt('arches', 8), LS[9] - 0.4, (i - NB) / Math.max(1, ROWS.length - NB));
    const tamp = i => i < 2 ? 1.25 - 0.25 * sm(pr(t, Wt('tamps', 3) + i * 0.6, Wt('tamps', 3) + i * 0.6 + 0.8)) : 1;
    const slideK = sm(pr(t, Wt('slide', 4), Wt('slide', 4) + 1.2)) * (1 - sm(pr(t, LS[5], LS[5] + 0.5)));
    const fade = sm(pr(t, Wt('destroy', 9) - 0.5, LS[10]));
    W.bags.forEach((b, j) => { const t0 = rowT(b.i), k = eo(pr(t, t0 + (b.a + Math.PI) / (2 * Math.PI) * 0.6, t0 + (b.a + Math.PI) / (2 * Math.PI) * 0.6 + 0.35));
      let x = Math.sin(b.a) * b.r, z = Math.cos(b.a) * b.r, y = b.y + (1 - k) * 0.6; if (b.i === 1 && Math.abs(b.a + 2.6) < 0.12 && slideK > 0) { x += Math.sin(b.a) * slideK * 0.22; z += Math.cos(b.a) * slideK * 0.22; y -= slideK * 0.04; }
      q.setFromEuler(new THREE.Euler(0, b.a, 0)); sc.set(1, k > 0 ? tamp(b.i) : 0.001, 1); if (k <= 0) sc.setScalar(0.001); m4.compose(v.set(x, y, z), q, sc); W.bagI.setMatrixAt(j, m4); });
    W.bagI.instanceMatrix.needsUpdate = true; W.bagM.color.setScalar(1 + fade * 0.25);
    W.cap.visible = t > LS[9] - 0.4;
    W.wires.forEach((g, i) => { g.visible = t > Math.max(Wt('barbed', 5), rowT(Math.min(i + 1, ROWS.length - 1)) - 0.2) && i < ROWS.length - 2; });
    W.frame.visible = t > Wt('frame', 8) - 0.4; W.frame.position.y = (1 - eo(pr(t, Wt('frame', 8) - 0.4, Wt('frame', 8) + 0.3))) * 0.8;
    const g = t > LS[7] - 0.2 && t < LS[8]; W.ghost.visible = g; W.ghost.children.forEach((m, k) => { const d = sm(pr(t, Wt('collapse', 7) - 0.3 + Math.abs(k - 2) * 0.12, Wt('collapse', 7) + 0.6)); m.position.y = DOORH + 0.07 - d * (DOORH - 0.1) * (1 - Math.abs(k - 2) * 0.2); m.rotation.z = d * (k - 2) * 0.5; });
    // plaster bands rise
    const pT = i => lerp(Wt('covers', 10), LS[11] - 0.4, i / ROWS.length); W.bands.forEach((m, i) => { m.visible = t > pT(i); }); W.plCap.visible = W.reveal.visible = t > pT(ROWS.length - 1);
    W.rays.forEach(f => { f.visible = t > LS[9] && t < LS[10] + 0.5; f.userData.speed = 1.2; }); W.heat.forEach(f => { f.visible = t > Wt('cool', 11) - 0.3 && !night && t < LS[12]; f.userData.speed = 1.2; });
    W.inLight.intensity = night ? 6 : 0; W.doorGlow.visible = night;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = [0, 1.0, 0];
    sh(0, L(1), { cam: [9.0, 1.7, 1.2], cam2: [8.4, 1.5, 0.6], look: [RU[0] - 0.4, 0.5, RU[2] + 0.4], fov: 42, shadow: 6, focus: RU, robot: { at: [4.0, 0, -1.0], ry: 0.4, anim: 'Idle', seq: [[2.4, 'No']] } });
    sh(L(1), L(2), { cam: [5.4, 1.3, 5.2], cam2: [5.0, 1.2, 4.7], look: [3.2, 0.4, 2.0], fov: 42, shadow: 4, focus: [3.4, 0.3, 2.2] });
    sh(L(2), L(3), { cam: [3.9, 1.1, 4.0], cam2: [3.6, 1.0, 3.6], look: [2.3, 0.35, 2.1], fov: 40, shadow: 3, focus: [2.3, 0.3, 2.2], robot: { at: [1.4, 0, 2.7], ry: 1.9, anim: 'Idle', seq: [[0.6, 'Yes']] } });
    sh(L(3), L(4), { cam: [2.9, 1.5, -4.0], cam2: [2.6, 1.3, -3.7], look: [0.4, 0.2, -2.2], fov: 42, shadow: 4, focus: [0.4, 0.2, -2.2], robot: { at: [-0.9, 0, -2.9], ry: 0.3, anim: 'Idle', seq: [[0.6, 'Punch'], [2.0, 'Punch']] } });
    sh(L(4), L(5), { cam: [-0.4, 0.75, -3.6], cam2: [-0.6, 0.7, -3.4], look: [-1.1, 0.25, -1.9], fov: 38, shadow: 3, focus: [-1.1, 0.2, -1.9] });
    sh(L(5), L(6), { cam: [1.3, 0.95, -3.2], cam2: [1.1, 0.85, -3.0], look: [0.4, 0.4, -2.1], fov: 38, shadow: 3, focus: [0.4, 0.4, -2.1], robot: { at: [2.4, 0, -1.9], ry: -1.8, anim: 'Idle', seq: [[3.0, 'Yes']] } });
    sh(L(6), L(7), { cam: [5.8, 2.8, 6.4], cam2: [6.4, 3.6, 7.0], look: [0, 1.0, 0], fov: 44, shadow: 7, focus: D });
    sh(L(7), L(8), { cam: [0.9, 1.5, 5.4], cam2: [0.6, 1.4, 4.9], look: [0, 1.3, 2.0], fov: 42, shadow: 4, focus: [0, 1.2, 2.1] });
    sh(L(8), L(9), { cam: [1.8, 2.3, 6.2], cam2: [1.3, 2.7, 5.6], look: [0, 1.7, 1.4], fov: 44, shadow: 5, focus: [0, 1.6, 1.5], robot: { at: [-1.4, 0, 3.0], ry: 2.6, anim: 'Idle' } });
    sh(L(9), L(10), { cam: [4.8, 1.5, 4.6], cam2: [4.4, 1.6, 4.2], look: [0, 1.3, 0], fov: 44, shadow: 6, focus: D });
    sh(L(10), L(11), { cam: [5.8, 2.6, 5.8], cam2: [5.2, 2.4, 5.4], look: [0, 1.2, 0], fov: 44, shadow: 7, focus: D, robot: { at: [2.9, 0, 1.4], ry: -1.6, anim: 'Idle', seq: [[1.4, 'Yes']] } });
    sh(L(11), Wt('warm', 11) - 0.3, { cam: [5.8, 2.2, 6.4], look: [0, 1.4, 0], fov: 44, shadow: 7, focus: D });
    sh(Wt('warm', 11) - 0.3, L(12), { night: true, cam: [3.4, 1.4, 6.6], cam2: [3.0, 1.3, 6.0], look: [0, 1.1, 1.0], fov: 42, shadow: 6, focus: [0, 1, 2] });
    sh(L(12), L(13), { cam: [3.8, 1.4, 6.4], cam2: [3.4, 1.3, 5.8], look: [0, 1.3, 0.5], fov: 44, shadow: 6, focus: [0, 1, 1.5], robot: { at: [-1.7, 0, 3.0], ry: 0.6, anim: 'Idle', seq: [[2.0, 'ThumbsUp']] } });
    sh(L(13), C.DUR + 1, { cam: [6.0, 2.4, 8.0], cam2: [8.2, 4.2, 10.6], look: [0, 1.3, 0], fov: 46, shadow: 9, focus: D, robot: { at: [1.8, 0, 3.4], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['floods', 0, 'FLOODS', 'p'], ['money', 0, 'ALMOST NO MONEY', 'p'], ['expensive', 1, 'WOOD = EXPENSIVE', 'p'], ['free', 1, 'SOIL = FREE', 'ok'], ['bags', 2, 'BAGS OF DAMP SOIL', 'n'], ['circle', 3, 'LAID IN A CIRCLE', 'n'], ['tamps', 3, 'TAMPED HARD', 'n'],
    ['slide', 4, 'BAGS SLIDE', 'p'], ['barbed', 5, 'BARBED WIRE', 'n'], ['velcro', 5, 'GRIPS LIKE VELCRO', 'ok'], ['inward', 6, 'LEANS INWARD', 'n'], ['dome', 6, 'DOME', 'ok'], ['collapse', 7, 'DOORWAY COLLAPSES', 'p'], ['frame', 8, 'DOOR FRAME', 'n'],
    ['destroy', 9, 'SUN DAMAGE', 'p'], ['plaster', 10, 'THICK PLASTER', 'n'], ['cool', 11, 'COOL BY DAY', 'ok'], ['warm', 11, 'WARM AT NIGHT', 'ok'], ['dirt', 12, 'BUILT FROM DIRT', 'ok'], ['earthbag', 13, 'EARTHBAG HOUSE', 'ok']],
  pins: [['PLASTER DOME', [0, 3.3, 0]], ['DOOR FRAME', [0.9, 1.9, R0 + 0.1]], ['SOIL BAGS INSIDE', [-1.9, 1.0, 1.0]]],
}, AS);
