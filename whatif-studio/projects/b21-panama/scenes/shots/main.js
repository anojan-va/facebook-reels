// Panama Canal locks — photoreal Three.js build reel. Canal runs along +x: sea (x<-13) → 3 lock chambers → cut through the ridge → lake.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01'], tex: ['leafy_grass', 'dirty_concrete', 'rocky_terrain_02', 'coast_sand_01', 'metal_plate', 'rusty_metal_02'],
  mod: ['rock_07', 'rock_09', 'shrub_03', 'shrub_04'] });
const CW = 0.8, X0 = -13, CL = 6, DH = 0.9, NCH = 3, XT = X0 + CL * NCH, LAKE = DH * NCH; // chamber half-width, start x, length, lift per chamber
const ss = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
const ridge = x => 4.2 * ss(cl((x - XT + 1) / 3)) * (1 - ss(cl((x - 19) / 4)));          // ridge of hills between the locks and the lake
const slope = x => lerp(0.35, LAKE + 0.55, ss(cl((x - X0 + 1.5) / (XT - X0 + 1.5))));    // land rising beside the lock flight
const seg = x => Math.min(2, Math.max(0, Math.floor((x - X0) / 6)));
const ledge = x => { let y = DH * 1 + 0.24; for (let i = 1; i < NCH; i++) y += DH * ss(cl((x - (X0 + CL * i) + 0.9) / 1.8)); return y; };   // ground beside the walls, smooth ramps between steps
const hY = (x, z) => { const a = Math.abs(z);
  if (x < X0 - 1.2) { if (a < CW + 0.5 && x > X0 - 9) return -1.6; return lerp(-2.2, 0.35, ss(cl((x - X0 + 5) / 3.8))) + (a > 6 ? 0.4 * ss(cl((a - 6) / 6)) : 0); }
  const hills = 1.8 * ss(cl((a - 3.4) / 10)) * ss(cl((x - X0 + 1) / 5));
  if (x < XT + 0.3) { if (a < CW + 0.85) return DH * seg(x) - 1.2; return lerp(0.35, ledge(x), ss(cl((x - X0 + 1.2) / 1.0))) + hills; }
  if (x > 21) return LAKE - 0.8 + (a > 16 ? 3 * ss(cl((a - 16) / 8)) : 0);
  const side = ss(cl((a - CW - 0.45) / 2.6)); return lerp(LAKE - 0.8, ledge(x) + ridge(x) + hills, side); };
const floorY = i => DH * i - 0.9, topY = i => DH * (i + 1) + 0.28, cx = i => X0 + CL * (i + 0.5);

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.8 }, ground: { tex: 'leafy_grass', radius: 1, center: [0, -30, 0] },
  build(W) {
    const r = rngf(21);
    const tg = new THREE.PlaneGeometry(110, 70, 330, 140); tg.rotateX(-Math.PI / 2); tg.translate(4, 0, 0);
    { const p = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hY(x, z) + Math.sin(x * 0.7 + z * 0.9) * Math.cos(z * 0.5 - x * 0.3) * 0.09); uv.setXY(i, x / 4, z / 4); } tg.computeVertexNormals(); }
    W.terr = new THREE.Mesh(tg, W.pbr('leafy_grass', { rep: 1, tint: '#b8c8a0' })); W.terr.receiveShadow = true; W.add(W.terr);
    const shore = W.box(4, 0.02, 70, W.pbr('coast_sand_01', { rep: 1 }), X0 - 3.2, 0.06, 0, 0.005); shore.rotation.z = 0.14; W.add(shore);
    W.sea = W.pool(60, 70, '#24495a', 0.96, 6); W.sea.position.set(X0 - 31, 0, 0); W.sea.userData.flowDir = [0.04, 0.03]; W.sea.material.normalScale.set(0.18, 0.18); W.add(W.sea);
    W.lake = W.pool(80, 70, '#3a5e5a', 0.9, 6); W.lake.position.set(XT + 39.5, LAKE, 0); W.add(W.lake);
    W.cutW = W.pool(21 - XT + 0.6, 2 * CW + 0.9, '#3a5e5a', 0.9, 2); W.cutW.position.set((XT + 21) / 2, LAKE, 0); W.add(W.cutW);
    // plug of hill filling the cut (lowered while digging)
    const plugM = W.pbr('leafy_grass', { rep: 0.5, tint: '#b8c8a0' }); W.plug = W.box(21 - XT + 0.4, 1, 2 * CW + 2.6, plugM, (XT + 21) / 2, 0, 0, 0.05); W.add(W.plug);
    // dam far up the valley + river feeding the lake
    const conc = W.pbr('dirty_concrete', { rep: 0.6 }); W.dam = W.box(1.4, 2.6, 26, conc, 46, LAKE - 0.2, -2, 0.04); W.add(W.dam);
    for (let i = 0; i < 26; i++) { const x = -16 + r() * 44, z = (r() < 0.5 ? -1 : 1) * (3.5 + r() * 10); W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 1.6 + r() * 1.4, r() * 6, hY(x, z) - 0.05); }
    for (let i = 0; i < 14; i++) { const x = XT + r() * 6, z = (r() < 0.5 ? -1 : 1) * (CW + 0.7 + r() * 1.6); W.place(i % 2 ? 'rock_07' : 'rock_09', x, z, 0.5 + r() * 0.6, r() * 6, hY(x, z) - 0.05); }
    // lock chambers: floor + two walls + walkway, gates at both ends, culvert tunnels in the floor
    const wallM = W.pbr('dirty_concrete', { rep: 0.9, tint: '#d8d4cc' }), gateM = W.pbr('rusty_metal_02', { rep: 0.8, metal: 1, tint: '#7a8088' });
    W.ch = [...Array(NCH)].map((_, i) => { const g = new THREE.Group(); g.position.set(cx(i), 0, 0); W.add(g); const fy = floorY(i), ty = topY(i), h = ty - fy;
      g.add(W.box(CL, 0.3, 2 * CW + 1.6, wallM, 0, fy - 0.15, 0, 0.02));
      for (const s of [-1, 1]) { g.add(W.box(CL, h, 0.8, wallM, 0, fy + h / 2, s * (CW + 0.4), 0.03)); g.add(W.box(CL, 0.04, 0.5, W.pbr('metal_plate', { rep: 0.5, tint: '#8a8a84' }), 0, ty + 0.02, s * (CW + 0.55), 0.004)); }
      g.add(W.box(0.4, h, 2 * CW + 1.6, wallM, -CL / 2 - 0.2, fy + h / 2 - (i ? 0 : 0.0), 0, 0.03));
      for (let k = 0; k < 6; k++) g.add(W.box(0.5, 0.04, 0.16, W.mat.black, -2.4 + k * 0.95, fy + 0.02, 0, 0.004));
      const gates = [-1, 1].map(e => [-1, 1].map(s => { const pv = new THREE.Group(); pv.position.set(e * (CL / 2 - 0.05), fy, s * CW); const leaf = W.box(0.1, h - 0.2, CW + 0.02, gateM, 0, (h - 0.2) / 2, -s * (CW + 0.02) / 2, 0.01); pv.add(leaf); g.add(pv); return pv; })).flat();
      g.userData.gates = gates;
      const wat = W.pool(CL - 0.1, 2 * CW, '#3c6260', 0.7, 2); wat.position.set(0, DH * i, 0); g.add(wat); g.userData.water = wat;
      // culvert boils (water welling up from the floor ports)
      g.userData.boil = [...Array(8)].map((_, k) => { const zz = (k % 2 ? 1 : -1) * 0.6, xx = -2.6 + Math.floor(k / 2) * 1.7; const f = W.flow([[xx, fy, zz], [xx, fy + 0.4, zz * 0.95], [xx + 0.1, fy + 0.85, zz]], '#e6fbff', 0.05, 2); g.add(f); return f; });
      return g; });
    W.cap = W.box(0.4, topY(NCH - 1) - floorY(NCH - 1), 2 * CW + 1.6, wallM, XT + 0.2, (topY(NCH - 1) + floorY(NCH - 1)) / 2, 0, 0.03); W.add(W.cap);
    // culvert flow from the lake down through the walls
    W.culv = [-1, 1].map(s => W.add(W.flow([[XT + 3, LAKE - 0.4, s * (CW + 0.4)], [XT - 2, LAKE - 0.9, s * (CW + 0.4)], [cx(1), floorY(1) + 0.3, s * (CW + 0.4)], [cx(0), floorY(0) + 0.3, s * (CW + 0.4)]], '#7fd8ff', 0.05, 6)));
    // ship: hull + superstructure + containers
    W.ship = new THREE.Group(); W.add(W.ship);
    { const sh = new THREE.Shape(); sh.moveTo(-1.9, -0.36); sh.lineTo(1.5, -0.36); sh.quadraticCurveTo(2.0, -0.3, 2.1, 0); sh.quadraticCurveTo(2.0, 0.3, 1.5, 0.36); sh.lineTo(-1.9, 0.36); sh.lineTo(-1.9, -0.36);
      const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); hg.rotateX(-Math.PI / 2); hg.translate(0, -0.3, 0);
      const hull = new THREE.Mesh(hg, new THREE.MeshPhysicalMaterial({ color: 0x23272d, roughness: 0.5, metalness: 0.3, roughnessMap: W.rough })); hull.castShadow = hull.receiveShadow = true; W.ship.add(hull);
      W.ship.add(W.box(3.9, 0.08, 0.66, W.mat.red, 0.05, -0.28, 0, 0.01));
      W.ship.add(W.box(0.6, 0.6, 0.66, W.mat.white, -1.5, 0.5, 0, 0.02), W.box(0.66, 0.08, 0.72, W.mat.white, -1.5, 0.82, 0, 0.01), W.box(0.1, 0.35, 0.1, W.mat.dark, -1.65, 1.0, 0, 0.01));
      const cols = [0xa8281e, 0x2a6fb5, 0xd8a21a, 0x2d4630, 0xb9bdc0, 0xc27a4a]; for (let a = 0; a < 6; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) W.ship.add(W.box(0.5, 0.24, 0.3, new THREE.MeshPhysicalMaterial({ color: cols[(a * 3 + b + c * 2) % 6], roughness: 0.5, roughnessMap: W.rough }), -0.9 + a * 0.52, 0.32 + b * 0.25, -0.16 + c * 0.32, 0.008)); }
    // electric locomotives on the walls + tow lines
    W.loco = [-1, 1].map(s => { const g = new THREE.Group(); g.add(W.box(0.6, 0.3, 0.28, W.mat.galv, 0, 0.2, 0, 0.02), W.box(0.3, 0.12, 0.26, W.mat.dark, 0.05, 0.4, 0, 0.01)); W.add(g); return g; });
    W.rails = [-1, 1].map(s => { const g = new THREE.Group(); for (let i = 0; i < NCH; i++) for (const d of [-0.1, 0.1]) g.add(W.box(CL, 0.03, 0.03, W.mat.steel, cx(i), topY(i) + 0.05, s * (CW + 0.55) + d, 0.003)); W.add(g); return g; });
    W.tow = [...Array(4)].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), W.mat.dark); W.add(m); return m; });
    // other ships waiting at sea (long trip around)
    W.far = [W.ship.clone(), W.ship.clone()]; W.far.forEach((s, i) => { s.position.set(-24 - i * 8, 0.3, 5 + i * 5); s.rotation.y = 0.3; s.scale.setScalar(0.9); W.add(s); });
    W.route = W.add(W.flow([[-20, 0.4, 2], [-30, 0.4, 14], [-44, 0.4, 24], [-60, 0.4, 28]], '#ffd24a', 0.06, 6));
    W.ridgeA = W.add(W.flow([[XT + 1, 6.4, -3], [XT + 3, 7.6, 0], [XT + 1, 6.4, 3]], '#ff8a3a', 0.05, 3));
    W.rise = W.add(W.flow([[cx(0) + 2.6, 0.2, CW + 0.2], [cx(0) + 2.6, 0.6, CW + 0.2], [cx(0) + 2.6, 1.0, CW + 0.2]], '#ffd24a', 0.05, 2));
  },
  update(W, C, t) {
    const { Wt, LS, L } = C;
    // digging the cut: plug lowers during line 2 (stops high), then down to the lake bed in line 3
    const d1 = sm(pr(t, Wt('digging', 2) - 0.3, Wt('high', 2) + 0.3)), d2 = sm(pr(t, Wt('dams', 3), Wt('lake', 3) + 0.4));
    const plugTop = lerp(lerp(LAKE + 4.0, LAKE + 2.2, d1), LAKE - 0.85, d2); W.plug.scale.y = Math.max(0.01, plugTop - (LAKE - 0.9)); W.plug.position.y = (LAKE - 0.9) + W.plug.scale.y / 2; W.plug.visible = d2 < 0.99;
    const lk = sm(pr(t, Wt('dams', 3) - 0.2, Wt('sea', 3) + 0.5)); W.lake.position.y = lerp(LAKE - 0.72, LAKE, lk); W.lake.visible = W.cutW.visible = t > LS[3] - 0.3; W.cutW.position.y = lerp(LAKE - 1.0, LAKE, sm(pr(t, Wt('lake', 3), Wt('sea', 3) + 0.6)));
    W.dam.visible = t > Wt('dams', 3) - 0.4; W.dam.scale.y = Math.max(0.01, eo(pr(t, Wt('dams', 3) - 0.4, Wt('river', 3) + 0.4)));
    // chambers: first one in line 5, the other two in line 10
    const b0 = eo(pr(t, Wt('builds', 5) - 0.2, Wt('chamber', 5) + 0.5)), b12 = eo(pr(t, Wt('three', 10) - 0.3, Wt('row', 10) + 0.4));
    W.ch.forEach((g, i) => { const k = i === 0 ? b0 : b12; g.visible = k > 0.001; g.scale.y = Math.max(0.01, k); });
    W.cap.visible = b12 > 0.5;
    // gate leaves: open = folded along the wall (pivot rotation ±90°)
    const gateK = (i, e) => { // 1 = closed
      if (i === 0) { if (e < 0) return t < Wt('ship', 6) ? 1 : t < Wt('close', 6) - 0.2 ? 0 : sm(pr(t, Wt('close', 6) - 0.2, Wt('behind', 6) + 0.2)) * (t < LS[10] ? 1 : 1 - sm(pr(t, Wt('three', 10), Wt('row', 10)))); return t < Wt('three', 10) + 0.3 ? 1 : 1 - sm(pr(t, Wt('three', 10) + 0.3, Wt('steps', 10))); }
      return 1; };
    W.ch.forEach((g, i) => g.userData.gates.forEach((pv, j) => { const e = j < 2 ? -1 : 1, s = j % 2 ? 1 : -1, k = gateK(i, e); pv.rotation.y = e * s * (1 - k) * 1.45; pv.scale.y = 1; }));
    // water level in each chamber
    const fill = sm(pr(t, Wt('pours', 7) - 0.3, Wt('ship', 8) + 0.6)), fill2 = sm(pr(t, Wt('fill', 11) - 0.6, Wt('pumps', 11) + 0.6));
    W.ch.forEach((g, i) => { const w = g.userData.water; const lv = i === 0 ? DH * fill : i === 1 ? DH * (1 + fill2) : DH * 3; w.position.y = lv; w.visible = g.visible && g.scale.y > 0.95; g.userData.boil.forEach(f => { f.visible = (i === 0 && t > Wt('pours', 7) - 0.3 && t < Wt('ship', 8) + 0.4) || (i === 1 && t > Wt('fill', 11) - 0.5 && t < Wt('pumps', 11)); f.userData.speed = 1.6; }); });
    W.culv.forEach(f => { f.visible = t > Wt('flows', 11) - 0.4 && t < LS[12]; f.userData.speed = 1.8; });
    // ship path: waits at sea → sails into chamber 1 (line 6) → rises (line 8) → into chamber 2 (lines 10-11) → rises → (line 12) chamber 3
    const inK = sm(pr(t, Wt('ship', 6) - 0.2, Wt('close', 6) - 0.1)), mv2 = sm(pr(t, Wt('row', 10) - 0.2, Wt('fill', 11))), mv3 = sm(pr(t, Wt('locomotives', 12), Wt('walls', 12) + 0.6));
    let sx = lerp(X0 - 5, cx(0), inK), sy = DH * fill - 0.02; if (mv2 > 0) { sx = lerp(cx(0), cx(1), mv2); } if (t > Wt('fill', 11) - 0.6) sy = DH * (1 + fill2) - 0.02; if (mv3 > 0) { sx = lerp(cx(1), cx(2) - 0.2, mv3); sy = lerp(DH * 2, DH * 3, sm(pr(t, Wt('locomotives', 12) + 0.4, Wt('walls', 12) + 0.8))) - 0.02; }
    if (t < LS[5]) { sx = lerp(-34, X0 - 5, sm(pr(t, 0, LS[1]))); sy = -0.02; }
    W.ship.position.set(sx, sy, t < LS[5] ? lerp(6, 0, sm(pr(t, 0, LS[2]))) : 0); W.ship.rotation.y = t < LS[5] ? lerp(0.5, 0, sm(pr(t, 0, LS[2]))) : 0; W.ship.position.y += Math.sin(t * 1.3) * 0.015; W.ship.visible = !(t > LS[1] - 0.2 && t < LS[4] - 0.2);
    W.far.forEach((s, i) => { s.visible = t < LS[1]; s.position.x = -24 - i * 8 - t * 0.6; s.position.y = Math.sin(t * 1.1 + i) * 0.02; });
    W.route.visible = t > Wt('around', 0) - 0.4 && t < LS[1]; W.route.userData.speed = 1.2;
    W.ridgeA.visible = t > Wt('ridge', 1) - 0.3 && t < LS[2]; W.rise.visible = t > Wt('nine', 9) - 0.4 && t < LS[10]; W.rise.userData.speed = 1;
    // locomotives
    const locoOn = t > Wt('small', 12) - 0.3; W.loco.forEach((g, i) => { g.visible = locoOn; const s = i ? 1 : -1, x = W.ship.position.x + 1.6, seg = Math.min(NCH - 1, Math.max(0, Math.floor((x - X0) / CL))); g.position.set(x, topY(seg) + 0.05, s * (CW + 0.55)); });
    W.rails.forEach(g => { g.visible = b12 > 0.9; });
    W.tow.forEach((m, j) => { m.visible = locoOn; if (!locoOn) return; const s = j % 2 ? 1 : -1, lo = W.loco[j % 2].position, a = new THREE.Vector3(lo.x, lo.y + 0.2, lo.z), b = new THREE.Vector3(W.ship.position.x + (j < 2 ? 1.6 : -1.2), W.ship.position.y + 0.2, s * 0.34); if (j >= 2) a.x -= 2.8; const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); });
    W.loco.forEach((g, i) => { if (i === 0 && W.tow[2]) {} });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [-22, 3.2, 12], cam2: [-25, 2.8, 10], look: [-32, 0.3, 4], fov: 46, shadow: 14, focus: [-30, 0, 4] });
    sh(L(1), L(2), { cam: [-24, 9, 22], cam2: [-22, 10, 20], look: [4, 2.5, 0], fov: 46, shadow: 30, focus: [2, 2, 0] });
    sh(L(2), L(3), { cam: [-7, 9, 15], cam2: [-5.5, 8.6, 14], look: [XT + 4, LAKE + 2, 0], fov: 46, shadow: 10, focus: [XT + 3, LAKE + 2, 0], robot: { at: [XT - 1.4, hY(XT - 1.4, 3.4), 3.4], ry: 1.6, anim: 'Idle', seq: [[2.2, 'No']] } });
    sh(L(3), L(4), { cam: [XT + 4, LAKE + 9, 16], cam2: [XT + 6, LAKE + 8.5, 15], look: [XT + 24, LAKE, -3], fov: 48, shadow: 24, focus: [XT + 14, LAKE, 0] });
    sh(L(4), L(5), { cam: [X0 - 11, 2.4, 2.6], cam2: [X0 - 10.2, 2.6, 2.3], look: [X0 + 8, 2.4, 0], fov: 46, shadow: 14, focus: [X0 - 3, 1, 0] });
    sh(L(5), L(6), { cam: [cx(0) - 3.8, 3.4, 4.8], cam2: [cx(0) - 3.3, 3.2, 4.3], look: [cx(0) + 0.6, 0.3, -0.3], fov: 46, shadow: 9, focus: [cx(0), 0.3, 0], robot: { at: [cx(0) + 0.8, topY(0), -(CW + 0.55)], ry: 0.3, anim: 'Idle', seq: [[2.4, 'Yes']] } });
    sh(L(6), L(7), { cam: [X0 - 2.6, 3.8, 5.0], cam2: [X0 - 2.0, 3.6, 4.6], look: [cx(0), 0.0, 0], fov: 50, shadow: 9, focus: [cx(0) - 1, 0.3, 0] });
    sh(L(7), L(8), { cam: [cx(0) + 3.6, 2.1, 0.5], cam2: [cx(0) + 3.5, 2.0, 0.45], look: [cx(0) + 1.6, floorY(0) + 0.3, 0.1], fov: 44, shadow: 6, focus: [cx(0), 0, 0] });
    sh(L(8), L(9), { cam: [cx(0) - 4.4, 1.8, 3.6], cam2: [cx(0) - 4.0, 2.3, 3.3], look: [cx(0), 0.6, 0], fov: 46, shadow: 7, focus: [cx(0), 0.6, 0] });
    sh(L(9), L(10), { cam: [cx(0) + 4.4, 3.8, 4.6], cam2: [cx(0) + 4.0, 3.7, 4.2], look: [cx(0) + 1, 0.7, 0], fov: 44, shadow: 7, focus: [cx(0), 0.6, 0], robot: { at: [cx(0) + 0.6, topY(0), -CW - 0.55], ry: 0.4, anim: 'Idle', seq: [[1.4, 'No']] } });
    sh(L(10), L(11), { cam: [X0 - 4, 6.2, 9.6], cam2: [X0 - 3, 6.4, 9.0], look: [cx(1), 1.2, 0], fov: 46, shadow: 14, focus: [cx(1), 1, 0] });
    sh(L(11), L(12), { cam: [XT - 0.6, LAKE + 3.0, 5.6], cam2: [XT - 1.2, LAKE + 2.8, 5.2], look: [cx(1), DH * 1.6, 0], fov: 46, shadow: 12, focus: [cx(1), 1.5, 0] });
    sh(L(12), L(13), { cam: [cx(1) - 2.2, topY(1) + 1.8, 4.4], cam2: [cx(2) - 2.4, topY(2) + 1.6, 4.2], look: [cx(1) + 2.4, topY(1) - 0.3, 0], fov: 46, shadow: 8, focus: [cx(2), 2.4, 0] });
    sh(L(13), C.DUR + 1, { cam: [X0 - 4, 6.5, 11], cam2: [X0 - 8, 9.5, 16], look: [XT - 3, 1.8, 0], fov: 48, shadow: 22, focus: [cx(1), 1.5, 0], robot: { at: [cx(0) - 0.6, topY(0), CW + 0.6], ry: 0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['around', 0, 'WEEKS AROUND', 'p'], ['ridge', 1, 'RIDGE OF HILLS', 'n'], ['high', 2, 'TOO HIGH TO CUT', 'p'], ['dams', 3, 'DAM THE RIVER', 'n'], ['lake', 3, 'LAKE UP HIGH', 'ok'],
    ['climb', 4, 'CLIMB UP?', 'p'], ['chamber', 5, 'CONCRETE CHAMBER', 'n'], ['gates', 5, 'STEEL GATES', 'n'], ['close', 6, 'GATES CLOSE', 'n'], ['tunnels', 7, 'FLOOR TUNNELS', 'n'], ['rises', 8, 'SHIP RISES', 'ok'],
    ['nine', 9, '~9 METRES', 'p'], ['three', 10, '3 CHAMBERS', 'ok'], ['lake', 11, 'WATER FROM LAKE', 'n'], ['pumps', 11, 'NO PUMPS', 'ok'], ['locomotives', 12, 'ELECTRIC LOCOMOTIVES', 'n'], ['panama', 13, 'PANAMA CANAL LOCKS', 'ok']],
  pins: [['LAKE', [XT + 10, LAKE + 0.5, 0]], ['LOCKS', [cx(1), topY(1) + 0.6, 0]], ['SEA', [X0 - 6, 0.6, 3]]],
}, AS);
