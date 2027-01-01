// Reusable rocket (1 unit ~ 3 m). Launch pad LP at x=-50, landing pad LZ at x=+50, sea for z>60.
// Stage 1 group: origin at its centre (14 tall). Path S1(t) = {x, y(centre), r(rotation.z)}; stage 2 rides on top until separation.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['asphalt_02', 'dirty_concrete', 'dry_ground_rocks'], mod: ['shrub_03', 'boulder_01'] });
const LP = -50, LZ = 50, H = 14, RR = 0.75, LAND = 11.2;
const S1 = (t, LS) => {
  const tL = LS[2] + 0.6, tS = LS[3] + 0.4;
  if (t >= LS[12]) return { x: LZ, y: LAND, r: 0 };
  if (t >= LS[11]) { const d = Math.max(0, t - LS[11] - 1.2); return { x: LP + 0.3 * d * d, y: 8.5 + 4 * d * d, r: -0.05 * d }; }
  if (t < tL) return { x: LP, y: 8.5, r: 0 };
  if (t < tS) { const d = t - tL; return { x: LP + 0.3 * d * d, y: 8.5 + 4 * d * d, r: -0.05 * d }; }
  const d0 = tS - tL, K = [[tS, LP + 0.3 * d0 * d0, 8.5 + 4 * d0 * d0, -0.05 * d0], [LS[5], -36, 96, 0.8], [LS[5] + 1.8, -34, 97, -1.57], [LS[6], -20, 94, -1.57], [LS[7], 10, 75, 0], [LS[8], 38, 45, 0], [LS[9], 49, 22, 0], [LS[10], 50, 14, 0], [LS[10] + 2.2, LZ, LAND, 0]];
  for (let i = 0; i < K.length - 1; i++) { const [a, x0, y0, r0] = K[i], [b, x1, y1, r1] = K[i + 1]; if (t < b) { const u = (t - a) / (b - a); return { x: lerp(x0, x1, u), y: lerp(y0, y1, u), r: lerp(r0, r1, sm(u)) }; } }
  return { x: LZ, y: LAND, r: 0 };
};
const waffle = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#3a3c40'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#8a8e94'; g.lineWidth = 6; for (let i = 0; i <= 128; i += 21) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

reel({
  env: { hdri: 'farmland_overcast', sunI: 3.0, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'dry_ground_rocks', rep: 40, radius: 330, tint: '#9a8a70' },
  build(W) {
    const r = rngf(146), conc = W.pbr('dirty_concrete', { rep: 4, tint: '#c8c4bc' }), white = M(0xeeeeee, 0.45, 0.2), dark = M(0x1e2024, 0.5, 0.5);
    W.sea = W.add(W.pool(500, 200, '#2a5a7a', 0.97, 40)); W.sea.position.set(0, 0.08, 160); W.sea.userData.flowDir = [0.02, 0.04];
    W.add(W.box(500, 0.3, 4, W.pbr('dry_ground_rocks', { rep: 30, tint: '#c8b890' }), 0, 0.05, 59, 0.02));
    for (let i = 0; i < 30; i++) W.place(i % 3 ? 'shrub_03' : 'boulder_01', -140 + r() * 280, -20 - r() * 100, 1.5 + r() * 2, r() * 6);
    // launch pad + tower
    W.add(W.box(24, 0.4, 24, conc, LP, 0.2, 0, 0.1)); W.add(W.box(4, 1.5, 4, M(0x6a6e72, 0.6, 0.5), LP, 0.75, 0, 0.05)); W.add(W.box(6, 3, 10, conc, LP, 0.6, -9, 0.1));
    const tw = M(0xa83a2a, 0.5, 0.6); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => W.add(W.box(0.3, 30, 0.3, tw, LP - 4.5 + a, 15, b, 0.02))); for (let y = 2; y < 30; y += 3) W.add(W.box(2.3, 0.2, 2.3, tw, LP - 4.5, y, 0, 0.02)); W.add(W.box(3.4, 0.3, 0.3, tw, LP - 2.3, 20, 0, 0.02));
    // landing zone
    W.add(W.cyl(13, 13, 0.2, conc, LZ, 0.1, 0, 48)); const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 0.3, 6, 64), M(0xf0f0f0, 0.6)); ring.rotation.x = Math.PI / 2; ring.position.set(LZ, 0.22, 0); W.add(ring);
    [0.785, -0.785].forEach(a => { const b = W.box(10, 0.04, 1, M(0xe8c82a, 0.6), LZ, 0.22, 0, 0.01); b.rotation.y = a; W.add(b); });
    // stage 1
    const S = W.s1 = new THREE.Group(); W.add(S); const soot = M(0xdcdad6, 0.55, 0.2);
    S.add(W.cyl(RR, RR, H, soot, 0, 0, 0, 24)); S.add(W.cyl(RR + 0.01, RR + 0.01, 1.2, dark, 0, H / 2 - 0.6, 0, 24)); S.add(W.cyl(RR + 0.02, RR + 0.02, 0.5, dark, 0, -H / 2 + 0.3, 0, 24));
    for (let k = 0; k < 9; k++) { const a = k / 8 * 6.28, rr = k < 8 ? 0.45 : 0; const b = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 10, 1, true), M(0x3a3a3a, 0.4, 0.8)); b.position.set(Math.cos(a) * rr, -H / 2 - 0.2, Math.sin(a) * rr); S.add(b); }
    W.flame = new THREE.Mesh(new THREE.ConeGeometry(0.75, 6, 16, 1, true), glow(0xffa03a, 2.4)); W.flame.rotation.x = Math.PI; W.flame.position.y = -H / 2 - 3.4; S.add(W.flame);
    W.flameIn = new THREE.Mesh(new THREE.ConeGeometry(0.4, 3.5, 12, 1, true), glow(0xfff0c8, 3)); W.flameIn.rotation.x = Math.PI; W.flameIn.position.y = -H / 2 - 2.1; S.add(W.flameIn);
    const wt = waffle(); W.fins = [0, 1, 2, 3].map(k => { const p = new THREE.Group(); p.rotation.y = k * Math.PI / 2; p.position.y = H / 2 - 1.6; S.add(p); const h = new THREE.Group(); h.position.x = RR; p.add(h); const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 1.0), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.5, metalness: 0.7 })); f.position.y = 0.6; h.add(f); return h; });
    W.legs = [0, 1, 2, 3].map(k => { const p = new THREE.Group(); p.rotation.y = k * Math.PI / 2 + Math.PI / 4; p.position.y = -H / 2 + 0.3; S.add(p); const h = new THREE.Group(); h.position.x = RR + 0.05; p.add(h); h.add(W.box(0.25, 5, 0.35, dark, 0, 2.5, 0, 0.03)); h.add(W.box(0.5, 0.15, 0.6, dark, 0, 5, 0, 0.02)); return h; });
    S.traverse(o => { if (o.isMesh) o.castShadow = true; });
    // stage 2
    const T = W.s2 = new THREE.Group(); W.add(T); T.add(W.cyl(RR, RR, 6, white, 0, 0, 0, 24)); const fc = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.9, 0], [0.9, 1.5], [0.6, 2.8], [0, 3.6]].map(([x, y]) => new THREE.Vector2(x, y)), 24), white); fc.position.y = 3; T.add(fc);
    T.add(new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.8, 12, 1, true), M(0x3a3a3a, 0.4, 0.8)).translateY(-3.3)); W.flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 5, 12, 1, true), glow(0xffb85a, 2.2)); W.flame2.rotation.x = Math.PI; W.flame2.position.y = -6.1; T.add(W.flame2);
    T.traverse(o => { if (o.isMesh) o.castShadow = true; });
    // thrown-away stage (line 0)
    W.junk = new THREE.Group(); W.add(W.junk); W.junk.add(W.cyl(RR, RR, H, M(0xd8d6d2, 0.6, 0.2), 0, 0, 0, 20)); W.junk.add(W.cyl(RR + 0.01, RR + 0.01, 1.2, dark, 0, H / 2 - 0.6, 0, 20));
    W.splash = W.smoke(0, 1, 120, 6, 30, 0xffffff, 61); W.add(W.splash);
    W.padSmoke = W.smoke(LP, 1.5, 0, 9, 45, 0xe8e4e0, 62); W.add(W.padSmoke); W.lzSmoke = W.smoke(LZ, 1, 0, 7, 35, 0xe0dcd8, 63); W.add(W.lzSmoke);
    W.puffs = [0, 1].map(k => { const s = W.smoke(0, 0, 0, 0.8, 10, 0xffffff, 64 + k); W.add(s); return s; });
  },
  update(W, C, t) {
    const { LS } = C, p = S1(t, LS), S = W.s1; S.position.set(p.x, p.y, 0); S.rotation.z = p.r;
    const tL = LS[2] + 0.6, tS = LS[3] + 0.4, rel = t >= LS[11] && t < LS[12];
    // stage 2
    const att = t < tS || rel, T = W.s2; T.visible = t < LS[5] + 2 || rel;
    if (att) { T.position.set(p.x - 10 * Math.sin(p.r), p.y + 10 * Math.cos(p.r), 0); T.rotation.z = p.r; }
    else { const q = S1(tS - 0.001, LS), d = t - tS; T.position.set(q.x - 10 * Math.sin(q.r) + 3 * d + 0.6 * d * d, q.y + 10 * Math.cos(q.r) + 5 * d + 1.5 * d * d, 0); T.rotation.z = q.r - 0.03 * d; }
    W.flame2.visible = !att && t > tS + 0.6; W.flame2.scale.y = 0.9 + 0.1 * Math.sin(t * 37);
    // stage 1 engines
    let th = 0; if ((t > tL - 0.3 && t < tS) || (rel && t > LS[11] + 0.9)) th = 1.4; else if (t > LS[5] + 1.8 && t < LS[6] - 0.3) th = 0.8; else if (t > LS[7] + 0.5 && t < LS[8] - 0.8) th = 0.9; else if (t > LS[8] + 0.3 && t < LS[10] + 2.2) th = 0.7;
    W.flame.visible = W.flameIn.visible = th > 0; const fl = th * (0.9 + 0.1 * Math.sin(t * 41)); W.flame.scale.set(th > 1 ? 1.2 : 1, fl, th > 1 ? 1.2 : 1); W.flame.position.y = -H / 2 - 3.4 * fl; W.flameIn.scale.y = fl; W.flameIn.position.y = -H / 2 - 2.1 * fl;
    W.padSmoke.userData.update(t, (t > tL - 0.4 && t < tS + 2) || (rel && t > LS[11] + 0.8) ? 1 : 0, 2);
    W.lzSmoke.userData.update(t, t > LS[9] && t < LS[10] + 3 ? 1 : 0, 2);
    const top = new THREE.Vector3(0, H / 2 - 0.4, 0); S.localToWorld(top); const puffOn = t > LS[5] + 0.1 && t < LS[5] + 1.8; W.puffs.forEach((s, k) => { s.position.set(top.x, top.y, (k ? 1 : -1) * 1.0); s.userData.update(t, puffOn ? 1 : 0, 4); });
    // fins + legs
    const fk = t >= LS[12] ? 1 : rel ? 0 : sm(pr(t, LS[6] + 0.5, LS[6] + 2)); W.fins.forEach(h => h.rotation.z = -fk * Math.PI / 2);
    const lk = t >= LS[12] ? 1 : rel ? 0 : sm(pr(t, LS[9] + 0.2, LS[9] + 1.8)); W.legs.forEach(h => h.rotation.z = lk * (Math.PI - 0.55) - 0.02);
    // line 0: an old stage falls into the sea
    const jk = pr(t, 0.3, LS[1] - 0.8); W.junk.visible = t < LS[1]; W.junk.position.set(2 - jk * 6, Math.max(-3, 60 - 70 * jk * jk), 120); W.junk.rotation.z = 0.5 + jk * 0.9;
    W.splash.userData.update(t, jk > 0.88 && t < LS[1] ? 1 : 0, 2);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR, LS = [...Array(13)].map((_, i) => L(i));
    const P = t => { const q = S1(t, LS); return [q.x, q.y, 0]; }, add = (a, b) => a.map((v, i) => v + b[i]);
    const trk = (i, off, lo = [0, 0, 0], o = {}) => sh(L(i), L(i + 1), { cam: add(P(L(i) + 0.01), off), cam2: add(P(L(i + 1) - 0.01), off), look: add(P(L(i) + 0.01), lo), look2: add(P(L(i + 1) - 0.01), lo), fov: 60, shadow: 60, ...o });
    const c0 = [6, 2.6, 50], l0 = [0, 5, 110], a0 = inView(c0, l0, 5, 0.15, 0.45);
    sh(0, L(1), { cam: c0, cam2: [5.5, 2.7, 49.5], look: l0, fov: 60, shadow: 30, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    const c1 = [-40, 3.2, 21], l1 = [-50, 11, 0], a1 = inView(c1, l1, 4.5, 0.15, 0.45);
    sh(L(1), L(2), { cam: c1, cam2: [-40.5, 3.3, 20.5], look: l1, fov: 60, shadow: 40, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[0.5, 'Yes']] } });
    sh(L(2), L(3), { cam: [-24, 3, 42], cam2: [-25, 3, 41], look: [-50, 14, 0], look2: [-47, 55, 0], fov: 60, shadow: 80 });
    sh(L(3), L(4), { cam: [-22, 94, 38], cam2: [-23, 96, 37], look: [-44, 92, 0], look2: [-42, 102, 0], fov: 60, shadow: 60 });
    trk(4, [16, 2, 18], [0, 1, 0]);
    sh(L(5), L(6), { cam: [-22, 98, 22], cam2: [-16, 97, 22], look: [-34, 96.5, 0], look2: [-23, 95, 0], fov: 60, shadow: 60 });
    trk(6, [5, 6, 13], [0, 3, 0]);
    trk(7, [12, -4, 18], [0, 0, 0]);
    trk(8, [-14, -3, 20], [0, -1, 0]);
    sh(L(9), L(10), { cam: [57, 6, 14], cam2: [56, 5, 13], look: [50, 14, 0], look2: [50, 7, 0], fov: 60, shadow: 40 });
    sh(L(10), L(11), { cam: [68, 3, 32], cam2: [66, 3, 30], look: [50, 11, 0], look2: [50, 9, 0], fov: 58, shadow: 60 });
    sh(L(11), L(12), { cam: [-24, 3, 42], cam2: [-25, 3, 41], look: [-50, 12, 0], look2: [-48, 30, 0], fov: 60, shadow: 80 });
    const cF = [62, 2.6, 24], lF = [50, 3.8, 0], aF = inView(cF, lF, 5, 0.15, 0.45);
    sh(L(12), D + 1, { cam: cF, cam2: [62.5, 2.7, 24.5], look: lF, fov: 62, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['thrown', 0, 'USED ONCE, THROWN AWAY', 'p'], ['again', 1, 'FLY IT AGAIN AND AGAIN', 'n'], ['launch', 2, 'FIRST STAGE PUSHES UP', 'n'], ['separates', 3, 'STAGES SEPARATE', 'n'], ['backwards', 4, 'FALLING BACKWARDS', 'p'],
    ['flip', 5, 'GAS JETS FLIP IT', 'n'], ['fins', 6, 'WAFFLE FINS STEER', 'n'], ['fire', 7, 'ENGINES FIRE TO SLOW', 'n'], ['last', 8, 'ONE LAST BURN', 'n'], ['legs', 9, 'FOUR LEGS UNFOLD', 'n'],
    ['gently', 10, 'A GENTLE TOUCHDOWN', 'ok'], ['again', 11, 'IT FLIES AGAIN', 'ok'], ['reusable', 12, 'REUSABLE ROCKET', 'ok']],
  pins: [],
}, AS);
