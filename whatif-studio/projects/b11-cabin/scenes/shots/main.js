// Off-grid solar cabin — photoreal Three.js build reel (library/build3d.js).
// The cabin is built in a local frame whose +z ("south") faces the HDRI sun; P() maps local -> world.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, SUN } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow'], tex: ['leafy_grass', 'dry_ground_01', 'weathered_brown_planks', 'brown_planks_05', 'corrugated_iron_02', 'bark_brown_02'],
  mod: ['rock_07', 'shrub_03', 'shrub_04', 'grass_medium_01', 'Lantern_01'] });
const SD = SUN.dry_meadow, ROT = Math.atan2(SD[0], SD[2]), cR = Math.cos(ROT), sR = Math.sin(ROT);
const P = ([x, y, z]) => [x * cR + z * sR, y, -x * sR + z * cR];
const SH = Math.hypot(SD[0], SD[2]), TAN = SD[1] / SH;             // sun elevation slope
const TREE_Z = (7.0 - 3.0) / TAN;                                    // tall pine whose crown shades the roof
const GEN = [3.7, 0, 0.9];

reel({
  env: { hdri: 'dry_meadow', sunI: 3.0 }, ground: { tex: 'leafy_grass', tint: '#b8c0a0', rep: 2.4, radius: 30 },
  build(W) {
    const G = new THREE.Group(); G.rotation.y = ROT; W.add(G); W.G = G; const A = (...o) => { o.forEach(x => G.add(x)); return o[0]; };
    const planks = W.pbr('brown_planks_05', { rep: 0.3, tint: '#b08a66' }), floorM = W.pbr('brown_planks_05', { rep: 0.6 });
    // ---- pine forest (procedural) ----
    const barkM = W.pbr('bark_brown_02', { rep: [1, 3] }), needM = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, color: 0x1f3a1c, roughness: 0.85, roughnessMap: W.rough, normalMap: W.rip, normalScale: new THREE.Vector2(0.7, 0.7) });
    const pine = (x, z, h, seed, tiersFrom = 0) => { const g = new THREE.Group(), r = rngf(seed); g.position.set(x, 0, z); g.rotation.y = r() * 6; const tr = W.cyl(h * 0.018, h * 0.03, h, barkM, 0, h / 2, 0, 10); g.add(tr); g.tiers = [];
      for (let k = 0; k < 5; k++) { const rr = h * (0.26 - k * 0.04), hh = h * 0.3, cg = new THREE.ConeGeometry(rr, hh, 28, 6, true); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const j = 1 + (r() - 0.5) * 0.12; p.setX(i, p.getX(i) * j); p.setZ(i, p.getZ(i) * j); } cg.computeVertexNormals();
        const c = new THREE.Mesh(cg, needM); c.position.y = h * (0.35 + k * 0.14); c.castShadow = c.receiveShadow = true; g.add(c); g.tiers.push(c); } return g; };
    const r = rngf(5); W.trees = [];
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = 9 + r() * 17, x = Math.sin(a) * d, z = Math.cos(a) * d; if ((z > 3 && x > -8 && x < 16) || (z < -3 && x < -6 && x > -14 && z > -9)) continue; W.trees.push(A(pine(x, z, 9 + r() * 6, 100 + i))); }
    W.tall = A(pine(-0.4, TREE_Z, 12, 7)); W.tallCut = W.tall.tiers.slice(0, 3);   // lower tiers shade the roof; they get trimmed
    for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = 4 + r() * 10; W.place(i % 3 ? 'grass_medium_01' : (i % 2 ? 'shrub_03' : 'shrub_04'), ...((p) => [p[0], p[2]])(P([Math.sin(a) * d, 0, Math.cos(a) * d + 1])), i % 3 ? 1.2 : 0.9, r() * 6); }
    W.place('rock_07', ...((p) => [p[0], p[2]])(P([-3.6, 0, 3.0])), 0.8, 1); W.patchD = W.patch('dry_ground_01', 4.2, ...((p) => [p[0], p[2]])(P([0, 0, 1.2])), { tint: '#8a7a64', rep: 2 });
    // ---- cabin: floor, walls (front wall removable for cut views), mono-pitch roof ----
    A(W.box(5.2, 0.2, 4.4, floorM, 0, 0.1, 0, 0.01)); A(W.box(5.0, 0.04, 4.2, floorM, 0, 0.22, 0, 0.005));
    A(W.box(5.0, 3.3, 0.14, planks, 0, 1.65, -2.03, 0.01));
    const sideShape = new THREE.Shape([new THREE.Vector2(-2.1, 0), new THREE.Vector2(2.1, 0), new THREE.Vector2(2.1, 2.62), new THREE.Vector2(-2.1, 3.3)]);
    for (const sx of [-2.5, 2.5 + 0.14]) { const g = new THREE.ExtrudeGeometry(sideShape, { depth: 0.14, bevelEnabled: false }); g.rotateY(-Math.PI / 2); const m = new THREE.Mesh(g, planks); m.position.x = sx; m.castShadow = m.receiveShadow = true; A(m); }
    W.front = new THREE.Group(); A(W.front); W.front.add(W.box(5.0, 2.6, 0.14, planks, 0, 1.3, 2.03, 0.01), W.box(0.9, 1.95, 0.06, W.mat.woodDark, -1.2, 1.0, 2.12, 0.01), W.box(0.8, 0.7, 0.05, new THREE.MeshStandardMaterial({ color: 0x1e1a18, roughness: 0.3 }), 0.9, 1.5, 2.12, 0.01));
    W.glow = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.62), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.2, 1.0) })); W.glow.position.set(0.9, 1.5, 2.15); W.glow.userData.noAO = true; W.front.add(W.glow);
    W.meter = new THREE.Group(); W.meter.position.set(1.9, 1.75, 2.11); W.front.add(W.meter); W.meter.add(W.box(0.56, 0.16, 0.04, W.mat.dark, 0, 0, 0, 0.01));
    W.bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.01).translate(0.25, 0, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.4, 0.5) })); W.bar.position.set(-0.25, 0, 0.025); W.bar.userData.noAO = true; W.meter.add(W.bar);
    const roofM = W.pbr('corrugated_iron_02', { rep: 1.2, metal: 1, normal: 0.6, tint: '#a8a49c' }); const RA = Math.atan(0.68 / 4.2);
    W.roof = A(W.box(5.8, 0.06, 4.9, roofM, 0, 2.98, 0, 0.01)); W.roof.rotation.x = RA;
    // ---- solar panels on the roof (pivot at the lower edge; tilt raises the back) ----
    const pc = document.createElement('canvas'); pc.width = 256; pc.height = 420; { const g = pc.getContext('2d'); g.fillStyle = '#0d1a33'; g.fillRect(0, 0, 256, 420); g.strokeStyle = '#7f93b8'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * 256 / 6, 0); g.lineTo(i * 256 / 6, 420); g.stroke(); } for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(0, i * 42); g.lineTo(256, i * 42); g.stroke(); } }
    const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; pt.anisotropy = 8; const cellM = new THREE.MeshPhysicalMaterial({ map: pt, roughness: 0.18, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
    W.panels = [...Array(4)].map((_, i) => { const piv = new THREE.Group(); const x = -1.65 + i * 1.1, z = 1.55; piv.position.set(x, 2.98 - z * Math.tan(RA) + 0.1, z); piv.rotation.x = RA; A(piv);
      const g = new THREE.Group(); piv.add(g); g.add(W.box(1.04, 0.04, 1.7, W.mat.galv, 0, 0.02, -0.85, 0.008)); const c = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.64), cellM); c.rotation.x = -Math.PI / 2; c.position.set(0, 0.042, -0.85); g.add(c);
      const leg = W.box(0.04, 1, 0.04, W.mat.galv, 0, 0, 0, 0.004); leg.geometry.translate(0, 0.5, 0); leg.position.set(0, 0, -1.65); piv.add(leg); piv.userData = { g, leg }; return piv; });
    W.rays = [...Array(6)].map((_, i) => { const b = [-1.8 + i * 0.75, 3.2, 0.6 - (i % 2) * 0.9]; const f = W.flow([[b[0] + SH * 0 , b[1] + 6 * TAN * 1.6, b[2] + 6], [b[0], b[1] + 3 * TAN * 1.6, b[2] + 3], b], '#ffe07a', 0.018, 4); A(f); return f; });
    // ---- interior: batteries, charge controller, inverter, socket, fridge, lamp ----
    W.bats = []; W.levels = []; for (let i = 0; i < 4; i++) { const b = W.box(0.3, 0.42, 0.36, new THREE.MeshPhysicalMaterial({ color: 0x23324a, roughness: 0.4, clearcoat: 0.3 }), 1.5 + (i % 2) * 0.36, 0.45, -1.55 + Math.floor(i / 2) * 0.42, 0.015); A(b); W.bats.push(b);
      const lv = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.04).translate(0.11, 0, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 2.4, 0.5) })); lv.position.set(1.39 + (i % 2) * 0.36, 0.668, -1.45 + Math.floor(i / 2) * 0.42); lv.userData.noAO = true; A(lv); W.levels.push(lv); }
    W.batWire = A(W.tube([[1.5, 0.7, -1.55], [1.86, 0.72, -1.55], [1.86, 0.72, -1.13], [2.2, 1.0, -1.0], [2.36, 1.3, -0.6]], 0.012, W.mat.red, 0.3, 40));
    W.heat = W.smoke(...P([1.7, 0.75, -1.35]), 0.3, 10, 0x8a8680, 13);
    W.ctrl = new THREE.Group(); W.ctrl.position.set(2.38, 1.5, -0.6); A(W.ctrl); W.ctrl.add(W.box(0.06, 0.32, 0.26, W.mat.blue, 0, 0, 0, 0.01)); W.led = W.box(0.01, 0.03, 0.03, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 3, 0.4) }), -0.035, 0.1, 0.06, 0.002); W.ctrl.add(W.led);
    W.inv = new THREE.Group(); W.inv.position.set(2.36, 1.15, 0.4); A(W.inv); W.inv.add(W.box(0.12, 0.4, 0.52, W.mat.white, 0, 0, 0, 0.015), W.box(0.01, 0.06, 0.16, W.mat.dark, -0.065, 0.1, 0, 0.002));
    W.socket = A(W.box(0.02, 0.12, 0.08, W.mat.white, 2.42, 0.6, 1.2, 0.004));
    W.roofWire = A(W.tube([[2.2, 2.85, 0.6], [2.52, 2.8, 0.6], [2.52, 2.3, -0.2], [2.4, 1.7, -0.6]], 0.012, W.mat.black, 0.2, 40));
    W.fridge = A(W.box(0.7, 1.5, 0.66, W.mat.white, -1.9, 0.98, -1.55, 0.04)); A(W.box(0.03, 0.4, 0.03, W.mat.steel, -1.6, 1.3, -1.2, 0.01));
    A(W.box(1.1, 0.05, 0.7, W.mat.woodDark, -0.6, 0.98, -1.5, 0.01)); for (const [dx, dz] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) A(W.box(0.05, 0.74, 0.05, W.mat.woodDark, -0.6 + dx, 0.6, -1.5 + dz, 0.005));
    W.lampShade = A(W.cyl(0.09, 0.15, 0.16, new THREE.MeshStandardMaterial({ color: 0xe8dcc0, emissive: 0xffb060, emissiveIntensity: 0 }), -0.4, 1.4, -1.5, 24)); A(W.cyl(0.012, 0.012, 0.34, W.mat.brass, -0.4, 1.18, -1.5, 8), W.cyl(0.08, 0.09, 0.03, W.mat.brass, -0.4, 1.02, -1.5, 16));
    W.lamp = new THREE.PointLight(0xffb060, 0, 6, 2); W.lamp.position.set(-0.4, 1.3, -1.5); A(W.lamp);
    W.fl = { ctrl: A(W.flow([[2.4, 1.7, -0.6], [2.3, 1.2, -0.9], [1.86, 0.75, -1.2]], '#ffd84a', 0.02, 4)), inv: A(W.flow([[1.86, 0.75, -1.2], [2.3, 1.0, -0.2], [2.3, 1.1, 0.35]], '#ffd84a', 0.02, 4)),
      ac: A(W.flow([[2.3, 1.0, 0.5], [2.3, 0.6, 1.1], [1.0, 0.3, 0.6], [-1.6, 0.3, -1.1], [-1.75, 0.9, -1.25]], '#7ee0ff', 0.02, 8)), roof: A(W.flow([[2.2, 2.85, 0.6], [2.52, 2.8, 0.6], [2.52, 2.3, -0.2], [2.4, 1.7, -0.6]], '#ffd84a', 0.02, 4)) };
    // ---- backup generator outside the east wall ----
    W.gen = new THREE.Group(); W.gen.position.set(...GEN); A(W.gen); W.gen.add(W.box(0.75, 0.48, 0.52, W.mat.yellow, 0, 0.36, 0, 0.03), W.box(0.4, 0.16, 0.3, W.mat.dark, 0.1, 0.66, 0, 0.02), W.cyl(0.05, 0.05, 0.12, W.mat.steel, -0.3, 0.66, 0.12, 12));
    for (const dz of [-0.28, 0.28]) { const fr = W.line([-0.4, 0.1, dz], [0.4, 0.1, dz], 0.02, W.mat.black); W.gen.add(fr); }
    W.genSmoke = W.smoke(...P([GEN[0] - 0.3, 0.8, GEN[2] + 0.12]), 0.2, 10, 0x6e6a66, 19);
    W.genWire = A(W.tube([[GEN[0] - 0.4, 0.4, GEN[2]], [3.0, 0.08, 0.6], [2.62, 0.4, 0.2]], 0.015, W.mat.black, 0.3, 30)); W.fl.gen = A(W.flow([[GEN[0] - 0.4, 0.4, GEN[2]], [3.0, 0.08, 0.6], [2.62, 0.4, 0.2]], '#ffd84a', 0.025, 4));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, night = !!s.night, cut = !!s.cut;
    W.front.visible = !cut;
    // panels appear, tilt, rack legs follow
    const pOn = Wt('bolts', 3) - 0.3, tilt = 0.62 * sm(pr(t, Wt('tilts', 5), Wt('tilts', 5) + 1.4));
    W.panels.forEach((p, i) => { const k = eo(pr(t, pOn + i * 0.35, pOn + i * 0.35 + 0.6)); p.visible = k > 0; p.userData.g.position.y = (1 - k) * 1.2; p.userData.g.rotation.x = tilt; p.userData.leg.visible = tilt > 0.02; p.userData.leg.scale.y = Math.max(0.01, Math.sin(tilt) * 1.7); });
    W.rays.forEach(f => { f.visible = (t > LS[2] && t < LS[3] + 1) || (t > LS[4] && t < LS[6]); f.userData.speed = 1.2; });
    // trimmed lower tiers of the tall pine fall away
    const trim = pr(t, Wt('trims', 7), Wt('trims', 7) + 1.6); W.tallCut.forEach((c, i) => { const k = pr(trim, i * 0.2, i * 0.2 + 0.5); c.visible = k < 1; c.position.x = k * 0.6 * (i % 2 ? 1 : -1); c.rotation.z = k * 1.2; c.position.y = 12 * (0.35 + i * 0.14) * (1 - sm(k)) + sm(k) * 0.5; });
    // panel output
    let out = 0; if (t > Wt('bolts', 3)) out = 0.18; if (t > Wt('tilts', 5) + 0.6) out = 0.9; if (t > Wt('shadow', 6) + 0.4) out = 0.22; if (t > Wt('trims', 7) + 1.6) out = 0.95; if (t > Wt('sets', 8)) out = 0; if (t > LS[9]) out = 0.9; if (t > LS[14]) out = 0.12; if (t > LS[16]) out = 0.9;
    if (night) out = 0; W.bar.scale.x = Math.max(0.02, out + Math.sin(t * 9) * 0.01); W.bar.material.color.setRGB(out < 0.3 ? 2.4 : 0.4, out < 0.3 ? 0.5 : 2.4, 0.4);
    // batteries: install, charge, overheat, controller, winter low, generator
    const bOn = t > Wt('batteries', 9) - 0.4; W.bats.forEach((b, i) => { b.visible = bOn; b.position.y = 0.45 + (1 - eo(pr(t, Wt('batteries', 9) - 0.4 + i * 0.2, Wt('batteries', 9) + 0.3 + i * 0.2))) * 1.2; }); W.batWire.visible = bOn;
    let lvl = sm(pr(t, Wt('batteries', 9), LS[10])) * 0.8; const hot = t > Wt('overcharge', 10) && t < Wt('fixes', 11) + 0.6; if (t > LS[10]) lvl = lerp(0.8, 1.0, sm(pr(t, LS[10], Wt('overcharge', 10) + 1))); if (t > LS[11]) lvl = 0.95; if (t > LS[14]) lvl = lerp(0.95, 0.12, sm(pr(t, LS[14], Wt('low', 14) + 0.5))); if (t > Wt('generator', 15)) lvl = lerp(0.12, 0.7, sm(pr(t, Wt('generator', 15), LS[16]))); if (t > LS[16]) lvl = 0.9;
    W.levels.forEach(l => { l.visible = bOn; l.scale.x = Math.max(0.03, lvl); l.material.color.setRGB(lvl < 0.3 || hot ? 2.6 : 0.3, lvl < 0.3 ? 0.4 : hot ? 1.0 : 2.4, 0.3); });
    W.bats.forEach(b => { b.material.emissive = b.material.emissive || new THREE.Color(); b.material.emissive.setRGB(hot ? 0.9 : 0, hot ? 0.18 : 0, 0); b.material.emissiveIntensity = hot ? 0.5 + 0.4 * Math.sin(t * 6) : 0; });
    W.heat.userData.update(t, hot && cut ? 0.7 : 0, 1.0);
    W.ctrl.visible = t > Wt('controller', 11) - 0.4; W.led.visible = Math.sin(t * 4) > -0.2; W.inv.visible = W.socket.visible = t > Wt('inverter', 13) - 0.4; W.roofWire.visible = t > LS[9] - 0.5;
    const day = !night && out > 0.3; W.fl.roof.visible = day && t > LS[9]; W.fl.ctrl.visible = day && W.ctrl.visible && lvl < 0.99; W.fl.inv.visible = W.inv.visible && t > Wt('inverter', 13) + 0.4; W.fl.ac.visible = W.fl.inv.visible && t < LS[14];
    Object.values(W.fl).forEach(f => { f.userData.speed = 1.2; });
    // lights: on with sun at line 8 (until it sets), then on whenever the system is powered
    const lit = (t > LS[8] && t < Wt('sets', 8)) || t > LS[12] && lvl > 0.2;
    W.glow.visible = lit && (night || t > LS[12]); W.lampShade.material.emissiveIntensity = lit ? 2.2 : 0; W.lamp.intensity = lit ? (cut ? 2.5 : 4) : 0;
    // generator
    const gOn = t > Wt('generator', 15) - 0.5; W.gen.visible = W.genWire.visible = gOn; W.gen.position.y = (1 - eo(pr(t, Wt('generator', 15) - 0.5, Wt('generator', 15) + 0.3))) * 1.2; W.gen.position.x = GEN[0] + (gOn && t > Wt('generator', 15) + 0.5 && t < LS[16] ? Math.sin(t * 60) * 0.004 : 0);
    W.fl.gen.visible = gOn && t > Wt('generator', 15) + 0.6 && t < LS[16]; W.genSmoke.userData.update(t, W.fl.gen.visible ? 0.6 : 0, 1.6);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), S = o => { for (const k of ['cam', 'cam2', 'look', 'look2', 'focus']) if (o[k]) o[k] = P(o[k]); if (o.robot) { o.robot.at = P(o.robot.at); o.robot.ry = (o.robot.ry || 0) + ROT; } return o; };
    const add = (a, b, o) => sh(a, b, S(o)), T = [0, 2.6, 0], TR = [-0.4, 7, TREE_Z];
    add(0, L(1), { cam: [9.5, 3.0, 15], cam2: [8.2, 2.6, 13], look: [0, 2.0, 0], fov: 44, shadow: 12, focus: [0, 1.5, 1], robot: { at: [3.4, 0, 3.6], ry: -0.5, anim: 'Idle' } });
    add(L(1), L(2), { night: true, cam: [3.4, 1.7, 8.0], cam2: [3.0, 1.6, 7.2], look: [0, 1.6, 1.8], fov: 42, shadow: 6, focus: [0, 1.4, 2], robot: { at: [2.4, 0, 3.8], ry: -0.4, anim: 'Idle', seq: [[2.4, 'No']] } });
    add(L(2), L(3), { cam: [-6.2, 4.4, 7.0], cam2: [-5.6, 4.8, 6.2], look: [0, 2.9, 0], fov: 44, shadow: 8, focus: T, robot: { at: [-2.6, 0, 3.4], ry: 2.8, anim: 'Idle' } });
    add(L(3), L(4), { cam: [-3.4, 5.6, 4.8], cam2: [-3.0, 5.2, 4.2], look: [0.3, 2.9, 0.2], fov: 42, shadow: 7, focus: T });
    add(L(4), L(5), { cam: [-7.4, 3.3, 1.4], look: [0, 3.0, 0.5], fov: 40, shadow: 7, focus: T });
    add(L(5), L(6), { cam: [-6.8, 3.6, 2.6], cam2: [-7.2, 3.4, 1.6], look: [0, 3.0, 0.4], fov: 40, shadow: 7, focus: T, robot: { at: [-3.4, 0, 2.2], ry: 2.0, anim: 'Idle', seq: [[2.4, 'Yes']] } });
    add(L(6), L(7), { cam: [-4.5, 8.5, -6.5], cam2: [-4.0, 9.0, -5.5], look: [0, 3.0, 2.5], fov: 48, shadow: 20, focus: [0, 3, 1] });
    add(L(7), L(8), { cam: [-9.5, 4.6, TREE_Z - 6.5], cam2: [-9.0, 5.0, TREE_Z - 6.0], look: [-0.4, 5.6, TREE_Z], fov: 46, shadow: 12, focus: TR, robot: { at: [-2.2, 0, TREE_Z - 1.2], ry: 1.0, anim: 'Idle', seq: [[0.6, 'Punch']] } });
    add(L(8), Wt('sets', 8), { cam: [2.8, 1.9, 8.2], cam2: [2.4, 1.8, 7.4], look: [0, 1.7, 0.5], fov: 42, shadow: 7, focus: [0, 1.5, 2] });
    add(Wt('sets', 8), L(9), { night: true, cam: [2.4, 1.8, 7.4], cam2: [2.2, 1.7, 7.0], look: [0, 1.7, 0.5], fov: 42, shadow: 7, focus: [0, 1.5, 2] });
    add(L(9), L(10), { cut: true, cam: [0.8, 1.7, 5.6], cam2: [1.0, 1.5, 4.8], look: [1.6, 0.6, -1.2], fov: 42, shadow: 5, focus: [1.6, 0.5, -1.3], robot: { at: [-0.6, 0.22, 0.6], ry: 1.4, anim: 'Idle', seq: [[1.4, 'Yes']] } });
    add(L(10), L(11), { cut: true, cam: [0.6, 1.25, 1.2], cam2: [0.75, 1.15, 0.9], look: [1.75, 0.55, -1.35], fov: 40, shadow: 3, focus: [1.7, 0.5, -1.3] });
    add(L(11), L(12), { cut: true, cam: [0.4, 1.6, 1.2], cam2: [0.6, 1.5, 0.8], look: [2.3, 1.3, -0.8], fov: 40, shadow: 3, focus: [2.3, 1.4, -0.7] });
    add(L(12), L(13), { cut: true, cam: [0.4, 1.6, 4.4], cam2: [0.2, 1.5, 3.8], look: [-1.0, 1.0, -1.3], fov: 42, shadow: 4, focus: [-1, 1, -1.4] });
    add(L(13), L(14), { cut: true, cam: [-0.2, 1.6, 3.6], cam2: [0.2, 1.5, 3.2], look: [1.4, 0.9, -0.3], fov: 44, shadow: 4, focus: [1.4, 1, -0.3] });
    add(L(14), L(15), { wx: 'cloud', skyDim: 0.5, cam: [6.4, 3.0, 9.4], cam2: [5.8, 2.7, 8.6], look: [0, 2.0, 0], fov: 44, shadow: 10, focus: [0, 1.5, 1] });
    add(L(15), L(16), { wx: 'cloud', skyDim: 0.6, cam: [6.8, 1.6, 4.6], cam2: [6.4, 1.5, 4.0], look: [3.6, 0.5, 0.8], fov: 40, shadow: 4, focus: GEN, robot: { at: [5.0, 0, -0.6], ry: -1.6, anim: 'Idle', seq: [[2.0, 'ThumbsUp']] } });
    add(L(16), C.DUR + 1, { cam: [8.4, 3.2, 13.4], cam2: [11.0, 6.0, 17.5], look: [0, 2.4, 0], fov: 46, shadow: 14, focus: [0, 2, 1], robot: { at: [2.6, 0, 3.6], ry: 0.2, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['woods', 0, 'CABIN IN THE WOODS', 'n'], ['bills', 1, 'NO BILLS', 'ok'], ['lights', 1, 'NO LIGHTS', 'p'], ['energy', 2, 'FREE ENERGY', 'ok'], ['panels', 3, 'SOLAR PANELS', 'n'], ['barely', 3, 'BARELY ANY POWER', 'p'],
    ['angle', 4, 'RIGHT ANGLE', 'n'], ['jumps', 5, 'POWER JUMPS UP', 'ok'], ['shadow', 6, 'TREE SHADOW', 'p'], ['drops', 6, 'OUTPUT DROPS', 'p'], ['trims', 7, 'TRIM BRANCHES', 'n'], ['sets', 8, 'SUNSET = DARK', 'p'],
    ['batteries', 9, 'BATTERY BANK', 'n'], ['overcharge', 10, 'OVERCHARGE', 'p'], ['overheat', 10, 'OVERHEAT', 'p'], ['controller', 11, 'CHARGE CONTROLLER', 'n'], ['house', 12, 'NEEDS HOUSE POWER', 'p'],
    ['inverter', 13, 'INVERTER', 'n'], ['clouds', 14, 'A WEEK OF CLOUDS', 'p'], ['generator', 15, 'BACKUP GENERATOR', 'n'], ['solar', 16, 'OFF-GRID SOLAR', 'ok']],
  pins: [['SOLAR PANELS', P([0, 4.0, 0.6])], ['GENERATOR', P([GEN[0], 1.2, GEN[2]])], ['POWER METER', P([1.9, 2.1, 2.1])]],
}, AS);
