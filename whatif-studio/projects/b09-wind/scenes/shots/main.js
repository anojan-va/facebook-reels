// Small wind turbine — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01'], tex: ['leafy_grass', 'dry_ground_01', 'clay_plaster', 'corrugated_iron_02'],
  mod: ['rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'wooden_crate_01', 'barrel_03'] });
const H = 9, HOUSE = [-6.5, -2.5], BAT = [-3.6, 0, 0.6];

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.6 }, ground: { tex: 'leafy_grass', tint: '#d0d6b8', rep: 2.4, radius: 20 },
  build(W) {
    W.house = W.hut(HOUSE[0], HOUSE[1], 5, 3.8, 0.4, { tint: '#ebdfcc' }); W.place('shrub_03', 3.6, -4, 1.4, 0.3); W.place('shrub_04', -3.0, -5.5, 1.3, 1.1); W.place('rock_07', 3.2, 3.5, 0.9, 0.2); W.place('rock_09', -1.6, 3.2, 0.7, 1.0); W.place('barrel_03', -5.4, -5.2, 1, 0.3);
    W.winGlow = [W.house.userData.glow];
    W.porch = new THREE.PointLight(0xffb060, 0, 8, 2); W.porch.position.set(0.8, 2.0, 2.4); W.house.add(W.porch);
    // tower: tapered steel tube on a concrete pad, with guy wires
    W.pad = W.box(1.2, 0.2, 1.2, W.mat.concrete, 0, 0.1, 0, 0.02); W.add(W.pad);
    W.tower = new THREE.Group(); W.add(W.tower); const tw = W.cyl(0.09, 0.17, H, W.mat.galv, 0, H / 2, 0, 32); W.tower.add(tw); for (let k = 1; k < 4; k++) W.tower.add(W.cyl(0.18 - k * 0.022, 0.18 - k * 0.022, 0.05, W.mat.galv, 0, k * H / 4, 0, 32));
    W.guys = [0, 2.1, 4.2].map(a => { const g = W.line([0, H * 0.62, 0], [Math.cos(a) * 5, 0.05, Math.sin(a) * 5], 0.008, W.mat.steel); W.add(g); const anc = W.box(0.2, 0.1, 0.2, W.mat.concrete, Math.cos(a) * 5, 0.05, Math.sin(a) * 5, 0.01); W.add(anc); return [g, anc]; });
    // nacelle (yaws), rotor with 3 blades, tail vane
    W.nac = new THREE.Group(); W.nac.position.y = H + 0.1; W.tower.add(W.nac);
    const body = new THREE.MeshPhysicalMaterial({ color: 0xe8ebe8, roughness: 0.3, roughnessMap: W.rough, clearcoat: 0.5 });
    const gen = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 8, 24), body); gen.rotation.x = Math.PI / 2; gen.castShadow = true; W.nac.add(gen, W.cyl(0.07, 0.09, 0.2, W.mat.galv, 0, -0.15, 0, 20));
    W.rotor = new THREE.Group(); W.rotor.position.z = 0.55; W.nac.add(W.rotor);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), body); hub.rotation.x = Math.PI / 2; hub.castShadow = true; W.rotor.add(hub);
    const bs = new THREE.Shape(); bs.moveTo(-0.06, 0.1); bs.quadraticCurveTo(-0.13, 0.5, -0.07, 1.9); bs.lineTo(-0.02, 2.0); bs.quadraticCurveTo(0.08, 0.9, 0.06, 0.1); bs.lineTo(-0.06, 0.1);
    const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); bg.translate(0, 0, -0.01);
    W.blades = [0, 1, 2].map(i => { const b = new THREE.Mesh(bg, body); b.rotation.z = i * Math.PI * 2 / 3; b.rotation.y = 0.18; b.castShadow = true; const p = new THREE.Group(); p.rotation.z = i * Math.PI * 2 / 3; const bb = new THREE.Mesh(bg, body); bb.rotation.y = 0.2; bb.castShadow = true; p.add(bb); W.rotor.add(p); return p; });
    W.blur = new THREE.Mesh(new THREE.RingGeometry(0.2, 2.0, 64), new THREE.MeshBasicMaterial({ color: 0xe8ebe8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); W.blur.position.z = 0.02; W.blur.userData.noAO = true; W.rotor.add(W.blur);
    W.tail = new THREE.Group(); W.tail.position.z = -0.3; W.nac.add(W.tail); W.tail.add(W.line([0, 0, 0], [0, 0.1, -1.6], 0.025, W.mat.galv));
    const fin = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-0.9, 0.1), new THREE.Vector2(-1.0, 0.65), new THREE.Vector2(-0.3, 0.5)]); const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.015, bevelEnabled: false }); fg.rotateY(Math.PI / 2);
    const finM = new THREE.MeshPhysicalMaterial({ color: 0xc8352a, roughness: 0.4, clearcoat: 0.4, side: THREE.DoubleSide }); W.fin = new THREE.Mesh(fg, finM); W.fin.position.set(0, -0.15, -0.9); W.fin.castShadow = true; W.tail.add(W.fin);
    W.brake = W.box(0.12, 0.08, 0.06, W.mat.yellow, 0.16, 0.05, 0.3, 0.01); W.nac.add(W.brake);
    // cable down the tower, along the ground to the battery bank
    W.cable = W.tube([[0.12, H, 0.1], [0.19, 0.4, 0.1], [0.4, 0.05, 0.3], [BAT[0] + 0.8, 0.04, BAT[2] + 0.1], [BAT[0] + 0.5, 0.3, BAT[2]]], 0.02, W.mat.rubber, 0.02, 200); W.add(W.cable);
    W.cableF = W.add(W.flow([[0.19, 1.2, 0.1], [0.19, 0.4, 0.1], [0.4, 0.05, 0.3], [BAT[0] + 0.8, 0.04, BAT[2] + 0.1], [BAT[0] + 0.5, 0.3, BAT[2]]], '#ffd84a', 0.028, 14));
    W.bat = W.group(W.box(1.2, 0.06, 0.6, W.mat.woodDark, 0, 0.42, 0, 0.01), W.box(1.2, 0.06, 0.6, W.mat.woodDark, 0, 0.02, 0, 0.01)); W.bat.position.set(...BAT);
    W.cells = []; for (let i = 0; i < 6; i++) { const c = W.box(0.17, 0.3, 0.26, new THREE.MeshPhysicalMaterial({ color: 0x2a3a50, roughness: 0.4, clearcoat: 0.3 }), -0.47 + i * 0.19, 0.2, 0, 0.012); W.bat.add(c); W.bat.add(W.cyl(0.015, 0.015, 0.03, W.mat.red, -0.47 + i * 0.19 - 0.04, 0.36, 0.06, 8), W.cyl(0.015, 0.015, 0.03, W.mat.dark, -0.47 + i * 0.19 + 0.04, 0.36, 0.06, 8)); W.cells.push(c); }
    W.charge = W.box(1.12, 0.03, 0.02, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 2.6, 0.5) }), 0, 0.37, 0.15, 0.004); W.charge.userData.noAO = true; W.charge.geometry.translate(0.56, 0, 0); W.charge.position.x = -0.56; W.bat.add(W.charge);
    // wind ribbons (direction set per frame)
    W.winds = [...Array(12)].map((_, i) => { const r = rngf(40 + i); const y = 1 + r() * (H + 1), z = (r() - 0.5) * 8; const f = W.flow([[8, y, z], [0, y + 0.2, z + 0.3], [-8, y, z - 0.2]], '#e9f6ff', 0.012, 5); W.add(f); return f; });
    W.dir = 0;
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, night = !!s.night;
    // tower raising
    const raise = pr(t, LS[2] - 0.2, LS[2] + 2.0); W.tower.visible = W.pad.visible = t > LS[2] - 0.3; W.tower.rotation.z = (1 - sm(raise)) * Math.PI / 2 * 0.96; W.guys.forEach(([g, a]) => { g.visible = raise >= 1; a.visible = t > LS[2] - 0.3; });
    const nK = pr(t, Wt('blades', 3) - 0.8, Wt('generator', 3) + 0.3); W.nac.visible = t > LS[3] - 0.2; W.blades.forEach((b, i) => { b.visible = nK > (i + 1) / 4; });
    const tailOn = t > Wt('tail', 6) - 0.3; W.tail.visible = tailOn; W.tail.scale.setScalar(tailOn ? Math.max(0.01, eo(pr(t, Wt('tail', 6) - 0.3, Wt('tail', 6) + 0.5))) : 0.01);
    // yaw: facing +z until tail, then into the wind (+x); storm: furl away
    const face = sm(pr(t, Wt('steers', 6), Wt('steers', 6) + 1.6)), furl = sm(pr(t, Wt('folds', 11) - 0.3, Wt('folds', 11) + 1.4)) * (1 - sm(pr(t, LS[12], LS[12] + 1.0)));
    W.nac.rotation.y = face * Math.PI / 2 - furl * 1.2; W.tail.rotation.y = furl * 1.25;
    W.brake.visible = t > Wt('brake', 11) - 0.3;
    // rotor speed profile (integrated so the rotation is continuous)
    const spd = x => { if (x < LS[4]) return 0; let v = 2.5; if (x > Wt('changing', 4)) v = 2.5 * (1 - 0.8 * sm(pr(x, Wt('changing', 4), LS[5]))); if (x > LS[5]) v = 0.4; if (x > Wt('steers', 6)) v = lerp(0.4, 7, sm(pr(x, Wt('steers', 6), LS[7] + 1))); if (x > LS[8]) v = 7 * (0.6 + 0.4 * Math.abs(Math.sin(x * 1.3))); if (x > LS[10]) v = lerp(7, 22, sm(pr(x, LS[10], Wt('far', 10)))); if (x > Wt('brake', 11)) v = lerp(22, 4, sm(pr(x, Wt('brake', 11), LS[12]))); if (x > LS[12]) v = 5; return v; };
    let ang = 0; for (let x = 0; x < t; x += 1 / 24) ang += spd(x) / 24; W.rotor.rotation.z = -ang; const v = spd(t); W.blur.material.opacity = Math.max(0, Math.min(0.12, (v - 9) / 60));
    // wind ribbons: blow from +x; storm = more, faster
    const storm = t > LS[10] && t < LS[12]; W.winds.forEach((f, i) => { f.visible = (t > LS[1] - 0.2 && t < LS[2] + 0.5) || (t > LS[4] && t < LS[8]) || (storm && i < 12) || (t > LS[8] && t < LS[9] && i % 2 === 0); f.userData.speed = storm ? 3.0 : 1.4; f.material.opacity = storm ? 0.45 : 0.25; });
    // power: cable flow + battery charge; lights flicker then steady at night
    W.cable.visible = t > Wt('cable', 9) - 0.5; W.bat.visible = t > Wt('batteries', 9) - 0.6;
    W.cableF.visible = W.cable.visible && v > 1; W.cableF.userData.speed = 0.3 + v * 0.08;
    const chg = sm(pr(t, Wt('batteries', 9), C.DUR)); W.charge.scale.x = Math.max(0.02, 0.15 + 0.85 * chg);
    const lit = t > LS[7] + 1.0; const flick = t > LS[8] && t < LS[9] ? (Math.sin(t * 9) * Math.sin(t * 3.7) > 0 ? 1 : 0.1) : 1;
    W.winGlow[0].visible = lit && flick > 0.5; W.porch.intensity = night ? 6 : 0;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), TOP = [0, H, 0];
    sh(0, L(1), { night: true, cam: [-1.2, 1.6, 4.2], cam2: [-1.8, 1.5, 3.4], look: [HOUSE[0], 1.4, HOUSE[1]], fov: 42, shadow: 7, focus: [HOUSE[0], 1, HOUSE[1]], robot: { at: [-3.2, 0, 0.9], ry: -1.0, anim: 'Idle', seq: [[1.8, 'No']] } });
    sh(L(1), L(2), { cam: [6, 2.4, 9], cam2: [5, 3.4, 8], look: [0, 3.0, 0], fov: 44, shadow: 8 });
    sh(L(2), L(3), { cam: [7.6, 3.4, 11], cam2: [7.0, 4.0, 10.2], look: [0, 4.6, 0], fov: 44, shadow: 10, focus: [0, 4, 0], robot: { at: [1.4, 0, 1.6], ry: -0.6, anim: 'Idle', seq: [[1.5, 'Yes']] } });
    sh(L(3), L(4), { cam: [1.6, H + 0.6, 3.2], cam2: [1.2, H + 0.3, 2.8], look: TOP, fov: 40, shadow: 4, focus: TOP });
    sh(L(4), L(6), { cam: [2.4, H - 0.8, 5.2], look: [0, H - 0.2, 0], fov: 42, shadow: 5, focus: TOP });
    sh(L(6), L(7), { cam: [-3.6, H - 0.4, 3.4], cam2: [-3.2, H - 0.2, 2.6], look: [0, H, -0.2], fov: 40, shadow: 5, focus: TOP });
    sh(L(7), L(8), { cam: [6.2, H - 1.6, 2.2], look: [0, H - 0.4, 0], fov: 40, shadow: 5, focus: TOP });
    sh(L(8), L(9), { cam: [HOUSE[0] + 4.6, 1.8, HOUSE[1] + 5.4], look: [HOUSE[0], 1.4, HOUSE[1]], fov: 42, shadow: 6, focus: [HOUSE[0], 1, HOUSE[1]] });
    sh(L(9), L(10), { cam: [BAT[0] + 1.5, 1.0, BAT[2] + 2.0], cam2: [BAT[0] + 1.2, 0.9, BAT[2] + 1.6], look: [BAT[0], 0.3, BAT[2]], fov: 40, shadow: 3, focus: BAT, robot: { at: [BAT[0] - 1.0, 0, BAT[2] + 0.6], ry: 0.9, anim: 'Idle', seq: [[1.6, 'ThumbsUp']] } });
    sh(L(10), L(11), { wx: 'storm', shake: 0.03, cam: [6.0, H - 1.4, 4.4], look: [0, H - 0.2, 0], fov: 42, shadow: 6, focus: TOP });
    sh(L(11), L(12), { wx: 'rain', cam: [-4.2, H - 0.6, 3.6], cam2: [-4.6, H - 1.0, 3.0], look: [0, H, 0], fov: 40, shadow: 5, focus: TOP });
    sh(L(12), L(13), { night: true, cam: [HOUSE[0] + 3.0, 1.7, HOUSE[1] + 6.0], cam2: [HOUSE[0] + 3.4, 2.0, HOUSE[1] + 6.8], look: [HOUSE[0] + 0.6, 1.6, HOUSE[1]], fov: 44, shadow: 8, focus: [HOUSE[0], 1, HOUSE[1]] });
    sh(L(13), C.DUR + 1, { cam: [7.4, 2.4, 10.4], cam2: [9.0, 4.4, 13.0], look: [-1.6, 4.0, 0], fov: 46, shadow: 10, focus: [-1, 3, 0], robot: { at: [1.6, 0, 1.8], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['electricity', 0, 'NO ELECTRICITY', 'p'], ['wind', 1, 'CONSTANT WIND', 'ok'], ['tower', 2, '9 M TOWER', 'n'], ['stronger', 2, 'STRONGER WIND UP HIGH', 'ok'], ['blades', 3, '3 BLADES', 'n'], ['generator', 3, 'GENERATOR', 'n'],
    ['changing', 4, 'WIND CHANGES DIRECTION', 'p'], ['side', 5, 'SIDE WIND: NO SPIN', 'p'], ['tail', 6, 'TAIL VANE', 'n'], ['power', 7, 'POWER!', 'ok'], ['gust', 8, 'POWER COMES & GOES', 'p'],
    ['batteries', 9, 'BATTERY BANK', 'n'], ['storm', 10, 'STORM', 'p'], ['far', 10, 'OVERSPEED', 'p'], ['brake', 11, 'BRAKE', 'n'], ['folds', 11, 'FOLDING TAIL', 'n'], ['lights', 12, 'LIGHTS AT NIGHT', 'ok'], ['wind', 13, 'WIND TURBINE', 'ok']],
  pins: [['BLADES', [0, H + 1.4, 0.6]], ['TAIL VANE', [-1.3, H + 0.5, -0.1]], ['TOWER', [0.3, H * 0.45, 0]], ['BATTERIES', [BAT[0], 0.8, BAT[2]]]],
}, AS);
