// library/eng.js — "you build it step by step" engineering diorama kits.
// Each kit is one prop whose stages are driven from the plan with `call: {stage: k | "event" | [event, from, to]}`.
// Stages are 0..1; a shot sets finished stages to 1 and animates the current one on the narrator's word.
import * as W from '/engine/world3d.js';
import { rng, clamp, lerp, ease } from '/engine/core.js';
const THREE = W.THREE;

const M = (c, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, ...x });
const sh = (m) => { m.castShadow = m.receiveShadow = true; return m; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); b.position.set(x, y, z); return b; };
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, seg = 20) => { const c = sh(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m)); c.position.set(x, y, z); return c; };
const tube = (pts, r, m, seg = 120) => { const t = sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8, false), m)); const n = t.geometry.index.count; t.draw = (k) => { t.geometry.setDrawRange(0, Math.floor(n * clamp(k) / 6) * 6); t.visible = k > 0.002; }; return t; };
const rise = (o, k, h) => { o.scale.y = Math.max(0.001, k); o.position.y = (o.userData.y0 ?? 0) - h * (1 - k) * 0; o.visible = k > 0.002; };
const fade = (mat, k, base = 1) => { mat.transparent = true; mat.opacity = base * clamp(k); };
const W_ = (k) => clamp(k);

// rocky headland with a grass top (a shore), top at y=h
export function headland(o = {}) { const g = new THREE.Group(); const r = rng(o.seed || 4); const [w, d] = o.size || [16, 24], h = o.h ?? 4;
  const rock = M(o.rock || '#8a7a68'), rock2 = M('#6e6052'), gr = M(o.grass || '#5f9a3e');
  for (let i = 0; i < 6; i++) { const bw = w * (0.8 + r() * 0.3), hh = h + 2 + (r() - 0.5) * 0.8; g.add(box(bw, hh, d / 6 + 0.05, i % 2 ? rock : rock2, (r() - 0.5) * 0.8, hh / 2 - 2, -d / 2 + d / 12 + i * d / 6)); g.add(box(bw, 0.35, d / 6 + 0.05, gr, 0, h + 0.17, -d / 2 + d / 12 + i * d / 6)); }
  for (let i = 0; i < 22; i++) { const m = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 + r() * 0.9, 0), r() < 0.5 ? rock : rock2)); m.position.set((r() - 0.5) * w * 1.05, r() * 1.2 - 0.5, (r() - 0.5) * d); m.rotation.set(r() * 3, r() * 3, 0); g.add(m); }
  return g; }

// ---------- SUSPENSION BRIDGE (span along x, towers at ±S, deck at y=D) ----------
export function sbridge(o = {}) {
  const g = new THREE.Group(); const S = o.span || 12, H = o.h || 13, D = o.deck || 4.2, L = o.len || 27, Z = 1.5;
  const steel = M('#8d949c', { metalness: 0.35, roughness: 0.5 }), conc = M('#b8b2a6'), road = M('#3a3c40'), line = M('#f2f2e8');
  const paintables = [steel];
  const towers = []; for (const sx of [-1, 1]) { const t = new THREE.Group(); t.position.x = sx * S; for (const z of [-Z, Z]) { t.add(box(0.9, H, 0.9, steel, 0, H / 2, z)); } for (const y of [D - 0.3, 8.6, H - 0.4]) t.add(box(0.7, 0.8, Z * 2 + 0.9, steel, 0, y, 0)); t.add(box(2.2, 1.2, Z * 2 + 2.2, conc, 0, -0.2, 0)); g.add(t); towers.push(t); }
  const cabY = (x) => { const ax = Math.abs(x); if (ax <= S) return D + 1.2 + (H - 0.2 - D - 1.2) * Math.pow(ax / S, 2); return H - 0.2 - (H - 0.2 - 3.0) * ((ax - S) / (L - S)); };
  const anch = []; for (const sx of [-1, 1]) { const a = box(3.2, 3.2, Z * 2 + 2, conc, sx * L, 1.6, 0); g.add(a); anch.push(a); }
  const cables = []; for (const z of [-Z, Z]) { const pts = []; for (let i = 0; i <= 80; i++) { const x = -L + (2 * L) * i / 80; pts.push([x, cabY(x) + 0.15, z]); } const c = tube(pts, 0.16, steel, 240); g.add(c); cables.push(c); }
  const hang = []; for (let x = -L + 1.5; x <= L - 1.5; x += 1.0) { if (Math.abs(Math.abs(x) - S) < 0.7) continue; for (const z of [-Z, Z]) { const top = cabY(x), len = top - D; if (len < 0.3) continue; const hgeo = box(0.05, len, 0.05, steel, x, D + len / 2, z); hgeo.userData = { x, top, len }; g.add(hgeo); hang.push(hgeo); } }
  const deck = new THREE.Group(); g.add(deck); const segs = [];
  for (let x = -L - 6; x < L + 6; x += 1.0) { const s = new THREE.Group(); s.position.set(x + 0.5, D, 0); s.add(box(1.02, 0.28, Z * 2 + 0.6, road, 0, 0, 0)); s.add(box(0.5, 0.02, 0.08, line, 0, 0.15, 0)); s.add(box(1.02, 0.35, 0.12, steel, 0, 0.25, Z + 0.3)); s.add(box(1.02, 0.35, 0.12, steel, 0, 0.25, -Z - 0.3));
    const tr = new THREE.Group(); tr.add(box(1.02, 0.12, 0.12, steel, 0, -1.25, Z + 0.25)); tr.add(box(1.02, 0.12, 0.12, steel, 0, -1.25, -Z - 0.25)); for (const z of [Z + 0.25, -Z - 0.25]) { const d1 = box(0.1, 1.45, 0.1, steel, 0, -0.62, z); d1.rotation.z = 0.62; tr.add(d1); tr.add(box(0.1, 1.2, 0.1, steel, 0.5, -0.65, z)); } tr.add(box(0.1, 0.1, Z * 2 + 0.5, steel, 0, -1.25, 0)); s.add(tr); s.userData.tr = tr; tr.visible = false;
    deck.add(s); segs.push(s); }
  const cars = []; const cr = rng(7); for (let i = 0; i < 12; i++) { const c = new THREE.Group(); const col = ['#e04a3a', '#f2c23a', '#3a7ae0', '#f2f2f2', '#2ab07a'][i % 5]; c.add(box(0.8, 0.3, 0.42, M(col), 0, 0.3, 0)); c.add(box(0.45, 0.22, 0.38, M('#cfe8ff'), -0.05, 0.55, 0)); c.userData = { lane: i % 2 ? 0.55 : -0.55, dir: i % 2 ? -1 : 1, off: cr() * 70 }; deck.add(c); cars.push(c); c.visible = false; }
  const st = { towers: 1, cables: 1, hangers: 1, deck: 1, twist: 0, truss: 0, paint: 0, cars: 0 };
  g.towers = (k) => { st.towers = k; towers.forEach(t => { t.scale.y = Math.max(0.001, ease.out(clamp(k))); t.visible = k > 0.002; }); };
  g.cables = (k) => { st.cables = k; cables.forEach(c => c.draw(k)); anch.forEach(a => { a.visible = k > 0.001; a.scale.setScalar(Math.max(0.001, ease.outBack(clamp(k * 4)))); }); };
  g.hangers = (k) => { st.hangers = k; hang.forEach(h => { const f = clamp(k * 1.25 - Math.abs(h.userData.x) / (L * 5)); h.visible = f > 0.01; h.scale.y = Math.max(0.001, f); h.position.y = h.userData.top - h.userData.len * f / 2; }); };
  g.deck = (k) => { st.deck = k; segs.forEach(s => { const x = s.position.x; const f = clamp(k * 1.3 - Math.min(Math.abs(Math.abs(x) - S), 30) / 40); s.visible = f > 0.02 || Math.abs(x) > L; s.scale.setScalar(1); if (Math.abs(x) <= L) s.position.y = D + (1 - ease.out(clamp(f))) * -3; }); };
  g.twist = (k) => { st.twist = k; }; g.truss = (k) => { st.truss = k; segs.forEach(s => { const f = clamp(k * 1.4 - Math.abs(s.position.x) / (L * 2.2)); s.userData.tr.visible = f > 0.02; s.userData.tr.scale.y = Math.max(0.001, f); }); };
  const gray = new THREE.Color('#8d949c'), orange = new THREE.Color('#c4422c'); g.paint = (k) => { st.paint = k; steel.color.copy(gray).lerp(orange, clamp(k)); }; g.cars = (k) => { st.cars = k; };
  g.update = (t) => { const tw = st.twist; segs.forEach(s => { const x = s.position.x; const m = Math.abs(x) <= S ? Math.sin(Math.PI * (x + S) / (2 * S)) : Math.abs(x) <= L ? Math.sin(Math.PI * (Math.abs(x) - S) / (L - S)) * 0.4 : 0; s.rotation.x = tw * 0.5 * m * Math.sin(t * 2.6 + x * 0.18); s.position.y = Math.abs(x) <= L && st.deck >= 1 ? D + tw * 0.6 * m * Math.sin(t * 2.0 + x * 0.25) : s.position.y; });
    cars.forEach(c => { c.visible = st.cars > 0.01; const span = 2 * L + 10; const x = ((c.userData.off + t * 4.5 * c.userData.dir) % span + span) % span - span / 2; c.position.set(x, D + 0.12, c.userData.lane); c.rotation.y = c.userData.dir > 0 ? 0 : Math.PI; }); };
  for (const k in st) g[k]?.(st[k]); return g; }

// ---------- WIND TURBINE (rotor faces -x, wind blows +x) ----------
export function wturbine(o = {}) {
  const g = new THREE.Group(); const white = M('#f2f4f6', { roughness: 0.4, flatShading: false }), grey = M('#9aa2aa', { metalness: 0.5, roughness: 0.4 });
  const pole = cyl(0.32, 0.6, 1, white, 0, 0.5, 0, 24); g.add(pole); const base = cyl(1.2, 1.4, 0.5, M('#b8b2a6'), 0, 0.25, 0); g.add(base);
  const head = new THREE.Group(); g.add(head); const nac = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.3, 1.3), new THREE.MeshStandardMaterial({ color: '#eef0f2', roughness: 0.4, transparent: true, opacity: 1 })); sh(nac); nac.position.x = 0.6; head.add(nac);
  const gear = new THREE.Group(); gear.position.x = 0.6; head.add(gear); const gm = M('#e0a020', { metalness: 0.6, roughness: 0.35, emissive: '#5a3a00', emissiveIntensity: 0.3 });
  const big = cyl(0.55, 0.55, 0.18, gm, -0.6, 0, 0, 24); big.rotation.z = Math.PI / 2; const small = cyl(0.22, 0.22, 0.2, gm, -0.25, 0.33, 0, 12); small.rotation.z = Math.PI / 2; const shaft = cyl(0.08, 0.08, 1.6, grey, 0.4, 0.33, 0); shaft.rotation.z = Math.PI / 2; const gen = cyl(0.42, 0.42, 0.9, M('#2a6ad8', { emissive: '#0a2a7a', emissiveIntensity: 0.5 }), 0.9, 0.3, 0); gen.rotation.z = Math.PI / 2; gear.add(big, small, shaft, gen); gear.visible = false;
  for (let i = 0; i < 12; i++) { const tb = box(0.12, 0.12, 0.2, gm, 0, Math.cos(i / 12 * 6.283) * 0.6, Math.sin(i / 12 * 6.283) * 0.6); big.add(tb); tb.position.set(0, 0.09, 0); tb.position.set(Math.cos(i / 12 * 6.283) * 0.6, 0, Math.sin(i / 12 * 6.283) * 0.6); }
  const rotor = new THREE.Group(); rotor.position.x = -1.05; head.add(rotor); const hub = cyl(0.45, 0.55, 0.8, white, 0, 0, 0, 20); hub.rotation.z = Math.PI / 2; rotor.add(hub); const nose = sh(new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.6, 20), white)); nose.rotation.z = Math.PI / 2; nose.position.x = -0.7; rotor.add(nose);
  const blades = []; const BL = o.blade || 6.4;
  const loft = (L, chord, twist, th) => { const n = 14, pos = [], idx = []; for (let i = 0; i <= n; i++) { const u = i / n, c = chord(u), a = twist(u), y = 0.45 + u * L; const q = [[-th / 2, -c * 0.35], [th / 2, -c * 0.35], [th * 0.3, c * 0.65], [-th * 0.3, c * 0.65]];
      q.forEach(([x, z]) => pos.push(x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a))); }
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4, c2 = a + 4, d2 = b + 4; idx.push(a, b, d2, a, d2, c2); } const e = n * 4; idx.push(0, 2, 1, 0, 3, 2, e, e + 1, e + 2, e, e + 2, e + 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
  const foilGeo = loft(BL, (u) => lerp(1.25, 0.3, Math.pow(u, 0.8)), (u) => lerp(0.95, 0.08, u), 0.2), padGeo = new THREE.BoxGeometry(0.1, BL, 1.1); padGeo.translate(0, 0.45 + BL / 2, 0);
  const bm = new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.35, side: THREE.DoubleSide });
  for (let b = 0; b < 3; b++) { const arm = new THREE.Group(); arm.rotation.x = b * 2.0944 + (o.phase || 0); rotor.add(arm); const pitch = new THREE.Group(); arm.add(pitch); const foil = sh(new THREE.Mesh(foilGeo, bm)), pad = sh(new THREE.Mesh(padGeo, M('#e8e4dc'))); pitch.add(foil, pad); blades.push({ pitch, foil, pad }); }
  const st = { height: 1, shape: 1, spin: 1, xray: 0, feather: 0, yaw: 0 }; let ang = 0, lastT = null;
  const layout = () => { const H = lerp(o.low || 3.2, o.h || 14, clamp(st.height)); pole.scale.y = H; pole.position.y = H / 2; head.position.y = H + 0.3;
    const k = clamp(st.shape); blades.forEach(({ pitch, foil, pad }) => { pad.visible = k < 0.98; foil.visible = k > 0.02; pad.scale.set(1, 1, Math.max(0.001, 1 - k)); foil.scale.set(1, Math.max(0.001, 0.35 + 0.65 * k), Math.max(0.001, k)); pitch.rotation.y = st.feather * 1.45; }); };
  g.height = (k) => { st.height = k; layout(); }; g.shape = (k) => { st.shape = k; layout(); }; g.spin = (v) => { st.spin = v; }; g.feather = (k) => { st.feather = k; layout(); };
  g.xray = (k) => { st.xray = k; nac.material.opacity = lerp(1, 0.22, clamp(k)); nac.material.depthWrite = k < 0.5; gear.visible = k > 0.05; }; g.yaw = (k) => { st.yaw = k; };
  g.update = (t) => { const dt = lastT == null ? 0 : clamp(t - lastT, 0, 0.1); lastT = t; const w = st.spin * (1 - st.feather) * 1.6; ang = t * w; rotor.rotation.x = ang; big.rotation.x = 0; big.rotation.y = 0; big.rotation.z = Math.PI / 2; big.rotateY(ang); small.rotation.set(0, 0, Math.PI / 2); small.rotateY(-ang * 6); head.rotation.y = st.yaw * Math.sin(t * 0.6) * 0.9; };
  layout(); return g; }

// wind streaks: white dashes travelling +x; mess(k) = gusty, slow, tangled
export function wind(o = {}) {
  const n = o.n || 70, r = rng(o.seed || 3); const [aw, ah, ad] = o.area || [40, 16, 10]; const pos = new Float32Array(n * 6); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: o.color || '#ffffff', transparent: true, opacity: o.opacity ?? 0.7, depthWrite: false }); const m = new THREE.LineSegments(geo, mat); m.frustumCulled = false;
  const P = Array.from({ length: n }, () => ({ x: r() * aw, y: r() * ah, z: (r() - 0.5) * ad, s: 0.7 + r() * 0.6, ph: r() * 6.28 })); const st = { mess: 0, amount: 1, speed: o.speed || 9 };
  m.mess = (k) => { st.mess = k; }; m.amount = (k) => { st.amount = k; mat.opacity = (o.opacity ?? 0.7) * clamp(k); m.visible = k > 0.01; };
  m.update = (t) => { P.forEach((p, i) => { const sp = st.speed * p.s * lerp(1, 0.45, st.mess); const x = ((p.x + t * sp) % aw) - aw / 2; const wob = st.mess * 1.4 * Math.sin(t * 3 + p.ph + x * 0.4); const y = p.y + (o.y0 || 0) + wob, z = p.z + st.mess * Math.cos(t * 2.4 + p.ph) * 1.2; const len = lerp(2.2, 1.0, st.mess) * p.s; const dy = st.mess * Math.sin(t * 5 + p.ph) * 0.6;
    pos.set([x, y, z, x + len, y + dy, z], i * 6); }); geo.attributes.position.needsUpdate = true; }; return m; }

// ---------- LIGHTHOUSE ----------
export function lhouse(o = {}) {
  const g = new THREE.Group(); const H = o.h || 10, R0 = 1.6, R1 = 1.05, N = 8; const white = new THREE.Color('#f4f2ec'), red = new THREE.Color('#d8302a');
  const tower = new THREE.Group(); g.add(tower); const bands = [];
  for (let i = 0; i < N; i++) { const y0 = i * H / N; const ra = lerp(R0, R1, i / N), rb = lerp(R0, R1, (i + 1) / N); const m = M('#f4f2ec', { flatShading: false, roughness: 0.6 }); const c = cyl(rb, ra, H / N + 0.01, m, 0, y0 + H / N / 2, 0, 28); tower.add(c); bands.push({ m, i }); }
  const stone = M('#9a9488'); const door = box(0.5, 0.9, 0.1, M('#5a3a22'), 0, 0.45, R0 - 0.02); tower.add(door);
  const top = new THREE.Group(); top.position.y = H; tower.add(top); top.add(cyl(1.6, 1.4, 0.25, M('#2a2c30'), 0, 0.12, 0)); const glass = cyl(0.95, 0.95, 1.4, new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.35, roughness: 0.1 }), 0, 0.95, 0); top.add(glass); top.add(cyl(0.05, 1.05, 0.7, M('#c0302a'), 0, 2.0, 0)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; top.add(box(0.06, 1.4, 0.06, M('#2a2c30'), Math.cos(a) * 0.95, 0.95, Math.sin(a) * 0.95)); }
  const lamp = new THREE.Group(); g.add(lamp); const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff6c8' })); lamp.add(core);
  const halo = W.glow('#ffe08a', 6, 0.9); lamp.add(halo); const spill = W.glow('#ffd070', 22, 0.35); lamp.add(spill);
  const lens = new THREE.Group(); lamp.add(lens); const lm = new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.2, emissive: '#fff0b0', emissiveIntensity: 0.6 });
  for (let i = -3; i <= 3; i++) { const tr = new THREE.Mesh(new THREE.TorusGeometry(0.55 - Math.abs(i) * 0.05, 0.05, 8, 32), lm); tr.position.y = i * 0.13; tr.rotation.x = Math.PI / 2; lens.add(tr); } const bull = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), lm); bull.scale.set(1, 1, 0.4); bull.position.z = 0.56; lens.add(bull); const bull2 = bull.clone(); bull2.position.z = -0.56; lens.add(bull2);
  const beamG = new THREE.Group(); lamp.add(beamG); const bm = []; for (const s of [1, -1]) { const geo = new THREE.ConeGeometry(o.beamR || 3.2, o.beamL || 46, 24, 1, true); geo.translate(0, -(o.beamL || 46) / 2, 0); const mat = new THREE.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); const c = new THREE.Mesh(geo, mat); c.rotation.x = s * Math.PI / 2; beamG.add(c); bm.push(mat); }
  const fire = W.fire ? W.fire({ s: 0.6 }) : W.glow('#ff8a2a', 2, 1); g.add(fire); const fireGlow = W.glow('#ff8a3a', 3.5, 0.7); g.add(fireGlow);
  const st = { tower: 1, light: 1, fire: 0, spread: 0, lens: 1, beam: 1, spin: 0, stripes: 0, flash: 0 };
  const lay = () => { const k = clamp(st.tower); tower.scale.y = Math.max(0.001, ease.out(k)); tower.visible = k > 0.002; const ly = k > 0.002 ? H * ease.out(k) + 0.95 : 0.6; lamp.position.y = ly; fire.position.y = 0; fire.visible = st.fire > 0.02; fireGlow.visible = st.fire > 0.02; fireGlow.position.y = 0.8; fire.scale.setScalar(Math.max(0.001, st.fire)); fireGlow.material.opacity = 0.7 * st.fire;
    core.visible = st.light > 0.02; halo.material.opacity = 0.9 * st.light; spill.material.opacity = 0.35 * st.spread * st.light; spill.visible = st.spread > 0.02; lens.visible = st.lens > 0.02; lens.scale.setScalar(Math.max(0.001, ease.outBack(clamp(st.lens)))); bm.forEach(m => m.opacity = 0.32 * st.beam * st.light); beamG.visible = st.beam > 0.02;
    bands.forEach(({ m, i }) => m.color.copy(white).lerp(i % 2 ? red : white, clamp(st.stripes * 1.6 - (N - 1 - i) * 0.08))); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); };
  g.update = (t) => { fire.update?.(t); const sp = st.spin; beamG.rotation.y = t * 0.9 * sp + (o.beamA || 0); lens.rotation.y = beamG.rotation.y; const fl = st.flash ? 0.55 + 0.45 * Math.pow(Math.abs(Math.cos(beamG.rotation.y)), 6) : 1; halo.material.opacity = 0.9 * st.light * fl; fireGlow.material.opacity = st.fire * (0.6 + 0.15 * Math.sin(t * 13)); };
  lay(); return g; }

// ---------- WATER TOWER ----------
export function wtower(o = {}) {
  const g = new THREE.Group(); const H = o.h || 10, R = 2.6, TH = 3.4; const steel = M('#9ab4c8', { metalness: 0.3, roughness: 0.45, flatShading: false }); const leg = M('#6a7a88', { metalness: 0.3 });
  const legs = new THREE.Group(); g.add(legs); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.785; const l = cyl(0.14, 0.18, H, leg, Math.cos(a) * 2.0, H / 2, Math.sin(a) * 2.0, 8); legs.add(l); }
  for (const y of [H * 0.3, H * 0.62]) for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.785, b = a + 1.5708; const x0 = Math.cos(a) * 2, z0 = Math.sin(a) * 2, x1 = Math.cos(b) * 2, z1 = Math.sin(b) * 2; const br = box(0.08, 0.08, Math.hypot(x1 - x0, z1 - z0), leg, (x0 + x1) / 2, y, (z0 + z1) / 2); br.lookAt(x1, y, z1); legs.add(br); }
  legs.add(cyl(0.3, 0.3, H, M('#5a6a78'), 0, H / 2, 0, 10));
  const tank = new THREE.Group(); tank.position.y = H; g.add(tank); const shell = new THREE.Mesh(new THREE.CylinderGeometry(R, R, TH, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#9ab4c8', metalness: 0.3, roughness: 0.45, side: THREE.DoubleSide, transparent: true, opacity: 1 })); sh(shell); shell.position.y = TH / 2 + 0.6; tank.add(shell);
  const bottom = sh(new THREE.Mesh(new THREE.SphereGeometry(R, 40, 12, 0, 6.283, Math.PI / 2, Math.PI / 2), steel)); bottom.scale.y = 0.25; bottom.position.y = 0.6; tank.add(bottom); const roof = sh(new THREE.Mesh(new THREE.ConeGeometry(R + 0.1, 1.3, 40), steel)); roof.position.y = TH + 0.6 + 0.65; tank.add(roof); tank.add(cyl(0.12, 0.12, 0.5, steel, 0, TH + 2.1, 0));
  const water = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.08, R - 0.08, 1, 40), new THREE.MeshStandardMaterial({ color: '#3aa8e8', emissive: '#0a4a8a', emissiveIntensity: 0.5, transparent: true, opacity: 0.9 })); tank.add(water);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const cx = cv.getContext('2d'); cx.font = 'bold 170px Arial Black, Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#123060'; cx.fillText(o.text || 'RIVERTON', 512, 135); const tx = new THREE.CanvasTexture(cv);
  const nameM = new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, side: THREE.FrontSide }); const name = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.03, R + 0.03, 1.5, 64, 1, true, -1.4, 2.8), nameM); name.position.y = TH / 2 + 0.6; name.rotation.y = 0; tank.add(name);
  const st = { build: 1, tank: 1, level: 0.8, xray: 0, paintname: 0 };
  const lay = () => { const b = clamp(st.build); legs.scale.y = Math.max(0.001, ease.out(b)); legs.visible = b > 0.002; tank.position.y = H * ease.out(b); const tk = clamp(st.tank); tank.scale.setScalar(Math.max(0.001, ease.outBack(tk))); tank.visible = tk > 0.002;
    const lv = clamp(st.level) * (TH - 0.1); water.scale.y = Math.max(0.01, lv); water.position.y = 0.62 + lv / 2; water.visible = st.level > 0.01 && st.xray > 0.05; shell.material.opacity = lerp(1, 0.25, clamp(st.xray)); shell.material.depthWrite = st.xray < 0.5; nameM.opacity = clamp(st.paintname); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); };
  g.update = (t) => { water.rotation.y = t * 0.2; }; lay(); return g; }

// pipe run with flowing water dots: o.pts [[x,y,z]...]; flow(k)
export function piperun(o = {}) {
  const g = new THREE.Group(); const pts = o.pts.map(p => new THREE.Vector3(...p)); const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05); const r = o.r || 0.25;
  const pm = new THREE.MeshStandardMaterial({ color: o.color || '#8a9aa8', transparent: true, opacity: o.opacity ?? 0.45, roughness: 0.3, depthWrite: false }); const p = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, r, 12, false), pm); g.add(p);
  const n = o.n || 70; const dots = []; const dm = new THREE.MeshBasicMaterial({ color: o.water || '#3ab8ff' }); for (let i = 0; i < n; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(r * 0.55, 8, 6), dm); g.add(d); dots.push(d); }
  const st = { flow: 0, speed: o.speed || 0.12 }; g.flow = (k) => { st.flow = k; }; g.speed = (v) => { st.speed = v; };
  g.update = (t) => { dots.forEach((d, i) => { const u = ((i / n + t * st.speed * (o.dir || 1)) % 1 + 1) % 1; d.visible = st.flow > 0.02 && u < st.flow * 1.02; d.position.copy(curve.getPointAt(u)); }); }; return g; }

// ---------- BURJ (Y-plan stepped tower) ----------
export function burj(o = {}) {
  const g = new THREE.Group(); const N = o.tiers || 27, th = o.th || 1.0; const glass = M('#b4c8dc', { metalness: 0.15, roughness: 0.3, flatShading: false, emissive: '#3a5a7a', emissiveIntensity: 0.35 }); const fin = M('#e8ecf0', { metalness: 0.5, roughness: 0.3 });
  const tower = new THREE.Group(); g.add(tower); const tiers = [];
  for (let i = 0; i < N; i++) { const t = new THREE.Group(); t.position.y = i * th; const u = i / N; const core = Math.max(0.45, 1.2 - u * 0.8); t.add(cyl(core, core, th, glass, 0, th / 2, 0, 6));
    for (let w = 0; w < 3; w++) { const steps = Math.floor((i + (2 - w) * 3) / 9); const len = Math.max(0, 3.8 - steps * 1.05 - u * 0.5); if (len > 0.15) { const wing = box(len, th, 1.05, glass, 0, th / 2, 0); wing.position.set(Math.cos(w * 2.094) * (core + len / 2 - 0.2), th / 2, Math.sin(w * 2.094) * (core + len / 2 - 0.2)); wing.rotation.y = -w * 2.094; t.add(wing); const f = box(len, 0.06, 1.1, fin, 0, 0, 0); f.position.copy(wing.position); f.position.y = th - 0.03; f.rotation.y = wing.rotation.y; t.add(f); } }
    tower.add(t); tiers.push(t); }
  const spire = new THREE.Group(); spire.position.y = N * th; tower.add(spire); spire.add(cyl(0.12, 0.45, 9, fin, 0, 4.5, 0, 10)); const tip = W.glow('#ff4a3a', 1.2, 0.9); tip.position.y = 9.1; spire.add(tip);
  const pileG = new THREE.Group(); g.add(pileG); const pm = M('#a8a29a'); const piles = []; const pr = rng(5); for (let i = 0; i < 46; i++) { const a = pr() * 6.283, rr = Math.sqrt(pr()) * 4.4; const p = cyl(0.18, 0.18, 9, pm, Math.cos(a) * rr, -4.6, Math.sin(a) * rr, 8); pileG.add(p); piles.push(p); }
  pileG.add(box(10, 0.8, 10, M('#c0bab0'), 0, -0.3, 0));
  const soilM = new THREE.MeshStandardMaterial({ color: '#c89a5a', transparent: true, opacity: 0.45, depthWrite: false }); const soil = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 16), soilM); soil.position.y = -5.1; g.add(soil);
  const lights = []; const lr = rng(8); for (let i = 0; i < 80; i++) { const s = W.glow('#ffd88a', 0.45, 0.9); const ti = Math.floor(lr() * N * 0.9); s.position.set((lr() - 0.5) * 3, ti * th + 0.5, (lr() - 0.5) * 3); s.userData.ti = ti; tower.add(s); lights.push(s); }
  const st = { piles: 1, soil: 0, build: 1, spire: 1, sink: 0, sway: 0, lights: 0 };
  const lay = () => { const nb = st.build * N; tiers.forEach((t, i) => { const f = clamp(nb - i); t.visible = f > 0.01; t.scale.y = Math.max(0.001, f); }); spire.visible = st.spire > 0.01; spire.scale.y = Math.max(0.001, ease.out(clamp(st.spire))); spire.position.y = Math.min(nb, N) * th;
    const pk = clamp(st.piles); pileG.visible = pk > 0.01; piles.forEach((p, i) => { p.position.y = -4.6 + (1 - ease.out(clamp(pk * 1.6 - i / 46 * 0.6))) * 10; }); soil.visible = st.soil > 0.01; soilM.opacity = 0.45 * st.soil; lights.forEach(s => s.visible = st.lights > 0.02 && s.userData.ti < nb); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); };
  g.update = (t) => { tower.position.y = -st.sink * 3.2; tower.rotation.z = st.sway * 0.035 * Math.sin(t * 3.2); tower.rotation.x = st.sway * 0.02 * Math.sin(t * 2.3 + 1); lights.forEach((s, i) => s.material.opacity = 0.9 * st.lights * (0.7 + 0.3 * Math.sin(t * 2 + i))); }; lay(); return g; }

// swirling vortex puffs shedding behind a tall object: o.h height; amount(k), calm(k) = organized -> broken
export function vortex(o = {}) {
  const n = o.n || 500, r = rng(o.seed || 4); const pos = new Float32Array(n * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: o.color || '#ffffff', size: o.size || 0.35, map: W.softTex(), transparent: true, opacity: 0.8, depthWrite: false }); const m = new THREE.Points(geo, mat); m.frustumCulled = false;
  const P = Array.from({ length: n }, () => ({ u: r(), y: r() * (o.h || 26), ph: r() * 6.28, rr: 0.4 + r() * 1.4, side: r() < 0.5 ? 1 : -1 })); const st = { amount: 1, calm: 0 };
  m.amount = (k) => { st.amount = k; mat.opacity = 0.8 * clamp(k); m.visible = k > 0.01; }; m.calm = (k) => { st.calm = k; };
  m.update = (t) => { P.forEach((p, i) => { const u = (p.u + t * 0.12) % 1; const x = u * (o.len || 26) + 3; const cyc = Math.floor(u * 6); const sd = (cyc % 2 ? 1 : -1); const z0 = lerp(sd * 2.5, (p.side) * 1.5 * (r() * 0 + 1), st.calm); const a = t * 3 * sd + p.ph; const rad = p.rr * (1 + u * 1.5) * lerp(1, 0.25, st.calm);
    const y = p.y + (o.y0 || 0) + st.calm * Math.sin(p.ph + t) * 0.3; pos.set([x + Math.cos(a) * rad * lerp(1, 0.2, st.calm), y, z0 + Math.sin(a) * rad], i * 3); }); geo.attributes.position.needsUpdate = true; }; return m; }


// ---------- SKYSCRAPER + TUNED MASS DAMPER ----------
export function tmd(o = {}) {
  const g = new THREE.Group(); const H = o.h || 30, Wd = 3.2; const piv = new THREE.Group(); g.add(piv);
  const glass = M('#9ab8d0', { metalness: 0.15, roughness: 0.3, flatShading: false, emissive: '#2a4a6a', emissiveIntensity: 0.3 }), fr = M('#5a6a78');
  const body = new THREE.Group(); piv.add(body); const segs = []; const NS = 8;
  for (let i = 0; i < NS; i++) { const y0 = i * H / NS, h = H / NS; const w = Wd * (1 + 0.12 * Math.sin(i * 1.3)) * (i === NS - 1 ? 0.8 : 1); const sg = new THREE.Group(); sg.position.y = y0; const mat = glass.clone(); mat.transparent = true;
    const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.1, w), mat)); m.position.y = h / 2; sg.add(m); sg.add(box(w + 0.12, 0.14, w + 0.12, fr, 0, h - 0.05, 0)); body.add(sg); segs.push({ sg, mat, top: i >= NS - 2 }); }
  const spire = cyl(0.08, 0.25, 4, fr, 0, H + 2, 0, 8); body.add(spire);
  const ballG = new THREE.Group(); ballG.position.y = H - 1.2; piv.add(ballG); const swing = new THREE.Group(); ballG.add(swing);
  const gold = new THREE.MeshStandardMaterial({ color: '#f0c040', metalness: 0.5, roughness: 0.3, emissive: '#8a6000', emissiveIntensity: 0.6 }); const ball = sh(new THREE.Mesh(new THREE.SphereGeometry(1.05, 32, 24), gold)); ball.position.y = -3.2; swing.add(ball);
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) { const c = box(0.05, 3.2, 0.05, fr, x * 0.9, -1.6, z * 0.9); swing.add(c); }
  const shocks = new THREE.Group(); ballG.add(shocks); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const pst = cyl(0.12, 0.12, 1.4, M('#c03a2a', { metalness: 0.4 }), Math.cos(a) * 1.5, -4.5, Math.sin(a) * 1.5, 10); pst.rotation.z = Math.cos(a) * 0.7; pst.rotation.x = -Math.sin(a) * 0.7; shocks.add(pst); }
  const st = { build: 1, sway: 0, ball: 0, xray: 0, shocks: 0, damp: 0, ballAmp: 1 };
  const lay = () => { const b = clamp(st.build); body.scale.y = Math.max(0.001, ease.out(b)); body.visible = b > 0.002; ballG.visible = st.ball > 0.02; ballG.scale.setScalar(Math.max(0.001, ease.outBack(clamp(st.ball)))); shocks.visible = st.shocks > 0.02; shocks.scale.setScalar(Math.max(0.001, clamp(st.shocks)));
    segs.forEach(({ mat, top }) => { mat.opacity = top ? lerp(1, 0.18, clamp(st.xray)) : 1; mat.depthWrite = !(top && st.xray > 0.5); }); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); };
  g.update = (t) => { const amp = st.sway * lerp(1, 0.18, clamp(st.damp)); const th = amp * 0.045 * Math.sin(t * 2.2); piv.rotation.z = th; swing.rotation.z = -th * 3.5 * st.ballAmp - st.damp * 0.12 * Math.sin(t * 2.2) * st.ballAmp; }; lay(); return g; }

// ---------- GREAT PYRAMID ----------
export function pyramid(o = {}) {
  const g = new THREE.Group(); const N = o.layers || 14, B = o.base || 16, LH = o.lh || 0.75; const lime = M('#d8c08a'), lime2 = M('#c8ac74'), white = new THREE.MeshStandardMaterial({ color: '#f6f0e0', roughness: 0.25, metalness: 0.05 });
  const layers = []; for (let i = 0; i < N; i++) { const w = B * (1 - i / N); const l = box(w, LH, w, i % 2 ? lime : lime2, 0, i * LH + LH / 2, 0); g.add(l); layers.push(l); }
  const H = N * LH; const cap = sh(new THREE.Mesh(new THREE.ConeGeometry(B / N * 0.75, LH * 1.6, 4), new THREE.MeshStandardMaterial({ color: '#f0c040', metalness: 0.7, roughness: 0.25, emissive: '#6a4a00', emissiveIntensity: 0.4 }))); cap.rotation.y = Math.PI / 4; cap.position.y = H + LH * 0.8; g.add(cap);
  const casing = sh(new THREE.Mesh(new THREE.ConeGeometry(B * 0.707, H + LH * 1.6, 4), white)); casing.rotation.y = Math.PI / 4; casing.position.y = (H + LH * 1.6) / 2; g.add(casing);
  const ramp = new THREE.Group(); g.add(ramp); const rm = M('#b89a6a'); const rp = box(2.6, 0.6, 1, rm, 0, 0, 0); ramp.add(rp);
  const grid = new THREE.Group(); g.add(grid); const wm = new THREE.MeshStandardMaterial({ color: '#3aa8e8', emissive: '#0a4a8a', emissiveIntensity: 0.6 }); for (let i = -4; i <= 4; i++) { grid.add(box(B + 6, 0.06, 0.3, wm, 0, 0.04, i * (B + 6) / 8)); grid.add(box(0.3, 0.06, B + 6, wm, i * (B + 6) / 8, 0.04, 0)); }
  const st = { grid: 0, rise: 1, cap: 0, casing: 0, ramp: 0 };
  const lay = () => { const nb = st.rise * N; layers.forEach((l, i) => { const f = clamp(nb - i); l.visible = f > 0.01; l.scale.y = Math.max(0.001, f); l.position.y = i * LH + LH * f / 2; }); cap.visible = st.cap > 0.02; cap.position.y = H + LH * 0.8 + (1 - ease.out(clamp(st.cap))) * 6;
    casing.visible = st.casing > 0.02; casing.scale.set(1, Math.max(0.001, clamp(st.casing)), 1); casing.position.y = (H + LH * 1.6) * clamp(st.casing) / 2; grid.visible = st.grid > 0.02; grid.scale.set(clamp(st.grid) + 0.001, 1, 1);
    const top = Math.max(0.3, Math.min(nb, N) * LH); const run = 20, wl = B / 2 * (1 - Math.min(nb, N) / N); const len = Math.hypot(run, top); ramp.visible = st.ramp > 0.02 && st.casing < 0.5; rp.scale.z = len * clamp(st.ramp) + 0.001; rp.rotation.x = Math.atan2(top, run); rp.position.set(B * 0.18, top / 2 - 0.25, wl + run / 2);
    if (st.casing > 0.98) layers.forEach(l => l.visible = false); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); }; lay(); return g; }

// a stone block on a wooden sledge, hauled by ropes; drag(k) moves it, wet(k) darkens sand in front
export function sledge(o = {}) {
  const g = new THREE.Group(); const blk = box(1.6, 1.1, 1.2, M('#d8c08a'), 0, 0.85, 0); g.add(blk); for (const z of [-0.45, 0.45]) g.add(box(2.2, 0.18, 0.18, M('#7a4a22'), 0, 0.2, z));
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshStandardMaterial({ color: '#8a6a3a', transparent: true, opacity: 0 })); wet.rotation.x = -Math.PI / 2; wet.position.set(3.6, 0.03, 0); g.add(wet);
  const ropes = []; for (const z of [-0.4, 0.4]) { const r = box(5, 0.05, 0.05, M('#c8a86a'), 3.6, 0.5, z); g.add(r); ropes.push(r); }
  g.wet = (k) => { wet.material.opacity = 0.8 * clamp(k); }; return g; }

// ---------- AQUEDUCT ----------
function archPanel(w, h, r, hp, d, mat) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  const hole = new THREE.Path(); hole.moveTo(-r, 0); hole.lineTo(r, 0); hole.lineTo(r, hp); hole.absarc(0, hp, r, 0, Math.PI, false); hole.lineTo(-r, 0); s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return sh(new THREE.Mesh(geo, mat)); }
export function aqueduct(o = {}) {
  const g = new THREE.Group(); const X0 = o.x0 ?? -12, X1 = o.x1 ?? 12, TOP = o.top ?? 8.6; const stone = M('#c8b48a'), stone2 = M('#b8a07a');
  const t1 = new THREE.Group(), t2 = new THREE.Group(); g.add(t1, t2); const n1 = 6, w1 = (X1 - X0) / n1, h1 = 4.2; for (let i = 0; i < n1; i++) { const a = archPanel(w1 + 0.02, h1, w1 * 0.36, h1 - w1 * 0.36 - 0.5, 1.6, i % 2 ? stone : stone2); a.position.set(X0 + w1 * (i + 0.5), 0, 0); a.userData.i = i; t1.add(a); }
  const n2 = 12, w2 = (X1 - X0) / n2, h2 = TOP - h1 - 0.6; for (let i = 0; i < n2; i++) { const a = archPanel(w2 + 0.02, h2, w2 * 0.33, h2 - w2 * 0.33 - 0.3, 1.3, i % 2 ? stone2 : stone); a.position.set(X0 + w2 * (i + 0.5), h1, 0); a.userData.i = i; t2.add(a); }
  const L = o.len || 60, cx = o.cx ?? 0; const ch = new THREE.Group(); g.add(ch); const chM = M('#a8946e'); const segs = []; for (let i = 0; i < 40; i++) { const x = cx - L / 2 + (i + 0.5) * L / 40; const sg = new THREE.Group(); sg.position.set(x, TOP - 0.6 + (L / 2 - (x - cx)) * (o.slope ?? 0.012), 0); sg.add(box(L / 40 + 0.02, 0.2, 1.3, chM, 0, 0, 0)); sg.add(box(L / 40 + 0.02, 0.6, 0.2, chM, 0, 0.35, 0.55)); sg.add(box(L / 40 + 0.02, 0.6, 0.2, chM, 0, 0.35, -0.55)); const lid = box(L / 40 + 0.02, 0.14, 1.4, chM, 0, 0.72, 0); lid.visible = false; sg.add(lid); sg.userData = { x, lid }; ch.add(sg); segs.push(sg); }
  const wat = []; const wm = new THREE.MeshStandardMaterial({ color: '#4ab8ec', emissive: '#0a4a8a', emissiveIntensity: 0.5 }); segs.forEach(sg => { const w = box(L / 40 + 0.02, 0.3, 0.9, wm, 0, 0.26, 0); w.visible = false; sg.add(w); wat.push(w); });
  const st = { tier1: 1, tier2: 1, channel: 1, water: 0, cover: 0, ruin: 0 };
  const lay = () => { t1.children.forEach(a => { const f = clamp(st.tier1 * (n1 + 1) - a.userData.i); a.visible = f > 0.01; a.scale.y = Math.max(0.001, ease.out(f)); }); t2.children.forEach(a => { const f = clamp(st.tier2 * (n2 + 1) - a.userData.i); a.visible = f > 0.01; a.scale.y = Math.max(0.001, ease.out(f)); });
    segs.forEach((sg, i) => { const f = clamp(st.channel * 41 - i); const onBridge = sg.userData.x > X0 && sg.userData.x < X1; const ok = !onBridge || st.tier2 > 0.98; sg.visible = f > 0.01 && ok; sg.userData.lid.visible = st.cover * 41 > i; wat[i].visible = st.water * 41 > i && sg.visible; }); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); }; lay(); return g; }

// ---------- SUBWAY cross-section (street along z, section face at z = +L/2) ----------
export function subway(o = {}) {
  const g = new THREE.Group(); const L = o.len || 40, D = 9, HW = 3.4; const soil = M('#8a6a4a'), soil2 = M('#7a5a3e'), road = M('#3a3c40'), conc = M('#b8b2a6'), lane = M('#f2f2e8');
  for (const s of [-1, 1]) { g.add(box(40, D, L, s < 0 ? soil : soil2, s * (HW + 20), -D / 2, 0)); g.add(box(40, 0.2, L, road, s * (HW + 20), 0.1, 0)); } g.add(box(120, 30, L + 40, M('#5a4030'), 0, -D - 15, -20));
  const mid = box(HW * 2, D, L, soil, 0, -D / 2, 0); g.add(mid); const midRoad = box(HW * 2, 0.2, L, road, 0, 0.1, 0); g.add(midRoad); const fill = box(HW * 2, 1, L, soil2, 0, 0, 0); g.add(fill);
  for (let k = -5; k <= 5; k++) g.add(box(0.25, 0.22, 1.8, lane, (k % 2 ? 1 : -1) * 4.5, 0.12, k * 4));
  const walls = new THREE.Group(); g.add(walls); for (const s of [-1, 1]) walls.add(box(0.5, D - 0.5, L, conc, s * (HW - 0.25), -(D - 0.5) / 2, 0));
  const tbox = new THREE.Group(); g.add(tbox); const bt = -7.6, bh = 4.6; tbox.add(box(HW * 2 - 1, 0.5, L, conc, 0, bt, 0)); tbox.add(box(HW * 2 - 1, 0.5, L, conc, 0, bt + bh, 0)); for (const s of [-1, 1]) tbox.add(box(0.45, bh, L, conc, s * (HW - 0.75), bt + bh / 2, 0));
  for (const x of [-1.2, 1.2]) for (const dx of [-0.35, 0.35]) tbox.add(box(0.08, 0.12, L, M('#c0c4c8', { metalness: 0.7 }), x + dx, bt + 0.3, 0));
  const train = new THREE.Group(); g.add(train); for (let c = 0; c < 9; c++) { const car = box(2.0, 2.4, 6.5, M('#e8ecf0', { roughness: 0.4 }), 1.2, bt + 1.6, -c * 6.8); train.add(car); train.add(box(2.02, 0.5, 6.4, M('#d0302a'), 1.2, bt + 1.1, -c * 6.8)); for (let w = -2; w <= 2; w++) train.add(box(2.04, 0.7, 0.9, M('#2a3a4a', { emissive: '#ffe0a0', emissiveIntensity: 0.25 }), 1.2, bt + 2.2, -c * 6.8 + w * 1.25)); }
  const shaft = new THREE.Group(); g.add(shaft); shaft.add(box(1.4, -bt - bh + 0.4, 1.4, conc, -HW - 2.2, (bt + bh) / 2 + 0.2, -6)); const fan = cyl(0.6, 0.6, 0.2, M('#4a4a52', { metalness: 0.6 }), -HW - 2.2, 0.5, -6, 16); shaft.add(fan); shaft.add(box(2.2, 0.7, 1.4, conc, -HW - 1.1, bt + bh - 0.2, -6));
  const station = new THREE.Group(); g.add(station); station.add(box(5, 3.2, 10, M('#d8d2c6'), -HW - 2.6, bt + 1.9, 6)); station.add(box(4.6, 0.3, 9.6, M('#c8b890'), -HW - 2.6, bt + 0.95, 6)); for (let i = 0; i < 10; i++) station.add(box(1.4, 0.3, 0.6, conc, -HW - 5.6, bt + 3.4 + i * 0.75, 2 + i * 0.6)); for (const z of [3, 6, 9]) { const l = W.glow('#fff0c0', 1.6, 0.8); l.position.set(-HW - 2.6, bt + 3.2, z); station.add(l); }
  const dirt = []; const dr = rng(6); for (let i = 0; i < 26; i++) { const m = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(0.3 + dr() * 0.4, 0), soil2)); m.userData = { x: (dr() < 0.5 ? -1 : 1) * (HW - 0.3), z: (dr() - 0.5) * L * 0.9, d: dr() }; g.add(m); dirt.push(m); }
  const st = { dig: 0, collapse: 0, walls: 0, box: 0, cover: 0, shaft: 0, station: 0, train: 0, cars: 1 };
  const lay = () => { const d = clamp(st.dig) * (1 - clamp(st.cover)); const top = -(D - 1.0) * clamp(st.dig); mid.scale.y = Math.max(0.001, (D + top) / D); mid.position.y = -D + (D + top) / 2; midRoad.visible = st.dig < 0.02 || st.cover > 0.98; fill.visible = st.cover > 0.02 && st.dig > 0.5; const fh = (-(bt + bh)) * clamp(st.cover); fill.scale.y = Math.max(0.001, fh); fill.position.y = bt + bh + 0.25 + fh / 2 - 0.25;
    walls.visible = st.walls > 0.02; walls.position.y = (1 - ease.out(clamp(st.walls))) * D; tbox.visible = st.box > 0.02; tbox.scale.y = Math.max(0.001, ease.out(clamp(st.box))); tbox.position.y = 0; tbox.scale.y = 1; tbox.children.forEach((c, i) => c.visible = st.box * tbox.children.length * 1.2 > i);
    shaft.visible = st.shaft > 0.02; shaft.scale.y = Math.max(0.001, clamp(st.shaft)); station.visible = st.station > 0.02; station.scale.setScalar(Math.max(0.001, ease.outBack(clamp(st.station)))); station.position.set(-HW - 2.6, 0, 6); station.children.forEach(c => { if (!c.userData.p) { c.userData.p = c.position.clone(); } c.position.set(c.userData.p.x + HW + 2.6, c.userData.p.y, c.userData.p.z - 6); });
    train.visible = st.train > 0.02; dirt.forEach(m => { m.visible = st.collapse > 0.02 && st.walls < 0.5; }); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); };
  g.update = (t) => { train.position.z = 16.75 - ((t * 5) % 6.8); fan.rotation.y = t * 8; dirt.forEach(m => { const u = m.userData; const f = clamp(st.collapse * 1.5 - u.d * 0.5); m.position.set(u.x * (1 - f * 0.6), lerp(-0.2, -D + 1.3 + u.d * 0.8, ease.in(f)), u.z); m.rotation.set(t * u.d, t, 0); }); }; lay(); return g; }

// ---------- HOOVER-STYLE ARCH DAM made of cooled blocks ----------
export function archdam(o = {}) {
  const g = new THREE.Group(); const R = o.r || 14, Wd = o.w || 9.2, NR = o.rows || 9, NC = o.cols || 9, BH = o.bh || 1.0; const blocks = []; const pipes = [];
  const base = new THREE.Color('#d4cec2'), hot = new THREE.Color('#ff6a2a');
  for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const x = -Wd / 2 + (c + 0.5) * Wd / NC; const z = R - Math.sqrt(R * R - x * x); const th = lerp(3.4, 1.1, r / (NR - 1)); const m = new THREE.MeshStandardMaterial({ color: '#d4cec2', roughness: 0.85, flatShading: true, emissive: '#ff5a1a', emissiveIntensity: 0 });
    const b = box(Wd / NC + 0.02, BH - 0.04, th, m, x, r * BH + BH / 2, z + th / 2 - 0.2); b.rotation.y = Math.asin(x / R); b.userData = { r, c, m }; g.add(b); blocks.push(b); }
  const pm = new THREE.MeshStandardMaterial({ color: '#7ad0ff', emissive: '#2a8ad8', emissiveIntensity: 0.9 }); for (let r = 0; r < NR; r++) { const pts = []; for (let i = 0; i <= 20; i++) { const x = -Wd / 2 + Wd * i / 20; pts.push(new THREE.Vector3(x, r * BH + BH / 2, R - Math.sqrt(R * R - x * x) + lerp(3.4, 1.1, r / (NR - 1)) / 2 - 0.2)); } const p = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.09, 6, false), pm); g.add(p); pipes.push(p); }
  const monoM = new THREE.MeshStandardMaterial({ color: '#d4cec2', roughness: 0.9, flatShading: true, emissive: '#ff5a1a', emissiveIntensity: 0 }); const mono = sh(new THREE.Mesh(new THREE.BoxGeometry(Wd, NR * BH, 2.8), monoM)); mono.position.set(0, NR * BH / 2, 1.2); g.add(mono);
  const cracks = new THREE.Group(); mono.add(cracks); const cr = rng(3); for (let i = 0; i < 9; i++) { let x = (cr() - 0.5) * Wd * 0.8, y = (cr() - 0.5) * NR * BH * 0.8; for (let k = 0; k < 4; k++) { const nx = x + (cr() - 0.5) * 1.6, ny = y - 0.9; const L = Math.hypot(nx - x, ny - y); const s = box(0.08, L, 0.05, M('#1a1210'), (x + nx) / 2, (y + ny) / 2, 1.42); s.rotation.z = Math.atan2(x - nx, ny - y); cracks.add(s); x = nx; y = ny; } }
  const st = { mono: 0, heat: 0, crack: 0, blocks: 1, pipes: 0, cool: 1 };
  const lay = () => { mono.visible = st.mono > 0.02; mono.scale.y = Math.max(0.001, ease.out(clamp(st.mono))); mono.position.y = NR * BH * mono.scale.y / 2; monoM.emissiveIntensity = 0.75 * st.heat; cracks.visible = st.crack > 0.02; cracks.children.forEach((c, i) => c.visible = st.crack * cracks.children.length > i);
    const nb = st.blocks * NR * NC; blocks.forEach(b => { const { r, c, m } = b.userData; const ord = r * NC + (c % 2) * 0.5 * NC * 0 + c; const f = clamp(nb - ord); b.visible = f > 0.01; b.scale.y = Math.max(0.001, f); m.emissiveIntensity = 0.65 * (1 - clamp(st.cool)); });
    pipes.forEach((p, r) => p.visible = st.pipes * NR > r && st.blocks * NR >= r + 0.2); pm.emissiveIntensity = 0.9 * clamp(st.pipes); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); }; lay(); return g; }

// ---------- cargo ship (bow along +x) ----------
export function cship(o = {}) {
  const g = new THREE.Group(); const L = o.len || 9, Wd = o.w || 2.0; const hull = box(L, 1.1, Wd, M(o.color || '#2a3a5a'), 0, 0.15, 0); g.add(hull); g.add(box(L * 0.98, 0.3, Wd + 0.02, M('#b03028'), 0, -0.3, 0));
  const bow = sh(new THREE.Mesh(new THREE.ConeGeometry(Wd / 2, 1.6, 4), M(o.color || '#2a3a5a'))); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, 0.7); bow.position.set(L / 2 + 0.75, 0.15, 0); g.add(bow);
  g.add(box(1.4, 1.6, Wd * 0.9, M('#f2f2f0'), -L / 2 + 1.0, 1.5, 0)); g.add(box(0.5, 0.9, 0.5, M('#d0302a'), -L / 2 + 0.9, 2.7, 0));
  const cols = ['#e04a3a', '#3a7ae0', '#f2c23a', '#2ab07a', '#e8e8e8', '#e07a2a']; const r = rng(o.seed || 3); for (let i = 0; i < Math.floor(L / 1.3) - 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) if (r() < 0.85) g.add(box(1.2, 0.5, Wd * 0.45, M(cols[Math.floor(r() * 6)]), -L / 2 + 2.6 + i * 1.3, 0.95 + k * 0.52, (j - 0.5) * Wd * 0.48));
  g.update = (t) => { if (o.bob !== false) { g.children.forEach(() => {}); } }; return g; }

// ---------- PANAMA-STYLE LOCK STAIRCASE (ship climbs along +x) ----------
export function locks(o = {}) {
  const g = new THREE.Group(); const n = o.n || 3, CL = o.cl || 10, h = o.step || 2.2, Wd = o.w || 3.4; const conc = M('#c8c2b6'), earth = M('#7a9a4a'), gateM = M('#5a6a78', { metalness: 0.4 });
  const wm = new THREE.MeshStandardMaterial({ color: '#3aa0d8', transparent: true, opacity: 0.88, emissive: '#0a4a7a', emissiveIntensity: 0.4 });
  const waters = [], gates = [];
  for (let c = 0; c < n; c++) { const x0 = c * CL, F = c * h - 1.6, top = (c + 1) * h + 0.8; g.add(box(CL, 1, Wd + 3, conc, x0 + CL / 2, F - 0.5, 0)); for (const s2 of [-1, 1]) g.add(box(CL, (c + 1) * h + 0.4 - (-2.5), 6, earth, x0 + CL / 2, ((c + 1) * h + 0.4 - 2.5) / 2, s2 * (Wd / 2 + 1.4 + 3)));
    for (const s of [-1, 1]) g.add(box(CL, top - F, 1.4, conc, x0 + CL / 2, (top + F) / 2, s * (Wd / 2 + 0.7)));
    const w = new THREE.Mesh(new THREE.BoxGeometry(CL - 0.1, 1, Wd), wm); w.position.x = x0 + CL / 2; w.userData = { F }; g.add(w); waters.push(w); }
  const lakeTop = n * h; g.add(box(26, lakeTop + 2, 30, earth, n * CL + 13, lakeTop / 2 - 1.2, 0)); const lake = new THREE.Mesh(new THREE.BoxGeometry(24, 0.6, 24), wm); lake.position.set(n * CL + 13, lakeTop + 0.1 - 0.3 + 0.2, 0); g.add(lake);
  for (let c = 0; c <= n; c++) { const gx = c * CL; const gg = { leaves: [] }; for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(gx, 0, s * Wd / 2); const top = Math.min(c, n) * h + 1.4 + (c < n ? h : 0); const lf = box(0.35, top + 2, Wd / 2, gateM, 0, (top - 2) / 2, -s * Wd / 4); piv.add(lf); g.add(piv); gg.leaves.push({ piv, s }); } gates.push(gg); }
  const ship = cship({ len: o.shipLen || 7.2, w: 2.0, seed: 4 }); ship.scale.setScalar(o.shipS || 0.9); g.add(ship);
  const st = { prog: 0, show: 1 }; const lv = (c, k) => c * h + h * k;
  const lay = () => { const p = clamp(st.prog, 0, n + 0.9); const c = Math.min(n - 1, Math.floor(p)), f = p - Math.floor(p); let sx, sy;
    waters.forEach((w, i) => { const L0 = lv(i, 0), L1 = lv(i, 1); let lev = i < Math.floor(p) ? L1 : i > Math.floor(p) ? L0 : (f < 0.4 ? L0 : f < 0.85 ? lerp(L0, L1, ease.inOut((f - 0.4) / 0.45)) : L1); if (p >= n) lev = L1; const dep = lev - w.userData.F; w.scale.y = dep; w.position.y = w.userData.F + dep / 2; });
    const gateOpen = (gi) => { // gate gi sits between chamber gi-1 and gi
      const cur = Math.floor(p); if (p >= n) return gi === n ? 1 : 0; if (gi === cur) return f < 0.3 ? 1 : f < 0.4 ? 1 - (f - 0.3) / 0.1 : 0; if (gi === cur + 1) return f < 0.85 ? 0 : (f - 0.85) / 0.15; return 0; };
    gates.forEach((gg, i) => gg.leaves.forEach(({ piv, s }) => { piv.rotation.y = -s * gateOpen(i) * 1.4; }));
    if (p >= n) { sx = (n - 1) * CL + CL * 0.5 + (p - n) * CL * 1.6; sy = lv(n - 1, 1); } else { const x0 = c * CL; sx = f < 0.3 ? lerp(x0 - CL * 0.5, x0 + CL * 0.5, ease.inOut(f / 0.3)) : x0 + CL * 0.5; sy = f < 0.4 ? lv(c, 0) : f < 0.85 ? lerp(lv(c, 0), lv(c, 1), ease.inOut((f - 0.4) / 0.45)) : lv(c, 1); if (f >= 0.85) sx = lerp(x0 + CL * 0.5, x0 + CL * 1.5, ease.inOut((f - 0.85) / 0.15)) * 0 + x0 + CL * 0.5 + (f - 0.85) / 0.15 * CL * 0.0; }
    ship.position.set(sx, sy + 0.25, 0); ship.visible = st.show > 0.5; };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); }; lay(); return g; }

// ---------- SUEZ-STYLE sea-level canal through a sand strip (canal along z) ----------
export function scanal(o = {}) {
  const g = new THREE.Group(); const Lz = o.lz || 36, W = o.w || 5, H = 2.2, side = 40; const sand = M('#e2c088'), sand2 = M('#d4b078'), stone = M('#a89a88');
  const L = box(side, H + 3, Lz, sand, -W / 2 - side / 2, H / 2 - 1.5, 0); const Rn = box(side, H + 3, (Lz - 16) / 2, sand, W / 2 + side / 2, H / 2 - 1.5, -(Lz / 2 - (Lz - 16) / 4)); const Rs = Rn.clone(); Rs.position.z = -Rn.position.z; const Rm = box(side - 7, H + 3, 16, sand, W / 2 + 7 + (side - 7) / 2, H / 2 - 1.5, 0); g.add(L, Rn, Rs, Rm);
  const mid = box(W, H + 3, Lz, sand2, 0, H / 2 - 1.5, 0); g.add(mid); const by = box(7, H + 3, 16, sand2, W / 2 + 3.5, H / 2 - 1.5, 0); g.add(by);
  const banks = new THREE.Group(); g.add(banks); for (const s of [-1, 1]) { const sh2 = new THREE.Shape(); sh2.moveTo(0, -3); sh2.lineTo(0, H); sh2.lineTo(-s * 2.2, -3); const geo = new THREE.ExtrudeGeometry(sh2, { depth: Lz, bevelEnabled: false }); geo.translate(0, 0, -Lz / 2); const m = sh(new THREE.Mesh(geo, stone)); m.position.x = s * W / 2 - s * 2.2 * 0; banks.add(m); }
  const wm = new THREE.MeshStandardMaterial({ color: '#2a8ac0', transparent: true, opacity: 0.9, emissive: '#0a3a6a', emissiveIntensity: 0.35 }); const water = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 2.6, Lz), wm); water.position.y = -1.3; g.add(water); const bw = new THREE.Mesh(new THREE.BoxGeometry(6.9, 2.6, 16), wm); bw.position.set(W / 2 + 3.5, -1.3, 0); g.add(bw);
  const slump = []; const r = rng(4); for (let i = 0; i < 40; i++) { const m = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 + r() * 0.5, 0), sand)); m.userData = { s: r() < 0.5 ? -1 : 1, z: (r() - 0.5) * Lz * 0.9, d: r() }; g.add(m); slump.push(m); }
  const st = { dig: 0, slump: 0, banks: 0, water: 0, bypass: 0 };
  const lay = () => { const d = clamp(st.dig); mid.scale.y = Math.max(0.001, 1 - d * 0.999); mid.position.y = -1.5 + (H + 3) * mid.scale.y / 2; mid.visible = d < 0.995; const b = clamp(st.bypass); by.scale.y = Math.max(0.001, 1 - b * 0.999); by.position.y = -1.5 + (H + 3) * by.scale.y / 2; by.visible = b < 0.995;
    banks.visible = st.banks > 0.02; banks.children.forEach(m => m.scale.y = Math.max(0.001, clamp(st.banks))); const wk = clamp(st.water); water.visible = wk > 0.01 && d > 0.9; water.scale.z = Math.max(0.001, wk); bw.visible = wk > 0.01 && b > 0.9;
    slump.forEach(m => { const u = m.userData; const f = clamp(st.slump * 1.4 - u.d * 0.4) * (1 - clamp(st.banks)); m.visible = f > 0.01 && d > 0.5; m.position.set(u.s * (W / 2 - f * 1.5), lerp(H, -0.8 + u.d * 0.6, ease.in(f)), u.z); }); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); }; lay(); return g; }

// ---------- CHANNEL TUNNEL side section (x: England -30 .. France +30) ----------
export function chunnel(o = {}) {
  const g = new THREE.Group(); const X = 30, N = 40, dx = 2 * X / N; const yT = (x) => -9.5 - 1.8 * (1 - (x / X) ** 2);
  const layer = (c, y0, y1) => { const m = M(c); for (let i = 0; i < N; i++) { const x = -X + (i + 0.5) * dx, off = yT(x) + 9.5; g.add(box(dx + 0.02, y1 - y0, 6, m, x, (y0 + y1) / 2 + off, -1)); } return m; };
  layer('#e8e2d0', -7.6, -6); const crack = layer('#c8bfa8', -8.6, -7.6); const marl = layer('#8a9aa8', -10.8, -8.6); layer('#5a5048', -16, -10.8); g.add(box(2 * X + 40, 30, 6, M('#4a4038'), 0, -31, -1));
  for (const s of [-1, 1]) { g.add(box(14, 12, 6, M('#f2f0e8'), s * (X + 7), -4, -1)); g.add(box(14, 0.5, 6, M('#5f9a3e'), s * (X + 7), 2.2, -1)); }
  const sea = new THREE.Mesh(new THREE.BoxGeometry(2 * X, 6, 6), new THREE.MeshStandardMaterial({ color: '#2a7ab0', transparent: true, opacity: 0.55, emissive: '#0a3a6a', emissiveIntensity: 0.3, depthWrite: false })); sea.position.set(0, -3, -1); g.add(sea);
  const glowM = new THREE.MeshBasicMaterial({ color: '#7ad0ff', transparent: true, opacity: 0, depthWrite: false }); const hl = []; for (let i = 0; i < N; i++) { const x = -X + (i + 0.5) * dx; const b = new THREE.Mesh(new THREE.BoxGeometry(dx + 0.02, 2.2, 0.05), glowM); b.position.set(x, -9.7 + yT(x) + 9.5, 2.05); g.add(b); hl.push(b); }
  const bands = { L: [], R: [] }; const bm = M('#3a3c42'), ring = M('#a8a29a'); for (let i = 0; i < N; i++) { const x = -X + (i + 0.5) * dx; const b = box(dx + 0.03, 1.5, 0.1, bm, x, yT(x), 2.08); g.add(b); const rg = box(0.12, 1.6, 0.12, ring, x, yT(x), 2.12); g.add(rg); (x < 0 ? bands.L : bands.R).push({ b, rg, x }); }
  const tbm = []; for (const s of [-1, 1]) { const t = new THREE.Group(); const body = cyl(0.85, 0.85, 3.2, M('#e0b020', { metalness: 0.4 }), 0, 0, 0, 18); body.rotation.z = Math.PI / 2; t.add(body); const head = cyl(0.95, 0.95, 0.3, M('#7a7a82', { metalness: 0.7 }), -s * 1.7, 0, 0, 18); head.rotation.z = Math.PI / 2; t.add(head); for (let k = 0; k < 6; k++) { const sp = box(0.1, 1.8, 0.1, M('#d0302a'), -s * 1.88, 0, 0); sp.rotation.x = k * 0.52; head.add(sp); sp.position.set(0, 0, 0); } t.position.z = 2.2; g.add(t); tbm.push({ t, head, s }); }
  const leak = []; const lm = new THREE.MeshBasicMaterial({ color: '#4ab8ff', transparent: true, opacity: 0.85 }); const r = rng(3); for (let i = 0; i < 60; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), lm); d.userData = { x: -16 + r() * 6, ph: r() }; g.add(d); leak.push(d); }
  const testB = box(7, 1.3, 0.1, bm, -13, -8.1, 2.08); g.add(testB);
  const flash = W.glow('#ffffff', 6, 0); flash.position.set(0, yT(0), 2.4); g.add(flash);
  const st = { dig: 0, flood: 0, marl: 0, meet: 0, train: 0 };
  const lay = () => { const d = clamp(st.dig); const reach = X * d; bands.L.forEach(({ b, rg, x }) => { const v = x < -X + reach; b.visible = v; rg.visible = v && Math.round((x + X) / dx) % 2 === 0; }); bands.R.forEach(({ b, rg, x }) => { const v = x > X - reach; b.visible = v; rg.visible = v && Math.round((x + X) / dx) % 2 === 0; });
    tbm.forEach(({ t, s }) => { const x = s * (X - reach); t.position.set(x + s * 0.0, yT(x), 2.2); t.visible = d > 0.005 && d < 0.995; }); glowM.opacity = 0.35 * clamp(st.marl); testB.visible = st.flood > 0.01; leak.forEach(m => m.visible = st.flood > 0.05); flash.material.opacity = Math.sin(Math.PI * clamp(st.meet)) * 0.95; };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); };
  g.update = (t) => { tbm.forEach(({ head }) => head.rotation.x = t * 3); leak.forEach(m => { const u = m.userData; const f = (u.ph + t * 0.8) % 1; m.position.set(u.x + f * 0.5, lerp(-6.2, -8.1, f), 2.2 + f * 0.2); }); }; lay(); return g; }

// three parallel tunnels seen end-on (along x), with relief ducts and a lit shuttle
export function tunnels3(o = {}) {
  const g = new THREE.Group(); const Lx = o.len || 30; const lin = new THREE.MeshStandardMaterial({ color: '#b8b2a6', roughness: 0.8, side: THREE.DoubleSide }); const ys = [[-3.2, 1.3], [0, 0.8], [3.2, 1.3]];
  ys.forEach(([z, r]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, Lx, 32, 1, true), lin); t.rotation.z = Math.PI / 2; t.position.z = z; g.add(t); const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 8, 32), M('#6a6a72')); rim.rotation.y = Math.PI / 2; rim.position.set(Lx / 2, 0, z); g.add(rim); for (let k = 0; k < 10; k++) { const rr = rim.clone(); rr.position.x = Lx / 2 - k * 3; rr.scale.setScalar(1.01); g.add(rr); } });
  const ducts = new THREE.Group(); g.add(ducts); for (const x of [6, -2, -10]) { const c = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.25, 8, 24, Math.PI), M('#8a6a4a')); c.rotation.x = -Math.PI / 2; c.rotation.z = 0; c.position.set(x, 1.0, 0); c.rotation.set(0, 0, 0); c.rotation.x = Math.PI / 2; c.position.y = 1.2; ducts.add(c); }
  const air = []; const am = new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.9 }); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), am); m.userData = { u: i / 40, x: [6, -2, -10][i % 3] }; ducts.add(m); air.push(m); }
  const train = new THREE.Group(); g.add(train); for (let c = 0; c < 5; c++) { train.add(box(5.6, 1.5, 1.4, M('#e8ecf0'), -c * 5.8, -0.35, 3.2)); train.add(box(5.62, 0.35, 1.42, M('#2a5ab8'), -c * 5.8, -0.75, 3.2)); } const lamp = W.glow('#fff4c8', 3, 0.9); lamp.position.set(3, -0.2, 3.2); train.add(lamp);
  const st = { ducts: 0, train: 0 }; g.ducts = (k) => { st.ducts = k; ducts.visible = k > 0.02; }; g.train = (k) => { st.train = k; train.visible = k > 0.02; }; g.ducts(0); g.train(0);
  g.update = (t) => { train.position.x = ((t * 7) % (Lx + 30)) - Lx / 2 - 15; air.forEach(m => { const u = (m.userData.u + t * 0.5) % 1; const a = Math.PI * u; m.position.set(m.userData.x, 1.2, -3.2 * Math.cos(a)); m.position.y = 1.2 + 3.2 * Math.sin(a) * 0; m.position.z = -3.2 * Math.cos(a); m.position.y = 1.2 + Math.sin(a) * 0.01; }); }; return g; }

// ---------- DELTA WORKS pieces ----------
export function dike(o = {}) { // trapezoid earth wall along x, sea on -z side
  const g = new THREE.Group(); const L = o.len || 40, H = o.h || 3, B = o.base || 9; const sh2 = new THREE.Shape(); sh2.moveTo(-B / 2, 0); sh2.lineTo(B / 2, 0); sh2.lineTo(1, H); sh2.lineTo(-1, H); sh2.lineTo(-B / 2, 0);
  const segs = []; const n = 10; for (let i = 0; i < n; i++) { const geo = new THREE.ExtrudeGeometry(sh2, { depth: L / n + 0.02, bevelEnabled: false }); const m = sh(new THREE.Mesh(geo, M(o.color || '#6a9a3e'))); m.rotation.y = Math.PI / 2; m.position.x = -L / 2 + i * L / n; m.userData.i = i; g.add(m); segs.push(m); }
  const rock = M('#8a8a90'); for (let i = 0; i < n; i++) { const r = box(L / n, 0.4, 2.2, rock, -L / 2 + (i + 0.5) * L / n, 0.6, -B / 2 + 1.0); r.rotation.x = 0.5; segs[i].userData.r = r; g.add(r); }
  const st = { build: 1, breach: 0, high: 0 }; const lay = () => { segs.forEach(m => { const mid = Math.abs(m.userData.i - (n - 1) / 2) < 1; const br = mid ? 1 - clamp(st.breach) : 1; m.scale.y = Math.max(0.001, ease.out(clamp(st.build)) * br * (1 + 0.6 * clamp(st.high))); m.visible = m.scale.y > 0.01; m.userData.r.visible = m.visible; }); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); }; lay(); return g; }
export function sgate(o = {}) { // storm-surge barrier: piers along x with gates that drop
  const g = new THREE.Group(); const n = o.n || 8, sp = o.sp || 3.6, H = o.h || 6; const conc = M('#c8c2b6'), steel = M('#3a5a8a', { metalness: 0.4 }); const gates = [];
  for (let i = 0; i <= n; i++) g.add(box(1.0, H + 2, 2.6, conc, (i - n / 2) * sp, H / 2 - 1, 0)); g.add(box(n * sp + 1, 0.5, 3, conc, 0, H + 0.1, 0));
  for (let i = 0; i < n; i++) { const gt = box(sp - 1.0, 3.2, 0.5, steel, (i - n / 2 + 0.5) * sp, 0, 0); g.add(gt); gates.push(gt); }
  const st = { gates: 0 }; g.gates = (k) => { st.gates = k; gates.forEach((gt, i) => gt.position.y = lerp(H - 1.2, 0.6, ease.inOut(clamp(k * 1.3 - i * 0.04)))); }; g.gates(0); return g; }
export function marms(o = {}) { // two huge floating gates on long arms swinging in from dry docks on the banks
  const g = new THREE.Group(); const R = o.r || 14; const steel = M('#e8ecf0', { metalness: 0.4, roughness: 0.4 }), red = M('#d0302a'); const arms = [];
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * R, 0, 0); g.add(piv); piv.add(box(R - 6.6, 0.9, 1.0, steel, -s * (R - 6.6) / 2, 1.6, 0)); for (let k = 0; k < 5; k++) { const d = box(0.3, 2.2, 0.3, steel, -s * (1 + k * 1.4), 0.8, 0); d.rotation.z = s * 0.6; piv.add(d); }
    piv.add(box(6.8, 4.2, 1.4, red, -s * (R - 3.4), 0.6, 0)); arms.push({ piv, s }); }
  const st = { swing: 0 }; g.swing = (k) => { st.swing = k; arms.forEach(({ piv, s }) => piv.rotation.y = s * lerp(1.35, 0, ease.inOut(clamp(k)))); }; g.swing(0); return g; }

// cross-section: sea on -x, dike at x=0, low polder on +x (face toward +z)
export function polder(o = {}) {
  const g = new THREE.Group(); const L = o.len || 22, X = 30; const sand = M('#c8b088'), green = M('#6a9e48'), soil = M('#7a5a3e');
  g.add(box(X, 2, L, sand, -X / 2, -5, 0)); g.add(box(X, 4, L, soil, X / 2, -4, 0)); g.add(box(X, 0.25, L, green, X / 2, -1.9, 0)); g.add(box(2 * X + 20, 20, L, M('#4a3a2c'), 0, -16, 0));
  const seaM = new THREE.MeshStandardMaterial({ color: '#2a8ac0', transparent: true, opacity: 0.8, emissive: '#0a3a6a', emissiveIntensity: 0.35 }); const sea = new THREE.Mesh(new THREE.BoxGeometry(X - 2, 1, L), seaM); sea.position.x = -X / 2 - 1; g.add(sea);
  const sh2 = new THREE.Shape(); sh2.moveTo(-4.5, 0); sh2.lineTo(4.5, 0); sh2.lineTo(1, 5); sh2.lineTo(-1, 5); sh2.lineTo(-4.5, 0); const parts = []; const n = 3;
  for (let i = 0; i < n; i++) { const geo = new THREE.ExtrudeGeometry(sh2, { depth: L / n + 0.02, bevelEnabled: false }); geo.translate(0, 0, -L / 2 + i * L / n); const m = sh(new THREE.Mesh(geo, green)); m.position.y = -4; g.add(m); parts.push(m); }
  const fl = new THREE.Mesh(new THREE.BoxGeometry(X - 4.5, 1, L), seaM.clone()); fl.position.x = X / 2 + 2.25; g.add(fl);
  const st = { build: 1, high: 0, surge: 0, breach: 0, flood: 0 };
  const lay = () => { const sc = Math.max(0.001, ease.out(clamp(st.build)) * (0.86 + 0.5 * clamp(st.high))); parts.forEach((m, i) => { m.scale.y = i === 1 ? sc * (1 - 0.92 * clamp(st.breach)) : sc; m.visible = st.build > 0.01; });
    const top = 0 + 1.6 * clamp(st.surge); sea.scale.y = top + 4; sea.position.y = (top - 4) / 2; const fh = 0.02 + 1.7 * clamp(st.flood); fl.scale.y = fh; fl.position.y = -1.78 + fh / 2; fl.visible = st.flood > 0.01; };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); }; lay(); return g; }

// top-down coastline: land (+z) with three river mouths; dams close mouths 0 and 2, a barrier sits in mouth 1
export function coastmap(o = {}) {
  const g = new THREE.Group(); const green = M('#6a9e48'), riv = new THREE.MeshStandardMaterial({ color: '#3aa0d8', emissive: '#0a4a7a', emissiveIntensity: 0.4 }), conc = M('#d8d2c6');
  const xs = [-16, 0, 16]; const segs = [[-40, -19], [-13, -3], [3, 13], [19, 40]]; segs.forEach(([a, b]) => g.add(box(b - a, 1, 30, green, (a + b) / 2, -0.4, 15)));
  xs.forEach(x => { const r = box(6, 0.9, 30, riv, x, -0.45, 15); g.add(r); });
  const dams = []; for (const x of [-16, 16]) { const d = box(6.4, 1.6, 2.4, conc, x, 0, 1); g.add(d); dams.push(d); }
  const bar = new THREE.Group(); g.add(bar); for (let i = 0; i < 4; i++) bar.add(box(0.5, 1.8, 1.6, conc, -2.4 + i * 1.6, 0.2, 1)); bar.add(box(6.2, 0.3, 1.8, conc, 0, 1.2, 1));
  const st = { dams: 0, barrier: 0 }; g.dams = (k) => { st.dams = k; dams.forEach(d => { d.visible = k > 0.02; d.scale.setScalar(Math.max(0.001, ease.outBack(clamp(k)))); }); }; g.barrier = (k) => { st.barrier = k; bar.visible = k > 0.02; bar.scale.setScalar(Math.max(0.001, ease.outBack(clamp(k)))); }; g.dams(0); g.barrier(0); return g; }

// ---------- PALM ISLAND (top-down, trunk along -z from the shore at z=+Z0) ----------
export function palm(o = {}) {
  const g = new THREE.Group(); const sand = M('#ecd8a0'), sand2 = M('#e4cc8e'), rock = M('#8a8478'), green = M('#5a9a3a'); const T0 = o.z0 ?? 26, TL = 30; const parts = [];
  const trunk = box(3.2, 0.6, TL, sand, 0, 0.1, T0 - TL / 2); g.add(trunk); parts.push({ m: trunk, k: 0 });
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const len = 13 - Math.abs(i - 3.5) * 1.3; const z = T0 - 6 - i * 2.6; const f = box(len, 0.5, 1.4, i % 2 ? sand : sand2, s * (len / 2 + 1.5), 0.1, z); f.rotation.y = s * 0.12; g.add(f); parts.push({ m: f, k: 0.1 + i / 8 * 0.8 }); }
  const crown = box(14, 0.5, 4, sand, 0, 0.1, T0 - TL - 1); g.add(crown); parts.push({ m: crown, k: 0.95 });
  const blob = sh(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), sand)); blob.scale.set(1.3, 0.08, 1.6); blob.position.set(0, -0.2, T0 - 16); g.add(blob);
  const cres = new THREE.Group(); g.add(cres); const cr2 = rng(7); const NC = 60; for (let i = 0; i < NC; i++) { const a = lerp(-0.15, Math.PI + 0.15, i / (NC - 1)); const m = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 + cr2() * 0.5, 0), rock)); m.position.set(Math.cos(a) * 25, 0.1, T0 - 18 - Math.sin(a) * 16); m.rotation.set(cr2() * 3, cr2() * 3, 0); m.scale.y = 0.6; m.userData.i = i; cres.add(m); }
  const houses = new THREE.Group(); g.add(houses); const hr = rng(5); parts.forEach(({ m }, i) => { if (i === 0) return; for (let k = 0; k < 6; k++) { const hx = m.position.x + (hr() - 0.5) * (m.geometry.parameters.width - 1), hz = m.position.z + (hr() - 0.5) * 0.6; const hh = box(0.6, 0.5, 0.6, M(['#f4f0e8', '#e8d8c0', '#f8e8d0'][k % 3]), hx, 0.6, hz); houses.add(hh); if (k % 3 === 0) { const tr = cyl(0.25, 0.25, 0.6, green, hx + 0.4, 0.6, hz, 6); houses.add(tr); } } });
  for (let i = 0; i < 6; i++) houses.add(box(1.4, 2.4 + (i % 3), 1.4, M('#d8e0e8'), (i - 2.5) * 2.4, 1.4, T0 - TL - 1)); const rail = box(0.3, 0.6, TL, M('#9aa2aa'), 0, 0.9, T0 - TL / 2); houses.add(rail);
  const probes = []; const pr = rng(2); for (let i = 0; i < 14; i++) { const p = cyl(0.12, 0.12, 4, M('#d0302a', { metalness: 0.5 }), (pr() - 0.5) * 20, 2, T0 - 4 - pr() * 26); g.add(p); probes.push(p); }
  const st = { blob: 0, wash: 0, shape: 0, crescent: 0, homes: 0, probes: 0 };
  const lay = () => { const b = clamp(st.blob) * (1 - 0.6 * clamp(st.wash)); blob.visible = b > 0.01 && st.shape < 0.98; blob.scale.y = 0.08 * b + 0.0001; blob.scale.x = 1.3 * (1 - 0.7 * clamp(st.shape)); blob.scale.z = 1.6 * (1 - 0.5 * clamp(st.shape));
    parts.forEach(({ m, k }) => { const f = clamp((st.shape - k * 0.8) * 4); m.visible = f > 0.01; m.scale.set(Math.max(0.001, f), 1, 1); }); trunk.scale.set(1, 1, Math.max(0.001, clamp(st.shape * 3))); trunk.visible = st.shape > 0.01;
    cres.children.forEach(m => m.visible = st.crescent * NC > m.userData.i); houses.visible = st.homes > 0.01; houses.children.forEach((c, i) => c.visible = st.homes * houses.children.length * 1.05 > i); probes.forEach(p => p.visible = st.probes > 0.02); };
  for (const k of Object.keys(st)) g[k] = (v) => { st[k] = v; lay(); };
  g.update = (t) => { probes.forEach((p, i) => { p.position.y = 1.6 + Math.sin(t * 40 + i) * 0.08 * st.probes; }); }; lay(); return g; }

export const ENG = { headland, sbridge, wturbine, wind, lhouse, wtower, piperun, burj, vortex, tmd, pyramid, sledge, aqueduct, subway, archdam, cship, locks, scanal, chunnel, tunnels3, dike, sgate, marms, palm, polder, coastmap };
