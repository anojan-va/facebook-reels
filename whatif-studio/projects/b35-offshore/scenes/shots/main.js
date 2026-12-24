// Offshore wind farm — photoreal Three.js build reel. Main turbine at origin (sea y=0, seabed y=-12), rotor faces +z then yaws to +x. Farm grid spacing 22 toward -z/+x; substation (50,0,26); land at x≈-95.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['coast_sand_01', 'leafy_grass', 'metal_plate', 'clay_plaster', 'dirty_concrete'], mod: ['shrub_03', 'shrub_04'] });
const HUB = 17.3, BL = 8, cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'goegap', sunI: 2.6 }, ground: { tex: 'coast_sand_01', rep: 18, radius: 260, center: [0, -12, 0] },
  build(W) {
    const r = rngf(35), white = new THREE.MeshPhysicalMaterial({ color: 0xf2f3f4, roughness: 0.35, clearcoat: 0.4, transparent: true, opacity: 1 }), yel = new THREE.MeshPhysicalMaterial({ color: 0xf0c020, roughness: 0.45 });
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), W.waterM('#2c6478', 0.88, 70)); W.sea.rotation.x = -Math.PI / 2; W.sea.renderOrder = 4; W.add(W.sea);
    // land (line 0): grassy ridge with hills, trees, houses
    const grass = W.pbr('leafy_grass', { rep: 8, tint: '#8aa860' }); W.land = W.add(W.sph(40, grass, -100, -6, 0, 48)); W.land.scale.y = 0.26;
    W.hills = [[-78, -14, 7], [-84, 10, 9], [-72, 4, 5]].map(([x, z, rr]) => { const h = W.add(W.sph(rr, grass, x, 2.5, z, 32)); h.scale.y = 0.55; return h; });
    for (let i = 0; i < 40; i++) { const x = -64 - r() * 20, z = -16 + r() * 32; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 2.2 + r() * 2, r() * 6, 4.0 - (x + 64) * -0.02); }
    W.houses = [...Array(8)].map((_, i) => W.hut(-66 - (i % 4) * 4, -6 + Math.floor(i / 4) * 8, 2.6, 2.2, r(), { tint: '#e8dccb', h: 2.2 })); W.houses.forEach(h => { h.position.y = 3.9; });
    const fl = (pts, c, rr, rep) => W.add(W.flow(pts, c, rr, rep));
    W.landWind = [3, 5, 7].map((y, i) => fl([[-40, y + 2, -4 + i * 4], [-58, y + 1, -4 + i * 4], [-63, y + 4, -3 + i * 4], [-68, y + 1.5, -5 + i * 4], [-72, y + 5, -3 + i * 4], [-80, y + 2, -4 + i * 4]], '#ffffff', 0.12, 6));
    // wind fields: from +z (initial) and from +x (after the change)
    W.windZ = []; W.windX = []; for (let i = 0; i < 14; i++) { const a = -12 + (i % 7) * 4, y = 6 + Math.floor(i / 7) * 9 + r() * 2; W.windZ.push(fl([[a, y, 30], [a, y, 0], [a, y, -30]], '#ffffff', 0.09, 6)); W.windX.push(fl([[30, y, a], [0, y, a], [-30, y, a]], '#ffffff', 0.09, 6)); }
    W.seaWind = [0, 1, 2, 3].map(i => fl([[-10 + i * 4, 2 + i * 1.6, 30], [-10 + i * 4, 2 + i * 1.6, -40]], '#ffffff', 0.1, 6));
    // pile + transition piece + platform
    W.pile = W.add(W.cyl(0.45, 0.45, 22, new THREE.MeshPhysicalMaterial({ color: 0x5a6470, metalness: 0.7, roughness: 0.4 }), 0, -10, 0, 40));
    W.tp = W.add(W.group(W.cyl(0.52, 0.52, 1.8, yel, 0, 1.5, 0, 40), W.cyl(1.3, 1.3, 0.08, W.pbr('metal_plate', { rep: 1, tint: '#9aa0a8' }), 0, 2.42, 0, 40), ...[...Array(16)].map((_, i) => W.cyl(0.02, 0.02, 0.5, W.mat.galv, Math.cos(i / 16 * 6.283) * 1.25, 2.7, Math.sin(i / 16 * 6.283) * 1.25, 6)), new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.025, 6, 48).rotateX(Math.PI / 2).translate(0, 2.95, 0), W.mat.galv)));
    W.bolts = W.add(W.group(...[...Array(20)].map((_, i) => W.cyl(0.03, 0.03, 0.08, W.mat.steel, Math.cos(i / 20 * 6.283) * 0.48, 2.5, Math.sin(i / 20 * 6.283) * 0.48, 6))));
    W.tower = W.add(W.cyl(0.28, 0.42, HUB - 2.6, white, 0, 2.45 + (HUB - 2.6) / 2, 0, 40));
    // top: nacelle + generator + rotor (yaw group)
    W.top = new THREE.Group(); W.top.position.set(0, HUB, 0); W.add(W.top);
    W.nacM = white.clone(); W.nac = W.box(0.85, 0.85, 2.3, W.nacM, 0, 0, -0.35, 0.12); W.top.add(W.nac);
    W.gen = new THREE.Group(); W.top.add(W.gen); const gc = W.cyl(0.32, 0.32, 0.7, new THREE.MeshPhysicalMaterial({ color: 0x2f6a48, metalness: 0.5, roughness: 0.35 }), 0, 0, 0.1, 28); gc.rotation.x = Math.PI / 2; const sh = W.cyl(0.08, 0.08, 1.4, W.mat.steel, 0, 0, -0.2, 14); sh.rotation.x = Math.PI / 2; const gb = W.box(0.5, 0.5, 0.6, W.mat.dark, 0, 0, -0.75, 0.04); W.gen.add(gc, sh, gb);
    W.rotor = new THREE.Group(); W.rotor.position.set(0, 0, 1.0); W.top.add(W.rotor); const sp = W.sph(0.42, white, 0, 0, 0.1, 24); sp.scale.z = 1.4; W.rotor.add(sp);
    const bladeG = () => { const g = new THREE.BoxGeometry(0.62, BL, 0.12, 2, 16, 1); g.translate(0, BL / 2 + 0.3, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - 0.78 * cl((y - 0.3) / BL); p.setX(i, p.getX(i) * k + (y < 1.5 ? 0 : 0.08 * k)); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
    W.bladeGeo = bladeG(); W.blades = [0, 1, 2].map(i => { const arm = new THREE.Group(); arm.rotation.z = i / 3 * 6.283; W.rotor.add(arm); const pitch = new THREE.Group(); arm.add(pitch); const b = new THREE.Mesh(W.bladeGeo, white); b.castShadow = true; pitch.add(b); return { arm, pitch, b }; });
    // pile-driving vessel + hammer
    W.ship = W.add(W.group(W.box(3.2, 1.0, 9, W.pbr('metal_plate', { rep: 2, tint: '#c84a30' }), 4.4, 0.2, 2, 0.05), W.box(2.4, 1.6, 2.2, W.mat.white, 4.4, 1.5, 5.2, 0.05), W.box(0.4, 9, 0.4, yel, 3.2, 5, 0, 0.02), W.box(4.6, 0.35, 0.35, yel, 1.2, 9.3, 0, 0.02)));
    W.hammer = W.add(W.group(W.cyl(0.6, 0.6, 1.8, new THREE.MeshPhysicalMaterial({ color: 0x2a2c2e, metalness: 0.6, roughness: 0.4 }), 0, 0, 0, 32), W.cyl(0.012, 0.012, 6, W.mat.dark, 0, 3.9, 0, 4)));
    // xray section: seabed block + water slab (behind the pile)
    W.xray = [W.add(W.box(18, 14, 10, W.pbr('coast_sand_01', { rep: 1.5, tint: '#c8aa80' }), 0, -19, -5.01, 0.01)), W.add(W.box(18, 12, 10, new THREE.MeshPhysicalMaterial({ color: 0x3a8ab0, transparent: true, opacity: 0.25, depthWrite: false }), 0, -6, -5.01, 0.01))];
    W.depthF = W.add(W.flow([[1.6, -12, 0.5], [1.6, -17, 0.5], [1.6, -21, 0.5]], '#ffd24a', 0.08, 4));
    // football pitch comparison (line 5)
    const pT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 384; const g = c.getContext('2d'); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#3f8a3a' : '#479a40'; g.fillRect(0, i * 32, 256, 32); } g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(8, 8, 240, 368); g.beginPath(); g.moveTo(8, 192); g.lineTo(248, 192); g.stroke(); g.beginPath(); g.arc(128, 192, 36, 0, 6.283); g.stroke(); g.strokeRect(68, 8, 120, 56); g.strokeRect(68, 320, 120, 56); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    W.pitchG = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 7.6), new THREE.MeshStandardMaterial({ map: pT, roughness: 0.8 })); W.pitchG.rotation.x = -Math.PI / 2; W.pitchG.position.set(-30, 0.25, -12); W.add(W.pitchG); W.pitchB = new THREE.Mesh(W.bladeGeo, white); W.pitchB.rotation.z = -Math.PI / 2; W.pitchB.position.set(-32.55 - 0.3, 0.42, -16.2); W.add(W.pitchB);
    W.pitchF = W.add(W.flow([[-32.55, 0.5, -16.8], [-27.45, 0.5, -16.8]], '#ffd24a', 0.05, 3));
    // farm (simplified turbines) + substation + cables
    const mini = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); W.add(g); g.add(W.cyl(0.52, 0.52, 1.8, yel, 0, 1.5, 0, 20), W.cyl(0.28, 0.42, HUB - 2.6, white, 0, 2.45 + (HUB - 2.6) / 2, 0, 20)); const top = new THREE.Group(); top.position.y = HUB; g.add(top); top.add(W.box(0.85, 0.85, 2.3, white, 0, 0, -0.35, 0.1)); const ro = new THREE.Group(); ro.position.z = 1.0; top.add(ro); ro.add(W.sph(0.42, white, 0, 0, 0.1, 16)); for (let i = 0; i < 3; i++) { const a = new THREE.Group(); a.rotation.z = i / 3 * 6.283; ro.add(a); a.add(new THREE.Mesh(W.bladeGeo, white)); } top.rotation.y = Math.PI / 2; return { g, ro, ph: r() * 6 }; };
    W.farm = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (!i && !j) continue; W.farm.push(mini(i * 22, -j * 22)); }
    W.sub = W.add(W.group(...[[-2, -2], [2, -2], [-2, 2], [2, 2]].map(([a, b]) => W.cyl(0.25, 0.25, 18, yel, 50 + a, -5, 26 + b, 12)), W.box(6, 0.4, 6, W.pbr('metal_plate', { rep: 2 }), 50, 4.2, 26, 0.02), W.box(4.6, 3, 4.6, W.pbr('clay_plaster', { rep: 1, tint: '#e8e8e4' }), 50, 5.9, 26, 0.03)));
    const cabM = new THREE.MeshStandardMaterial({ color: 0xff8a20, emissive: new THREE.Color(1.2, 0.5, 0.1), emissiveIntensity: 0.6 }); W.cables = []; W.cableF = [];
    const turbs = [[0, 0], ...W.farm.map(f => [f.g.position.x, f.g.position.z])]; turbs.forEach(([x, z]) => { const p = [[x, -11.85, z], [lerp(x, 50, 0.5), -11.85, lerp(z, 26, 0.5)], [50, -11.85, 26]]; W.cables.push(W.add(W.tube(p, 0.12, cabM, 0.3, 30))); W.cableF.push(fl(p, '#ffd24a', 0.16, 6)); });
    const ex = [[50, -11.85, 26], [10, -11.85, 30], [-40, -11.85, 26], [-62, -5, 22], [-70, 3.8, 20]]; W.cables.push(W.add(W.tube(ex, 0.2, cabM, 0.3, 60))); W.exF = fl(ex, '#ffd24a', 0.26, 14);
    W.pylon = W.add(W.group(W.box(0.4, 10, 0.4, W.mat.galv, -74, 9, 20, 0.01), W.box(5, 0.25, 0.25, W.mat.galv, -74, 13.5, 20, 0.01)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    // build: pile driving (line 2)
    const hits = pr(t, Wt('hammers', 2) - 0.4, LS[3] - 0.3), nh = Math.floor(hits * 7), ph = (hits * 7) % 1, drive = (nh + sm(cl(ph * 3))) / 7;
    W.pile.position.y = t < LS[2] ? 6 : lerp(-2, -10, Math.min(1, drive)); W.pile.visible = t > LS[2] - 0.2;
    W.hammer.visible = t > LS[2] - 0.2 && t < LS[3]; W.hammer.position.set(0, W.pile.position.y + 11 + 0.9 + (hits < 1 ? 0.8 * Math.max(0, Math.sin(ph * Math.PI)) : 0), 0); W.ship.visible = t > LS[2] - 0.2 && t < LS[4];
    W.depthF.visible = !!s.xray && t > Wt('deep', 2) - 0.6; W.depthF.userData.speed = 1.4;
    const tOn = sm(pr(t, Wt('bolts', 3) - 0.6, Wt('tower', 3) + 0.4)); W.tp.visible = t > Wt('bolts', 3) - 0.6; W.tower.visible = W.tp.visible; W.tower.position.y = 2.45 + (HUB - 2.6) / 2 + (1 - tOn) * 6; W.bolts.visible = t > Wt('top', 3) - 0.2 && t < LS[5];
    const nOn = sm(pr(t, Wt('housing', 4) - 0.6, Wt('generator', 4))); W.top.visible = t > Wt('housing', 4) - 0.6; W.top.position.y = HUB + (1 - nOn) * 5;
    W.blades.forEach((b, i) => { const k = eo(pr(t, Wt('three', 4) - 0.3 + i * 0.4, Wt('three', 4) + 0.3 + i * 0.4)); b.b.visible = k > 0.01; b.b.scale.set(1, Math.max(0.01, k), 1); });
    const ghost = !!s.ghost; W.nacM.opacity = ghost ? 0.22 : 1; W.nacM.depthWrite = !ghost; W.gen.visible = ghost;
    // rotor speed profile, integrated
    const om = (x) => { if (x < LS[6] - 0.3) return 0; if (x < LS[7]) return 0.55 * sm(pr(x, LS[6] - 0.3, Wt('spins', 6) + 0.6)); if (x < LS[8]) return lerp(0.55, 0.12, sm(pr(x, Wt('changes', 7) - 0.2, Wt('lose', 7) + 0.4))); if (x < LS[9]) return lerp(0.12, 0.55, sm(pr(x, Wt('turns', 8), LS[9]))); if (x < LS[10]) return 0.55 * (1 - sm(pr(x, Wt('twist', 9) - 0.3, Wt('slips', 9)))); return 0.55; };
    let ang = 0; for (let x = 0; x < t; x += 0.05) ang += om(x) * 0.05; W.rotor.rotation.z = -ang; W.farm.forEach(f => { f.ro.rotation.z = -(t * 0.55 + f.ph); });
    W.top.rotation.y = (Math.PI / 2) * sm(pr(t, Wt('whole', 8) - 0.2, Wt('wind', 8) + 0.4));
    const feather = sm(pr(t, Wt('twist', 9) - 0.4, Wt('sideways', 9) + 0.3)) * (1 - sm(pr(t, LS[10] - 0.3, LS[10] + 0.5))); W.blades.forEach(b => { b.pitch.rotation.y = 0.12 + 1.35 * feather; });
    // wind
    const f = (o, on, sp) => { o.visible = on; o.userData.speed = sp; };
    W.landWind.forEach(o => f(o, t < LS[1] + 0.2, 1.4)); W.seaWind.forEach(o => f(o, t > LS[1] - 0.3 && t < LS[2], 2.4));
    const zOn = t > LS[6] - 0.3 && t < Wt('changes', 7) + 0.2, xOn = t > Wt('changes', 7) - 0.2 && t < LS[10]; W.windZ.forEach(o => f(o, zOn, 2.0)); W.windX.forEach(o => f(o, xOn, s.wx === 'storm' ? 4.5 : 2.0));
    W.pitchG.visible = W.pitchB.visible = t > LS[5] - 0.3 && t < LS[6]; f(W.pitchF, W.pitchG.visible && t > Wt('longer', 5) - 0.3, 1.2);
    W.farm.forEach((m, i) => { m.g.visible = t > LS[10] - 0.5 + 0 * i; }); W.sub.visible = t > LS[10]; W.pylon.visible = t > LS[10];
    W.cables.forEach(c => { c.visible = t > Wt('cables', 11) - 0.5; }); W.cableF.forEach(o => f(o, t > Wt('carry', 11) - 0.4, 2.0)); f(W.exF, t > Wt('shore', 11) - 1.2, 2.4);
    W.sea.material.opacity = s.clear ? 0.35 : 0.88; W.sea.visible = !s.xray;
  },
  shots(C) {
    const { L } = C, sh = shotList(), mid = (L(2) + L(3)) / 2 + 0.4;
    sh(0, L(1), { cam: [-50, 9, 18], cam2: [-52, 9.5, 16], look: [-72, 4, 0], fov: 50, shadow: 30, focus: [-70, 4, 0] });
    sh(L(1), L(2), { cam: [-18, 6, 22], cam2: [-14, 6.5, 20], look: [0, 4, -10], fov: 52, shadow: 30, focus: [0, 4, 0] });
    sh(L(2), mid, { cam: [13, 5.5, -5], cam2: [12, 5.2, -4.4], look: [1, 4.5, 0.5], fov: 50, shadow: 16, focus: [2, 3, 0], robot: { at: [4.6, 0.7, -1.2], ry: -0.8, anim: 'Idle', seq: [[0.4, 'ThumbsUp']] } });
    sh(mid, L(3), { xray: true, cam: [8, -6, 22], cam2: [7, -8, 20], look: [0, -9, -2], fov: 50, shadow: 30, focus: [0, -8, 0] });
    sh(L(3), L(4), { cam: [5, 4.8, 7.5], cam2: [5.5, 7, 9.5], look: [0, 3.6, 0], look2: [0, 7, 0], fov: 50, shadow: 12, focus: [0, 4, 0] });
    sh(L(4), L(5), { ghost: true, cam: [6.5, HUB + 1.8, 7], cam2: [8, HUB + 2.4, 13], look: [0, HUB - 0.5, 0.2], look2: [0, HUB - 2, 0], fov: 50, shadow: 16, focus: [0, HUB, 0] });
    sh(L(5), L(6), { cam: [-27.6, 12, -6.5], cam2: [-28.6, 13, -6], look: [-30.2, 0.3, -13], fov: 50, shadow: 14, focus: [-30, 0.3, -13] });
    sh(L(6), L(7), { cam: [12, 10, 26], cam2: [10, 10.5, 24], look: [0, 12, 0], fov: 52, shadow: 30, focus: [0, 10, 0] });
    sh(L(7), L(8), { cam: [20, 12, 22], cam2: [21, 12.5, 20], look: [0, 13, 0], fov: 52, shadow: 30, focus: [0, 12, 0] });
    sh(L(8), L(9), { cam: [9, HUB + 3, 9], cam2: [12, HUB + 2, 6], look: [0, HUB - 1, 0], fov: 50, shadow: 20, focus: [0, HUB, 0] });
    sh(L(9), L(10), { wx: 'storm', cam: [22, 13, 10], cam2: [21, 14, 12], look: [0, HUB - 2, 0], fov: 52, shadow: 30, focus: [0, HUB, 0] });
    sh(L(10), L(11), { cam: [-24, 32, 30], cam2: [-30, 40, 36], look: [44, 6, -44], fov: 52, shadow: 80, focus: [40, 6, -40] });
    sh(L(11), L(12), { clear: true, cam: [-10, 40, 60], cam2: [-20, 46, 64], look: [20, -12, 6], look2: [0, -12, 10], fov: 52, shadow: 80, focus: [20, -12, 10] });
    sh(L(12), C.DUR + 1, { cam: [3.0, 3.9, 6.4], cam2: [3.6, 5.0, 8.2], look: [0.6, 4.6, -6], fov: 52, shadow: 30, focus: [0, 3, 0], robot: { at: [0.7, 2.46, 0.95], ry: 0.7, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['blocked', 0, 'WIND BLOCKED ON LAND', 'p'], ['stronger', 1, 'STRONGER + STEADIER', 'ok'], ['pile', 2, 'STEEL PILE', 'n'], ['seabed', 2, 'DEEP INTO THE SEABED', 'n'], ['tower', 3, 'TOWER BOLTED ON', 'n'], ['generator', 4, 'GENERATOR HOUSING', 'n'], ['blades', 4, '3 HUGE BLADES', 'n'],
    ['football', 5, 'BLADE > PITCH WIDTH', 'ok'], ['enormous', 6, 'SLOW, ENORMOUS FORCE', 'ok'], ['lose', 7, 'WIND CHANGES = LESS POWER', 'p'], ['turns', 8, 'TOP TURNS INTO WIND', 'ok'], ['storm', 9, 'STORM', 'p'], ['sideways', 9, 'BLADES TWIST SIDEWAYS', 'ok'],
    ['rows', 10, 'SPACED FAR APART', 'n'], ['substation', 11, 'SUBSTATION', 'n'], ['shore', 11, 'POWER TO SHORE', 'ok'], ['offshore', 12, 'OFFSHORE WIND FARM', 'ok']],
  pins: [],
}, AS);
