// Refrigerator — photoreal Three.js build reel. Fridge at origin (x -0.4..0.4, y 0.05..1.85, z -0.35..0.35, front = +z); cut = +x wall + door hidden. Kitchen counter at x≈-1.6 against the back wall z=-1.6.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow'], tex: ['brown_planks_05', 'clay_plaster', 'metal_plate', 'weathered_brown_planks', 'dirty_concrete'], mod: [] });
const T = 0.06, cl = x => Math.max(0, Math.min(1, x));
const serp = (x0, x1, y0, y1, z, n) => { const p = []; for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / (n - 1), a = i % 2 ? x1 : x0, b = i % 2 ? x0 : x1; p.push([a, y, z], [b, y, z]); if (i < n - 1) { const yn = y0 + (y1 - y0) * (i + 1) / (n - 1); p.push([b + (b > a ? 0.025 : -0.025), (y + yn) / 2, z]); } } return p; };

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 1.6 }, ground: { tex: 'brown_planks_05', rep: 2, radius: 30 },
  build(W) {
    const r = rngf(33);
    // kitchen
    W.floor = W.add(W.box(9, 0.02, 7, W.pbr('brown_planks_05', { rep: 1.6, tint: '#c8b49a' }), 0, 0.01, 0.4, 0.002));
    const pl = W.pbr('clay_plaster', { rep: 1.2, tint: '#efe6d6' }); W.add(W.box(9, 3, 0.1, pl, 0, 1.5, -1.65, 0.01), W.box(0.1, 3, 7, pl, -3.5, 1.5, 0.4, 0.01));
    W.add(W.box(1.4, 0.9, 0.06, new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: new THREE.Color(1.8, 1.6, 1.2), emissiveIntensity: 1 }), -1.7, 1.85, -1.59, 0.005));
    const cab = W.pbr('weathered_brown_planks', { rep: 0.6, tint: '#e0d2bc' }); W.add(W.box(2.0, 0.86, 0.6, cab, -1.7, 0.43, -1.3, 0.02), W.box(2.06, 0.05, 0.64, W.pbr('dirty_concrete', { rep: 0.5, tint: '#dad6ce' }), -1.7, 0.885, -1.3, 0.004));
    const sp = (rr, col, x, y, z, rough = 0.6) => W.add(W.sph(rr, new THREE.MeshPhysicalMaterial({ color: col, roughness: rough, clearcoat: 0.3 }), x, y, z, 20));
    const carton = (x, y, z, s, mat) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.add(W.box(0.09, 0.2, 0.09, mat, 0, 0.1, 0, 0.004)); const roof = W.cyl(0.064, 0.064, 0.09, mat, 0, 0.225, 0, 3); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 6; roof.scale.set(1, 1, 0.7); g.add(roof); W.add(g); return g; };
    const milkT = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f6f6f2'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#2a64b8'; g.fillRect(0, 150, 128, 106); g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.fillText('MILK', 22, 200); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const milkM = new THREE.MeshPhysicalMaterial({ map: milkT, roughness: 0.5 });
    W.oldMilk = carton(-1.85, 0.91, -1.25, 1.2, milkM); W.oldMilk.scale.set(1.3, 1.15, 1.3);
    W.bread = W.add(W.box(0.3, 0.12, 0.14, new THREE.MeshPhysicalMaterial({ color: 0xc89058, roughness: 0.8 }), -1.45, 0.97, -1.2, 0.05)); W.mold = []; for (let i = 0; i < 14; i++) W.mold.push(sp(0.012 + r() * 0.018, i % 3 ? 0x5a7a3a : 0x2a4a2a, -1.58 + r() * 0.26, 1.03, -1.25 + r() * 0.1, 1));
    W.rotten = [[-1.15, -1.3], [-1.08, -1.18], [-1.2, -1.15]].map(([x, z], i) => sp(0.045, 0x5a3a22, x, 0.955, z, 0.9));
    W.heatF0 = [-1.85, -1.45, -1.14].map(x => W.add(W.flow([[x, 1.1, -1.2], [x + 0.04, 1.35, -1.15], [x - 0.03, 1.65, -1.2]], '#ff7a3a', 0.02, 3)));
    // fridge walls (outer skin, foam, inner liner)
    const skin = new THREE.MeshPhysicalMaterial({ color: 0xeef0f2, metalness: 0.35, roughness: 0.28, clearcoat: 0.6 }), foam = new THREE.MeshStandardMaterial({ color: 0xf2d25a, roughness: 0.95 }), liner = new THREE.MeshPhysicalMaterial({ color: 0xf8f8f6, roughness: 0.35 });
    const wallL = (c, s, n, sg) => { const g = new THREE.Group(); [[T / 2 - 0.003, 0.006, skin], [0, T - 0.012, foam], [-(T / 2 - 0.003), 0.006, liner]].forEach(([o, th, m]) => { const sz = [...s]; sz[n] = th; const p = [...c]; p[n] += sg * o; const b = W.box(sz[0], sz[1], sz[2], m, p[0], p[1], p[2], 0.002); b.castShadow = b.receiveShadow = true; g.add(b); }); W.add(g); return g; };
    W.walls = [wallL([0, 0.95, -0.35 + T / 2], [0.8, 1.8, T], 2, -1), wallL([-0.4 + T / 2, 0.95, 0], [T, 1.8, 0.7], 0, -1), wallL([0, 1.85 - T / 2, 0], [0.8, T, 0.7], 1, 1), wallL([0, 0.05 + T / 2, 0], [0.8, T, 0.7], 1, -1), wallL([0.4 - T / 2, 0.95, 0], [T, 1.8, 0.7], 0, 1)];
    W.feet = W.group(...[[-0.34, 0.3], [0.34, 0.3], [-0.34, -0.3], [0.34, -0.3]].map(([x, z]) => W.cyl(0.025, 0.025, 0.05, W.mat.dark, x, 0.025, z, 12)));
    // door (hinge at x=-0.4, z=0.35)
    W.door = new THREE.Group(); W.door.position.set(-0.4, 0, 0.35); W.add(W.door); W.door.add(W.box(0.8, 1.8, 0.06, skin, 0.4, 0.95, 0.03, 0.015));
    W.gasketM = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.7, emissive: new THREE.Color(1, 0.4, 0.1), emissiveIntensity: 0 }); [[0.4, 0.09, 0.74, 0.03], [0.4, 1.81, 0.74, 0.03], [0.04, 0.95, 0.03, 1.72], [0.76, 0.95, 0.03, 1.72]].forEach(([x, y, w, h]) => W.door.add(W.box(w, h, 0.02, W.gasketM, x, y, -0.008, 0.004)));
    W.door.add(W.box(0.03, 0.5, 0.04, W.mat.steel, 0.74, 1.15, 0.09, 0.01)); W.door.add(W.box(0.7, 0.04, 0.12, liner, 0.4, 0.75, -0.07, 0.004), W.box(0.7, 0.04, 0.12, liner, 0.4, 1.3, -0.07, 0.004));
    // interior: shelves + food
    const gl = new THREE.MeshPhysicalMaterial({ color: 0xdfefff, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.4 }); W.shelves = [0.7, 1.15].map(y => W.add(W.box(0.68, 0.012, 0.6, gl, 0, y, 0, 0.002)));
    W.food = []; const fm = (col, rough = 0.5) => { const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: rough, clearcoat: 0.4 }); m.userData.c0 = new THREE.Color(col); W.food.push(m); return m; };
    W.milk = carton(-0.18, 0.706, 0.05, 1, milkM); milkM.userData.c0 = new THREE.Color(0xffffff); W.food.push(milkM);
    [[0.05, 0.1], [0.14, 0.12]].forEach(([x, z], i) => { const b = W.cyl(0.035, 0.035, 0.24, fm(i ? 0x3a8a4a : 0xd8a030, 0.15), x, 0.83, z, 18); W.add(b); });
    [[-0.2, 1.19, 0.05, 0xc83a2a], [-0.1, 1.19, 0.12, 0xd04a2a], [-0.15, 1.19, -0.05, 0x8ac040]].forEach(([x, y, z, c]) => W.add(W.sph(0.04, fm(c), x, y + 0.035, z, 18)));
    W.add(W.box(0.16, 0.07, 0.1, fm(0xf0c848, 0.6), 0.14, 1.19, 0.05, 0.01)); W.add(W.box(0.24, 0.1, 0.18, fm(0x7ab048, 0.6), 0.08, 0.16, 0.06, 0.02));
    W.icicles = []; for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.008 + r() * 0.006, 0.05 + r() * 0.05, 8), new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0.1, transmission: 0.5, transparent: true, opacity: 0.85 })); c.rotation.x = Math.PI; c.position.set(-0.3 + r() * 0.6, i < 8 ? 1.14 : 1.77, -0.25 + r() * 0.5); W.add(c); W.icicles.push(c); }
    W.inL = new THREE.PointLight(0xeaf4ff, 0, 1.6, 2); W.inL.position.set(0.1, 1.6, 0.15); W.add(W.inL);
    // refrigerant loop
    const cu = W.mat.copper, alu = new THREE.MeshPhysicalMaterial({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.25 }), blk = new THREE.MeshPhysicalMaterial({ color: 0x24262a, metalness: 0.6, roughness: 0.4 });
    const evP = serp(-0.27, 0.27, 1.32, 1.72, -0.275, 6), coP = serp(-0.3, 0.3, 1.72, 0.45, -0.43, 10), half = Math.floor(coP.length / 2);
    const suP = [evP[evP.length - 1], [0.3, 1.72, -0.33], [0.32, 1.6, -0.42], [0.3, 0.9, -0.45], [0.18, 0.35, -0.5], [0.08, 0.26, -0.52]];
    const diP = [[-0.08, 0.3, -0.52], [-0.22, 0.36, -0.48], [-0.38, 0.9, -0.45], [-0.36, 1.6, -0.44], coP[0]];
    const liP = [coP[coP.length - 1], [0.36, 0.4, -0.46], [0.36, 0.7, -0.47], [-0.36, 1.1, -0.47], [-0.36, 1.28, -0.4], [-0.33, 1.32, -0.33], evP[0]];
    W.evap = W.add(W.tube(evP, 0.012, alu, 0.05, 200)); W.cond = W.add(W.tube(coP, 0.009, blk, 0.05, 300)); W.condWires = [-0.24, -0.12, 0, 0.12, 0.24].map(x => W.add(W.cyl(0.003, 0.003, 1.3, blk, x, 1.08, -0.44, 6)));
    W.suct = W.add(W.tube(suP, 0.012, cu, 0.3, 60)); W.disc = W.add(W.tube(diP, 0.009, cu, 0.3, 60)); W.liq = W.add(W.tube(liP, 0.006, cu, 0.3, 60));
    W.valve = W.add(W.group(W.cyl(0.018, 0.018, 0.06, W.mat.brass, -0.31, 1.3, -0.3, 16).rotateZ(Math.PI / 2))); W.filt = W.add(W.cyl(0.02, 0.02, 0.1, cu, 0.36, 0.55, -0.465, 14));
    W.compM = new THREE.MeshPhysicalMaterial({ color: 0x2a2e30, metalness: 0.6, roughness: 0.35, emissive: new THREE.Color(1, 0.3, 0.08), emissiveIntensity: 0, transparent: true, opacity: 1 });
    W.comp = W.add(W.group(W.cyl(0.13, 0.13, 0.2, W.compM, 0, 0.16, -0.53, 32), W.sph(0.13, W.compM, 0, 0.26, -0.53, 32), W.box(0.34, 0.03, 0.3, W.mat.dark, 0, 0.045, -0.53, 0.004)));
    W.piston = W.add(W.group(W.cyl(0.045, 0.045, 0.12, alu, 0, 0.2, -0.53, 20).rotateZ(Math.PI / 2))); W.pistonH = W.add(W.cyl(0.04, 0.04, 0.06, W.mat.steel, 0, 0.2, -0.53, 20)); W.pistonH.rotation.z = Math.PI / 2;
    const F = (p, c, rr, rep) => W.add(W.flow(p, c, rr, rep));
    W.evF = F(evP, '#7cc8ff', 0.018, 14); W.suF = F(suP, '#bfe6ff', 0.017, 6); W.diF = F(diP, '#ff5a2a', 0.016, 6); W.coHF = F(coP.slice(0, half + 1), '#ff6a3a', 0.016, 12); W.coLF = F(coP.slice(half), '#5aa8ff', 0.016, 12); W.liF = F(liP, '#5aa8ff', 0.012, 7);
    W.heatIn = [[[-0.9, 1.0, 0.0], [-0.38, 1.0, 0], [-0.1, 1.0, 0]], [[0, 2.3, 0.05], [0, 1.83, 0.05], [0, 1.45, 0.05]], [[0.2, 0.85, 1.0], [0.2, 0.85, 0.36], [0.2, 0.85, 0.05]], [[0.9, 1.35, 0.1], [0.38, 1.35, 0.1], [0.08, 1.35, 0.1]], [[-0.15, 0.5, 1.0], [-0.15, 0.45, 0.36], [-0.15, 0.4, 0.05]]].map(p => F(p, '#ff6a3a', 0.025, 3));
    W.chill = [[-0.18, 0.95, 0.05], [0.1, 1.08, 0.1], [-0.12, 1.27, 0.06]].map(([x, y, z]) => F([[x, y, z], [x * 0.6, (y + 1.5) / 2, z - 0.15], [x * 0.3, 1.5, -0.26]], '#9fe0ff', 0.016, 4));
    W.roomF = [0.6, 0.85, 1.1, 1.35, 1.6].map((y, i) => F([[-0.2 + i * 0.1, y, -0.45], [-0.2 + i * 0.1, y + 0.2, -0.75], [-0.25 + i * 0.12, y + 0.55, -1.05]], '#ff8a3a', 0.02, 4));
    W.spray = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 6, 4), new THREE.MeshStandardMaterial({ color: 0xcfeeff, emissive: new THREE.Color(0.6, 1.0, 1.4), emissiveIntensity: 1 }), 50); W.spray.frustumCulled = false; W.add(W.spray); W.sprayD = [...Array(50)].map(() => [r(), r() - 0.5, r() - 0.5]);
    // thermostat on the inner left wall
    W.dial = W.add(W.group(W.cyl(0.05, 0.05, 0.02, W.mat.dark, -0.33, 1.55, 0.12, 28).rotateZ(Math.PI / 2))); W.knob = new THREE.Group(); W.knob.position.set(-0.318, 1.55, 0.12); W.add(W.knob); W.knob.add(W.box(0.01, 0.075, 0.016, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(0.6, 0.6, 0.6) }), 0, 0, 0, 0.003));
    W.ledM = new THREE.MeshStandardMaterial({ color: 0x103010, emissive: new THREE.Color(0.2, 1.8, 0.4), emissiveIntensity: 1 }); W.led = W.add(W.sph(0.009, W.ledM, -0.33, 1.47, 0.12, 10));
    W.magF = [0.3, 0.95, 1.6].map(y => F([[0.43, y, 0.42], [0.4, y, 0.37], [0.37, y, 0.42]], '#ffb04a', 0.012, 2));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3();
    const fridgeOn = t > LS[1] - 0.3; W.oldMilk.visible = W.bread.visible = t < LS[1]; W.mold.forEach(m => { m.visible = W.bread.visible; }); W.rotten.forEach(m => { m.visible = W.bread.visible; }); W.heatF0.forEach(f => { f.visible = t < LS[1]; f.userData.speed = 1; });
    W.walls.forEach((w, i) => { const k = eo(pr(t, Wt('insulated', 1) - 0.5 + i * 0.25, Wt('insulated', 1) + i * 0.25)); w.visible = fridgeOn && k > 0.01; w.scale.setScalar(t > LS[2] ? 1 : Math.max(0.01, k)); });
    W.walls[4].visible = W.walls[4].visible && !s.cut; W.feet.visible = fridgeOn; const doorOn = t > Wt('heat', 1) - 0.2; W.door.visible = doorOn && !s.cut;
    W.door.rotation.y = t < LS[11] ? 0 : -1.25 * (1 - eo(pr(t, LS[11], Wt('shut', 11) + 0.2)));
    W.gasketM.emissiveIntensity = t > Wt('magnet', 11) - 0.2 ? 1.6 * sm(pr(t, Wt('magnet', 11) - 0.2, Wt('magnet', 11) + 0.4)) : 0; W.magF.forEach(f => { f.visible = t > Wt('magnet', 11) - 0.2 && t < LS[12] && !s.cut; f.userData.speed = 1; });
    const loopOn = t > Wt('pipes', 3) - 0.4; [W.evap, W.cond, W.suct, W.disc, W.liq, W.valve, W.filt, W.comp, ...W.condWires].forEach(m => { m.visible = loopOn; }); W.comp.visible = loopOn;
    const foodOn = fridgeOn; [W.milk, ...W.shelves].forEach(m => { m.visible = foodOn; }); W.inL.intensity = s.cut ? 2.2 : 0;
    // running state: on from line 4, off by the thermostat in line 10
    const offT = Wt('off', 10), run = t > LS[4] - 0.3 && !(t > offT - 0.1 && t < LS[11] + 0.5);
    W.compM.opacity = s.comp ? 0.25 : 1; W.compM.depthWrite = !s.comp; W.compM.needsUpdate = true; W.piston.visible = W.pistonH.visible = !!s.comp; const px = run ? Math.sin(t * 26) * 0.03 : 0; W.pistonH.position.x = px;
    W.comp.position.x = run ? Math.sin(t * 70) * 0.002 : 0; W.compM.emissiveIntensity = t > Wt('hot', 5) - 0.5 && run ? 0.3 * sm(pr(t, Wt('hot', 5) - 0.5, Wt('hot', 5) + 0.5)) : 0;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    fl(W.evF, run || (t > Wt('fluid', 3) - 0.2 && t < LS[4]), 1.0); fl(W.suF, run && t > Wt('compressor', 5) - 0.5, 1.4); fl(W.diF, run && t > Wt('squeezes', 5) - 0.3, 1.6);
    fl(W.coHF, run && t > Wt('coils', 6) - 0.5, 1.2); fl(W.coLF, run && t > Wt('liquid', 7) - 0.5, 1.0); fl(W.liF, run && t > Wt('valve', 8) - 0.5, 1.0);
    W.heatIn.forEach(f => fl(f, t > Wt('leaks', 2) - 0.4 && t < LS[3], 1.2)); W.chill.forEach(f => fl(f, t > Wt('soaks', 4) - 0.4 && t < LS[5], 1.2)); W.roomF.forEach(f => fl(f, t > Wt('room', 6) - 0.6 && t < LS[8] && run, 1.0));
    // valve spray into the cold coils
    const spOn = run && t > Wt('spray', 8) - 0.4 && t < LS[9] + 1; W.spray.visible = spOn; if (spOn) { W.sprayD.forEach(([a, b, c], i) => { const k = (t * 1.6 + a) % 1; m4.compose(v.set(-0.29 + k * 0.12, 1.32 + b * k * 0.05, -0.275 + c * k * 0.05), q, new THREE.Vector3(1, 1, 1).multiplyScalar(1 - k * 0.6)); W.spray.setMatrixAt(i, m4); }); W.spray.instanceMatrix.needsUpdate = true; }
    // frost: builds while it runs non-stop (line 9), melts after the thermostat stops it
    const frost = sm(pr(t, LS[9], Wt('solid', 9) + 0.3)) * (1 - sm(pr(t, offT, LS[11]))); const ice = new THREE.Color(0xe4f2ff);
    W.food.forEach(m => { m.color.copy(m.userData.c0).lerp(ice, frost * 0.75); m.roughness = lerp(0.4, 0.9, frost); }); W.icicles.forEach((c, i) => { c.visible = frost > 0.02; c.scale.set(1, Math.max(0.01, frost), 1); });
    W.inL.color.setRGB(lerp(1, 0.7, frost), lerp(0.96, 0.88, frost), 1);
    // thermostat
    W.knob.rotation.x = t > offT - 0.6 ? -1.4 * sm(pr(t, offT - 0.6, offT)) : 0; W.ledM.emissive.setRGB(run ? 0.2 : 1.8, run ? 1.8 : 0.2, run ? 0.4 : 0.2); W.dial.visible = W.knob.visible = W.led.visible = fridgeOn && t > LS[4];
  },
  shots(C) {
    const { L } = C, sh = shotList();
    sh(0, L(1), { cam: [-0.95, 1.32, -0.3], cam2: [-1.05, 1.26, -0.4], look: [-1.55, 1.0, -1.25], fov: 46, shadow: 3, focus: [-1.5, 1.0, -1.25] });
    sh(L(1), L(2), { cam: [1.7, 1.6, 2.3], cam2: [1.5, 1.5, 2.0], look: [0, 0.9, 0], fov: 48, shadow: 4, focus: [0, 0.9, 0], robot: { at: [1.25, 0, 0.45], ry: -1.0, anim: 'Idle', seq: [[0.6, 'ThumbsUp']] } });
    sh(L(2), L(3), { cut: true, cam: [1.5, 1.3, 1.6], cam2: [1.3, 1.25, 1.4], look: [0, 0.95, 0], fov: 48, shadow: 4, focus: [0, 0.95, 0] });
    sh(L(3), L(4), { cut: true, cam: [1.5, 1.6, -1.4], cam2: [1.3, 1.4, -1.2], look: [0, 0.95, -0.35], fov: 50, shadow: 4, focus: [0, 0.95, -0.35] });
    sh(L(4), L(5), { cut: true, cam: [0.85, 1.45, 0.4], cam2: [0.75, 1.42, 0.32], look: [-0.05, 1.42, -0.2], fov: 48, shadow: 3, focus: [0, 1.45, -0.25] });
    sh(L(5), L(6), { comp: true, cam: [0.85, 0.62, -1.4], cam2: [0.72, 0.56, -1.3], look: [0, 0.22, -0.53], fov: 46, shadow: 3, focus: [0, 0.22, -0.53] });
    sh(L(6), L(7), { cam: [0.95, 1.3, -1.5], cam2: [0.7, 1.2, -1.4], look: [0, 1.05, -0.44], fov: 48, shadow: 3, focus: [0, 1.05, -0.44] });
    sh(L(7), L(8), { cam: [0.7, 1.0, -1.3], cam2: [0.6, 0.95, -1.2], look: [0, 0.7, -0.44], fov: 46, shadow: 3, focus: [0, 0.62, -0.44] });
    sh(L(8), L(9), { cut: true, cam: [0.55, 1.36, 0.2], cam2: [0.45, 1.34, 0.12], look: [-0.25, 1.31, -0.27], fov: 46, shadow: 3, focus: [-0.25, 1.31, -0.27] });
    sh(L(9), L(10), { cut: true, cam: [0.95, 1.1, 0.7], cam2: [0.8, 1.05, 0.6], look: [0, 0.98, 0], fov: 48, shadow: 3, focus: [0, 0.98, 0] });
    sh(L(10), L(11), { cut: true, cam: [0.5, 1.6, 0.62], cam2: [0.42, 1.58, 0.52], look: [-0.33, 1.52, 0.12], fov: 46, shadow: 3, focus: [-0.33, 1.52, 0.12] });
    sh(L(11), L(12), { cam: [1.05, 1.2, 1.4], cam2: [0.95, 1.15, 1.25], look: [0.15, 1.0, 0.35], fov: 48, shadow: 3, focus: [0.2, 1.0, 0.35] });
    sh(L(12), C.DUR + 1, { cam: [2.4, 1.6, 3.0], cam2: [2.8, 1.8, 3.6], look: [-0.2, 0.95, -0.2], fov: 48, shadow: 6, focus: [0, 0.9, 0], robot: { at: [0.95, 0, 0.9], ry: -0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sour', 0, 'MILK TURNS SOUR', 'p'], ['rots', 0, 'FOOD ROTS', 'p'], ['insulated', 1, 'INSULATED BOX', 'n'], ['leaks', 2, 'HEAT LEAKS IN', 'p'], ['pump', 2, 'PUMP HEAT OUT', 'n'], ['loop', 3, 'CLOSED LOOP', 'n'], ['low', 3, 'BOILS AT LOW TEMP', 'n'],
    ['boils', 4, 'BOILING SOAKS UP HEAT', 'ok'], ['chilling', 4, 'INSIDE GETS COLD', 'ok'], ['compressor', 5, 'COMPRESSOR', 'n'], ['hot', 5, 'SQUEEZED = HOT', 'p'], ['coils', 6, 'HOT COILS ON THE BACK', 'n'], ['room', 6, 'HEAT → ROOM', 'ok'],
    ['liquid', 7, 'BACK TO LIQUID', 'ok'], ['valve', 8, 'TINY VALVE', 'n'], ['again', 8, 'LOOP STARTS AGAIN', 'ok'], ['freeze', 9, 'EVERYTHING FREEZES', 'p'], ['thermostat', 10, 'THERMOSTAT', 'ok'], ['seal', 11, 'MAGNETIC SEAL', 'ok'], ['refrigerator', 12, 'REFRIGERATOR', 'ok']],
  pins: [['COMPRESSOR', [0, 0.5, -0.62]], ['CONDENSER COILS', [-0.1, 1.95, -0.5]]],
}, AS);
