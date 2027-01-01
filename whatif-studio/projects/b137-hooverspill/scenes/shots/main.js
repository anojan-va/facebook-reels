// Hoover-style dam spillways (1 unit = 5 m). River along z (downstream +z). Arch dam around z=0, crest y=CR. Lake upstream (z<0) between canyon walls |x|<LW.
// Spillway channels at |x| in [CH0, CH1], z in [ZA, ZB], floor y=CF, weir crest y=WY with drum gates on top. Inclined tunnels inside the rock (x-ray) run to outlets downstream.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['rock_wall_10', 'dirty_concrete', 'rocky_terrain_02', 'asphalt_02', 'metal_plate'], mod: ['boulder_01'] });
const CR = 44, LW = 41, CH0 = 43, CH1 = 50, ZA = -62, ZB = -16, CF = 33, WY = 40, TOPR = 56, RIV = 2;
const tunnelPts = s => [[s * 46.5, CF + 0.5, ZB - 1], [s * 46.5, CF - 4, ZB + 4], [s * 40, 18, 14], [s * 30, RIV + 2, 52], [s * 20, RIV + 1.5, 62]];

reel({
  env: { hdri: 'goegap', sunI: 3.4, envI: 1.0, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'rocky_terrain_02', rep: 20, radius: 310, tint: '#a08a70' },
  build(W) {
    if (W.ground) W.ground.position.y = -1;
    const r = rngf(137), rock = W.pbr('rock_wall_10', { rep: 8, tint: '#e8c8a0' }), conc = W.pbr('dirty_concrete', { rep: 3, tint: '#e0d8c8' }), gateM = M(0x5a6068, 0.4, 0.7);
    W.rocks = []; const R = (w, h, d, x, y, z) => { const b = W.box(w, h, d, rock, x, y, z, 0.5); b.receiveShadow = b.castShadow = true; W.add(b); W.rocks.push(b); return b; };
    [-1, 1].forEach(s => {
      R(70, TOPR, 300, s * (CH1 + 35), TOPR / 2, 0);                                 // outer rock mass
      R(CH1 - LW, TOPR, 150 + ZA, s * (LW + CH1) / 2, TOPR / 2, (-150 + ZA) / 2);     // upstream of channel
      R(CH1 - LW, TOPR, 150 - 6 - ZB + 6, s * (LW + CH1) / 2, TOPR / 2, (ZB + 150) / 2); // from channel end downstream
      R(CH1 - 14, TOPR * 0.95, 140, s * (14 + CH1) / 2 , TOPR * 0.95 / 2, 10 + 70);   // downstream canyon walls
      R(CH1 - 30, 36, 12, s * (30 + CH1) / 2, 18, 6);                                 // rock behind dam flanks
      R(CH1 - LW, CF, ZB - ZA, s * (LW + CH1) / 2, CF / 2, (ZA + ZB) / 2);             // rock under the channel
    });
    W.river = W.add(W.pool(28, 200, '#3a6a6a', 0.9, 10)); W.river.position.set(0, RIV, 110); W.river.userData.flowDir = [0, 0.08];
    W.lake = W.add(W.pool(2 * LW, 150, '#2a5a6a', 0.9, 20)); W.lake.position.set(0, 38, -76);
    // arch dam
    W.dam = new THREE.Group(); W.add(W.dam); const ARC = 80, N = 26;
    const prof = new THREE.Shape(); prof.moveTo(-1.5, CR); prof.lineTo(2.2, CR); prof.lineTo(2.2, CR - 4); prof.quadraticCurveTo(6, 20, 22, 0); prof.lineTo(-2.5, 0); prof.closePath();
    for (let i = 0; i < N; i++) { const th0 = lerp(-0.52, 0.52, i / N), th1 = lerp(-0.52, 0.52, (i + 1) / N), th = (th0 + th1) / 2; const w = ARC * (th1 - th0) + 0.05;
      const g = new THREE.ExtrudeGeometry(prof, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); const m = new THREE.Mesh(g, conc); m.castShadow = m.receiveShadow = true;
      m.position.set(ARC * Math.sin(th), 0, ARC - ARC * Math.cos(th)); m.rotation.y = -th - Math.PI / 2; W.dam.add(m); }
    W.dam.add(W.line([-38, CR + 0.6, 12], [38, CR + 0.6, 12], 0.1, M(0xd8d8d8, 0.4, 0.5)));
    W.intakes = [-1, 1].map(s => { const t = W.cyl(2.2, 2.2, CR + 4, conc, s * 24, (CR + 4) / 2, -14, 16); W.add(t); return t; });
    // spillway channels: floor, weir, drum gates
    W.chan = []; W.gates = []; [-1, 1].forEach(s => { const fl = W.box(CH1 - CH0, 0.6, ZB - ZA, conc, s * (CH0 + CH1) / 2, CF, (ZA + ZB) / 2, 0.05); W.add(fl); W.chan.push(fl);
      const weir = W.box(CH0 - LW, WY, ZB - ZA, conc, s * (LW + CH0) / 2, WY / 2, (ZA + ZB) / 2, 0.1); W.add(weir); W.chan.push(weir);
      for (let k = 0; k < 4; k++) { const gz = ZA + 1.5 + k * 10.8; const gt = W.box(1.4, 3.2, 10, gateM, s * (LW + CH0) / 2, WY + 1.6, gz + 5, 0.1); gt.castShadow = true; W.add(gt); W.gates.push(gt); } });
    W.cutF = [-1, 1].map(s => W.add(W.smoke(s * 46, CF + 4, (ZA + ZB) / 2, 8, 14, 0xd8c8a8, 41 + s)));
    // tunnels (x-ray) + water inside + outlets
    W.xray = []; const tubeM = seeThrough(0xd8d8d8, 0.3);
    W.tubes = [-1, 1].map(s => { const c = new THREE.CatmullRomCurve3(tunnelPts(s).map(p => new THREE.Vector3(...p))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 1.6, 16, false), tubeM); W.add(m); W.xray.push(m); return { c, m }; });
    W.tubeWater = [-1, 1].map(s => { const f = W.flow(tunnelPts(s), '#7ad8ff', 0.9, 8); W.add(f); return f; });
    W.chanWater = [-1, 1].map(s => { const f = W.flow([[s * (LW - 4), WY + 2.5, -40], [s * (CH0 - 0.5), WY + 1.5, -40], [s * 46.5, CF + 1, -34], [s * 46.5, CF + 1, ZB]], '#9ae0ff', 1.3, 4); W.add(f); return f; });
    W.jets = [-1, 1].map(s => { const f = W.flow([[s * 20, RIV + 1.5, 62], [s * 12, RIV + 3, 72], [s * 6, RIV + 0.5, 82]], '#ffffff', 1.4, 4); W.add(f); return f; });
    W.spray = [-1, 1].map(s => { const sm_ = W.smoke(s * 12, RIV + 2, 72, 6, 16, 0xffffff, 45 + s); W.add(sm_); return sm_; });
    W.danger = W.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * LW, 150), new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0, depthWrite: false }))); W.danger.rotation.x = -Math.PI / 2; W.danger.position.set(0, CR + 0.05, -76);
    // tunnel interior set (inside the left tunnel, section near its lower straight part)
    const P0 = new THREE.Vector3(...tunnelPts(-1)[2]), P1 = new THREE.Vector3(...tunnelPts(-1)[3]); W.inDir = P1.clone().sub(P0).normalize(); W.inO = P0.clone().lerp(P1, 0.35);
    W.inner = new THREE.Group(); W.inner.position.copy(W.inO); W.inner.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), W.inDir); W.add(W.inner);
    const tun = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 30, 28, 1, true), W.pbr('dirty_concrete', { rep: 2, tint: '#c8c0b0' })); tun.material.side = THREE.BackSide; tun.rotation.x = Math.PI / 2; W.inner.add(tun);
    W.inLight = new THREE.PointLight(0xfff0d8, 60, 20); W.inLight.position.set(0, 0.8, -4); W.inner.add(W.inLight);
    W.inWater = []; for (let k = 0; k < 6; k++) { const f = W.flow([[-0.9 + k * 0.36, -1.25, -14], [-0.9 + k * 0.36, -1.25, 14]], '#9ae0ff', 0.08, 6); W.inner.add(f); W.inWater.push(f); }
    W.waterSheet = W.box(2.6, 0.5, 30, new THREE.MeshStandardMaterial({ color: 0x5ab8d8, transparent: true, opacity: 0.55, roughness: 0.1 }), 0, -1.2, 0, 0.01); W.inner.add(W.waterSheet);
    W.holes = [...Array(10)].map((_, k) => { const h = new THREE.Mesh(new THREE.CircleGeometry(0.35 + r() * 0.3, 10), M(0x3a2a20, 0.95)); const a = (k % 2 ? 1 : -1) * (0.8 + r() * 0.7); h.position.set(Math.sin(a) * 1.58, -Math.cos(a) * 1.58, -6 + k * 1.3 + r()); h.lookAt(0, 0, h.position.z); W.inner.add(h); return h; });
    W.debris = W.smoke(0, -1, 0, 1.2, 14, 0x8a7a6a, 47); W.inner.add(W.debris);
    W.bubbles = [...Array(40)].map(() => { const b = W.sph(0.05, glow(0xffffff, 1.5), (r() - 0.5) * 2, -1.35 + r() * 0.2, -8 + r() * 16, 6); W.inner.add(b); b.userData.ph = r(); return b; });
    W.slot = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.12, 8, 28, Math.PI * 0.9), M(0x1a1a1a, 0.9)); W.slot.rotation.z = Math.PI * 1.05; W.slot.position.z = -3; W.inner.add(W.slot);
    W.airF = [...Array(5)].map((_, k) => { const a = -0.6 + k * 0.3; const f = W.flow([[Math.sin(a) * 1.7, -Math.cos(a) * 1.7, -3], [Math.sin(a) * 1.0, -1.1, -1], [Math.sin(a) * 0.6, -1.15, 4]], '#ffffff', 0.04, 0.3); W.inner.add(f); return f; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray, ins = !!W.shot?.inside;
    W.rocks.forEach(b => b.visible = !xr); W.inner.visible = ins;
    let ll = 38; if (t > LS[1]) ll = lerp(38, 43.6, sm(pr(t, LS[1], LS[1] + 3))); if (t > LS[2]) ll = 38; if (t > LS[4]) ll = lerp(38, 41.5, sm(pr(t, LS[4], LS[4] + 1.5))); if (t > LS[5]) ll = 38; if (t > LS[7]) ll = lerp(38, 42.5, sm(pr(t, LS[7], LS[7] + 1.5))); if (t > LS[12]) ll = 38.5;
    W.lake.position.y = ll; W.danger.material.opacity = t > LS[1] + 2 && t < LS[2] ? 0.25 + 0.15 * Math.sin(t * 8) : 0;
    const ck = t > LS[2] ? sm(pr(t, LS[2] + 0.5, LS[3])) : 0; W.chan.forEach(m => { m.visible = ck > 0.01; }); W.chan.forEach((m, i) => { if (i % 2 === 0) m.scale.z = Math.max(0.02, ck); });
    W.cutF.forEach(s => s.userData.update(t, t > LS[2] && t < LS[3] ? 1 : 0, 1.5));
    const gOn = t > LS[3]; const gLow = (t > LS[4] + 0.3 && t < LS[5] + 0.5) || (t > LS[7] + 0.3 && t < LS[12]); W.gates.forEach((g, i) => { g.visible = gOn && t > LS[3] + (i % 4) * 0.4; g.position.y = lerp(g.position.y, gLow ? WY - 1.2 : WY + 1.6, 0.15); });
    const spill = (t > LS[4] + 0.6 && t < LS[5] + 2) || (t > LS[7] + 0.8 && t < LS[12]); W.chanWater.forEach(f => fl(f, spill && ck > 0.9, 3));
    const tk = t > LS[5] ? sm(pr(t, LS[5], LS[6])) : 0; W.tubes.forEach(({ m }) => { m.visible = xr && tk > 0.01; m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * Math.min(1, tk)) - (Math.floor(m.geometry.index.count * Math.min(1, tk)) % 3)); });
    const tw = (t > LS[6] + 1 && t < LS[7] - 0.3) || (t > LS[7] + 1.5 && t < LS[12]); W.tubeWater.forEach(f => fl(f, xr && tw, 4));
    const jt = t > LS[7] + 2 && t < LS[12] + 2; W.jets.forEach(f => fl(f, jt, 4)); W.spray.forEach(s => s.userData.update(t, jt ? 1 : 0, 2));
    // interior
    W.inWater.forEach(f => fl(f, ins, t > LS[11] ? 5 : 7)); W.waterSheet.visible = ins;
    const hk = t > LS[8] + 0.6 ? sm(pr(t, LS[8] + 0.6, LS[9])) : 0; W.holes.forEach((h, k) => { h.visible = hk > k / 10 && t < LS[10] + 1.2; h.scale.setScalar(Math.max(0.01, Math.min(1, (hk - k / 10) * 5))); });
    W.debris.userData.update(t, ins && t > LS[8] + 0.8 && t < LS[10] ? 1 : 0, 1.5);
    const soft = t > LS[10] + 1.5; W.bubbles.forEach(b => { const on = ins && t > LS[9] && t < LS[12]; b.visible = on; const f = (t * (soft ? 0.6 : 1.4) + b.userData.ph) % 1; b.scale.setScalar(soft ? 0.6 + f * 0.8 : (f < 0.8 ? 0.5 + f * 1.2 : 2.5 * (1 - (f - 0.8) / 0.2) + 0.01)); b.material.color.setRGB(soft ? 1.2 : 2.2, soft ? 1.4 : 1.3, soft ? 1.6 : 0.6); });
    W.slot.visible = ins && t > LS[10]; W.airF.forEach(f => fl(f, ins && t > LS[10] + 0.5, 1.5));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [10, 110, 160], cam2: [6, 104, 145], look: [0, 30, -30], fov: 56, shadow: 160 });
    sh(L(1), L(2), { cam: [-20, 50, 40], cam2: [-16, 49, 34], look: [0, 40, -40], fov: 58, shadow: 100 });
    sh(L(2), L(3), { cam: [46.5, 68, -14], cam2: [46.5, 66, -18], look: [46.5, 33, -56], fov: 58, shadow: 100 });
    sh(L(3), L(4), { cam: [30, 48, -30], cam2: [32, 48, -34], look: [42, 41, -45], fov: 56, shadow: 60 });
    sh(L(4), L(5), { cam: [28, 50, -20], cam2: [30, 50, -26], look: [45, 37, -42], fov: 58, shadow: 60 });
    sh(L(5), L(6), { cam: [110, 50, -30], cam2: [104, 46, -20], look: [40, 25, 0], fov: 58, shadow: 140, xray: true });
    sh(L(6), L(7), { cam: [100, 30, 60], cam2: [96, 24, 70], look: [30, 14, 30], fov: 58, shadow: 140, xray: true });
    sh(L(7), L(8), { cam: [0, 30, 140], cam2: [6, 26, 126], look: [0, 18, 50], fov: 58, shadow: 160 });
    sh(L(8), L(9), { cam: [0, 0, 0], look: [0, 0, 1], fov: 66, shadow: 10, inside: true, rel: [0.6, 0.3, -12, 0, -0.9, 6] });
    sh(L(9), L(10), { cam: [0, 0, 0], look: [0, 0, 1], fov: 62, shadow: 10, inside: true, rel: [0.9, -0.3, -8, -0.2, -1.3, -2] });
    sh(L(10), L(11), { cam: [0, 0, 0], look: [0, 0, 1], fov: 64, shadow: 10, inside: true, rel: [0.7, 0.2, -9, 0, -1.0, -2] });
    sh(L(11), L(12), { cam: [-90, 40, 110], cam2: [-80, 36, 100], look: [-10, 14, 40], fov: 58, shadow: 160, xray: true });
    const cF = [-8, CR + 1.6 + 0.6, 6], aF = inView(cF, [10, 30, -40], 4.5, CR + 0.6, 0.9);
    sh(L(12), D + 1, { cam: cF, cam2: [-8.5, CR + 2.4, 6.6], look: [10, 34, -40], fov: 58, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    // convert tunnel-relative cameras to world coords
    const P0 = new THREE.Vector3(...tunnelPts(-1)[2]), P1 = new THREE.Vector3(...tunnelPts(-1)[3]), dir = P1.clone().sub(P0).normalize(), O = P0.clone().lerp(P1, 0.35), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    const w = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(q).add(O).toArray();
    sh.list.forEach(s => { if (s.rel) { const [cx, cy, cz, lx, ly, lz] = s.rel; s.cam = w(cx, cy, cz); s.cam2 = w(cx, cy, cz + 1.2); s.look = w(lx, ly, lz); s.look2 = w(lx, ly, lz + 1.2); } });
    return sh.list;
  },
  labels: [['lake', 0, 'A HUGE LAKE', 'n'], ['flood', 1, 'IT MUST NEVER OVERTOP', 'p'], ['channel', 2, 'A CHANNEL IN THE CANYON WALL', 'n'], ['gates', 3, 'STEEL DRUM GATES', 'n'], ['spills', 4, 'GATES LOWER, WATER SPILLS', 'n'],
    ['tunnel', 5, 'A 15 M SLOPING TUNNEL', 'n'], ['river', 6, 'DOWN TO THE RIVER', 'n'], ['spillways', 7, 'THE SPILLWAYS OPEN', 'n'], ['holes', 8, 'HOLES TORN IN THE CONCRETE', 'p'], ['bubbles', 9, 'BUBBLES CHEW THE WALLS', 'p'],
    ['air', 10, 'AIR SLOTS SOFTEN THE BUBBLES', 'ok'], ['safely', 11, 'NOW IT FLOWS SAFELY', 'ok'], ['Hoover', 12, 'HOOVER DAM SPILLWAY', 'ok']],
  pins: [],
}, AS);
