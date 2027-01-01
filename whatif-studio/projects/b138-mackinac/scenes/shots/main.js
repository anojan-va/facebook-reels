// Mackinac-style suspension bridge at 1:10 (1 unit = 10 m). Strait along z, bridge along x. Steel towers at x=±TX on caisson piers, anchors at ±AX on shore (|x|>SH).
// Deep open-truss deck (road at DY, truss depth TD), open steel grating in the two middle lanes. Sea floor at SB, bedrock at RB (x-ray shots show caissons down to rock).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough, ship, car } from '/library/kit110.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['leafy_grass', 'dirty_concrete', 'asphalt_02', 'coast_sand_01', 'rocky_terrain_02', 'metal_plate'], mod: ['shrub_03', 'boulder_01'] });
const TX = 58, TH = 16.8, AX = 113, SH = 106, DY = 6, TD = 1.16, CZ = 1.05, LY = 2, SB = -6, RB = -8.5, PT = 1.5;
const cy = x => { const a = Math.abs(x); if (a <= TX) return DY + 0.45 + (TH - DY - 0.45) * (a / TX) ** 2; const u = (a - TX) / (AX - TX); return lerp(TH, LY + 3, u) - 1.2 * Math.sin(Math.PI * u); };
const swayZ = (x, A) => Math.abs(x) < TX ? A * (1 - (x / TX) ** 2) : A * 0.15 * Math.max(0, 1 - (Math.abs(x) - TX) / (AX - TX)) * 0;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.0, skyRadius: 330, skyHeight: 10 }, ground: { tex: 'coast_sand_01', rep: 20, radius: 340, tint: '#8a806a' },
  build(W) {
    if (W.ground) W.ground.position.y = RB - 4;
    const r = rngf(138), grass = flat(W.pbr('leafy_grass', { rep: 30, tint: '#8a9a6a' })), conc = W.pbr('dirty_concrete', { rep: 3, tint: '#d8d4cc' }), asph = W.pbr('asphalt_02', { rep: 8 }), steelG = M(0x4a6a58, 0.45, 0.7), towerM = M(0x3a5a4a, 0.4, 0.7), cableM = M(0x7a7e82, 0.35, 0.9);
    W.sea = W.add(W.pool(660, 660, '#3a5a6a', 0.92, 60)); W.sea.userData.flowDir = [0, 0.03];
    W.waterBox = W.add(W.box(2 * SH, -SB, 120, seeThrough(0x3a8aa8, 0.12), 0, SB / 2, 0, 0.01)); W.xray = [W.waterBox];
    W.bed = W.add(W.box(2 * SH, 1, 120, W.pbr('coast_sand_01', { rep: 10, tint: '#9a8a6a' }), 0, SB - 0.5, 0, 0.1));
    W.rock = W.add(W.box(2 * SH, RB - SB + 1 + 3, 120, W.pbr('rocky_terrain_02', { rep: 10, tint: '#6a6a70' }), 0, (SB - 1 + RB - 3) / 2, 0, 0.1)); W.rock.scale.y = 1;
    W.rock.position.y = (SB - 1 + RB - 3) / 2; W.rock.scale.set(1, (SB - 1 - (RB - 3)) / (RB - SB + 4), 1);
    [-1, 1].forEach(s => { W.add(W.box(210, LY - SB + 3, 660, grass, s * (SH + 105), (LY + SB - 3) / 2, 0, 1)); });
    // ice floes
    W.ice = [...Array(70)].map(() => { const w = 3 + r() * 6, d = 3 + r() * 6; const m = W.box(w, 0.25, d, flat(M(0xf0f4f8, 0.6, 0)), (r() - 0.5) * 2 * (SH - 8), 0.05, (r() - 0.5) * 280, 0.02); m.rotation.y = r() * 3; W.add(m); m.userData.z0 = m.position.z; return m; });
    // caissons: steel tube (sinks) + concrete fill + pier above water with ice-breaking nose
    W.caissons = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * TX, 0, 0); W.add(g);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, PT - RB, 32, 1, true), M(0x6a6e72, 0.5, 0.8)); tube.material.side = THREE.DoubleSide; g.add(tube);
      const fill = W.cyl(2.3, 2.3, 1, conc, 0, 0, 0, 32); g.add(fill); const pier = W.cyl(2.0, 2.5, 1.2, conc, 0, PT + 0.6, 0, 32); g.add(pier);
      return { g, tube, fill, pier }; });
    W.iceF = [-1, 1].map(s => W.add(W.flow([[s * TX, 0.4, -30], [s * TX, 0.4, -3.2]], '#ff5a3a', 0.5, 3)));
    W.rockRing = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.15, 8, 40), glow(0x5aff9a, 1.6)); m.rotation.x = Math.PI / 2; m.position.set(s * TX, RB, 0); W.add(m); return m; });
    // steel towers with X bracing
    W.towers = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * TX, PT + 1.2, 0); W.add(g); const H = TH - PT - 1.2;
      [-1, 1].forEach(q => { const leg = W.box(0.7, H, 0.9, towerM, 0, H / 2, q * CZ, 0.05); leg.castShadow = true; g.add(leg); });
      for (let k = 0; k < 4; k++) { const y0 = DY - PT + 0.2 + k * (H - (DY - PT)) / 4, y1 = y0 + (H - (DY - PT)) / 4 - 0.3; if (k < 3) { g.add(W.line([0, y0, -CZ], [0, y1, CZ], 0.12, towerM)); g.add(W.line([0, y0, CZ], [0, y1, -CZ], 0.12, towerM)); } g.add(W.box(0.6, 0.35, 2 * CZ, towerM, 0, y1, 0, 0.03)); }
      g.add(W.box(0.6, 0.5, 2 * CZ, towerM, 0, DY - PT - 1.6, 0, 0.03)); g.add(W.line([0, 0.2, -CZ], [0, DY - PT - 1.8, CZ], 0.12, towerM)); g.add(W.line([0, 0.2, CZ], [0, DY - PT - 1.8, -CZ], 0.12, towerM));
      [-1, 1].forEach(q => g.add(W.box(1.0, 0.5, 0.8, M(0x5a5e62, 0.4, 0.7), 0, H + 0.2, q * CZ, 0.05))); return g; });
    // anchors
    W.anchors = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * AX, LY, 0); W.add(g); const a = W.box(9, 5, 6, conc, s * 1.5, 2.5, 0, 0.3); a.castShadow = true; g.add(a); return g; });
    // cables
    W.cableSegs = []; const N = 120; [-1, 1].forEach(q => { for (let i = 0; i < N; i++) { const x0 = -AX + i * 2 * AX / N, x1 = x0 + 2 * AX / N; const c = W.line([x0, cy(x0), q * CZ], [x1, cy(x1), q * CZ], 0.12, cableM); c.castShadow = true; W.add(c); W.cableSegs.push({ c, i }); } });
    W.spinner = [-1, 1].map(q => W.add(W.sph(0.4, glow(0xffd24a, 1.8), -AX, 4, q * CZ, 12)));
    W.hangers = []; [-1, 1].forEach(q => { for (let x = -AX + 4; x < AX - 3; x += 2.2) { if (Math.abs(Math.abs(x) - TX) < 1.2) continue; const top = cy(x); if (top - DY < 0.6) continue; const h = W.line([x, top, q * CZ], [x, DY + 0.1, q * CZ], 0.03, cableM); W.add(h); W.hangers.push({ h, x }); } });
    // grating texture
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const cx = cv.getContext('2d'); cx.clearRect(0, 0, 128, 128); cx.fillStyle = '#8a9096'; for (let i = 0; i < 128; i += 16) { cx.fillRect(i, 0, 4, 128); cx.fillRect(0, i, 128, 3); }
    const gt = new THREE.CanvasTexture(cv); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(24, 3); gt.colorSpace = THREE.SRGBColorSpace;
    W.gratM = new THREE.MeshStandardMaterial({ map: gt, transparent: true, alphaTest: 0.4, metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide });
    // deep truss deck sections
    W.secs = []; const SL = 4.4; for (let x = -AX + SL / 2; x < AX - 0.5; x += SL) { const g = new THREE.Group(); g.position.set(x, DY, 0); W.add(g);
      [-1, 1].forEach(q => { const zq = q * 1.0; g.add(W.box(SL, 0.14, 0.14, steelG, 0, 0, zq, 0.01)); g.add(W.box(SL, 0.14, 0.14, steelG, 0, -TD, zq, 0.01));
        g.add(W.line([-SL / 2, -TD, zq], [-SL / 2, 0, zq], 0.06, steelG)); g.add(W.line([-SL / 2, -TD, zq], [0, 0, zq], 0.05, steelG)); g.add(W.line([0, 0, zq], [SL / 2, -TD, zq], 0.05, steelG)); });
      g.add(W.line([-SL / 2, -TD, -1], [SL / 2, -TD, 1], 0.04, steelG)); g.add(W.box(0.1, 0.1, 2, steelG, -SL / 2, -TD, 0, 0.01)); g.add(W.box(0.1, 0.1, 2, steelG, -SL / 2, -0.05, 0, 0.01));
      [-1, 1].forEach(q => g.add(W.box(SL, 0.06, 0.62, asph, 0, 0.07, q * 0.66, 0.003))); const gr = new THREE.Mesh(new THREE.PlaneGeometry(SL, 0.7), W.gratM); gr.rotation.x = -Math.PI / 2; gr.position.y = 0.06; gr.material.map.repeat.set(SL * 4, 3); g.add(gr);
      [-1, 1].forEach(q => g.add(W.box(SL, 0.12, 0.04, M(0xd8d8d8, 0.4, 0.5), 0, 0.22, q * 0.99, 0.003))); g.add(W.box(SL, 0.08, 0.04, M(0xd8d0b0, 0.5, 0.3), 0, 0.14, 0, 0.003));
      W.secs.push({ g, x, ord: Math.abs(x) < TX ? Math.abs(x) / TX * 0.6 : 0.6 + (Math.abs(x) - TX) / (AX - TX) * 0.4 }); }
    [-1, 1].forEach(s => { const rd = W.box(200, 0.3, 2.0, asph, s * (AX + 100), LY + 0.2, 0, 0.02); W.add(rd); const ramp = W.box(10, 0.3, 2.0, asph, s * (AX + 1), (DY + LY) / 2 + 0.1, 0, 0.02); ramp.rotation.z = -s * Math.atan2(DY - LY, 10); W.add(ramp); (W.ramps ||= []).push(ramp); });
    // old bridge ghost: thin ribbon that twists
    W.ghost = []; for (let i = 0; i < 40; i++) { const x = -TX + (i + 0.5) * 2 * TX / 40; const b = W.box(2 * TX / 40 + 0.05, 0.12, 2.0, M(0xe8603a, 0.6, 0.2), x, DY, 0, 0.003); W.add(b); W.ghost.push({ b, x }); }
    // wind
    W.wind = [...Array(10)].map((_, k) => W.add(W.flow([[-40 + k * 9, DY - 0.6 + (k % 3) * 0.5, -30], [-40 + k * 9, DY - 0.6 + (k % 3) * 0.5, 30]], '#e8f4ff', 0.07, 2)));
    W.storm = [...Array(10)].map((_, k) => W.add(W.flow([[-60 + k * 13, 2 + (k % 3) * 2, -60], [-60 + k * 13, 2 + (k % 3) * 2, 60]], '#ffffff', 0.35, 3)));
    W.upWind = [...Array(5)].map((_, k) => W.add(W.flow([[6 + k * 0.8, DY - 2.5, (k % 2 ? 0.2 : -0.2)], [6 + k * 0.8, DY + 2, (k % 2 ? 0.2 : -0.2)]], '#e8f4ff', 0.015, 1.5)));
    W.center = W.add(W.flow([[-TX, DY + 0.35, 0], [TX, DY + 0.35, 0]], '#ffd24a', 0.06, 0.2));
    W.snow = W.smoke(0, 10, 20, 60, 30, 0xffffff, 61); W.add(W.snow);
    // tree that bends
    W.tree = new THREE.Group(); W.tree.position.set(-108, LY, 21); W.add(W.tree); W.tree.add(W.cyl(0.2, 0.3, 4, M(0x5a4030, 0.9), 0, 2, 0, 10)); W.tree.add(W.sph(1.5, M(0x2a5a2a, 0.9), 0, 4.6, 0, 14)); W.tree.add(W.sph(1.1, M(0x2a5a2a, 0.9), 0.3, 5.8, 0.2, 14));
    W.cars = [...Array(12)].map((_, k) => { const c = car(W, [0xa8281e, 0x2a4a8a, 0xd8d8d8, 0x2a2a2a, 0xd8a82a][k % 5], 4.3); c.scale.setScalar(0.1); W.add(c); return c; });
    for (let i = 0; i < 30; i++) W.place(i % 3 ? 'shrub_03' : 'boulder_01', (i % 2 ? 1 : -1) * (SH + 12 + r() * 150), -150 + r() * 300, 1.5 + r() * 2, r() * 6, LY);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray; W.sea.visible = !xr;
    // ice in winter lines, and at the end
    const iceOn = (t > LS[1] && t < LS[2]) || (t > LS[3] - 0.2 && t < LS[4]) || t > LS[11]; W.ice.forEach((m, k) => { m.visible = iceOn; m.position.z = m.userData.z0 + ((t * 0.8 + k) % 20) - 10; });
    W.snow.userData.update(t, 0, 2); W.storm.forEach(f => fl(f, t > LS[1] + 2 && t < LS[2], 4));
    // caissons
    const sk = t > LS[2] ? sm(pr(t, LS[2] + 0.3, LS[2] + 2.6)) : 0, fk = t > LS[2] + 2.6 ? sm(pr(t, LS[2] + 2.6, LS[3] + 0.5)) : 0;
    W.caissons.forEach(({ g, tube, fill, pier }) => { g.visible = sk > 0.001; const drop = lerp(14, 0, sk); tube.position.y = (PT + RB) / 2 + drop; fill.visible = fk > 0.01; const h = (PT - RB) * Math.max(0.02, fk); fill.scale.y = h; fill.position.y = RB + h / 2; pier.visible = t > LS[3] + 0.5; });
    W.rockRing.forEach(m => m.visible = t > LS[3] && t < LS[3] + 2.5);
    W.iceF.forEach(f => fl(f, t > LS[3] + 2 && t < LS[4], 2));
    const tk = t > LS[4] ? sm(pr(t, LS[4], LS[5] - 0.2)) : 0; W.towers.forEach(g => { g.visible = tk > 0.01; g.scale.y = Math.max(0.02, tk); });
    const ak = t > LS[4] ? sm(pr(t, LS[4], LS[4] + 2)) : 0; W.anchors.forEach(g => { g.visible = ak > 0.01; g.scale.y = Math.max(0.02, ak); });
    const ck = t > LS[5] ? pr(t, LS[5] + 0.2, LS[5] + 2.6) : 0; W.cableSegs.forEach(({ c, i }) => c.visible = i / 120 < ck); W.spinner.forEach(s => { const x = -AX + 2 * AX * ck; s.visible = ck > 0 && ck < 1; s.position.x = x; s.position.y = cy(x); });
    const hk = t > LS[5] + 2.4 ? pr(t, LS[5] + 2.4, LS[6]) : 0; W.hangers.forEach(({ h, x }) => { const o = Math.abs(x) / AX; h.visible = hk > o * 0.9; });
    // old bridge
    const gOn = t > LS[6] - 0.1 && t < LS[7]; const tw = pr(t, LS[6], LS[7]); W.ghost.forEach(({ b, x }) => { b.visible = gOn; b.rotation.x = 1.0 * sm(tw) * Math.sin(x / TX * Math.PI * 2 + t * 5) * (1 - (x / TX) ** 2); b.position.y = DY + 0.3 * sm(tw) * Math.sin(x / TX * Math.PI + t * 4); });
    // truss deck
    const dk = t > LS[7] ? pr(t, LS[7] + 0.2, LS[8] - 1) : 0; const A = t > LS[9] + 0.5 && t < LS[11] ? 0.7 * Math.sin((t - LS[9]) * 1.6) * sm(pr(t, LS[9] + 0.5, LS[9] + 2)) : 0;
    W.secs.forEach(s => { s.g.visible = dk > s.ord || t > LS[8]; s.g.position.z = swayZ(s.x, A); });
    W.wind.forEach(f => fl(f, (t > LS[7] + 2 && t < LS[8]) || (t > LS[9] && t < LS[11]), 3)); W.upWind.forEach(f => fl(f, t > LS[8] + 0.5 && t < LS[9], 2));
    W.center.visible = t > LS[9] + 0.5 && t < LS[11]; W.ramps.forEach(m => m.visible = t > LS[8]);
    W.tree.rotation.x = A * 0.35; W.tree.visible = t > LS[10] - 0.2 && t < LS[11];
    W.cars.forEach((c, k) => { c.visible = t > LS[11] - 0.3; const dir = k % 2 ? 1 : -1, ph = ((t - LS[11]) * 0.05 + k * 0.083) % 1; const x = dir * lerp(-AX - 20, AX + 20, ph); c.position.set(x, (Math.abs(x) < AX ? DY + 0.11 : LY + 0.35), dir * -0.66); c.rotation.y = dir > 0 ? 0 : Math.PI; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [-AX - 20, LY + 1.8, 14], a0 = inView(c0, [0, 3, 0], 5, LY, 0.45);
    sh(0, L(1), { cam: c0, cam2: [-AX - 19, LY + 2, 13.5], look: [0, 3, 0], fov: 58, shadow: 20, focus: a0, robot: { at: a0, ry: face(a0, c0), anim: 'Idle' } });
    sh(L(1), L(2), { cam: [30, 9, 50], cam2: [24, 8, 44], look: [0, 1, 0], fov: 60, shadow: 80 });
    sh(L(2), L(3), { cam: [-TX + 24, 0, 32], cam2: [-TX + 20, -1, 30], look: [-TX, -2, 0], fov: 60, shadow: 60, xray: true });
    sh(L(3), L(3) + 2.6, { cam: [-TX + 18, -3, 22], cam2: [-TX + 16, -3.5, 20], look: [-TX, -5, 0], fov: 60, shadow: 60, xray: true });
    sh(L(3) + 2.6, L(4), { cam: [-TX + 12, 4, 18], cam2: [-TX + 10, 4, 16], look: [-TX, 0.5, -4], fov: 58, shadow: 40 });
    sh(L(4), L(5), { cam: [-TX - 22, 5, 26], cam2: [-TX - 18, 6, 24], look: [-TX, 10, 0], fov: 60, shadow: 60 });
    sh(L(5), L(6), { cam: [-AX - 12, 12, 24], cam2: [-AX - 8, 15, 22], look: [-TX, 12, 0], look2: [-20, 10, 0], fov: 60, shadow: 100 });
    sh(L(6), L(7), { cam: [-8, 8.2, 8], cam2: [-6, 8, 7], look: [18, DY - 0.5, 0], fov: 60, shadow: 80 });
    sh(L(7), L(8), { cam: [TX - 30, DY - 2.5, 9], cam2: [TX - 34, DY - 2, 8], look: [TX - 14, DY, 0], fov: 60, shadow: 40 });
    sh(L(8), L(9), { cam: [10, DY + 1.5, 0.15], cam2: [9.4, DY + 1.4, 0.15], look: [7, DY - 0.3, 0], fov: 60, shadow: 20 });
    sh(L(9), L(10), { cam: [-TX - 10, TH + 12, 0], cam2: [-TX - 10, TH + 13, 0], look: [0, DY, 0], fov: 50, shadow: 100 });
    sh(L(10), L(11), { cam: [-SH - 14, LY + 3, 26], cam2: [-SH - 12, LY + 3.5, 25], look: [-TX, 7, 0], fov: 60, shadow: 60 });
    sh(L(11), L(12), { cam: [24, DY + 2, 10], cam2: [18, DY + 2.5, 9], look: [0, DY + 0.5, 0], look2: [-40, DY, 10], fov: 58, shadow: 40 });
    const cF = [AX + 20, LY + 1.8, 28], aF = inView(cF, [0, 8, 0], 4.5, LY, -0.9);
    sh(L(12), D + 1, { cam: cF, cam2: [AX + 21, LY + 2, 29], look: [0, 8, 0], fov: 58, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['eight', 0, 'AN 8 KM STRAIT', 'n'], ['freezes', 1, 'ICE AND FIERCE WINDS', 'p'], ['tubes', 2, 'STEEL TUBES + CONCRETE', 'n'], ['rock', 3, 'DOWN TO BEDROCK', 'ok'], ['towers', 4, 'TWO STEEL TOWERS', 'n'],
    ['cables', 5, 'CABLES HOLD THE ROAD', 'n'], ['twisted', 6, 'AN OLD BRIDGE TWISTED APART', 'p'], ['trusses', 7, 'DEEP, STIFF, OPEN TRUSSES', 'ok'], ['grating', 8, 'OPEN STEEL GRATING', 'ok'], ['sway', 9, 'IT SWAYS SEVERAL METRES', 'n'],
    ['tree', 10, 'BENDS, DOES NOT SNAP', 'ok'], ['decades', 11, 'DECADES OF SERVICE', 'ok'], ['Mackinac', 12, 'MACKINAC BRIDGE', 'ok']],
  pins: [],
}, AS);
