// Pantheon — photoreal Three.js build reel (1:4 scale). Rotunda at origin, interior radius R, drum height DH, dome centred at y = DH.
// Portico faces +z. 'cut' shots remove the front half (z > 0) of drum, dome and coffers so the inside is visible.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['stone_tiles_02', 'marble_01', 'white_plaster_02', 'red_brick_03', 'clay_plaster', 'dirty_concrete', 'rocky_terrain_02', 'weathered_brown_planks', 'castle_wall_slates'], mod: ['potted_plant_02'] });
const cl = x => Math.max(0, Math.min(1, x)), R = 5.4, DH = 5.4, T = 1.5, AT = 78, D2R = Math.PI / 180;
const Ro = a => R + 0.35 + (T - 0.35) * Math.pow(1 - a / AT, 1.4);
const BANDS = [0, 13, 26, 39, 52, 65, AT];

reel({
  env: { hdri: 'dry_meadow', sunI: 3.0, sunDir: [0.35, 0.85, 0.4] }, ground: { tex: 'stone_tiles_02', rep: 2.2, radius: 60, tint: '#e6dccb' },
  build(W) {
    const r = rngf(42), DS = THREE.DoubleSide;
    const brick = W.pbr('red_brick_03', { rep: 1.2, tint: '#d8b8a0' }), marble = W.pbr('marble_01', { rep: 2 }), plaster = W.pbr('white_plaster_02', { rep: 2, tint: '#efe8dc' });
    brick.side = DS; plaster.side = DS;
    W.cylUV = g => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); uv[i * 2] = Math.atan2(x, z) * 6.2; uv[i * 2 + 1] = y; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
    const lathe = (pts, half, m) => { const g = W.cylUV(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 96, half ? Math.PI / 2 : 0, half ? Math.PI : Math.PI * 2)); const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; return me; };
    // floor
    W.floor = W.add(new THREE.Mesh(new THREE.CircleGeometry(R + 0.02, 96).rotateX(-Math.PI / 2), marble)); W.floor.position.y = 0.02; W.floor.receiveShadow = true; metreUV(W.floor.geometry);
    W.drains = [...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2, m = W.cyl(0.09, 0.09, 0.012, W.mat.black, Math.cos(a) * 0.9, 0.03, Math.sin(a) * 0.9, 16); return W.add(m); });
    // ghost columns (line 0)
    W.ghost = []; for (let x = -4; x <= 4; x += 2) for (let z = -4; z <= 4; z += 2) if (x * x + z * z < R * R - 2) W.ghost.push(W.add(W.cyl(0.25, 0.28, DH * 1.6, new THREE.MeshPhysicalMaterial({ color: 0xd8d2c4, roughness: 0.5, transparent: true, opacity: 0.7 }), x, DH * 0.8, z, 20)));
    // thin wall panels that lean outwards (line 1)
    W.thin = [...Array(16)].map((_, i) => { const a = (i + 0.5) / 16 * Math.PI * 2, g = new THREE.Group(); g.position.set(Math.sin(a) * (R + 0.15), 0, Math.cos(a) * (R + 0.15)); g.rotation.y = a; g.add(W.box(2 * Math.PI * R / 16 + 0.02, DH, 0.3, brick, 0, DH / 2, 0, 0.01)); g.userData.a = a; return W.add(g); });
    // thick drum (full + half) — rebuilt while the thickness grows
    W.drumPts = th => [[R, 0], [R + th, 0], [R + th, DH], [R, DH], [R, 0]];
    W.drum = W.add(lathe(W.drumPts(T), false, brick)); W.drumH = W.add(lathe(W.drumPts(T), true, brick));
    W.drumIn = W.add(lathe([[R - 0.01, 0.02], [R - 0.01, DH]], false, plaster)); W.drumInH = W.add(lathe([[R - 0.01, 0.02], [R - 0.01, DH]], true, plaster));
    W.setDrum = th => { [W.drum, W.drumH].forEach((m, i) => { m.geometry.dispose(); m.geometry = W.cylUV(new THREE.LatheGeometry(W.drumPts(th).map(p => new THREE.Vector2(p[0], p[1])), 96, i ? Math.PI / 2 : 0, i ? Math.PI : Math.PI * 2)); }); };
    // dome bands (aggregate gets lighter going up)
    const cols = ['#5a524c', '#6e665e', '#958b7c', '#ada290', '#c6bca8', '#ddd6c8'];
    const band = (a0, a1) => { const P = []; for (let a = a0; a <= a1 + 0.01; a += 1) P.push([R * Math.cos(a * D2R), DH + R * Math.sin(a * D2R)]); for (let a = a1; a >= a0 - 0.01; a -= 1) P.push([Ro(a) * Math.cos(a * D2R), DH + Ro(a) * Math.sin(a * D2R)]); P.push(P[0]); return P; };
    W.bands = BANDS.slice(0, -1).map((a0, i) => { const m = W.pbr(i < 2 ? 'rocky_terrain_02' : 'dirty_concrete', { rep: 1.2, tint: cols[i] }); m.side = DS; return { f: W.add(lathe(band(a0, BANDS[i + 1]), false, m)), h: W.add(lathe(band(a0, BANDS[i + 1]), true, m)), m }; });
    const capP = []; for (let a = AT; a <= 90; a += 1) capP.push([R * Math.cos(a * D2R) + 0.001, DH + R * Math.sin(a * D2R)]); capP.push([0.001, DH + R + 0.35], [Ro(AT) * Math.cos(AT * D2R), DH + Ro(AT) * Math.sin(AT * D2R)]);
    const capM = W.pbr('dirty_concrete', { rep: 1.2, tint: '#e2dccf' }); capM.side = DS; W.cap = W.add(lathe(capP, false, capM)); W.capH = W.add(lathe(capP, true, capM));
    // lead skin + step rings (finished exterior)
    const lead = new THREE.MeshPhysicalMaterial({ color: 0x8e9294, metalness: 0.55, roughness: 0.5, side: DS });
    const skinP = []; for (let a = 0; a <= AT; a += 1) skinP.push([Ro(a) * Math.cos(a * D2R) + 0.02, DH + Ro(a) * Math.sin(a * D2R) + 0.02]); W.skin = W.add(lathe(skinP, false, lead));
    W.steps = [0, 1, 2, 3, 4].map(i => W.add(lathe([[R + T + 0.02, DH + i * 0.38], [R + T + 0.02 - i * 0.22, DH + i * 0.38], [R + T + 0.02 - i * 0.22, DH + (i + 1) * 0.38]], false, brick)));
    W.cornice = W.add(lathe([[R + T, DH - 0.2], [R + T + 0.15, DH - 0.2], [R + T + 0.15, DH], [R + T, DH]], false, W.pbr('marble_01', { rep: 1 })));
    // coffers (half + full): rings + meridian ribs on the inner surface
    const cofM = W.pbr('white_plaster_02', { rep: 1, tint: '#d8cfbe' }); W.cofF = new THREE.Group(); W.cofH = new THREE.Group(); W.add(W.cofF, W.cofH);
    [8, 18, 28, 38, 48, 58].forEach(a => { const rr = (R - 0.1) * Math.cos(a * D2R), y = DH + (R - 0.1) * Math.sin(a * D2R); [[W.cofF, Math.PI * 2], [W.cofH, Math.PI]].forEach(([g, arc]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.11, 6, 96, arc).rotateX(-Math.PI / 2), cofM); m.position.y = y; m.castShadow = true; g.add(m); }); });
    for (let i = 0; i < 28; i++) { const ph = i / 28 * Math.PI * 2, pts = []; for (let a = 8; a <= 58; a += 5) { const rr = (R - 0.1) * Math.cos(a * D2R); pts.push([Math.sin(ph) * rr, DH + (R - 0.1) * Math.sin(a * D2R), Math.cos(ph) * rr]); } const t = W.tube(pts, 0.1, cofM, 0.2, 24); W.cofF.add(t); if (Math.cos(ph) < 0.02) W.cofH.add(W.tube(pts, 0.1, cofM, 0.2, 24)); }
    // wooden centering (line 3)
    const wood = W.pbr('weathered_brown_planks', { rep: 1 }); W.form = new THREE.Group(); W.add(W.form); W.ribs = [];
    for (let i = 0; i < 24; i++) { const ph = i / 24 * Math.PI * 2; if (Math.cos(ph) > 0.05) continue; const pts = []; for (let a = 0; a <= AT; a += 6) { const rr = (R - 0.05) * Math.cos(a * D2R); pts.push([Math.sin(ph) * rr, DH + (R - 0.05) * Math.sin(a * D2R), Math.cos(ph) * rr]); } const t = W.tube(pts, 0.08, wood, 0.2, 40); W.form.add(t); W.ribs.push(t); }
    for (let k = 0; k < 7; k++) for (let i = 0; i < 6; i++) { const x = -4 + i * 1.6, z = -4 + k * 0.7 - 0.5; if (x * x + z * z > (R - 0.4) ** 2 || z > 0.1) continue; W.form.add(W.box(0.12, DH + 1.5, 0.12, wood, x, (DH + 1.5) / 2, z, 0.01)); }
    // force arrows (line 1)
    W.pushF = [...Array(8)].map((_, i) => { const a = Math.PI / 2 + (i + 0.5) / 8 * Math.PI, c = Math.cos(a), s = Math.sin(a); return W.add(W.flow([[s * (R + 0.2), DH + 1.2, c * (R + 0.2)], [s * (R + 1.4), DH + 0.6, c * (R + 1.4)], [s * (R + 2.6), DH - 0.2, c * (R + 2.6)]], '#ff5a3a', 0.09, 3)); });
    W.downF = [-1, 0, 1].map(k => W.add(W.flow([[k * 2, DH + R + 2.5, -1], [k * 2.3, DH + R * 0.6, -1], [k * 3.6, DH + 0.5, -2]], '#ff5a3a', 0.09, 3)));
    // sun beam + spot (line 9), rain column + floor flow (line 10)
    W.beam = W.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 32, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 1.0), transparent: true, opacity: 0.045, depthWrite: false, blending: THREE.AdditiveBlending, side: DS }))); W.beam.renderOrder = 9; W.beam.userData.noAO = true;
    W.spot = W.add(new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.1, 1.6), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, side: DS }))); W.spot.renderOrder = 9; W.spot.userData.noAO = true;
    W.rainC = W.add(W.stream(R * 0.2, DH + R, 0xdfe9ee, 0.16)); W.rainC.position.set(0, DH + R, 0);
    W.wetDisc = W.add(W.disc(R * 0.3, '#8a8a86', 0.6)); W.wetDisc.position.y = 0.035;
    W.drainF = [...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2 + 0.2; return W.add(W.flow([[Math.cos(a) * 3.6, 0.06, Math.sin(a) * 3.6], [Math.cos(a) * 2.2, 0.05, Math.sin(a) * 2.2], [Math.cos(a - 0.2) * 0.95, 0.04, Math.sin(a - 0.2) * 0.95]], '#9fd4ff', 0.035, 4)); });
    // portico (front, +z)
    W.portico = new THREE.Group(); W.add(W.portico); const Z0 = R + T - 0.3;
    W.portico.add(W.box(8.2, DH * 0.95, 2.6, brick, 0, DH * 0.475, Z0 + 1.0, 0.02));
    W.portico.add(W.box(9.6, 0.4, 5.8, marble, 0, 0.2, Z0 + 4.4, 0.02));
    for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) { if (row === 1 && i % 7 !== 0 && i % 2 === 1) continue; const x = -3.85 + i * 1.1, z = Z0 + 6.6 - row * 2.2; W.portico.add(W.cyl(0.3, 0.34, 3.1, marble, x, 0.4 + 1.55, z, 24), W.box(0.8, 0.22, 0.8, marble, x, 0.51, z, 0.02), W.box(0.8, 0.28, 0.8, marble, x, 3.6, z, 0.03)); }
    W.portico.add(W.box(9.4, 0.7, 5.4, marble, 0, 4.09, Z0 + 4.4, 0.02));
    const tri = new THREE.Shape(); tri.moveTo(-4.7, 0); tri.lineTo(4.7, 0); tri.lineTo(0, 1.7); tri.lineTo(-4.7, 0); const pg = new THREE.ExtrudeGeometry(tri, { depth: 5.4, bevelEnabled: false }); const ped = new THREE.Mesh(pg, marble); ped.position.set(0, 4.44, Z0 + 1.7); ped.castShadow = true; W.portico.add(ped);
    const roofM = W.pbr('castle_wall_slates', { rep: 1, tint: '#9a8a7a' }); [-1, 1].forEach(s => { const rf = W.box(5.1, 0.12, 5.8, roofM, s * 2.3, 5.3, Z0 + 4.4, 0.01); rf.rotation.z = -s * 0.35; W.portico.add(rf); });
    // surrounding buildings
    const pl = ['#d9a374', '#e3b98a', '#cf9466', '#e8c79c'];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.2, d = 30 + (i % 3) * 5; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - Math.PI / 2) < 0.4) continue; const w = 9 + r() * 6, h = 7 + r() * 6, b = W.box(w, h, 8, W.pbr('clay_plaster', { rep: 2.5, tint: pl[i % 4] }), Math.cos(a) * d, h / 2, Math.sin(a) * d, 0.05); b.rotation.y = -a + Math.PI / 2; W.add(b); }
    W.place('potted_plant_02', 4.2, Z0 + 8.6, 1.6, 0); W.place('potted_plant_02', -4.2, Z0 + 8.6, 1.6, 0);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, cut = !!s.cut;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // ghost columns: appear then sink away (line 0)
    const gk = sm(pr(t, Wt('columns', 0) - 1.0, Wt('columns', 0) + 0.2)), go = sm(pr(t, Wt('columns', 0) + 0.4, LS[1] - 0.3)); W.ghost.forEach((m, i) => { m.visible = t < LS[1] && gk > 0.01; m.scale.y = Math.max(0.01, gk * (1 - go)); m.position.y = DH * 0.8 * m.scale.y; });
    // thin walls leaning (line 1)
    const lean = sm(pr(t, Wt('pushes', 1) - 0.2, Wt('apart', 1) + 0.6)); W.thin.forEach(g => { g.visible = t > LS[1] - 0.3 && t < LS[2] && (!cut || Math.cos(g.userData.a) < 0.1); g.rotation.x = lean * 0.18; });
    fl(W.pushF[0], false, 1); W.pushF.forEach(f => fl(f, t > Wt('pushes', 1) - 0.3 && t < LS[2], 1.4)); W.downF.forEach(f => fl(f, t > Wt('heavy', 1) - 0.3 && t < LS[2], 1.4));
    // drum thickness
    const th = lerp(0.3, T, eo(pr(t, Wt('thick', 2) - 0.6, Wt('thick', 2) + 0.8))); if (Math.abs((W._th || 0) - th) > 0.005) { W.setDrum(th); W._th = th; }
    const drumOn = t > LS[2] - 0.2; W.drum.visible = drumOn && !cut; W.drumH.visible = drumOn && cut; W.drumIn.visible = drumOn && !cut; W.drumInH.visible = drumOn && cut;
    // dome: ghost dome in line 1 (all bands, lowering), then poured band by band from line 4
    const bt = [Wt('concrete', 4) + 0.2, Wt('stronger', 4), LS[5] + 1.0, Wt('lighter', 6), Wt('top', 6), Wt('pumice', 6)];
    W.bands.forEach((b, i) => { const ghost = t > LS[1] - 0.3 && t < LS[2]; const k = ghost ? 1 : eo(pr(t, bt[i] - 0.3, bt[i] + 0.6)); const on = (ghost || t > bt[i] - 0.3) && k > 0.01;
      b.f.visible = on && !cut; b.h.visible = on && cut; [b.f, b.h].forEach(m => { m.scale.setScalar(lerp(0.96, 1, k)); m.position.y = (1 - k) * 0.6 - (ghost ? lean * 0.6 : 0); }); });
    const capOn = (t > LS[1] - 0.3 && t < LS[2]) || (t > bt[5] && t < Wt('hole', 8)); const ck = 1 - sm(pr(t, Wt('hole', 8) - 0.6, Wt('hole', 8))); W.cap.visible = capOn && !cut; W.capH.visible = capOn && cut; [W.cap, W.capH].forEach(m => { m.position.y = t > LS[2] ? (1 - ck) * 1.5 : -lean * 0.6; });
    const fin = t > LS[8] - 0.3 && !cut && !s.inside; W.skin.visible = fin; W.steps.forEach(m => { m.visible = fin; }); W.cornice.visible = drumOn && !cut;
    // coffers
    const cofOn = t > Wt('square', 7) - 0.4; W.cofF.visible = cofOn && !cut; W.cofH.visible = cofOn && cut; const ck2 = eo(pr(t, Wt('square', 7) - 0.4, Wt('pockets', 7) + 0.4)); [W.cofF, W.cofH].forEach(g => g.children.forEach(m => { m.scale.setScalar(lerp(0.9, 1, ck2)); m.position.y = m.position.y; }));
    // formwork
    const fk = eo(pr(t, Wt('wooden', 3) - 0.4, Wt('frame', 3) + 0.8)); W.form.visible = t > LS[3] - 0.3 && t < LS[6] + 1 && cut; W.form.children.forEach((m, i) => { m.visible = i / W.form.children.length < fk; });
    // portico appears once the rotunda is finished
    W.portico.visible = t > LS[8] - 0.3 || t < LS[1];
    W.portico.visible = t > LS[8] - 0.3;
    // sun beam + spot
    const bOn = !!s.inside && t > LS[9] - 0.3 && t < LS[10]; W.beam.visible = W.spot.visible = bOn;
    if (bOn) { const a = lerp(-0.9, 0.5, pr(t, LS[9], LS[10])), d = new THREE.Vector3(Math.sin(a) * 0.55, -1, -Math.cos(a) * 0.55 - 0.15).normalize(), O = new THREE.Vector3(0, DH + R * 0.98, 0);
      let tt = (0.03 - O.y) / d.y; let P = O.clone().addScaledVector(d, tt); let n = new THREE.Vector3(0, 1, 0); const hr = Math.hypot(P.x, P.z);
      if (hr > R - 0.05) { const A = d.x * d.x + d.z * d.z; tt = (R - 0.06) / Math.sqrt(A); P = O.clone().addScaledVector(d, tt); n.set(-P.x, 0, -P.z).normalize(); }
      W.spot.position.copy(P).addScaledVector(n, 0.02); W.spot.lookAt(P.clone().add(n)); W.spot.scale.setScalar(R * 0.21 * 1.15);
      const L = O.distanceTo(P); W.beam.position.copy(O).add(P).multiplyScalar(0.5); W.beam.scale.set(R * 0.2, L, R * 0.2); W.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), O.clone().sub(P).normalize()); }
    // rain inside
    const rOn = !!s.inside && t > LS[10] - 0.3 && t < LS[11]; W.rainC.visible = rOn; W.wetDisc.visible = rOn; W.wetDisc.material.opacity = 0.6 * sm(pr(t, LS[10], LS[10] + 1.5));
    W.drainF.forEach(f => fl(f, rOn && t > Wt('sloped', 10) - 0.3, 0.8)); W.drains.forEach(m => { m.visible = t > LS[8]; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [0, 14, 15], cam2: [0, 12.5, 13], look: [0, 1, 0], fov: 48, shadow: 18, focus: [0, 1, 0] });
    sh(L(1), L(2), { cut: true, cam: [0, 6.5, 24], cam2: [0, 6.8, 22], look: [0, 6.5, 0], fov: 50, shadow: 22, focus: [0, 6, 0] });
    sh(L(2), L(3), { cut: true, cam: [11, 4.2, 15], cam2: [10, 4, 13.5], look: [4.5, 2.6, -0.5], fov: 46, shadow: 14, focus: [5, 2.5, -1], robot: { at: [R + T + 0.8, 0, -0.6], ry: 0.9, anim: 'Idle', seq: [[0.6, 'Yes']] } });
    sh(L(3), L(4), { cut: true, cam: [0, 7.5, 20], cam2: [2, 8.5, 18], look: [0, 7.5, -1], fov: 50, shadow: 20, focus: [0, 7, -1] });
    sh(L(4), L(5), { cut: true, cam: [5, 9, 16], cam2: [4, 9.5, 14.5], look: [0, 8, -1], fov: 50, shadow: 20, focus: [0, 8, -1] });
    sh(L(5), L(6), { cut: true, cam: [4, 7.5, 17], cam2: [3, 7.2, 15.5], look: [0, 6.8, -1.5], fov: 50, shadow: 20, focus: [0, 6.5, -1] });
    sh(L(6), L(7), { cut: true, cam: [-3, 11, 17], cam2: [-1, 12, 15], look: [0, 9, -1], fov: 50, shadow: 20, focus: [0, 9, -1] });
    sh(L(7), L(8), { cut: true, cam: [0, 2.2, 7], cam2: [0, 2.6, 5.5], look: [0, 8.5, -3.5], fov: 54, shadow: 14, focus: [0, 8, -2] });
    sh(L(8), L(9), { cam: [7, 23, 13], cam2: [5, 21, 10], look: [0, DH + R, 0], fov: 48, shadow: 24, focus: [0, 8, 0] });
    sh(L(9), L(10), { inside: true, cam: [0.5, 1.5, 4.6], cam2: [-0.5, 1.5, 4.4], look: [-1.5, 6.5, -2.5], fov: 62, shadow: 16, focus: [0, 5, 0] });
    sh(L(10), L(11), { inside: true, wx: 'cloud', cam: [2.8, 2.2, 4.0], cam2: [2.4, 2.0, 3.6], look: [-0.3, 0.6, -0.3], fov: 54, shadow: 12, focus: [0, 1, 0] });
    sh(L(11), L(12), { cam: [24, 9, 32], cam2: [20, 8, 28], look: [0, 6, 2], fov: 50, shadow: 34, focus: [0, 5, 2] });
    sh(L(12), D + 1, { cam: [7, 2.4, 24], cam2: [10, 4, 30], look: [1.2, 4.8, 6], fov: 52, shadow: 34, focus: [1, 4, 8], robot: { at: [2.6, 0, R + T + 9.2], ry: 0.3, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['round', 0, 'ROUND TEMPLE', 'n'], ['columns', 0, 'NO COLUMNS', 'p'], ['heavy', 1, 'HEAVY DOME', 'p'], ['pushes', 1, 'PUSHES OUTWARDS', 'p'], ['six', 2, '6 M THICK WALLS', 'ok'],
    ['wooden', 3, 'WOODEN FRAME', 'n'], ['roman', 4, 'ROMAN CONCRETE', 'n'], ['volcanic', 4, 'VOLCANIC ASH', 'n'], ['heavy', 5, 'HEAVY ROCK AT THE BASE', 'n'], ['lighter', 6, 'LIGHTER STONE', 'n'], ['pumice', 6, 'PUMICE AT THE TOP', 'ok'],
    ['square', 7, 'COFFERS', 'n'], ['weight', 7, 'LESS WEIGHT', 'ok'], ['hole', 8, 'OCULUS', 'n'], ['sundial', 9, 'GIANT SUNDIAL', 'ok'], ['sloped', 10, 'SLOPED FLOOR + DRAINS', 'ok'],
    ['biggest', 11, 'BIGGEST UNREINFORCED DOME', 'ok'], ['pantheon', 12, 'PANTHEON', 'ok']],
  pins: [],
}, AS);
