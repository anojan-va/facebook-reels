// Closed-loop wind tunnel (1 unit = 1 m) on a concrete pad. Loop centreline: rectangle x [-40,40], z [-15,15], height Y. Flow: +x along the front leg (z=15), -x along the back leg.
// Front leg: settling chamber + honeycomb, contraction, glass test section x [-12,8] (floor FY), diffuser. Back leg: fan. Car on a rolling road; balance + drag gauge.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'alps_field'], tex: ['dirty_concrete', 'metal_plate', 'asphalt_02', 'blue_metal_plate', 'leafy_grass'], mod: ['shrub_03'] });
const Y = 7, FY = 4.5, TZ = 15, CX = -2;
const PROF = k => { const boxy = [[-2.3, 0.35], [-2.3, 0.95], [-1.5, 1.05], [-0.9, 1.5], [0.9, 1.5], [1.6, 1.1], [2.3, 1.05], [2.3, 0.35]], sleek = [[-2.35, 0.3], [-2.25, 0.62], [-1.4, 0.9], [-0.5, 1.38], [0.8, 1.34], [1.9, 1.0], [2.35, 0.82], [2.35, 0.3]]; return boxy.map((p, i) => [lerp(p[0], sleek[i][0], k), lerp(p[1], sleek[i][1], k)]); };
const taper = (len, w0, h0, w1, h1) => { const g = new THREE.BoxGeometry(len, 1, 1, 1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / len + 0.5; p.setY(i, p.getY(i) * lerp(h0, h1, u)); p.setZ(i, p.getZ(i) * lerp(w0, w1, u)); } g.computeVertexNormals(); return g; };

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.0, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'leafy_grass', rep: 40, radius: 310, tint: '#7a9a5a' },
  build(W) {
    const r = rngf(143), metal = M(0xb8c0c8, 0.35, 0.8), conc = W.pbr('dirty_concrete', { rep: 10, tint: '#c8c4bc' }), gM = seeThrough(0xc8d8e8, 0.16);
    W.add(W.box(120, 0.2, 90, conc, 0, 0.1, 15, 0.5)); W.road = W.add(W.box(300, 0.22, 10, W.pbr('asphalt_02', { rep: 30 }), 0, 0.12, 66, 0.02));
    // duct pieces: [geometry, position, order]
    const D = []; const piece = (g, x, y, z, ry = 0) => { const m = new THREE.Mesh(g, metal); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; W.add(m); const gh = new THREE.Mesh(g, gM); gh.position.copy(m.position); gh.rotation.y = ry; W.add(gh); D.push({ m, gh }); };
    piece(new THREE.BoxGeometry(14, 12, 16), -33, Y, TZ); piece(taper(14, 16, 12, 8, 5), -19, Y, TZ); piece(taper(28, 8, 5, 10, 10), 22, Y, TZ);
    piece(new THREE.BoxGeometry(10, 10, 12), 40, Y, TZ); piece(new THREE.BoxGeometry(10, 10, 20), 40, Y, 0); piece(new THREE.BoxGeometry(10, 10, 10), 40, Y, -TZ);
    piece(new THREE.BoxGeometry(34, 10, 10), 20, Y, -TZ); piece(new THREE.BoxGeometry(34, 10, 10), -20, Y, -TZ); piece(new THREE.BoxGeometry(10, 10, 10), -40, Y, -TZ); piece(new THREE.BoxGeometry(10, 10, 20), -40, Y, 0); piece(new THREE.BoxGeometry(12, 12, 14), -40, Y, TZ);
    W.ducts = D; W.xray = D.map(d => d.gh);
    W.fanHouse = W.add(W.cyl(6.2, 6.2, 6, M(0x5a6a7a, 0.4, 0.7), 0, Y, -TZ, 32)); W.fanHouse.rotation.z = Math.PI / 2; W.fanGh = W.add(W.cyl(6.2, 6.2, 6, gM, 0, Y, -TZ, 32)); W.fanGh.rotation.z = Math.PI / 2; W.xray.push(W.fanGh);
    W.fan = new THREE.Group(); W.fan.position.set(0, Y, -TZ); W.add(W.fan); W.fan.add(W.cyl(1.2, 1.2, 2, M(0x2a2a2a, 0.5, 0.6), 0, 0, 0, 20).rotateZ(Math.PI / 2)); for (let k = 0; k < 8; k++) { const b = W.box(0.25, 5, 1.4, M(0xd8a82a, 0.4, 0.5), 0, 2.8, 0, 0.05); const p = new THREE.Group(); p.rotation.x = k / 8 * 6.28; p.add(b); b.rotation.y = 0.5; W.fan.add(p); } W.xray.push(W.fan);
    for (let i = 0; i < 5; i++) { const legs = [[-33, TZ], [22, TZ], [40, 0], [-40, 0], [20, -TZ]][i]; [-1, 1].forEach(s => W.add(W.box(0.6, Y - 5, 0.6, M(0x4a4a4a, 0.5, 0.6), legs[0] + s * 3, (Y - 5) / 2, legs[1], 0.02))); }
    // test section: glass + frame + floor
    W.glass = W.add(W.box(20, 5, 8, seeThrough(0xcfe8ff, 0.12), CX, FY + 2.5, TZ, 0.01)); const fr = M(0x3a3a3e, 0.4, 0.7); W.tsF = new THREE.Group(); W.add(W.tsF);
    [[-12, FY], [8, FY], [-12, FY + 5], [8, FY + 5]].forEach(([x, y]) => [-4, 4].forEach(dz => W.tsF.add(W.box(0.2, 0.2, 0.2, fr, x, y, TZ + dz, 0.01)))); [FY, FY + 5].forEach(y => [-4, 4].forEach(dz => W.tsF.add(W.box(20, 0.18, 0.18, fr, CX, y, TZ + dz, 0.01)))); for (let x = -12; x <= 8; x += 5) [-4, 4].forEach(dz => W.tsF.add(W.box(0.16, 5, 0.16, fr, x, FY + 2.5, TZ + dz, 0.01)));
    W.tsFloor = W.add(W.box(20, 0.3, 8, M(0x5a5e62, 0.6, 0.4), CX, FY - 0.15, TZ, 0.01)); W.tsBase = W.add(W.box(20, FY - 0.3, 8, conc, CX, (FY - 0.3) / 2, TZ, 0.05));
    const bt = W.pbr('asphalt_02', { rep: 2 }); W.beltTex = bt.map; W.belt = W.add(W.box(6, 0.06, 2.4, bt, CX, FY + 0.03, TZ, 0.005));
    // honeycomb (canvas hex lattice)
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.strokeStyle = '#d8d8d8'; c.lineWidth = 5; for (let yy = 0; yy < 9; yy++) for (let xx = 0; xx < 8; xx++) { const cx = xx * 32 + (yy % 2) * 16, cy = yy * 28; c.beginPath(); for (let a = 0; a < 7; a++) { const an = a / 6 * 6.28 + 0.52; c.lineTo(cx + 15 * Math.cos(an), cy + 15 * Math.sin(an)); } c.stroke(); }
    const ht = new THREE.CanvasTexture(cv); ht.wrapS = ht.wrapT = THREE.RepeatWrapping; ht.repeat.set(4, 3); W.honey = [-36, -33, -30].map(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 11.6), new THREE.MeshStandardMaterial({ map: ht, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4 })); m.rotation.y = Math.PI / 2; m.position.set(x, Y, TZ); W.add(m); W.xray.push(m); return m; });
    // loop airflow
    const loop = (o, yo) => [[-44 + o, Y + yo, TZ - o], [-26, Y + yo, TZ - o * 0.6], [-12, Y + yo * 0.5, TZ - o * 0.3], [8, Y + yo * 0.5, TZ - o * 0.3], [36 - o, Y + yo, TZ - o], [40 - o, Y + yo, TZ - 4], [40 - o, Y + yo, -TZ + o], [0, Y + yo, -TZ + o], [-40 + o, Y + yo, -TZ + o], [-40 + o, Y + yo, TZ - 6]];
    W.air = [[1, 0], [2.5, 2], [2.5, -2], [4, 0]].map(([o, yo]) => { const f = W.flow(loop(o, yo), '#8ad8ff', 0.22, 10); W.add(f); W.xray.push(f); return f; });
    W.turb = [...Array(5)].map((_, k) => { const pts = []; for (let i = 0; i <= 12; i++) pts.push([-44 + i * 0.7, Y - 4 + k * 2 + Math.sin(i * 1.7 + k) * 1.2, TZ + Math.cos(i * 1.3 + k) * 3]); const f = W.flow(pts, '#ffb86a', 0.14, 3); W.add(f); W.xray.push(f); return f; });
    W.straight = [...Array(5)].map((_, k) => { const f = W.flow([[-36, Y - 4 + k * 2, TZ], [-26, Y - 4 + k * 2, TZ]], '#8ad8ff', 0.14, 3); W.add(f); W.xray.push(f); return f; });
    // car
    W.car = new THREE.Group(); W.car.position.set(CX, FY, TZ); W.add(W.car); W.carMat = M(0xc8281e, 0.25, 0.6); W.carMat.envMapIntensity = 1.2; W.carK = -1;
    W.wheels = [[-1.5, 0.92], [-1.5, -0.92], [1.45, 0.92], [1.45, -0.92]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0.36, z); W.car.add(g); g.add(W.cyl(0.36, 0.36, 0.26, M(0x1a1a1a, 0.9), 0, 0, 0, 20).rotateX(Math.PI / 2)); g.add(W.box(0.5, 0.08, 0.28, M(0xb8b8b8, 0.3, 0.9), 0, 0, 0, 0.01)); return g; });
    W.setCar = k => { if (Math.abs(k - W.carK) < 0.01) return; W.carK = k; if (W.body) { W.car.remove(W.body); W.body.geometry.dispose(); } const s = new THREE.Shape(); const P = PROF(k); s.moveTo(P[0][0], P[0][1]); P.slice(1).forEach(p => s.lineTo(p[0], p[1])); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, -0.85); W.body = new THREE.Mesh(g, W.carMat); W.body.castShadow = true; W.car.add(W.body);
      if (W.win) W.car.remove(W.win); W.win = W.box(lerp(1.7, 2.0, k), lerp(0.36, 0.3, k), 1.95, M(0x101820, 0.1, 0.8), lerp(0, 0.15, k), lerp(1.3, 1.16, k), 0, 0.05); W.car.add(W.win); };
    W.setCar(0);
    // smoke rake + lines + swirl
    W.rake = W.add(W.box(0.15, 2.2, 0.15, M(0x2a2a2a, 0.5, 0.6), CX - 7, FY + 1.1, TZ, 0.01));
    W.smokeL = [0.45, 0.8, 1.15, 1.5, 1.85].map((h, i) => { const pts = []; for (let j = 0; j <= 16; j++) { const x = -5 + j * 0.75, xl = x; const top = Math.abs(xl) < 2.4 ? 1.5 * Math.exp(-((xl - 0.1) ** 2) / 2.2) : 0.3; pts.push([CX + x, FY + Math.max(h, top + 0.12 + h * 0.35), TZ + (i - 2) * 0.05]); } const f = W.flow(pts, '#ffffff', 0.05, 1.2); W.add(f); return f; });
    W.swirlL = [0, 1, 2].map(k => { const pts = []; for (let j = 0; j <= 24; j++) { const a = j * 0.55 + k * 2; pts.push([CX + 2.6 + j * 0.14, FY + 0.9 + Math.sin(a) * 0.45 * (1 + j / 24), TZ + Math.cos(a) * 0.5 * (1 + j / 24)]); } const f = W.flow(pts, '#ff9a6a', 0.06, 1.2); W.add(f); return f; });
    W.wake = W.smoke(CX + 3.4, FY + 0.9, TZ, 1.0, 16, 0xffffff, 71); W.add(W.wake);
    // balance + gauge
    W.balance = new THREE.Group(); W.balance.position.set(CX, FY - 0.9, TZ); W.add(W.balance); W.balance.add(W.box(5, 0.5, 2.2, M(0x4a6a9a, 0.4, 0.7), 0, 0, 0, 0.05)); [[-1.5, -0.7], [-1.5, 0.7], [1.5, -0.7], [1.5, 0.7]].forEach(([x, z]) => W.balance.add(W.cyl(0.18, 0.18, 0.6, glow(0x5aff9a, 1.5), x, 0.5, z, 10)));
    W.gauge = new THREE.Group(); W.gauge.position.set(CX + 5, FY + 3, TZ - 4.2); W.add(W.gauge); W.gauge.add(W.box(1.6, 3.2, 0.1, M(0x1a1a1e, 0.5, 0.3), 0, 0, 0, 0.02)); W.bar = W.box(0.8, 1, 0.12, glow(0xff5a3a, 1.5), 0, 0, 0.03, 0.01); W.gauge.add(W.bar);
    W.gust = [...Array(6)].map((_, k) => W.add(W.flow([[-20 + k * 8, 1 + (k % 3) * 0.6, 90], [-14 + k * 8, 1 + (k % 3) * 0.6, 50]], '#e8f4ff', 0.12, 4)));
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = 75 + r() * 100; W.place('shrub_03', Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 3, r() * 6, 0); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray;
    const bk = t > LS[2] ? pr(t, LS[2], LS[3] - 0.2) : 0, built = t > LS[3]; W.ducts.forEach(({ m }, i) => m.visible = !xr && (built || bk > i / W.ducts.length));
    W.fanHouse.visible = !xr && (built || bk > 0.6); const tsOn = built || bk > 0.2; [W.glass, W.tsFloor, W.tsBase, W.belt, W.tsF].forEach(m => m.visible = tsOn); W.tsFloor.visible = tsOn && !xr;
    const fanOn = t > LS[3]; W.fan.rotation.x = fanOn ? (t - LS[3]) * 6 : 0;
    W.air.forEach(f => fl(f, xr && t > LS[3] + 0.5, 6)); W.turb.forEach(f => fl(f, xr && t > LS[4] && t < LS[5], 3)); W.straight.forEach(f => fl(f, xr && t > LS[4] + 1 && t < LS[5], 3));
    // car: outdoors (0-1), drives in (line 5), then in the tunnel
    const inT = t > LS[5]; const drive = pr(t, LS[5], LS[5] + 2.2);
    if (!inT) { W.car.position.set(t < LS[1] ? -14 : lerp(-22, 22, pr(t, LS[1], LS[2])), 0.12, t < LS[1] ? 34 : 66); W.car.rotation.y = 0; } else { W.car.position.set(lerp(-22, CX, sm(drive)), FY, TZ); }
    W.car.visible = t < LS[2] || inT;
    const spin = (t > LS[1] && t < LS[2]) ? 18 : (t > LS[6] ? 14 : 0); W.wheels.forEach(g => g.rotation.z = -t * spin); if (W.beltTex) W.beltTex.offset.x = t > LS[6] ? t * 2.2 : 0;
    W.gust.forEach((f, k) => fl(f, t > LS[1] && t < LS[2] && Math.sin(t * 3 + k) > -0.3, 4));
    const lk = t > LS[10] ? sm(pr(t, LS[10] + 0.3, LS[11] - 0.3)) : 0; W.setCar(lk);
    const sOn = t > LS[7] && t < LS[12]; W.smokeL.forEach(f => fl(f, sOn, 1.2)); W.rake.visible = t > LS[7] - 0.5 && t < LS[12];
    const sw = (t > LS[8] && t < LS[10] + 1) ? 1 : t > LS[10] + 1 ? 1 - lk : 0; W.swirlL.forEach(f => fl(f, sw > 0.3 && t < LS[11], 1.5)); W.wake.userData.update(t, t > LS[8] && t < LS[11] ? sw : 0, 1.5);
    W.balance.visible = xr && t > LS[9]; W.gauge.visible = t > LS[9]; const drag = lerp(1, 0.45, lk); W.bar.scale.y = Math.max(0.05, 2.8 * drag * (0.98 + 0.02 * Math.sin(t * 9))); W.bar.position.y = -1.4 + 1.4 * drag * (0.98 + 0.02 * Math.sin(t * 9)); W.bar.material.color.setRGB(lerp(1.5, 0.35, lk), lerp(0.35, 1.5, lk), lerp(0.2, 0.6, lk));
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [-8.5, 1.7, 40.5], l0 = [-14, 0.8, 34], a0 = inView(c0, l0, 3.2, 0.2, -0.55);
    sh(0, L(1), { cam: c0, cam2: [-8.2, 1.8, 41], look: l0, fov: 58, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[0.6, 'ThumbsUp']] } });
    sh(L(1), L(2), { cam: [-4, 2.5, 78], cam2: [4, 2.5, 78], look: [-8, 0.8, 66], look2: [10, 0.8, 66], fov: 62, shadow: 40 });
    sh(L(2), L(3), { cam: [40, 38, 75], cam2: [34, 36, 68], look: [0, 4, 0], fov: 58, shadow: 100 });
    sh(L(3), L(4), { cam: [26, 24, -42], cam2: [22, 22, -38], look: [0, Y, -TZ], fov: 58, shadow: 60, xray: true });
    sh(L(4), L(5), { cam: [-18, 14, 34], cam2: [-20, 13, 32], look: [-33, Y, TZ], fov: 58, shadow: 60, xray: true });
    sh(L(5), L(6), { cam: [CX + 6, FY + 3.2, TZ + 12], cam2: [CX + 5, FY + 3, TZ + 11], look: [CX - 2, FY + 1, TZ], fov: 58, shadow: 20 });
    sh(L(6), L(7), { cam: [CX + 3.5, FY + 0.5, TZ + 5.5], cam2: [CX + 2.5, FY + 0.45, TZ + 5.2], look: [CX, FY + 0.4, TZ], fov: 58, shadow: 15 });
    sh(L(7), L(8), { cam: [CX, FY + 1.4, TZ + 10], cam2: [CX - 0.5, FY + 1.5, TZ + 9.5], look: [CX, FY + 1.1, TZ], fov: 56, shadow: 15 });
    sh(L(8), L(9), { cam: [CX + 7, FY + 2.2, TZ + 6], cam2: [CX + 6.5, FY + 2.1, TZ + 5.5], look: [CX + 2.5, FY + 0.9, TZ], fov: 58, shadow: 15 });
    sh(L(9), L(10), { cam: [CX + 5, FY + 1.5, TZ + 9], cam2: [CX + 4.5, FY + 1.2, TZ + 8.5], look: [CX + 1.5, FY, TZ - 1], fov: 58, shadow: 15, xray: true });
    sh(L(10), L(11), { cam: [CX + 3, FY + 1.6, TZ + 9], cam2: [CX + 2, FY + 1.6, TZ + 9], look: [CX + 1, FY + 1, TZ - 1], fov: 58, shadow: 15 });
    sh(L(11), L(12), { cam: [24, 20, 52], cam2: [20, 18, 46], look: [-2, Y, 5], fov: 58, shadow: 100 });
    const cF = [8, 1.5, TZ + 18], lF = [CX, FY + 1, TZ], aF = inView(cF, lF, 5.5, 0.2, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [8.3, 1.6, TZ + 18.6], look: lF, fov: 64, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['car', 0, 'A NEW CAR DESIGN', 'n'], ['wind', 1, 'ROADS: SLOW, WIND CHANGES', 'p'], ['loop', 2, 'A TUNNEL IN A LOOP', 'n'], ['fan', 3, 'A GIANT FAN', 'n'], ['Honeycomb', 4, 'HONEYCOMB STRAIGHTENS AIR', 'ok'],
    ['room', 5, 'THE TEST ROOM', 'n'], ['belt', 6, 'A MOVING ROAD BELT', 'n'], ['smoke', 7, 'SMOKE SHOWS THE AIR', 'n'], ['swirls', 8, 'SWIRLS = DRAG', 'p'], ['scale', 9, 'A SENSITIVE SCALE', 'n'],
    ['smooths', 10, 'SMOOTHER SHAPE, LESS PUSH', 'ok'], ['fuel', 11, 'LESS FUEL, QUIETER', 'ok'], ['tunnel', 12, 'WIND TUNNEL', 'ok']],
  pins: [],
}, AS);
