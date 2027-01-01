// Satellite. Two settings: ground (robot, satellite on a stand, ground-station dish) and space (flag sp): Earth R=60 at E=[0,0,0] far below the ground set?
// Space uses its own group SPC placed at origin; ground props hidden in space shots, sky/ground hidden, black background + stars.
// Newton's cannon: release point at top (0, R0). Paths precomputed by integrating gravity with horizontal speed fraction f of circular speed.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['dirty_concrete', 'asphalt_02'], mod: ['shrub_03', 'boulder_01'] });
const R = 60, R0 = 75, GM = R0;
const sim = f => { let x = 0, y = R0, vx = f, vy = 0; const P = [[x, y]]; for (let i = 0; i < 1000; i++) { for (let k = 0; k < 5; k++) { const r = Math.hypot(x, y), a = GM / (r * r * r); vx -= a * x * 0.1; vy -= a * y * 0.1; x += vx * 0.1; y += vy * 0.1; } P.push([x, y]); if (Math.hypot(x, y) < R + 0.3) break; if (f >= 1 && i > 20 && Math.abs(x) < 1 && y > 0) break; } return P; };
const FS = [0, 0.42, 0.72, 0.9, 1.0];
const earthTex = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = rngf(7);
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#1a3a6a'); gr.addColorStop(0.5, '#1d4f8a'); gr.addColorStop(1, '#1a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 7; k++) { const cx = r() * 1024, cy = 120 + r() * 280, n = 60 + r() * 80; for (let i = 0; i < n; i++) { const x = cx + (r() - 0.5) * 220, y = cy + (r() - 0.5) * 140, s = 10 + r() * 36; g.fillStyle = ['#4a7a3a', '#6a8a4a', '#8a7a4a', '#3a6a32', '#a08a5a'][Math.floor(r() * 5)]; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 6.3); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const cloudTex = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = rngf(9); for (let i = 0; i < 900; i++) { const x = r() * 1024, y = 40 + r() * 430, s = 2 + r() * 9; g.fillStyle = `rgba(255,255,255,${0.08 + r() * 0.22})`; g.beginPath(); g.ellipse(x, y, s * 2, s * 0.6, 0, 0, 6.3); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const cellTex = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#c8ccd0'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = '#1a2a5a'; g.fillRect(i * 32 + 2, j * 32 + 2, 28, 28); g.fillStyle = '#2a4a8a'; g.fillRect(i * 32 + 4, j * 32 + 4, 24, 10); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const makeSat = (W) => { const s = new THREE.Group(), foil = M(0xd8a83a, 0.3, 0.9), wh = M(0xe8e8e8, 0.4, 0.3);
  s.add(W.box(1, 1.4, 1, foil, 0, 0, 0, 0.05)); s.add(W.box(1.02, 0.15, 1.02, wh, 0, 0.7, 0, 0.02));
  const ct = cellTex(); s.userData.wings = [-1, 1].map(d => { const h = new THREE.Group(); h.position.x = d * 0.5; s.add(h); h.add(W.box(0.5, 0.08, 0.08, wh, d * 0.25, 0, 0, 0.01)); const p = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 1.1), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.25, metalness: 0.6 })); p.position.x = d * 2.1; h.add(p); h.userData.p = p; return h; });
  const dish = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.3, 0.03], [0.6, 0.15], [0.7, 0.25]].map(([x, y]) => new THREE.Vector2(x, y)), 24), wh); dish.material.side = THREE.DoubleSide; dish.rotation.x = Math.PI; dish.position.y = -0.75; s.add(dish); s.add(W.cyl(0.03, 0.03, 0.5, wh, 0, -0.95, 0, 6));
  s.userData.jets = [[0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]].map(([x, y, z]) => { const n = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 8), M(0x5a5a5a, 0.4, 0.8)); n.position.set(x, y, z); n.rotation.z = x > 0 ? -Math.PI / 2 : Math.PI / 2; s.add(n); return n; });
  s.traverse(o => { if (o.isMesh) o.castShadow = true; }); return s; };

reel({
  env: { hdri: 'dry_meadow', sunI: 3.0, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'asphalt_02', rep: 40, radius: 330, tint: '#8a8478' },
  build(W) {
    const r = rngf(147);
    // ground set
    W.gnd = new THREE.Group(); W.add(W.gnd); W.gnd.add(W.box(30, 0.2, 30, W.pbr('dirty_concrete', { rep: 4 }), 0, 0.1, 0, 0.1));
    for (let i = 0; i < 24; i++) { const a = r() * 6.28, d = 25 + r() * 60; const m = W.place(i % 3 ? 'shrub_03' : 'boulder_01', Math.cos(a) * d, Math.sin(a) * d, 1.4 + r() * 2, r() * 6); if (m) { W.gnd.attach?.(m); } }
    W.gsat = makeSat(W); W.gsat.position.set(-2.5, 2.6, -1); W.gsat.scale.setScalar(1); W.gnd.add(W.gsat); W.gnd.add(W.cyl(0.5, 0.7, 1.9, M(0x5a5e62, 0.5, 0.5), -2.5, 1.0, -1, 12)); W.gsat.userData.wings.forEach(h => h.rotation.z = 0);
    const gs = new THREE.Group(); gs.position.set(8, 0, -6); W.gnd.add(gs); gs.add(W.cyl(0.4, 0.6, 4, M(0xd8d8d8, 0.5, 0.3), 0, 2, 0, 12)); const gd = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [1, 0.1], [2, 0.45], [2.6, 0.8]].map(([x, y]) => new THREE.Vector2(x, y)), 32), M(0xeeeeee, 0.4, 0.2)); gd.material.side = THREE.DoubleSide; gd.position.y = 4.2; gd.rotation.x = -0.7; gs.add(gd);
    // space set (far from ground set, hidden on ground)
    const S = W.spc = new THREE.Group(); W.add(S);
    W.earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex(), roughness: 0.8, metalness: 0 })); S.add(W.earth);
    W.clouds = new THREE.Mesh(new THREE.SphereGeometry(R * 1.008, 96, 64), new THREE.MeshStandardMaterial({ map: cloudTex(), transparent: true, depthWrite: false, roughness: 1 })); S.add(W.clouds);
    const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 64, 48), new THREE.MeshBasicMaterial({ color: 0x6ab8ff, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending })); S.add(atm);
    const sp = []; for (let i = 0; i < 1500; i++) { const u = r() * 2 - 1, a = r() * 6.28, q = Math.sqrt(1 - u * u); sp.push(Math.cos(a) * q * 280, u * 280, Math.sin(a) * q * 280); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); S.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.1, sizeAttenuation: false })));
    W.tower = W.cyl(0.6, 1.2, 4, M(0x8a7a5a, 0.8), 0, R + 1.8, 0, 10); S.add(W.tower);
    W.paths = FS.map((f, k) => { const P = sim(f); const curve = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0))); const segs = Math.max(8, P.length); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.45, 6, false), glow(k === 4 ? 0x6ae88a : 0xff7a4a, 1.6)); m.userData.P = P; m.userData.n = m.geometry.index.count; S.add(m); return m; });
    W.ssat = makeSat(W); S.add(W.ssat);
    W.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 2.2, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x8ad8ff, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); S.add(W.beam);
    W.puff = W.smoke(0, 0, 0, 0.4, 10, 0xffffff, 71); S.add(W.puff);
  },
  update(W, C, t) {
    const { LS } = C, sp = !!W.shot?.sp; W.gnd.visible = !sp; W.spc.visible = sp; W.sky.visible = !sp; if (W.ground) W.ground.visible = !sp; W.scene.background = sp ? (W._spbg ||= new THREE.Color(0x020308)) : null;
    if (sp) { W.scene.environmentIntensity = 0.25; W.sun.intensity = 4.0; }
    W.earth.rotation.set(1.1, t * 0.02, 0); W.clouds.rotation.set(1.1, t * 0.026, 0);
    // which path: lines 1-4 -> paths 0-3, line 5+ -> orbit
    let k = -1, u = 0; for (let i = 1; i <= 4; i++) if (t >= LS[i] && t < LS[i + 1]) { k = i - 1; u = pr(t, LS[i] + 0.3, LS[i + 1] - 0.4); }
    const orbit = t >= LS[5]; W.paths.forEach((m, i) => { const on = i === k || (i < 4 && k > i && t < LS[5]) || (i === 4 && orbit); m.visible = on && !W.shot?.close; const f = i === k ? u : i === 4 ? Math.min(1, pr(t, LS[5] + 0.2, LS[6])) : 1; m.geometry.setDrawRange(0, Math.floor(m.userData.n * f / 6) * 6); m.material.opacity = 1; });
    const s = W.ssat; let x, y, ang;
    if (k >= 0) { const P = W.paths[k].userData.P, j = Math.min(P.length - 1, Math.floor(u * (P.length - 1))); [x, y] = P[j]; ang = Math.atan2(y, x); }
    else if (orbit) { const w = t < LS[7] ? (t - LS[5]) / (LS[6] - LS[5] - 0.2) * 6.283 : 6.283 + (t - LS[7]) * (t >= LS[11] ? 1.2 : 0); ang = Math.PI / 2 - w; x = R0 * Math.cos(ang); y = R0 * Math.sin(ang); }
    else { x = 0; y = R0; ang = Math.PI / 2; }
    s.position.set(x, y, 0); s.rotation.z = ang - Math.PI / 2; W.satAng = ang;
    const wk = t < LS[8] ? 0 : sm(pr(t, LS[8] + 0.3, LS[8] + 2.2)); s.userData.wings.forEach((h, i) => { h.userData.p.scale.x = 0.15 + 0.85 * wk; h.userData.p.position.x = (i ? 1 : -1) * (0.35 + 1.75 * (0.15 + 0.85 * wk)); });
    const js = t > LS[9] + 0.5 && t < LS[10] - 0.3 && ((t - LS[9]) % 1.2) < 0.5; const jp = new THREE.Vector3(0.6, 0.5, 0.5); s.localToWorld(jp); W.puff.position.copy(jp); W.puff.userData.update(t, js ? 1 : 0, 5);
    const bOn = t > LS[10] + 0.4 && t < LS[11]; W.beam.visible = bOn; if (bOn) { const a = new THREE.Vector3(x, y, 0), b = a.clone().normalize().multiplyScalar(R); W.beam.position.copy(a).lerp(b, 0.5); W.beam.scale.set(1, a.distanceTo(b), 1); W.beam.rotation.z = ang - Math.PI / 2; W.beam.material.opacity = 0.18 + 0.1 * Math.sin(t * 8); }
    W.tower.visible = t < LS[5];
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR, LS = [...Array(13)].map((_, i) => L(i));
    const c0 = [3.5, 1.8, 7.5], l0 = [-2.5, 2.8, -1], a0 = inView(c0, l0, 3.4, 0.2, 0.45);
    sh(0, L(1), { cam: c0, cam2: [3.8, 1.9, 7.8], look: l0, fov: 60, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle', seq: [[0.6, 'Yes']] } });
    sh(L(1), L(2), { cam: [14, 88, 40], cam2: [12, 86, 38], look: [0, 68, 0], fov: 58, sp: true });
    sh(L(2), L(3), { cam: [30, 95, 95], cam2: [26, 92, 92], look: [15, 60, 0], fov: 58, sp: true });
    sh(L(3), L(4), { cam: [20, 60, 150], cam2: [18, 58, 145], look: [15, 30, 0], fov: 58, sp: true });
    sh(L(4), L(5), { cam: [0, 10, 215], cam2: [0, 8, 210], look: [0, 0, 0], fov: 58, sp: true });
    sh(L(5), L(7), { cam: [0, -6, 220], cam2: [-20, -4, 215], look: [0, 0, 0], fov: 58, sp: true });
    const ca = (lm, off, o = {}) => { const a = Math.PI / 2 - 6.283; const p = [R0 * Math.cos(a), R0 * Math.sin(a), 0]; return { cam: [p[0] + off[0], p[1] + off[1], off[2]], cam2: [p[0] + off[0] * 0.9, p[1] + off[1] * 0.9, off[2] * 0.92], look: p, fov: 58, sp: true, close: true, ...o }; };
    sh(L(7), L(8), ca(7, [-6, 4, 12]));
    sh(L(8), L(9), ca(8, [-2, 2, 7.5]));
    sh(L(9), L(10), ca(9, [3, 1.5, 6]));
    sh(L(10), L(11), ca(10, [-6, 8, 10], { look2: null }));
    sh(L(11), L(12), { cam: [40, 60, 180], cam2: [30, 50, 185], look: [0, 0, 0], fov: 58, sp: true });
    const cF = [21, 2.2, 10], lF = [8, 3.5, -6], aF = inView(cF, lF, 4.6, 0.2, -0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [21.4, 2.3, 10.5], look: lF, fov: 62, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list.map(s => { if (s.look2 === null) delete s.look2; return s; });
  },
  labels: [['years', 0, 'UP THERE FOR YEARS', 'n'], ['falls', 1, 'IT FALLS STRAIGHT DOWN', 'p'], ['sideways', 2, 'PUSH IT SIDEWAYS', 'n'], ['twenty-eight', 3, '28,000 KM/H', 'n'], ['curves', 4, 'THE GROUND CURVES AWAY', 'n'],
    ['never', 5, 'FALLS, BUT NEVER HITS', 'ok'], ['orbit', 6, 'AN ORBIT', 'ok'], ['air', 7, 'ALMOST NO AIR', 'n'], ['solar', 8, 'SOLAR PANELS FOR POWER', 'n'], ['thrusters', 9, 'THRUSTERS NUDGE IT', 'n'],
    ['Antennas', 10, 'ANTENNAS SEND DATA DOWN', 'n'], ['ninety', 11, 'ONE LAP IN ~90 MIN', 'ok'], ['satellite', 12, 'SATELLITE', 'ok']],
  pins: [],
}, AS);
