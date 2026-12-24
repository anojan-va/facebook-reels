// Rainwater harvesting — photoreal Three.js build reel. House at origin (front +z, roof tilts down to the front eave at z≈2.35, y≈2.9).
// Gutter on the front eave → downpipe at x≈2.95 → horizontal pipe at y 2.55 → first-flush tee at x=3.6 → tank (group W.tk at x=5, z=2.38) on a raised base.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['dry_ground_01', 'clay_plaster', 'corrugated_iron_02', 'weathered_brown_planks', 'dirty_concrete', 'coast_sand_01'], mod: ['shrub_03', 'shrub_04'] });
const cl = x => Math.max(0, Math.min(1, x)), TX = 5, TZ = 2.38, TR = 0.8, TH = 1.6, BH = 0.7, GZ = 2.4, GY = 2.86, PY = 2.55, FX = 3.6;
const roofY = z => 3.23 - z * Math.tan(0.12);

reel({
  env: { hdri: 'dry_meadow', sunI: 2.8 }, ground: { tex: 'dry_ground_01', rep: 10, radius: 160 },
  build(W) {
    const r = rngf(40), pvc = new THREE.MeshPhysicalMaterial({ color: 0xd9dcd8, roughness: 0.45, clearcoat: 0.4, side: THREE.DoubleSide }), conc = W.pbr('dirty_concrete', { rep: 1 });
    W.H = W.hut(0, 0, 5, 4, 0, { h: 3.0 });
    [[-9, -6, 0.3], [9, -8, -0.4], [-14, 4, 0.9], [14, 2, -0.8], [-4, -15, 0.1], [7, -17, 0.2], [-18, -10, 0.6]].forEach(([x, z, ry], i) => W.hut(x, z, 3.6 + (i % 3) * 0.6, 3.2, ry, { tint: ['#e2d2b8', '#d8c4a4', '#ead9c0'][i % 3] }));
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 7 + r() * 22, x = Math.cos(a) * d, z = Math.sin(a) * d; if (x > 2 && x < 9 && z > 0 && z < 8) continue; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 1.5 + r() * 2.5, r() * 6); }
    // run-off (line 1): streams from the eave + wet patch soaking in
    W.runF = [-2, -1, 0, 1, 2].map(x => W.add(W.flow([[x, 2.92, 2.36], [x + 0.02, 1.5, 2.45], [x, 0.03, 2.55]], '#9fd4ff', 0.018, 6)));
    W.wet = W.add(W.box(5.6, 0.004, 1.4, new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.4, transparent: true, opacity: 0 }), 0, 0.006, 2.9, 0.001));
    // gutter: half-pipe trough along the front eave
    const gg = new THREE.CylinderGeometry(0.075, 0.075, 5.7, 18, 1, true, Math.PI, Math.PI); gg.rotateZ(Math.PI / 2); W.gutter = W.add(new THREE.Mesh(gg, pvc)); W.gutter.position.set(0.05, GY, GZ); W.gutter.castShadow = true;
    W.gutterEnds = W.add(W.group(W.cyl(0.075, 0.075, 0.01, pvc, -2.8, GY, GZ, 16), W.cyl(0.075, 0.075, 0.01, pvc, 2.9, GY, GZ, 16))); W.gutterEnds.children.forEach(m => { m.rotation.z = Math.PI / 2; });
    W.brackets = W.add(W.group(...[-2.4, -0.8, 0.8, 2.4].map(x => W.box(0.03, 0.12, 0.16, W.mat.steel, x, GY - 0.02, GZ - 0.04, 0.005))));
    // downpipe → horizontal → tank inlet
    W.pipe = W.add(W.group(W.tube([[2.95, GY, GZ], [2.95, PY + 0.05, GZ], [2.97, PY, GZ], [3.05, PY, GZ]], 0.045, pvc, 0.1, 30), W.cyl(0.045, 0.045, TX - 3.05, pvc, (TX + 3.05) / 2, PY, GZ, 16), W.cyl(0.045, 0.045, 0.32, pvc, TX, PY - 0.14, GZ, 16)));
    W.pipe.children[1].rotation.z = Math.PI / 2;
    // first-flush pipe: clear standpipe below a tee, fills with dirty water
    const clear = new THREE.MeshPhysicalMaterial({ color: 0xeef4f6, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    W.flush = W.add(W.group(W.cyl(0.07, 0.07, PY - 0.75, clear, FX, (PY + 0.75) / 2, GZ, 20), W.cyl(0.08, 0.08, 0.08, pvc, FX, 0.73, GZ, 20), W.cyl(0.055, 0.055, 0.14, pvc, FX, PY, GZ, 16)));
    W.flushFill = W.add(W.cyl(0.062, 0.062, 1, new THREE.MeshPhysicalMaterial({ color: 0x7a5a32, roughness: 0.3, transparent: true, opacity: 0.92 }), FX, 0.78, GZ, 20)); W.flushFill.geometry.translate(0, 0.5, 0);
    W.flushBall = W.add(W.sph(0.055, new THREE.MeshStandardMaterial({ color: 0xe8a030, roughness: 0.5 }), FX, 0.8, GZ, 16));
    // tank group (raised later), concrete base under it
    W.base = W.add(W.box(1.9, BH, 1.9, conc, TX, BH / 2, TZ, 0.03)); W.base.castShadow = true;
    W.tk = new THREE.Group(); W.tk.position.set(TX, 0, TZ); W.add(W.tk);
    W.tankM = new THREE.MeshPhysicalMaterial({ color: 0xdfe6e8, roughness: 0.35, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, TH, 48, 1, true), W.tankM); tank.position.y = TH / 2; W.tk.add(tank); W.tankBody = tank;
    W.tankBot = new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, 0.03, 48), W.tankM); W.tankBot.position.y = 0.015; W.tk.add(W.tankBot);
    W.ribs = [0.4, 0.8, 1.2].map(y => { const m = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.01, 0.018, 8, 48).rotateX(Math.PI / 2), W.tankM); m.position.y = y; W.tk.add(m); return m; });
    W.wM = W.waterM('#4a8ab0', 0.8, 1); W.water = new THREE.Mesh(new THREE.CylinderGeometry(TR - 0.03, TR - 0.03, 1, 48), W.wM); W.water.geometry.translate(0, 0.5, 0); W.water.position.y = 0.03; W.tk.add(W.water);
    // mesh screen on top
    const scr = new THREE.Group(); scr.position.y = TH + 0.005; W.tk.add(scr); W.screen = scr; const sm_ = new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.6, metalness: 0.5 });
    scr.add(new THREE.Mesh(new THREE.TorusGeometry(TR, 0.025, 8, 48).rotateX(Math.PI / 2), sm_)); for (let i = -7; i <= 7; i++) { const L = 2 * Math.sqrt(Math.max(0, TR * TR - (i * 0.1) ** 2)); const a = W.box(L, 0.006, 0.006, sm_, 0, 0, i * 0.1, 0.001), b = W.box(0.006, 0.006, L, sm_, i * 0.1, 0, 0, 0.001); scr.add(a, b); }
    const screenFill = new THREE.Mesh(new THREE.CircleGeometry(TR, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x202224, transparent: true, opacity: 0.25 })); scr.add(screenFill);
    W.lid = new THREE.Mesh(new THREE.CircleGeometry(TR, 48).rotateX(-Math.PI / 2), W.tankM); W.lid.position.y = TH; W.tk.add(W.lid);
    W.caught = [...Array(9)].map((_, i) => { const m = W.box(0.09, 0.008, 0.05, new THREE.MeshStandardMaterial({ color: [0x7a5a22, 0x5a6a22, 0x8a4a1a][i % 3], roughness: 0.8 }), Math.cos(i * 2.1) * 0.45 * (0.4 + (i % 3) * 0.3), TH + 0.02, Math.sin(i * 2.1) * 0.45 * (0.4 + (i % 3) * 0.3), 0.002); m.rotation.y = i; W.tk.add(m); return m; });
    W.mozzies = [...Array(5)].map(() => { const m = W.sph(0.012, W.mat.dark, 0, TH + 0.2, 0, 6); W.tk.add(m); return m; });
    // tap, sight tube, overflow
    W.tk.add(W.cyl(0.03, 0.03, 0.18, W.mat.steel, 0, 0.16, TR + 0.08, 12)); W.tk.children[W.tk.children.length - 1].rotation.x = Math.PI / 2; W.tap = W.cyl(0.03, 0.026, 0.1, W.mat.steel, 0, 0.12, TR + 0.17, 12); W.tk.add(W.tap); W.handle = W.box(0.12, 0.02, 0.02, new THREE.MeshStandardMaterial({ color: 0xb02a20, roughness: 0.5 }), 0, 0.22, TR + 0.12, 0.004); W.tk.add(W.handle);
    W.sight = W.cyl(0.025, 0.025, TH - 0.2, clear, 0.55, TH / 2, 0.6, 12); W.tk.add(W.sight); W.sightFill = W.cyl(0.02, 0.02, 1, new THREE.MeshStandardMaterial({ color: 0x3a90c8, roughness: 0.2, emissive: new THREE.Color(0.03, 0.12, 0.2) }), 0.55, 0.1, 0.6, 12); W.sightFill.geometry.translate(0, 0.5, 0); W.tk.add(W.sightFill);
    W.over = new THREE.Group(); W.tk.add(W.over); W.over.add(W.tube([[TR - 0.02, TH - 0.12, 0], [TR + 0.4, TH - 0.14, 0], [TR + 0.56, TH - 0.3, 0.05], [TR + 0.62, 0.3, 0.2], [TR + 1.3, -BH + 0.05, 0.9]], 0.04, pvc, 0.2, 60));
    W.overF = new THREE.Group(); W.tk.add(W.overF); W.overF.add(W.flow([[TR - 0.02, TH - 0.12, 0], [TR + 0.4, TH - 0.14, 0], [TR + 0.56, TH - 0.3, 0.05], [TR + 0.62, 0.3, 0.2], [TR + 1.3, -BH + 0.05, 0.9]], '#9fd4ff', 0.03, 12));
    W.gravel = W.add(W.cyl(0.5, 0.55, 0.06, W.pbr('coast_sand_01', { rep: 1, tint: '#9a9088' }), TX + TR + 1.3, 0.03, TZ + 0.9, 20));
    W.bucket = W.add(W.cyl(0.17, 0.13, 0.3, new THREE.MeshPhysicalMaterial({ color: 0x2a6ab0, roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide }), TX, 0.15, TZ + TR + 0.2, 24)); W.bucket.geometry = new THREE.CylinderGeometry(0.17, 0.13, 0.3, 24, 1, true); W.bucketB = W.add(W.cyl(0.13, 0.13, 0.01, W.bucket.material, TX, 0.01, TZ + TR + 0.2, 24));
    W.bucketW = W.add(W.cyl(0.16, 0.13, 1, W.wM, TX, 0.02, TZ + TR + 0.2, 24)); W.bucketW.geometry.translate(0, 0.5, 0);
    W.tapF = new THREE.Group(); W.tk.add(W.tapF); W.tapF.add(W.flow([[0, 0.07, TR + 0.2], [0, -0.1, TR + 0.21], [0, -0.4, TR + 0.21]], '#9fd4ff', 0.016, 6));
    W.gravF = new THREE.Group(); W.tk.add(W.gravF); [-0.3, 0, 0.3].forEach(x => W.gravF.add(W.flow([[x, TH - 0.2, 0.3], [x * 0.6, 0.8, 0.55], [0, 0.18, TR - 0.05]], '#ffd24a', 0.03, 4)));
    // water paths
    W.gutF = W.add(W.flow([[-2.7, GY - 0.03, GZ], [0, GY - 0.035, GZ], [2.9, GY - 0.04, GZ]], '#9fd4ff', 0.035, 14));
    W.downF = W.add(W.flow([[2.95, GY, GZ], [2.95, PY + 0.05, GZ], [3.1, PY, GZ], [FX, PY, GZ]], '#9fd4ff', 0.03, 6));
    W.dirtyF = W.add(W.flow([[FX, PY, GZ], [FX, 1.6, GZ], [FX, 0.85, GZ]], '#c08a4a', 0.035, 6));
    W.cleanF = W.add(W.flow([[FX, PY, GZ], [4.3, PY, GZ], [TX - 0.05, PY, GZ], [TX, PY - 0.2, GZ], [TX, 1.0, GZ]], '#9fd4ff', 0.03, 8));
    W.sunF = [-0.4, 0, 0.4].map(x => W.add(W.flow([[TX + x + 3, 7, TZ + 4], [TX + x + 1.5, 4.2, TZ + 2], [TX + x * 0.5, 1.2, TZ]], '#ffd24a', 0.05, 4)));
    // roof debris
    W.debris = [...Array(34)].map((_, i) => { const x = r() * 4.6 - 2.3, z = r() * 3.6 - 1.6, k = i % 4; const m = k === 3 ? W.sph(0.03, new THREE.MeshStandardMaterial({ color: 0xf0f0ea, roughness: 0.9 }), x, roofY(z) + 0.01, z, 8) : W.box(0.11, 0.008, 0.06, new THREE.MeshStandardMaterial({ color: [0x7a5a22, 0x5a6a22, 0x9a5a1a][k], roughness: 0.8 }), x, roofY(z) + 0.02, z, 0.002); m.rotation.y = r() * 6; m.rotation.x = 0.12; m.userData.p = [x, z]; return W.add(m); });
    W.dust = W.add(W.box(5.2, 0.004, 4.3, new THREE.MeshStandardMaterial({ color: 0x9a8064, roughness: 1, transparent: true, opacity: 0 }), 0, 3.0, 0, 0.001)); W.dust.rotation.x = 0.12; W.dust.position.set(0, roofY(0) + 0.03, 0);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, wet = ['rain', 'storm', 'drizzle'].includes(s.wx);
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // run-off (line 1 only)
    W.runF.forEach(f => fl(f, t > LS[1] - 0.2 && t < LS[2], 1.4)); W.wet.material.opacity = 0.55 * sm(pr(t, Wt('soaks', 1) - 0.6, LS[2])) * (t < LS[2] + 0.2 ? 1 : 0); W.wet.visible = W.wet.material.opacity > 0.01;
    const gk = eo(pr(t, Wt('gutters', 2) - 0.4, Wt('gutters', 2) + 0.9)); W.gutter.visible = W.gutterEnds.visible = W.brackets.visible = gk > 0.01; W.gutter.scale.x = Math.max(0.01, gk);
    const pk = t > Wt('downpipe', 3) - 0.3; W.pipe.visible = pk;
    const tk = eo(pr(t, Wt('tank', 3) - 0.4, Wt('tank', 3) + 0.4)); W.tk.visible = tk > 0.01; W.tk.scale.setScalar(Math.max(0.01, tk));
    const baseH = BH * eo(pr(t, Wt('raised', 8) - 0.3, Wt('raised', 8) + 0.9)); W.base.visible = baseH > 0.01; W.base.scale.y = Math.max(0.01, baseH / BH); W.base.position.y = baseH / 2; W.tk.position.y = baseH;
    // dirt
    const dOn = t > LS[4] - 0.2 && t < Wt('dirtiest', 5) + 0.6, wash = sm(pr(t, Wt('adds', 5), Wt('dirtiest', 5) + 0.6));
    W.debris.forEach((m, i) => { m.visible = dOn && t > LS[4] + (i % 5) * 0.15; const [x, z] = m.userData.p, zz = lerp(z, 2.35, wash * (0.6 + (i % 3) * 0.2)); m.position.z = zz; m.position.y = roofY(zz) + 0.02; });
    W.dust.visible = dOn; W.dust.material.opacity = 0.5 * sm(pr(t, Wt('dust', 4) - 0.4, Wt('dust', 4) + 0.3)) * (1 - wash);
    // first flush
    const ffOn = t > Wt('adds', 5) - 0.3; W.flush.visible = ffOn; const ff = sm(pr(t, Wt('dirtiest', 5) - 0.2, Wt('clean', 5))); W.flushFill.visible = W.flushBall.visible = ffOn; W.flushFill.scale.y = Math.max(0.001, ff * (PY - 0.9)); W.flushBall.position.y = 0.84 + ff * (PY - 0.95);
    const dirty = t < Wt('clean', 5) - 0.1, piping = wet && pk && t > LS[3] - 0.2; const brown = t > LS[4] - 0.2 && dirty;
    [W.gutF, W.downF].forEach(f => { f.material.color.set(brown ? '#c08a4a' : '#9fd4ff').multiplyScalar(1.6); fl(f, piping && gk > 0.9, s.wx === 'storm' ? 2 : 1.2); });
    fl(W.dirtyF, piping && ffOn && t > Wt('dirtiest', 5) - 0.3 && t < Wt('clean', 5) + 0.2, 1.0);
    fl(W.cleanF, piping && (t < LS[4] - 0.2 || (!ffOn && false) || t > Wt('clean', 5) - 0.1) && t > Wt('tank', 3), 1.2); W.cleanF.position.y = 0;
    // water level
    const lvl = t < Wt('clean', 5) ? 0.05 * sm(pr(t, Wt('tank', 3), LS[4])) : t < LS[6] ? lerp(0.05, 0.35, pr(t, Wt('clean', 5), LS[6])) : t < LS[9] ? lerp(0.35, 0.7, pr(t, LS[6], LS[9])) : t < LS[11] ? lerp(0.7, 1, sm(pr(t, LS[9], Wt('full', 9)))) : lerp(1, 0.88, pr(t, LS[11], LS[12]));
    W.water.scale.y = Math.max(0.001, lvl * (TH - 0.08)); W.water.visible = lvl > 0.01; W.sightFill.scale.y = Math.max(0.001, lvl * (TH - 0.22));
    // screen, lid, mosquitoes
    const scrOn = t > Wt('mesh', 6) - 0.3; W.screen.visible = scrOn; W.lid.visible = !scrOn && false; W.caught.forEach((m, i) => { m.visible = scrOn && t > Wt('leaves', 6) + i * 0.08; });
    W.mozzies.forEach((m, i) => { m.visible = t > Wt('mosquitoes', 6) - 0.5 && t < LS[7]; m.position.set(Math.sin(t * 3 + i * 2) * 0.4, TH + 0.12 + Math.abs(Math.sin(t * 5 + i)) * 0.2, Math.cos(t * 2.4 + i * 1.3) * 0.4); });
    // algae then dark tank
    const alg = sm(pr(t, LS[7] - 0.2, Wt('out', 7) + 0.4)) * (1 - sm(pr(t, Wt('algae', 7), Wt('grow', 7) + 0.4))), dark = sm(pr(t, Wt('out', 7) - 0.1, Wt('out', 7) + 0.7));
    W.wM.color.set('#4a8ab0').lerp(new THREE.Color('#3f7a2a'), alg);
    W.tankM.color.set('#dfe6e8').lerp(new THREE.Color('#263a2c'), dark); W.tankM.opacity = 0.32 + 0.68 * dark; W.tankM.depthWrite = dark > 0.95; W.tankBody.renderOrder = dark > 0.95 ? 0 : 2;
    W.sunF.forEach(f => fl(f, t > LS[7] - 0.2 && t < Wt('out', 7) + 0.5, 1.4));
    // gravity & tap
    const tapOn = (t > Wt('tap', 8) - 0.2 && t < LS[9]) || (t > LS[11] && t < LS[12]); fl(W.tapF.children[0], tapOn, 1.6); W.tapF.visible = tapOn; W.handle.rotation.y = tapOn ? 1.4 : 0;
    W.gravF.visible = t > Wt('gravity', 8) - 0.3 && t < LS[9]; W.gravF.children.forEach(f => fl(f, W.gravF.visible, 1.2));
    W.bucketW.scale.y = Math.max(0.001, 0.26 * sm(pr(t, Wt('tap', 8), LS[9])) * (t < LS[10] ? 1 : 0) + (t > LS[11] ? 0.26 * sm(pr(t, LS[11], LS[12])) : 0)); W.bucketW.visible = W.bucketW.scale.y > 0.01;
    W.bucket.visible = W.bucketB.visible = t > LS[8] - 0.2;
    // overflow
    const ovOn = t > Wt('overflow', 9) - 0.3; W.over.visible = W.gravel.visible = ovOn; W.overF.visible = ovOn && lvl > 0.97 && wet; fl(W.overF.children[0], W.overF.visible, 1.5);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), mid = Wt('nothing', 0) - 0.3;
    sh(0, mid, { wx: 'storm', cam: [9, 5.5, 22], cam2: [8, 5, 20], look: [0, 1.8, 0], fov: 50, shadow: 18, focus: [0, 1.5, 0] });
    sh(mid, L(1), { cam: [8, 5, 20], cam2: [7, 4.6, 18.5], look: [0, 1.6, 0], fov: 50, shadow: 18, focus: [0, 1.5, 0] });
    sh(L(1), L(2), { wx: 'rain', cam: [3.2, 1.8, 8.4], cam2: [2.8, 1.6, 7.6], look: [0, 1.6, 2.4], fov: 48, shadow: 8, focus: [0, 1.5, 2.4] });
    sh(L(2), L(3), { cam: [1.8, 3.4, 6.4], cam2: [2.4, 3.3, 6.0], look: [0.6, 2.7, 2.4], fov: 46, shadow: 6, focus: [0.8, 2.8, 2.4], robot: { at: [-0.9, 0, 3.6], ry: 0.3, anim: 'Idle', seq: [[0.5, 'ThumbsUp']] } });
    sh(L(3), L(4), { wx: 'rain', cam: [4.4, 2.3, 9.6], cam2: [4.0, 2.1, 9.0], look: [4.0, 1.6, 2.4], fov: 48, shadow: 8, focus: [4, 1.6, 2.4] });
    sh(L(4), L(5), { wx: 'drizzle', cam: [1.2, 6.6, 6.8], cam2: [0.8, 6.2, 6.2], look: [0, 3.0, 0.9], fov: 46, shadow: 8, focus: [0, 3, 1] });
    sh(L(5), L(6), { wx: 'rain', cam: [4.4, 1.9, 7.8], cam2: [4.2, 1.8, 7.2], look: [4.2, 1.6, 2.4], fov: 48, shadow: 8, focus: [4, 1.6, 2.4] });
    sh(L(6), L(7), { wx: 'drizzle', cam: [6.4, 3.7, 6.0], cam2: [6.1, 3.5, 5.5], look: [5, 1.7, 2.4], fov: 46, shadow: 5, focus: [5, 1.7, 2.4] });
    sh(L(7), L(8), { cam: [6.4, 1.7, 6.6], cam2: [6.0, 1.6, 6.0], look: [5, 1.0, 2.4], fov: 48, shadow: 6, focus: [5, 1, 2.4] });
    sh(L(8), L(9), { cam: [7.6, 1.3, 7.6], cam2: [7.2, 1.2, 7.0], look: [5, 1.0, 2.6], fov: 48, shadow: 7, focus: [5, 1, 2.6], robot: { at: [4.1, 0, 3.8], ry: 0.6, anim: 'Idle', seq: [[1.6, 'ThumbsUp']] } });
    sh(L(9), L(10), { wx: 'rain', cam: [8.4, 2.0, 7.4], cam2: [8.0, 1.9, 6.8], look: [6, 1.2, 2.6], fov: 48, shadow: 7, focus: [6, 1.2, 2.6] });
    sh(L(10), L(11), { wx: 'storm', cam: [8.5, 3.8, 12.5], cam2: [7.5, 3.4, 11], look: [2.8, 1.8, 1.5], fov: 48, shadow: 10, focus: [3, 1.8, 2] });
    sh(L(11), L(12), { cam: [6.8, 1.3, 6.4], cam2: [6.4, 1.2, 5.8], look: [5, 0.9, 3], fov: 48, shadow: 6, focus: [5, 0.8, 3], robot: { at: [4.2, 0, 3.75], ry: 0.7, anim: 'Idle', seq: [[1.4, 'ThumbsUp']] } });
    sh(L(12), C.DUR + 1, { cam: [10, 4.2, 14.5], cam2: [12, 5.2, 17.5], look: [2.6, 1.5, 1.5], fov: 48, shadow: 14, focus: [3, 1.5, 2], robot: { at: [3.6, 0, 4.4], ry: 0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['heavy', 0, 'HEAVY RAIN', 'n'], ['nothing', 0, 'THEN MONTHS OF DRY', 'p'], ['runs', 1, 'WATER WASTED', 'p'], ['gutters', 2, 'GUTTERS', 'n'], ['downpipe', 3, 'DOWNPIPE', 'n'], ['tank', 3, 'STORAGE TANK', 'n'],
    ['dust', 4, 'DUST, LEAVES, DROPPINGS', 'p'], ['adds', 5, 'FIRST-FLUSH PIPE', 'n'], ['clean', 5, 'CLEAN WATER FLOWS PAST', 'ok'], ['mesh', 6, 'MESH SCREEN', 'ok'], ['algae', 7, 'NO LIGHT, NO ALGAE', 'ok'],
    ['raised', 8, 'RAISED BASE', 'n'], ['gravity', 8, 'GRAVITY-FED TAP', 'ok'], ['overflow', 9, 'OVERFLOW PIPE', 'n'], ['thousands', 10, 'THOUSANDS OF LITRES', 'ok'], ['dry', 11, 'WATER ALL DRY SEASON', 'ok'], ['rainwater', 12, 'RAINWATER HARVESTING', 'ok']],
  pins: [],
}, AS);
