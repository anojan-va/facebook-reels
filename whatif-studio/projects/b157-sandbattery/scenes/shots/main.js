// Sand battery (1 unit = 1 m). Steel silo R=2, H=7 at origin, insulation R=2.4. X-ray: sand fill (grows line 4, glows lines 6-8), 6 pipes + manifolds, 3 heater rods.
// Heat exchanger at x=4.5 with duct from silo top; hot-water flows to homes at x 14..30 (line 10). Solar field (-x) + wind turbines (far -z) feed power flows (line 6).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'alps_field'], tex: ['dry_ground_rocks', 'dirty_concrete', 'brick_wall_02'], mod: ['shrub_03', 'shrub_04'] });
const SR = 2, SH = 7, IR = 2.4, XE = 4.5;
const orient = (m, A, B) => { m.position.copy(A).lerp(B, 0.5); m.scale.set(1, Math.max(0.01, A.distanceTo(B)), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 60, radius: 330, tint: '#8a9068' },
  build(W) {
    const r = rngf(157), steel = M(0x9aa0a6, 0.4, 0.8), pipeM = M(0x8a8e92, 0.35, 0.85);
    const rod = (A, B, rad, mat, parent = W) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 1, 12), mat); orient(m, A, B); m.castShadow = true; parent.add(m); return m; };
    W.add(W.box(9, 0.2, 7, W.pbr('dirty_concrete', { rep: 2 }), 1.8, 0.1, 0, 0.02));
    // homes
    W.homes = [[15, 4], [21, 6], [27, 3], [16, -5], [23, -4], [29, -6]].map(([x, z], k) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = (r() - 0.5) * 0.3; W.add(g); const col = [0xe8e0d0, 0xc8b090, 0xd8c8b8, 0xb8c0c8, 0xe0d0b0, 0xc8a890][k]; g.add(W.box(5, 3, 4.5, M(col, 0.8), 0, 1.5, 0, 0.03));
      const sh = new THREE.Shape(); sh.moveTo(-2.7, 0); sh.lineTo(2.7, 0); sh.lineTo(0, 1.8); sh.closePath(); const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4.9, bevelEnabled: false }), M(0x7a3a2a, 0.7)); rf.position.set(0, 3, -2.45); g.add(rf);
      [-1.4, 1.4].forEach(wx => g.add(W.box(0.9, 0.9, 0.05, M(0x304048, 0.2, 0.5), wx, 1.7, 2.27, 0.005))); g.add(W.box(0.9, 1.9, 0.05, M(0x5a3a2a, 0.6), 0, 0.95, 2.27, 0.005)); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); return g; });
    for (let i = 0; i < 18; i++) W.place(i % 2 ? 'shrub_03' : 'shrub_04', 12 + r() * 22, -12 + r() * 24, 1 + r(), r() * 6);
    // solar field
    W.solar = []; for (let row = 0; row < 4; row++) for (let k = 0; k < 8; k++) { const p = W.box(1.8, 0.05, 1.1, M(0x1a2a4a, 0.25, 0.6), -26 + k * 2, 1.1, -10 + row * 3, 0.01); p.rotation.x = -0.5; W.add(p); W.add(W.cyl(0.04, 0.04, 1.1, steel, -26 + k * 2, 0.55, -10 + row * 3, 6)); W.solar.push(p); }
    // turbines
    W.rot = [[-40, -45], [-22, -55], [-5, -60]].map(([x, z]) => { W.add(W.cyl(0.35, 0.7, 30, M(0xeeeeee, 0.5), x, 15, z, 14)); W.add(W.box(1.2, 1.2, 3, M(0xeeeeee, 0.5), x, 30.3, z, 0.1)); const g = new THREE.Group(); g.position.set(x, 30.3, z + 1.7); W.add(g); g.add(W.sph(0.5, M(0xeeeeee, 0.5), 0, 0, 0, 12)); for (let b = 0; b < 3; b++) { const bl = W.box(0.6, 12, 0.15, M(0xf2f2f2, 0.5), 0, 6, 0, 0.05); const h = new THREE.Group(); h.rotation.z = b * 2.094; h.add(bl); g.add(h); } return g; });
    // silo
    W.silo = new THREE.Group(); W.add(W.silo); W.steel = W.cyl(SR, SR, SH, steel, 0, SH / 2 + 0.2, 0, 48); W.silo.add(W.steel);
    for (let k = 1; k < 7; k++) { const tr = new THREE.Mesh(new THREE.TorusGeometry(SR + 0.02, 0.04, 6, 64), steel); tr.position.y = 0.2 + k; W.silo.add(tr); }
    W.silo.children.forEach(o => { if (o.geometry?.type === 'TorusGeometry') o.rotation.x = Math.PI / 2; });
    const cladT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); for (let x = 0; x < 256; x++) { const v = 200 + 30 * Math.sin(x / 4); g.fillStyle = `rgb(${v},${v + 4},${v + 6})`; g.fillRect(x, 0, 1, 64); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    W.ins = W.add(new THREE.Mesh(new THREE.CylinderGeometry(IR, IR, SH + 0.5, 64), new THREE.MeshStandardMaterial({ map: cladT, roughness: 0.45, metalness: 0.5 }))); W.ins.position.y = (SH + 0.5) / 2 + 0.2; W.ins.castShadow = true;
    W.cap = W.add(new THREE.Mesh(new THREE.ConeGeometry(IR + 0.1, 0.8, 64), M(0xb8bcc0, 0.4, 0.6))); W.cap.position.y = SH + 1.1;
    W.ghostI = W.add(new THREE.Mesh(new THREE.CylinderGeometry(IR, IR, SH + 0.5, 48, 1, true), seeThrough(0xe8eef2, 0.16))); W.ghostI.position.y = W.ins.position.y;
    W.ghostS = W.add(new THREE.Mesh(new THREE.CylinderGeometry(SR, SR, SH, 48, 1, true), seeThrough(0x9aa0a6, 0.14))); W.ghostS.position.y = SH / 2 + 0.2;
    // sand
    const sandT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), rr = rngf(3); g.fillStyle = '#d8b880'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 2500; i++) { g.fillStyle = ['#b89860', '#e8d0a0', '#c8a870'][i % 3]; g.fillRect(rr() * 128, rr() * 128, 1.5, 1.5); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    W.sandM = new THREE.MeshStandardMaterial({ map: sandT, roughness: 1, emissive: 0xff4a10, emissiveIntensity: 0, transparent: true, opacity: 0.62, depthWrite: false }); W.sand = W.add(new THREE.Mesh(new THREE.CylinderGeometry(SR - 0.08, SR - 0.08, 1, 48), W.sandM));
    // pipes + heaters inside
    W.pipes = new THREE.Group(); W.add(W.pipes); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; rod(V(Math.cos(a), 0.5, Math.sin(a)), V(Math.cos(a), SH - 0.3, Math.sin(a)), 0.09, pipeM, W.pipes); }
    [0.5, SH - 0.3].forEach(y => { const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.1, 8, 40), pipeM); t.rotation.x = Math.PI / 2; t.position.y = y; W.pipes.add(t); });
    W.heatOff = M(0x6a4a3a, 0.5, 0.5); W.heatOn = glow(0xff6a20, 2.5); W.heaters = [0, 2.094, 4.189].map(a => rod(V(0.45 * Math.cos(a), 0.8, 0.45 * Math.sin(a)), V(0.45 * Math.cos(a), SH - 0.8, 0.45 * Math.sin(a)), 0.07, W.heatOff));
    W.xray = [W.ghostI, W.ghostS, W.sand, W.pipes, ...W.heaters];
    // exchanger + duct
    W.hx = new THREE.Group(); W.add(W.hx); W.hx.add(W.box(1.8, 2.6, 1.8, M(0x5a7a8a, 0.5, 0.5), XE, 1.5, 0, 0.05)); W.hx.add(W.box(1.9, 0.15, 1.9, M(0x3a4a52, 0.5, 0.5), XE, 2.85, 0, 0.02));
    rod(V(IR - 0.1, SH - 0.3, 0), V(XE, SH - 0.3, 0), 0.28, pipeM, W.hx); rod(V(XE, SH - 0.3, 0), V(XE, 2.8, 0), 0.28, pipeM, W.hx); rod(V(XE - 0.9, 0.7, 0), V(IR - 0.1, 0.7, 0), 0.22, pipeM, W.hx);
    rod(V(XE + 0.9, 0.5, 0.4), V(13, 0.5, 0.4), 0.14, M(0xb84a2a, 0.5, 0.3), W.hx); rod(V(XE + 0.9, 0.5, -0.4), V(13, 0.5, -0.4), 0.14, M(0x2a5ab8, 0.5, 0.3), W.hx);
    W.hx.traverse(o => { if (o.isMesh) o.castShadow = true; });
    // conveyor for sand
    W.conv = new THREE.Group(); W.add(W.conv); const cA = V(12, 0.6, 4), cB = V(0.8, SH + 1.5, 0.6); const belt = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.12), M(0x3a3a3a, 0.7)); orient(belt, cA, cB); W.conv.add(belt); for (let k = 0; k <= 4; k++) { const p = cA.clone().lerp(cB, k / 4); if (p.y > 0.8) W.conv.add(W.cyl(0.06, 0.06, p.y, steel, p.x, p.y / 2, p.z, 6)); }
    W.sandFlow = W.add(W.flow([[12, 0.75, 4], [6.4, 4.2, 2.3], [0.8, SH + 1.65, 0.6], [0.5, SH + 0.5, 0.4], [0.2, 2, 0.1]], '#e0c080', 0.14, 3));
    // flows
    W.power = [[[-18, 0.3, -5], [-9, 0.3, -2], [-2.6, 0.3, 0]], [[-22, 0.3, -42], [-10, 0.3, -18], [-2, 0.3, -2.4]]].map(p => W.add(W.flow(p, '#ffe04a', 0.12, 3)));
    W.hold = [...Array(8)].map((_, k) => { const a = k / 8 * 6.283, y = 2 + (k % 3) * 1.5; return W.add(W.flow([[0, y, 0], [2.15 * Math.cos(a), y, 2.15 * Math.sin(a)], [1.1 * Math.cos(a), y + 0.4, 1.1 * Math.sin(a)]], '#ff7a2a', 0.07, 2)); });
    W.air = [...Array(6)].map((_, k) => { const a = k / 6 * 6.283; return W.add(W.flow([[IR - 0.1, 0.7, 0], [Math.cos(a), 0.6, Math.sin(a)], [Math.cos(a), SH - 0.4, Math.sin(a)], [IR - 0.1, SH - 0.3, 0], [XE, SH - 0.3, 0], [XE, 2.9, 0]], '#ff8a3a', 0.08, 4)); });
    W.water = W.homes.map(h => { const p = h.position; return W.add(W.flow([[XE + 0.9, 0.55, 0.4], [12, 0.55, 0.4], [p.x - 2.5, 0.55, p.z * 0.6], [p.x, 0.55, p.z]], '#ff5a3a', 0.11, 4)); });
    W.cold = W.add(W.flow([[13, 0.55, -0.4], [XE + 0.9, 0.55, -0.4]], '#3a8aff', 0.11, 2));
    W.steam = W.smoke(XE, 3.1, 0, 0.35, 10, 0xf0f0f0, 4); W.add(W.steam);
  },
  update(W, C, t) {
    const { LS } = C, xr = !!W.shot?.xray;
    if (W.shot?.winter) W.sun.intensity = 0.9;
    W.rot.forEach((g, k) => g.rotation.z = t * 0.9 + k);
    const tk = sm(pr(t, LS[3] + 0.1, LS[3] + 1.8)); W.silo.visible = tk > 0.01 && !xr; W.silo.scale.y = Math.max(0.01, tk);
    const ik = sm(pr(t, LS[3] + 2.0, LS[4] - 0.2)); [W.ins, W.cap].forEach(m => m.visible = ik > 0.01 && !xr); W.ins.scale.y = Math.max(0.01, ik); W.ins.position.y = (SH + 0.5) / 2 * ik + 0.2; W.cap.position.y = lerp(0.8, SH + 1.1, ik);
    W.ghostI.visible = xr; W.ghostS.visible = xr;
    const fill = sm(pr(t, LS[4] + 0.2, LS[5] - 0.2)), hS = Math.max(0.02, fill * (SH - 0.6)); W.sand.visible = xr && fill > 0.01; W.sand.scale.y = hS; W.sand.position.y = 0.25 + hS / 2;
    W.conv.visible = t > LS[4] - 0.2 && t < LS[6]; W.sandFlow.visible = t > LS[4] && t < LS[5] - 0.2; W.sandFlow.userData.speed = 1.6;
    W.pipes.visible = xr && t > LS[5] + 0.3;
    const heat = sm(pr(t, LS[6] + 0.5, LS[8])), heating = t > LS[6] + 0.3 && t < LS[8]; W.heaters.forEach((m, k) => { m.visible = xr && t > LS[5] + 1.2 + k * 0.3; m.material = heating ? W.heatOn : W.heatOff; });
    const cool = 1 - 0.35 * sm(pr(t, LS[9] + 0.5, LS[11])); W.sandM.emissiveIntensity = 2.4 * heat * cool; W.sandM.color.setRGB(lerp(1, 0.7, heat * cool), lerp(1, 0.25, heat * cool), lerp(1, 0.1, heat * cool));
    W.hx.visible = t > LS[5];
    W.power.forEach(f => { f.visible = t > LS[6] && t < LS[7]; f.userData.speed = 2; });
    W.hold.forEach(f => { f.visible = xr && t > LS[8] && t < LS[9]; f.userData.speed = 1.2; });
    W.air.forEach(f => { f.visible = xr && t > LS[9] + 0.3 && t < LS[10]; f.userData.speed = 1.5; });
    const wOn = t > LS[10] + 0.2; W.water.forEach(f => { f.visible = wOn; f.userData.speed = 1.6; }); W.cold.visible = wOn; W.cold.userData.speed = 1.6; W.steam.userData.update(t, t > LS[10] ? 1 : 0, 1);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [4, 1.6, 14], l0 = [-2, 2, 0], a0 = inView(c0, l0, 3.8, 0, 0.45);
    sh(0, L(1), { cam: c0, cam2: [4.4, 1.65, 14.5], look: l0, fov: 60, shadow: 30, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [20, 3, 22], cam2: [19, 3.2, 21], look: [22, 2, 2], fov: 58, shadow: 30, winter: true, wx: 'drizzle' });
    const c2 = [a0[0] + 1.8, 1.5, a0[2] + 3];
    sh(L(2), L(3), { cam: c2, cam2: [c2[0] + 0.2, 1.5, c2[2] + 0.3], look: [a0[0], 0.9, a0[2]], fov: 56, shadow: 15, focus: a0, robot: { at: a0, ry: face(a0, c2), anim: 'Idle', seq: [[0.3, 'Yes']] } });
    sh(L(3), L(4), { cam: [10, 4, 16], cam2: [11, 4.5, 17], look: [0, 3.8, 0], fov: 58, shadow: 25 });
    sh(L(4), L(5), { cam: [9, 5, 13], cam2: [8.5, 5.2, 12.5], look: [2, 4, 0], fov: 58, shadow: 20, xray: true });
    sh(L(5), L(6), { cam: [5, 5.5, 8], cam2: [4.6, 5.3, 7.5], look: [0, 3.5, 0], fov: 58, shadow: 15, xray: true });
    sh(L(6), L(7), { cam: [8, 10, 24], cam2: [7, 10.5, 24.5], look: [-8, 1, -8], fov: 60, shadow: 40 });
    sh(L(7), L(8), { cam: [6.5, 4.2, 9.5], cam2: [6.2, 4.1, 9.1], look: [0, 3.5, 0], fov: 58, shadow: 15, xray: true });
    sh(L(8), L(9), { cam: [6.5, 5, 9], cam2: [6.2, 5.2, 8.6], look: [0, 4, 0], fov: 58, shadow: 15, xray: true });
    sh(L(9), L(10), { cam: [8, 4.5, 12], cam2: [7.6, 4.6, 11.5], look: [2.2, 4, 0], fov: 58, shadow: 15, xray: true });
    sh(L(10), L(11), { cam: [10, 11, 24], cam2: [11, 11.5, 24.5], look: [15, 0, 0], fov: 60, shadow: 40 });
    sh(L(11), L(12), { cam: [-12, 7, 32], cam2: [-11, 7.2, 31], look: [10, 3, 0], fov: 60, shadow: 40, winter: true, wx: 'drizzle' });
    const cF = [5, 1.6, 12], lF = [0, 2.8, 0], aF = inView(cF, lF, 4.2, 0, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [5.4, 1.65, 12.5], look: lF, fov: 62, shadow: 25, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['solar', 0, 'POWER, BUT NOT ON DEMAND', 'n'], ['winter', 1, 'HEAT NEEDED IN WINTER', 'n'], ['months', 2, 'STORE ENERGY FOR MONTHS', 'n'], ['insulation', 3, 'A TALL, INSULATED TOWER', 'n'], ['sand', 4, 'TONNES OF SAND', 'n'],
    ['heaters', 5, 'PIPES AND HEATERS', 'n'], ['cheap', 6, 'CHEAP POWER HEATS THE SAND', 'n'], ['hundred', 7, 'OVER 500 °C', 'ok'], ['weeks', 8, 'HEAT HELD FOR WEEKS', 'ok'], ['air', 9, 'AIR PICKS UP THE HEAT', 'n'],
    ['water', 10, 'HOT WATER TO HOMES', 'ok'], ['sand', 11, 'CHEAP SAND, CHEAP HEAT', 'ok'], ['battery', 12, 'SAND BATTERY', 'ok']],
  pins: [],
}, AS);
