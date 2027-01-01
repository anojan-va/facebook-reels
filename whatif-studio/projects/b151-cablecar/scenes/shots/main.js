// Cable car (1 unit = 1 m, mountain compressed). Slope rises along x: H(x) from 0 (x<-100) to 110 (x>90). Line corridor at z=0 (smooth), noise elsewhere.
// Supports: bottom station x=-95, towers at -50,-10,30,65, top station x=92. Up rope at z=+3, down rope at z=-3, parabolic sag between supports.
// Loop u in [0,1): u<0.5 up side (f=2u), else down side (f=2(u-0.5) from the top). Hero cabin is driven separately for lines 5-7.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['alps_field', 'hilly_terrain_01'], tex: ['dry_ground_rocks', 'dirty_concrete', 'asphalt_02'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const s3 = v => v * v * (3 - 2 * v), H = x => 110 * s3(Math.max(0, Math.min(1, (x + 100) / 190)));
const NZ = (x, z) => { const k = Math.min(1, Math.max(0, (Math.abs(z) - 10) / 25)); return k * (Math.sin(x * 0.07) * Math.cos(z * 0.09) * 2.5 + Math.sin(x * 0.19 + z * 0.13) * 1.2 + Math.abs(z) * 0.015); };
const XB = -95, XT = 92, TW = [-50, -10, 30, 65], YB = H(XB) + 0.5, YT = H(XT) + 0.5;
const SX = [XB, ...TW, XT], SY = [YB + 6, ...TW.map(x => H(x) + 16), YT + 6];
const ropeY = x => { let i = 0; while (i < SX.length - 2 && x > SX[i + 1]) i++; const u = Math.max(0, Math.min(1, (x - SX[i]) / (SX[i + 1] - SX[i]))); return lerp(SY[i], SY[i + 1], u) - 4 * 0.025 * (SX[i + 1] - SX[i]) * u * (1 - u); };
const loopPos = u => { u = ((u % 1) + 1) % 1; if (u < 0.5) { const x = lerp(XB + 2, XT - 2, u * 2); return [x, ropeY(x), 3]; } const x = lerp(XT - 2, XB + 2, (u - 0.5) * 2); return [x, ropeY(x), -3]; };
const heroX = (t, LS) => t < LS[6] ? lerp(-72, -68, pr(t, LS[5], LS[6])) : t < LS[7] ? lerp(-99, -96.5, pr(t, LS[6], LS[7] - 0.3)) : lerp(-96.5, -70, eo(pr(t, LS[7] + 0.6, LS[8])) * 0.0 + pr(t, LS[7] + 0.6, LS[8]) ** 1.6);

reel({
  env: { hdri: 'alps_field', sunI: 3.0, envI: 1.0, skyRadius: 330, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 40, radius: 330, tint: '#7a8060' },
  build(W) {
    const r = rngf(151), conc = W.pbr('dirty_concrete', { rep: 3, tint: '#b8b4ac' }), steel = M(0x7a848c, 0.4, 0.75), red = M(0xc8281e, 0.35, 0.4);
    const g = new THREE.PlaneGeometry(500, 420, 200, 168); g.rotateX(-Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, H(x) + NZ(x, z) - 0.05); } g.computeVertexNormals();
    W.terrain = new THREE.Mesh(g, W.pbr('dry_ground_rocks', { rep: 70, tint: '#b8b890' })); W.terrain.receiveShadow = true; W.add(W.terrain);
    for (let i = 0; i < 160; i++) { const x = -150 + r() * 300, z = (r() < 0.5 ? -1 : 1) * (8 + r() * 110); W.place(i % 4 ? (i % 2 ? 'shrub_03' : 'shrub_04') : 'boulder_01', x, z, 1.5 + r() * 2.5, r() * 6, H(x) + NZ(x, z) - 0.2); }
    // stations
    const station = (x, y, top) => { const s = new THREE.Group(); s.position.set(x, 0, 0); W.add(s); s.add(W.box(22, y + 2, 24, conc, 0, (y - 2) / 2, 0, 0.2)); s.add(W.box(24, 0.6, 14, M(0x5a6a7a, 0.4, 0.6), -1, y + 9.5, 0, 0.05));
      [[-10, -6], [-10, 6], [8, -6], [8, 6]].forEach(([a, b]) => s.add(W.box(0.5, 9.5, 0.5, steel, a, y + 4.75, b, 0.02))); s.add(W.box(14, 0.15, 1.2, M(0x8a8e92, 0.4, 0.7), 0, y + 6.6, 3, 0.02)); s.add(W.box(14, 0.15, 1.2, M(0x8a8e92, 0.4, 0.7), 0, y + 6.6, -3, 0.02));
      const wheel = new THREE.Group(); wheel.position.set(top ? 4 : -4, y + 6, 0); s.add(wheel); const rim = new THREE.Mesh(new THREE.TorusGeometry(3, 0.18, 8, 48), M(0xe8c82a, 0.4, 0.6)); rim.rotation.x = Math.PI / 2; wheel.add(rim); for (let k = 0; k < 6; k++) { const sp = W.box(6, 0.15, 0.15, steel, 0, 0, 0, 0.01); sp.rotation.y = k * Math.PI / 6; wheel.add(sp); } wheel.add(W.cyl(0.5, 0.5, 1, steel, 0, 0.6, 0, 12));
      s.userData.wheel = wheel; s.scale.y = 1; return s; };
    W.stB = station(XB, YB, false); W.stT = station(XT, YT, true);
    W.motor = W.box(3, 2.2, 2.4, M(0x2a5a9a, 0.4, 0.6), XT + 4, YT + 8.6, 0, 0.1); W.add(W.motor); W.add(W.cyl(0.25, 0.25, 1.8, steel, XT + 4, YT + 7.3, 0, 8));
    W.add(W.box(20, 0.2, 20, conc, XT + 6, YT + 0.1, 16, 0.05));
    // counterweight pit (bottom station, x-ray)
    W.pit = W.add(W.box(5, 14, 5, seeThrough(0x9aa4ac, 0.18), XB - 9, YB - 7, 0, 0.01)); W.weight = W.add(W.box(3.2, 4, 3.2, conc, XB - 9, YB - 9, 0, 0.1)); W.add(W.cyl(0.8, 0.8, 0.4, steel, XB - 9, YB + 6, 0, 16).rotateX(Math.PI / 2));
    W.wRope = W.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 6), M(0x2a2a2a, 0.5, 0.6))); W.hRope = W.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 6), M(0x2a2a2a, 0.5, 0.6))); W.hRope.rotation.z = Math.PI / 2;
    W.xray = [W.pit];
    // towers
    W.towers = TW.map((x, k) => { const t = new THREE.Group(), h = 16, y0 = H(x); t.position.set(x, y0, 0); W.add(t); [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([a, b]) => { const l = W.box(0.35, h, 0.35, steel, a * 0.6, h / 2, b * 0.6, 0.02); l.rotation.z = -a * 0.03; l.rotation.x = b * 0.03; t.add(l); }); for (let y = 2; y < h; y += 3) t.add(W.box(1.8, 0.15, 1.8, steel, 0, y, 0, 0.01)); t.add(W.box(1, 0.5, 8, steel, 0, h - 0.6, 0, 0.02));
      t.userData.sheaves = []; [-3, 3].forEach(z => { t.add(W.box(3.4, 0.2, 0.5, steel, 0, h - 0.45, z, 0.01)); [-1.2, -0.4, 0.4, 1.2].forEach(dx => { const w = W.cyl(0.32, 0.32, 0.14, M(0xd8d8d8, 0.3, 0.8), dx, h - 0.2, z + 0.32, 14); w.rotation.x = Math.PI / 2; t.add(w); t.userData.sheaves.push(w); }); }); return t; });
    // ropes
    W.ropes = [3, -3].map(z => { const pts = []; for (let x = XB - 4; x <= XT + 4; x += 1) pts.push(new THREE.Vector3(x, ropeY(Math.max(XB, Math.min(XT, x))), z)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, 0.16, 6), M(0x2a2a2e, 0.35, 0.8)); m.userData.n = m.geometry.index.count; W.add(m); return m; });
    W.beads = [...Array(40)].map(() => W.add(W.sph(0.2, M(0xe8c82a, 0.4, 0.6), 0, 0, 0, 6)));
    // cabins
    const cabin = () => { const c = new THREE.Group(); const body = new THREE.Group(); body.position.y = -3.6; c.add(body); body.add(W.box(2.4, 2.1, 2.2, red, 0, 0, 0, 0.25)); body.add(W.box(2.45, 0.7, 2.25, M(0x1a2a3a, 0.05, 0.6), 0, 0.35, 0, 0.1)); body.add(W.box(2.6, 0.2, 2.4, M(0xd8d8d8, 0.4, 0.4), 0, 1.15, 0, 0.05));
      body.add(W.box(0.15, 2.5, 0.15, steel, 0, 2.4, 0, 0.01)); const jawA = W.box(0.5, 0.35, 0.18, M(0x3a3a3a, 0.4, 0.7), 0, 3.6 - 0.05, 0.22, 0.02), jawB = W.box(0.5, 0.35, 0.18, M(0x3a3a3a, 0.4, 0.7), 0, 3.6 - 0.05, -0.22, 0.02); c.add(jawA, jawB); c.userData = { body, jawA, jawB }; jawA.position.y = jawB.position.y = 0; c.traverse(o => { if (o.isMesh) o.castShadow = true; }); return c; };
    W.cabins = [...Array(8)].map(() => { const c = cabin(); W.add(c); return c; }); W.hero = cabin(); W.add(W.hero);
    W.people = [...Array(3)].map((_, k) => { const p = new THREE.Group(); p.add(W.cyl(0.22, 0.22, 1.1, M([0x2a4a8a, 0xd84a2a, 0x3a3a3a][k], 0.7), 0, 0.55, 0, 8)); p.add(W.sph(0.17, M(0xe8c8a8, 0.6), 0, 1.3, 0, 8)); W.add(p); return p; });
  },
  update(W, C, t) {
    const { LS } = C, xr = !!W.shot?.xray;
    W.terrain.visible = !xr; [W.stB, W.stT].forEach((s, k) => { const k2 = sm(pr(t, LS[1] + k * 0.6, LS[1] + 1.8 + k * 0.6)); s.visible = k2 > 0.01; s.scale.y = Math.max(0.01, k2); });
    W.towers.forEach((tw, k) => { const k2 = sm(pr(t, LS[2] + 0.3 + k * 0.8, LS[2] + 1.6 + k * 0.8)); tw.visible = k2 > 0.01; tw.scale.y = Math.max(0.01, k2); });
    const rk = pr(t, LS[3] + 0.3, LS[4] - 0.5); W.ropes.forEach(m => { m.visible = rk > 0; m.geometry.setDrawRange(0, Math.floor(m.userData.n * rk / 6) * 6); });
    const run = t > LS[4] + 0.8, tr = run ? t - LS[4] - 0.8 : 0, spd = 0.022; const wr = tr * 2.4; W.stB.userData.wheel.rotation.y = wr; W.stT.userData.wheel.rotation.y = -wr; W.towers.forEach(tw => tw.userData.sheaves.forEach(w => w.rotation.y = wr * 3));
    W.beads.forEach((b, k) => { const p = loopPos(k / 40 + tr * spd); b.visible = run && t < LS[5]; b.position.set(p[0], p[1] + 0.05, p[2]); });
    const cOn = t > LS[5]; W.cabins.forEach((c, k) => { const p = loopPos(k / 8 + 0.03 + tr * spd); c.visible = cOn && !(t > LS[6] && t < LS[8] && p[0] < -80); c.position.set(...p); c.userData.body.rotation.x = Math.sin(t * 1.3 + k) * 0.03; c.userData.jawA.position.z = 0.2; c.userData.jawB.position.z = -0.2; });
    const hx = heroX(t, LS), h = W.hero; h.visible = t > LS[5] && t < LS[9]; h.position.set(hx, t >= LS[6] && t < LS[7] ? YB + 6 : ropeY(hx), 3);
    const open = t > LS[6] + 0.3 && t < LS[7] + 0.4 ? 0.35 : 0.2; h.userData.jawA.position.z = open; h.userData.jawB.position.z = -open;
    h.userData.body.rotation.x = t > LS[7] + 0.6 ? Math.sin((t - LS[7]) * 2.4) * 0.12 * Math.exp(-(t - LS[7] - 0.6) * 0.4) : 0;
    W.people.forEach((p, k) => { const kk = pr(t, LS[6] + 1 + k * 0.6, LS[6] + 2.5 + k * 0.6); p.visible = t > LS[6] && t < LS[7] + 0.5 && kk < 1; p.position.set(-97.5 + k * 0.6, YB, 6.5 - kk * 3.2); });
    const heat = sm(pr(t, LS[9] + 0.8, LS[10] - 0.5)), wy = YB - 9 - heat * 2.5; W.weight.position.y = wy; W.wRope.position.set(XB - 9, (wy + 2 + YB + 5.6) / 2, 0); W.wRope.scale.y = YB + 5.6 - wy - 2; W.hRope.position.set(XB - 6.5, YB + 6.4, 0); W.hRope.scale.y = 5;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR, LS = [...Array(13)].map((_, i) => L(i));
    const c0 = [-118, H(-118) + 1.9, 16], l0 = [-40, 14, 0], a0 = inView(c0, l0, 5.3, 0, 0.4); a0[1] = H(a0[0]) + NZ(a0[0], a0[2]);
    sh(0, L(1), { cam: c0, cam2: [-118.5, H(-118) + 2, 16.5], look: l0, fov: 60, shadow: 40, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [-160, 55, 130], cam2: [-155, 54, 126], look: [0, 55, 0], fov: 58, shadow: 160 });
    sh(L(2), L(3), { cam: [-100, 38, 75], cam2: [-95, 40, 72], look: [0, 50, 0], fov: 58, shadow: 140 });
    sh(L(3), L(4), { cam: [-125, 25, 60], cam2: [-122, 28, 58], look: [-20, 45, 0], fov: 58, shadow: 160 });
    sh(L(4), L(5), { cam: [XT - 8, YT + 11, 16], cam2: [XT - 7, YT + 11.5, 15], look: [XT + 3, YT + 7, 0], fov: 58, shadow: 30 });
    const h5a = heroX(L(5) + 0.01, LS), h5b = heroX(L(6) - 0.01, LS);
    sh(L(5), L(6), { cam: [h5a + 3, ropeY(h5a) - 1.5, 9], cam2: [h5b + 3, ropeY(h5b) - 1.5, 9], look: [h5a, ropeY(h5a) - 1, 3], look2: [h5b, ropeY(h5b) - 1, 3], fov: 56, shadow: 20 });
    sh(L(6), L(7), { cam: [XB + 4, YB + 3.5, 13], cam2: [XB + 3.5, YB + 3.4, 12.5], look: [XB - 2.5, YB + 3, 3], fov: 58, shadow: 30 });
    sh(L(7), L(8), { cam: [XB + 30, YB + 8, 18], cam2: [XB + 32, YB + 9, 17], look: [XB + 6, YB + 4, 3], look2: [XB + 24, ropeY(XB + 24) - 3, 3], fov: 58, shadow: 50 });
    sh(L(8), L(9), { cam: [-5.5, H(-10) + 16.8, 8], cam2: [-6, H(-10) + 17, 7.5], look: [-10, H(-10) + 15.6, 2], fov: 56, shadow: 20 });
    sh(L(9), L(10), { cam: [XB + 6, YB + 1, 20], cam2: [XB + 5, YB + 1, 19], look: [XB - 8, YB - 4, 0], fov: 60, shadow: 40, xray: true });
    sh(L(10), L(11), { cam: [-110, 50, 85], cam2: [-104, 52, 80], look: [5, 58, 0], fov: 56, shadow: 160 });
    sh(L(11), L(12), { cam: [XT - 4, YT + 10, 16], cam2: [XT - 5, YT + 10, 15], look: [XT - 30, ropeY(XT - 30) - 2, 0], fov: 58, shadow: 60 });
    const cF = [XT + 10, YT + 1.9, 22], lF = [XT - 20, YT - 4, 0], aF = inView(cF, lF, 4.3, YT + 0.2, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [XT + 10.4, YT + 2, 22.5], look: lF, fov: 62, shadow: 50, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['steep', 0, 'A STEEP MOUNTAIN, NO ROAD', 'p'], ['station', 1, 'A STATION AT EACH END', 'n'], ['towers', 2, 'TALL STEEL TOWERS', 'n'], ['loop', 3, 'A LOOP OF STEEL ROPE', 'n'], ['motor', 4, 'A MOTOR TURNS THE WHEEL', 'n'],
    ['clamp', 5, 'A CLAMP GRIPS THE ROPE', 'n'], ['slow', 6, 'LET GO, SLOW DOWN, BOARD', 'n'], ['grips', 7, 'GRIP AGAIN, SWING OUT', 'ok'], ['wheels', 8, 'ROLLING OVER WHEELS', 'n'], ['weight', 9, 'A WEIGHT KEEPS IT TIGHT', 'n'],
    ['side', 10, 'UP ONE SIDE, DOWN THE OTHER', 'ok'], ['top', 11, 'TO THE TOP IN MINUTES', 'ok'], ['cable', 12, 'CABLE CAR', 'ok']],
  pins: [],
}, AS);
