// MRI machine — hospital room at origin; scanner ring (bore axis along x, centre y 3.6) appears in line 4; table + patient.
// Atom lab at V (x-ray): water molecules, proton "spin magnets" (arrows) that wobble, align, tip over, relax, emit signal rings.
// Monitor shows a brain slice built slice by slice (canvas texture).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['stone_tiles_02', 'white_plaster_02', 'metal_plate', 'marble_01'], mod: ['potted_plant_02'] });
const V = [0, 0, -500], face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const CY = 3.6, NX = 7, NY = 4, NZ = 1;

reel({
  env: { hdri: 'farmland_overcast', sunI: 1.6, envI: 1.4, skyRadius: 200, skyHeight: 6 }, ground: { tex: 'stone_tiles_02', rep: 10, radius: 300, tint: '#c8ccd0' },
  build(W) {
    const r = rngf(103), wall = W.pbr('white_plaster_02', { rep: 4, tint: '#e8eef0' });
    W.add(W.box(40, 0.2, 34, W.pbr('marble_01', { rep: 6, tint: '#dfe4e6' }), 0, 0.1, 0, 0.01));
    W.add(W.box(40, 12, 0.4, wall, 0, 6, -15, 0.02)); W.add(W.box(0.4, 12, 34, wall, -20, 6, 2, 0.02));
    W.add(W.box(40, 0.3, 34, wall, 0, 12, 2, 0.02)).visible = false;
    [-8, 0, 8].forEach(x => W.add(W.box(5, 0.1, 2, new THREE.MeshBasicMaterial({ color: 0xffffff }), x, 11.9, 0, 0.01)));
    W.place('potted_plant_02', -18, -13, 2, 0, 0.2);
    // scanner housing (square with round bore), axis along x
    const sh = new THREE.Shape(); const R = 4.2; sh.moveTo(-R, -R); sh.lineTo(R, -R); sh.lineTo(R, R); sh.lineTo(-R, R); sh.closePath(); const hole = new THREE.Path(); hole.absarc(0, 0, 1.9, 0, Math.PI * 2, true); sh.holes.push(hole);
    W.housM = new THREE.MeshStandardMaterial({ color: 0xf2f4f6, roughness: 0.35, transparent: true, opacity: 1 });
    W.hous = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 4, curveSegments: 48 }), W.housM); W.hous.rotation.y = Math.PI / 2; W.hous.position.set(-2, CY, 0); W.hous.castShadow = true; W.add(W.hous);
    W.stripe = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.08, 8, 64), new THREE.MeshBasicMaterial({ color: 0x3a9ae0 })); W.stripe.rotation.y = Math.PI / 2; W.stripe.position.set(2.55, CY, 0); W.add(W.stripe);
    W.coil = new THREE.Group(); W.coil.position.set(0, CY, 0); W.add(W.coil); for (let k = 0; k < 8; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.22, 10, 64), W.mat.copper); c.rotation.y = Math.PI / 2; c.position.x = -1.6 + k * 0.46; W.coil.add(c); }
    W.ice = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.9, 16, 64), new THREE.MeshBasicMaterial({ color: 0x8ad8ff, transparent: true, opacity: 0.3, depthWrite: false })); W.ice.rotation.y = Math.PI / 2; W.ice.scale.set(1, 1, 2.4); W.coil.add(W.ice);
    W.grad = [0xff5a5a, 0x5aff8a, 0x5a8aff].map((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.1, 8, 64), new THREE.MeshBasicMaterial({ color: c })); m.rotation.y = Math.PI / 2; m.position.x = -1 + i; W.coil.add(m); return m; });
    // table + patient
    W.table = new THREE.Group(); W.add(W.table); W.table.add(W.box(12, 0.5, 2.2, W.mat.white, 0, 2.3, 0, 0.2)); W.table.add(W.box(2, 2, 1.6, W.mat.white, 4, 1, 0, 0.1));
    const skin = new THREE.MeshStandardMaterial({ color: 0xd8a080, roughness: 0.7 }), gown = new THREE.MeshStandardMaterial({ color: 0x6aaac8, roughness: 0.9 });
    W.pat = new THREE.Group(); W.table.add(W.pat); W.pat.add(W.sph(0.55, skin, -4.6, 3.1, 0)); const body = W.cyl(0.65, 0.6, 3.2, gown, -2.6, 2.95, 0, 16); body.rotation.z = Math.PI / 2; W.pat.add(body);
    [-0.3, 0.3].forEach(z => { const l = W.cyl(0.25, 0.22, 3.4, gown, 0.6, 2.85, z, 10); l.rotation.z = Math.PI / 2; W.pat.add(l); });
    // console + monitor
    W.add(W.box(6, 3, 2, W.mat.white, -12, 1.5, -11, 0.2));
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; W.cv = cv; W.ctx = cv.getContext('2d'); W.tex = new THREE.CanvasTexture(cv);
    W.screen = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), new THREE.MeshBasicMaterial({ map: W.tex })); W.screen.position.set(-12, 5.6, -10.98); W.add(W.screen); W.add(W.box(5.4, 4.4, 0.15, W.mat.black, -12, 5.6, -11.12, 0.05));
    W.drawn = -1;
    // atom lab
    const LB = new THREE.Group(); LB.position.set(...V); W.add(LB); W.lab = LB;
    W.mols = []; for (let i = 0; i < 26; i++) { const g = new THREE.Group(); g.add(W.sph(0.8, new THREE.MeshStandardMaterial({ color: 0xe03a3a, roughness: 0.4 }), 0, 0, 0)); [-1, 1].forEach(s => g.add(W.sph(0.5, new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.3 }), s * 0.75, 0.55, 0))); g.position.set((r() - 0.5) * 22, 2 + r() * 12, (r() - 0.5) * 10); g.userData.r = [r(), r(), r()]; LB.add(g); W.mols.push(g); }
    W.prot = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) { const g = new THREE.Group(); g.position.set(-9 + i * 3, 3 + j * 3.2, 0); const m = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.3, emissive: 0x000000 }); g.add(W.sph(0.42, m, 0, 0, 0)); const sh2 = W.cyl(0.08, 0.08, 1.4, W.mat.dark, 0, 0.5, 0, 6); g.add(sh2); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 10), new THREE.MeshBasicMaterial({ color: 0xff5a3a })); cone.position.y = 1.35; g.add(cone); g.userData = { ax: r() * Math.PI * 2, tilt: 0.6 + r() * 2, ph: r() * 6, i, m, cone }; LB.add(g); W.prot.push(g); }
    W.field = [...Array(5)].map((_, i) => W.add(W.flow([[V[0] - 12 + i * 6, V[1] - 1, V[2] - 6], [V[0] - 12 + i * 6, V[1] + 16, V[2] - 6]], '#ffd84a', 0.25, 4)));
    W.wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 64), new THREE.MeshBasicMaterial({ color: 0xff5ad8, transparent: true, depthWrite: false })); W.wave.position.set(V[0] - 14, V[1] + 7.5, V[2]); W.wave.rotation.y = Math.PI / 2; W.add(W.wave);
    W.sigs = W.prot.filter((_, i) => i % 2 === 0).map(g => { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 0.9, 32), new THREE.MeshBasicMaterial({ color: 0x3ae0ff, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.position.copy(g.position); LB.add(m); return m; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.lab.visible = xr;
    const built = t > LS[4] - 0.2; W.hous.visible = W.stripe.visible = built; W.hous.scale.setScalar(built ? Math.max(0.01, eo(pr(t, LS[4] - 0.2, LS[4] + 1.4))) : 0.01);
    const cut = !!s.cut; W.housM.opacity = cut ? 0.18 : 1; W.housM.depthWrite = !cut; W.coil.visible = cut || (built && t < LS[4] + 1.4); W.ice.material.opacity = 0.22 + 0.1 * Math.sin(t * 3);
    W.grad.forEach((m, i) => m.visible = cut && t > LS[9] - 0.3);
    // table slides in during line 11 and for the final
    const tin = t > LS[11] - 0.2 ? eo(pr(t, LS[11] - 0.2, LS[11] + 2.5)) : 0; W.table.position.set(lerp(6, 0, tin), 0, 0);
    // molecules
    W.mols.forEach((g, i) => { g.visible = t < LS[3] + 0.2; const [a, b, c] = g.userData.r; g.rotation.set(t * a, t * b * 1.4, t * c); g.position.y += Math.sin(t * 1.3 + i) * 0.004; });
    // protons
    const aligned = t > LS[5] + 0.8, tipT = Wt('pulse', 6) + 0.3, relax0 = LS[7] + 0.4;
    W.prot.forEach((g, n) => { const u = g.userData; g.visible = t > LS[3] - 0.2; let tilt, az;
      const prec = 2 + (t > LS[9] ? (g.position.x + 9) * 0.35 : 0);
      if (!aligned) { tilt = u.tilt; az = u.ax + t * 1.5; } else { const tip = t > tipT ? (t < relax0 ? sm(pr(t, tipT, tipT + 0.8)) : 1 - sm(pr(t, relax0, relax0 + 3))) : 0; tilt = lerp(lerp(u.tilt, 0.12, sm(pr(t, LS[5] + 0.8, LS[5] + 2.4))), Math.PI / 2, tip); az = u.ph + t * prec; }
      g.rotation.set(0, 0, 0); g.rotateY(az); g.rotateZ(tilt);
      const hue = t > LS[9] && t < LS[10] + 0.5 ? (g.position.x + 9) / 18 : -1; if (hue >= 0) u.cone.material.color.setHSL(hue * 0.75, 0.9, 0.55); else u.cone.material.color.set(0xff5a3a);
      u.m.emissive.setRGB(t > LS[8] && t < LS[10] ? 0.1 : 0, t > LS[8] && t < LS[10] ? 0.4 : 0, t > LS[8] && t < LS[10] ? 0.5 : 0); });
    W.field.forEach(f => fl(f, xr && aligned && t < LS[10], 4));
    const wk = pr(t, LS[6] + 0.3, LS[7]); W.wave.visible = xr && t > LS[6] + 0.3 && t < LS[7]; W.wave.position.x = V[0] - 14 + wk * 28; W.wave.scale.setScalar(4 + wk * 6); W.wave.material.opacity = 1 - wk * 0.5;
    W.sigs.forEach((m, i) => { const on = xr && t > LS[8] && t < LS[10]; m.visible = on; if (!on) return; const k = ((t - LS[8]) * 0.7 + i * 0.13) % 1; m.scale.setScalar(1 + k * 3); m.material.opacity = 1 - k; m.lookAt(V[0], V[1] + 8, V[2] + 30); });
    // screen
    const sl = t < LS[10] ? 0 : Math.min(12, Math.floor(pr(t, LS[10], LS[11] - 0.5) * 12) + 1); if (sl !== W.drawn) { W.drawn = sl; const g = W.ctx; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#3ae0ff'; g.font = '22px sans-serif'; g.fillText('SLICE ' + sl + ' / 12', 18, 34);
      if (sl > 0) { const rr = rngf(7); const sc = 0.75 + 0.25 * Math.sin(sl / 12 * Math.PI); g.save(); g.translate(256, 276); g.scale(sc, sc);
        g.fillStyle = '#d8d8d8'; g.beginPath(); g.ellipse(0, 0, 170, 205, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.ellipse(0, 0, 152, 188, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#8a8a8a'; g.beginPath(); g.ellipse(0, 0, 145, 180, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#bcbcbc'; g.lineWidth = 6; for (let i = 0; i < 40; i++) { const a = rr() * Math.PI * 2, d = 60 + rr() * 80; g.beginPath(); g.moveTo(Math.cos(a) * d * 0.9, Math.sin(a) * d * 1.1); g.quadraticCurveTo(Math.cos(a + 0.2) * (d + 20), Math.sin(a + 0.2) * (d + 24), Math.cos(a + 0.35) * d * 0.9, Math.sin(a + 0.35) * d * 1.1); g.stroke(); }
        g.fillStyle = '#1a1a1a'; [-1, 1].forEach(s2 => { g.beginPath(); g.ellipse(s2 * 26, -10, 18, 50 * sc, s2 * 0.25, 0, Math.PI * 2); g.fill(); }); g.restore(); }
      W.tex.needsUpdate = true; }
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const lab = (c, l, fov = 52, ex = {}) => ({ cam: [V[0] + c[0], V[1] + c[1], V[2] + c[2]], cam2: [V[0] + c[0] * 0.94, V[1] + c[1], V[2] + c[2] * 0.94], look: [V[0] + l[0], V[1] + l[1], V[2] + l[2]], fov, shadow: 40, focus: [V[0] + l[0], V[1] + l[1], V[2] + l[2]], xray: true, ...ex });
    sh(0, L(1), { cam: [14, 9, 16], cam2: [12, 8, 14], look: [4, 2.6, 0], fov: 54, shadow: 40, focus: [4, 2.6, 0] });
    const a1 = [6, 0.2, 3.2], l1 = [2, 3, -2], c1 = rob(a1, l1, 7, 2.6);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.5, c1[1] + 0.2, c1[2] - 0.3], look: l1, fov: 56, shadow: 30, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), lab([0, 8, 26], [0, 8, 0]));
    sh(L(3), L(4), lab([4, 9, 18], [0, 7.5, 0]));
    sh(L(4), L(5), { cam: [12, 7, 10], cam2: [10, 6.6, 9], look: [-1, CY, 0], fov: 54, shadow: 40, focus: [0, CY, 0], cut: true });
    sh(L(5), L(6), lab([0, 8, 24], [0, 7.5, 0]));
    sh(L(6), L(7), lab([-6, 9, 24], [0, 7.5, 0]));
    sh(L(7), L(8), lab([3, 9, 20], [0, 7.5, 0]));
    sh(L(8), L(9), lab([0, 8, 26], [0, 7.5, 0]));
    sh(L(9), L(10), lab([0, 12, 26], [0, 7.5, 0], 52, {}));
    sh(L(10), L(11), { cam: [-12, 5.8, -4], cam2: [-12, 5.7, -5.5], look: [-12, 5.6, -11], fov: 50, shadow: 30, focus: [-12, 5.6, -11] });
    sh(L(11), L(12), { cam: [13, 6, 9], cam2: [11, 5.6, 8], look: [0, CY - 0.5, 0], fov: 54, shadow: 40, focus: [0, CY, 0], shake: 0.12 });
    const aF = [5, 0.2, 4.2], lF = [-1, 3.6, -1], cF = rob(aF, lF, 7.5, 2.4);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 0.8, cF[1] + 0.3, cF[2] + 0.4], look: lF, fov: 56, shadow: 30, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['cutting', 0, 'SEE INSIDE — NO CUTTING', 'n'], ['brain', 1, 'BRAIN + MUSCLES, CLEARLY', 'n'], ['hydrogen', 2, 'WATER → HYDROGEN ATOMS', 'n'], ['magnet', 3, 'EACH ONE: A TINY MAGNET', 'ok'], ['ring', 4, 'GIANT MAGNET AT −269°C', 'p'],
    ['line', 5, 'ALL LINE UP', 'ok'], ['pulse', 6, 'A RADIO PULSE', 'n'], ['knocked', 7, 'KNOCKED OVER… FLIP BACK', 'n'], ['signal', 8, 'THEY SEND A SIGNAL', 'ok'], ['coils', 9, 'EACH SPOT: A DIFFERENT SIGNAL', 'ok'],
    ['slice', 10, 'PICTURE, SLICE BY SLICE', 'ok'], ['knocking', 11, 'NO X-RAYS, NO PAIN', 'ok'], ['mri', 12, 'MRI MACHINE', 'ok']],
  pins: [],
}, AS);
