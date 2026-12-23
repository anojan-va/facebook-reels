// Solar water heater (thermosiphon) — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['dry_ground_rocks', 'dry_ground_01', 'clay_plaster', 'corrugated_iron_02'],
  mod: ['rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'wooden_bucket_02', 'ceramic_pot', 'barrel_03', 'dead_tree_trunk_02'] });
const RK = [0.3, 2.66, -0.1], TIL = 0.55, CW = 1.1, CL = 1.6, CY = 0.42; // rack origin on roof; collector tilt; size
const cp = (x, z, y = 0.03) => [RK[0] + x, RK[1] + CY + y * Math.cos(TIL) - z * Math.sin(TIL), RK[2] + y * Math.sin(TIL) + z * Math.cos(TIL)];
const TK = [RK[0], RK[1] + 1.12, RK[2] - 0.95], TR = 0.27, TL = 1.25;
const TAP = [2.62, 1.15, 0.9];

reel({
  env: { hdri: 'goegap', sunI: 3.2 }, ground: { tex: 'dry_ground_rocks', tint: '#f0dcc4' },
  build(W) {
    W.house = W.hut(0, 0, 5, 4, 0, { tint: '#e6d6c0' });
    W.hut(-7, -5, 4, 3.4, 0.6, { tint: '#d8c2a4' }); W.place('shrub_03', -3.4, 2.5, 1.2, 0.3); W.place('shrub_04', 4.6, -2.6, 1.2, 1.1); W.place('rock_07', 4.2, 3.6, 0.8, 0.2); W.place('dead_tree_trunk_02', -4.5, -5, 1, 0.4); W.place('barrel_03', -2.9, 1.1, 1, 0.5);
    // smoky cooking fire in the yard
    const fx = -1.6, fz = 3.2; W.fireSpot = [fx, 0, fz];
    for (let i = 0; i < 3; i++) W.place('rock_09', fx + Math.cos(i * 2.1) * 0.25, fz + Math.sin(i * 2.1) * 0.25, 0.25, i);
    W.potOnFire = W.cyl(0.18, 0.15, 0.24, W.mat.dark, fx, 0.46, fz, 32); W.add(W.potOnFire); W.potRim = W.add(W.disc(0.18, '#9fb4bc', 0.8)); W.potRim.position.set(fx, 0.575, fz);
    W.fireA = W.fire(fx, 0.04, fz, 0.38, 16, 3); W.smokeA = W.smoke(fx, 0.55, fz, 0.35, 12, 0x6e6a66, 4);
    // collector: coil, absorber plate, insulated box, glass
    const C = W.coll = new THREE.Group(); C.position.set(RK[0], RK[1] + CY, RK[2]); C.rotation.x = TIL; W.scene.add(C);
    const pts = []; const N = 7; for (let i = 0; i < N; i++) { const x = -CW / 2 + 0.12 + i * (CW - 0.24) / (N - 1); const za = i % 2 ? CL / 2 - 0.12 : -CL / 2 + 0.12, zb = i % 2 ? -CL / 2 + 0.12 : CL / 2 - 0.12; pts.push([x, 0.035, za], [x, 0.035, zb]); }
    const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1])));
    W.coilM = new THREE.MeshPhysicalMaterial({ color: 0xc27a4a, metalness: 1, roughness: 0.3, roughnessMap: W.rough, emissive: 0x000000 });
    W.coil = new THREE.Mesh(new THREE.TubeGeometry(path, 600, 0.022, 12, false), W.coilM); W.coil.castShadow = true; C.add(W.coil);
    W.plate = W.box(CW - 0.04, 0.012, CL - 0.04, new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 }), 0, 0.006, 0, 0.003); C.add(W.plate);
    const alu = W.mat.galv; W.boxG = new THREE.Group(); C.add(W.boxG);
    W.boxG.add(W.box(CW + 0.08, 0.1, 0.04, alu, 0, 0.03, CL / 2 + 0.02, 0.006), W.box(CW + 0.08, 0.1, 0.04, alu, 0, 0.03, -CL / 2 - 0.02, 0.006), W.box(0.04, 0.1, CL + 0.08, alu, CW / 2 + 0.02, 0.03, 0, 0.006), W.box(0.04, 0.1, CL + 0.08, alu, -CW / 2 - 0.02, 0.03, 0, 0.006), W.box(CW + 0.08, 0.03, CL + 0.08, W.mat.dark, 0, -0.035, 0, 0.006));
    W.glass = W.box(CW + 0.02, 0.008, CL + 0.02, W.mat.glass.clone(), 0, 0.082, 0, 0.002); W.glass.material.opacity = 0.08; W.glass.material.envMapIntensity = 0.12; W.glass.material.specularIntensity = 0.25; W.glass.material.opacity = 0.06; W.glass.castShadow = false; W.glass.renderOrder = 6; C.add(W.glass);
    // legs from the roof to the collector + tank stand
    W.rack = W.group(); const st = W.mat.steel;
    const lp = (a, b) => W.rack.add(W.line(a, b, 0.018, st));
    for (const x of [-CW / 2, CW / 2]) { const bot = cp(x, CL / 2, -0.05), top = cp(x, -CL / 2, -0.05); lp([bot[0], RK[1] - 0.05, bot[2]], bot); lp([top[0], RK[1] - 0.12, top[2]], top); lp([RK[0] + x * 1.05, RK[1] - 0.12, TK[2]], [RK[0] + x * 1.05, TK[1] - TR, TK[2]]); }
    // storage tank (insulated, with end caps)
    const tankM = new THREE.MeshPhysicalMaterial({ color: 0xe9ebe8, roughness: 0.35, roughnessMap: W.rough, clearcoat: 0.4 });
    W.tank = W.group(W.cyl(TR, TR, TL, tankM, 0, 0, 0, 48)); W.tank.children[0].rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { const c = W.cyl(TR + 0.01, TR + 0.01, 0.05, W.mat.galv, s * TL / 2, 0, 0, 48); c.rotation.z = Math.PI / 2; W.tank.add(c); }
    for (const x of [-0.35, 0.35]) { const b = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.005, 0.012, 8, 48), W.mat.galv); b.rotation.y = Math.PI / 2; b.position.x = x; W.tank.add(b); }
    W.tank.position.set(...TK);
    W.tankCut = W.group(); W.tankCut.position.set(...TK); // insulation cut-away view
    W.tankCut.add(W.cyl(TR - 0.06, TR - 0.06, TL - 0.1, new THREE.MeshPhysicalMaterial({ color: 0xc0281a, roughness: 0.2, emissive: 0x5a0800, transparent: true, opacity: 0.85 }), 0, 0, 0, 40)); W.tankCut.children[0].rotation.z = Math.PI / 2;
    // thermosiphon pipes: hot from top of collector to the upper tank, cold from tank bottom to collector bottom
    const hotA = cp(CW / 2 - 0.12, -CL / 2 + 0.12, 0.035), coldA = cp(-CW / 2 + 0.12, CL / 2 - 0.12, 0.035);
    W.hotP = W.tube([hotA, [hotA[0] + 0.12, hotA[1] + 0.05, hotA[2] - 0.05], [TK[0] + 0.5, TK[1] + 0.05, TK[2] + TR + 0.06], [TK[0] + 0.5, TK[1] + 0.1, TK[2] + TR * 0.6]], 0.025, W.mat.copper, 0.1); W.add(W.hotP);
    W.coldP = W.tube([[TK[0] - 0.5, TK[1] - TR * 0.7, TK[2] + TR * 0.5], [TK[0] - 0.62, TK[1] - TR - 0.1, TK[2] + 0.2], [coldA[0] - 0.12, coldA[1] - 0.04, coldA[2] + 0.04], coldA], 0.025, W.mat.copper, 0.1); W.add(W.coldP);
    W.hotF = W.add(W.flow([hotA, [hotA[0] + 0.12, hotA[1] + 0.05, hotA[2] - 0.05], [TK[0] + 0.5, TK[1] + 0.05, TK[2] + TR + 0.06], [TK[0] + 0.5, TK[1] + 0.1, TK[2] + TR * 0.6]], '#ff5a2a', 0.03, 5));
    W.coldF = W.add(W.flow([[TK[0] - 0.5, TK[1] - TR * 0.7, TK[2] + TR * 0.5], [TK[0] - 0.62, TK[1] - TR - 0.1, TK[2] + 0.2], [coldA[0] - 0.12, coldA[1] - 0.04, coldA[2] + 0.04], coldA], '#3a9cff', 0.03, 5));
    W.coilF = new THREE.Mesh(new THREE.TubeGeometry(path, 600, 0.025, 8, false), W.flow([[0, 0, 0], [0, 0, 1]]).material.clone()); W.coilF.material.color.set(new THREE.Color('#ff7a2a').multiplyScalar(1.6)); W.coilF.material.alphaMap.repeat.set(60, 1); W.coilF.userData.flowDash = 1; W.coilF.userData.noAO = true; C.add(W.coilF);
    // sunlight rays, wind, trapped heat
    const sd = [0.535, 0.726, 0.431];
    W.rays = [...Array(6)].map((_, i) => { const p = cp(-0.4 + (i % 3) * 0.4, -0.5 + Math.floor(i / 3) * 0.9, 0.06); return W.add(W.flow([[p[0] + sd[0] * 4, p[1] + sd[1] * 4, p[2] + sd[2] * 4], p], '#ffd36a', 0.008, 3)); });
    W.wind = [...Array(7)].map((_, i) => { const p = cp(0, -0.7 + i * 0.23, 0.12); return W.add(W.flow([[p[0] - 2.2, p[1] + 0.1, p[2]], [p[0], p[1] + 0.05, p[2] + 0.05], [p[0] + 2.2, p[1] + 0.2, p[2] - 0.1]], '#e8f6ff', 0.012, 3)); });
    W.trap = [...Array(4)].map((_, i) => { const a = cp(-0.4 + i * 0.27, 0.6, 0.06), b = cp(-0.3 + i * 0.27, -0.6, 0.065), c2 = cp(-0.4 + i * 0.27, 0.0, 0.065); const f = W.flow([a, b, c2, a], '#ff8a3a', 0.012, 3); W.add(f); return f; });
    W.heatOut = W.wind.map(() => null);
    // hot water pipe down to the bathroom tap
    W.downP = W.tube([[TK[0] + TL / 2 - 0.05, TK[1] - 0.05, TK[2]], [TK[0] + TL / 2 + 0.25, TK[1] - 0.2, TK[2]], [2.45, 2.75, TK[2] + 0.1], [2.62, 2.5, 0.2], [2.62, 1.6, 0.85], [TAP[0], TAP[1] + 0.12, TAP[2]]], 0.02, W.mat.copper, 0.02, 160); W.add(W.downP);
    W.tap = W.group(W.cyl(0.03, 0.03, 0.14, W.mat.brass, 0, 0, 0, 20), W.cyl(0.018, 0.018, 0.08, W.mat.brass, 0.06, -0.04, 0, 16), W.box(0.09, 0.02, 0.02, W.mat.red, 0, 0.09, 0, 0.004)); W.tap.position.set(...TAP); W.tap.children[0].rotation.z = Math.PI / 2;
    W.tapJet = W.stream(0.012, 0.6, 0xe6f2f8, 0.4); W.tapJet.position.set(TAP[0] + 0.1, TAP[1] - 0.08, TAP[2]); W.add(W.tapJet);
    W.steam = W.smoke(TAP[0] + 0.12, TAP[1] - 0.5, TAP[2], 0.12, 8, 0xf4f4f4, 9);
    W.basin = W.place('wooden_bucket_02', TAP[0] + 0.12, TAP[2], 0.9, 0.3);
    // window glow for night
    W.glow = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.56), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.0, 0.9) })); W.glow.position.set(5 * 0.22, 1.4, 2.04); W.glow.userData.noAO = true; W.add(W.glow);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot;
    const fireOn = t < LS[1]; W.fireA.userData.update(t, fireOn ? 1 : 0); W.smokeA.userData.update(t, fireOn ? 1 : 0, 3); W.potOnFire.visible = W.potRim.visible = fireOn;
    const coilK = pr(t, LS[2] - 0.2, LS[2] + 1.2); W.coll.visible = t > LS[2] - 0.2; W.coil.scale.set(1, 1, Math.max(0.01, eo(coilK)));
    const paint = sm(pr(t, Wt('matte', 2) - 0.5, Wt('black', 2) + 0.8)); W.coilM.color.setRGB(lerp(0.76, 0.03, paint), lerp(0.48, 0.03, paint), lerp(0.29, 0.03, paint)); W.coilM.metalness = lerp(1, 0.0, paint); W.coilM.roughness = lerp(0.3, 0.65, paint);
    W.plate.visible = t > LS[5] - 0.1;
    // heat in the coil
    let heat = sm(pr(t, Wt('absorbs', 3), LS[4])); if (t > LS[4] && t < LS[5]) heat *= 1 - 0.75 * sm(pr(t, Wt('wind', 4), Wt('steals', 4) + 0.5)); if (t > LS[5]) heat = 0.35 + 0.65 * sm(pr(t, Wt('trapped', 6) - 0.5, LS[7]));
    if (s.night) heat = 0.15; W.coilM.emissive.setRGB(heat * 0.07, heat * 0.012, 0); W.coilM.emissiveIntensity = 1;
    W.coilF.visible = t > LS[9] && t < LS[11]; W.coilF.userData.speed = 0.5; W.coilF.material.opacity = 0.45;
    const boxK = pr(t, Wt('insulated', 5) - 0.2, Wt('box', 5) + 0.5), glK = pr(t, Wt('glass', 5) - 0.2, Wt('glass', 5) + 0.7);
    W.boxG.visible = boxK > 0; W.boxG.position.y = (1 - eo(boxK)) * 0.8; W.glass.visible = glK > 0; W.glass.position.y = 0.082 + (1 - eo(glK)) * 0.8;
    W.rays.forEach(r => { r.visible = (t > Wt('absorbs', 3) - 0.3 && t < LS[4] + 0.5) || (t > LS[6] && t < Wt('heat', 6)); r.userData.speed = 1.3; });
    W.wind.forEach(w => { w.visible = t > Wt('wind', 4) - 0.2 && t < LS[5]; w.userData.speed = 1.6; w.material.opacity = 0.5; });
    W.trap.forEach(f => { f.visible = t > Wt('heat', 6) - 0.2 && t < LS[7] + 1; f.userData.speed = 0.6; });
    const tankK = pr(t, Wt('storage', 8) - 0.3, Wt('tank', 8) + 0.6); W.tank.visible = tankK > 0; W.tank.position.y = TK[1] + (1 - eo(tankK)) * 2.5; W.rack.visible = t > LS[8] + 0.5;
    W.hotP.visible = W.coldP.visible = t > Wt('mounted', 8);
    W.hotF.visible = t > Wt('rises', 9) - 0.3 && t < LS[11]; W.coldF.visible = t > Wt('cold', 10) - 0.3 && t < LS[11]; W.hotF.userData.speed = W.coldF.userData.speed = 0.8;
    const cut = !!s.cutTank; W.tank.children[0].material.transparent = cut; W.tank.children[0].material.opacity = cut ? 0.25 : 1; W.tank.children[0].material.depthWrite = !cut; W.tankCut.visible = cut;
    W.downP.visible = W.tap.visible = t > LS[12] - 0.1; const tapOn = t > Wt('tap', 12) - 0.1; W.tapJet.visible = tapOn; W.steam.userData.update(t, tapOn ? 0.5 : 0, 0.8); W.basin.visible = t > LS[12] - 0.1;
    W.glow.visible = !!s.night;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), RF = [RK[0], RK[1] + 0.5, RK[2]];
    sh(0, L(1), { cam: [0.8, 1.2, 5.6], cam2: [0.3, 1.0, 5.0], look: [-1.6, 0.4, 3.2], fov: 40, shadow: 4, focus: [-1.6, 0.3, 3.2], robot: { at: [-2.5, 0, 2.5], ry: 0.7, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [6.5, 2.2, 10.5], cam2: [6.0, 3.0, 9.8], look: [0, 2.2, 0], fov: 40, shadow: 7, focus: [0, 1.5, 0] });
    sh(L(2), L(3), { cam: [1.9, 3.9, 2.2], cam2: [1.6, 3.7, 1.9], look: RF, fov: 40, shadow: 2.5, focus: RF, robot: { at: [-0.75, RK[1] - 0.02, 0.85], ry: 0.9, anim: 'Idle' } });
    sh(L(3), L(4), { cam: [2.2, 4.2, 2.8], look: RF, fov: 40, shadow: 2.5, focus: RF });
    sh(L(4), L(5), { cam: [0.1, 3.4, 2.6], look: RF, fov: 44, shadow: 2.5, focus: RF });
    sh(L(5), L(6), { cam: [1.6, 3.8, 2.0], cam2: [1.3, 3.6, 1.8], look: RF, fov: 40, shadow: 2.5, focus: RF, robot: { at: [-0.8, RK[1] - 0.02, 0.85], ry: 0.9, anim: 'Idle', seq: [[2.5, 'Yes']] } });
    sh(L(6), L(7), { cam: cp(0.35, 1.3, 1.1), look: cp(0, -0.1, 0), fov: 42, shadow: 2, focus: RF });
    sh(L(7), L(8), { cam: [3.6, 4.0, 4.4], look: RF, fov: 40, shadow: 3, focus: RF });
    sh(L(8), L(9), { cam: [2.6, 4.4, 2.0], cam2: [2.2, 4.2, 1.6], look: [RK[0], RK[1] + 0.8, RK[2] - 0.5], fov: 40, shadow: 3, focus: RF });
    sh(L(9), L(11), { cam: [2.6, 3.8, 1.7], cam2: [2.4, 3.9, 1.3], look: [RK[0], RK[1] + 0.7, RK[2] - 0.4], fov: 42, shadow: 3, focus: RF });
    sh(L(11), L(12), { night: true, cutTank: true, cam: [3.6, 4.2, 3.6], look: [RK[0], RK[1] + 0.7, RK[2] - 0.4], fov: 40, shadow: 3, focus: RF });
    sh(L(12), L(13), { cam: [5.3, 1.5, 2.6], look: [TAP[0], 1.1, TAP[2] - 0.1], fov: 42, shadow: 3, focus: TAP, robot: { at: [3.5, 0, -0.1], ry: -0.9, anim: 'Idle', seq: [[1.8, 'ThumbsUp']] } });
    sh(L(13), C.DUR + 1, { cam: [5.6, 2.6, 6.2], cam2: [6.8, 4.4, 8.0], look: [0.6, 2.3, 0], fov: 42, shadow: 7, focus: [0.6, 1.8, 0], robot: { at: [3.4, 0, 1.8], ry: -0.4, anim: 'Idle', seq: [[0.4, 'Wave']] } });
    return sh.list;
  },
  labels: [['smoky', 0, 'SMOKY FIRE', 'p'], ['free', 1, 'FREE SUNLIGHT', 'ok'], ['copper', 2, 'COPPER COIL', 'n'], ['black', 2, 'MATTE BLACK', 'n'], ['absorbs', 3, 'ABSORBS HEAT', 'ok'],
    ['wind', 4, 'WIND', 'p'], ['steals', 4, 'HEAT LOST', 'p'], ['insulated', 5, 'INSULATED BOX', 'n'], ['glass', 5, 'GLASS COVER', 'n'], ['trapped', 6, 'HEAT TRAPPED', 'ok'],
    ['only', 7, 'ONLY WHILE SUNNY', 'p'], ['storage', 8, 'STORAGE TANK', 'n'], ['rises', 9, 'HOT WATER RISES', 'n'], ['sinks', 10, 'COLD WATER SINKS', 'n'], ['pump', 10, 'NO PUMP', 'ok'],
    ['night', 11, 'STAYS HOT AT NIGHT', 'ok'], ['tap', 12, 'HOT TAP', 'ok'], ['heater', 13, 'SOLAR WATER HEATER', 'ok']],
  pins: [['STORAGE TANK', [TK[0], TK[1] + 0.35, TK[2]]], ['GLASS COLLECTOR', cp(0, 0.2, 0.1)], ['HOT WATER PIPE', [2.62, 2.2, 0.45]], ['TAP', [TAP[0], TAP[1] + 0.15, TAP[2]]]],
}, AS);
