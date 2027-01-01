// Space station water recycler. Space look: black background + stars + Earth sphere below (set every frame in update).
// Station module along x (x -8..8, radius MR). Interior shots show a cut-away half shell (open toward +z); recycler rack along the back wall.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['metal_plate', 'white_plaster_02', 'corrugated_iron_02', 'clay_plaster'], mod: [] });
const MR = 2.4, BZ = -1.55, FY = -1.9;

reel({
  env: { hdri: 'goegap', sunI: 3.4, envI: 0.9, skyRadius: 300, skyHeight: 10 }, ground: { tex: 'metal_plate', rep: 4, radius: 60, tint: '#888888' },
  build(W) {
    const r = rngf(123), white = M(0xe8e8e4, 0.5, 0.1), pipe = M(0xb8bcc2, 0.3, 0.8);
    // space: stars + Earth
    const sp = []; for (let i = 0; i < 2500; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.3, r() - 0.5).normalize().multiplyScalar(480); sp.push(v.x, v.y, v.z); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, toneMapped: false })); W.add(W.stars);
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#1a4a8a'; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 60; i++) { g.fillStyle = ['#3a7a3a', '#8a7a4a', '#4a8a4a'][i % 3]; g.beginPath(); g.ellipse(r() * 1024, 100 + r() * 312, 20 + r() * 80, 10 + r() * 40, r() * 3, 0, 6.28); g.fill(); }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 10 + r() * 50, 3 + r() * 10, r() * 0.6, 0, 6.28); g.fill(); }
    const et = new THREE.CanvasTexture(cv); et.colorSpace = THREE.SRGBColorSpace;
    W.earth = new THREE.Mesh(new THREE.SphereGeometry(300, 96, 64), new THREE.MeshStandardMaterial({ map: et, roughness: 0.8 })); W.earth.position.set(0, -390, -60); W.add(W.earth);
    W.atmo = new THREE.Mesh(new THREE.SphereGeometry(306, 96, 64), new THREE.MeshBasicMaterial({ color: 0x4a9aff, transparent: true, opacity: 0.18, side: THREE.BackSide, depthWrite: false })); W.atmo.position.copy(W.earth.position); W.add(W.atmo);
    // station exterior
    W.ext = new THREE.Group(); W.add(W.ext);
    const mod = W.cyl(MR, MR, 16, white, 0, 0, 0, 32); mod.rotation.z = Math.PI / 2; W.ext.add(mod);
    const m2 = W.cyl(MR, MR, 10, white, -13, 0, 0, 32); m2.rotation.z = Math.PI / 2; W.ext.add(m2); const m3 = W.cyl(1.6, 1.6, 9, white, 4, 0, -6.5, 24); m3.rotation.x = Math.PI / 2; W.ext.add(m3);
    W.ext.add(W.box(50, 0.8, 0.8, pipe, -6, 3.6, 0, 0.1)); [-30, -22, 14, 22].forEach(x => { W.ext.add(W.box(7, 0.08, 20, M(0x1a2a5a, 0.25, 0.6, { clearcoat: 0.8 }), x, 3.6, 0, 0.02)); W.ext.add(W.box(0.2, 0.2, 20, pipe, x, 3.6, 0, 0.02)); });
    W.ext.add(W.box(3, 1.5, 0.1, glow(0x5a8ab0, 0.6), 0, 0, MR + 0.02, 0.05));
    // cut-away interior
    W.inn = new THREE.Group(); W.add(W.inn);
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(MR, MR, 16, 40, 1, true, Math.PI * 0.5 + 0.35, Math.PI * 2 - 0.7 - Math.PI * 0.0 - Math.PI * 0.9), new THREE.MeshStandardMaterial({ color: 0xdedcd6, roughness: 0.6, side: THREE.DoubleSide })); shell.rotation.z = Math.PI / 2; W.inn.add(shell);
    W.inn.add(W.box(16, 0.08, 3.6, M(0xcfd0cc, 0.6), 0, FY, 0, 0.02));
    for (let i = 0; i < 8; i++) W.inn.add(W.box(0.8, 0.4, 0.05, glow([0xffffff, 0xcfe8ff][i % 2], 1.2), -7 + i * 2, 1.9, -0.9, 0.01));
    // recycler components
    const C = (x) => x;
    W.cond = W.box(1.6, 1.8, 0.8, white, -6, -0.2, BZ, 0.08); W.inn.add(W.cond); W.fan = W.cyl(0.55, 0.55, 0.05, M(0x3a3a3a, 0.4, 0.5), -6, 0.2, BZ + 0.42, 20); W.fan.rotation.x = Math.PI / 2; W.inn.add(W.fan);
    W.vapor = [...Array(30)].map(() => { const s = W.sph(0.05, glow(0x9ad8ff, 1.6), 0, 0, 0, 8); W.inn.add(s); return s; });
    W.funnel = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 20, 1, true), M(0xd8d8d8, 0.3, 0.3, { side: THREE.DoubleSide })); W.funnel.rotation.x = Math.PI; W.funnel.position.set(-4.2, -0.9, BZ + 0.3); W.inn.add(W.funnel);
    W.drum = new THREE.Group(); W.drum.position.set(-3, 0.1, BZ); W.inn.add(W.drum); const dc = W.cyl(0.6, 0.6, 1.1, seeThrough(0xd8d8e0, 0.35), 0, 0, 0, 24); dc.rotation.z = Math.PI / 2; W.drum.add(dc);
    for (let k = 0; k < 4; k++) { const v = W.box(1.0, 0.04, 1.1, pipe, 0, 0, 0, 0.01); v.scale.set(1, 1, 0.1); const p = new THREE.Group(); p.rotation.x = k * Math.PI / 4; p.add(v); W.drum.add(p); }
    W.drumRing = W.cyl(0.58, 0.58, 1.0, seeThrough(0xf2d04a, 0.5), 0, 0, 0, 24); W.drumRing.rotation.z = Math.PI / 2; W.drum.add(W.drumRing);
    W.still = W.cyl(0.6, 0.6, 1.6, seeThrough(0xc8d8e0, 0.35), -1.2, -0.3, BZ, 24); W.inn.add(W.still); W.heat = W.cyl(0.55, 0.55, 0.12, glow(0xff5a2a, 2), -1.2, -1.05, BZ, 24); W.inn.add(W.heat);
    W.gauge = W.cyl(0.2, 0.2, 0.05, white, -0.4, 0.5, BZ + 0.2, 20); W.gauge.rotation.x = Math.PI / 2; W.inn.add(W.gauge); W.needle = W.box(0.02, 0.16, 0.01, W.mat.red, -0.4, 0.5, BZ + 0.24, 0.002); W.inn.add(W.needle);
    W.stm = W.smoke(-1.2, 0.5, BZ, 0.2, 8, 0xf2f2f2, 3); W.inn.add(W.stm);
    W.filters = [0, 1, 2, 3].map(k => { const f = W.cyl(0.22, 0.22, 1.5, M([0x3a8ad8, 0x8a8a8a, 0x2a2a2a, 0xe8e8e8][k], 0.5, 0.2), 0.6 + k * 0.55, -0.4, BZ, 16); W.inn.add(f); return f; });
    W.hot = W.cyl(0.35, 0.35, 1.2, M(0x8a8e94, 0.3, 0.8, { emissive: 0xff4a0a, emissiveIntensity: 0 }), 3.4, -0.4, BZ, 20); W.inn.add(W.hot);
    W.sensor = W.box(0.9, 0.9, 0.2, M(0x2a2a2e, 0.4), 4.8, 0.3, BZ + 0.1, 0.04); W.inn.add(W.sensor);
    W.leds = [0, 1, 2].map(k => { const l = W.sph(0.07, glow(0x3aff6a, 3), 4.55 + k * 0.25, 0.5, BZ + 0.22, 10); W.inn.add(l); return l; }); W.check = W.box(0.5, 0.08, 0.02, glow(0x3aff6a, 3), 4.8, 0.1, BZ + 0.21, 0.01); W.inn.add(W.check);
    W.bag = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), seeThrough(0x5ac8ff, 0.5)); W.bag.scale.set(1, 1.3, 0.5); W.bag.position.set(6, -0.5, BZ); W.inn.add(W.bag);
    W.disp = W.box(0.6, 1.0, 0.4, white, 7.2, 0.2, BZ + 0.1, 0.05); W.inn.add(W.disp);
    W.pouch = new THREE.Group(); W.inn.add(W.pouch); W.pouch.add(W.box(0.35, 0.5, 0.08, M(0xd8c8a8, 0.5), 0, 0, 0, 0.04)); W.pouch.add(W.cyl(0.03, 0.03, 0.2, W.mat.dark, 0, 0.32, 0, 8)); W.pouch.add(W.box(0.3, 0.2, 0.09, M(0x5a3a2a, 0.4), 0, -0.1, 0, 0.01));
    // flows
    W.fAir = W.flow([[-6, 0.2, BZ + 0.5], [-6, -1.2, BZ + 0.3], [-5, -1.5, BZ + 0.2], [5.5, -1.5, BZ + 0.2]], '#7ad8ff', 0.05, 0.3); W.inn.add(W.fAir);
    W.fUr = W.flow([[-4.2, -1.2, BZ + 0.3], [-3.6, -1.4, BZ + 0.2], [-3, -0.6, BZ + 0.1]], '#f2c83a', 0.05, 0.3); W.inn.add(W.fUr);
    W.fSt = W.flow([[-1.2, 0.6, BZ], [-0.6, 1.0, BZ + 0.2], [0.2, 0.6, BZ + 0.2], [0.6, 0.4, BZ + 0.2]], '#ffffff', 0.05, 0.3); W.inn.add(W.fSt);
    W.fFil = W.flow([[0.3, 0.45, BZ + 0.3], [2.5, 0.45, BZ + 0.3], [3.4, 0.45, BZ + 0.3], [4.4, 0.1, BZ + 0.3], [6, -0.2, BZ + 0.3]], '#5ac8ff', 0.05, 0.3); W.inn.add(W.fFil);
    W.loop = W.flow([[7.2, 1.2, -0.6], [0, 1.5, -0.4], [-6, 1.2, -0.6], [-6.8, -1.4, -0.4], [0, -1.7, -0.3], [7.2, -1.4, -0.4], [7.2, 1.2, -0.6]], '#3ab8ff', 0.08, 0.5); W.inn.add(W.loop);
    // water blob + bottles + supply capsule
    W.blob = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 16), seeThrough(0x7ad8ff, 0.6)); W.inn.add(W.blob);
    W.cap = new THREE.Group(); W.add(W.cap); W.cap.add(W.cyl(1.2, 1.8, 3, white, 0, 0, 0, 24)); const ch = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.4, 24), white); ch.position.y = 2.2; W.cap.add(ch); W.cap.add(W.cyl(1.9, 1.9, 0.3, M(0x3a2a20, 0.8), 0, -1.6, 0, 24));
    W.flame = W.cyl(0.2, 1.1, 3.5, glow(0xffa040, 2), 0, -3.5, 0, 16); W.cap.add(W.flame);
    W.bottles = [...Array(6)].map((_, i) => { const b = W.cyl(0.14, 0.14, 0.5, seeThrough(0x5ac8ff, 0.6), 0, 0, 0, 12); W.cap.add(b); b.position.set(Math.cos(i) * 0.6, -0.4 + (i % 2) * 0.6, Math.sin(i) * 0.6 + 1.25); return b; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    // space look every frame
    W.sky.visible = false; if (W.ground) W.ground.visible = false; W.scene.background = W._bk ||= new THREE.Color(0x000000); W.scene.fog = null; W.earth.rotation.y = t * 0.01;
    const inside = !!W.shot?.inside; W.ext.visible = !inside; W.inn.visible = inside;
    W.cap.visible = t > LS[1] - 0.2 && t < LS[2]; W.cap.position.set(-10 + 14 * sm(pr(t, LS[1], LS[2])), -60 + 56 * sm(pr(t, LS[1] - 0.2, LS[2])), 14); W.cap.rotation.z = -0.3;
    W.fan.rotation.z = t > LS[3] ? t * 14 : 0;
    W.vapor.forEach((s, i) => { s.visible = t > LS[3] && t < LS[4] + 1; const f = ((t * 0.4 + i / 30) % 1), a = i * 2.4; s.position.set(lerp(-6 + Math.cos(a) * 3, -6, f), lerp(Math.sin(a) * 1.4, 0.2, f), lerp(0.6 + (i % 3) * 0.3, BZ + 0.45, f)); });
    fl(W.fAir, t > LS[3] + 1 && t < LS[9], 0.8); fl(W.fUr, t > LS[4] && t < LS[9], 0.8);
    W.drum.rotation.x = t > LS[5] ? t * 14 : 0; W.drumRing.visible = t > LS[5] + 0.8;
    const boil = t > LS[6]; W.heat.visible = boil; W.stm.userData.update(t, boil && t < LS[9] ? 1 : 0, 1.5); fl(W.fSt, boil && t < LS[9], 0.8); W.needle.rotation.z = boil ? -1.2 : 0;
    fl(W.fFil, t > LS[7] && t < LS[9], 0.8); W.hot.material.emissiveIntensity = t > Wt('hot', 7) ? 1.6 : 0;
    W.leds.forEach((l, k) => l.visible = t > LS[8] + 0.6 + k * 0.5); W.check.visible = t > LS[8] + 2.2;
    W.bag.scale.set(1, 1.3, 0.5).multiplyScalar(0.5 + 0.5 * sm(pr(t, LS[8], LS[10])));
    fl(W.loop, t > LS[9] && t < LS[11], 1.5);
    W.blob.visible = t > LS[2] - 0.2 && t < LS[3]; W.blob.position.set(-2 + Math.sin(t) * 0.1, -0.2 + Math.sin(t * 1.3) * 0.1, 0.6); W.blob.scale.set(1 + 0.15 * Math.sin(t * 5), 1 - 0.12 * Math.sin(t * 5), 1);
    const pk = t > LS[11] ? sm(pr(t, LS[11], LS[11] + 1.6)) : 0; W.pouch.visible = t > LS[11] - 0.2; W.pouch.position.set(lerp(7.2, 6.4, pk), lerp(-0.2, 0.2 + Math.sin(t * 1.5) * 0.05, pk), lerp(BZ + 0.4, 0.2, pk)); W.pouch.rotation.z = Math.sin(t * 0.8) * 0.3;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR, bob = (t) => 0;
    sh(0, L(1), { cam: [30, 12, 40], cam2: [26, 10, 34], look: [-4, 0, 0], fov: 50, shadow: 30, focus: [0, 0, 0] });
    sh(L(1), L(2), { cam: [10, -24, 32], cam2: [8, -14, 30], look: [-8, -52, 14], look2: [2, -8, 14], fov: 50, shadow: 30, focus: [0, -10, 14] });
    const c2 = [0.5, 0.2, 6.5], a2 = inView(c2, [-2, 0, BZ], 3.6, -1.3, 0.3);
    sh(L(2), L(3), { cam: c2, cam2: [0.3, 0.25, 6.2], look: [-2, -0.2, BZ], fov: 56, shadow: 8, focus: a2, inside: true, robot: { at: a2, ry: face(a2, c2), anim: 'Idle', seq: [[1.2, 'No']] } });
    sh(L(3), L(4), { cam: [-4, 0.6, 5.5], cam2: [-4.5, 0.6, 5.2], look: [-5.8, 0, BZ], fov: 54, shadow: 8, focus: [-6, 0, BZ], inside: true });
    sh(L(4), L(5), { cam: [-2.6, 0.2, 3.6], cam2: [-2.9, 0.2, 3.4], look: [-3.8, -0.6, BZ], fov: 50, shadow: 6, focus: [-3.8, -0.5, BZ], inside: true });
    sh(L(5), L(6), { cam: [-2.2, 0.5, 2.4], cam2: [-2.4, 0.5, 2.2], look: [-3, 0.1, BZ], fov: 50, shadow: 6, focus: [-3, 0, BZ], inside: true });
    sh(L(6), L(7), { cam: [0.2, 0.3, 2.8], cam2: [0, 0.35, 2.6], look: [-1.0, -0.1, BZ], fov: 50, shadow: 6, focus: [-1.2, 0, BZ], inside: true });
    sh(L(7), L(8), { cam: [3.6, 0.6, 3.6], cam2: [3.2, 0.6, 3.4], look: [1.9, -0.2, BZ], fov: 52, shadow: 6, focus: [2, 0, BZ], inside: true });
    sh(L(8), L(9), { cam: [5.6, 0.5, 2.4], cam2: [5.4, 0.5, 2.2], look: [4.9, 0.2, BZ], fov: 48, shadow: 6, focus: [4.8, 0.2, BZ], inside: true });
    sh(L(9), L(10), { cam: [0, 0.4, 11], cam2: [0, 0.4, 10.2], look: [0, -0.2, -0.5], fov: 56, shadow: 10, focus: [0, 0, BZ], inside: true });
    sh(L(10), L(11), { cam: [6.8, 0.2, 2.4], cam2: [6.6, 0.25, 2.2], look: [6, -0.4, BZ], fov: 48, shadow: 6, focus: [6, -0.5, BZ], inside: true });
    sh(L(11), L(12), { cam: [6.9, 0.5, 2.2], cam2: [6.8, 0.5, 2.0], look: [6.6, 0.1, 0], fov: 50, shadow: 6, focus: [6.6, 0, 0], inside: true });
    const cF = [3.2, 0.3, 6.6], aF = inView(cF, [5, 0, BZ], 3.6, -1.3, -0.2);
    sh(L(12), D + 1, { cam: cF, cam2: [3.0, 0.35, 6.9], look: [5, 0, BZ], fov: 56, shadow: 8, focus: aF, inside: true, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['expensive', 0, 'WATER IS EXPENSIVE UP HERE', 'p'], ['rocket', 1, 'EVERY BOTTLE ON A ROCKET', 'p'], ['never', 2, 'NEVER THROW WATER AWAY', 'n'], ['breath', 3, 'WATER FROM BREATH + SWEAT', 'n'], ['urine', 4, 'URINE TOO', 'n'],
    ['spins', 5, 'NO GRAVITY: SPIN IT', 'n'], ['boils', 6, 'BOIL AT LOW PRESSURE', 'n'], ['filters', 7, 'FILTERS + HOT CLEANING', 'n'], ['sensors', 8, 'SENSORS CHECK IT', 'ok'], ['again', 9, 'USED AGAIN AND AGAIN', 'ok'],
    ['cleaner', 10, 'CLEANER THAN TAP WATER', 'ok'], ['coffee', 11, "YESTERDAY'S COFFEE...", 'ok'], ['water', 12, 'SPACE WATER RECYCLER', 'ok']],
  pins: [],
}, AS);
