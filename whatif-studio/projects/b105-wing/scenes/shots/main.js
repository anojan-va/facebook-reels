// Airplane wing — runway along x at z 0; airliner (nose +x). 400 cars in a grid beside it for scale (line 0).
// Wing lab at V (x-ray): airfoil extruded along z (span ±15), streamlines over/under, low/high pressure zones, lift arrow, flap, winglet + tip vortex.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['asphalt_02', 'dirty_concrete', 'leafy_grass', 'metal_plate'], mod: ['shrub_03'] });
const V = [0, 0, -700], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const CH = 16, AOA = 0.09;
const cam = (u, m = 0.055, p = 0.4) => u < p ? m / (p * p) * (2 * p * u - u * u) : m / ((1 - p) ** 2) * ((1 - 2 * p) + 2 * p * u - u * u);
const th = u => 0.14 / 0.2 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4);
const upY = u => (cam(u) + th(u)) * CH, loY = u => (cam(u) - th(u)) * CH;
const rot = (x, y) => [x * Math.cos(AOA) + y * Math.sin(AOA), -x * Math.sin(AOA) + y * Math.cos(AOA)];

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.1, skyRadius: 330, skyHeight: 10 }, ground: { tex: 'leafy_grass', rep: 18, radius: 700, tint: '#7a8a58' },
  build(W) {
    const r = rngf(105);
    W.add(W.box(700, 0.2, 40, W.pbr('asphalt_02', { rep: 60 }), 0, 0.1, 0, 0.01)); for (let x = -340; x < 340; x += 14) W.add(W.box(7, 0.05, 0.8, new THREE.MeshBasicMaterial({ color: 0xffffff }), x, 0.22, 0, 0.01));
    W.add(W.box(140, 0.2, 60, W.pbr('dirty_concrete', { rep: 12, tint: '#c8c4bc' }), 0, 0.12, 52, 0.01));
    // cars (instanced 400)
    W.cars = new THREE.InstancedMesh(new THREE.BoxGeometry(4.2, 1.5, 1.9), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.4 }), 400); W.cars.frustumCulled = false; const m4 = new THREE.Matrix4(), col = new THREE.Color();
    for (let i = 0; i < 400; i++) { m4.makeTranslation(-46 + (i % 20) * 4.8, 1, 30 + Math.floor(i / 20) * 2.5); W.cars.setMatrixAt(i, m4); W.cars.setColorAt(i, col.set([0xc83a2e, 0x2a5aa8, 0xe8e8e8, 0x1a1a1a, 0x8a8a90, 0xe8a83a][Math.floor(r() * 6)])); } W.add(W.cars);
    // airliner
    const P = new THREE.Group(); W.add(P); W.plane = P; const wm = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.35, metalness: 0.2 });
    const fus = W.cyl(2.3, 2.3, 44, wm, 0, 4.2, 0, 32); fus.rotation.z = Math.PI / 2; P.add(fus); const nose = W.sph(2.3, wm, 22, 4.2, 0); nose.scale.set(2.2, 1, 1); P.add(nose); const tailc = W.cyl(2.3, 0.6, 10, wm, -27, 4.8, 0, 24); tailc.rotation.z = Math.PI / 2; P.add(tailc);
    P.add(W.box(40, 0.6, 4.62, new THREE.MeshStandardMaterial({ color: 0x1a4ab0 }), 0, 3.4, 0, 0.1)); for (let i = 0; i < 20; i++) [-1, 1].forEach(s => P.add(W.box(0.6, 0.6, 0.05, W.mat.black, -16 + i * 1.8, 5, s * 2.3, 0.01)));
    P.add(W.box(2.8, 1.2, 4.7, W.mat.black, 21.5, 5.4, 0, 0.3));
    const fin = new THREE.Shape(); fin.moveTo(-26, 0); fin.lineTo(-34, 0); fin.lineTo(-36, 9); fin.lineTo(-32, 9); fin.closePath(); const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.5, bevelEnabled: false }), wm); fm.position.set(0, 6, -0.25); P.add(fm);
    const wingS = (rc0, rc1, tc0, tc1, span) => { const s = new THREE.Shape(); s.moveTo(rc0, 0); s.lineTo(rc1, 0); s.lineTo(tc1, span); s.lineTo(tc0, span); s.closePath(); return s; };
    W.pw = []; [-1, 1].forEach(sd => { const wg = new THREE.ExtrudeGeometry(wingS(5, -6, -11, -14, 24), { depth: 0.7, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 2 }); wg.rotateX(Math.PI / 2); if (sd < 0) { wg.scale(1, 1, -1); wg.computeVertexNormals(); } const w = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.35, metalness: 0.2, side: THREE.DoubleSide })); w.position.set(0, 3.0, 0); w.castShadow = true; P.add(w);
      const sg = new THREE.ExtrudeGeometry(wingS(-26, -32, -34, -36, 8), { depth: 0.4, bevelEnabled: false }); sg.rotateX(Math.PI / 2); if (sd < 0) sg.scale(1, 1, -1); const st = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.35, side: THREE.DoubleSide })); st.position.set(0, 5.4, 0); P.add(st);
      const eng = W.cyl(1.3, 1.1, 6, new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.6, roughness: 0.3 }), 1, 1.4, sd * 8, 20); eng.rotation.z = Math.PI / 2; P.add(eng);
      const wl = W.box(2.4, 3, 0.3, wm, -12.4, 4.2, sd * 24.1, 0.1); wl.rotation.z = -0.35; P.add(wl);
      const fl = W.box(4, 0.3, 9, new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.4 }), -6.5, 2.4, sd * 9, 0.05); P.add(fl); W.pw.push(fl); fl.userData.flap = sd; });
    [[14, 0], [-2, 3], [-2, -3]].forEach(([x, z]) => { P.add(W.box(0.4, 2, 0.4, W.mat.steel, x, 1.4, z, 0.01)); const wh = W.cyl(0.6, 0.6, 0.5, W.mat.rubber, x, 0.6, z, 12); wh.rotation.x = Math.PI / 2; P.add(wh); });
    W.flaps = W.pw.filter(m => m.userData.flap);
    // lab
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    const af = new THREE.Shape(), N = 60; for (let i = 0; i <= N; i++) { const u = 1 - i / N; const [x, y] = rot(u * CH - CH / 2, upY(u)); i ? af.lineTo(x, y) : af.moveTo(x, y); } for (let i = 1; i <= N; i++) { const u = i / N; const [x, y] = rot(u * CH - CH / 2, loY(u)); af.lineTo(x, y); }
    W.lwing = new THREE.Mesh(new THREE.ExtrudeGeometry(af, { depth: 30, bevelEnabled: false, curveSegments: 4 }), new THREE.MeshStandardMaterial({ color: 0xe8ecf0, roughness: 0.3, metalness: 0.3 })); W.lwing.position.z = -15; W.lwgrp = new THREE.Group(); LB.add(W.lwgrp); W.lwgrp.add(W.lwing);
    const fs = new THREE.Shape(); for (let i = 0; i <= 20; i++) { const u = 1 - i / 20; const x = u * 4, y = (0.06 - 0.06 * u) * 4 + th(u) * 3; i ? fs.lineTo(x, y) : fs.moveTo(x, y); } for (let i = 1; i <= 20; i++) { const u = i / 20; fs.lineTo(u * 4, (0.06 - 0.06 * u) * 4 - th(u) * 3); }
    W.lflap = new THREE.Mesh(new THREE.ExtrudeGeometry(fs, { depth: 22, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xffb84a, roughness: 0.4 })); W.lflapG = new THREE.Group(); W.lflapG.position.set(...rot(CH / 2 - 1.5, 0), -11); W.lflapG.add(W.lflap); W.lwgrp.add(W.lflapG);
    W.wlet = W.box(5, 5, 0.4, new THREE.MeshStandardMaterial({ color: 0x3a9ae0, roughness: 0.3 }), 3, 2.6, 15.2, 0.1); W.wlet.rotation.z = -0.3; W.lwgrp.add(W.wlet);
    // streamlines (world space, in lab)
    const sl = (yo, upper) => { const pts = []; for (let x = -24; x <= 26; x += 1) { const u = (x + CH / 2) / CH; let y = yo; if (u > 0 && u < 1) y += (upper ? upY(u) : loY(u)) * Math.exp(-Math.abs(yo) / 5); else if (u >= 1) y += (upper ? 0 : 0) - (u - 1) * 2 * Math.exp(-Math.abs(yo) / 5); const [rx, ry] = rot(x, y); pts.push([V[0] + rx, V[1] + ry, V[2] + 6]); } return pts; };
    W.top = [1.2, 2.6, 4.4, 6.6].map(y => W.add(W.flow(sl(y, true), '#7ad8ff', 0.18, 6)));
    W.bot = [-1.4, -3, -5, -7.2].map(y => W.add(W.flow(sl(y, false), '#ffd0a0', 0.18, 3)));
    W.lowP = W.sph(1, new THREE.MeshBasicMaterial({ color: 0x3a7aff, transparent: true, opacity: 0.28, depthWrite: false }), 0, 3.4, 0); W.lowP.scale.set(10, 2.4, 12); LB.add(W.lowP);
    W.hiP = W.sph(1, new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.28, depthWrite: false }), 0, -2.8, 0); W.hiP.scale.set(10, 2.2, 12); LB.add(W.hiP);
    W.arrow = new THREE.Group(); W.arrow.position.set(0, 3, 6); LB.add(W.arrow); W.arrow.add(W.cyl(0.6, 0.6, 1, new THREE.MeshBasicMaterial({ color: 0x3ae07a }), 0, 0.5, 0, 12)); W.ahead = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 16), new THREE.MeshBasicMaterial({ color: 0x3ae07a })); W.arrow.add(W.ahead);
    W.vort = W.add(W.flow([...Array(60)].map((_, i) => { const a = i * 0.5, rr = 1.6; return [V[0] + 6 + i * 0.5, V[1] + Math.cos(a) * rr, V[2] + 15.5 + Math.sin(a) * rr]; }), '#ffffff', 0.15, 5));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.lab.visible = xr; W.cars.visible = t < LS[2];
    W.lwing.scale.z = Math.max(0.01, eo(pr(t, LS[2], LS[2] + 2.5))); W.lwing.position.z = -15 * W.lwing.scale.z; W.lwgrp.visible = t > LS[2] - 0.2;
    const flowOn = xr && t > LS[3] + 0.3; const fast = t > LS[4]; W.top.forEach(f => fl(f, flowOn, fast ? 9 : 4.5)); W.bot.forEach(f => fl(f, flowOn, fast ? 3 : 4.5));
    W.lowP.visible = t > LS[4] + 0.6 && t < LS[8]; W.hiP.visible = t > LS[5] + 0.6 && t < LS[8];
    W.lowP.material.opacity = W.hiP.material.opacity = 0.2 + 0.08 * Math.sin(t * 3);
    const lift = t < LS[6] ? 0 : t < LS[8] ? lerp(4, 7, sm(pr(t, LS[6], LS[8]))) : t < LS[9] ? 7 : lerp(7, 11, sm(pr(t, LS[9], LS[9] + 2))); W.arrow.visible = lift > 0 && t < LS[10]; W.arrow.children[0].scale.y = Math.max(0.01, lift); W.ahead.position.y = lift + 1.2;
    W.lwgrp.position.y = t > LS[6] && t < LS[8] ? 0.6 * sm(pr(t, LS[6], LS[7])) : 0;
    const fk = eo(pr(t, Wt('flaps', 8), Wt('flaps', 8) + 1.6)); W.lflapG.visible = t > LS[8] - 0.2 && t < LS[10]; W.lflapG.position.x = rot(CH / 2 - 1.5 + 2.2 * fk, 0)[0]; W.lflapG.position.y = rot(CH / 2 - 1.5 + 2.2 * fk, -0.6 * fk)[1]; W.lflapG.rotation.z = -0.45 * fk;
    W.wlet.visible = t > Wt('winglets', 10) && t < LS[11]; fl(W.vort, xr && t > LS[10] && t < Wt('winglets', 10) + 0.4, 5);
    // plane flaps out from line 8 on
    const pf = t > LS[8] ? eo(pr(t, LS[8], LS[8] + 2)) : 0; W.flaps.forEach(m => { m.position.x = -6.5 - 1.6 * pf; m.position.y = 2.4 - 0.5 * pf; m.rotation.z = -0.3 * pf; });
    // plane motion
    let x = 0, y = 0, pitch = 0; if (t > LS[11] - 0.5) { const k = pr(t, LS[11] - 0.5, LS[12] + 3); x = lerp(-60, 300, k * k * 0.6 + k * 0.4); if (x > 40) { pitch = Math.min(0.16, (x - 40) * 0.004); y = (x - 40) ** 1.5 * 0.03; } }
    W.plane.position.set(x, y, 0); W.plane.rotation.z = pitch;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [70, 34, 110], cam2: [62, 32, 100], look: [0, 4, 30], fov: 56, shadow: 160, focus: [0, 4, 30] });
    const a1 = [30, 0.2, 7], l1 = [0, 5, -4], c1 = rob(a1, l1, 8.5, 2.6);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.5, c1[1] + 0.2, c1[2] + 0.4], look: l1, fov: 56, shadow: 60, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    const lab = (c, l, fov = 54, ex = {}) => ({ cam: [V[0] + c[0], V[1] + c[1], V[2] + c[2]], cam2: [V[0] + c[0] * 0.95, V[1] + c[1], V[2] + c[2] * 0.95], look: [V[0] + l[0], V[1] + l[1], V[2] + l[2]], fov, shadow: 60, focus: [V[0] + l[0], V[1] + l[1], V[2] + l[2]], xray: true, ...ex });
    sh(L(2), L(3), lab([18, 10, 30], [0, 0, 0]));
    sh(L(3), L(4), lab([0, 2, 44], [0, 0, 0]));
    sh(L(4), L(5), lab([0, 3, 40], [0, 1.5, 0]));
    sh(L(5), L(6), lab([0, 0, 40], [0, -1, 0]));
    sh(L(6), L(7), lab([0, 2, 42], [0, 2, 0]));
    sh(L(7), L(8), lab([10, 6, 40], [0, 3, 0]));
    sh(L(8), L(9), lab([12, 4, 30], [6, 0, 0]));
    sh(L(9), L(10), lab([0, 4, 44], [2, 3, 0]));
    sh(L(10), L(11), lab([30, 6, 34], [10, 1, 15]));
    sh(L(11), L(12), { cam: [0, 9, 140], cam2: [60, 16, 130], look: [40, 14, 0], fov: 56, shadow: 200, focus: [40, 8, 0] });
    const aF = [150, 0.2, 26], lF = [260, 50, 0], cF = rob(aF, lF, 8, 1.4);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 1, cF[1] + 0.4, cF[2] + 1], look: [210, 16, 0], fov: 62, shadow: 120, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['cars', 0, 'AS HEAVY AS 400 CARS', 'p'], ['sky', 1, 'LIFT IT INTO THE SKY?', 'n'], ['curved', 2, 'CURVED TOP, TILTED UP', 'n'], ['flows', 3, 'AIR FLOWS OVER + UNDER', 'n'], ['pressure', 4, 'TOP: FASTER, LOW PRESSURE', 'n'],
    ['rises', 5, 'BELOW: HIGH PRESSURE', 'p'], ['pushed', 6, 'THE WING IS PUSHED UP', 'ok'], ['lift', 7, 'LIFT', 'ok'], ['flaps', 8, 'FLAPS SLIDE OUT', 'n'], ['curve', 9, 'MORE CURVE = MORE LIFT', 'ok'],
    ['winglets', 10, 'WINGLETS SAVE FUEL', 'ok'], ['runway', 11, 'LIFT-OFF!', 'ok'], ['wing', 12, 'AIRPLANE WING', 'ok']],
  pins: [],
}, AS);
