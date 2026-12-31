// Igloo — snow plateau top at y P=1 (boxes leave a trench for the entrance along +x, z ±0.45). Spiral blocks, dome R=2.4 at origin.
// Cutaway (shot.cut) hides front blocks (z>0.15) and the front plateau slab to show trench, bench, warm/cold air. Snow lab at V (x-ray): ice grains + air pockets.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'alps_field'], tex: ['white_plaster_02', 'coast_sand_01', 'brown_planks_05'], mod: [] });
const V = [0, 0, -700], P = 1, R = 2.4, RH = 0.42, face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.9, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 30, radius: 600, tint: '#f2f6fb' },
  build(W) {
    const r = rngf(107), snow = W.pbr('white_plaster_02', { rep: 2, tint: '#ffffff' }), snowB = W.pbr('white_plaster_02', { rep: 1, tint: '#f6faff' });
    // plateau with trench
    const slab = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, P, z1 - z0), snow); m.position.set((x0 + x1) / 2, P / 2, (z0 + z1) / 2); m.receiveShadow = true; W.add(m); return m; };
    slab(-120, 120, -120, -0.45); W.front = slab(-120, 120, 0.45, 120); slab(-120, 0.9, -0.45, 0.45); slab(5.5, 120, -0.45, 0.45);
    W.fill = slab(0.9, 5.5, -0.45, 0.45);
    // hills of snow
    // spiral blocks
    W.blocks = []; let th = 0;
    while (true) { const turns = th / (Math.PI * 2), s = Math.max(0, (turns - 1)) * RH, phi = s / R, rr = R * Math.cos(phi); if (rr < 0.55) break;
      const w = Math.min(0.66, rr * 0.5), m = W.box(w - 0.03, RH - 0.03, 0.32, snowB, 0, 0, 0, 0.03); m.castShadow = m.receiveShadow = true; W.add(m);
      m.userData = { th, phi, rr, first: turns < 1, frac: turns % 1, base: P + R * Math.sin(phi) }; W.blocks.push(m); th += w / rr; }
    W.nB = W.blocks.length; W.firstN = W.blocks.filter(b => b.userData.first).length;
    W.key = W.box(1.1, 0.34, 1.1, snowB, 0, 0, 0, 0.05); W.key.castShadow = true; W.add(W.key);
    W.cutLine = W.add(W.flow([...Array(40)].map((_, i) => { const a = i / 39 * Math.PI * 2; return [R * Math.cos(a), P + 0.05 + RH * i / 39, R * Math.sin(a)]; }), '#ff5a3a', 0.04, 10));
    // entrance tunnel (half pipe over trench)
    W.tun = W.box(2.6, 0.9, 1.5, snowB, 3.5, P + 0.45, 0, 0.12); W.tun.castShadow = true; W.add(W.tun);
    // bench + furs
    W.bench = new THREE.Group(); W.add(W.bench); W.bench.add(W.box(2.0, 0.55, 3.6, snow, -1.1, P + 0.27, 0, 0.05)); W.bench.add(W.box(1.6, 0.08, 2.6, W.pbr('brown_planks_05', { rep: 1, tint: '#6a4a30' }), -1.1, P + 0.59, -0.2, 0.04));
    // air flows
    W.warm = [0, 1, 2].map(i => W.add(W.flow([[1.0, P + 0.4, -0.3 + i * 0.2], [0.2, P + 1.2, -0.3 + i * 0.2], [-0.8, P + 1.9, -0.3 + i * 0.2], [-1.4, P + 1.2, -0.3 + i * 0.2], [-1.2, P + 0.8, -0.3 + i * 0.2]], '#ff9a4a', 0.05, 4)));
    W.cold = [0, 1].map(i => W.add(W.flow([[6, 0.6 - i * 0.2, -0.2 + i * 0.3], [3.5, 0.3, -0.2 + i * 0.3], [1.3, 0.25, -0.2 + i * 0.3]], '#6ac8ff', 0.05, 3)));
    // quarry + knife
    const Q = [8, P, -6]; W.Q = Q; W.cutB = W.box(0.62, 0.4, 0.32, snowB, Q[0], Q[1] - 0.2, Q[2], 0.02); W.add(W.cutB);
    W.pile = [...Array(6)].map((_, i) => W.add(W.box(0.62, 0.38, 0.32, snowB, Q[0] - 1.4 + (i % 3) * 0.66, P + 0.19 + Math.floor(i / 3) * 0.4, Q[2] - 0.8, 0.02)));
    W.knife = new THREE.Group(); W.add(W.knife); W.knife.add(W.box(0.05, 0.7, 0.02, W.mat.steel, 0, -0.35, 0, 0.005)); W.knife.add(W.box(0.06, 0.25, 0.05, W.mat.woodDark, 0, 0.12, 0, 0.01));
    // thermometers
    const therm = (x, z) => { const g = new THREE.Group(); g.position.set(x, P, z); W.add(g); g.add(W.box(0.24, 1.3, 0.05, W.mat.white, 0, 0.75, -0.04, 0.02)); g.add(W.cyl(0.04, 0.04, 1.1, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 0.8, 0.01, 12));
      g.add(W.sph(0.08, new THREE.MeshBasicMaterial({ color: 0xe02a2a }), 0, 0.22, 0.01)); const f = W.cyl(0.025, 0.025, 1, new THREE.MeshBasicMaterial({ color: 0xe02a2a }), 0, 0.25, 0.01, 8); f.geometry.translate(0, 0.5, 0); g.add(f); g.userData.f = f; return g; };
    W.tOut = therm(5.2, -1.2); W.tIn = therm(-0.4, -1.2);
    // snowflakes
    const fp = []; for (let i = 0; i < 5000; i++) fp.push((r() - 0.5) * 60, r() * 14, (r() - 0.5) * 60); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
    W.flakes = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.9 })); W.flakes.frustumCulled = false; W.add(W.flakes); W.fp0 = fp.slice();
    W.gust = [0, 1, 2, 3].map(i => W.add(W.flow([...Array(30)].map((_, j) => [-14 + j, P + 0.3 + i * 0.5 + Math.sin(j * 0.5 + i) * 0.2, 4 - i * 2.4]), '#ffffff', 0.03, 6)));
    // snow lab
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB; const ice = new THREE.MeshStandardMaterial({ color: 0xe8f4ff, roughness: 0.25, metalness: 0.05 });
    for (let i = 0; i < 150; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25 + r() * 0.25, 0), ice); m.position.set((r() - 0.5) * 7, (r() - 0.5) * 7, (r() - 0.5) * 3); m.rotation.set(r() * 3, r() * 3, 0); m.scale.set(1, 0.6 + r() * 0.8, 1); LB.add(m); }
    W.pockets = [...Array(10)].map(() => { const m = W.sph(0.28, new THREE.MeshBasicMaterial({ color: 0x5ab8ff, transparent: true, opacity: 0.5, depthWrite: false }), (r() - 0.5) * 5, (r() - 0.5) * 5, 1.8); LB.add(m); return m; });
    W.heat = [-1.5, 0, 1.5].map(y => W.add(W.flow([[V[0] - 6, V[1] + y, V[2] + 2], [V[0] - 3, V[1] + y + 0.6, V[2] + 2], [V[0] - 1.5, V[1] + y - 0.5, V[2] + 2], [V[0] - 0.5, V[1] + y + 0.4, V[2] + 2], [V[0] - 2, V[1] + y + 0.9, V[2] + 2], [V[0] - 5, V[1] + y + 1.2, V[2] + 2]], '#ff8a3a', 0.07, 5)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, cut = !!s.cut;
    W.lab.visible = xr; W.front.visible = !cut;
    // block build schedule
    const nF = W.firstN, nR = W.nB - nF;
    W.blocks.forEach((b, i) => { const u = b.userData; let tb;
      if (u.first) tb = lerp(LS[3] + 0.3, LS[4] - 0.3, i / nF); else { const j = (i - nF) / nR; tb = j < 0.35 ? lerp(LS[5], LS[6] - 0.2, j / 0.35) : lerp(LS[6], LS[7] - 0.3, (j - 0.35) / 0.65); }
      const k = eo(pr(t, tb, tb + 0.35)); b.visible = k > 0 && !(cut && Math.sin(u.th) > 0.15 * 0 && R * Math.sin(u.th) > 0.15);
      let h = RH, baseY = u.base; if (u.first) { const ck = sm(pr(t, Wt('angle', 4), Wt('angle', 4) + 1.2)); h = lerp(RH, Math.max(0.08, RH * u.frac), ck); baseY = P; }
      const x = Math.cos(u.th) * u.rr, z = Math.sin(u.th) * u.rr; b.position.set(x, 0, z); b.lookAt(0, 0, 0); b.rotateX(u.phi); b.scale.set(1, h / RH, 1);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(b.quaternion); b.position.set(x, baseY + 3 * (1 - k), z).addScaledVector(up, h / 2); });
    W.cutLine.visible = t > LS[4] && t < Wt('angle', 4) + 1.5;
    const tk = Wt('key', 7) + 0.3, kk = eo(pr(t, tk, tk + 1)); W.key.visible = t > tk && !cut; W.key.position.set(0, P + R - 0.05 + 2.5 * (1 - kk), 0);
    // entrance
    const dk = sm(pr(t, LS[8] + 0.3, LS[8] + 2.3)); W.fill.visible = dk < 1; W.fill.scale.y = Math.max(0.01, 1 - dk); W.fill.position.y = P * (1 - dk) / 2; W.tun.visible = t > LS[8] + 1.5;  
    W.tun.visible = W.tun.visible && !cut;
    W.cold.forEach(f => { f.visible = cut && t > LS[8] + 2 && t < LS[10]; f.userData.speed = 1.5; });
    W.bench.visible = t > LS[9] + 0.2; W.warm.forEach(f => { f.visible = cut && t > LS[9] + 1 && t < LS[12]; f.userData.speed = 2; });
    // quarry
    const ck = pr(t, LS[2] + 0.3, LS[3] - 0.6); W.knife.visible = t > LS[2] - 0.2 && t < LS[3]; const seg = Math.min(3, Math.floor(ck * 4)), sk = (ck * 4) % 1;
    const corners = [[-0.31, -0.16], [0.31, -0.16], [0.31, 0.16], [-0.31, 0.16], [-0.31, -0.16]], ca = corners[seg], cb = corners[seg + 1];
    W.knife.position.set(W.Q[0] + lerp(ca[0], cb[0], sk), P + 0.35 - 0.25 * Math.abs(Math.sin(t * 9)), W.Q[2] + lerp(ca[1], cb[1], sk));
    const lift = eo(pr(t, LS[3] - 0.7, LS[3])); W.cutB.position.y = P - 0.2 + 0.6 * lift; W.cutB.visible = t < LS[3] + 0.5;
    W.pile.forEach((p, i) => p.visible = t > LS[2] - 0.3 && t < LS[6]);
    // thermometers
    W.tOut.visible = W.tIn.visible = t > LS[11] - 0.2 && t < LS[12]; W.tOut.userData.f.scale.y = 0.12; W.tIn.userData.f.scale.y = lerp(0.12, 0.75, sm(pr(t, LS[11] + 1, Wt('zero', 11))));
    // snow + wind
    const pa = W.flakes.geometry.attributes.position.array, w0 = W.fp0, wind = 4;
    for (let i = 0; i < pa.length; i += 3) { pa[i] = ((w0[i] + t * wind + 30) % 60 + 60) % 60 - 30; pa[i + 1] = ((w0[i + 1] - t * 1.2) % 14 + 14) % 14; pa[i + 2] = w0[i + 2] + Math.sin(t + i) * 0.3; }
    W.flakes.geometry.attributes.position.needsUpdate = true; W.flakes.visible = !xr && !(cut && t > LS[9]);
    W.gust.forEach(f => { f.visible = false; });
    W.heat.forEach(f => { f.visible = xr; f.userData.speed = 1.2; }); W.pockets.forEach((p, i) => p.material.opacity = t > Wt('pockets', 10) ? 0.4 + 0.2 * Math.sin(t * 4 + i) : 0);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [14, 2.4, 16], cam2: [12, 2.2, 13], look: [0, 2, 0], fov: 54, shadow: 40, focus: [0, 2, 0] });
    const a1 = [4, P, 6], l1 = [0, 1.8, -4], c1 = rob(a1, l1, 7, 1.6);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.4, c1[1], c1[2] + 0.4], look: [0, 2, -4], fov: 54, shadow: 30, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    const Q = [8, P, -6], a2 = [Q[0] - 2.3, P, Q[2] - 0.2];
    sh(L(2), L(3), { cam: [Q[0] + 1.2, 3, Q[2] + 6], cam2: [Q[0] + 0.9, 2.8, Q[2] + 5.5], look: [Q[0] - 0.9, 1.4, Q[2]], fov: 52, shadow: 20, focus: [Q[0], 1.4, Q[2]], robot: { at: a2, ry: face(a2, [Q[0], P, Q[2]]), anim: 'Idle' } });
    sh(L(3), L(4), { cam: [5, 4.5, 6], cam2: [4.4, 4, 6.4], look: [0, 1.2, 0], fov: 54, shadow: 20, focus: [0, 1.2, 0] });
    sh(L(4), L(5), { cam: [4.2, 2.6, 4.8], cam2: [3.6, 2.4, 5.2], look: [0, 1.3, 0], fov: 54, shadow: 20, focus: [0, 1.3, 0] });
    sh(L(5), L(6), { cam: [6, 2.4, 1.5], cam2: [5.6, 2.6, 2.6], look: [0, 1.9, 0], fov: 54, shadow: 20, focus: [0, 1.9, 0] });
    sh(L(6), L(7), { cam: [8, 4.2, 8], cam2: [9, 3.6, 6], look: [0, 2, 0], fov: 54, shadow: 25, focus: [0, 2, 0] });
    sh(L(7), L(8), { cam: [4.5, 5.6, 4.5], cam2: [4, 5.2, 5], look: [0, 3.2, 0], fov: 54, shadow: 20, focus: [0, 3.2, 0] });
    sh(L(8), L(9), { cam: [2.6, 3.2, 9], cam2: [2.2, 3, 8.4], look: [2.2, 0.9, 0], fov: 54, shadow: 20, focus: [2, 1, 0], cut: true });
    sh(L(9), L(10), { cam: [0, 2.8, 7.5], cam2: [-0.4, 2.6, 7], look: [-0.4, 1.7, 0], fov: 54, shadow: 20, focus: [-0.5, 1.7, 0], cut: true });
    sh(L(10), L(11), { cam: [V[0], V[1] + 0.5, V[2] + 11], cam2: [V[0] + 0.6, V[1] + 0.5, V[2] + 10], look: [V[0], V[1], V[2]], fov: 50, shadow: 20, focus: [V[0], V[1], V[2] + 1], xray: true });
    const a11 = [1.2, P, -0.9];
    sh(L(11), L(12), { cam: [2.2, 2.6, 9.5], cam2: [2, 2.6, 9], look: [2.2, 1.8, 0], fov: 56, shadow: 20, focus: [2, 1.6, -1], cut: true, robot: { at: a11, ry: face(a11, [2.2, 2.6, 9.5]), anim: 'Idle' } });
    const aF = [4.4, P, 3.4], lF = [0, 2, 0], cF = rob(aF, lF, 7.5, 1.6);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 0.5, cF[1] + 0.2, cF[2] + 0.3], look: [1, 1.8, 0], fov: 56, shadow: 25, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['thirty', 0, '-30°C, FREEZING WIND', 'p'], ['snow', 1, 'NOTHING BUT SNOW', 'p'], ['knife', 2, 'CUT SNOW BLOCKS', 'n'], ['circle', 3, 'FIRST ROW: A CIRCLE', 'n'], ['spiral', 4, 'SPIRAL UPWARD', 'n'],
    ['leans', 5, 'EACH BLOCK LEANS IN', 'n'], ['strongest', 6, 'DOME = STRONGEST SHAPE', 'ok'], ['key', 7, 'KEY BLOCK', 'ok'], ['entrance', 8, 'LOW ENTRANCE TRAPS COLD', 'n'], ['bench', 9, 'WARM AIR RISES TO THE BENCH', 'n'],
    ['pockets', 10, 'AIR POCKETS HOLD HEAT', 'ok'], ['zero', 11, 'INSIDE: NEAR 0°C', 'ok'], ['igloo', 12, 'IGLOO', 'ok']],
  pins: [],
}, AS);
