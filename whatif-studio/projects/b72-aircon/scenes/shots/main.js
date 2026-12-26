// Air conditioner — photoreal Three.js build reel. Main: a room (hot afternoon) with a wall unit; outside wall with outdoor unit.
// LAB (V1, dark): the refrigerant loop — indoor coil + fan (left, behind a see-through wall), compressor, outdoor coil + big fan, expansion valve,
// colour-coded pipes (cold liquid blue, cool gas cyan, hot gas red, warm liquid orange), heat dots, cool/hot air, drips.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'goegap'], tex: ['white_plaster_02', 'wood_planks_grey', 'red_brick_03', 'dry_ground_01', 'metal_plate'], mod: ['potted_plant_02', 'painted_wooden_bench', 'shrub_03'] });
const V1 = [0, 0, 800], cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 4.2, envI: 1.1 }, ground: { tex: 'dry_ground_01', rep: 3, radius: 120 },
  build(W) {
    const r = rngf(72);
    const plaster = W.pbr('white_plaster_02', { rep: 1, tint: '#f0e4d0' }), brick = W.pbr('red_brick_03', { rep: 1 }), floor = W.pbr('wood_planks_grey', { rep: 1, tint: '#c09070' });
    const white = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.35 }), grey = new THREE.MeshStandardMaterial({ color: 0x9a9ea4, metalness: 0.6, roughness: 0.35 });
    // ===== room (origin), right wall x=5 has window, outside is x>5 =====
    W.add(W.box(10, 0.2, 10, floor, 0, 0.1, 0, 0.01)); W.add(W.box(10, 5, 0.3, plaster, 0, 2.5, -5, 0.01)); W.add(W.box(0.3, 5, 10, plaster, -5, 2.5, 0, 0.01));
    W.add(W.box(0.3, 5, 3.5, brick, 5.15, 2.5, -3.25, 0.01)); W.add(W.box(0.3, 5, 3.5, brick, 5.15, 2.5, 3.25, 0.01)); W.add(W.box(0.3, 1.2, 3, brick, 5.15, 0.6, 0, 0.01)); W.add(W.box(0.3, 1.3, 3, brick, 5.15, 4.35, 0, 0.01));
    W.add(W.box(0.06, 2.5, 3, new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.15, roughness: 0.05 }), 5.15, 2.45, 0, 0.001));
    W.add(W.box(10.6, 0.3, 10.6, plaster, 0, 5.15, 0, 0.01));
    W.unit = W.group(W.box(3, 0.9, 0.7, white, -0.5, 3.9, -4.5, 0.01), W.box(2.7, 0.08, 0.05, new THREE.MeshStandardMaterial({ color: 0x3a3a3a }), -0.5, 3.5, -4.13, 0.001));
    W.sofa = W.place('painted_wooden_bench', -2.5, -2.5, 1.4, 0.4, 0.2); W.place('potted_plant_02', 3.5, -3.8, 1.3, 0, 0.2);
    W.heatL = new THREE.PointLight(0xff8a3a, 30, 14, 1.5); W.heatL.position.set(0, 4, 0); W.add(W.heatL); W.coolL = new THREE.PointLight(0x6ac8ff, 0, 14, 1.5); W.coolL.position.set(-0.5, 3, -3); W.add(W.coolL);
    W.wavy = [...Array(14)].map(() => { const m = W.box(0.05, 0.8, 0.05, new THREE.MeshBasicMaterial({ color: 0xff9a4a, transparent: true, opacity: 0.5 }), 0, 0, 0, 0.001); m.userData = { x: -4 + r() * 8, z: -4 + r() * 7, ph: r() }; W.add(m); return m; });
    W.coolAir = [0, 1, 2, 3].map(i => W.add(W.flow([[-1.8 + i * 0.9, 3.45, -4.1], [-1.8 + i * 0.9, 2.6, -2.6], [-1.8 + i * 1.0, 1.4, -0.6]], '#8ae0ff', 0.05, 4)));
    // outdoor unit
    W.out = new THREE.Group(); W.out.position.set(6.6, 0, -2.6); W.add(W.out); W.out.add(W.box(1.1, 1.6, 2.4, white, 0, 0.8, 0, 0.01)); const gr = new THREE.Mesh(new THREE.CircleGeometry(0.65, 32), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.7 })); gr.rotation.y = Math.PI / 2; gr.position.set(0.56, 0.85, -0.3); W.out.add(gr);
    W.oFan = new THREE.Group(); W.oFan.position.set(0.58, 0.85, -0.3); W.out.add(W.oFan); for (let k = 0; k < 3; k++) { const b = W.box(0.02, 0.55, 0.18, grey, 0, 0.27, 0, 0.001); const p = new THREE.Group(); p.rotation.x = k * 2.09; p.add(b); W.oFan.add(p); }
    W.hotAir = [0, 1, 2].map(i => W.add(W.flow([[7.3, 0.6 + i * 0.25, -2.9], [8.6, 0.7 + i * 0.35, -2.9 + (i - 1) * 0.3], [10, 1.0 + i * 0.5, -2.9 + (i - 1) * 0.7]], '#ff6a3a', 0.05, 4)));
    W.add(W.tube([[6.05, 1.2, -1.8], [5.4, 1.2, -1.8], [5.4, 3.9, -1.8], [5.4, 3.9, -4.6]], 0.05, white));
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 14 + r() * 20; W.place('shrub_03', Math.cos(a) * d, Math.sin(a) * d, 1.5 + r(), r() * 6); }
    // ===== LAB: refrigerant loop =====
    const A = W.lab = new THREE.Group(); A.position.set(...V1); W.add(A);
    A.add(W.box(0.2, 9, 4, new THREE.MeshStandardMaterial({ color: 0xd8c8b0, transparent: true, opacity: 0.12, depthWrite: false }), 0, 1.5, 0, 0.001));
    const cu = new THREE.MeshStandardMaterial({ color: 0xc87a3a, metalness: 0.85, roughness: 0.3 });
    const serp = (x0, y0, w, h, n) => { const p = []; for (let k = 0; k <= n; k++) { const y = y0 + h - k * h / n; p.push([x0 + (k % 2 ? w : 0), y, 0]); p.push([x0 + (k % 2 ? 0 : w), y, 0]); } return p.filter((q, i, a) => !i || q[0] !== a[i - 1][0] || q[1] !== a[i - 1][1]); };
    const ipts = serp(-7, 0.5, 3, 3, 7); W.iCoilM = cu.clone(); W.iCoil = W.tube(ipts, 0.1, W.iCoilM); A.add(W.iCoil); W.iFins = new THREE.Group(); A.add(W.iFins); for (let k = 0; k < 16; k++) W.iFins.add(W.box(0.02, 3.4, 0.7, new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.7, roughness: 0.3, transparent: true, opacity: 0.6 }), -7 + k * 0.2, 2, 0, 0.001));
    W.iFan = new THREE.Group(); W.iFan.position.set(-5.5, 2, -1.3); A.add(W.iFan); for (let k = 0; k < 4; k++) { const p = new THREE.Group(); p.rotation.z = k * Math.PI / 2; p.add(W.box(0.35, 1.3, 0.04, grey, 0, 0.7, 0, 0.001)); W.iFan.add(p); } W.iFan.add(W.cyl(0.2, 0.2, 0.3, grey, 0, 0, 0, 16)); W.iFan.children[4].rotation.x = Math.PI / 2;
    const opts = serp(4, 1.5, 3, 3, 7); W.oCoil = W.tube(opts, 0.1, cu); A.add(W.oCoil); W.oFins = new THREE.Group(); A.add(W.oFins); for (let k = 0; k < 16; k++) W.oFins.add(W.box(0.02, 3.4, 0.7, new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.7, roughness: 0.3, transparent: true, opacity: 0.6 }), 4 + k * 0.2, 3, 0, 0.001));
    W.oFanL = new THREE.Group(); W.oFanL.position.set(5.5, 3, 1.4); A.add(W.oFanL); for (let k = 0; k < 3; k++) { const p = new THREE.Group(); p.rotation.z = k * 2.09; p.add(W.box(0.5, 1.6, 0.04, grey, 0, 0.85, 0, 0.001)); W.oFanL.add(p); }
    W.comp = W.group(W.cyl(0.8, 0.8, 1.8, new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.5, roughness: 0.4 }), 5.5, -1.6, 0, 32), W.sph(0.8, new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.5, roughness: 0.4 }), 5.5, -0.7, 0)); A.add(W.comp); W.scene.remove(W.comp);
    W.valve = W.group(W.box(0.7, 0.5, 0.5, new THREE.MeshStandardMaterial({ color: 0xd8a020, metalness: 0.7, roughness: 0.3 }), 1.6, -2.8, 0, 0.001), W.cyl(0.08, 0.08, 0.5, grey, 1.6, -2.4, 0, 8)); A.add(W.valve); W.scene.remove(W.valve);
    // pipe segments: P1 indoor coil end → compressor (cool gas), P2 compressor → outdoor coil top (hot gas), P3 outdoor coil end → valve (warm liquid), P4 valve → indoor coil top (cold liquid)
    const ie = ipts[ipts.length - 1], is = ipts[0], oe = opts[opts.length - 1], os = opts[0];
    const P1 = [ie, [ie[0], -1.2, 0], [4.6, -1.2, 0]], P2 = [[5.5, 0.1, 0], [5.5, 0.9, 0], [3.2, 0.9, 0], [3.2, os[1] + 0.3, 0], [os[0], os[1] + 0.3, 0], os], P3 = [oe, [oe[0] + 0.6, oe[1], 0], [oe[0] + 0.6, -2.8, 0], [1.95, -2.8, 0]], P4 = [[1.25, -2.8, 0], [-3.2, -2.8, 0], [-3.2, is[1] + 0.4, 0], [is[0], is[1] + 0.4, 0], is];
    W.segs = [[P4, '#3a8aff'], [ipts, '#3a8aff'], [P1, '#5ad8ff'], [P2, '#ff3a2a'], [opts, '#ff7a3a'], [P3, '#ffa040']].map(([p, c], i) => { const m = W.tube(p, 0.1, i === 1 || i === 4 ? cu : cu); if (i !== 1 && i !== 4) A.add(m); const f = W.flow(p.map(([x, y, z]) => [x, y, z + 0.16]), c, 0.07, 8); A.add(f); return { m, f, i }; });
    W.bub = [...Array(18)].map(() => { const m = W.sph(0.06, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), 0, 0, 0); m.userData = { u: r(), ph: r() }; A.add(m); return m; });
    W.heatD = [...Array(22)].map(() => { const m = W.sph(0.1, new THREE.MeshBasicMaterial({ color: 0xff6a2a }), 0, 0, 0); m.userData = { y: 0.4 + r() * 3.4, ph: r() }; A.add(m); return m; });
    W.cAir = [0, 1, 2, 3].map(i => { const f = W.flow([[-7.2, 0.8 + i * 0.9, 0.4], [-9, 0.8 + i * 0.9, 1], [-11, 0.6 + i * 1.0, 1.6]], '#8ae0ff', 0.06, 4); A.add(f); return f; });
    W.hAir = [0, 1, 2, 3].map(i => { const f = W.flow([[4 + i * 1.0, 3.6, 1.6], [4 + i * 1.1, 3.8, 3.5], [4 + i * 1.3, 4.6, 5.5]], '#ff5a2a', 0.06, 4); A.add(f); return f; });
    W.drips = [...Array(6)].map((_, i) => { const m = W.sph(0.07, new THREE.MeshStandardMaterial({ color: 0x8ad0ff, transparent: true, opacity: 0.8, roughness: 0.05 }), 0, 0, 0); m.userData = { x: -6.7 + i * 0.5, ph: i / 6 }; A.add(m); return m; });
    W.tray = W.box(3.4, 0.15, 0.9, grey, -5.5, 0.15, 0, 0.001); A.add(W.tray);
    W.ice = W.box(3.3, 3.4, 0.75, new THREE.MeshStandardMaterial({ color: 0xe0f4ff, transparent: true, opacity: 0, roughness: 0.2, depthWrite: false }), -5.5, 2, 0, 0.001); A.add(W.ice);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const set = s.set || 0; W.lab.visible = set === 1;
    // room: hot → cool after line 11
    const cool = sm(pr(t, LS[11], LS[12])); W.heatL.intensity = 30 * (1 - cool) + 2; W.coolL.intensity = 18 * cool;
    W.wavy.forEach(m => { const u = m.userData, f = (t * 0.25 + u.ph) % 1; m.visible = false; m.position.set(u.x + Math.sin(t * 3 + u.ph * 9) * 0.08, 0.4 + f * 4, u.z); m.material.opacity = 0.45 * Math.sin(f * Math.PI) * (1 - cool * 2); });
    W.coolAir.forEach(f => fl(f, t > LS[11], 1.5)); W.oFan.rotation.x = t > LS[11] ? t * 14 : 0; W.hotAir.forEach(f => fl(f, t > LS[11], 1.5));
    if (set === 1) {
      const liq = t > Wt('refrigerant', 2) - 0.4, iOn = t > Wt('coil', 3) - 0.4, fan = t > Wt('fan', 3) - 0.4, enters = t > Wt('enters', 4) - 0.3, compOn = t > Wt('compressor', 7) - 0.6, oOn = t > Wt('another', 9) - 0.4, vOn = t > Wt('valve', 10) - 0.5;
      W.iCoil.visible = W.iFins.visible = iOn; W.iFan.visible = fan; W.iFan.rotation.z = fan ? -t * 8 : 0; W.tray.visible = t > LS[6] - 0.3;
      W.comp.visible = compOn; W.comp.position.y = compOn ? Math.sin(t * 30) * 0.02 : 0; W.oCoil.visible = W.oFins.visible = oOn; W.oFanL.visible = oOn; W.oFanL.rotation.z = oOn ? t * 9 : 0; W.valve.visible = vOn;
      W.segs.forEach(({ m, f, i }) => { const on = i === 0 ? liq : i === 1 ? enters : i === 2 ? t > Wt('outside', 7) - 0.6 : i === 3 ? compOn && t > Wt('squeezes', 7) - 0.2 : i === 4 ? oOn : vOn || t > Wt('liquid', 9) - 0.3; if (i !== 1 && i !== 4) m.visible = on || t > LS[11]; fl(f, on, 2.5); });
      W.bub.forEach(m => { const u = m.userData, f = (t * 0.3 + u.u) % 1; m.visible = enters && t < LS[7]; m.position.set(-7 + f * 3, 0.5 + 3 * (1 - (t * 0.2 + u.ph) % 1), 0.15); });
      const ic = sm(pr(t, Wt('icy', 5) - 0.4, Wt('icy', 5) + 0.8)); W.ice.material.opacity = 0.35 * ic; W.iCoilM.color.setRGB(lerp(0.78, 0.85, ic), lerp(0.48, 0.93, ic), lerp(0.23, 1, ic));
      W.heatD.forEach((m, i) => { const u = m.userData; m.visible = (t > Wt('heat', 1) - 0.5 && t < LS[2]) || (t > LS[5] - 0.3 && t < LS[7] + 2) || t > LS[11]; const f = (t * 0.3 + u.ph) % 1; if (t < LS[2]) m.position.set(lerp(-5, 7, f), u.y, 0.5); else m.position.set(lerp(-11, -5.5, f), u.y, lerp(1.6, 0.3, f)); m.scale.setScalar(1 - f * 0.6); });
      W.cAir.forEach(f => fl(f, fan && t > Wt('cool', 5) - 0.5, 2)); W.hAir.forEach(f => fl(f, oOn && t > Wt('heat', 9) - 0.6, 2));
      W.drips.forEach(m => { const u = m.userData, f = (t * 0.6 + u.ph) % 1; m.visible = t > LS[6] - 0.3 && t < LS[7] + 1; m.position.set(u.x, 0.5 - f * 0.3, 0.3); m.scale.setScalar(0.6 + f * 0.6); });
    }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [3.4, 2.4, 4.2], cam2: [2.8, 2.6, 3.6], look: [-1.5, 2.2, -3], fov: 58, shadow: 14, focus: [-1.5, 1, -2] });
    sh(L(1), L(2), { cam: [V1[0], V1[1] + 2, V1[2] + 26], cam2: [V1[0], V1[1] + 2, V1[2] + 24], look: [V1[0], V1[1] + 1.5, V1[2]], fov: 50, shadow: 20, focus: [V1[0], V1[1], V1[2]], xray: true, set: 1 });
    sh(L(2), L(7), { cam: [V1[0] - 5, V1[1] + 1.5, V1[2] + 15], cam2: [V1[0] - 4, V1[1] + 1.2, V1[2] + 13.5], look: [V1[0] - 4.5, V1[1] + 1.2, V1[2]], fov: 52, shadow: 20, focus: [V1[0] - 5, V1[1] + 1, V1[2]], xray: true, set: 1 });
    sh(L(7), L(10), { cam: [V1[0] + 5, V1[1] + 1.5, V1[2] + 16], cam2: [V1[0] + 4.5, V1[1] + 1.5, V1[2] + 14.5], look: [V1[0] + 4.5, V1[1] + 1.2, V1[2]], fov: 52, shadow: 20, focus: [V1[0] + 5, V1[1] + 1, V1[2]], xray: true, set: 1 });
    sh(L(10), L(11), { cam: [V1[0], V1[1] + 1.5, V1[2] + 28], cam2: [V1[0], V1[1] + 1.5, V1[2] + 26], look: [V1[0], V1[1] + 0.8, V1[2]], fov: 52, shadow: 20, focus: [V1[0], V1[1], V1[2]], xray: true, set: 1 });
    sh(L(11), L(12), { cam: [12, 2.2, 3.5], cam2: [11, 2.4, 2], look: [6, 1.2, -2.8], fov: 54, shadow: 20, focus: [6.6, 1, -2.6] });
    sh(L(12), D + 1, { cam: [3.4, 2.2, 4.2], cam2: [2.9, 2.4, 3.7], look: [-1.2, 2.4, -3], fov: 58, shadow: 14, focus: [0, 0.2, -1.5], robot: { at: [0, 0.2, -1.5], ry: 0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['oven', 0, 'HOT ROOM', 'p'], ['heat', 1, 'MOVE THE HEAT OUTSIDE', 'ok'], ['refrigerant', 2, 'REFRIGERANT', 'n'], ['coil', 3, 'INDOOR COIL + FAN', 'n'], ['boils', 4, 'BOILS INTO A GAS', 'n'], ['icy', 5, 'COIL GETS ICY COLD', 'ok'],
    ['drips', 6, 'DRIER AIR', 'n'], ['compressor', 7, 'COMPRESSOR', 'n'], ['hotter', 8, 'HOTTER THAN OUTSIDE', 'p'], ['another', 9, 'OUTDOOR COIL: HEAT OUT', 'ok'], ['valve', 10, 'EXPANSION VALVE', 'n'], ['bucket', 11, 'HEAT CARRIED OUT', 'ok'], ['conditioner', 12, 'AIR CONDITIONER', 'ok']],
  pins: [],
}, AS);
