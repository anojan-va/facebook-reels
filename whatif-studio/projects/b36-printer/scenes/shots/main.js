// 3D printer — photoreal Three.js build reel. Printer on a workbench (bed top BT≈0.957), part prints at the bed centre from real toolpaths (TubeGeometry drawRange reveal); nozzle follows the path.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow'], tex: ['brown_planks_05', 'clay_plaster', 'metal_plate', 'weathered_brown_planks'], mod: ['potted_plant_02'] });
const BT = 0.957, LH = 0.005, N = 16, ARM = 9, PX = -0.02, cl = x => Math.max(0, Math.min(1, x));
const circ = (r, n, y, a0 = 0) => [...Array(n + 1)].map((_, i) => [PX + Math.cos(a0 + i / n * 6.283) * r, y, Math.sin(a0 + i / n * 6.283) * r]);
const layerPts = (i) => { const y = BT + LH * (i + 0.5), p = [...circ(0.03, 40, y), ...circ(0.025, 36, y, 0.1)], R = 0.021, al = i % 2;
  for (let k = 0, v = -R + 0.002; v < R; v += 0.006, k++) { const h = Math.sqrt(R * R - v * v); const a = k % 2 ? h : -h, b = -a; p.push(al ? [PX + v, y, a] : [PX + a, y, v], al ? [PX + v, y, b] : [PX + b, y, v]); }
  if (i >= ARM) { p.push([0.006, y, -0.013], [0.075, y, -0.013], [0.075, y, 0.013], [0.006, y, 0.013], [0.006, y, -0.013]); for (let k = 0, z = -0.009; z < 0.012; z += 0.006, k++) p.push(k % 2 ? [0.072, y, z] : [0.012, y, z], k % 2 ? [0.012, y, z] : [0.072, y, z]); }
  return p; };
const supPts = (i) => { const y = BT + LH * (i + 0.5), p = []; for (let k = 0, x = 0.036; x < 0.074; x += 0.0065, k++) p.push([x, y, k % 2 ? 0.011 : -0.011], [x, y, k % 2 ? -0.011 : 0.011]); return p; };
const pathOf = (pts) => { const c = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) { const a = new THREE.Vector3(...pts[i - 1]), b = new THREE.Vector3(...pts[i]); if (a.distanceTo(b) > 1e-5) c.add(new THREE.LineCurve3(a, b)); } return c; };

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 1.8 }, ground: { tex: 'brown_planks_05', rep: 2, radius: 30 },
  build(W) {
    const r = rngf(36), alu = new THREE.MeshPhysicalMaterial({ color: 0xb8bec4, metalness: 0.9, roughness: 0.3 }), blk = new THREE.MeshPhysicalMaterial({ color: 0x202224, metalness: 0.4, roughness: 0.5 });
    W.pla = new THREE.MeshPhysicalMaterial({ color: 0xff6a1a, roughness: 0.4, clearcoat: 0.3 }); W.supM = new THREE.MeshPhysicalMaterial({ color: 0xffb080, roughness: 0.6 });
    // workshop
    W.add(W.box(8, 0.02, 6, W.pbr('brown_planks_05', { rep: 1.6, tint: '#c8b49a' }), 0, 0.01, 0, 0.002)); W.add(W.box(8, 3, 0.1, W.pbr('clay_plaster', { rep: 1.2, tint: '#e8e2d6' }), 0, 1.5, -0.75, 0.01));
    const bw = W.pbr('weathered_brown_planks', { rep: 0.8, tint: '#d8c8b0' }); W.add(W.box(1.8, 0.05, 0.9, bw, 0, 0.875, -0.2, 0.01), ...[[-0.85, -0.6], [0.85, -0.6], [-0.85, 0.2], [0.85, 0.2]].map(([x, z]) => W.box(0.06, 0.85, 0.06, bw, x, 0.425, z, 0.01)));
    W.place('potted_plant_02', -0.75, -0.5, 0.9, 0, 0.9);
    // broken part + device (line 0)
    W.lamp = W.add(W.group(W.cyl(0.08, 0.09, 0.03, blk, -0.55, 0.915, 0.05, 28), W.cyl(0.01, 0.01, 0.32, alu, -0.55, 1.08, 0.05, 10), W.cyl(0.05, 0.07, 0.08, new THREE.MeshPhysicalMaterial({ color: 0x2a6a9a, roughness: 0.4 }), -0.47, 1.22, 0.05, 24)));
    W.broken = [W.add(W.box(0.03, 0.02, 0.025, W.pla, -0.42, 0.912, 0.12, 0.004)), W.add(W.box(0.03, 0.02, 0.025, W.pla, -0.37, 0.912, 0.15, 0.004))]; W.broken[0].rotation.y = 0.4; W.broken[1].rotation.y = -0.7;
    // printer frame
    W.add(W.box(0.5, 0.04, 0.5, blk, 0, 0.92, 0, 0.01)); W.frame = W.add(W.group(...[[-0.23, -0.23], [0.23, -0.23], [-0.23, 0.23], [0.23, 0.23]].map(([x, z]) => W.box(0.02, 0.56, 0.02, alu, x, 1.22, z, 0.003)), ...[-0.23, 0.23].flatMap(z => [W.box(0.48, 0.02, 0.02, alu, 0, 1.49, z, 0.003)]), ...[-0.23, 0.23].map(x => W.box(0.02, 0.02, 0.48, alu, x, 1.49, 0, 0.003))));
    W.screws = W.add(W.group(...[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z]) => W.cyl(0.004, 0.004, 0.54, W.mat.brass, x, 1.21, z, 8))));
    W.bedM = new THREE.MeshPhysicalMaterial({ color: 0x2a2c30, metalness: 0.3, roughness: 0.6, emissive: new THREE.Color(1, 0.3, 0.05), emissiveIntensity: 0 }); W.bed = W.add(W.box(0.32, 0.012, 0.32, W.bedM, 0, BT - 0.006, 0, 0.002));
    W.add(W.box(0.06, 0.03, 0.06, blk, 0, 0.955 - 0.03, 0, 0.004));
    // lift frame (y) → beam (z) → head (x)
    W.lift = new THREE.Group(); W.add(W.lift); W.lift.add(W.box(0.016, 0.016, 0.46, alu, -0.2, 0, 0, 0.003), W.box(0.016, 0.016, 0.46, alu, 0.2, 0, 0, 0.003), ...[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z]) => W.box(0.03, 0.025, 0.03, blk, x, 0, z, 0.004)));
    W.beam = new THREE.Group(); W.lift.add(W.beam); W.beam.add(W.box(0.42, 0.018, 0.018, alu, 0, 0, 0, 0.003), W.box(0.03, 0.03, 0.03, blk, -0.2, 0, 0, 0.004), W.box(0.03, 0.03, 0.03, blk, 0.2, 0, 0, 0.004));
    W.head = new THREE.Group(); W.beam.add(W.head); W.head.add(W.box(0.045, 0.04, 0.035, blk, 0, 0, 0.022, 0.004));
    W.heatM = new THREE.MeshPhysicalMaterial({ color: 0xc8ccd0, metalness: 0.8, roughness: 0.35, emissive: new THREE.Color(1, 0.25, 0.05), emissiveIntensity: 0 }); W.heater = W.box(0.022, 0.014, 0.018, W.heatM, 0, -0.035, 0.006, 0.002); W.head.add(W.heater);
    W.head.add(W.cyl(0.004, 0.004, 0.025, W.mat.steel, 0, -0.018, 0.006, 8)); const nz = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.012, 12), W.mat.brass); nz.rotation.x = Math.PI; nz.position.set(0, -0.048, 0.006); W.head.add(nz); W.head.add(W.box(0.03, 0.03, 0.01, new THREE.MeshPhysicalMaterial({ color: 0x3a7ad0, roughness: 0.4 }), 0, -0.02, 0.044, 0.003));
    W.headL = new THREE.PointLight(0xffa060, 0, 0.12, 2); W.headL.position.set(0, -0.05, 0.02); W.head.add(W.headL);
    // spool + extruder
    W.spool = new THREE.Group(); W.spool.position.set(0.33, 1.3, 0); W.add(W.spool); const sd = W.cyl(0.09, 0.09, 0.006, blk, 0, 0, 0, 40); sd.rotation.z = Math.PI / 2; const sd2 = sd.clone(); sd.position.x = -0.03; sd2.position.x = 0.03; const fil = W.cyl(0.07, 0.07, 0.054, W.pla, 0, 0, 0, 40); fil.rotation.z = Math.PI / 2; W.spool.add(sd, sd2, fil); for (let i = 0; i < 6; i++) { const sp = W.box(0.004, 0.07, 0.01, blk, 0.034, 0, 0, 0.001); sp.geometry.translate(0, 0.035, 0); sp.rotation.x = i * 1.047; W.spool.add(sp); }
    W.add(W.box(0.02, 0.24, 0.02, alu, 0.33, 1.18, -0.08, 0.003), W.cyl(0.006, 0.006, 0.1, W.mat.steel, 0.33, 1.3, 0, 8).rotateZ(Math.PI / 2));
    W.ext = W.add(W.box(0.045, 0.045, 0.045, blk, 0.2, 1.525, 0, 0.004)); W.filIn = W.add(W.tube([[0.33, 1.23, 0.07], [0.3, 1.45, 0.06], [0.22, 1.53, 0.0]], 0.0018, W.pla, 0.3, 30));
    W.bowM = new THREE.MeshPhysicalMaterial({ color: 0xf4f4f4, roughness: 0.2, transparent: true, opacity: 0.75 }); W.bow = new THREE.Mesh(new THREE.BufferGeometry(), W.bowM); W.add(W.bow);
    W.feedF = W.add(W.flow([[0.33, 1.23, 0.07], [0.3, 1.45, 0.06], [0.22, 1.53, 0.0]], '#ffb04a', 0.005, 3));
    // part layers + supports
    W.layers = [...Array(N)].map((_, i) => { const c = pathOf(layerPts(i)); const g = new THREE.TubeGeometry(c, Math.max(60, c.curves.length * 6), LH * 0.58, 6, false); const m = new THREE.Mesh(g, W.pla); m.castShadow = true; W.add(m); m.userData = { c, n: g.index.count }; return m; });
    W.sups = [...Array(ARM)].map((_, i) => { const c = pathOf(supPts(i)); const g = new THREE.TubeGeometry(c, c.curves.length * 6, LH * 0.4, 5, false); const m = new THREE.Mesh(g, W.supM); W.add(m); m.userData = { c, n: g.index.count }; return m; });
    const pg = pathOf([[-0.12, BT + 0.002, -0.13], [0.12, BT + 0.002, -0.13], [0.12, BT + 0.002, -0.12], [-0.12, BT + 0.002, -0.12]]); W.purge = new THREE.Mesh(new THREE.TubeGeometry(pg, 80, 0.0028, 6, false), W.pla); W.purge.userData = { c: pg, n: W.purge.geometry.index.count }; W.add(W.purge);
    // failed print demo: warping slab + spaghetti
    const wg = new THREE.BoxGeometry(0.15, 0.012, 0.09, 30, 1, 18); W.warpBase = wg.attributes.position.array.slice(); W.warp = new THREE.Mesh(wg, W.pla); W.warp.position.set(PX, BT + 0.006, 0); W.add(W.warp);
    const sp = [[PX, BT + 0.014, 0]]; for (let i = 0; i < 120; i++) { const l = sp[sp.length - 1]; sp.push([cl((l[0] - PX + (r() - 0.5) * 0.03) / 0.14 + 0.5) * 0.14 - 0.07 + PX, BT + 0.012 + r() * 0.05, cl((l[2] + (r() - 0.5) * 0.03) / 0.09 + 0.5) * 0.09 - 0.045]); }
    W.spag = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp.map(p => new THREE.Vector3(...p))), 900, 0.0022, 5, false), W.pla); W.spag.userData.n = W.spag.geometry.index.count; W.add(W.spag);
    // overhang droop demo
    W.droop = [...Array(5)].map((_, k) => { const z = -0.01 + k * 0.005, y = BT + LH * (ARM + 0.5); const p = [...Array(10)].map((_, i) => { const u = i / 9; return [0.006 + u * 0.07, y - Math.sin(u * Math.PI * 0.55) * 0.028 * u, z]; }); const m = W.add(W.tube(p, LH * 0.55, W.pla, 0.3, 30)); return m; });
    // flows
    W.xF = W.add(W.flow([[-0.15, 1.08, 0.2], [0.15, 1.08, 0.2]], '#ffd24a', 0.006, 4)); W.zF = W.add(W.flow([[0.24, 1.08, -0.15], [0.24, 1.08, 0.15]], '#ffd24a', 0.006, 4));
    W.heatF = [-0.1, 0, 0.1].map(x => W.add(W.flow([[x, BT + 0.005, 0.08], [x + 0.01, BT + 0.05, 0.08], [x, BT + 0.1, 0.08]], '#ff7a3a', 0.006, 3)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, v = new THREE.Vector3();
    const frameOn = t > LS[1] - 0.2; W.broken.forEach(b => { b.visible = t < LS[11]; });
    // print progress
    let P = 0, S = 0, mode = 'park';
    if (t > Wt('first', 5) - 0.2 && t < LS[7]) { mode = 'part'; P = t < LS[6] ? 0.98 * pr(t, Wt('first', 5) - 0.2, LS[6] - 0.2) : 1 + 0.98 * pr(t, Wt('next', 6) - 0.6, LS[7]); }
    if (t >= LS[7] && t < LS[8]) mode = 'fail';
    if (t >= LS[8]) { mode = 'part'; S = 0; if (t < LS[9]) P = 2 + 1.9 * pr(t, LS[8], LS[9]); else if (t < LS[10]) P = 4 + 3.9 * pr(t, LS[9], LS[10]); else if (t < LS[11]) { const k = pr(t, LS[10], LS[11]); S = Math.min(ARM, k / 0.55 * ARM); P = k < 0.55 ? 7.95 : 8 + 1.95 * (k - 0.55) / 0.45; if (k < 0.55) mode = 'sup'; } else { S = ARM; P = Math.min(N, 10 + 6 * pr(t, LS[11], LS[12] - 0.3)); } }
    if (t >= LS[10]) S = Math.max(S, t >= LS[11] ? ARM : S);
    const showPart = mode !== 'fail'; let tip = null;
    W.layers.forEach((m, i) => { const f = cl(P - i); m.visible = showPart && f > 0 && t > LS[5] - 0.5; m.geometry.setDrawRange(0, Math.floor(m.userData.n * f / 3) * 3); if (f > 0 && f < 1 && mode === 'part') tip = m.userData.c.getPointAt(Math.min(0.999, f)); });
    W.sups.forEach((m, i) => { const f = cl(S - i); m.visible = f > 0 && showPart; m.geometry.setDrawRange(0, Math.floor(m.userData.n * f / 3) * 3); if (f > 0 && f < 1 && mode === 'sup') tip = m.userData.c.getPointAt(Math.min(0.999, f)); });
    // purge line in line 4
    const pk = pr(t, Wt('thin', 4) - 0.3, LS[5] - 0.2); W.purge.visible = t > Wt('thin', 4) - 0.3; W.purge.geometry.setDrawRange(0, Math.floor(W.purge.userData.n * pk / 3) * 3); if (pk > 0 && pk < 1) tip = W.purge.userData.c.getPointAt(Math.min(0.999, pk));
    // head position
    let hx, hy, hz; if (tip) { hx = tip.x; hz = tip.z; hy = tip.y + LH * 0.5; } else if (t < LS[3] && t > LS[2] - 0.3) { const k = (t - LS[2]) * 1.3; hx = Math.sin(k * 1.7) * 0.11; hz = Math.sin(k * 1.1 + 1) * 0.11; hy = BT + 0.06; } else if (mode === 'fail') { const k = t * 2.2; hx = PX + Math.sin(k * 1.7) * 0.05; hz = Math.cos(k * 1.3) * 0.04; hy = BT + 0.065; } else { hx = 0.1; hz = 0.1; hy = BT + (t > LS[12] - 0.3 ? 0.18 : 0.06 + P * LH); }
    W.lift.position.y = hy + 0.06; W.beam.position.z = hz; W.head.position.x = hx; W.frame.visible = W.screws.visible = frameOn; W.lift.visible = frameOn && t > LS[2] - 0.3; W.bed.visible = frameOn;
    W.beam.visible = W.head.visible = W.lift.visible;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    fl(W.xF, t > Wt('left', 2) - 0.3 && t < LS[3], 1.2); fl(W.zF, t > Wt('forwards', 2) - 0.3 && t < LS[3], 1.2);
    const spoolOn = t > Wt('filament', 3) - 0.5; W.spool.visible = W.ext.visible = W.filIn.visible = W.bow.visible = spoolOn; W.spool.rotation.x = -t * 0.6 * (spoolOn ? 1 : 0); fl(W.feedF, t > Wt('feeds', 3) - 0.3 && t < LS[5], 0.8);
    if (spoolOn) { W.head.getWorldPosition(v); const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0.2, 1.55, 0), new THREE.Vector3(0.2, 1.65, 0), new THREE.Vector3(lerp(0.2, v.x, 0.5), Math.max(1.6, v.y + 0.25), v.z * 0.6), new THREE.Vector3(v.x, v.y + 0.08, v.z + 0.02), new THREE.Vector3(v.x, v.y + 0.02, v.z + 0.02)]); W.bow.geometry.dispose(); W.bow.geometry = new THREE.TubeGeometry(c, 40, 0.003, 6, false); }
    W.heatM.emissiveIntensity = t > Wt('heater', 4) - 0.3 ? 1.2 * sm(pr(t, Wt('heater', 4) - 0.3, Wt('melts', 4))) : 0; W.headL.intensity = W.heatM.emissiveIntensity * 0.4;
    // failed print demo (line 7)
    const warpK = sm(pr(t, Wt('peels', 7) - 0.3, Wt('cools', 7) + 0.4)); W.warp.visible = mode === 'fail'; if (W.warp.visible) { const a = W.warp.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = W.warpBase[i * 3], z = W.warpBase[i * 3 + 2], d = Math.max(Math.abs(x) / 0.075, Math.abs(z) / 0.045); a.setY(i, W.warpBase[i * 3 + 1] + warpK * 0.022 * Math.pow(d, 4)); } a.needsUpdate = true; W.warp.geometry.computeVertexNormals(); }
    const spk = pr(t, Wt('fails', 7) - 0.4, LS[8] - 0.1); W.spag.visible = mode === 'fail' && spk > 0; W.spag.geometry.setDrawRange(0, Math.floor(W.spag.userData.n * spk / 3) * 3);
    // heated bed
    W.bedM.emissiveIntensity = t > Wt('heats', 8) - 0.3 ? lerp(0, 0.9, sm(pr(t, Wt('heats', 8) - 0.3, Wt('bed', 8) + 0.3))) * (t > LS[9] ? 0.5 : 1) : 0; W.heatF.forEach(f => fl(f, t > Wt('heats', 8) - 0.2 && t < LS[9], 0.8));
    W.droop.forEach(m => { m.visible = t > Wt('droop', 9) - 0.6 && t < LS[10]; });
    // finished: supports snap away in the final line
    const snap = eo(pr(t, LS[12] + 0.6, LS[12] + 1.6)); W.sups.forEach(m => { m.position.set(snap * 0.12, 0, snap * 0.08); m.rotation.y = snap * 0.4; });
  },
  shots(C) {
    const { L } = C, sh = shotList();
    sh(0, L(1), { cam: [-0.25, 1.15, 0.65], cam2: [-0.3, 1.12, 0.58], look: [-0.45, 1.0, 0.08], fov: 44, shadow: 2, focus: [-0.45, 1, 0.08], robot: { at: [-1.25, 0, 0.35], ry: 1.0, anim: 'Idle', seq: [[0.5, 'ThumbsUp']] } });
    sh(L(1), L(2), { cam: [0.65, 1.35, 1.05], cam2: [0.55, 1.3, 0.9], look: [0, 1.12, 0], fov: 44, shadow: 2, focus: [0, 1.1, 0] });
    sh(L(2), L(3), { cam: [0.5, 1.4, 0.75], cam2: [0.45, 1.35, 0.68], look: [0, 1.05, 0], fov: 44, shadow: 2, focus: [0, 1.05, 0] });
    sh(L(3), L(4), { cam: [0.62, 1.48, 0.5], cam2: [0.55, 1.45, 0.42], look: [0.22, 1.32, 0], fov: 44, shadow: 2, focus: [0.25, 1.35, 0] });
    sh(L(4), L(5), { cam: [0.2, 1.0, -0.24], cam2: [0.17, 0.995, -0.22], look: [0.02, 0.975, -0.125], fov: 42, shadow: 1, focus: [0, 0.97, -0.125] });
    sh(L(5), L(6), { cam: [0.1, 1.06, 0.16], cam2: [0.08, 1.04, 0.14], look: [PX, 0.965, 0], fov: 40, shadow: 1, focus: [PX, 0.96, 0] });
    sh(L(6), L(7), { cam: [0.12, 1.0, 0.12], cam2: [0.1, 0.995, 0.1], look: [PX, 0.965, 0], fov: 40, shadow: 1, focus: [PX, 0.96, 0] });
    sh(L(7), L(8), { cam: [0.22, 1.02, 0.26], cam2: [0.2, 1.01, 0.23], look: [PX, 0.97, 0], fov: 42, shadow: 1, focus: [PX, 0.97, 0] });
    sh(L(8), L(9), { cam: [0.2, 1.08, 0.3], cam2: [0.17, 1.06, 0.26], look: [0, 0.96, 0], fov: 42, shadow: 1, focus: [0, 0.96, 0] });
    sh(L(9), L(10), { cam: [0.07, 0.99, 0.15], cam2: [0.06, 0.985, 0.13], look: [0.03, 0.985, 0], fov: 40, shadow: 1, focus: [0.04, 0.99, 0] });
    sh(L(10), L(11), { cam: [0.08, 1.0, 0.14], cam2: [0.07, 1.0, 0.12], look: [0.03, 0.98, 0], fov: 40, shadow: 1, focus: [0.04, 0.98, 0] });
    sh(L(11), L(12), { cam: [0.13, 1.06, 0.2], cam2: [0.11, 1.07, 0.17], look: [0.0, 0.99, 0], fov: 42, shadow: 1, focus: [0, 0.99, 0] });
    sh(L(12), C.DUR + 1, { cam: [1.25, 1.45, 2.1], cam2: [1.4, 1.55, 2.4], look: [0.2, 0.95, 0], fov: 44, shadow: 3, focus: [0, 1, 0] });
    return sh.list;
  },
  labels: [['spare', 0, 'NEED A SPARE PART', 'n'], ['shop', 0, 'NO SHOP SELLS IT', 'p'], ['frame', 1, 'FRAME + FLAT BED', 'n'], ['nozzle', 2, 'MOVING NOZZLE', 'n'], ['filament', 3, 'PLASTIC FILAMENT', 'n'], ['heater', 4, 'HEATER MELTS IT', 'n'], ['squeezes', 4, 'THIN LINE OF PLASTIC', 'ok'],
    ['first', 5, 'FIRST LAYER', 'n'], ['rises', 6, 'RISE + NEXT LAYER', 'ok'], ['peels', 7, 'LAYER PEELS UP', 'p'], ['fails', 7, 'PRINT FAILS', 'p'], ['heats', 8, 'HEATED BED', 'ok'], ['droop', 9, 'OVERHANG DROOPS', 'p'], ['supports', 10, 'THIN SUPPORTS', 'ok'], ['grows', 11, 'LAYER BY LAYER', 'ok'], ['printer', 12, '3D PRINTER', 'ok']],
  pins: [],
}, AS);
