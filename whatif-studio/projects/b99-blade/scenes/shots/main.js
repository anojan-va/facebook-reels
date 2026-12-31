// Wind turbine blade — factory yard. Mould along x (-40..40) at z 0, blade halves built from a parametric airfoil shell.
// Football pitch beside it for scale (z -45). Hills scene at H: road, truck carrying a blade, finished turbine spinning.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['dirty_concrete', 'leafy_grass', 'asphalt_02', 'metal_plate', 'corrugated_iron_02', 'brown_planks_05', 'blue_metal_plate'], mod: ['shrub_03', 'shrub_04'] });
const H = [0, 0, -110], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const BL = 80, MY = 4, NU = 70, NV = 18;
const chord = u => u < 0.06 ? 4.6 : u < 0.22 ? lerp(4.6, 7, (u - 0.06) / 0.16) : lerp(7, 1.1, Math.pow((u - 0.22) / 0.78, 0.8));
const thick = u => u < 0.06 ? 2.3 : lerp(2.3, 0.25, Math.pow((u - 0.06) / 0.94, 0.6));
function shell(sign, off = 0, vmin = 0, vmax = 1) {
  const g = new THREE.BufferGeometry(), P = [], I = [];
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const u = i / NU, v = vmin + (vmax - vmin) * j / NV, c = chord(u), th = thick(u); const round = u < 0.06 ? Math.sin(Math.PI * v) : Math.pow(Math.sin(Math.PI * v), 0.7) * (v < 0.3 ? 1 : lerp(1, 0.55, (v - 0.3) / 0.7));
    P.push(-BL / 2 + u * BL, sign * (th * round + off), (v - 0.32) * c); }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; sign > 0 ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.userData.orig = Float32Array.from(P); return g;
}
const bend = (m, k) => { const p = m.geometry.attributes.position.array, o = m.geometry.userData.orig; for (let i = 0; i < p.length; i += 3) { const u = (o[i] + BL / 2) / BL; p[i + 1] = o[i + 1] + k * u * u * 9; } m.geometry.attributes.position.needsUpdate = true; };

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.2, envI: 1.1, skyRadius: 300, skyHeight: 8 }, ground: { tex: 'leafy_grass', rep: 14, radius: 900, tint: '#7a8a58' },
  build(W) {
    const r = rngf(99), conc = W.pbr('dirty_concrete', { rep: 8, tint: '#c8c4bc' });
    W.fac = new THREE.Group(); W.add(W.fac); W.fac.add(W.box(140, 0.3, 60, conc, 0, 0.15, 5, 0.02));
    // factory hall walls (back + sides, open roof)
    W.fac.add(W.box(140, 22, 1, W.pbr('corrugated_iron_02', { rep: 8, tint: '#d8dce0' }), 0, 11, 35, 0.02)); [-1, 1].forEach(s => W.fac.add(W.box(1, 22, 60, W.pbr('corrugated_iron_02', { rep: 6, tint: '#d8dce0' }), s * 70, 11, 5, 0.02)));
    // football pitch for scale
    W.pitch = new THREE.Group(); W.add(W.pitch); W.pitch.add(W.box(100, 0.1, 60, new THREE.MeshStandardMaterial({ color: 0x3a8a3a, roughness: 0.9 }), 0, 0.06, -60, 0.01));
    const wl = new THREE.MeshBasicMaterial({ color: 0xffffff }); [[0, -31, 100, 0.4], [0, -89, 100, 0.4], [0, -60, 0.4, 58]].forEach(([x, z, w, d]) => W.pitch.add(W.box(w, 0.12, d, wl, x, 0.08, z, 0.01))); [-50, 50].forEach(x => W.pitch.add(W.box(0.4, 0.12, 58, wl, x, 0.08, -60, 0.01)));
    [-50, 50].forEach(x => { W.pitch.add(W.box(0.2, 2.4, 0.2, wl, x, 1.2, -63.6, 0.01)); W.pitch.add(W.box(0.2, 2.4, 0.2, wl, x, 1.2, -56.4, 0.01)); W.pitch.add(W.box(0.2, 0.2, 7.4, wl, x, 2.4, -60, 0.01)); });
    // mould
    W.mould = new THREE.Group(); W.add(W.mould);
    const mm = W.mould; mm.add(new THREE.Mesh(shell(-1, 0.35), new THREE.MeshStandardMaterial({ color: 0x3a4a48, roughness: 0.7, metalness: 0, side: THREE.DoubleSide, emissive: 0x000000 }))); mm.children[0].position.y = MY; W.mouldM = mm.children[0].material;
    for (let x = -38; x <= 38; x += 6) { const u = (x + BL / 2) / BL; mm.add(W.box(1.2, MY - thick(u) - 0.3, chord(u) * 0.9, W.mat.dark, x, (MY - thick(u) - 0.3) / 2, chord(u) * 0.13, 0.02)); }
    mm.add(W.box(BL + 4, 0.3, 0.3, W.mat.yellow, 0, MY + 0.4, -3, 0.01)); mm.add(W.box(BL + 4, 0.3, 0.3, W.mat.yellow, 0, MY + 0.4, 5, 0.01));
    // glass layers (4 sheets)
    W.glass = [0.05, 0.1, 0.15, 0.2].map((o, i) => { const m = new THREE.Mesh(shell(-1, 0.3 - o), new THREE.MeshStandardMaterial({ color: [0xf2f4f0, 0xe4ece8, 0xf2f4f0, 0xe4ece8][i], roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })); m.position.y = MY; W.add(m); return m; });
    // core panels (balsa leading/trailing) + foam
    W.core = [[0.0, 0.25, 0xd8b878], [0.62, 0.98, 0xe8e0a0]].map(([a, b, c]) => { const m = new THREE.Mesh(shell(-1, 0.02, a, b), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, side: THREE.DoubleSide })); m.position.y = MY; W.add(m); return m; });
    // carbon spine
    W.spine = new THREE.Group(); W.add(W.spine); for (let i = 0; i < 14; i++) { const u = 0.07 + i * 0.065, x = -BL / 2 + u * BL; const th = thick(u); W.spine.add(W.box(BL * 0.066, 0.35, chord(u) * 0.22, new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.35, metalness: 0.4 }), x, MY - th * 0.95, 0.05 * chord(u), 0.02)); }
    // vacuum bag + pump + hose
    W.bag = new THREE.Mesh(shell(-1, -0.05), new THREE.MeshStandardMaterial({ color: 0x8acdf0, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })); W.bag.position.y = MY + 0.05; W.add(W.bag);
    W.pump = new THREE.Group(); W.pump.position.set(-46, 0.3, -6); W.pump.add(W.box(2.4, 1.6, 1.6, W.mat.blue, 0, 0.8, 0, 0.1)); W.pump.add(W.cyl(0.5, 0.5, 1.2, W.mat.steel, 0, 2, 0, 12)); W.add(W.pump);
    W.hose = W.add(W.tube([new THREE.Vector3(-38, MY + 0.2, 0), new THREE.Vector3(-42, MY + 1, -3), new THREE.Vector3(-46, 2.2, -6)], 0.22, W.mat.rubber));
    W.air = [-0.5, 0.5].map(o => W.add(W.flow([[30, MY - 0.4, o], [0, MY - 0.6, o], [-38, MY + 0.2, o], [-42, MY + 1, -3], [-46, 2.2, -6]], '#e8f4ff', 0.18, 4)));
    // resin (front advancing along x) + drums
    W.resin = new THREE.Mesh(shell(-1, -0.02), new THREE.MeshStandardMaterial({ color: 0x8ab84a, roughness: 0.25, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false })); W.resin.position.y = MY; W.add(W.resin);
    W.drum = W.cyl(1, 1, 2.2, W.mat.green, 46, 1.4, -6, 16); W.add(W.drum);
    W.rf = W.add(W.flow([[46, 2.6, -6], [42, MY + 1.4, -2], [36, MY + 0.2, 0], [-36, MY - 0.4, 0]], '#b0e060', 0.22, 4));
    W.heat = [-20, 0, 20].map(x => W.add(W.flow([[x, 0.5, 1], [x, MY - 1, 1]], '#ff6a3a', 0.3, 3)));
    // cured lower half + upper half
    const bm = new THREE.MeshStandardMaterial({ color: 0xd8e4c8, roughness: 0.4, side: THREE.DoubleSide }); W.bmat = bm;
    W.low = new THREE.Mesh(shell(-1, 0), bm); W.low.position.y = MY; W.add(W.low);
    W.up = new THREE.Mesh(shell(1, 0), bm); W.up.position.y = MY; W.add(W.up);
    W.glue = W.box(BL * 0.95, 0.12, 0.4, new THREE.MeshBasicMaterial({ color: 0xffd84a }), 1, MY + 0.06, -0.3, 0.01); W.add(W.glue);
    // gantry crane
    W.gantry = new THREE.Group(); W.add(W.gantry); [-1, 1].forEach(s => { W.gantry.add(W.box(1, 20, 1, W.mat.yellow, 0, 10, s * 12, 0.05)); }); W.gantry.add(W.box(1.4, 1.4, 26, W.mat.yellow, 0, 20, 0, 0.05));
    W.cab = [-30, -10, 10, 30].map(x => { const c = W.line(new THREE.Vector3(x, 20, 0), new THREE.Vector3(x, MY + 2, 0), 0.08, W.mat.dark); W.add(c); return c; });
    // bend test rig
    W.rig = new THREE.Group(); W.add(W.rig); W.rig.add(W.box(4, 10, 8, W.mat.blue, -43, 5, 0, 0.1)); W.rig.add(W.box(2, 1, 2, W.mat.yellow, 36, 0.8, 0, 0.1));
    W.pull = W.add(W.line(new THREE.Vector3(36, 1.2, 0), new THREE.Vector3(36, MY, 0), 0.1, W.mat.dark));
    // hills: road, truck with blade, turbine
    const HG = new THREE.Group(); HG.position.set(...H); W.add(HG); W.hills = HG;
    HG.add(W.box(500, 0.2, 10, W.pbr('asphalt_02', { rep: 30 }), 0, 0.1, 0, 0.01));
    for (let i = 0; i < 40; i++) { const x = -240 + r() * 480, z = (r() < 0.5 ? -1 : 1) * (12 + r() * 120); W.place(i % 2 ? 'shrub_03' : 'shrub_04', H[0] + x, H[2] + z, 3 + r() * 3, r() * 6, 0); }
    W.truck = new THREE.Group(); HG.add(W.truck); W.truck.add(W.box(5, 4, 3.4, W.mat.red, 46, 2.6, 0, 0.3)); W.truck.add(W.box(80, 0.6, 3, W.mat.dark, 2, 1.4, 0, 0.05)); for (let i = 0; i < 9; i++) [-1, 1].forEach(s => W.truck.add(W.cyl(0.6, 0.6, 0.5, W.mat.rubber, -36 + i * 10, 0.6, s * 1.4, 12)));
    W.tb = [new THREE.Mesh(shell(-1, 0), W.mat.white), new THREE.Mesh(shell(1, 0), W.mat.white)]; W.tb.forEach(m => { m.position.set(0, 4, 0); W.truck.add(m); });
    W.turb = new THREE.Group(); W.turb.position.set(70, 0, -90); HG.add(W.turb); W.turb.add(W.cyl(1.4, 2.6, 60, W.mat.white, 0, 30, 0, 24)); W.turb.add(W.box(4, 4, 10, W.mat.white, 0, 61, -2, 0.6));
    W.rotor = new THREE.Group(); W.rotor.position.set(0, 61, 3.6); W.turb.add(W.rotor); W.rotor.add(W.sph(2, W.mat.white, 0, 0, 0.5));
    for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.rotation.z = k * Math.PI * 2 / 3; const b = new THREE.Group(); b.scale.setScalar(0.6); b.position.x = BL / 2 * 0.6 + 1; b.add(new THREE.Mesh(shell(-1, 0), W.mat.white)); b.add(new THREE.Mesh(shell(1, 0), W.mat.white)); b.rotation.x = Math.PI / 2; g.add(b); W.rotor.add(g); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    const fin = t < LS[1];
    W.pitch.visible = t < LS[2];
    W.mould.visible = t > LS[2] - 0.2 && t < LS[10]; W.mould.position.y = t < LS[3] ? lerp(-MY - 1, 0, eo(pr(t, LS[2] - 0.2, LS[2] + 1.6))) : 0;
    const gp = pr(t, LS[3], LS[4] - 0.3) * 4; W.glass.forEach((m, i) => { const k = Math.max(0, Math.min(1, gp - i)); m.visible = k > 0 && t < LS[7] + 1; m.scale.x = Math.max(0.01, eo(k)); m.position.x = -BL / 2 * (1 - eo(k)); });
    W.core.forEach((m, i) => { const k = eo(pr(t, LS[4] + i * 0.8, LS[4] + 2 + i * 0.8)); m.visible = t > LS[4] && t < LS[7] + 1; m.position.y = MY + (1 - k) * 6; });
    W.spine.visible = t > LS[5] && t < LS[7] + 1; W.spine.position.y = (1 - eo(pr(t, LS[5], LS[5] + 2))) * 8;
    W.bag.visible = W.pump.visible = W.hose.visible = t > LS[6] - 0.2 && t < LS[8] + 0.5; W.bag.material.opacity = 0.45 * sm(pr(t, LS[6] - 0.2, LS[6] + 1));
    W.air.forEach(f => fl(f, t > LS[6] + 1 && t < LS[7], 5));
    const rp = pr(t, LS[7], LS[8] - 0.3); W.resin.visible = t > LS[7] && t < LS[9]; W.resin.scale.x = Math.max(0.01, rp); W.resin.position.x = BL / 2 * (1 - rp); W.drum.visible = t > LS[7] - 0.3 && t < LS[8] + 0.5; fl(W.rf, t > LS[7] && t < LS[8] - 0.3, 4);
    const ht = t > LS[8] && t < LS[9] ? sm(pr(t, LS[8], LS[8] + 1.5)) : 0; W.mouldM.emissive.setRGB(ht * 0.5, ht * 0.16, 0); W.heat.forEach(f => fl(f, ht > 0.2, 3));
    // cured halves
    W.low.visible = t > LS[8] + 0.5 || fin; W.up.visible = t > LS[9] - 0.2 || fin;
    const lowerP = eo(pr(t, LS[9], LS[10] - 1)); W.up.position.y = fin ? MY : MY + 14 * (1 - lowerP);
    W.glue.visible = t > LS[9] - 0.3 && t < LS[10] - 0.8;
    W.gantry.visible = t > LS[9] - 0.3 && t < LS[10]; W.gantry.position.x = 0; W.cab.forEach(c => { c.visible = W.gantry.visible; c.scale.y = 1; c.position.y = 0; });
    const painted = t > LS[10] + 1 || fin; W.bmat.color.set(painted ? 0xf4f6f6 : 0xd8e4c8); W.bmat.roughness = painted ? 0.3 : 0.5;
    const bt = t > Wt('bending', 10) && t < LS[11] ? 0.6 * Math.abs(Math.sin((t - Wt('bending', 10)) * 1.6)) : 0; bend(W.low, -bt); bend(W.up, -bt);
    W.rig.visible = W.pull.visible = t > LS[10] && t < LS[11]; W.pull.scale.y = 1;
    const ux = (36 + BL / 2) / BL; W.pull.position.y = 0; W.pull.visible = W.rig.visible;
    W.hills.visible = t > LS[11] - 0.2; W.fac.visible = !W.hills.visible; if (W.hills.visible) { W.low.visible = W.up.visible = false; } W.truck.position.x = lerp(-150, 40, pr(t, LS[11], LS[12] + 2));
    W.rotor.rotation.z = -t * 0.9;
    W.low.parent.visible = true;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [60, 46, -150], cam2: [50, 44, -140], look: [0, 0, -20], fov: 54, shadow: 200, focus: [0, 0, -30] });
    const a1 = [-44, 0.3, -8], l1 = [10, 4, 0], c1 = rob(a1, l1, 8.5, 3);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] - 0.6, c1[1] + 0.2, c1[2] - 0.6], look: l1, fov: 56, shadow: 80, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [-56, 18, -36], cam2: [-50, 17, -32], look: [0, 3, 0], fov: 56, shadow: 120, focus: [-10, 3, 0] });
    sh(L(3), L(4), { cam: [-30, 14, -14], cam2: [-24, 13, -12], look: [-4, 3, 1], fov: 56, shadow: 80, focus: [-10, 3, 1] });
    sh(L(4), L(5), { cam: [-16, 12, -12], cam2: [-12, 12, -11], look: [-6, 3, 1], fov: 56, shadow: 60, focus: [-8, 3, 1] });
    sh(L(5), L(6), { cam: [-46, 12, -6], cam2: [-44, 12, -5], look: [0, 2, 0.5], fov: 54, shadow: 80, focus: [-20, 2, 0] });
    sh(L(6), L(7), { cam: [-54, 10, -20], cam2: [-50, 10, -18], look: [-20, 3, 0], fov: 56, shadow: 80, focus: [-30, 3, 0] });
    sh(L(7), L(8), { cam: [50, 12, -18], cam2: [44, 12, -16], look: [10, 3, 0], fov: 56, shadow: 80, focus: [20, 3, 0] });
    sh(L(8), L(9), { cam: [10, 10, -22], cam2: [6, 10, -20], look: [-4, 2.5, 0], fov: 56, shadow: 80, focus: [0, 2.5, 0] });
    sh(L(9), L(10), { cam: [-40, 20, -46], cam2: [-34, 19, -42], look: [0, 7, 0], fov: 56, shadow: 120, focus: [0, 6, 0] });
    sh(L(10), L(11), { cam: [56, 9, -16], cam2: [54, 9.5, -17], look: [0, 6, 0], fov: 56, shadow: 120, focus: [0, 5, 0] });
    sh(L(11), L(12), { cam: [H[0] + 60, 14, H[2] + 40], cam2: [H[0] + 50, 13, H[2] + 34], look: [H[0] - 10, 4, H[2]], fov: 56, shadow: 160, focus: [H[0], 4, H[2]] });
    const aF = [H[0] + 30, 0.2, H[2] - 18], lF = [H[0] + 70, 20, H[2] - 90], cF = rob(aF, lF, 10, 2.4);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 1, cF[1] + 0.5, cF[2] + 1.5], look: lF, fov: 58, shadow: 160, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['football', 0, 'LONGER THAN A FOOTBALL FIELD', 'n'], ['light', 1, 'STRONG BUT LIGHT', 'n'], ['mould', 2, 'A GIANT MOULD', 'n'], ['glass', 3, 'GLASS FIBRE, LAYER BY LAYER', 'n'], ['balsa', 4, 'BALSA + FOAM CORE', 'n'],
    ['spine', 5, 'CARBON FIBRE SPINE', 'ok'], ['air', 6, 'SUCK OUT THE AIR', 'n'], ['resin', 7, 'RESIN SOAKS IN', 'n'], ['hardens', 8, 'HEAT HARDENS IT', 'ok'], ['glued', 9, 'TWO HALVES GLUED', 'n'],
    ['bending', 10, 'BEND-TESTED AGAIN AND AGAIN', 'ok'], ['truck', 11, '25 YEARS OF SPINNING', 'ok'], ['blade', 12, 'WIND TURBINE BLADE', 'ok']],
  pins: [],
}, AS);
