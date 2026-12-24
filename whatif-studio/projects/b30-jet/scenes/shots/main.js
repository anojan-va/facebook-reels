// Jet engine — photoreal Three.js build reel. Engine axis along x at y=AY; the casing is cut away on the +z side (camera side) after line 1.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, canvasTexture } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast'], tex: ['dirty_concrete', 'metal_plate', 'leafy_grass'], mod: ['metal_jerrycan', 'wooden_crate_01', 'barrel_03'] });
const AY = 1.9, cl = x => Math.max(0, Math.min(1, x));
const PROF = [[1.16, -2.65], [1.2, -2.5], [1.14, -2.3], [1.12, -1.5], [0.98, -1.1], [0.82, -0.5], [0.78, 0.0], [0.8, 0.9], [0.74, 1.7], [0.6, 2.3], [0.55, 2.65]];

reel({
  env: { hdri: 'farmland_overcast', sunI: 1.8, envI: 1.0 }, ground: { tex: 'dirty_concrete', tint: '#a8a6a0', rep: 6, radius: 60 },
  build(W) {
    const r = rngf(30), ti = new THREE.MeshPhysicalMaterial({ color: 0xb8bcc0, metalness: 0.95, roughness: 0.28 }), dark = new THREE.MeshPhysicalMaterial({ color: 0x3a3c40, metalness: 0.8, roughness: 0.4 });
    W.root = new THREE.Group(); W.root.position.y = AY; W.add(W.root);
    // casing: full (line 1, final) + cut-away back half
    const lp = PROF.map(([rr, x]) => new THREE.Vector2(rr, x)); const mk = (ps, pl) => { const g = new THREE.LatheGeometry(lp, 72, ps, pl); g.rotateZ(-Math.PI / 2); return g; };
    const caseM = new THREE.MeshPhysicalMaterial({ color: 0xd0d4d8, metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide, clearcoat: 0.4 });
    W.caseFull = new THREE.Mesh(mk(0, Math.PI * 2), caseM); W.caseCut = new THREE.Mesh(mk(Math.PI / 2, Math.PI), caseM); [W.caseFull, W.caseCut].forEach(m => { m.castShadow = true; W.root.add(m); });
    W.lip = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.05, 12, 72), ti); W.lip.rotation.y = Math.PI / 2; W.lip.position.x = -2.62; W.root.add(W.lip);
    // shaft
    W.shaftM = new THREE.MeshPhysicalMaterial({ color: 0x9a9ea2, metalness: 1, roughness: 0.25, emissive: new THREE.Color(1, 0.8, 0.1), emissiveIntensity: 0 }); W.shaft = W.cyl(0.08, 0.08, 4.0, W.shaftM, -0.2, 0, 0, 16); W.shaft.rotation.z = Math.PI / 2; W.root.add(W.shaft);
    // blade rings
    const ring = (x, r0, r1, n, w, tw, mat, th = 0.018) => { const g = new THREE.Group(); g.position.x = x; const hub = W.cyl(r0, r0, w * 1.3, dark, 0, 0, 0, 32); hub.rotation.z = Math.PI / 2; g.add(hub);
      const bg = new THREE.BoxGeometry(th, r1 - r0, w); bg.translate(0, (r1 - r0) / 2 + r0, 0); for (let i = 0; i < n; i++) { const b = new THREE.Mesh(bg, mat); b.rotation.x = i / n * Math.PI * 2; const piv = new THREE.Group(); piv.add(b); b.rotation.set(0, 0, 0); piv.rotation.x = i / n * Math.PI * 2; b.rotation.y = tw; b.castShadow = true; g.add(piv); } W.root.add(g); return g; };
    W.fan = ring(-2.2, 0.26, 1.08, 18, 0.32, 0.55, ti, 0.03); W.spinner = W.cyl(0.0, 0.27, 0.45, dark, -2.58, 0, 0, 32); W.spinner.rotation.z = Math.PI / 2; W.root.add(W.spinner);
    W.comp = [...Array(8)].map((_, i) => ring(-1.55 + i * 0.2, 0.22, 0.9 - i * 0.055, 28, 0.08, 0.5, ti, 0.012));
    const holesT = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#c9b48a'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#1a1410'; for (let y = 0; y < 14; y++) for (let x = 0; x < 3; x++) { g.beginPath(); g.arc(12 + x * 20, 10 + y * 17.5, 3.4, 0, 7); g.fill(); } return canvasTexture(c, { srgb: true }); })();
    W.turbM = new THREE.MeshPhysicalMaterial({ map: holesT, metalness: 0.85, roughness: 0.35, emissive: new THREE.Color(1, 0.25, 0.05), emissiveIntensity: 0 });
    W.turb = [0, 1, 2].map(i => ring(1.08 + i * 0.24, 0.24, 0.66, 30, 0.11, -0.6, W.turbM, 0.02));
    // burner: annular liner + fuel nozzles + flames
    const liner = new THREE.MeshPhysicalMaterial({ color: 0x8a8278, metalness: 0.8, roughness: 0.45, side: THREE.DoubleSide });
    W.burnO = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.85, 48, 1, true, Math.PI / 2, Math.PI), liner); W.burnO.rotation.z = Math.PI / 2; W.burnO.position.x = 0.5; W.root.add(W.burnO);
    W.burnI = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.85, 32, 1, true, Math.PI / 2, Math.PI), liner); W.burnI.rotation.z = Math.PI / 2; W.burnI.position.x = 0.5; W.root.add(W.burnI);
    W.nozzles = []; W.flames = []; const flM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.7, 0.2), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), flB = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 0.6, 1.6), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, y = Math.cos(a) * 0.48, z = Math.sin(a) * 0.48; const nz = W.cyl(0.03, 0.03, 0.12, W.mat.brass, 0.1, y, z, 10); nz.rotation.z = Math.PI / 2; W.root.add(nz); W.nozzles.push(nz);
      const fg = new THREE.ConeGeometry(0.09, 0.7, 14, 1, true); fg.rotateZ(Math.PI / 2); fg.translate(0.36, 0, 0); const f = new THREE.Mesh(fg, flM); f.position.set(0.18, y, z); W.root.add(f); const f2 = new THREE.Mesh(fg, flB); f2.scale.set(0.35, 0.55, 0.55); f2.position.set(0.16, y, z); W.root.add(f2); W.flames.push(f, f2); }
    W.fireL = new THREE.PointLight(0xff8a30, 0, 3.5, 2); W.fireL.position.set(0.6, 0, 0.3); W.root.add(W.fireL);
    // exhaust cone + plume
    W.tailCone = W.cyl(0.24, 0.02, 0.8, dark, 2.1, 0, 0, 32); W.tailCone.rotation.z = -Math.PI / 2; W.root.add(W.tailCone);
    const pg = new THREE.ConeGeometry(0.55, 3.2, 32, 1, true); pg.rotateZ(Math.PI / 2); pg.translate(1.6, 0, 0);
    W.plume = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.55, 0.25), transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); W.plume.position.x = 2.65; W.root.add(W.plume);
    W.diamonds = [0, 1, 2, 3].map(i => { const m = W.sph(0.14 - i * 0.02, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.8), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }), 3.0 + i * 0.55, 0, 0, 12); m.scale.set(2.2, 1, 1); W.root.add(m); return m; });
    // test stand + wing (final)
    W.stand = W.group(W.box(0.12, AY - 0.6, 0.12, W.mat.yellow, -1.2, (AY - 0.6) / 2, 0.7, 0.01), W.box(0.12, AY - 0.6, 0.12, W.mat.yellow, -1.2, (AY - 0.6) / 2, -0.7, 0.01), W.box(0.12, AY - 0.6, 0.12, W.mat.yellow, 1.2, (AY - 0.6) / 2, 0.7, 0.01), W.box(0.12, AY - 0.6, 0.12, W.mat.yellow, 1.2, (AY - 0.6) / 2, -0.7, 0.01), W.box(2.6, 0.12, 1.6, W.mat.yellow, 0, AY - 0.66, 0, 0.01));
    W.wing = W.group(W.box(3.6, 0.16, 7, W.mat.white, 0.3, AY + 1.85, -1.5, 0.05), W.box(1.6, 0.6, 0.18, W.mat.white, 0.3, AY + 1.45, 0, 0.03));
    // propeller plane (line 0)
    W.plane = new THREE.Group(); W.plane.position.set(0, AY, 0); W.add(W.plane); const pw = new THREE.MeshPhysicalMaterial({ color: 0xe8e4dc, roughness: 0.4, clearcoat: 0.6 });
    const body = W.cyl(0.42, 0.3, 4.2, pw, 0.3, 0, 0, 32); body.rotation.z = Math.PI / 2; const nose = W.sph(0.42, pw, -1.8, 0, 0, 24); nose.scale.set(0.8, 1, 1); W.plane.add(body, nose, W.box(1.2, 0.08, 6, pw, 0.2, -0.1, 0, 0.03), W.box(0.6, 0.7, 0.06, W.mat.red, 2.3, 0.4, 0, 0.02), W.box(0.6, 0.06, 1.8, pw, 2.3, 0.05, 0, 0.02), W.box(0.7, 0.3, 0.5, W.mat.glass, -0.9, 0.35, 0, 0.1));
    W.prop = new THREE.Group(); W.prop.position.x = -2.2; W.plane.add(W.prop); for (let i = 0; i < 3; i++) { const b = W.box(0.05, 1.5, 0.16, W.mat.dark, 0, 0.75, 0, 0.02); const p = new THREE.Group(); p.add(b); p.rotation.x = i * 2.094; b.rotation.y = 0.4; W.prop.add(p); }
    W.slowF = [0, 1, 2].map(i => W.add(W.flow([[3.5, AY - 0.6 + i * 0.6, 0.9], [5.5, AY - 0.6 + i * 0.6, 0.9], [7, AY - 0.6 + i * 0.6, 0.9]], '#ff8a3a', 0.04, 3)));
    // flows
    const F = (pts, col, rad, rep) => { const f = W.flow(pts, col, rad, rep); W.root.add(f); return f; };
    W.inF = [-0.8, -0.4, 0, 0.4, 0.8].map(y => F([[-4.6, y * 1.2, 0.35], [-3.2, y * 1.05, 0.35], [-2.3, y, 0.35]], '#bfe8ff', 0.025, 6));
    W.compF = [-1, 1].flatMap(s => [0.65, 0.45].map(y0 => F([[-2.0, s * y0 * 1.25, 0.5], [-1.1, s * y0 * 0.95, 0.42], [-0.1, s * y0 * 0.75, 0.35]], '#9fd4ff', 0.022, 8)));
    W.hotF = [-1, 1].map(s => F([[0.0, s * 0.48, 0.3], [0.6, s * 0.48, 0.3], [1.1, s * 0.46, 0.3], [1.7, s * 0.4, 0.3]], '#ff8a3a', 0.03, 6));
    W.exF = [-0.25, 0, 0.25].map(y => F([[1.8, y, 0.25], [3.2, y * 1.3, 0.25], [5.2, y * 1.8, 0.25]], '#ffb060', 0.035, 8));
    W.pushF = F([[0.4, 0, 1.4], [-1.2, 0, 1.4], [-2.8, 0, 1.4]], '#ffd24a', 0.07, 3); W.backF = F([[3.0, -1.0, 0.3], [4.4, -1.0, 0.3], [5.8, -1.0, 0.3]], '#ff8a3a', 0.07, 3);
    W.shaftF = F([[1.4, 0.0, 0.12], [0.2, 0.0, 0.12], [-1.0, 0.0, 0.12], [-2.1, 0.0, 0.12]], '#ffd24a', 0.03, 6);
    W.qF = F([...Array(25)].map((_, i) => [-2.1, Math.cos(i / 24 * 6.283) * 1.25, Math.sin(i / 24 * 6.283) * 1.25]), '#ff8a3a', 0.035, 6);
    W.coolF = [...Array(6)].map((_, i) => F([[1.06, 0.3 + i * 0.06, 0.06], [1.2, 0.32 + i * 0.06, 0.12], [1.42, 0.34 + i * 0.06, 0.16]], '#7fd8ff', 0.012, 4));
    for (let i = 0; i < 8; i++) { const a = r() * 6.28, d = 6 + r() * 8; W.place(['wooden_crate_01', 'barrel_03', 'metal_jerrycan'][i % 3], Math.cos(a) * d, Math.sin(a) * d - 4, 1.1, r() * 6); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const engOn = t > LS[1] - 0.3; W.root.visible = engOn; W.plane.visible = !engOn; W.prop.rotation.x = t * 14; W.slowF.forEach(f => { f.visible = !engOn && t > Wt('fast', 0) - 0.5; f.userData.speed = 0.6; });
    W.stand.visible = engOn; W.wing.visible = !!s.wing;
    const cut = engOn && !s.full; W.caseFull.visible = !cut; W.caseCut.visible = cut;
    const on = (w, l) => t > Wt(w, l) - 0.4;
    W.fan.visible = W.spinner.visible = t > LS[2] - 0.2; W.comp.forEach((g, i) => { g.visible = t > Wt('rows', 3) - 0.4 + i * 0.12; });
    const burn = on('burner', 4), lit = on('alight', 4); W.burnO.visible = W.burnI.visible = burn; W.nozzles.forEach(n => { n.visible = burn; });
    W.flames.forEach((f, i) => { f.visible = lit; const k = 0.85 + 0.25 * Math.sin(t * 23 + i * 1.7); f.scale.x = (i % 2 ? 0.35 : 1) * k; }); W.fireL.intensity = lit ? 8 + Math.sin(t * 30) * 2 : 0;
    W.turb.forEach((g, i) => { g.visible = t > Wt('turbine', 8) - 0.4 + i * 0.15; }); W.shaft.visible = t > Wt('shaft', 9) - 0.4; W.shaftM.emissiveIntensity = t > Wt('shaft', 9) && t < LS[10] ? 0.6 : 0;
    // spin speeds: fan spins from line 2; spools down in the question (line 7), back once the turbine exists
    const spin = t < Wt('fan', 2) ? 0 : t > LS[7] && t < Wt('spins', 8) ? lerp(1, 0.15, pr(t, LS[7], LS[7] + 1.2)) : 1;
    const ang = t * 9 * spin; W.fan.rotation.x = ang; W.comp.forEach((g, i) => { g.rotation.x = ang * (1.3 + i * 0.1); }); W.turb.forEach((g, i) => { g.rotation.x = ang * 1.3; });
    // heat (line 10) → cooling holes (line 11)
    const hot = sm(pr(t, Wt('hotter', 10) - 0.3, Wt('melting', 10) + 0.4)) * (1 - 0.75 * sm(pr(t, Wt('cooler', 11) - 0.3, Wt('protects', 11) + 0.3))); W.turbM.emissiveIntensity = 2.2 * hot;
    W.coolF.forEach(f => { f.visible = t > Wt('cooler', 11) - 0.3 && t < LS[12]; f.userData.speed = 1.6; });
    W.tailCone.visible = on('blasts', 5) || t > LS[5]; const blast = t > Wt('blasts', 5) - 0.3; W.plume.visible = blast; W.plume.material.opacity = 0.2 + 0.06 * Math.sin(t * 40); W.diamonds.forEach(d => { d.visible = blast; });
    // flows
    const fl = (f, v, sp) => { f.visible = v; f.userData.speed = sp; };
    W.inF.forEach(f => fl(f, (t > Wt('pulls', 2) - 0.3 && t < LS[4]) || (t > Wt('suck', 12) - 0.2), 1.6)); W.compF.forEach(f => fl(f, (t > Wt('squeeze', 3) - 0.3 && t < LS[5]) || (t > Wt('squeeze', 12) - 0.2), 2.0));
    W.hotF.forEach(f => fl(f, (t > Wt('expands', 5) - 0.3 && t < LS[7]) || (t > Wt('spins', 8) - 0.3 && t < LS[9]) || (t > Wt('bang', 12) - 0.2), 2.4));
    W.exF.forEach(f => fl(f, (t > Wt('blasts', 5) - 0.3) && !(t > LS[7] && t < Wt('spins', 8)) && (t < LS[12] || t > Wt('blow', 12) - 0.2), 3.4));
    fl(W.pushF, t > Wt('forwards', 6) - 0.5 && t < LS[7], 1.2); fl(W.backF, t > LS[6] && t < LS[7], 1.6); fl(W.shaftF, t > Wt('connects', 9) - 0.2 && t < LS[10], 1.6); fl(W.qF, t > Wt('blades', 7) - 0.5 && t < Wt('spins', 8), 1.0);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [-6.5, 2.6, 6.5], cam2: [-5.5, 2.4, 6.0], look: [-0.6, AY, 0], fov: 46, shadow: 12, focus: [-1, AY, 0], robot: { at: [-3.2, 0, 2.6], ry: 0.5, anim: 'Idle', seq: [[1.8, 'No']] } });
    sh(L(1), L(2), { full: true, cam: [-5.5, 2.6, 4.5], cam2: [-4.8, 2.4, 4.0], look: [-1, AY, 0], fov: 46, shadow: 10, focus: [-1, AY, 0], robot: { at: [-2.6, 0, 2.2], ry: 0.4, anim: 'Idle', seq: [[0.8, 'ThumbsUp']] } });
    sh(L(2), L(3), { cam: [-4.8, AY + 0.6, 3.2], cam2: [-4.2, AY + 0.5, 3.0], look: [-2.2, AY, 0], fov: 46, shadow: 8, focus: [-2.2, AY, 0] });
    sh(L(3), L(4), { cam: [-1.2, AY + 0.4, 3.0], cam2: [-0.6, AY + 0.35, 2.8], look: [-0.9, AY, 0], fov: 46, shadow: 8, focus: [-0.9, AY, 0] });
    sh(L(4), L(5), { cam: [0.6, AY + 0.5, 2.4], cam2: [0.9, AY + 0.4, 2.2], look: [0.5, AY, 0], fov: 46, shadow: 8, focus: [0.5, AY, 0] });
    sh(L(5), L(6), { cam: [1.2, AY + 0.8, 4.4], cam2: [2.6, AY + 0.8, 4.6], look: [2.4, AY, 0], look2: [3.6, AY, 0], fov: 48, shadow: 10, focus: [2.6, AY, 0] });
    sh(L(6), L(7), { wing: true, full: true, cam: [1, AY + 1.0, 9.5], cam2: [0.4, AY + 1.2, 9.0], look: [0.8, AY + 0.5, 0], fov: 48, shadow: 14, focus: [0.8, AY, 0] });
    sh(L(7), L(8), { cam: [-3.6, AY + 1.0, 2.6], cam2: [-3.3, AY + 0.9, 2.4], look: [-2.2, AY, 0], fov: 48, shadow: 8, focus: [-2.2, AY, 0] });
    sh(L(8), L(9), { cam: [1.6, AY + 0.4, 2.2], cam2: [1.9, AY + 0.35, 2.0], look: [1.3, AY, 0], fov: 46, shadow: 8, focus: [1.3, AY, 0] });
    sh(L(9), L(10), { cam: [-0.4, AY + 1.0, 4.6], cam2: [-0.2, AY + 0.9, 4.2], look: [-0.4, AY, 0], fov: 50, shadow: 10, focus: [-0.4, AY, 0] });
    sh(L(10), L(11), { cam: [1.6, AY + 0.25, 1.4], cam2: [1.5, AY + 0.2, 1.25], look: [1.2, AY + 0.15, 0], fov: 44, shadow: 6, focus: [1.2, AY + 0.3, 0] });
    sh(L(11), L(12), { cam: [1.25, AY + 0.45, 0.62], cam2: [1.22, AY + 0.45, 0.55], look: [1.1, AY + 0.42, 0.0], fov: 44, shadow: 4, focus: [1.1, AY + 0.42, 0] });
    sh(L(12), L(13), { cam: [-0.2, AY + 1.6, 6.4], cam2: [0.6, AY + 1.4, 6.0], look: [0.2, AY, 0], fov: 50, shadow: 12, focus: [0, AY, 0] });
    sh(L(13), C.DUR + 1, { full: true, wing: true, cam: [-6.5, AY + 0.4, 6.5], cam2: [-8, AY + 0.9, 8], look: [0.6, AY + 0.4, 0], fov: 48, shadow: 14, focus: [0, AY, 0], robot: { at: [-3.2, 0, 2.8], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['propellers', 0, 'PROPELLERS: TOO SLOW', 'p'], ['tube', 1, 'METAL TUBE', 'n'], ['fan', 2, 'FAN', 'n'], ['squeeze', 3, 'COMPRESSOR', 'n'], ['burner', 4, 'BURNER', 'n'], ['alight', 4, 'FUEL + FIRE', 'ok'],
    ['blasts', 5, 'HOT GAS BLASTS OUT', 'ok'], ['forwards', 6, 'THRUST →', 'ok'], ['spinning', 7, 'WHAT SPINS THE FAN?', 'p'], ['turbine', 8, 'TURBINE', 'ok'], ['shaft', 9, 'SHAFT TO THE FAN', 'ok'],
    ['melting', 10, 'HOTTER THAN MELTING POINT', 'p'], ['holes', 11, 'TINY COOLING HOLES', 'ok'], ['suck', 12, 'SUCK · SQUEEZE · BANG · BLOW', 'n'], ['jet', 13, 'JET ENGINE', 'ok']],
  pins: [['FAN', [-2.6, AY + 1.3, 0]], ['TURBINE', [1.3, AY + 0.9, 0]], ['EXHAUST', [2.8, AY + 0.7, 0]]],
}, AS);
