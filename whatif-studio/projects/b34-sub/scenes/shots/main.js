// Submarine — photoreal Three.js build reel. Sub along x (bow = -x), group W.sub moves in y only; water surface y=0; underwater fog when the camera is below 0. cut = front (z>0) halves hidden.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['coast_sand_01', 'metal_plate', 'weathered_brown_planks', 'rusty_metal_02'], mod: [] });
const BH = [Math.PI / 2, Math.PI], cl = x => Math.max(0, Math.min(1, x)), TY = -0.22, TZ = 0.8, TR = 0.34;

reel({
  env: { hdri: 'goegap', sunI: 2.6 }, ground: { tex: 'coast_sand_01', rep: 10, radius: 160, center: [0, -30, 0] },
  build(W) {
    const r = rngf(34);
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), W.waterM('#2a6a80', 0.86, 50)); W.sea.material.side = THREE.DoubleSide; W.sea.rotation.x = -Math.PI / 2; W.sea.renderOrder = 4; W.add(W.sea);
    // pier + floating crate (line 0)
    const wd = W.pbr('weathered_brown_planks', { rep: 0.5 }); W.pier = W.group(W.box(2.4, 0.12, 8, wd, -11, 0.6, 2, 0.01), ...[-2, 0, 2, 4, 6].flatMap(z => [W.cyl(0.1, 0.1, 3, wd, -11.9, -0.8, z, 10), W.cyl(0.1, 0.1, 3, wd, -10.1, -0.8, z, 10)]));
    W.crate = W.add(W.box(0.7, 0.5, 0.7, wd, -8.6, 0.1, 2.6, 0.02));
    // sub
    W.sub = new THREE.Group(); W.add(W.sub);
    const pf = []; for (let i = 0; i <= 60; i++) { const u = -4 + i / 60 * 8; let rr = u < -3 ? 0.8 * Math.sqrt(Math.max(0, 1 - (u + 3) ** 2)) : u < 1.5 ? 0.8 : 0.08 + 0.72 * (1 - ((u - 1.5) / 2.5) ** 2); pf.push(new THREE.Vector2(Math.max(0.001, rr), u)); }
    const hullM = W.pbr('metal_plate', { rep: 3, tint: '#4a5058' }); hullM.side = THREE.DoubleSide; hullM.metalness = 0.6; hullM.roughness = 0.45;
    const lat = (half) => { const g = new THREE.LatheGeometry(pf, 72, ...(half ? BH : [0, Math.PI * 2])); g.rotateZ(-Math.PI / 2); const m = new THREE.Mesh(g, hullM); m.castShadow = m.receiveShadow = true; W.sub.add(m); return m; };
    W.hull = { full: lat(false), cut: lat(true) };
    W.sail = W.sub.add(W.box(1.4, 0.75, 0.36, hullM, -0.9, 1.05, 0, 0.12)) && W.sub.children[W.sub.children.length - 1];
    W.sailPl = W.box(0.35, 0.03, 1.0, hullM, -0.95, 1.15, 0, 0.01); W.sub.add(W.sailPl);
    W.scope = new THREE.Group(); W.scope.position.set(-0.75, 1.3, 0); W.sub.add(W.scope); W.scope.add(W.cyl(0.04, 0.04, 1.7, W.mat.steel, 0, 0.85, 0, 14), W.box(0.1, 0.12, 0.1, W.mat.dark, 0, 1.72, 0, 0.01), W.box(0.02, 0.06, 0.06, new THREE.MeshPhysicalMaterial({ color: 0x2a4a6a, metalness: 0.2, roughness: 0.05 }), -0.06, 1.72, 0, 0.004));
    // ballast tanks along the sides (outer shell + water fill), valves
    const tankM = W.pbr('metal_plate', { rep: 2, tint: '#5a6068' }); tankM.side = THREE.DoubleSide; tankM.metalness = 0.6;
    const tank = (z, half) => { const g = new THREE.CylinderGeometry(TR, TR, 4.4, 40, 1, true, ...(half ? BH : [0, Math.PI * 2])); g.rotateZ(-Math.PI / 2); const m = new THREE.Mesh(g, tankM); m.position.set(-0.4, TY, z); W.sub.add(m); const cap = (x) => { const c = W.sph(TR, tankM, x, TY, z, 24); W.sub.add(c); return c; }; return [m, cap(-2.6), cap(1.8)]; };
    W.tankF = tank(TZ, false); W.tankFM = tankM.clone(); W.tankFM.transparent = true; W.tankF.forEach(m => { m.material = W.tankFM; }); W.tankB = { full: tank(-TZ, false), cut: tank(-TZ, true) };
    W.fillM = new THREE.MeshPhysicalMaterial({ color: 0x2a8ab0, roughness: 0.1, transparent: true, opacity: 0.75, emissive: new THREE.Color(0.05, 0.25, 0.4) });
    W.fill = W.cyl(TR - 0.03, TR - 0.03, 4.3, W.fillM, -0.4, TY, TZ, 32); W.fill.rotation.z = Math.PI / 2; W.sub.add(W.fill);
    W.vents = [-2, -0.4, 1.2].flatMap(x => [TZ, -TZ].map(z => { const v = W.cyl(0.05, 0.05, 0.08, W.mat.brass, x, TY + TR + 0.02, z, 12); W.sub.add(v); return v; }));
    W.grates = [-2, -0.4, 1.2].flatMap(x => [TZ, -TZ].map(z => { const v = W.box(0.3, 0.02, 0.12, W.mat.dark, x, TY - TR + 0.01, z, 0.003); W.sub.add(v); return v; }));
    // inner pressure hull (cut view shows its thick wall)
    const phM = new THREE.MeshPhysicalMaterial({ color: 0x9aa2aa, metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide });
    const ph = (rr, half) => { const g = new THREE.CylinderGeometry(rr, rr, 4.4, 56, 1, true, ...(half ? BH : [0, Math.PI * 2])); g.rotateZ(-Math.PI / 2); const m = new THREE.Mesh(g, phM); m.position.x = -0.4; W.sub.add(m); return m; };
    W.ph = [ph(0.64, true), ph(0.52, true), (() => { const g = W.group(W.box(4.4, 0.12, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xd8dee4, metalness: 0.7, roughness: 0.25 }), -0.4, 0.58, 0, 0.004), W.box(4.4, 0.12, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xd8dee4, metalness: 0.7, roughness: 0.25 }), -0.4, -0.58, 0, 0.004)); W.sub.add(g); return g; })()];
    W.phEnds = [-2.6, 1.8].map(x => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.64, 32, 16, Math.PI, Math.PI, 0, Math.PI), phM); s.rotation.y = x < 0 ? 0 : Math.PI; s.scale.set(x < 0 ? 0.5 : -0.5, 1, 1); s.position.x = x; W.sub.add(s); return s; });
    W.interior = W.group(W.box(4.2, 0.03, 0.9, W.pbr('metal_plate', { rep: 2, tint: '#7a8088' }), -0.4, -0.2, 0, 0.004), ...[-2, -1.2, -0.4, 0.4, 1.2].map(x => W.box(0.3, 0.32, 0.25, W.mat.dark, x, -0.02, -0.32, 0.01)), ...[-1.6, -0.8, 0, 0.8].map(x => W.box(0.06, 0.04, 0.06, new THREE.MeshStandardMaterial({ color: 0x30ff70, emissive: new THREE.Color(0.3, 1.6, 0.6) }), x, 0.16, -0.2, 0.002)));
    W.sub.remove(W.interior); W.sub.add(W.interior);
    W.bottles = W.group(...[-1.8, -1.2, -0.6, 0, 0.6].map(x => { const b = W.cyl(0.08, 0.08, 0.5, new THREE.MeshPhysicalMaterial({ color: 0x2f7a46, metalness: 0.5, roughness: 0.35 }), x, -0.38, -0.25, 16); b.rotation.z = Math.PI / 2; return b; })); W.sub.remove(W.bottles); W.sub.add(W.bottles);
    W.inL = new THREE.PointLight(0xbfe8ff, 0, 4, 2); W.inL.position.set(-0.4, 0.2, 0.3); W.sub.add(W.inL);
    // hydroplanes (bow + stern), rudder, propeller
    const fin = (x, z, w, d) => { const g = new THREE.Group(); g.position.set(x, 0, z); W.sub.add(g); g.add(W.box(w, 0.035, d, hullM, 0, 0, 0, 0.01)); return g; };
    W.bowP = [fin(-2.8, 0.95, 0.55, 0.4), fin(-2.8, -0.95, 0.55, 0.4)]; W.sternP = [fin(3.25, 0.55, 0.5, 0.55), fin(3.25, -0.55, 0.5, 0.55)];
    W.rudder = W.box(0.5, 1.2, 0.035, hullM, 3.3, 0, 0, 0.01); W.sub.add(W.rudder);
    W.prop = new THREE.Group(); W.prop.position.set(4.05, 0, 0); W.sub.add(W.prop); W.prop.add((() => { const h = W.sph(0.1, W.mat.brass, 0.05, 0, 0, 16); h.scale.x = 1.6; return h; })());
    for (let i = 0; i < 7; i++) { const p = new THREE.Group(); p.rotation.x = i / 7 * 6.283; W.prop.add(p); const b = W.box(0.04, 0.42, 0.14, W.mat.brass, 0, 0.26, 0, 0.01); b.rotation.y = 0.5; p.add(b); }
    // flows (in sub space)
    const F = (pts, c, rr, rep) => { const f = W.flow(pts, c, rr, rep); W.sub.add(f); return f; };
    W.floodF = [-2, -0.4, 1.2].map(x => F([[x, TY - 0.9, TZ], [x, TY - 0.4, TZ], [x, TY, TZ]], '#6ac8ff', 0.04, 3));
    W.airF = [-1.8, -0.6, 0.6].map(x => F([[x, -0.38, -0.3], [x, -0.3, 0.55], [x, TY, TZ]], '#ffffff', 0.03, 3));
    W.outF = [-2, -0.4, 1.2].map(x => F([[x, TY, TZ], [x, TY - 0.45, TZ], [x, TY - 1.1, TZ]], '#6ac8ff', 0.04, 3));
    W.pressF = []; [-2.2, -0.4, 1.4].forEach(x => [[0, 1], [0.7, 0.7], [-0.7, -0.7], [0, -1], [1, 0.1]].forEach(([zz, yy]) => { const n = Math.hypot(zz, yy); W.pressF.push(F([[x, yy / n * 2.4, -zz / n * 2.4], [x, yy / n * 1.4, -zz / n * 1.4], [x, yy / n * 0.68, -zz / n * 0.68]], '#ff6a3a', 0.05, 3)); }));
    W.wake = [0, 1, 2].map(i => F([...Array(12)].map((_, k) => [4.2 + k * 0.4, Math.cos(k * 0.9 + i * 2.1) * 0.25, Math.sin(k * 0.9 + i * 2.1) * 0.25]), '#bfe8ff', 0.03, 6));
    W.pushF = F([[4.4, 1.3, 0.4], [1.5, 1.4, 0.4], [-2.5, 1.4, 0.4], [-5, 1.3, 0.4]], '#ffd24a', 0.06, 6);
    W.planeF = [F([[-3.6, -0.1, 1.1], [-2.8, 0.05, 1.1], [-2.1, 0.45, 1.1]], '#bfe8ff', 0.03, 3), F([[2.5, -0.1, 0.9], [3.25, 0.05, 0.9], [4.0, 0.4, 0.9]], '#bfe8ff', 0.03, 3)];
    // bubbles, marine snow, fish
    W.bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: 0.6, transparent: true, opacity: 0.7 }), 80); W.bub.frustumCulled = false; W.add(W.bub); W.bubD = [...Array(80)].map(() => [r(), r(), r()]);
    W.snow = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 6, 4), new THREE.MeshBasicMaterial({ color: 0xcfe8ee, transparent: true, opacity: 0.6 }), 400); W.snow.frustumCulled = false; W.add(W.snow); W.snowD = [...Array(400)].map(() => [r() * 30 - 15, r() * 24 - 22, r() * 14 - 6]);
    W.fish = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 10, 6), new THREE.MeshPhysicalMaterial({ color: 0xc8d0d8, metalness: 0.8, roughness: 0.3 }), 40); W.fish.frustumCulled = false; W.add(W.fish);
    W.rocks = [...Array(0)].map(() => { const s = W.sph(1 + r() * 2.5, W.pbr('rusty_metal_02', { rep: 0.4, tint: '#5a5448' }), -30 + r() * 60, -30, -20 + r() * 20, 12); s.scale.y = 0.5; W.add(s); return s; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    // depth path
    const sink = sm(pr(t, LS[4] - 0.2, LS[5] + 0.5)), rise1 = sm(pr(t, Wt('rises', 9) - 1.2, LS[10] - 0.1)), rise2 = sm(pr(t, LS[11] - 0.3, LS[11] + 1.0));
    let y = lerp(0.15, -18, sink); y = lerp(y, -2.2, rise1); y = lerp(y, 0.15, rise2); W.sub.position.y = y + (y > -0.5 ? Math.sin(t * 1.3) * 0.04 : 0);
    const pitchK = t > LS[7] - 0.2 && t < LS[8] + 0.5 ? Math.sin(pr(t, LS[7], LS[8]) * Math.PI * 2) : 0; W.sub.rotation.z = -0.09 * pitchK;
    [...W.bowP, ...W.sternP].forEach((p, i) => { p.rotation.z = (i < 2 ? -0.45 : 0.45) * pitchK; });
    const built = t > Wt('hull', 1) - 0.6; W.sub.visible = built; W.sub.scale.setScalar(t > LS[2] ? 1 : Math.max(0.01, eo(pr(t, Wt('hull', 1) - 0.6, Wt('cigar', 1) + 0.2))));
    W.crate.visible = t < LS[1]; W.crate.position.y = 0.1 + Math.sin(t * 1.6) * 0.05; W.crate.rotation.z = Math.sin(t * 1.2) * 0.06;
    const cut = !!s.cut; W.hull.full.visible = !cut; W.hull.cut.visible = cut; W.sail.visible = W.sailPl.visible = !cut || true;
    const tanksOn = t > Wt('ballast', 3) - 0.4; W.tankF.forEach(m => { m.visible = tanksOn; }); W.tankFM.opacity = cut ? 0.28 : 1; W.tankFM.depthWrite = !cut; W.tankFM.needsUpdate = true; W.tankB.full.forEach(m => { m.visible = tanksOn && !cut; }); W.tankB.cut.forEach((m, i) => { m.visible = tanksOn && cut && i === 0; });
    [...W.vents, ...W.grates].forEach(m => { m.visible = tanksOn; });
    const fill = sm(pr(t, Wt('valves', 3) - 0.2, LS[4] + 0.2)) * (1 - sm(pr(t, Wt('blows', 9) - 0.3, Wt('rises', 9) + 0.3)));
    W.fill.visible = tanksOn && cut && fill > 0.02; W.fill.scale.set(Math.max(0.02, fill), 1, 1); W.fill.position.y = TY - (TR - 0.03) * (1 - fill);
    const innerOn = cut && t > Wt('second', 6) - 0.4; W.ph.forEach(m => { m.visible = innerOn; }); W.phEnds.forEach(m => { m.visible = innerOn; }); W.interior.visible = W.bottles.visible = innerOn; W.inL.intensity = innerOn ? 3 : 0;
    W.scope.position.y = 1.3 - 1.55 + 1.55 * sm(pr(t, Wt('periscope', 10) - 0.4, Wt('look', 10) + 0.3)); W.scope.visible = t > LS[9];
    W.prop.rotation.x = t > LS[8] - 0.5 ? (t - LS[8] + 0.5) * 9 : t > LS[7] ? (t - LS[7]) * 3 : 0;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.floodF.forEach(f => fl(f, t > Wt('valves', 3) - 0.2 && t < LS[4] + 0.6, 1.4)); W.airF.forEach(f => fl(f, cut && t > Wt('compressed', 9) - 0.4 && t < LS[10], 1.8)); W.outF.forEach(f => fl(f, t > Wt('blows', 9) - 0.3 && t < LS[10], 1.6));
    W.pressF.forEach(f => { fl(f, t > Wt('presses', 5) - 0.4 && t < LS[7], 1.2); }); W.wake.forEach(f => fl(f, t > LS[8] - 0.3 && t < LS[9] + 1, 2.2)); fl(W.pushF, t > Wt('pushes', 8) - 0.3 && t < LS[9], 2.0); W.planeF.forEach(f => fl(f, t > Wt('hydroplanes', 7) - 0.3 && t < LS[8], 1.6));
    // bubbles: vents while flooding, grates while blowing
    const bubF = t > Wt('floods', 3) - 0.4 && t < LS[4] + 1 ? 1 : t > Wt('blows', 9) - 0.2 && t < LS[10] + 0.5 ? 2 : 0; W.bub.visible = bubF > 0;
    if (bubF) { const P = (bubF === 1 ? W.vents : W.grates); W.bubD.forEach(([a, b, c], i) => { const src = P[i % P.length]; src.getWorldPosition(v); const k = (t * (0.6 + a * 0.5) + b) % 1; v.x += (c - 0.5) * 0.3 + Math.sin(k * 8 + i) * 0.05; v.y += k * 3.5; v.z += (a - 0.5) * 0.2; if (v.y > -0.05) v.y = -10; m4.compose(v, q, one.clone().multiplyScalar(0.5 + c)); W.bub.setMatrixAt(i, m4); }); W.bub.instanceMatrix.needsUpdate = true; }
    // underwater look
    W.sea.visible = !s.xray; const uw = W.camera.position.y < 0 && !s.xray; if (uw) { W.scene.fog = (W._uwF ||= new THREE.FogExp2(0x1b5a72, 0.05)); W.scene.background = (W._uwB ||= new THREE.Color(0x174e64)); W.sky.visible = false; W.sun.intensity = 0.9; W.scene.environmentIntensity = 0.5; } else { W.sky.visible = true; }
    W.snow.visible = uw; if (uw) { const drift = t > LS[8] - 0.3 && t < LS[9] ? (t - LS[8]) * 3.5 : 0; W.snowD.forEach(([x, yy, z], i) => { const xx = ((x + drift + t * 0.1 + 15) % 30 + 30) % 30 - 15; m4.makeTranslation(xx, yy + Math.sin(t * 0.3 + i) * 0.1, z); W.snow.setMatrixAt(i, m4); }); W.snow.instanceMatrix.needsUpdate = true; }
    W.fish.visible = uw; if (uw) { for (let i = 0; i < 40; i++) { const a = t * 0.35 + i * 0.157, rr = 2.2 + (i % 5) * 0.25; v.set(5 + Math.cos(a) * rr, -15.5 + Math.sin(i * 1.7) * 0.6, -3 + Math.sin(a) * rr); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a); m4.compose(v, q, new THREE.Vector3(1, 0.5, 0.35)); W.fish.setMatrixAt(i, m4); } W.fish.instanceMatrix.needsUpdate = true; }
  },
  shots(C) {
    const { L } = C, sh = shotList();
    sh(0, L(1), { cam: [-6.2, 2.4, 9.5], cam2: [-6.6, 2.2, 8.8], look: [-9.6, 0.6, 2.8], fov: 46, shadow: 8, focus: [-9.6, 0.5, 2.8], robot: { at: [-10.8, 0.66, 3.6], ry: 0.9, anim: 'Idle', seq: [[0.5, 'ThumbsUp']] } });
    sh(L(1), L(2), { cam: [6, 2.6, 11], cam2: [5, 2.3, 10], look: [0, 0.2, 0], fov: 48, shadow: 10, focus: [0, 0.2, 0] });
    sh(L(2), L(3), { cam: [-7.5, 1.0, 6.5], cam2: [-7.0, 0.8, 6.0], look: [0, 0.1, 0], fov: 48, shadow: 10, focus: [0, 0.1, 0] });
    sh(L(3), L(4), { cut: true, xray: true, cam: [1.6, 0.6, 8.6], cam2: [1.0, 0.4, 7.8], look: [-0.4, -0.2, -0.5], fov: 50, shadow: 8, focus: [-0.4, -0.1, -0.5] });
    sh(L(4), L(5), { cam: [6, -1.5, 12], cam2: [6, -15.5, 12], look: [0, -1, 0], look2: [0, -17, 0], fov: 50, shadow: 12, focus: [0, -9, 0] });
    sh(L(5), L(6), { cam: [0.5, -16.0, 9.5], cam2: [0.3, -16.4, 8.6], look: [0, -18, 0], fov: 50, shadow: 10, focus: [0, -18, 0] });
    sh(L(6), L(7), { cut: true, cam: [1.4, -17.0, 6.6], cam2: [0.8, -17.2, 6.0], look: [-0.4, -18, 0], fov: 50, shadow: 8, focus: [-0.4, -18, 0] });
    sh(L(7), L(8), { cam: [-5.8, -16.8, 4.8], cam2: [-5.4, -17.0, 4.4], look: [-2.6, -18, 0.6], fov: 48, shadow: 6, focus: [-2.6, -18, 0.6] });
    sh(L(8), L(9), { cam: [7.4, -17.2, 3.8], cam2: [6.8, -17.4, 3.4], look: [3.6, -18, 0], fov: 48, shadow: 6, focus: [3.8, -18, 0] });
    sh(L(9), L(10), { cut: true, cam: [3, -16, 9], cam2: [3, -3.2, 9], look: [0, -18, 0], look2: [0, -2.6, 0], fov: 50, shadow: 10, focus: [0, -10, 0] });
    sh(L(10), L(11), { cam: [3.6, 0.45, 5.2], cam2: [3.0, 0.6, 4.6], look: [-0.75, 0.4, 0], fov: 46, shadow: 6, focus: [-0.75, 0.4, 0] });
    sh(L(11), C.DUR + 1, { cam: [7, 3, 12], cam2: [8, 4, 14], look: [0, 0.6, 0], fov: 48, shadow: 12, focus: [0, 0.6, 0], robot: { at: [1.2, 0.93, 0], ry: 0.5, anim: 'Idle', seq: [[0.8, 'Wave']] } });
    return sh.list;
  },
  labels: [['floats', 0, 'IT JUST FLOATS', 'p'], ['steel', 1, 'STEEL HULL', 'n'], ['cigar', 1, 'CIGAR SHAPE', 'n'], ['heavier', 2, 'MUST GET HEAVIER', 'p'], ['ballast', 3, 'BALLAST TANKS', 'n'], ['floods', 3, 'SEA WATER FLOODS IN', 'ok'],
    ['sinks', 4, 'IT SINKS', 'ok'], ['crushing', 5, 'CRUSHING PRESSURE', 'p'], ['inner', 6, 'THICK INNER HULL', 'ok'], ['hydroplanes', 7, 'HYDROPLANES', 'n'], ['propeller', 8, 'PROPELLER', 'n'],
    ['compressed', 9, 'AIR BLOWS WATER OUT', 'ok'], ['rises', 9, 'IT RISES', 'ok'], ['periscope', 10, 'PERISCOPE', 'ok'], ['submarine', 11, 'SUBMARINE', 'ok']],
  pins: [],
}, AS);
