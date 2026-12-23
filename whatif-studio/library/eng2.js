// library/eng2.js — engineering "you build it" kits, batch D/E.
// Same contract as eng.js: each kit is a prop with stage setters g.<stage>(value) driven by plan `call`.
import * as W from '/engine/world3d.js';
import { rng, clamp, lerp, ease } from '/engine/core.js';
const THREE = W.THREE;

const M = (c, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, ...x });
const sh = (m) => { m.castShadow = m.receiveShadow = true; return m; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); b.position.set(x, y, z); return b; };
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, seg = 20) => { const c = sh(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m)); c.position.set(x, y, z); return c; };
const V = (a) => new THREE.Vector3(...a);
const beam = (a, b, r, m, round = false) => { const A = V(a), B = V(b); const L = A.distanceTo(B); const c = sh(new THREE.Mesh(round ? new THREE.CylinderGeometry(r, r, L, 8) : new THREE.BoxGeometry(r, L, r), m)); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return c; };
const stages = (g, st, lay) => { for (const k of Object.keys(st)) g[k] = (v) => { if (st[k] === v) return; st[k] = v; lay(); }; lay(); };
const showN = (arr, k) => { const n = Math.round(arr.length * clamp(k)); arr.forEach((o, i) => { o.visible = i < n; }); };
const pop = (o, k) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.001, ease.outBack(clamp(k)))); };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------- EIFFEL TOWER (base corners at ±B, height H) ----------
export function eiffel(o = {}) {
  const g = new THREE.Group(); const H = o.h || 30, B = o.base || 8, P1 = H * 0.2, P2 = H * 0.39;
  const iron = M('#7a5638', { metalness: 0.3, roughness: 0.6 }), conc = M('#b8b2a6'), wood = M('#a8783e'), plate = M('#6a4a30', { transparent: true, opacity: 1 });
  const hw = (y) => B * Math.pow(1 - y / H, 2.35) + 0.25;               // half-width of the whole tower at height y
  const legW = (y) => lerp(2.8, 1.5, clamp(y / P1));                      // leg thickness
  const found = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = box(4, 1, 4, conc, sx * (B - 1.2), -0.3, sz * (B - 1.2)); g.add(f); found.push(f); }
  // legs: 4 posts each, levels from 0 to P1
  const NL = 8, legLv = [...Array(NL)].map(() => new THREE.Group()); legLv.forEach(l => g.add(l)); const legBr = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < NL; i++) {
    const y0 = P1 * i / NL, y1 = P1 * (i + 1) / NL; const c0 = hw(y0) - legW(y0) / 2, c1 = hw(y1) - legW(y1) / 2, l0 = legW(y0) / 2, l1 = legW(y1) / 2;
    const pts = (y, c, l) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sx * c + a * l, y, sz * c + b * l]);
    const A = pts(y0, c0, l0), Bp = pts(y1, c1, l1);
    for (let q = 0; q < 4; q++) legLv[i].add(beam(A[q], Bp[q], 0.22, iron));
    for (let q = 0; q < 4; q++) { const br = new THREE.Group(); br.add(beam(A[q], Bp[(q + 1) % 4], 0.08, iron)); br.add(beam(A[(q + 1) % 4], Bp[q], 0.08, iron)); legLv[i].add(br); legBr.push(br); }
  }
  // arches between legs at the base
  const arches = new THREE.Group(); g.add(arches); for (let s = 0; s < 4; s++) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, x = lerp(-hw(P1 * 0.25) + 1.2, hw(P1 * 0.25) - 1.2, u); pts.push(new THREE.Vector3(x, P1 * 0.38 + Math.sin(u * Math.PI) * P1 * 0.5, 0)); } const a = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.14, 6), iron); const pv = new THREE.Group(); pv.add(a); pv.rotation.y = s * Math.PI / 2; a.position.z = hw(P1 * 0.6) - 0.4; arches.add(pv); }
  // wooden props under each leg
  const props = new THREE.Group(); g.add(props); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = hw(P1 * 0.6) - 1; const t = new THREE.Group(); t.position.set(sx * c * 0.72, 0, sz * c * 0.72); const ph = P1 * 0.72; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) t.add(box(0.2, ph, 0.2, wood, a * 0.7, ph / 2, b * 0.7)); for (let y = 1; y < ph; y += 1.4) { t.add(box(1.6, 0.12, 0.12, wood, 0, y, 0.7)); t.add(box(1.6, 0.12, 0.12, wood, 0, y, -0.7)); t.add(box(0.12, 0.12, 1.6, wood, 0.7, y, 0)); t.add(box(0.12, 0.12, 1.6, wood, -0.7, y, 0)); } props.add(t); }
  // platforms
  const plat1 = new THREE.Group(); g.add(plat1); plat1.add(box(hw(P1) * 2 + 0.6, 0.7, hw(P1) * 2 + 0.6, iron, 0, P1, 0)); plat1.add(box(hw(P1) * 2 + 1.0, 0.25, hw(P1) * 2 + 1.0, M('#8a6648'), 0, P1 + 0.45, 0));
  const plat2 = box(hw(P2) * 2 + 0.6, 0.5, hw(P2) * 2 + 0.6, iron, 0, P2, 0); g.add(plat2);
  // upper tower: 4 corner posts from P1 to top with X-bracing
  const NU = 14, upLv = [...Array(NU)].map(() => new THREE.Group()); upLv.forEach(l => g.add(l)); const upBr = []; const solid = [];
  const yU = (i) => P1 + (H - 2 - P1) * Math.pow(i / NU, 0.9);
  for (let i = 0; i < NU; i++) { const y0 = yU(i), y1 = yU(i + 1), w0 = hw(y0) - 0.2, w1 = hw(y1) - 0.2; const C = (y, w) => [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]]; const A = C(y0, w0), Bq = C(y1, w1);
    for (let q = 0; q < 4; q++) upLv[i].add(beam(A[q], Bq[q], Math.max(0.1, 0.24 * (1 - i / NU) + 0.08), iron));
    for (let q = 0; q < 4; q++) { const br = new THREE.Group(); br.add(beam(A[q], Bq[(q + 1) % 4], 0.06, iron)); br.add(beam(A[(q + 1) % 4], Bq[q], 0.06, iron)); upLv[i].add(br); upBr.push(br);
      const a = V(A[q]), b = V(A[(q + 1) % 4]), c = V(Bq[(q + 1) % 4]), d = V(Bq[q]); const geo = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d]); geo.computeVertexNormals(); const pm = sh(new THREE.Mesh(geo, plate)); pm.material.side = THREE.DoubleSide; upLv[i].add(pm); solid.push(pm); } }
  const top = new THREE.Group(); g.add(top); top.add(box(1.1, 1.4, 1.1, iron, 0, H - 1.3, 0)); top.add(cyl(0.05, 0.12, 2.4, iron, 0, H + 0.6, 0, 6)); const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe9a8' })); beacon.position.y = H - 0.6; top.add(beacon);
  // blueprint board (drawn tower outline)
  const plan = new THREE.Group(); g.add(plan); const board = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), new THREE.MeshBasicMaterial({ color: '#1d4e9e' })); board.position.set(0, 9, 0); plan.add(board);
  const lineM = new THREE.LineBasicMaterial({ color: '#e8f4ff' }); const planLines = [];
  const outline = (s) => { const p = []; for (let i = 0; i <= 30; i++) { const y = H * i / 30; p.push(new THREE.Vector3(s * hw(y) * 0.55, 1.2 + y * 0.52, 0.02)); } return p; };
  for (const s of [-1, 1]) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(outline(s)), lineM); plan.add(l); planLines.push(l); }
  for (let i = 1; i < 14; i++) { const y = H * i / 15; const w = hw(y) * 0.55; const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-w, 1.2 + y * 0.52, 0.02), new THREE.Vector3(w, 1.2 + y * 0.52, 0.02)]), lineM); plan.add(l); planLines.push(l); }
  for (let i = 0; i < 12; i++) { const y = H * (i + 0.5) / 15, y2 = H * (i + 1.5) / 15; const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-hw(y) * 0.55, 1.2 + y * 0.52, 0.02), new THREE.Vector3(hw(y2) * 0.55, 1.2 + y2 * 0.52, 0.02)]), lineM); plan.add(l); planLines.push(l); }
  // pile of iron pieces
  const pile = new THREE.Group(); g.add(pile); const pr = rng(5); for (let i = 0; i < 90; i++) { const b = box(0.12 + pr() * 0.1, 0.1, 1.2 + pr() * 1.8, iron, (pr() - 0.5) * 10, 0.08 + Math.floor(i / 30) * 0.13, (pr() - 0.5) * 6); b.rotation.y = (pr() - 0.5) * 0.4; pile.add(b); }
  const st = { found: 1, legs: 1, props: 0, plat: 1, upper: 1, solid: 0, top: 1, plan: 0, pile: 0, lights: 0 };
  stages(g, st, () => {
    found.forEach(f => f.visible = st.found > 0.02); found.forEach(f => f.scale.y = Math.max(0.001, clamp(st.found)));
    showN(legLv, st.legs); arches.visible = st.plat > 0.5; props.visible = st.props > 0.02; props.children.forEach(t => t.scale.y = Math.max(0.001, ease.out(clamp(st.props))));
    plat1.visible = st.plat > 0.02; plat1.scale.set(Math.max(0.001, ease.outBack(clamp(st.plat))), 1, Math.max(0.001, ease.outBack(clamp(st.plat))));
    showN(upLv, st.upper); plat2.visible = st.upper > 0.3; top.visible = st.top > 0.5 && st.upper > 0.98;
    solid.forEach(s => { s.visible = st.solid > 0.02; }); plate.opacity = clamp(st.solid); plate.transparent = st.solid < 0.99; [...legBr, ...upBr].forEach(b => b.visible = st.solid < 0.98);
    plan.visible = st.plan > 0.01; showN(planLines, st.plan); pile.visible = st.pile > 0.01; showN(pile.children, st.pile);
    beacon.material.color.set(st.lights > 0.5 ? '#fff4c0' : '#ffe9a8'); iron.emissive = new THREE.Color('#ffb040'); iron.emissiveIntensity = 0.5 * st.lights;
  });
  return g; }

// ---------- TOWER BRIDGE (span along x over a river running along z; deck at y=D) ----------
export function tbridge(o = {}) {
  const g = new THREE.Group(); const T = o.t || 6, D = o.deck || 3, TH = 13, SIDE = o.side || 22;
  const stone = M('#c9bea6', { transparent: true }), roof = M('#4a5a6a'), steel = M('#5a7aa0', { metalness: 0.4, roughness: 0.4 }), road = M('#3a3c40'), blue = M('#6a9ad0'), cw = M('#3a3030');
  const towers = []; const frames = [];
  for (const s of [-1, 1]) { const t = new THREE.Group(); t.position.x = s * T; g.add(t); towers.push(t);
    const shell = new THREE.Group(); t.add(shell); shell.add(box(3.4, TH, 3.4, stone, 0, TH / 2 - 1, 0)); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { shell.add(box(0.9, TH + 1.6, 0.9, stone, a * 1.7, (TH + 1.6) / 2 - 1, b * 1.7)); const c = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.2, 8), roof); c.position.set(a * 1.7, TH + 1.7, b * 1.7); shell.add(c); }
    const r = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.4, 4), roof); r.rotation.y = Math.PI / 4; r.position.y = TH + 0.7; shell.add(r); shell.add(box(4.6, 2.2, 4.6, M('#9a9080'), 0, -1.2, 0));
    for (let y = 2; y < TH - 1; y += 2.5) for (const z of [-1.72, 1.72]) shell.add(box(0.5, 1.2, 0.05, M('#2a3040'), 0, y + D - 1, z));
    shell.userData.shell = true;
    const fr = new THREE.Group(); t.add(fr); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) fr.add(box(0.25, TH, 0.25, steel, a * 1.2, TH / 2 - 1, b * 1.2)); for (let y = 0; y < TH; y += 2) { fr.add(box(2.6, 0.2, 0.2, steel, 0, y, 1.2)); fr.add(box(2.6, 0.2, 0.2, steel, 0, y, -1.2)); fr.add(box(0.2, 0.2, 2.6, steel, 1.2, y, 0)); fr.add(box(0.2, 0.2, 2.6, steel, -1.2, y, 0)); } frames.push(fr); }
  // bascule leaves: pivot at inner face of each tower
  const leaves = []; const weights = [];
  for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * (T - 1.7), D, 0); g.add(pv); const len = T - 1.7; const leaf = new THREE.Group(); pv.add(leaf);
    leaf.add(box(len, 0.35, 3.2, road, -s * len / 2, 0, 0)); leaf.add(box(len, 0.45, 0.2, blue, -s * len / 2, 0.3, 1.6)); leaf.add(box(len, 0.45, 0.2, blue, -s * len / 2, 0.3, -1.6)); leaf.add(box(len * 0.4, 0.04, 0.1, M('#f2f2e8'), -s * len / 2, 0.2, 0));
    for (let x = 0.4; x < len; x += 0.6) { leaf.add(box(0.05, 0.4, 0.05, blue, -s * x, 0.45, 1.6)); leaf.add(box(0.05, 0.4, 0.05, blue, -s * x, 0.45, -1.6)); }
    const w = box(1.6, 1.4, 2.6, cw, s * 1.2, -0.9, 0); leaf.add(w); weights.push(w); leaves.push({ pv, s }); }
  // high walkways
  const walk = new THREE.Group(); g.add(walk); for (const z of [-1.0, 1.0]) { walk.add(box(2 * T - 3.2, 0.9, 0.9, blue, 0, TH - 1.6, z)); for (let x = -T + 2; x < T - 1.6; x += 0.8) { const d = box(0.07, 1.1, 0.07, M('#e8eef4'), x, TH - 1.6, z * 1.46); d.rotation.z = 0.6; walk.add(d); } }
  // side spans to the banks with blue suspension chains
  const sides = new THREE.Group(); g.add(sides); for (const s of [-1, 1]) { sides.add(box(SIDE - T - 1.7, 0.35, 3.2, road, s * (T + 1.7 + (SIDE - T - 1.7) / 2), D, 0)); for (const z of [-1.7, 1.7]) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20, x = s * lerp(T + 1.7, SIDE, u); pts.push(new THREE.Vector3(x, lerp(TH - 3, D + 0.6, Math.pow(u, 0.6)) - Math.sin(u * Math.PI) * 1.2, z)); } sides.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.2, 6), blue)); } }
  const st = { towers: 1, xray: 0, leaves: 1, weights: 0, open: 0, walk: 1, sides: 1 };
  stages(g, st, () => {
    towers.forEach(t => { t.scale.y = Math.max(0.001, ease.out(clamp(st.towers))); t.visible = st.towers > 0.01; });
    stone.opacity = lerp(1, 0.18, clamp(st.xray)); stone.depthWrite = st.xray < 0.5; frames.forEach(f => f.visible = st.xray > 0.05);
    leaves.forEach(({ pv, s }) => { pv.visible = st.leaves > 0.01; pv.scale.setScalar(Math.max(0.001, clamp(st.leaves))); pv.rotation.z = -s * 1.42 * ease.inOut(clamp(st.open)); });
    cw.emissive = new THREE.Color('#ff3a1a'); cw.emissiveIntensity = 0.9 * st.weights; weights.forEach(w => w.visible = st.weights > 0.01 || st.xray > 0.3);
    walk.visible = st.walk > 0.01; walk.scale.x = Math.max(0.001, ease.out(clamp(st.walk))); sides.visible = st.sides > 0.01;
  });
  return g; }

// ---------- STATUE (copper skin on an iron skeleton, on a pedestal) ----------
export function liberty(o = {}) {
  const g = new THREE.Group(); const P = 7, S = 12;  // pedestal height, statue height
  const granite = M('#cfc4b0'), stoneD = M('#a89c86'), iron = M('#4a4a52', { metalness: 0.5 }); const skinM = M('#b87333', { metalness: 0.45, roughness: 0.45, transparent: true, side: THREE.DoubleSide });
  const ped = new THREE.Group(); g.add(ped); ped.add(box(9, 1.6, 9, stoneD, 0, 0.8, 0)); ped.add(box(6.4, P - 2.2, 6.4, granite, 0, 1.6 + (P - 2.2) / 2, 0)); ped.add(box(7.2, 0.6, 7.2, stoneD, 0, P - 0.3, 0)); for (const r of [0, 1, 2, 3]) { const c = box(4.2, 2.2, 0.3, stoneD, 0, 3.6, 3.25); const pv = new THREE.Group(); pv.add(c); pv.rotation.y = r * Math.PI / 2; ped.add(pv); }
  // skeleton
  const skel = new THREE.Group(); g.add(skel); const C = (y, w) => [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]]; for (let i = 0; i < 8; i++) { const y0 = P + i * S * 0.1, y1 = y0 + S * 0.1, w0 = 0.9 - i * 0.05, w1 = 0.9 - (i + 1) * 0.05; const A = C(y0, w0), B = C(y1, w1); for (let q = 0; q < 4; q++) { skel.add(beam(A[q], B[q], 0.12, iron)); skel.add(beam(A[q], B[(q + 1) % 4], 0.05, iron)); } }
  skel.add(beam([0.4, P + S * 0.78, 0], [1.6, P + S * 1.08, 0.2], 0.12, iron));
  // skin: robe as stacked rings (lathe pieces), head, arm, torch, tablet
  const prof = (u) => lerp(1.9, 0.85, Math.pow(u, 0.9)) + 0.05 * Math.sin(u * 30) + (u < 0.12 ? 0.25 * (0.12 - u) / 0.12 : 0);
  const rings = []; const NR = 12; for (let i = 0; i < NR; i++) { const u0 = i / NR, u1 = (i + 1) / NR; const pts = []; for (let j = 0; j <= 4; j++) { const u = lerp(u0, u1, j / 4); pts.push(new THREE.Vector2(prof(u), u * S * 0.78)); } const geo = new THREE.LatheGeometry(pts, 22); const m = sh(new THREE.Mesh(geo, skinM)); m.position.y = P; g.add(m); rings.push(m); }
  const head = new THREE.Group(); head.position.y = P + S * 0.84; g.add(head); head.add(sh(new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 10), skinM))); for (let i = 0; i < 7; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.9, 5), skinM); const a = -1.2 + i * 0.4; sp.position.set(Math.sin(a) * 0.62, 0.55, Math.cos(a) * 0.62); sp.rotation.set(Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9); head.add(sp); } rings.push(head);
  const neck = cyl(0.42, 0.55, 0.8, skinM, 0, P + S * 0.78, 0, 12); g.add(neck); rings.push(neck);
  const arm = beam([0.7, P + S * 0.72, 0], [1.7, P + S * 1.1, 0.2], 0.36, skinM, true); g.add(arm); rings.push(arm);
  const tablet = box(0.4, 1.8, 1.2, skinM, -1.3, P + S * 0.55, 0.6); tablet.rotation.z = 0.2; g.add(tablet); rings.push(tablet);
  const torch = new THREE.Group(); torch.position.set(1.8, P + S * 1.14, 0.22); g.add(torch); torch.add(cyl(0.38, 0.2, 0.7, skinM, 0, 0, 0, 10)); const flame = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 10), new THREE.MeshBasicMaterial({ color: '#ffcf4a' })); flame.position.y = 0.85; torch.add(flame); const fg = W.glow('#ffb84a', 3.2, 0.9); fg.position.y = 0.9; torch.add(fg);
  // straps: flat bars from skeleton out to the skin
  const straps = new THREE.Group(); g.add(straps); for (let i = 0; i < 8; i++) for (let a = 0; a < 6; a++) { const u = (i + 0.5) / 10, ang = a * Math.PI / 3 + i * 0.3, y = P + u * S * 0.78; const r0 = 0.9 - i * 0.05, r1 = prof(u) - 0.08; straps.add(beam([Math.cos(ang) * r0, y, Math.sin(ang) * r0], [Math.cos(ang) * r1, y + 0.15, Math.sin(ang) * r1], 0.07, M('#c8a040', { emissive: '#6a4a10' }))); }
  // workshop: wooden mold + copper sheet + hammer (placed off to the side at o.shop)
  const shop = new THREE.Group(); shop.position.set(...(o.shop || [14, 0, 0])); g.add(shop); shop.add(box(4, 1.2, 3, M('#a8783e'), 0, 0.6, 0)); for (let i = 0; i < 6; i++) { const sp = box(0.56, 0.06, 2.4, M('#d0884a', { metalness: 0.6, roughness: 0.3 }), -1.4 + i * 0.56, 1.25 + 0.18 * Math.abs(i - 2.5) * 0.4, 0); sp.rotation.z = (i - 2.5) * 0.08; shop.add(sp); }
  const hammer = new THREE.Group(); hammer.position.set(0.6, 1.4, 0); shop.add(hammer); hammer.add(box(0.15, 1.8, 0.15, M('#8a5a2a'), 0, 0.9, 0)); hammer.add(box(0.6, 0.3, 0.3, M('#5a5a60', { metalness: 0.7 }), 0, 1.8, 0));
  const st = { ped: 1, skel: 0, skin: 1, xray: 0, straps: 0, flex: 0, green: 0, torch: 1, shop: 0 };
  let flexT = 0;
  stages(g, st, () => {
    ped.visible = st.ped > 0.01; ped.scale.y = Math.max(0.001, ease.out(clamp(st.ped)));
    skel.visible = st.skel > 0.01; skel.children.forEach((c, i) => c.visible = i < Math.round(skel.children.length * clamp(st.skel)));
    showN(rings, st.skin); skinM.opacity = lerp(1, 0.22, clamp(st.xray)); skinM.depthWrite = st.xray < 0.5;
    straps.visible = st.straps > 0.01; showN(straps.children, st.straps);
    skinM.color.set(new THREE.Color('#b87333').lerp(new THREE.Color('#6fb0a0'), clamp(st.green))); skinM.metalness = lerp(0.45, 0.1, clamp(st.green));
    torch.visible = st.torch > 0.01 && st.skin > 0.98; fg.visible = flame.visible = st.torch > 0.5; shop.visible = st.shop > 0.01;
  });
  g.update = (t) => { hammer.rotation.z = st.shop ? -0.2 - Math.max(0, Math.sin(t * 7)) * 1.0 : 0; const f = st.flex; rings.forEach((r, i) => { if (i < 12) { r.scale.set(1 + f * 0.04 * Math.sin(t * 3 + i), 1, 1 + f * 0.04 * Math.cos(t * 3 + i)); } }); flame.scale.y = 1 + 0.15 * Math.sin(t * 11); };
  return g; }

// ---------- LEANING TOWER (cut-away ground; tilt about the low-side base edge, in degrees) ----------
export function pisa(o = {}) {
  const g = new THREE.Group(); const R = 2.4, FH = 2.1, NF = 8;
  const marble = M('#efe8d8'), marbleD = M('#d8cfba'), soilA = M('#8a6a48'), soilB = M('#6e5236'), soilC = M('#5a4a3a');
  // ground slab (cut-away section, front face at z=+8)
  const ground = new THREE.Group(); g.add(ground); ground.add(box(40, 2, 16, soilA, 0, -1, 0)); ground.add(box(40, 3, 16, soilB, 0, -3.5, 0)); ground.add(box(40, 6, 16, soilC, 0, -8, 0)); ground.add(box(40, 0.2, 16, M('#7aa858'), 0, 0.05, 0));
  const pivot = new THREE.Group(); pivot.position.set(-R, 0.15, 0); g.add(pivot); const tower = new THREE.Group(); tower.position.x = R; pivot.add(tower);
  tower.add(cyl(R + 0.4, R + 0.6, 1.2, marbleD, 0, -0.4, 0, 28));
  const floors = [];
  for (let i = 0; i < NF; i++) { const f = new THREE.Group(); f.position.y = i * FH; tower.add(f); const last = i === NF - 1; const r = last ? R * 0.62 : R;
    f.add(cyl(r * 0.86, r * 0.86, FH, marble, 0, FH / 2, 0, 24)); f.add(cyl(r + 0.08, r + 0.08, 0.25, marbleD, 0, FH - 0.1, 0, 28));
    const nc = last ? 10 : 16; for (let c = 0; c < nc; c++) { const a = c / nc * Math.PI * 2; f.add(cyl(0.09, 0.09, FH - 0.3, marble, Math.cos(a) * r, FH / 2, Math.sin(a) * r, 6)); }
    floors.push(f); }
  // stage "bend": floors 4+ tilt back a bit (curved tower)
  // cables + anchors on the high side (+x after tilt toward -x?) tower leans toward -x
  const cables = new THREE.Group(); g.add(cables); const cabM = M('#3a3a40', { metalness: 0.6 });
  const anchors = [[14, 0, -5], [14, 0, 5]]; anchors.forEach(a => cables.add(box(1.2, 0.8, 1.2, M('#8a8a8a'), a[0], 0.4, a[2])));
  const cabLines = anchors.map(() => { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 6), cabM)); cables.add(m); return m; });
  const lead = new THREE.Group(); g.add(lead); for (let i = 0; i < 10; i++) lead.add(box(1.0, 0.45, 0.8, M('#5a5e66', { metalness: 0.6 }), R + 1.0 + (i % 2) * 0.0, 0.45 + i * 0.46, -1.8 + (i % 3) * 0.0 + (i % 2) * 0.9));
  // drills: slanted pipes under the high side, soil chunks removed
  const drills = new THREE.Group(); g.add(drills); for (let i = 0; i < 5; i++) { const d = beam([R + 6, 0.6, -2 + i], [R * 0.6, -2.2, -2 + i], 0.18, M('#d0a020', { metalness: 0.5 }), true); drills.add(d); }
  const chunks = new THREE.Group(); g.add(chunks); const cr = rng(3); for (let i = 0; i < 26; i++) { const c = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + cr() * 0.12, 0), soilB)); c.userData = { x0: R * 0.8 + cr() * 2, y0: -2.2 + cr() * 0.6, z0: -2 + Math.floor(cr() * 5), ph: cr() }; chunks.add(c); }
  const st = { floors: 1, tilt: 0, bend: 0, cables: 0, lead: 0, drill: 0, ground: 1 };
  const P_ = new THREE.Vector3(), Q_ = new THREE.Vector3();
  stages(g, st, () => {
    floors.forEach((f, i) => { f.visible = i < Math.round(NF * clamp(st.floors)) || (i === 0 && st.floors > 0.01); f.rotation.z = i >= 3 ? -st.bend * 0.012 * (i - 2) : 0; });
    pivot.rotation.z = THREE.MathUtils.degToRad(st.tilt);
    cables.visible = st.cables > 0.01; lead.visible = st.lead > 0.01; showN(lead.children, st.lead); drills.visible = st.drill > 0.01;
    tower.updateMatrixWorld(true); pivot.updateMatrixWorld(true); g.updateMatrixWorld(true);
    anchors.forEach((a, i) => { const top = new THREE.Vector3(R * 0.9, FH * 4.6, a[2] * 0.25); tower.localToWorld(top); g.worldToLocal(top); const A = V([a[0], 0.8, a[2]]); const L = A.distanceTo(top); const m = cabLines[i]; m.scale.y = L * clamp(st.cables * 1.05); m.position.copy(A).lerp(top, 0.5 * clamp(st.cables * 1.05)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(A).normalize()); m.position.copy(A).add(top.clone().sub(A).multiplyScalar(0.5 * clamp(st.cables * 1.05))); });
  });
  g.update = (t) => { chunks.children.forEach(c => { const u = ((t * 0.5 + c.userData.ph) % 1); c.visible = st.drill > 0.5; c.position.set(lerp(c.userData.x0, R + 6.2, u), lerp(c.userData.y0, 0.8, u), c.userData.z0); }); drills.children.forEach((d, i) => d.rotation.y = t * 4 + i); };
  return g; }

// ---------- ROTATING BOAT LIFT (wheel turns about the z axis; upper aqueduct runs toward +x) ----------
export function falkirk(o = {}) {
  const g = new THREE.Group(); const R = 9, A = 10; // axle height A; gondolas at A±R
  const steel = M('#dfe4ea', { metalness: 0.45, roughness: 0.35 }), conc = M('#c8c2b6'), dark = M('#3a3e44'), water = new THREE.MeshStandardMaterial({ color: '#2a8ac0', emissive: '#0a3a6a', emissiveIntensity: 0.35, roughness: 0.2 });
  // supports
  const sup = new THREE.Group(); g.add(sup); for (const z of [-4.6, 4.6]) { const s = box(1.4, A + 1, 1.0, conc, 0, (A + 1) / 2, z); sup.add(s); }
  // arms (axe-shaped blades) on each side
  const wheel = new THREE.Group(); wheel.position.set(0, A, 0); g.add(wheel); const arms = new THREE.Group(); wheel.add(arms);
  const shp = new THREE.Shape(); shp.moveTo(-3.4, -R - 1.4); shp.lineTo(-0.6, -R - 1.4); shp.quadraticCurveTo(4.2, -R * 0.45, 1.2, 0); shp.quadraticCurveTo(-1.8, R * 0.45, 3.4, R + 1.4); shp.lineTo(0.6, R + 1.4); shp.quadraticCurveTo(-4.2, R * 0.45, -1.2, 0); shp.quadraticCurveTo(1.8, -R * 0.45, -3.4, -R - 1.4);
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.9, 0, Math.PI * 2); shp.holes.push(hole);
  for (const z of [-3.4, 3.4]) { const geo = new THREE.ExtrudeGeometry(shp, { depth: 0.45, bevelEnabled: false }); geo.translate(0, 0, -0.22); const m = sh(new THREE.Mesh(geo, steel)); m.position.z = z; arms.add(m); }
  arms.add(cyl(0.9, 0.9, 9.6, dark, 0, 0, 0, 16)); arms.children[arms.children.length - 1].rotation.x = Math.PI / 2;
  // gondolas stay level
  const gond = []; for (const s of [1, -1]) { const gp = new THREE.Group(); wheel.add(gp); const gg = new THREE.Group(); gp.add(gg);
    gg.add(box(6.2, 0.3, 6.0, steel, 0, -1.45, 0)); for (const z of [-2.9, 2.9]) gg.add(box(6.2, 2.8, 0.2, steel, 0, -0.2, z)); const w = box(6.0, 1.9, 5.6, water, 0, -0.5, 0); gg.add(w);
    const boat = new THREE.Group(); boat.position.set(0, 0.6, 0); gg.add(boat); boat.add(box(4.2, 0.6, 1.3, M(s > 0 ? '#c8302a' : '#2a6a3a'), 0, 0, 0)); boat.add(box(2.2, 0.6, 1.1, M('#f2f2e8'), -0.3, 0.55, 0)); gg.userData.boat = boat;
    gond.push({ gp, gg, s }); }
  // upper aqueduct to +x at y = A+R-1 and lower basin
  const aq = new THREE.Group(); g.add(aq); const yU = A + R - 1.65; aq.add(box(26, 0.6, 6.4, conc, 3 + 13, yU - 0.3, 0)); for (const z of [-3.1, 3.1]) aq.add(box(26, 1.8, 0.3, conc, 16, yU + 0.6, z)); aq.add(box(26, 1.4, 5.8, water, 16, yU + 0.4, 0)); for (let x = 14; x < 30; x += 5) aq.add(box(1.0, yU, 1.0, conc, x, yU / 2 - 0.6, 0));
  const hillU = box(20, yU + 2, 30, M('#5f9a3e'), 38, (yU + 2) / 2 - 1.6, 0); aq.add(hillU);
  const basin = new THREE.Group(); g.add(basin); basin.add(box(26, 0.6, 30, water, 0, 0.3, 0)); for (const x of [-13, 13]) basin.add(box(0.6, 1.4, 30, conc, x, 0.7, 0));
  const lifts = [0, 0];
  const st = { arms: 1, tanks: 1, boats: 0, turn: 0, aq: 1, basin: 1, glow: 0 };
  stages(g, st, () => {
    arms.visible = st.arms > 0.01; arms.scale.set(1, Math.max(0.001, ease.out(clamp(st.arms))), 1);
    wheel.rotation.z = Math.PI * ease.inOut(clamp(st.turn));
    gond.forEach(({ gp, gg, s }, i) => { gp.position.set(0, s * R, 0); gg.rotation.z = -wheel.rotation.z; gg.visible = st.tanks > 0.01; gg.scale.setScalar(Math.max(0.001, ease.outBack(clamp(st.tanks)))); gg.userData.boat.visible = st.boats > 0.01; gg.userData.boat.position.x = lerp(i === 0 ? 8 : -8, 0, ease.out(clamp(st.boats))); });
    aq.visible = st.aq > 0.01; basin.visible = st.basin > 0.01; water.emissiveIntensity = 0.35 + 0.6 * st.glow;
  });
  return g; }

// ---------- SAIL SHELLS cut from one sphere (opera house on a podium) ----------
const shellGeo = (Rs, latMax, lonW, rows = 14) => { // spherical triangle: latitude 0..latMax, longitude width shrinking to 0 at the top
  const pos = []; const P = (lat, lon) => [Rs * Math.cos(lat) * Math.sin(lon), Rs * Math.sin(lat), Rs * Math.cos(lat) * Math.cos(lon) - Rs];
  for (let i = 0; i < rows; i++) { const a0 = latMax * i / rows, a1 = latMax * (i + 1) / rows, w0 = lonW * (1 - i / rows), w1 = lonW * (1 - (i + 1) / rows); const cols = 10;
    for (let j = 0; j < cols; j++) { const l00 = -w0 + 2 * w0 * j / cols, l01 = -w0 + 2 * w0 * (j + 1) / cols, l10 = -w1 + 2 * w1 * j / cols, l11 = -w1 + 2 * w1 * (j + 1) / cols;
      pos.push(...P(a0, l00), ...P(a0, l01), ...P(a1, l11), ...P(a0, l00), ...P(a1, l11), ...P(a1, l10)); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); return geo; };
export function opera(o = {}) {
  const g = new THREE.Group(); const Rs = 14;
  const podium = new THREE.Group(); g.add(podium); podium.add(box(34, 3, 16, M('#b89a7a'), 0, 1.5, 0)); for (let i = 0; i < 6; i++) podium.add(box(10, 0.5, 1, M('#c8ab8a'), -8, 0.25 + i * 0.5, 9.5 - i * 0.6 + 3));
  const tileTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 3 ? '#fbf8ef' : '#e6dcc4'; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); } }); tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(6, 6);
  const tileM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: tileTex, roughness: 0.35, metalness: 0.05, side: THREE.DoubleSide, transparent: true, emissive: '#fff4e0', emissiveIntensity: 0.18 });
  const ribM = M('#d8d0c0'); const wireM = new THREE.MeshBasicMaterial({ color: '#ff5a3a', wireframe: true });
  const shells = []; const ribs = [];
  // two rows (halls) of sails, each a set of shells of decreasing size, leaning toward -x
  const defs = []; for (const [zr, sc0] of [[-3.6, 1.0], [3.6, 0.85]]) for (let k = 0; k < 4; k++) defs.push({ x: 12 - k * 7, z: zr * 1.2, s: 1.4 * sc0 * (1 - k * 0.17), lat: 0.66 - k * 0.04, w: 0.28 });
  defs.forEach((d, idx) => { const sg = new THREE.Group(); sg.position.set(d.x, 3, d.z); sg.rotation.y = -Math.PI / 2; sg.scale.setScalar(d.s); g.add(sg);
    const m = sh(new THREE.Mesh(shellGeo(Rs, d.lat, d.w), tileM)); sg.add(m); const wire = new THREE.Mesh(shellGeo(Rs, d.lat * (0.8 + (idx % 3) * 0.15), d.w * (0.7 + (idx % 2) * 0.5), 6), wireM); sg.add(wire);
    const rr = []; for (let j = 0; j <= 8; j++) { const lon = -d.w + 2 * d.w * j / 8; const pts = []; for (let i = 0; i <= 12; i++) { const lat = d.lat * (1 - Math.abs(lon) / d.w) * i / 12 * 0.999 + 0.0001; const L = d.lat * i / 12; const w = d.w * (1 - i / 12); if (Math.abs(lon) > w + 1e-6 && i > 0) break; pts.push(new THREE.Vector3(Rs * Math.cos(L) * Math.sin(lon), Rs * Math.sin(L), Rs * Math.cos(L) * Math.cos(lon) - Rs + 0.05)); } if (pts.length < 2) continue; const t = sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.13, 5), ribM)); sg.add(t); rr.push(t); }
    shells.push({ sg, m, wire, rr }); ribs.push(...rr); });
  // big ghost sphere + highlighted slices
  const sphere = new THREE.Group(); sphere.position.set(...(o.sphereAt || [0, 18, 0])); g.add(sphere); const sm = new THREE.Mesh(new THREE.SphereGeometry(Rs * 0.5, 32, 20), new THREE.MeshStandardMaterial({ color: '#9ad0ff', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); sphere.add(sm); const swire = new THREE.Mesh(new THREE.SphereGeometry(Rs * 0.5 + 0.02, 24, 14), new THREE.MeshBasicMaterial({ color: '#cfe8ff', wireframe: true, transparent: true, opacity: 0.35 })); sphere.add(swire);
  const slices = []; for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(shellGeo(Rs * 0.5 + 0.06, 0.62, 0.26, 8), new THREE.MeshStandardMaterial({ color: ['#ffd23f', '#ff8a3a', '#3fd0ff', '#5aff8a', '#ff5ad0', '#ffffff'][k], side: THREE.DoubleSide, emissive: '#3a2a00', emissiveIntensity: 0.4 })); s.position.z = Rs * 0.5 + 0.06; const pv = new THREE.Group(); pv.add(s); pv.rotation.y = k * Math.PI / 3; pv.rotation.x = -0.3; sphere.add(pv); slices.push({ pv, s, k }); }
  const st = { podium: 1, wire: 0, sphere: 0, slice: 0, peel: 0, ribs: 1, tiles: 1, glow: 0 };
  stages(g, st, () => {
    podium.visible = st.podium > 0.01;
    shells.forEach(({ m, wire }) => { wire.visible = st.wire > 0.01; m.visible = st.tiles > 0.01; }); tileM.opacity = clamp(st.tiles); tileM.depthWrite = st.tiles > 0.9;
    showN(ribs, st.ribs); sphere.visible = st.sphere > 0.01; sphere.scale.setScalar(Math.max(0.001, ease.outBack(clamp(st.sphere))));
    slices.forEach(({ pv, s, k }) => { s.visible = st.slice * 6 > k; s.position.z = Rs * 0.5 + 0.06 + 6 * ease.inOut(clamp(st.peel)); });
    tileM.emissive.set(st.glow > 0.01 ? '#ffc890' : '#fff4e0'); tileM.emissiveIntensity = 0.18 + 0.3 * st.glow;
  });
  return g; }

// ---------- GOTHIC CATHEDRAL (nave along x, length L, width 2*Wd) ----------
export function cathedral(o = {}) {
  const g = new THREE.Group(); const L = 26, Wd = 4.2, H = 11, bay = 3.25, NB = 8;
  const stone = M('#d8ccb2'), stoneD = M('#b8aa90'), roofM = M('#5a6a7a');
  const glassTex = canvasTex(64, 128, (x, w, h) => { const cols = ['#d0302a', '#2a4ad0', '#e8b020', '#2a9a4a', '#8a3ad0', '#2ab0d0']; const r = rng(9); for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) { x.fillStyle = cols[Math.floor(r() * 6)]; x.fillRect(i * 8, j * 8, 8, 8); } x.strokeStyle = '#1a1a1a'; x.lineWidth = 1.5; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 8, 0); x.lineTo(i * 8, h); x.stroke(); } for (let j = 0; j <= 16; j++) { x.beginPath(); x.moveTo(0, j * 8); x.lineTo(w, j * 8); x.stroke(); } });
  const glassM = new THREE.MeshStandardMaterial({ map: glassTex, emissive: '#ffffff', emissiveMap: glassTex, emissiveIntensity: 0.9, roughness: 0.4, side: THREE.DoubleSide });
  const wallL = new THREE.Group(), wallR = new THREE.Group(); const walls = [wallL, wallR]; const panels = [], glass = [], arcs = [];
  [[wallL, -1], [wallR, 1]].forEach(([wg, s]) => { const pv = new THREE.Group(); pv.position.z = s * Wd; g.add(pv); pv.add(wg); wg.userData.s = s;
    for (let i = 0; i <= NB; i++) wg.add(box(0.8, H, 0.8, stoneD, -L / 2 + i * bay, H / 2, 0));
    for (let i = 0; i < NB; i++) { const x = -L / 2 + (i + 0.5) * bay; const p = box(bay - 0.8, H - 1, 0.5, stone, x, (H - 1) / 2, 0); wg.add(p); panels.push(p); const gl = new THREE.Mesh(new THREE.PlaneGeometry(bay - 1.2, H - 2.6), glassM); gl.position.set(x, (H - 1.6) / 2 + 0.6, 0); wg.add(gl); glass.push(gl);
      const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; const a = u * Math.PI; const xx = Math.cos(a) * (bay - 0.9) / 2; const yy = Math.sin(a) * 2.6 * (1 - 0.35 * Math.pow(Math.cos(a), 2)) + Math.pow(Math.sin(a), 6) * 0.9; pts.push(new THREE.Vector3(x + xx, H - 3.4 + yy, s * 0.3)); } const ar = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.14, 5), stoneD); wg.add(ar); arcs.push(ar); }
    wg.add(box(L + 0.8, 0.8, 1.0, stoneD, 0, H + 0.4, 0)); });
  // roof
  const roof = new THREE.Group(); g.add(roof); const rs = new THREE.Shape(); rs.moveTo(-Wd - 0.8, 0); rs.lineTo(0, 5.4); rs.lineTo(Wd + 0.8, 0); rs.lineTo(-Wd - 0.8, 0); const rg = new THREE.ExtrudeGeometry(rs, { depth: L + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(L + 0.6) / 2); const rm = sh(new THREE.Mesh(rg, roofM)); rm.rotation.y = Math.PI / 2; rm.position.y = H + 0.8; roof.add(rm); const spire = cyl(0.05, 0.6, 7, roofM, 0, H + 8.5, 0, 8); roof.add(spire);
  // vault ribs inside (diagonal pointed ribs per bay)
  const vault = new THREE.Group(); g.add(vault); for (let i = 0; i < NB; i++) { const x0 = -L / 2 + i * bay, x1 = x0 + bay; for (const [a, b] of [[[x0, -Wd], [x1, Wd]], [[x0, Wd], [x1, -Wd]], [[x0, -Wd], [x0, Wd]]]) { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new THREE.Vector3(lerp(a[0], b[0], u), H - 0.6 + Math.sin(u * Math.PI) * 2.6, lerp(a[1], b[1], u))); } vault.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.16, 5), M('#efe4cc', { emissive: '#4a3a10', emissiveIntensity: 0.0 }))); } }
  // flying buttresses: outer piers + sloping arms to the wall top
  const butt = []; for (const s of [-1, 1]) for (let i = 0; i <= NB; i++) { const x = -L / 2 + i * bay; const b = new THREE.Group(); g.add(b); b.add(box(1.0, H * 0.75, 1.4, stoneD, x, H * 0.375, s * (Wd + 4.2))); b.add(cyl(0.05, 0.4, 2.2, stoneD, x, H * 0.75 + 1.1, s * (Wd + 4.2), 6));
    const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(new THREE.Vector3(x, lerp(H * 0.7, H - 1.0, u) + Math.sin(u * Math.PI) * 0.8, s * lerp(Wd + 3.8, Wd + 0.4, u))); } b.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.32, 5), stoneD)); butt.push(b); }
  // west front towers (at -x end)
  const towers = new THREE.Group(); g.add(towers); for (const z of [-Wd - 0.6, Wd + 0.6]) { towers.add(box(4.4, H + 9, 4.4, stone, -L / 2 - 2.6, (H + 9) / 2, z)); for (let k = 0; k < 3; k++) towers.add(box(4.6, 0.4, 4.6, stoneD, -L / 2 - 2.6, 6 + k * 6, z)); towers.add(box(0.2, 4, 1.6, M('#2a3040'), -L / 2 - 4.82, H + 3, z)); }
  towers.add(box(1.2, H + 2, 2 * Wd - 0.6, stone, -L / 2 - 1.0, (H + 2) / 2, 0)); const rose = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), glassM); rose.rotation.y = -Math.PI / 2; rose.position.set(-L / 2 - 1.65, H - 1, 0); towers.add(rose);
  // pushing-out arrows
  const arrows = new THREE.Group(); g.add(arrows); for (const s of [-1, 1]) for (const x of [-8, 0, 8]) { const a = new THREE.Group(); const sm = new THREE.MeshBasicMaterial({ color: '#ff5a3a' }); const st_ = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 8), sm); st_.position.y = 1.1; a.add(st_); const hd = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 10), sm); hd.position.y = 2.5; a.add(hd); a.position.set(x, H + 0.2, s * (Wd + 0.4)); a.rotation.x = s * Math.PI / 2; arrows.add(a); }
  // light pools on the floor
  const pools = new THREE.Group(); g.add(pools); const pr = rng(2); for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.CircleGeometry(1.1 + pr(), 16), new THREE.MeshBasicMaterial({ color: ['#ff5a5a', '#5a7aff', '#ffd23f', '#5aff8a', '#c05aff'][i % 5], transparent: true, opacity: 0.35, depthWrite: false })); c.rotation.x = -Math.PI / 2; c.position.set(-L / 2 + 1.6 + (i % 8) * bay, 0.06, (i < 8 ? -1 : 1) * (1.4 + pr())); pools.add(c); }
  const floor = box(L + 1, 0.1, 2 * Wd, M('#9a8e78'), 0, 0.05, 0); g.add(floor);
  const st = { walls: 1, roof: 1, push: 0, arches: 0, vault: 0, butt: 0, windows: 0, towers: 0, arrows: 0, light: 0 };
  stages(g, st, () => {
    walls.forEach(w => { w.visible = st.walls > 0.01; w.scale.y = Math.max(0.001, ease.out(clamp(st.walls))); w.parent.rotation.x = w.userData.s * -0.16 * Math.sin(clamp(st.push) * Math.PI * 0.5); });
    roof.visible = st.roof > 0.01; roof.position.y = st.walls >= 1 ? 0 : -50; arrows.visible = st.arrows > 0.01; arcs.forEach(a => a.visible = st.arches > 0.01);
    vault.visible = st.vault > 0.01; showN(vault.children, st.vault); butt.forEach((b, i) => { b.visible = st.butt * butt.length > (i % (NB + 1)) * 2 * 0 + i * 0.999; }); showN(butt, st.butt);
    panels.forEach(p => p.visible = st.windows < 0.5); glass.forEach(gl => gl.visible = st.windows >= 0.5); glassM.emissiveIntensity = 0.5 + 0.9 * clamp(st.light);
    towers.visible = st.towers > 0.01; towers.scale.y = Math.max(0.001, ease.out(clamp(st.towers))); pools.visible = st.light > 0.01; pools.children.forEach(c => c.material.opacity = 0.4 * clamp(st.light));
  });
  return g; }

// ---------- AMPHITHEATRE (ellipse a x b; 3 tiers of arches) ----------
export function colosseum(o = {}) {
  const g = new THREE.Group(); const a = 16, b = 12.5, TH = 3.4, NBAY = 40;
  const trav = M('#d8c49a'), travD = M('#b8a27a'), conc = M('#9a8a72'), sand = M('#e2cc98');
  const ell = (t, s = 1) => [a * s * Math.cos(t), b * s * Math.sin(t)];
  const tiers = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; tiers.forEach(t => g.add(t)); const gates = [];
  for (let k = 0; k < 3; k++) for (let i = 0; i < NBAY; i++) { const t0 = i / NBAY * Math.PI * 2, t1 = (i + 1) / NBAY * Math.PI * 2, tm = (t0 + t1) / 2; const [x0, z0] = ell(t0), [x1, z1] = ell(t1), [xm, zm] = ell(tm);
    const y0 = k * TH; const ang = Math.atan2(z1 - z0, x1 - x0); const bw = Math.hypot(x1 - x0, z1 - z0);
    const pier = box(0.7, TH, 1.6, trav, x0, y0 + TH / 2, z0); pier.rotation.y = -ang; tiers[k].add(pier);
    const arc = new THREE.Mesh(new THREE.TorusGeometry((bw - 0.7) / 2, 0.28, 5, 10, Math.PI), trav); arc.position.set(xm, y0 + TH * 0.62, zm); arc.rotation.y = -ang; tiers[k].add(arc);
    const cap = box(bw, TH * 0.18, 1.6, travD, xm, y0 + TH * 0.93, zm); cap.rotation.y = -ang; tiers[k].add(cap);
    if (k === 0) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.9, TH * 0.6), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.0, side: THREE.DoubleSide })); gl.position.set(xm * 1.0, TH * 0.33, zm * 1.0); gl.rotation.y = -ang; tiers[0].add(gl); gates.push(gl); } }
  const attic = new THREE.Group(); g.add(attic); const atticGeo = new THREE.CylinderGeometry(b + 0.02, b + 0.02, 2.2, 64, 1, true); const at = sh(new THREE.Mesh(atticGeo, new THREE.MeshStandardMaterial({ color: '#d0bc92', side: THREE.DoubleSide, flatShading: true }))); at.scale.x = a / b; at.position.y = 3 * TH + 1.1; attic.add(at);
  // inner radial concrete walls + sloping seats
  const inner = new THREE.Group(); g.add(inner); for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2; const [x0, z0] = ell(t, 0.98), [x1, z1] = ell(t, 0.62); inner.add(beam([x0, 0, z0], [x1, 0, z1], 0.5, conc)); const w = beam([x0, TH * 1.5, z0], [x1, TH * 0.3, z1], 0.5, conc); w.scale.x = 1; inner.add(w); }
  const seats = new THREE.Group(); g.add(seats); const prof = []; const N = 10; for (let j = 0; j <= N; j++) { const r = lerp(0.62, 0.97, j / N) * b, y = lerp(0.9, 3 * TH - 0.2, j / N); prof.push(new THREE.Vector2(r, y)); prof.push(new THREE.Vector2(r + (0.35 * b) / N, y)); } const sg = new THREE.LatheGeometry(prof, 64); const sm = sh(new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: '#cbb78f', flatShading: true, side: THREE.DoubleSide }))); sm.scale.x = a / b; seats.add(sm);
  const podium = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * b, 0.62 * b, 1.0, 64, 1, true), M('#b8a27a', { side: THREE.DoubleSide })); podium.scale.x = a / b; podium.position.y = 0.5; seats.add(podium);
  // arena floor (removable) and the hypogeum below it
  const floorM = new THREE.Mesh(new THREE.CircleGeometry(0.62 * b, 48), sand); floorM.rotation.x = -Math.PI / 2; floorM.scale.x = a / b; floorM.position.y = 0.3; g.add(floorM);
  const hypo = new THREE.Group(); g.add(hypo); const hm = M('#8a7a62'); for (let i = -3; i <= 3; i++) hypo.add(box(0.4, 2.4, 2 * 0.55 * b * Math.sqrt(1 - Math.pow(i / 4.2, 2)), hm, i * 2.4, -0.9, 0)); hypo.add(box(2 * 0.6 * a, 0.3, 2 * 0.58 * b, M('#5a4e40'), 0, -2.1, 0)); hypo.add(box(2 * 0.58 * a, 2.4, 0.4, hm, 0, -0.9, 0));
  const lifts = []; for (let i = -2; i <= 2; i++) for (const z of [-3.5, 3.5]) { const l = new THREE.Group(); l.position.set(i * 2.4 + 1.2, -1.8, z); l.add(box(1.4, 0.15, 1.4, M('#8a5a2a'), 0, 0, 0)); l.add(box(1.2, 1.0, 1.2, M('#6a4a22', { transparent: true, opacity: 0.6 }), 0, 0.6, 0)); const rope = cyl(0.03, 0.03, 6, M('#d8c8a0'), 0.6, 3, 0.6, 4); l.add(rope); hypo.add(l); lifts.push(l); }
  // velarium: cloth sectors pulled in from the top ring
  const vel = new THREE.Group(); g.add(vel); const vm = new THREE.MeshStandardMaterial({ color: '#f2e6cc', side: THREE.DoubleSide, roughness: 0.9 }); const sectors = []; const NS = 24; for (let i = 0; i < NS; i++) { const t0 = i / NS * Math.PI * 2, t1 = (i + 0.85) / NS * Math.PI * 2; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(geo, vm); m.userData = { t0, t1 }; vel.add(m); sectors.push(m); }
  for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2; const [x, z] = ell(t, 1.0); vel.add(cyl(0.06, 0.06, 2.4, M('#7a5a3a'), x, 3 * TH + 3.2, z, 4)); }
  // demo arch (single big arch with load arrows), at o.demoAt
  const demo = new THREE.Group(); demo.position.set(...(o.demoAt || [0, 0, 22])); g.add(demo); for (let i = 0; i < 13; i++) { const t = i / 12 * Math.PI; const vb = box(0.9, 0.7, 1.4, trav, Math.cos(t) * 3.2, 3 + Math.sin(t) * 3.2, 0); vb.rotation.z = t - Math.PI / 2; demo.add(vb); } demo.add(box(1.4, 3, 1.6, trav, -3.4, 1.5, 0)); demo.add(box(1.4, 3, 1.6, trav, 3.4, 1.5, 0));
  const flow = []; const fm = new THREE.MeshBasicMaterial({ color: '#ff8a3a' }); for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), fm); demo.add(d); flow.push(d); }
  const st = { tier1: 1, tier2: 1, tier3: 1, inner: 1, seats: 1, gates: 0, hypo: 0, lifts: 0, vel: 0, demo: 0, attic: 1 };
  stages(g, st, () => {
    [st.tier1, st.tier2, st.tier3].forEach((v, k) => { tiers[k].visible = v > 0.01; showN(tiers[k].children.filter(c => !gates.includes(c)), 1); const ch = tiers[k].children; const n = Math.round(ch.length * clamp(v)); ch.forEach((c, i) => c.visible = i < n); });
    attic.visible = st.attic > 0.5 && st.tier3 > 0.98; inner.visible = st.inner > 0.01; showN(inner.children, st.inner); seats.visible = st.seats > 0.01; sm.scale.y = Math.max(0.001, ease.out(clamp(st.seats)));
    gates.forEach(gl => gl.material.opacity = 0.75 * clamp(st.gates)); floorM.visible = st.hypo < 0.5; hypo.visible = st.hypo > 0.01;
    demo.visible = st.demo > 0.01;
    sectors.forEach(m => { const k = clamp(st.vel); const p = m.geometry.attributes.position; const [x0, z0] = ell(m.userData.t0, 1.0), [x1, z1] = ell(m.userData.t1, 1.0); const s = lerp(1.0, 0.45, k); const [x2, z2] = ell(m.userData.t1, s), [x3, z3] = ell(m.userData.t0, s); const Y = 3 * TH + 4.2, Y2 = Y - 1.2 * k; p.setXYZ(0, x0, Y, z0); p.setXYZ(1, x1, Y, z1); p.setXYZ(2, x2, Y2, z2); p.setXYZ(3, x3, Y2, z3); p.needsUpdate = true; m.geometry.computeVertexNormals(); m.visible = k > 0.01; }); vel.visible = st.vel > 0.01;
  });
  g.update = (t) => { lifts.forEach((l, i) => { l.position.y = st.lifts ? -1.8 + 2.1 * (0.5 - 0.5 * Math.cos(t * 1.2 + i * 0.9)) : -1.8; }); flow.forEach((d, i) => { const u = ((t * 0.35 + i / flow.length) % 1); const tt = u < 0.5 ? Math.PI / 2 + (u / 0.5) * Math.PI / 2 * (i % 2 ? 1 : -1) : Math.PI / 2 + (i % 2 ? 1 : -1) * Math.PI / 2; const down = u < 0.5 ? 0 : (u - 0.5) / 0.5 * 3; const sx = Math.cos(tt) * 3.2; d.position.set(u < 0.5 ? sx : (i % 2 ? -3.4 : 3.4), u < 0.5 ? 3 + Math.sin(tt) * 3.2 + 0.6 : 3 - down, 0.9); d.visible = st.demo > 0.5; }); };
  return g; }

// ---------- SPACE STATION (truss along x, modules along z) ----------
export function iss(o = {}) {
  const g = new THREE.Group();
  const white = M('#e8ecf0', { metalness: 0.3, roughness: 0.45 }), gold = M('#d8b050', { metalness: 0.6, roughness: 0.35 }), truss = M('#b8bcc4', { metalness: 0.5 });
  const panelTex = canvasTex(64, 256, (x, w, h) => { x.fillStyle = '#1a2a6a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6a8ad8'; x.lineWidth = 1; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 8, 0); x.lineTo(i * 8, h); x.stroke(); } for (let j = 0; j <= 32; j++) { x.beginPath(); x.moveTo(0, j * 8); x.lineTo(w, j * 8); x.stroke(); } });
  const panelM = new THREE.MeshStandardMaterial({ map: panelTex, metalness: 0.6, roughness: 0.3, emissive: '#0a1a4a', side: THREE.DoubleSide });
  const mod = (len, r, m = white) => { const c = new THREE.Group(); const b = cyl(r, r, len, m, 0, 0, 0, 16); b.rotation.x = Math.PI / 2; c.add(b); for (const z of [-len / 2, len / 2]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 4, 16), truss); ring.position.z = z; c.add(ring); } return c; };
  const modules = []; const defs = [[0, 0, 0, 3.4, 0.9], [0, 0, -3.6, 2.2, 0.85], [0, 0, 3.8, 3.6, 0.9], [0, 0, -6.6, 3.4, 0.85], [0, 0, 7.4, 3.0, 0.8], [1.9, 0, -3.6, 2.4, 0.8], [-1.9, 0, -3.6, 2.6, 0.8], [0, 0, -9.6, 2.4, 0.8]];
  defs.forEach(([x, y, z, len, r], i) => { const m = mod(len, r); m.position.set(x, y, z); if (i >= 5 && i <= 6) m.rotation.y = Math.PI / 2; g.add(m); modules.push(m); });
  // small solar wings on the first module
  const w0 = new THREE.Group(); modules[0].add(w0); for (const s of [-1, 1]) w0.add(box(3, 0.05, 1.1, panelM, s * 2.4, 0, 0));
  // main truss
  const trussG = new THREE.Group(); trussG.position.set(0, 1.6, -3.6); g.add(trussG); for (let x = -15; x < 15; x += 1.2) { for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]]) trussG.add(box(1.22, 0.08, 0.08, truss, x + 0.6, a, b)); trussG.add(beam([x, -0.45, -0.45], [x + 1.2, 0.45, 0.45], 0.05, truss)); }
  trussG.add(beam([0, -1.6, 0], [0, 0, 0], 0.4, truss));
  // big solar wings at the truss ends (unfold along ±z)
  const wings = []; for (const x of [-13.5, -11, 11, 13.5]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(x, 0, 0); trussG.add(w); const p = box(2.0, 0.05, 9, panelM, 0, 0, s * 4.8); w.add(p); w.add(box(0.12, 0.12, 9.6, gold, 0, 0.05, s * 4.8)); wings.push({ w, s }); }
  const rads = []; for (const x of [-6, 6]) { const r = new THREE.Group(); r.position.set(x, 0, 0); trussG.add(r); for (let k = 0; k < 3; k++) r.add(box(1.6, 0.05, 2.0, M('#f4f4f4', { emissive: '#ff6a3a', emissiveIntensity: 0 }), 0, -0.6 - k * 0.0, 1.2 + k * 2.1)); rads.push(r); }
  const heat = new THREE.Group(); g.add(heat); const hr = rng(4); for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: '#ff7a3a', transparent: true, opacity: 0.8 })); d.userData = { x: (hr() < 0.5 ? -6 : 6) + (hr() - 0.5) * 1.4, z: -3.6 + 1.2 + hr() * 6, ph: hr() }; heat.add(d); }
  const lights = []; modules.forEach(m => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff2a8' })); l.position.set(0, 0.92, 0); m.add(l); lights.push(l); });
  const st = { m1: 1, dock: 1, more: 1, truss: 1, solar: 1, rads: 1, heat: 0, lights: 0 };
  stages(g, st, () => {
    modules[0].visible = st.m1 > 0.01; modules[1].visible = st.dock > 0.001; modules[1].position.z = -3.6 - 9 * (1 - ease.out(clamp(st.dock)));
    for (let i = 2; i < modules.length; i++) modules[i].visible = st.more * (modules.length - 2) > i - 2 + 0.01;
    w0.visible = st.truss < 0.5; trussG.visible = st.truss > 0.01; trussG.scale.x = Math.max(0.001, ease.out(clamp(st.truss)));
    wings.forEach(({ w, s }) => { w.visible = st.solar > 0.01; w.scale.z = Math.max(0.001, ease.inOut(clamp(st.solar))); }); rads.forEach(r => r.visible = st.rads > 0.01);
    lights.forEach(l => l.visible = st.lights > 0.5); heat.visible = st.heat > 0.01;
  });
  g.update = (t) => { heat.children.forEach(d => { const u = (t * 0.5 + d.userData.ph) % 1; d.position.set(d.userData.x, 1.0 - u * 6, d.userData.z); d.material.opacity = 0.8 * (1 - u) * clamp(st.heat); }); };
  return g; }

// ---------- CABLE-STAYED VIADUCT (deck along x at y=D over a valley; plateaus beyond ±L) ----------
export function millau(o = {}) {
  const g = new THREE.Group(); const L = 24, D = 14, NP = 7, sp = 2 * L / (NP + 1);
  const conc = M('#d8d4cc'), deckM = M('#e8ecef'), road = M('#3a3c40'), mast = M('#f2f2f2'), cab = M('#e8e8e8'), plateau = M('#7a9a4a'), rock = M('#a8906a');
  const land = new THREE.Group(); g.add(land); for (const s of [-1, 1]) { land.add(box(30, D + 2, 40, rock, s * (L + 15), (D + 2) / 2 - 2, 0)); land.add(box(30, 0.4, 40, plateau, s * (L + 15), D, 0)); }
  land.add(box(2 * L + 2, 0.4, 40, M('#6a8a42'), 0, -0.2, 0));
  const piers = []; for (let i = 1; i <= NP; i++) { const x = -L + i * sp; const p = new THREE.Group(); p.position.x = x; g.add(p); const h = D - 0.6; p.add(box(1.8, h * 0.7, 2.6, conc, 0, h * 0.35, 0)); for (const z of [-0.8, 0.8]) p.add(box(1.3, h * 0.32, 0.8, conc, 0, h * 0.7 + h * 0.15, z)); piers.push(p); }
  const temps = []; for (let i = 0; i <= NP; i++) { const x = -L + (i + 0.5) * sp; const t = new THREE.Group(); t.position.x = x; g.add(t); for (const [a, b] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) t.add(box(0.15, D - 0.6, 0.15, M('#d0a020'), a, (D - 0.6) / 2, b)); for (let y = 1; y < D; y += 1.6) t.add(box(1.3, 0.1, 1.3, M('#d0a020'), 0, y, 0)); temps.push(t); }
  // deck halves pushed from each side
  const halves = []; for (const s of [-1, 1]) { const hg = new THREE.Group(); g.add(hg); const len = L + 2; const dk = new THREE.Group(); hg.add(dk); dk.add(box(len, 0.6, 3.4, deckM, 0, 0, 0)); dk.add(box(len, 0.05, 3.0, road, 0, 0.32, 0)); dk.add(box(len * 0.6, 0.03, 0.08, M('#f2f2e8'), 0, 0.36, 0)); const nose = box(3, 0.4, 1.6, M('#d0a020'), -s * (len / 2 + 1.5), 0.1, 0); dk.add(nose); hg.userData = { s, len, nose }; halves.push(hg); }
  const screens = new THREE.Group(); g.add(screens); for (const z of [-1.75, 1.75]) { const sc = new THREE.Mesh(new THREE.PlaneGeometry(2 * L + 4, 0.9), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.45, side: THREE.DoubleSide })); sc.position.set(0, D + 0.75, z); screens.add(sc); }
  const masts = [], fans = []; piers.forEach((p) => { const m = new THREE.Group(); m.position.set(p.position.x, D + 0.3, 0); g.add(m); m.add(beam([0, 0, -0.9], [0, 6.6, 0], 0.4, mast)); m.add(beam([0, 0, 0.9], [0, 6.6, 0], 0.4, mast)); m.add(box(0.45, 2.6, 0.45, mast, 0, 7.6, 0)); masts.push(m);
    const f = new THREE.Group(); f.position.copy(m.position); g.add(f); for (let k = 1; k <= 11; k++) for (const s of [-1, 1]) { const top = [0, 5.2 + k * 0.3, 0], bot = [s * (k * 0.55 + 0.4), 0.1, 0]; f.add(beam(top, bot, 0.05, cab, true)); } fans.push(f); });
  const jacks = []; piers.forEach(p => { const j = box(0.9, 0.5, 2.6, M('#e8a020', { emissive: '#6a3a00' }), p.position.x, D - 0.35, 0); g.add(j); jacks.push(j); });
  const cars = []; const cr = rng(5); for (let i = 0; i < 10; i++) { const c = new THREE.Group(); c.add(box(0.9, 0.35, 0.5, M(['#e04a3a', '#f2c23a', '#3a7ae0', '#f2f2f2', '#2ab07a'][i % 5]), 0, 0.2, 0)); c.add(box(0.5, 0.25, 0.45, M('#cfe8ff'), -0.05, 0.45, 0)); c.userData = { lane: i % 2 ? 0.7 : -0.7, dir: i % 2 ? -1 : 1, off: cr() * 60 }; c.position.y = D + 0.35; g.add(c); cars.push(c); }
  const st = { piers: 1, temps: 0, launch: 1, jacks: 0, masts: 1, cables: 1, screens: 1, cars: 0 };
  stages(g, st, () => {
    piers.forEach((p, i) => { const k = clamp(st.piers * 1.4 - Math.abs(i - 3) * 0.1); p.visible = k > 0.01; p.scale.y = Math.max(0.001, ease.out(k)); });
    temps.forEach(t => t.visible = st.temps > 0.01); jacks.forEach(j => j.visible = st.jacks > 0.01);
    halves.forEach(h => { const { s, len, nose } = h.userData; const k = clamp(st.launch); h.position.set(s * (L + 1 + len / 2 - k * len), D, 0); nose.visible = k < 0.98; h.visible = true; });
    masts.forEach((m, i) => { const k = clamp(st.masts * 1.2 - i * 0.03); m.visible = k > 0.01; m.scale.y = Math.max(0.001, ease.out(k)); }); fans.forEach(f => { f.visible = st.cables > 0.01; showN(f.children, st.cables); });
    screens.visible = st.screens > 0.01; cars.forEach(c => c.visible = st.cars > 0.01);
  });
  g.update = (t) => { cars.forEach(c => { const u = c.userData; c.position.x = ((u.off + t * 4 * u.dir) % 80 + 80) % 80 - 40; c.position.z = u.lane; c.rotation.y = u.dir > 0 ? 0 : Math.PI; }); jacks.forEach((j, i) => j.scale.y = st.jacks ? 1 + 0.25 * Math.sin(t * 6 + i) : 1); };
  return g; }

// copper-sheet workshop / plain props reused across reels
export function rocketup(o = {}) { // simple rocket lifting a module, flame and smoke
  const g = new THREE.Group(); const white = M('#f2f2f2'), dark = M('#2a2a2a');
  const r = new THREE.Group(); g.add(r); r.add(cyl(0.8, 0.8, 9, white, 0, 4.5, 0, 16)); r.add(cyl(0.0, 0.8, 2.2, white, 0, 10.1, 0, 16)); for (let i = 0; i < 4; i++) { const f = box(0.1, 2, 1.2, dark, Math.cos(i * Math.PI / 2) * 0.9, 1, Math.sin(i * Math.PI / 2) * 0.9); f.rotation.y = -i * Math.PI / 2; r.add(f); }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3.4, 12), new THREE.MeshBasicMaterial({ color: '#ffb02a' })); flame.rotation.x = Math.PI; flame.position.y = -1.7; r.add(flame); const fg = W.glow('#ff9a2a', 6, 0.9); fg.position.y = -1.5; r.add(fg);
  const st = { lift: 0 }; stages(g, st, () => { r.position.y = 40 * Math.pow(Math.max(0, st.lift), 1.6); });
  g.update = (t) => { flame.scale.set(1 + 0.1 * Math.sin(t * 30), 1 + 0.2 * Math.sin(t * 23), 1); };
  return g; }

export const ENG2 = { eiffel, tbridge, liberty, pisa, falkirk, opera, cathedral, colosseum, iss, millau, rocketup };
