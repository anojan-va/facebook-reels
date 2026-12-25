// Space rocket — photoreal Three.js build reel. Rocket group W.rk on the pad at origin (stage 1 y 0..9.5, interstage 9.5..10.5, stage 2 from 10.5, fairing to ~17.5). 'follow' shots add the rocket altitude to the camera. Space void (orbit diagram, dying flame) at V=(900,0,900).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['dirty_concrete', 'dry_ground_01', 'metal_plate', 'corrugated_iron_02'], mod: [] });
const R = 0.55, V = new THREE.Vector3(900, 0, 900), cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'goegap', sunI: 2.8 }, ground: { tex: 'dry_ground_01', rep: 10, radius: 400 },
  build(W) {
    const r = rngf(38), white = new THREE.MeshPhysicalMaterial({ color: 0xf4f4f2, roughness: 0.35, clearcoat: 0.5, transparent: true, opacity: 1, side: THREE.DoubleSide }), dark = new THREE.MeshPhysicalMaterial({ color: 0x2a2c2e, metalness: 0.6, roughness: 0.4 });
    W.skinM = white; const conc = W.pbr('dirty_concrete', { rep: 2, tint: '#cfcac0' });
    // pad + tower
    W.pad = W.add(W.group(W.box(16, 0.6, 16, conc, 0, 0.3, 0, 0.05), W.box(3.2, 0.62, 10, new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 }), 0, 0.31, 5, 0.01), ...[[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].map(([x, z]) => W.box(0.6, 2.4, 0.6, conc, x, 1.8, z, 0.03)), W.box(3.4, 0.3, 0.5, conc, 0, 2.85, -1.3, 0.02), W.box(3.4, 0.3, 0.5, conc, 0, 2.85, 1.3, 0.02)));
    const lat = new THREE.MeshPhysicalMaterial({ color: 0xc8402a, metalness: 0.6, roughness: 0.45 }); W.tower = W.add(W.group(...[[-3.2, -0.9], [-3.2, 0.9], [-5.0, -0.9], [-5.0, 0.9]].map(([x, z]) => W.box(0.2, 20, 0.2, lat, x, 10, z, 0.01)), ...[...Array(20)].map((_, i) => W.box(2.0, 0.12, 2.0, lat, -4.1, 1 + i, 0, 0.005)), W.box(2.6, 0.2, 0.3, lat, -1.9, 15.5, 0, 0.01), W.box(2.6, 0.2, 0.3, lat, -1.9, 9.0, 0, 0.01)));
    W.arms = [W.tower.children[W.tower.children.length - 1], W.tower.children[W.tower.children.length - 2]];
    // rocket
    W.rk = new THREE.Group(); W.rk.position.y = 3.0; W.add(W.rk); W.s1 = new THREE.Group(); W.rk.add(W.s1); W.s2 = new THREE.Group(); W.s2.position.y = 10.5; W.rk.add(W.s2);
    const shell = (g, y0, y1, mat = white) => { const m = W.cyl(R, R, y1 - y0, mat, 0, (y0 + y1) / 2, 0, 48); m.castShadow = true; g.add(m); return m; };
    const tankM = (col) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, metalness: 0.4, transparent: true, opacity: 0.35, depthWrite: false });
    const fluidM = (col, em) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.2, transparent: true, opacity: 0.85, emissive: new THREE.Color(...em) });
    const tank = (g, y0, y1, col, fcol, em) => { const t = W.cyl(R - 0.08, R - 0.08, y1 - y0, tankM(col), 0, (y0 + y1) / 2, 0, 32); g.add(t); const f = W.cyl(R - 0.1, R - 0.1, 1, fluidM(fcol, em), 0, y0, 0, 32); g.add(f); return { t, f, y0, y1 }; };
    W.s1skin = shell(W.s1, 0, 9.5); W.s1fuel = tank(W.s1, 1.1, 4.9, 0xd8a050, 0xc87a20, [0.25, 0.12, 0.0]); W.s1lox = tank(W.s1, 5.1, 9.2, 0x9ac8ff, 0x7ab8ff, [0.05, 0.15, 0.35]);
    W.inter = W.cyl(R, R, 1.0, dark, 0, 10.0, 0, 48); W.s1.add(W.inter); W.s1.add(W.box(R * 2.05, 0.05, 0.4, new THREE.MeshStandardMaterial({ color: 0x1a1a1a }), 0, 8.3, 0, 0.005)); W.s1.add(W.cyl(R + 0.01, R + 0.01, 0.5, dark, 0, 0.25, 0, 48));
    W.loxPipe = W.cyl(0.05, 0.05, 4.4, W.mat.galv, 0.42, 3.0, 0.1, 10); W.s1.add(W.loxPipe);
    const bell = (sc) => { const p = []; for (let i = 0; i <= 20; i++) { const u = i / 20; p.push(new THREE.Vector2((0.12 + 0.33 * Math.pow(u, 0.6)) * sc, -u * 1.1 * sc)); } const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.LatheGeometry(p, 40), new THREE.MeshPhysicalMaterial({ color: 0x3a3430, metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide, emissive: new THREE.Color(1, 0.3, 0.05), emissiveIntensity: 0 })); g.add(b); g.add(W.cyl(0.2 * sc, 0.14 * sc, 0.4 * sc, dark, 0, 0.2 * sc, 0, 20)); g.userData.bellM = b.material; return g; };
    W.e1 = bell(1); W.e1.position.y = 0; W.s1.add(W.e1); W.pump = W.box(0.25, 0.3, 0.22, W.mat.steel, 0.26, 0.55, 0.12, 0.03); W.s1.add(W.pump);
    W.e2 = bell(0.7); W.e2.position.y = 0; W.s2.add(W.e2);
    W.s2skin = shell(W.s2, 0, 4.4); W.s2fuel = tank(W.s2, 0.15, 2.0, 0xd8a050, 0xc87a20, [0.25, 0.12, 0]); W.s2lox = tank(W.s2, 2.2, 4.2, 0x9ac8ff, 0x7ab8ff, [0.05, 0.15, 0.35]);
    // fairing halves + satellite
    const fp = []; for (let i = 0; i <= 24; i++) { const u = i / 24; fp.push(new THREE.Vector2(Math.max(0.001, (R + 0.02) * Math.sqrt(1 - Math.pow(u, 1.8))), u * 2.8)); }
    W.fair = [0, 1].map(k => { const g = new THREE.Group(); g.position.set(k ? -R : R, 4.4, 0); W.s2.add(g); const m = new THREE.Mesh(new THREE.LatheGeometry(fp, 40, k ? Math.PI / 2 : -Math.PI / 2, Math.PI), white); m.position.x = k ? R : -R; m.castShadow = true; g.add(m); return g; });
    W.sat = new THREE.Group(); W.sat.position.y = 5.2; W.s2.add(W.sat); W.sat.add(W.box(0.5, 0.7, 0.5, new THREE.MeshPhysicalMaterial({ color: 0xd8a830, metalness: 1, roughness: 0.3 }), 0, 0, 0, 0.02), W.cyl(0.12, 0.2, 0.15, W.mat.white, 0, 0.42, 0, 16));
    const panM = new THREE.MeshPhysicalMaterial({ color: 0x1a2a5a, metalness: 0.6, roughness: 0.25 }); W.panels = [-1, 1].map(sg => { const p = new THREE.Group(); p.position.x = sg * 0.25; W.sat.add(p); const b = W.box(1.4, 0.5, 0.02, panM, sg * 0.7, 0, 0, 0.004); p.add(b); return p; });
    // flames
    const flameM = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending });
    const flame = (sc) => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * sc, 0.9 * sc, 5 * sc, 24, 1, true).translate(0, -2.5 * sc, 0), flameM(0xff8a30, 0.55)); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * sc, 0.35 * sc, 2.2 * sc, 20, 1, true).translate(0, -1.1 * sc, 0), flameM(0xfff0c0, 0.8)); g.add(a, b); return g; };
    W.f1 = flame(1); W.f1.position.y = -1.1; W.s1.add(W.f1); W.f2 = flame(0.7); W.f2.position.y = -0.77; W.e2.add(W.f2);
    W.fireL = new THREE.PointLight(0xffa050, 0, 30, 2); W.fireL.position.set(0, -2, 0); W.rk.add(W.fireL);
    W.smoke = [...Array(36)].map((_, i) => { const p = W.sph(1, new THREE.MeshStandardMaterial({ color: 0xdedad2, roughness: 1, transparent: true, opacity: 0.0, depthWrite: false }), 0, 1, 0, 14); p.userData = { a: i / 36 * 6.283 + r() * 0.3, k: r() }; W.add(p); return p; });
    W.trail = W.add(W.tube([[0, 12, 0], [0, 40, 0], [3, 90, 0], [14, 150, 0], [40, 230, 0]], 1.4, new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 1, transparent: true, opacity: 0.45, depthWrite: false }), 0.3, 80));
    // flows (rocket space)
    const F = (g, p, c, rr, rep) => { const f = W.flow(p, c, rr, rep); g.add(f); return f; };
    W.fuelF = F(W.s1, [[0.1, 1.1, 0.2], [0.2, 0.75, 0.2], [0.26, 0.55, 0.12], [0.05, 0.35, 0]], '#ffb04a', 0.04, 3); W.loxF = F(W.s1, [[0.42, 5.1, 0.1], [0.42, 3, 0.1], [0.42, 0.8, 0.1], [0.3, 0.55, 0.12], [-0.05, 0.35, 0]], '#7fd0ff', 0.04, 8);
    W.downF = [-0.25, 0.25].map(x => F(W.s1, [[x, -1.2, 0.3], [x, -4, 0.3], [x * 2, -7, 0.3]], '#ffd24a', 0.08, 4)); W.upArrow = F(W.rk, [[1.6, 2, 0], [1.6, 7, 0], [1.6, 12, 0]], '#7cff9a', 0.1, 4);
    W.streaks = [...Array(10)].map((_, i) => { const a = i * 0.628, rr = 2 + (i % 3); return F(W.rk, [[Math.cos(a) * rr, 26, Math.sin(a) * rr], [Math.cos(a) * rr, 8, Math.sin(a) * rr], [Math.cos(a) * rr, -6, Math.sin(a) * rr]], '#ffffff', 0.03, 6); });
    W.gravF = W.add(W.flow([[3.4, 6, 3.6], [3.4, 4, 3.6], [3.4, 2, 3.6]], '#ff6a3a', 0.08, 3)); W.ball = W.add(W.sph(0.16, new THREE.MeshPhysicalMaterial({ color: 0xd04a2a, roughness: 0.4, clearcoat: 0.6 }), 0, 0, 0, 20));
    // space void: stars, earth + orbit, burner
    const sp = new Float32Array(3000 * 3); for (let i = 0; i < 3000; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(700); sp.set([v.x, v.y, v.z], i * 3); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); W.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false })); W.stars.frustumCulled = false; W.add(W.stars);
    const eT = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#1c4a8a'; g.fillRect(0, 0, 1024, 512); const rr = rngf(5); g.fillStyle = '#3f7a3a'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(rr() * 1024, 100 + rr() * 312, 30 + rr() * 90, 20 + rr() * 50, rr() * 3, 0, 6.283); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.ellipse(rr() * 1024, rr() * 512, 20 + rr() * 70, 4 + rr() * 10, rr() * 0.4, 0, 6.283); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const eM = new THREE.MeshStandardMaterial({ map: eT, roughness: 0.8, emissive: new THREE.Color(0.08, 0.12, 0.2), emissiveMap: eT });
    W.earth = W.add(W.sph(12, eM, V.x, V.y, V.z, 64)); W.orbit = W.add(new THREE.Mesh(new THREE.TorusGeometry(15, 0.05, 6, 120).rotateX(Math.PI / 2 - 0.3), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.6 }))); W.orbit.position.copy(V);
    W.dot = W.add(W.sph(0.5, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(1.5, 1.4, 1.0) }), 0, 0, 0, 16)); W.fallDot = W.add(W.sph(0.4, new THREE.MeshStandardMaterial({ color: 0xff7a5a, emissive: new THREE.Color(1.2, 0.4, 0.2) }), 0, 0, 0, 12));
    W.earthBig = W.add(W.sph(300, eM, 0, 0, 0, 96));
    W.burner = W.add(W.group(W.cyl(0.25, 0.3, 0.3, dark, V.x + 40, V.y - 1, V.z + 22, 20))); W.bFlame = W.add(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 20, 1, true).translate(0, 0.45, 0), flameM(0xffa040, 0.8))); W.bFlame.position.set(V.x + 40, V.y - 0.85, V.z + 22);
    W.bSmoke = W.add(W.flow([[V.x + 40, V.y - 0.2, V.z + 22], [V.x + 40.1, V.y + 0.6, V.z + 22], [V.x + 40, V.y + 1.4, V.z + 22]], '#9aa0a8', 0.05, 3));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, v = new THREE.Vector3();
    // trajectory
    const t0 = Wt('pushed', 6) - 0.25, tS = Wt('drops', 8) - 0.2, a1 = 4, a2 = 7, y = (x) => x < t0 ? 0 : x < tS ? 0.5 * a1 * (x - t0) ** 2 : 0.5 * a1 * (tS - t0) ** 2 + a1 * (tS - t0) * (x - tS) + 0.5 * a2 * (x - tS) ** 2;
    const alt = y(t); W.rk.position.y = 3.0 + alt; W.rk.rotation.z = -0.22 * sm(pr(t, Wt('tilts', 10) - 0.6, LS[11] + 0.5));
    const dS = Math.max(0, t - tS); W.s1.position.y = t > tS ? -(4.5 * dS * dS + 0.4 * dS) : 0; W.s1.rotation.x = dS * 0.25; W.s1.rotation.z = dS * 0.12; W.s1.visible = dS < 6;
    // build visibility
    const tubeOn = t > Wt('tube', 2) - 0.6; W.s1.children.forEach(c => { c.visible = tubeOn; }); [W.s1lox.t, W.s1lox.f, W.loxPipe].forEach(m => { m.visible = t > Wt('second', 4) - 0.5; }); W.s2.visible = t > LS[7] - 0.5 || t > Wt('stages', 8) - 0.5;
    W.s2.visible = t > LS[5] - 0.2 && t < C.DUR + 1; W.inter.visible = W.s2.visible; W.arms.forEach(a => { a.rotation.y = t > t0 - 1 ? -1.2 * sm(pr(t, t0 - 1.5, t0)) : 0; });
    const ghost = !!s.ghost; W.skinM.opacity = ghost ? 0.15 : 1; W.skinM.depthWrite = !ghost; W.skinM.needsUpdate = true;
    // fluid levels
    const lev = (tk, k) => { const h = (tk.y1 - tk.y0) * Math.max(0.01, k); tk.f.scale.y = h; tk.f.position.y = tk.y0 + h / 2; tk.f.visible = tk.t.visible && k > 0.01; };
    const burn1 = 1 - 0.95 * cl((t - t0) / (tS - t0)); lev(W.s1fuel, sm(pr(t, Wt('fills', 2) - 0.3, LS[3])) * (t > t0 ? burn1 : 1)); lev(W.s1lox, sm(pr(t, Wt('liquid', 4) - 0.3, LS[5])) * (t > t0 ? burn1 : 1));
    const burn2 = t > tS + 0.8 ? 1 - 0.7 * cl((t - tS - 0.8) / 12) : 1; lev(W.s2fuel, burn2); lev(W.s2lox, burn2);
    // engines
    const ign = Wt('burn', 5) - 0.2, f1on = t > ign && t < tS, f2on = t > tS + 0.8; const fl = Math.sin(t * 40) * 0.05 + Math.sin(t * 23) * 0.04;
    W.f1.visible = f1on; W.f1.scale.set(1 + fl, (t < t0 ? 0.6 : 1) * (1 + fl * 2) * (1 + alt / 300), 1 + fl + alt / 250); W.e1.userData.bellM.emissiveIntensity = f1on ? 0.6 : 0;
    W.f2.visible = f2on; W.f2.scale.set(1.0 + fl, 1.0 + fl * 2, 1.0 + fl); W.e2.userData.bellM.emissiveIntensity = f2on ? 0.6 : 0; W.fireL.intensity = f1on ? 60 : 0;
    const gim = t > Wt('swivel', 10) - 0.5 && t < LS[11] ? Math.sin((t - Wt('swivel', 10)) * 3) * 0.12 : 0; W.e2.rotation.z = gim; W.e2.rotation.x = gim * 0.6;
    const ff = (o, on, sp2) => { o.visible = on; o.userData.speed = sp2; };
    ff(W.fuelF, ghost && t > Wt('pumps', 5) - 0.3 && t < LS[7], 2); ff(W.loxF, ghost && t > Wt('pumps', 5) - 0.3 && t < LS[7], 2); W.downF.forEach(o => ff(o, t > Wt('hot', 6) - 0.3 && t < LS[7], 3)); ff(W.upArrow, t > Wt('pushed', 6) - 0.3 && t < LS[7], 2);
    W.streaks.forEach(o => ff(o, !!s.follow && t > LS[9] && t < LS[11], -6));
    // pad smoke
    W.smoke.forEach(p => { const k = cl((t - t0 + 0.6) / 5), kk = (k + p.userData.k * 0.2); p.visible = t > t0 - 0.6 && t < LS[8] && !s.follow; const d = 2 + kk * 14; p.position.set(Math.cos(p.userData.a) * d, 1 + kk * 3 + p.userData.k * 2, Math.sin(p.userData.a) * d * 0.7 + 4 * kk); p.scale.setScalar(0.8 + kk * 3); p.material.opacity = 0.35 * (1 - kk * 0.7); });
    W.trail.visible = t > LS[12] - 0.3;
    // gravity ball (line 0)
    const bk = ((t - 0.8) % 2.2) / 2.2; W.ball.visible = t < LS[1]; W.ball.position.set(3.0 + bk * 0.8, 1.2 + 9 * bk * (1 - bk) * 1.2, 3.4); ff(W.gravF, t > Wt('gravity', 0) - 0.4 && t < LS[1], 1.4);
    // void: orbit dot (fast) + a slow one that falls back
    const vo = !!s.void; [W.earth, W.orbit, W.dot, W.fallDot, W.burner, W.bFlame, W.bSmoke].forEach(m => { m.visible = vo; });
    const oa = t * 2.2; W.dot.position.set(V.x + Math.cos(oa) * 15, V.y + Math.sin(oa) * 15 * Math.sin(0.3), V.z + Math.sin(oa) * 15 * Math.cos(0.3)); const fk = ((t - LS[1]) % 2.5) / 2.5; W.fallDot.position.set(V.x + lerp(0, 9, fk), V.y + 12.4 + Math.sin(fk * Math.PI) * 3, V.z + 2); W.fallDot.visible = vo && t < LS[2];
    const bf = 1 - sm(pr(t, Wt('oxygen', 3) - 0.8, Wt('oxygen', 3) + 0.4)); W.bFlame.scale.set(1, Math.max(0.01, bf * (1 + fl * 3)), 1); W.bFlame.visible = vo && bf > 0.02; ff(W.bSmoke, vo && t > Wt('oxygen', 3) && t < LS[4], 0.8);
    // sky with altitude + space
    const skyK = s.space || vo ? 0 : s.follow ? 1 - cl(alt / 220) : 1; if (!s.xray) { W.sky.material.color.setScalar(Math.max(0.02, skyK)); W.sky.visible = skyK > 0.02; W.scene.background = skyK < 0.3 ? (W._bk ||= new THREE.Color(0x020306)) : null; }
    W.stars.visible = skyK < 0.45; W.stars.position.copy(W.camera.position); W.ground.visible = !vo && !s.space && (!s.follow || alt < 400);
    W.earthBig.visible = !!s.space; W.earthBig.position.set(0, W.rk.position.y - 330, -60);
    // fairing split + satellite panels
    const op = eo(pr(t, Wt('splits', 11) - 0.2, Wt('splits', 11) + 1.6)); W.fair.forEach((g, k) => { g.rotation.z = (k ? 1 : -1) * op * 1.1; g.position.x = (k ? -1 : 1) * (R + op * 1.5); g.position.y = 4.4 - op * 0.8; });
    const pn = sm(pr(t, Wt('space', 11) - 0.2, LS[12])); W.panels.forEach((p, i) => { p.scale.x = Math.max(0.05, pn); });
    // final reveal: a fresh, fully assembled rocket back on the pad
    if (s.final) { W.rk.position.y = 3.0; W.rk.rotation.z = 0; W.s1.position.y = 0; W.s1.rotation.set(0, 0, 0); W.s1.visible = true; W.s1.children.forEach(c => { c.visible = true; }); W.s2.visible = true; W.inter.visible = true;
      W.fair.forEach((g, k) => { g.rotation.z = 0; g.position.x = k ? -R : R; g.position.y = 4.4; }); W.panels.forEach(p => { p.scale.x = 0.05; }); W.f1.visible = false; W.f2.visible = false; W.fireL.intensity = 0;
      W.e1.userData.bellM.emissiveIntensity = 0; W.e2.userData.bellM.emissiveIntensity = 0; W.e2.rotation.set(0, 0, 0); W.trail.visible = false; W.smoke.forEach(p => { p.visible = false; }); W.arms.forEach(a => { a.rotation.y = 0; }); }
    // follow camera
    if (s.follow) { W.rk.updateMatrixWorld(true); const cp = W.camera.position.clone(); cp.y -= 3.0; W.camera.position.copy(W.rk.localToWorld(cp)); v.set(...s.look); v.y -= 3.0; W.camera.lookAt(W.rk.localToWorld(v)); }
  },
  shots(C) {
    const { L } = C, sh = shotList();
    sh(0, L(1), { cam: [7, 2.4, 10], cam2: [6.4, 2.6, 9.4], look: [1.5, 4, 0], fov: 50, shadow: 12, focus: [2.5, 2, 3], robot: { at: [2.6, 0.6, 3.4], ry: -0.4, anim: 'Idle', seq: [[0.4, 'ThumbsUp']] } });
    sh(L(1), L(2), { void: true, xray: true, cam: [V.x + 8, V.y + 34, V.z + 64], cam2: [V.x + 3, V.y + 36, V.z + 60], look: [V.x, V.y + 3, V.z], fov: 46 });
    sh(L(2), L(3), { ghost: true, cam: [9, 4, 13], cam2: [8, 6, 12], look: [0, 5, 0], look2: [0, 6.5, 0], fov: 50, shadow: 16, focus: [0, 5, 0] });
    sh(L(3), L(4), { void: true, xray: true, cam: [V.x + 41.5, V.y + 0.4, V.z + 26.5], cam2: [V.x + 41.2, V.y + 0.3, V.z + 25.8], look: [V.x + 40, V.y - 0.4, V.z + 22], fov: 46 });
    sh(L(4), L(5), { ghost: true, cam: [4.5, 9, 8], cam2: [4.2, 8.6, 7.4], look: [0, 8.5, 0], fov: 50, shadow: 12, focus: [0, 8.5, 0] });
    sh(L(5), L(6), { ghost: true, cam: [3.0, 3.0, 0.35], cam2: [3.3, 2.6, 0.5], look: [0, 3.0, 0], look2: [0, 2.3, 0], fov: 50, shadow: 8, focus: [0, 1.8, 0] });
    sh(L(6), L(7), { cam: [18, 3, 26], cam2: [17, 4, 25], look: [0, 9, 0], look2: [0, 18, 0], fov: 52, shadow: 30, focus: [0, 6, 0] });
    sh(L(7), L(8), { follow: true, ghost: true, cam: [7, 8, 12], cam2: [6.5, 8.5, 11], look: [0, 7, 0], fov: 52 });
    sh(L(8), L(9), { follow: true, cam: [9, 9, 11], cam2: [8.6, 7, 10.4], look: [0, 7, 0], fov: 54 });
    sh(L(9), L(10), { follow: true, cam: [-7, 15, 9], cam2: [-6.5, 14, 8.4], look: [0, 13, 0], fov: 52 });
    sh(L(10), L(11), { follow: true, cam: [3.0, 14.8, 3.0], cam2: [2.8, 14.6, 2.7], look: [0, 13.6, 0], fov: 50 });
    sh(L(11), L(12), { follow: true, space: true, cam: [4.8, 22.5, 7.5], cam2: [5.2, 22.0, 8.2], look: [0, 20.0, 0], fov: 50 });
    sh(L(12), C.DUR + 1, { final: true, cam: [17, 4.5, 27], cam2: [14, 5, 23], look: [0, 10.5, 0], fov: 52, shadow: 24, focus: [0, 8, 0], robot: { at: [2.6, 0.6, 3.4], ry: -0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['gravity', 0, 'GRAVITY PULLS DOWN', 'p'], ['kilometres', 1, '28,000 KM/H', 'n'], ['tube', 2, 'TALL THIN TUBE', 'n'], ['fuel', 2, 'FUEL', 'n'], ['air', 3, 'NO AIR IN SPACE', 'p'], ['oxygen', 3, 'FIRE NEEDS OXYGEN', 'p'], ['liquid', 4, 'LIQUID OXYGEN TANK', 'ok'],
    ['pumps', 5, 'PUMPS', 'n'], ['nozzle', 5, 'BELL NOZZLE', 'n'], ['pushed', 6, 'GAS DOWN = ROCKET UP', 'ok'], ['fuel', 7, 'MOSTLY FUEL', 'n'], ['waste', 7, 'EMPTY TANKS = WASTE', 'p'], ['stages', 8, 'STAGES', 'ok'], ['drops', 8, 'FIRST STAGE DROPS AWAY', 'ok'],
    ['second', 9, 'SECOND STAGE FIRES', 'ok'], ['swivel', 10, 'ENGINES SWIVEL TO STEER', 'n'], ['nose', 11, 'NOSE CONE', 'n'], ['satellite', 11, 'SATELLITE', 'ok'], ['rocket', 12, 'SPACE ROCKET', 'ok']],
  pins: [],
}, AS);
