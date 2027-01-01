// Quadcopter drone — small scale. Drone group D hovers at HV; X frame with 4 arms, motors + props, battery, flight computer chip + sensors,
// camera gimbal. Line 8: wind tilts it, one motor speeds up (glow) and levels it; line 9: tilts forward and flies +x.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['leafy_grass', 'brown_planks_05', 'forest_ground_04'], mod: ['shrub_03', 'shrub_04', 'painted_wooden_bench', 'wooden_crate_01', 'potted_plant_02'] });
const HV = [0, 2.0, 0], ARM = [[1, 1], [1, -1], [-1, -1], [-1, 1]], AL = 0.24;

reel({
  env: { hdri: 'dry_meadow', sunI: 3.2, envI: 1.0, skyRadius: 200, skyHeight: 8 }, ground: { tex: 'leafy_grass', rep: 3, radius: 200, tint: '#8a9a62' },
  build(W) {
    const r = rngf(119), body = M(0x1c1d20, 0.35, 0.2, { clearcoat: 0.6 }), grey = M(0x5a5e64, 0.4, 0.6), prop = M(0x2a2a2c, 0.4);
    W.D = new THREE.Group(); W.D.position.set(...HV); W.add(W.D); W.tiltG = new THREE.Group(); W.D.add(W.tiltG); const T = W.tiltG;
    W.frame = new THREE.Group(); T.add(W.frame);
    W.frame.add(W.box(0.16, 0.05, 0.2, body, 0, 0, 0, 0.02)); W.frame.add(W.box(0.12, 0.03, 0.14, M(0x2a2c30, 0.3, 0.3), 0, 0.04, 0, 0.015));
    ARM.forEach(([i, j]) => W.frame.add(W.line([i * 0.05, 0, j * 0.05], [i * AL * 0.707, 0, j * AL * 0.707], 0.012, body)));
    W.motors = ARM.map(([i, j], k) => { const g = new THREE.Group(); g.position.set(i * AL * 0.707, 0.01, j * AL * 0.707); T.add(g);
      g.add(W.cyl(0.022, 0.022, 0.035, grey, 0, 0.0, 0, 16)); const spin = new THREE.Group(); spin.position.y = 0.025; g.add(spin);
      spin.add(W.box(0.2, 0.003, 0.018, prop, 0, 0, 0, 0.002)); const blur = new THREE.Mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshBasicMaterial({ color: 0x9aa0a8, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); blur.rotation.x = -Math.PI / 2; spin.add(blur);
      const hot = new THREE.Mesh(new THREE.CircleGeometry(0.105, 32), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); hot.rotation.x = -Math.PI / 2; hot.position.y = 0.002; spin.add(hot);
      const led = W.sph(0.006, glow(k < 2 ? 0x3aff5a : 0xff3a3a, 2), 0, -0.02, 0); g.add(led); return { g, spin, blur, hot, dir: k % 2 ? -1 : 1 }; });
    W.batt = W.box(0.1, 0.035, 0.13, M(0x3a6ab0, 0.4, 0.2), 0, 0.075, 0, 0.01); T.add(W.batt);
    // flight computer + sensors (shown with the see-through top)
    W.chip = W.box(0.04, 0.006, 0.04, M(0x1a1a1a, 0.3, 0.4, { emissive: 0x2a8aff, emissiveIntensity: 0 }), 0, 0.028, 0, 0.002); T.add(W.chip);
    W.pulses = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.034, 32), new THREE.MeshBasicMaterial({ color: 0x5ac8ff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.035; T.add(m); return m; });
    W.topT = W.box(0.121, 0.031, 0.141, seeThrough(0x303236, 0.2), 0, 0.04, 0, 0.015); T.add(W.topT);
    // camera gimbal
    W.gim = new THREE.Group(); W.gim.position.set(0.05, -0.04, 0); T.add(W.gim); W.gim.add(W.box(0.03, 0.03, 0.04, grey, 0, 0, 0, 0.005)); W.gim.add(W.sph(0.016, M(0x0a0a0a, 0.05, 0.5), 0.016, -0.01, 0));
    W.cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.0, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x9ad8ff, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); W.cone.geometry.translate(0, -1.0, 0); W.cone.rotation.z = 0.5; W.cone.position.set(0.07, -0.05, 0); T.add(W.cone);
    // spin-direction arrows around each prop
    W.spinArrows = W.motors.map(({ g, dir }) => { const pts = []; for (let k = 0; k <= 20; k++) { const a = k / 20 * 5 * dir; pts.push([Math.cos(a) * 0.13, 0.06, Math.sin(a) * 0.13]); } const f = W.flow(pts, dir > 0 ? '#ff9a3a' : '#5ac8ff', 0.006, 3); g.add(f); return f; });
    W.twist = W.flow([...Array(25)].map((_, k) => { const a = k / 24 * 5.5; return [Math.cos(a) * 0.38, 0.0, Math.sin(a) * 0.38]; }), '#ff5a3a', 0.01, 4); W.D.add(W.twist);
    W.thrust = W.motors.map(({ g }) => { const f = W.flow([[0, 0.0, 0], [0, -0.7, 0]], '#cfe8ff', 0.006, 0.2); g.add(f); return f; });
    W.wind = [0, 1, 2].map(i => W.add(W.flow([[-3, HV[1] - 0.2 + i * 0.15, -0.3 + i * 0.3], [-0.3, HV[1] + i * 0.1, -0.2 + i * 0.2], [2, HV[1] + 0.2 + i * 0.1, 0]], '#d8f0ff', 0.005, 0.4)));
    // garden props
    W.place('painted_wooden_bench', -2.5, -2, 1, 0.4, 0); W.place('wooden_crate_01', 1.8, -1.6, 1, 0.3, 0); W.place('potted_plant_02', 2.6, -1.2, 1.2, 0, 0);
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = 5 + r() * 20; W.place(i % 2 ? 'shrub_03' : 'shrub_04', Math.cos(a) * d, Math.sin(a) * d, 1.5 + r() * 2, r() * 6, 0); }
    W.pad = W.cyl(0.35, 0.35, 0.01, M(0xd86a2a, 0.6), 0, 0.005, 0, 32); W.add(W.pad);
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.frame.visible = t > LS[1] - 0.1; W.frame.scale.setScalar(Math.max(0.01, eo(pr(t, LS[1] - 0.1, LS[1] + 0.6))));
    const spinning = t > LS[3] - 0.3;
    W.motors.forEach((m, k) => { const on = t > LS[2] + k * 0.3; m.g.visible = on; m.g.scale.setScalar(Math.max(0.01, eo(pr(t, LS[2] + k * 0.3, LS[2] + 0.5 + k * 0.3))));
      m.spin.rotation.y = spinning ? t * 60 * m.dir : k * 0.7; m.blur.visible = spinning; });
    W.batt.visible = t > LS[5] - 0.1; W.batt.position.y = 0.075 + (1 - eo(pr(t, LS[5] - 0.1, LS[5] + 0.6))) * 0.3;
    const xr = t > LS[6] && t < LS[8]; W.topT.visible = xr; W.chip.material.emissiveIntensity = xr ? 2 : 0.2;
    W.pulses.forEach((p, i) => { const f = ((t * 3 + i / 3) % 1); p.visible = xr && t > LS[7]; p.scale.setScalar(1 + f * 3); p.material.opacity = 0.8 * (1 - f); });
    W.spinArrows.forEach(f => fl(f, t > LS[3] && t < LS[5], 4));
    // line 4: with all props one way it would twist; show a brief twist then stop
    const tw = t > LS[4] && t < LS[5]; fl(W.twist, tw && t < LS[4] + 1.6, 6);
    // drone position + attitude
    let y = t < LS[3] ? HV[1] : HV[1], x = 0, tiltZ = 0, tiltX = 0, yaw = tw && t < LS[4] + 1.6 ? (t - LS[4]) * 3 : 0;
    if (t < LS[3]) y = 0.03 + (t > LS[1] ? 0 : 0); else y = lerp(0.03, HV[1], sm(pr(t, LS[3], LS[3] + 2)));
    if (t < LS[3]) { W.D.position.set(0, t < LS[1] ? -5 : 0.03, 0); }
    if (t > LS[6] && t < LS[7]) tiltZ = 0.12 * Math.sin((t - LS[6]) * 4) * Math.exp(-(t - LS[6]) * 0.8);
    const l8 = pr(t, LS[8], LS[9]); if (t > LS[8] && t < LS[9]) tiltZ = 0.3 * Math.exp(-l8 * 6) * (l8 > 0.05 ? 1 : l8 / 0.05);
    if (t > LS[9] && t < LS[10]) { tiltX = 0; tiltZ = -0.22 * Math.sin(pr(t, LS[9], LS[10]) * Math.PI); x = lerp(0, 3.5, sm(pr(t, LS[9], LS[10]))); }
    if (t > LS[10]) { x = lerp(3.5, 0, sm(pr(t, LS[10], LS[11]))); }
    if (t > LS[11]) y += 0.004 * Math.sin(t * 2);
    if (t >= LS[3]) W.D.position.set(x, y, 0); W.D.rotation.y = yaw; W.tiltG.rotation.set(tiltX, 0, tiltZ);
    W.wind.forEach(f => fl(f, (t > LS[6] && t < LS[7]) || (t > LS[8] && t < LS[8] + 2.5) || (t > LS[11] && t < LS[12]), 8));
    const hotK = t > LS[8] && t < LS[9] ? Math.exp(-l8 * 4) : 0; W.motors.forEach((m, k) => m.hot.material.opacity = k === 2 || k === 3 ? 0.6 * hotK : 0);
    if (t > LS[9] && t < LS[10]) W.motors.forEach((m, k) => m.hot.material.opacity = k >= 2 ? 0.45 : 0);
    W.thrust.forEach(f => fl(f, t > LS[3] + 0.5 && t < LS[4], 4));
    W.gim.visible = t > LS[10] - 0.2; W.cone.visible = t > LS[10] && t < LS[11];
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const c0 = [1.8, 1.0, 3.2], a0 = inView(c0, [0, 1.6, 0], 3.6, 0, -0.6);
    sh(0, L(1), { cam: c0, cam2: [c0[0] + 0.2, c0[1], c0[2] + 0.3], look: [0, 1.3, 0], fov: 54, shadow: 6, focus: a0, robot: { at: a0, ry: face(a0, c0) + 0.8, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [0.45, 0.45, 0.55], cam2: [0.5, 0.4, 0.5], look: [0, 0.03, 0], fov: 46, shadow: 2, focus: [0, 0, 0] });
    sh(L(2), L(3), { cam: [0.5, 0.35, 0.35], cam2: [0.45, 0.32, 0.45], look: [0, 0.04, 0], fov: 46, shadow: 2, focus: [0, 0, 0] });
    sh(L(3), L(4), { cam: [0.9, 2.6, 0.9], cam2: [0.8, 2.7, 0.8], look: [0, HV[1], 0], fov: 48, shadow: 3, focus: [0, HV[1], 0] });
    sh(L(4), L(5), { cam: [0.7, 2.9, 0.7], cam2: [0.6, 2.85, 0.6], look: [0, HV[1], 0], fov: 50, shadow: 3, focus: [0, HV[1], 0] });
    sh(L(5), L(6), { cam: [0.4, 2.3, 0.35], cam2: [0.35, 2.28, 0.4], look: [0, HV[1] + 0.05, 0], fov: 46, shadow: 2, focus: [0, HV[1], 0] });
    sh(L(6), L(7), { cam: [0.3, 2.22, 0.28], cam2: [0.28, 2.2, 0.3], look: [0, HV[1] + 0.03, 0], fov: 44, shadow: 2, focus: [0, HV[1], 0] });
    sh(L(7), L(8), { cam: [0.26, 2.2, 0.22], cam2: [0.24, 2.19, 0.24], look: [0, HV[1] + 0.03, 0], fov: 44, shadow: 2, focus: [0, HV[1], 0] });
    sh(L(8), L(9), { cam: [0, 2.15, 1.3], cam2: [0, 2.15, 1.2], look: [0, HV[1], 0], fov: 44, shadow: 3, focus: [0, HV[1], 0] });
    sh(L(9), L(10), { cam: [1.5, 2.4, 3.4], cam2: [2.5, 2.4, 3.2], look: [1.5, HV[1], 0], look2: [3.2, HV[1], 0], fov: 50, shadow: 5, focus: [2, HV[1], 0] });
    sh(L(10), L(11), { cam: [4.6, 1.6, 1.8], cam2: [4.4, 1.6, 1.6], look: [3, 1.4, 0], fov: 50, shadow: 5, focus: [3, 1, 0] });
    sh(L(11), L(12), { cam: [0.9, 2.2, 1.6], cam2: [0.8, 2.2, 1.5], look: [0, HV[1], 0], fov: 46, shadow: 3, focus: [0, HV[1], 0] });
    const cF = [1.4, 1.5, 3.4], aF = inView(cF, [0, 1.6, 0], 3.4, 0, 0.6);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 0.2, cF[1] + 0.05, cF[2] + 0.3], look: [0, 1.5, 0], fov: 54, shadow: 6, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['still', 0, 'HOVER PERFECTLY STILL', 'n'], ['four', 1, 'A LIGHT FRAME, 4 ARMS', 'n'], ['motor', 2, 'MOTORS + PROPELLERS', 'n'], ['two', 3, '2 SPIN ONE WAY, 2 THE OTHER', 'ok'], ['spinning', 4, 'NO SPINNING AROUND', 'ok'],
    ['battery', 5, 'BATTERY IN THE MIDDLE', 'n'], ['sensors', 6, 'SENSORS FEEL EVERY TILT', 'n'], ['hundreds', 7, 'CHECKS 100s OF TIMES A SECOND', 'ok'], ['faster', 8, 'THAT MOTOR SPINS FASTER', 'ok'], ['forward', 9, 'TILT = FLY FORWARD', 'ok'],
    ['camera', 10, 'A CAMERA UNDERNEATH', 'n'], ['pinned', 11, 'AS IF PINNED IN THE AIR', 'ok'], ['drone', 12, 'DRONE', 'ok']],
  pins: [],
}, AS);
