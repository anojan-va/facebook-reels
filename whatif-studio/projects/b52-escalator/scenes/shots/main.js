// Escalator — photoreal Three.js build reel. Side profile in x-y, width along z. Step chain loop: top run y = Y0 + P(x) from XB to XT,
// round the top sprocket (centre XT, Y0+H-R), return run 0.9 lower, round the bottom sprocket. Each step: front (chain) wheels at its origin,
// trailing wheels 0.36 behind -> the trailing track is the front track shifted, so on the slope the tracks spread and on the flats they meet.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['stone_tiles_02', 'marble_01', 'white_plaster_02', 'metal_plate', 'dirty_concrete'], mod: ['potted_plant_02', 'planter_box_01'] });
const Y0 = 1.3, H = 4.5, T30 = Math.tan(Math.PI / 6), TR = 1.2, RUN = H / T30 + TR, XB = -2.2, XT = RUN + 2.2, R = 0.45, V = 0.55, TB = 0.36;
const P = x => x < 0 ? 0 : x < TR ? T30 * x * x / (2 * TR) : x < RUN - TR ? T30 * (TR / 2 + x - TR) : x < RUN ? H - T30 * (RUN - x) ** 2 / (2 * TR) : H;
// sampled loop
const raw = []; for (let x = XB; x < XT; x += 0.01) raw.push([x, Y0 + P(x), 0]);
for (let a = Math.PI / 2; a > -Math.PI / 2; a -= 0.01) raw.push([XT + R * Math.cos(a), Y0 + H - R + R * Math.sin(a), a - Math.PI / 2]);
for (let x = XT; x > XB; x -= 0.01) raw.push([x, Y0 + P(x) - 2 * R, -Math.PI]);
for (let a = -Math.PI / 2; a > -1.5 * Math.PI; a -= 0.01) raw.push([XB + R * Math.cos(a), Y0 - R + R * Math.sin(a), a - Math.PI / 2]);
const S = [0]; for (let i = 1; i < raw.length; i++) S.push(S[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
const TOT = S[S.length - 1] + Math.hypot(raw[0][0] - raw[raw.length - 1][0], raw[0][1] - raw[raw.length - 1][1]), DS = 0.005, U = [];
for (let s = 0, j = 0; s < TOT; s += DS) { while (j < S.length - 1 && S[j + 1] < s) j++; U.push(raw[j]); }
const at = s => U[Math.floor((((s % TOT) + TOT) % TOT) / DS) % U.length];
const NS = Math.floor(TOT / 0.42), PIT = TOT / NS;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.3, envI: 1.0 }, ground: { tex: 'stone_tiles_02', rep: 2, radius: 120, tint: '#bdb6aa' },
  build(W) {
    const r = rngf(52);
    const tile = W.pbr('marble_01', { rep: 2.5, tint: '#e2ddd4' }), plaster = W.pbr('white_plaster_02', { rep: 3 }), conc = W.pbr('dirty_concrete', { rep: 2, tint: '#cfcac2' }), plate = W.pbr('metal_plate', { rep: 0.8, tint: '#b8bcc0' });
    const steel = new THREE.MeshStandardMaterial({ color: 0x8c949a, metalness: 0.9, roughness: 0.3 }), grey = new THREE.MeshStandardMaterial({ color: 0x5a6066, metalness: 0.7, roughness: 0.45 }), dark = new THREE.MeshStandardMaterial({ color: 0x1c1e20, metalness: 0.4, roughness: 0.6 });
    const alu = new THREE.MeshStandardMaterial({ color: 0xa8acb0, metalness: 0.95, roughness: 0.32 }), yel = new THREE.MeshStandardMaterial({ color: 0xffc400, roughness: 0.5 }), glass = new THREE.MeshStandardMaterial({ color: 0xcfe6ee, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false });
    // floors: lower level (pit around the escalator), upper slab + mezzanine
    const FT = Y0 + 0.12, UT = Y0 + H + 0.12;
    W.add(W.box(XB - 0.6 + 16, FT, 16, tile, (XB - 0.6 - 16) / 2, FT / 2, 0, 0.02));
    W.floorB = W.add(W.box(30, FT, 6.05, tile, XB - 0.6 + 15, FT / 2, 3.975, 0.02)); W.add(W.box(30, FT, 6.05, tile, XB - 0.6 + 15, FT / 2, -3.975, 0.02));
    W.add(W.box(26 - XT - 0.6, 0.6, 14, conc, (26 + XT + 0.6) / 2, UT - 0.3, 0, 0.02)); W.add(W.box(26 - XT - 0.6, 0.03, 14, tile, (26 + XT + 0.6) / 2, UT + 0.015, 0, 0.01));
    W.add(W.box(XT + 0.6 + 16, 0.6, 3.4, conc, (XT + 0.6 - 16) / 2, UT - 0.3, -5.3, 0.02)); W.add(W.box(XT + 0.6 + 16, 0.03, 3.4, tile, (XT + 0.6 - 16) / 2, UT + 0.015, -5.3, 0.01));
    W.add(W.box(XT + 0.6 + 16, 1.0, 0.03, glass, (XT + 0.6 - 16) / 2, UT + 0.5, -3.6, 0.01)); W.add(W.box(XT + 0.6 + 16, 0.05, 0.06, steel, (XT + 0.6 - 16) / 2, UT + 1.0, -3.6, 0.01));
    [14, 19, 24].forEach(x => [-5, 5].forEach(z => W.add(W.cyl(0.3, 0.3, UT - 0.6 - FT, plaster, x, FT + (UT - 0.6 - FT) / 2, z, 20)))); [-10, -4, 2, 8].forEach(x => W.add(W.cyl(0.3, 0.3, UT - 0.6 - FT, plaster, x, FT + (UT - 0.6 - FT) / 2, -4.2, 20)));
    W.add(W.box(42, 14, 0.4, plaster, 5, 7, -7.2, 0.05)); for (let i = 0; i < 7; i++) { W.add(W.box(4.2, 3, 0.1, new THREE.MeshStandardMaterial({ color: 0x223344, metalness: 0.9, roughness: 0.1 }), -12 + i * 6, FT + 1.6, -6.95, 0.02)); W.add(W.box(4.2, 3, 0.1, new THREE.MeshStandardMaterial({ color: 0x223344, metalness: 0.9, roughness: 0.1 }), -12 + i * 6, UT + 1.6, -6.95, 0.02)); }
    W.place('potted_plant_02', -4.5, 2.6, 1.1, 0, FT); W.place('potted_plant_02', XT + 2.6, 2.2, 1.1, 1, UT); W.place('planter_box_01', -9, -2.5, 1.2, 0, FT);
    // people
    const cols = [0x2b4a7a, 0x7a2b2b, 0x3a6b3a, 0x6b5a2a, 0x444444, 0x8a4a7a, 0x2a6a7a], skin = [0xe0b898, 0xb88a64, 0x8a5c3c, 0xf0caa8];
    const person = (s = 1) => { const g = new THREE.Group(); const c = new THREE.MeshStandardMaterial({ color: cols[Math.floor(r() * cols.length)], roughness: 0.8 }), pm = new THREE.MeshStandardMaterial({ color: [0x22252a, 0x3a3328, 0x2a3550][Math.floor(r() * 3)], roughness: 0.8 }), sk = new THREE.MeshStandardMaterial({ color: skin[Math.floor(r() * 4)], roughness: 0.6 });
      g.add(W.cyl(0.07, 0.06, 0.85, pm, 0, 0.43, 0.1, 8), W.cyl(0.07, 0.06, 0.85, pm, 0, 0.43, -0.1, 8), W.cyl(0.2, 0.17, 0.66, c, 0, 1.18, 0, 12), W.sph(0.115, sk, 0, 1.66, 0), W.cyl(0.05, 0.045, 0.6, c, 0, 1.2, 0.25, 8), W.cyl(0.05, 0.045, 0.6, c, 0, 1.2, -0.25, 8)); g.children[2].scale.set(0.8, 1, 1.15); g.scale.setScalar(s * (0.92 + r() * 0.14)); return g; };
    W.crowd = []; for (let i = 0; i < 22; i++) { const p = person(); p.position.set(-13.5 + r() * 5.5, FT, -2 + r() * 5); p.rotation.y = -0.3 + r() * 0.6; W.add(p); p.userData.ph = r() * 6; W.crowd.push(p); }
    // lift (line 1)
    const LX = -7, LZ = -2.5; [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].forEach(([a, b]) => W.add(W.box(0.08, UT + 2.8, 0.08, steel, LX + a, (UT + 2.8) / 2, LZ + b, 0.01)));
    W.add(W.box(1.6, 0.1, 1.6, steel, LX, UT + 2.8, LZ, 0.01)); W.add(W.box(0.03, UT + 2.8, 1.6, glass, LX + 0.8, (UT + 2.8) / 2, LZ, 0.005));
    W.cab = new THREE.Group(); W.add(W.cab); W.cab.position.set(LX, FT, LZ); W.cab.add(W.box(1.4, 0.08, 1.4, steel, 0, 0.04, 0, 0.01), W.box(1.4, 0.08, 1.4, steel, 0, 2.3, 0, 0.01), W.box(0.03, 2.2, 1.4, glass, 0.7, 1.15, 0, 0.005), W.box(1.4, 2.2, 0.03, glass, 0, 1.15, 0.7, 0.005));
    [[-0.3, -0.3], [0.3, 0.1], [-0.25, 0.35]].forEach(([a, b]) => { const p = person(0.95); p.position.set(a, 0.08, b); p.rotation.y = 0.3; W.cab.add(p); });
    // truss (line 2): two side frames + cross members
    W.truss = []; W.trussA = []; const tm = (m, x, side) => { m.userData.x = x; W.add(m); W.truss.push(m); if (side > 0) W.trussA.push(m); return m; };
    [-0.78, 0.78].forEach(z => { const top = [], bot = []; for (let x = XB - 0.6; x <= XT + 0.61; x += 0.3) { top.push([x, Y0 + P(x) + 0.0, z]); bot.push([x, Y0 + P(x) - 1.55, z]); }
      for (let i = 0; i < top.length - 1; i++) { tm(W.line(top[i], top[i + 1], 0.045, grey), top[i][0], z); tm(W.line(bot[i], bot[i + 1], 0.05, grey), bot[i][0], z); }
      for (let x = XB - 0.6, k = 0; x <= XT + 0.6; x += 0.9, k++) { const a = [x, Y0 + P(x), z], b = [x, Y0 + P(x) - 1.55, z], c = [x + 0.9, Y0 + P(x + 0.9) - 1.55, z]; tm(W.line(a, b, 0.035, grey), x, z); if (x + 0.9 <= XT + 0.61) tm(W.line(a, c, 0.03, grey), x, z); } });
    for (let x = XB - 0.6; x <= XT + 0.6; x += 0.9) tm(W.line([x, Y0 + P(x) - 1.55, -0.78], [x, Y0 + P(x) - 1.55, 0.78], 0.035, grey), x, -1);
    // tracks: chain (front-wheel) track and trailing-wheel track, both sides
    const loopPts = (fn, step = 0.05) => { const o = []; for (let s = 0; s < TOT; s += step) o.push(fn(s)); o.push(o[0]); return o; };
    const trailAt = s => { const [x, y, a] = at(s); return [x - TB * Math.cos(a), y - TB * Math.sin(a)]; };
    W.trkF = new THREE.MeshStandardMaterial({ color: 0xb08a2a, metalness: 0.7, roughness: 0.4, emissive: 0xffb000, emissiveIntensity: 0 }); W.trkT = new THREE.MeshStandardMaterial({ color: 0x2a7a9a, metalness: 0.7, roughness: 0.4, emissive: 0x20c0ff, emissiveIntensity: 0 });
    W.tracks = []; [-1, 1].forEach(sg => { W.tracks.push(W.add(W.tube(loopPts(s => { const [x, y] = at(s); return [x, y, sg * 0.66]; }), 0.028, W.trkF)), W.add(W.tube(loopPts(s => { const [x, y] = trailAt(s); return [x, y, sg * 0.54]; }), 0.028, W.trkT))); });
    // sprockets + motor (line 3)
    const sprocket = (x, y) => { const g = new THREE.Group(); g.position.set(x, y, 0); W.add(g); const sh = W.cyl(0.07, 0.07, 1.5, steel, 0, 0, 0, 12); sh.rotation.x = Math.PI / 2; g.add(sh);
      [-0.6, 0.6].forEach(z => { const d = W.cyl(R - 0.03, R - 0.03, 0.05, grey, 0, 0, z, 32); d.rotation.x = Math.PI / 2; g.add(d); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, t = W.box(0.07, 0.08, 0.05, steel, Math.cos(a) * R, Math.sin(a) * R, z, 0.01); t.rotation.z = a; g.add(t); } for (let i = 0; i < 5; i++) { const sp = W.box(R * 1.7, 0.05, 0.055, steel, 0, 0, z, 0.01); sp.rotation.z = i / 5 * Math.PI; g.add(sp); } }); return g; };
    W.gTop = sprocket(XT, Y0 + H - R); W.gBot = sprocket(XB, Y0 - R);
    W.motor = new THREE.Group(); W.add(W.motor); W.motor.add(W.cyl(0.26, 0.26, 0.7, new THREE.MeshStandardMaterial({ color: 0x2a5a8a, metalness: 0.5, roughness: 0.4 }), XT - 0.55, Y0 + H - 1.55, 0, 24), W.box(0.5, 0.1, 0.55, dark, XT - 0.55, Y0 + H - 1.86, 0, 0.01), W.cyl(0.12, 0.12, 0.1, steel, XT - 0.55, Y0 + H - 1.55, 0.42, 16));
    W.motor.children[0].rotation.x = Math.PI / 2; W.motor.children[2].rotation.x = Math.PI / 2; W.motor.add(W.line([XT - 0.55, Y0 + H - 1.43, 0.45], [XT - 0.05, Y0 + H - R + 0.05, 0.45], 0.025, dark), W.line([XT - 0.55, Y0 + H - 1.67, 0.45], [XT + 0.06, Y0 + H - R - 0.07, 0.45], 0.025, dark));
    // chains (line 4) — instanced links
    const NL = Math.floor(TOT / 0.12); W.NL = NL; W.chain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.04, 0.035), new THREE.MeshStandardMaterial({ color: 0x3a3c3e, metalness: 0.85, roughness: 0.35 }), NL * 2); W.add(W.chain);
    // steps (line 5)
    W.steps = []; for (let i = 0; i < NS; i++) { const g = new THREE.Group(); W.add(g); g.add(W.box(0.4, 0.05, 1.0, plate, -0.2, 0.1, 0, 0.005), W.box(0.4, 0.052, 0.04, yel, -0.2, 0.101, 0.48, 0.003), W.box(0.4, 0.052, 0.04, yel, -0.2, 0.101, -0.48, 0.003), W.box(0.035, 0.052, 1.0, yel, -0.0175, 0.101, 0, 0.003));
      g.add(W.box(0.03, 0.22, 0.98, alu, -0.39, 0.0, 0, 0.003), W.box(TB + 0.06, 0.1, 0.03, alu, -0.18, 0.04, 0.47, 0.005), W.box(TB + 0.06, 0.1, 0.03, alu, -0.18, 0.04, -0.47, 0.005), W.box(0.4, 0.04, 0.9, alu, -0.2, 0.02, 0, 0.005));
      const wf = []; [[0, 0.62, W.trkF], [-TB, 0.5, W.trkT]].forEach(([x, z, mat]) => [-1, 1].forEach(sg => { const w = W.cyl(0.06, 0.06, 0.05, new THREE.MeshStandardMaterial({ color: mat === W.trkF ? 0x2a2a2a : 0x2a2a2a, roughness: 0.6 }), x, 0, sg * z, 16); w.rotation.x = Math.PI / 2; g.add(w); wf.push([w, mat]); }));
      g.userData = { wf }; if (i % 5 === 2) { const p = person(); p.position.set(-0.2, 0.125, (r() - 0.5) * 0.3); p.rotation.y = -Math.PI / 2 + (r() - 0.5) * 0.4; g.add(p); g.userData.rider = p; } W.steps.push(g); }
    // cladding: side panels, glass balustrade, handrail (line 11+)
    const prof = (lo, hi, x0, x1) => { const sh = new THREE.Shape(); sh.moveTo(x0, Y0 + P(x0) + lo); for (let x = x0; x <= x1; x += 0.1) sh.lineTo(x, Y0 + P(x) + lo); for (let x = x1; x >= x0; x -= 0.1) sh.lineTo(x, Y0 + P(x) + hi); return sh; };
    W.clad = []; [-1, 1].forEach(sg => { const g1 = new THREE.ExtrudeGeometry(prof(-1.68, 0.2, XB - 0.6, XT + 0.6), { depth: 0.05, bevelEnabled: false }); W.metreUV && W.metreUV(g1); const m1 = new THREE.Mesh(g1, new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.92, roughness: 0.22 })); m1.position.z = sg * 0.86 - 0.025; m1.castShadow = true; W.add(m1);
      const g2 = new THREE.ExtrudeGeometry(prof(0.2, 1.0, XB - 0.4, XT + 0.4), { depth: 0.02, bevelEnabled: false }); const m2 = new THREE.Mesh(g2, glass); m2.position.z = sg * 0.86 - 0.01; W.add(m2); W.clad.push(m1, m2); });
    const hp = []; for (let x = XB - 0.4; x <= XT + 0.4; x += 0.1) hp.push([x, Y0 + P(x) + 1.03]); const hr = []; hp.forEach(p => hr.push(p)); for (let a = Math.PI / 2; a > -Math.PI / 2; a -= 0.15) hr.push([XT + 0.4 + 0.36 * Math.cos(a), Y0 + H + 0.67 + 0.36 * Math.sin(a)]); for (let i = hp.length - 1; i >= 0; i--) hr.push([hp[i][0], hp[i][1] - 0.72]); for (let a = -Math.PI / 2; a > -1.5 * Math.PI; a -= 0.15) hr.push([XB - 0.4 + 0.36 * Math.cos(a), Y0 + 0.67 + 0.36 * Math.sin(a)]);
    [-1, 1].forEach(sg => W.clad.push(W.add(W.tube([...hr.map(p => [p[0], p[1], sg * 0.86]), [hr[0][0], hr[0][1], sg * 0.86]], 0.045, new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.55 })))));
    const HL = hp.length * 0.1; W.HL = HL; W.hp = hp; W.hMarks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.095, 0.095), new THREE.MeshStandardMaterial({ color: 0xff8a20, roughness: 0.5, emissive: 0x401800 }), 2 * Math.floor(HL)); W.add(W.hMarks);
    W.landing = [W.add(W.box(1.3, 0.05, 1.7, plate, XB - 0.4, Y0 + 0.1, 0, 0.005)), W.add(W.box(1.3, 0.05, 1.7, plate, XT + 0.4, Y0 + H + 0.1, 0, 0.005))]; W.landing.forEach(m => W.clad.push(m));
    W.flows = { up: W.add(W.flow([[-2, FT + 1.8, 0], [4.5, Y0 + 2.2 + 1.8, 0], [XT + 1.5, UT + 1.8, 0]], '#ffd24a', 0.1, 6)), back: W.add(W.flow([[XT - 0.2, Y0 + H - 0.95, 1.0], [5, Y0 + P(5) - 0.95, 1.0], [XB + 0.5, Y0 - 0.95, 1.0]], '#7ac8ff', 0.05, 6)) };
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.floorB.visible = !xr;
    // crowd sway; lift cab rides in line 1
    W.crowd.forEach(p => { p.visible = t < LS[2] || t > LS[12] - 0.3; p.rotation.z = Math.sin(t * 1.3 + p.userData.ph) * 0.015; });
    const ck = t < LS[1] ? 0 : t < LS[2] ? Math.sin(Math.PI * pr(t, LS[1] + 0.3, LS[2] - 0.2)) : 0; W.cab.position.y = Y0 + 0.12 + H * sm(Math.min(1, ck * 1.4));
    // truss grows bottom -> top
    const tk = eo(pr(t, LS[2] - 0.2, LS[3] - 0.6)), hideA = t > LS[6] - 0.2 && t < LS[11];
    W.truss.forEach(m => { m.visible = m.userData.x < XB - 0.6 + (XT - XB + 1.4) * tk && !(hideA && W.trussA.includes(m)); });
    // motor + sprockets, chains, steps
    const sv = V * Math.max(0, t - LS[4] + 0.3), mOn = t > LS[3] - 0.3; W.motor.visible = mOn; W.gTop.visible = mOn; W.gBot.visible = t > Wt('bottom', 3) - 0.5;
    W.gTop.rotation.z = W.gBot.rotation.z = -sv / R;
    const cOn = t > Wt('chains', 4) - 0.6; W.chain.visible = cOn; W.tracks.forEach(m => m.visible = cOn);
    if (cOn) { const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); let n = 0; const reveal = Math.min(1, pr(t, Wt('chains', 4) - 0.6, Wt('chains', 4) + 1.2));
      for (let i = 0; i < W.NL; i++) { const s0 = i * TOT / W.NL; if (s0 > TOT * reveal) continue; const [x, y] = at(s0 + sv), [x2, y2] = at(s0 + sv + 0.05); e.set(0, 0, Math.atan2(y2 - y, x2 - x)); q.setFromEuler(e); [-0.62, 0.62].forEach(z => { v.set(x, y, z); mm.compose(v, q, one); W.chain.setMatrixAt(n++, mm); }); }
      W.chain.count = n; W.chain.instanceMatrix.needsUpdate = true; }
    const hl = t > LS[7] - 0.2 && t < LS[10]; W.trkF.emissiveIntensity = hl ? 0.55 : 0; W.trkT.emissiveIntensity = hl ? 0.55 : 0;
    W.steps.forEach((g, i) => { const on = t > LS[5] - 0.2 + (i % NS) * (4.2 / NS); g.visible = on; if (!on) return; const [x, y, a] = at(i * PIT + sv); g.position.set(x, y, 0); g.rotation.z = a;
      g.userData.wf.forEach(([w, mat]) => { w.material.color.setHex(hl ? (mat === W.trkF ? 0xffb000 : 0x20c0ff) : 0x2a2a2a); });
      if (g.userData.rider) g.userData.rider.visible = t > LS[12] - 0.3 && a === 0 && x > XB + 0.3 && x < XT - 0.3; });
    // cladding + handrail
    const clOn = t > LS[11] - 0.4; W.clad.forEach(m => m.visible = clOn); W.hMarks.visible = clOn;
    if (clOn) { const mm = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1); let n = 0; const NM = Math.floor(W.HL);
      for (let i = 0; i < NM; i++) { const d = ((i + sv) % W.HL + W.HL) % W.HL, k = Math.min(W.hp.length - 2, Math.floor(d / 0.1)); const p = W.hp[k], p2 = W.hp[k + 1]; e.set(0, 0, Math.atan2(p2[1] - p[1], p2[0] - p[0])); q.setFromEuler(e); [-0.86, 0.86].forEach(z => { v.set(p[0], p[1], z); mm.compose(v, q, one); W.hMarks.setMatrixAt(n++, mm); }); }
      W.hMarks.count = n; W.hMarks.instanceMatrix.needsUpdate = true; }
    fl(W.flows.up, t > LS[5] + 1 && t < LS[6], 1.2); fl(W.flows.back, t > Wt('back', 10) - 0.5 && t < LS[11], 1.2);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [-19, Y0 + 2.8, 7], cam2: [-18, Y0 + 3.0, 6.4], look: [1, Y0 + 2.4, -1], fov: 56, shadow: 25, focus: [-7, Y0 + 1, 0] });
    sh(L(1), L(2), { cam: [-1.5, Y0 + 3.0, 5.5], cam2: [-1.8, Y0 + 3.6, 5.8], look: [-7.5, Y0 + 2.6, -2.5], fov: 54, shadow: 14, focus: [-7, Y0 + 2, -2.5] });
    sh(L(2), L(3), { cam: [-7, Y0 + 2.2, 9.5], cam2: [-6, Y0 + 2.8, 9.8], look: [4.5, Y0 + 2.4, 0], fov: 54, shadow: 22, focus: [3, Y0 + 2, 0] });
    sh(L(3), Wt('bottom', 3) - 0.4, { cam: [XT - 0.2, Y0 + H - 0.75, 3.3], cam2: [XT - 0.3, Y0 + H - 0.8, 3.0], look: [XT - 0.3, Y0 + H - 1.0, 0], fov: 50, shadow: 8, focus: [XT - 0.2, Y0 + H - 0.9, 0], xray: true });
    sh(Wt('bottom', 3) - 0.4, L(4), { cam: [XB - 0.6, Y0 + 0.3, 3.2], cam2: [XB - 0.5, Y0 + 0.25, 2.9], look: [XB + 0.2, Y0 - 0.4, 0], fov: 50, shadow: 8, focus: [XB, Y0 - 0.4, 0], xray: true });
    sh(L(4), L(5), { cam: [-3.5, Y0 + 0.8, 5.2], cam2: [-3.2, Y0 + 1.1, 5.0], look: [3.5, Y0 + 1.6, 0], fov: 54, shadow: 14, focus: [2, Y0 + 1, 0], xray: true });
    sh(L(5), L(6), { cam: [-6, Y0 + 2.4, 8], cam2: [-5.2, Y0 + 2.6, 7.4], look: [4.5, Y0 + 2.3, 0], fov: 54, shadow: 20, focus: [3, Y0 + 2, 0] });
    sh(L(6), L(7), { cam: [4.6, Y0 + 2.5, 5.0], cam2: [4.6, Y0 + 2.4, 4.4], look: [4.6, Y0 + P(4.6) - 0.1, 0], fov: 46, shadow: 8, focus: [4.6, Y0 + P(4.6), 0.5], xray: true });
    sh(L(7), L(8), { cam: [4.8, Y0 + P(4.8) + 0.4, 2.6], cam2: [4.7, Y0 + P(4.7) + 0.35, 2.3], look: [4.6, Y0 + P(4.6) - 0.05, 0.4], fov: 44, shadow: 6, focus: [4.6, Y0 + P(4.6), 0.55], xray: true });
    sh(L(8), L(9), { cam: [5, Y0 + P(5) + 0.4, 5.5], cam2: [4.6, Y0 + P(4.6) + 0.4, 5.2], look: [4.8, Y0 + P(4.8) - 0.15, 0], fov: 48, shadow: 10, focus: [4.8, Y0 + P(4.8), 0.5], xray: true });
    sh(L(9), L(10), { cam: [XT - 0.9, Y0 + H + 0.3, 4.4], cam2: [XT - 1.1, Y0 + H + 0.25, 4.1], look: [XT - 1.0, Y0 + H - 0.25, 0], fov: 48, shadow: 8, focus: [XT - 1, Y0 + H, 0.5], xray: true });
    sh(L(10), L(11), { cam: [XT + 0.2, Y0 + H - 0.3, 4.2], cam2: [XT + 0.0, Y0 + H - 0.4, 3.9], look: [XT - 0.9, Y0 + H - 0.65, 0], fov: 50, shadow: 8, focus: [XT - 0.5, Y0 + H - 0.5, 0.5], xray: true });
    sh(L(11), L(12), { cam: [-3.8, Y0 + 2.0, 3.0], cam2: [-3.4, Y0 + 2.1, 2.8], look: [2, Y0 + 2.1, 0.9], fov: 52, shadow: 12, focus: [0, Y0 + 1.5, 0.9] });
    sh(L(12), D + 1, { cam: [-7.5, Y0 + 2.3, 7.2], cam2: [-8.6, Y0 + 2.8, 8.2], look: [3.5, Y0 + 2.6, 0], fov: 54, shadow: 22, focus: [-4.2, Y0 + 0.8, 2.6], robot: { at: [-4.2, Y0 + 0.12, 2.6], ry: -0.9, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['floors', 0, 'TWO FLOORS', 'n'], ['hour', 0, 'THOUSANDS EVERY HOUR', 'p'], ['lift', 1, 'A LIFT CARRIES A FEW', 'p'], ['truss', 2, 'STEEL TRUSS', 'n'], ['motor', 3, 'MOTOR + GEAR', 'n'], ['bottom', 3, 'GEAR AT THE BOTTOM', 'n'], ['chains', 4, 'TWO LOOPED CHAINS', 'n'],
    ['steps', 5, 'STEPS ON THE CHAINS', 'ok'], ['flat', 6, 'HOW DO THEY STAY FLAT?', 'p'], ['wheels', 7, 'TWO PAIRS OF WHEELS', 'n'], ['tracks', 7, 'TWO SEPARATE TRACKS', 'n'], ['spread', 8, 'TRACKS SPREAD = STAIRS', 'ok'], ['together', 9, 'TRACKS MEET = FLAT', 'ok'],
    ['upside', 10, 'FLIP + RETURN UNDERNEATH', 'n'], ['handrail', 11, 'HANDRAIL, SAME SPEED', 'ok'], ['escalator', 12, 'ESCALATOR', 'ok']],
  pins: [],
}, AS);
