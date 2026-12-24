// Hoover Dam — photoreal Three.js build reel. Desert canyon runs along x (river flows to +x). Arch dam across it at x≈0, lake upstream (x<0).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['rocky_terrain_02', 'aerial_rocks_02', 'dry_ground_rocks', 'dirty_concrete', 'leafy_grass', 'clay_plaster', 'corrugated_iron_02', 'metal_plate'],
  mod: ['rock_07', 'rock_09', 'shrub_03'] });
const HR = 7.2, FW = 2.2, SL = 0.55, DHt = 6.0, NR = 6, NC = 9, RA = 10;            // rim height, floor half-width, wall slope, dam height, rows, columns, arch radius
const ss = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
const hw = y => FW + SL * y;                                                         // canyon half-width at height y
const arc = z => RA - Math.sqrt(RA * RA - z * z);                                    // upstream face of the arch (bulges towards -x)
const open = x => 1 - ss(cl((x - 13) / 7));                                          // canyon opens into the plain downstream
const hY = (x, z) => { const a = Math.abs(z), wall = Math.min(HR, Math.max(0, (a - FW) / SL)); const n = Math.sin(x * 0.9 + z * 0.4) * 0.25 + Math.sin(x * 2.3 - z * 1.7) * 0.08;
  return (wall + (wall > HR - 0.3 ? n : n * 0.4 * cl(wall))) * open(x) + (1 - open(x)) * (0.25 + 0.15 * Math.sin(x * 0.3 + z * 0.2)); };
const tk = k => lerp(3.0, 0.95, (k + 0.5) / NR);                                     // block thickness per row

reel({
  env: { hdri: 'goegap', sunI: 3.0 }, ground: { tex: 'dry_ground_rocks', radius: 1, center: [0, -30, 0] },
  build(W) {
    const r = rngf(22);
    const tg = new THREE.PlaneGeometry(110, 70, 330, 210); tg.rotateX(-Math.PI / 2); tg.translate(6, 0, 0);
    { const p = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hY(x, z)); uv.setXY(i, x / 5, z / 5 + p.getY(i) / 5); } tg.computeVertexNormals(); }
    W.terr = new THREE.Mesh(tg, W.pbr('aerial_rocks_02', { rep: 1, tint: '#d8a888' })); W.terr.receiveShadow = true; W.add(W.terr);
    W.bed = W.box(110, 0.02, 2 * FW + 0.4, W.pbr('dry_ground_rocks', { rep: 1, tint: '#b49a80' }), 6, 0.01, 0, 0.005); W.add(W.bed);
    for (let i = 0; i < 24; i++) { const x = -20 + r() * 34, s = r() < 0.5 ? -1 : 1, z = s * (FW - 0.1 + r() * 0.4); W.place(i % 2 ? 'rock_07' : 'rock_09', x, z, 0.5 + r() * 0.7, r() * 6, 0); }
    // river (upstream / at the dam site / downstream) and the lake
    const riv = (x0, x1) => { const m = W.pool(x1 - x0, 2 * FW + 1.6, '#4a6a62', 0.9, 4); m.position.set((x0 + x1) / 2, 0.15, 0); m.userData.flowDir = [0.9, 0]; W.add(m); return m; };
    W.rU = riv(-45, -3.2); W.rM = riv(-3.2, 5); W.rD = riv(5, 17);
    W.lake = W.pool(56, 30, '#2f5560', 0.94, 6); W.lake.position.set(-28 + 1.0, 1, 0); W.lake.userData.flowDir = [0.03, 0.02]; W.add(W.lake);
    // diversion tunnels: portals on both canyon walls + river flow through them
    W.portals = []; for (const s of [-1, 1]) for (const x of [-6, 7]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshBasicMaterial({ color: 0x0c0a09 })); p.position.set(x, 0.75, s * (FW + 0.42)); p.rotation.y = s > 0 ? Math.PI : 0; p.rotation.x = 0; W.add(p); W.portals.push(p);
      const rim = W.cyl(0.72, 0.72, 0.3, W.pbr('dirty_concrete', { rep: 0.4 }), x, 0.75, s * (FW + 0.5), 32, true); rim.rotation.x = Math.PI / 2; W.add(rim); W.portals.push(rim); }
    W.divF = [-1, 1].map(s => W.add(W.flow([[-12, 0.4, s * 0.9], [-6.5, 0.6, s * (FW + 0.1)], [-3, 0.8, s * (FW + 2.4)], [3, 0.8, s * (FW + 2.4)], [7.5, 0.6, s * (FW + 0.1)], [12, 0.4, s * 0.9]], '#8fd8ff', 0.07, 8)));
    // the arch dam: rows × columns of concrete blocks following the arc
    const conc = W.pbr('dirty_concrete', { rep: 0.7, tint: '#e8e0d2' }); W.blocks = [];
    for (let k = 0; k < NR; k++) { const y0 = k * DHt / NR, y1 = (k + 1) * DHt / NR, half = hw(y1) + 0.5, t = tk(k);
      for (let j = 0; j < NC; j++) { const z0 = -half + (2 * half) * j / NC, z1 = -half + (2 * half) * (j + 1) / NC, zm = (z0 + z1) / 2, ang = Math.atan(zm / Math.sqrt(RA * RA - zm * zm));
        const m = conc.clone(); m.emissive = new THREE.Color(1, 0.35, 0.08); m.emissiveIntensity = 0;
        const b = W.box(t, y1 - y0 - 0.03, (z1 - z0) / Math.cos(ang) - 0.04, m, arc(zm) + t / 2 * Math.cos(ang), (y0 + y1) / 2, zm - t / 2 * Math.sin(ang), 0.015); b.rotation.y = -ang; b.castShadow = b.receiveShadow = true; W.add(b);
        W.blocks.push({ b, k, j, i: k * NC + (j % 2 ? NC - 1 - j : j) }); } }
    W.crest = W.box(1.2, 0.18, 2 * hw(DHt) + 1.4, conc, 0.45, DHt + 0.09, 0, 0.02); W.add(W.crest); W.crest.scale.z = 1;
    // cooling pipes on the top surface of the blocks (shown while pouring)
    W.pipes = []; for (let k = 0; k < 3; k++) { const y = (k + 1) * DHt / NR + 0.02, half = hw(y) + 0.3; for (let q = 0; q < 3; q++) { const off = 0.5 + q * (tk(k) - 1) / 2; const pts = []; for (let i = 0; i <= 16; i++) { const z = -half + 2 * half * i / 16; pts.push([arc(z) + off, y, z]); } const f = W.flow(pts, '#6ac8ff', 0.035, 10); W.add(f); W.pipes.push(f); } }
    // heat shimmer while the concrete is hot
    W.heat = [...Array(6)].map((_, i) => W.add(W.flow([[1.2 + (i % 3) * 0.6, 1.4, -2 + i * 0.8], [1.3 + (i % 3) * 0.6, 2.6, -1.9 + i * 0.8], [1.2 + (i % 3) * 0.6, 3.8, -2 + i * 0.8]], '#ff7a2a', 0.04, 3)));
    W.push = [...Array(5)].map((_, i) => { const y = 0.6 + i * 1.05, L = lerp(2.6, 0.6, i / 4); return W.add(W.flow([[-L - 1.6, y, 0], [-0.2, y, 0]], '#ff8a3a', 0.06 - i * 0.008, 2)); });
    W.archF = [-1, 1].map(s => W.add(W.flow([[-0.3, DHt + 0.6, 0], [arc(s * 3.5) - 0.2, DHt + 0.6, s * 3.5], [arc(s * 6.2) + 0.2, DHt + 0.6, s * 6.4]], '#ffb040', 0.08, 3)));
    // power plant: U-shaped hall at the toe of the dam, generators inside
    const wallM = W.pbr('clay_plaster', { rep: 1.4, tint: '#ece2d2' }); W.plant = new THREE.Group(); W.add(W.plant);
    W.plant.add(W.box(1.8, 1.6, 0.25, wallM, 4.4, 0.8, -FW + 0.55, 0.02), W.box(1.8, 1.6, 0.25, wallM, 4.4, 0.8, FW - 0.55, 0.02), W.box(0.25, 1.6, 2 * FW - 0.9, wallM, 5.2, 0.8, 0, 0.02), W.box(0.25, 1.6, 2 * FW - 0.9, wallM, 3.6, 0.8, 0, 0.02), W.box(1.8, 0.06, 2 * FW - 0.9, W.pbr('metal_plate', { rep: 0.6 }), 4.4, 0.05, 0, 0.005));
    W.roof = W.box(1.9, 0.12, 2 * FW - 0.7, W.pbr('dirty_concrete', { rep: 0.5 }), 4.4, 1.66, 0, 0.02); W.plant.add(W.roof);
    W.gens = [-1.05, -0.35, 0.35, 1.05].map(z => { const g = new THREE.Group(); g.position.set(4.4, 0.08, z); g.add(W.cyl(0.26, 0.28, 0.32, W.mat.red, 0, 0.16, 0, 32), W.cyl(0.2, 0.22, 0.12, W.mat.yellow, 0, 0.38, 0, 32)); const top = new THREE.Group(); top.position.y = 0.45; for (let i = 0; i < 4; i++) { const sp = W.box(0.36, 0.02, 0.05, W.mat.black, 0, 0, 0, 0.005); sp.rotation.y = i * Math.PI / 4; top.add(sp); } g.add(top); g.userData.top = top; W.plant.add(g); return g; });
    W.lamp = new THREE.PointLight(0xfff2dc, 2.2, 5, 2); W.lamp.position.set(4.4, 1.3, 0); W.add(W.lamp);
    W.penF = [-1.05, -0.35, 0.35, 1.05].map(z => W.add(W.flow([[-1.2, 4.6, z * 2.2], [0.8, 2.4, z * 1.4], [3.0, 0.6, z], [4.4, 0.3, z]], '#7fd8ff', 0.05, 5)));
    W.intake = [-1, 1].map(s => W.add(W.group(W.cyl(0.35, 0.4, 6.3, conc, -1.8, 3.15, s * 2.8, 24), W.cyl(0.42, 0.42, 0.25, conc, -1.8, 6.35, s * 2.8, 24))));
    // transmission line on the rim
    W.pylons = [[7, 1], [10, 1], [14, 1], [18, 1]].map(([x, s], i) => { const z = 8.2 + i * 0.3, y = hY(x, z); const g = W.group(W.box(0.06, 2.4, 0.06, W.mat.galv, x, y + 1.2, z, 0.005), W.box(1.0, 0.05, 0.05, W.mat.galv, x, y + 2.3, z, 0.004), W.box(0.7, 0.05, 0.05, W.mat.galv, x, y + 1.9, z, 0.004)); return [x, y + 2.3, z, g]; });
    W.wires = []; for (let i = 0; i < 3; i++) { const a = W.pylons[i], b = W.pylons[i + 1]; for (const d of [-0.45, 0.45]) { const w = W.line([a[0] + d, a[1], a[2]], [b[0] + d, b[1], b[2]], 0.008, W.mat.dark); W.add(w); W.wires.push(w); } }
    W.genF = [-1.05, -0.35, 0.35, 1.05].map(z => W.add(W.flow([[4.4, 0.5, z], [4.5, 1.2, z * 0.8], [4.9, 2.2, z * 0.4], [5.6, 3.2, 0.6]], '#ffd24a', 0.04, 4)));
    W.powF = W.add(W.flow([[4.4, 1.8, 1], [6.5, 6.5, 7], [7, hY(7, 8.2) + 2.3, 8.2], [18, hY(18, 9.1) + 2.3, 9.1], [26, 3, 12]], '#ffd24a', 0.06, 8));
    // spillways: channels on both rims, water drops into tunnels
    W.spill = [-1, 1].map(s => { const z = s * (hw(DHt) + 1.4), g = W.group(W.box(6, 0.15, 1.2, conc, -3, DHt - 0.4, z, 0.02), W.box(6, 0.5, 0.12, conc, -3, DHt - 0.2, z + 0.6, 0.01), W.box(6, 0.5, 0.12, conc, -3, DHt - 0.2, z - 0.6, 0.01)); const st = W.streamAlong([[-5.6, DHt - 0.25, z], [-1, DHt - 0.25, z], [0.0, DHt - 1.4, z], [0.4, 0.5, z * 0.9]], 0.25, 0xe4f0f4, 0.42); W.add(st); return { g, st }; });
    // farms + town on the plain downstream
    W.farm = []; for (let i = 0; i < 8; i++) { const p = W.box(3.4, 0.03, 2.2, W.pbr('leafy_grass', { rep: 1, tint: i % 2 ? '#9cbc6a' : '#c8c878' }), 24 + (i % 4) * 3.8, 0.42, (i < 4 ? -1 : 1) * (5 + Math.floor(i / 4) * 0.2) + (i % 2) * 0.4, 0.005); W.add(p); W.farm.push(p); }
    W.town = [[28, -7], [31, -8.5], [34, -6.5], [29, 7], [33, 8]].map(([x, z], i) => W.hut(x, z, 2.6, 2.2, i * 0.6, { tint: '#efe4d0', h: 2.0 }));
    W.place('shrub_03', 26, 2.6, 1.6, 0, 0.3); W.place('shrub_03', 28, -2.6, 1.4, 1, 0.3);
  },
  update(W, C, t) {
    const { Wt, LS } = C;
    // river level: spring flood → summer trickle (line 0)
    const fl = sm(pr(t, 0.4, Wt('floods', 0) + 0.6)) * (1 - sm(pr(t, Wt('shrinks', 0) - 0.3, Wt('summer', 0) + 0.4))), dryK = sm(pr(t, Wt('shrinks', 0) - 0.3, Wt('summer', 0) + 0.4));
    const lvl = t < LS[1] ? 0.15 + fl * 1.1 - dryK * 0.1 : 0.12; [W.rU, W.rM, W.rD].forEach(m => { m.position.y = lvl; m.userData.flowDir = [0.9 + fl * 1.5, 0]; m.scale.z = t < LS[1] ? 1 : 0.6; });
    // diversion (line 2): dam site runs dry, water goes through the tunnels
    const div = t > Wt('blasts', 2) + 0.6; W.rM.visible = !div; W.portals.forEach(p => { p.visible = t > Wt('tunnels', 2) - 0.5; }); W.divF.forEach(f => { f.visible = div && t < LS[8]; f.userData.speed = 1.6; });
    // pouring the blocks (lines 3-7): rows appear bottom-up, all done by line 6
    const pourK = pr(t, Wt('pouring', 3) - 0.2, LS[6] + 0.5); const nShow = Math.floor(pourK * W.blocks.length + 0.001);
    const hot = sm(pr(t, Wt('hot', 4) - 0.3, Wt('hardens', 4) + 0.3)) * (1 - sm(pr(t, Wt('separate', 5) - 0.2, Wt('cold', 5) + 0.4)));
    W.blocks.forEach(o => { const on = o.i < nShow || t > LS[6] + 0.5; o.b.visible = on; o.b.material.emissiveIntensity = hot * 1.2 * (0.6 + 0.4 * Math.sin(o.i * 1.7)); const seam = t > LS[5] && t < LS[7] ? 0.97 : 1; o.b.scale.set(1, 1, seam); });
    W.crest.visible = t > LS[6] + 0.4; W.pipes.forEach(f => { f.visible = t > Wt('pipes', 5) - 0.4 && t < LS[6] + 0.3; f.userData.speed = 1.2; });
    W.heat.forEach(f => { f.visible = hot > 0.3; f.userData.speed = 1.0; });
    W.push.forEach(f => { f.visible = t > Wt('thick', 6) - 0.4 && t < LS[7]; f.userData.speed = 1.4; }); W.archF.forEach(f => { f.visible = t > Wt('curves', 7) - 0.2 && t < LS[8]; f.userData.speed = 1.4; });
    // lake fills (line 8)
    const lk = sm(pr(t, LS[8] - 0.2, LS[9] - 0.2)); W.lake.visible = t > LS[8] - 0.3; W.lake.position.y = lerp(0.2, DHt - 0.6, lk); W.rU.visible = !(t > LS[8] + 1.0);
    W.intake.forEach(g => { g.visible = t > LS[9] - 0.5; });
    // power plant + generators (lines 9-10)
    W.plant.visible = t > LS[9] - 0.5; W.roof.visible = !(W.shot && W.shot.roofOff); W.lamp.visible = W.plant.visible && !W.roof.visible;
    const spin = t > Wt('spins', 9) - 0.2; W.gens.forEach((g, i) => { g.userData.top.rotation.y = spin ? (t - Wt('spins', 9)) * 7 + i : 0; });
    W.penF.forEach(f => { f.visible = t > Wt('falls', 9) - 0.3 && t < LS[11]; f.userData.speed = 1.8; });
    W.genF.forEach(f => { f.visible = t > Wt('generators', 10) - 0.2 && t < LS[11]; f.userData.speed = 1.6; }); W.powF.visible = false && t < LS[11]; W.powF.userData.speed = 1.4; W.pylons.forEach(p => { p[3].visible = t > LS[10] - 0.4; }); W.wires.forEach(w => { w.visible = t > LS[10] - 0.4; });
    // spillways (line 11)
    W.spill.forEach(o => { o.g.visible = t > LS[11] - 0.5; o.st.visible = t > Wt('spillways', 11) && t < LS[12] + 0.6; o.st.userData.speed = 1.6; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [-9, 4.2, 5.2], cam2: [-7.5, 3.6, 4.4], look: [4, 0.4, -0.6], fov: 46, shadow: 12, focus: [0, 0.5, 0] });
    sh(L(1), L(2), { cam: [16, 4.6, 6], cam2: [18, 4.2, 5.4], look: [30, 0.8, -2], fov: 48, shadow: 20, focus: [26, 0, 0] });
    sh(L(2), L(3), { cam: [10, 2.8, 0.8], cam2: [9, 2.6, 0.6], look: [-6, 0.6, -0.8], fov: 48, shadow: 12, focus: [0, 0.5, 0], robot: { at: [5.2, 0, 0.9], ry: -1.8, anim: 'Idle', seq: [[2.0, 'Yes']] } });
    sh(L(3), L(4), { cam: [9, 4.4, 4.6], cam2: [8, 4.8, 4.0], look: [0.5, 1.0, 0], fov: 46, shadow: 12, focus: [0.8, 1, 0] });
    sh(L(4), L(5), { cam: [5.2, 3.6, 2.8], cam2: [4.6, 3.8, 2.4], look: [1.2, 2.2, 0], fov: 46, shadow: 8, focus: [1.2, 2, 0] });
    sh(L(5), L(6), { cam: [4.4, 6.4, 1.8], cam2: [3.6, 6.2, 1.4], look: [1.0, 2.6, 0], fov: 46, shadow: 8, focus: [1, 2.5, 0], robot: { at: [1.0, 3 * DHt / NR, -1.4], ry: 0.6, anim: 'Idle', seq: [[2.4, 'Yes']] } });
    sh(L(6), L(7), { cam: [-6.5, 3.6, -2.6], cam2: [-5.8, 3.4, -2.3], look: [0.5, 2.2, 0.6], fov: 50, shadow: 8, focus: [0.8, 2.5, 0] });
    sh(L(7), L(8), { cam: [-5, 16, 0.6], cam2: [-4, 17, 0.6], look: [1.2, 3, 0], fov: 46, shadow: 14, focus: [0.5, 4, 0] });
    sh(L(8), L(9), { cam: [4.2, DHt + 2.6, -5.6], cam2: [3.6, DHt + 2.4, -5.0], look: [-10, DHt - 1.6, 0.5], fov: 48, shadow: 14, focus: [-2, DHt, 0], robot: { at: [0.5, DHt + 0.18, -1.2], ry: -1.8, anim: 'Idle', seq: [[1.2, 'Wave']] } });
    sh(L(9), L(10), { roofOff: true, cam: [5.6, 3.0, 2.2], cam2: [5.3, 2.8, 1.8], look: [4.2, 0.3, 0], fov: 46, shadow: 5, focus: [4.4, 0.5, 0] });
    sh(L(10), L(11), { roofOff: true, cam: [3.0, 2.7, -2.0], cam2: [3.2, 2.5, -1.7], look: [4.5, 0.5, 0.4], fov: 48, shadow: 16, focus: [10, 6, 7] });
    sh(L(11), L(12), { cam: [-7, DHt + 3.4, 9.6], cam2: [-6.2, DHt + 3.0, 8.8], look: [-1, DHt - 1.2, 4.5], fov: 48, shadow: 12, focus: [-2, DHt, 5] });
    sh(L(12), C.DUR + 1, { cam: [12, 7.4, 6.8], cam2: [16, 10, 9], look: [-2, 3.2, 0], fov: 46, shadow: 24, focus: [0, 3, 0], robot: { at: [0.5, DHt + 0.18, 0.9], ry: 1.2, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['floods', 0, 'SPRING FLOODS', 'p'], ['trickle', 0, 'SUMMER TRICKLE', 'p'], ['water', 1, 'WATER ALL YEAR', 'n'], ['power', 1, '+ POWER', 'n'], ['tunnels', 2, 'DIVERSION TUNNELS', 'n'],
    ['concrete', 3, 'CONCRETE WALL', 'n'], ['hot', 4, 'CONCRETE GETS HOT', 'p'], ['crack', 4, 'IT WOULD CRACK', 'p'], ['blocks', 5, 'SEPARATE BLOCKS', 'n'], ['pipes', 5, 'COLD WATER PIPES', 'ok'],
    ['thick', 6, 'THICK AT THE BOTTOM', 'n'], ['arch', 7, 'ARCH SHAPE', 'ok'], ['lake', 8, 'HUGE LAKE', 'ok'], ['turbines', 9, 'TURBINES', 'n'], ['electricity', 10, 'ELECTRICITY', 'ok'], ['spillways', 11, 'SPILLWAYS', 'ok'], ['hoover', 12, 'HOOVER DAM', 'ok']],
  pins: [['LAKE', [-8, DHt - 0.2, 0]], ['ARCH DAM', [0.5, DHt + 0.6, 0]], ['POWER PLANT', [4.4, 2.0, 0]], ['SPILLWAY', [-3, DHt + 0.3, hw(DHt) + 1.4]]],
}, AS);
