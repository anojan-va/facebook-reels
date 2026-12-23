// Greenhouse (hoop house) — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['alps_field'], tex: ['leafy_grass', 'dry_ground_01', 'dry_ground_rocks', 'clay_plaster', 'corrugated_iron_02'],
  mod: ['weed_plant_02', 'nettle_plant', 'rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'wooden_crate_01', 'watering_can_metal_01'] });
const R = 2.0, L = 8, VH = 0.8, NH = 7, BX = 0.95;

reel({
  env: { hdri: 'alps_field', sunI: 3.0 }, ground: { tex: 'leafy_grass', tint: '#cfd6b8', rep: 2.2 },
  build(W) {
    W.place('shrub_03', -4.5, -3, 1.3, 0.3); W.place('shrub_04', 4.4, 3.5, 1.2, 1.0); W.place('rock_07', 3.8, -5.5, 0.9, 0.2); W.place('rock_09', -3.2, 5.2, 0.7, 1.4); W.hut(-7.5, -7, 4.2, 3.4, 0.7, { tint: '#e8dccb' });
    // soil beds + path
    const soil = W.pbr('dry_ground_01', { rep: 1.2, tint: '#6e5442', normal: 1.2 });
    for (const x of [-BX, BX]) { const b = W.box(1.05, 0.22, L - 0.6, soil, x, 0.11, 0, 0.04); W.add(b); W.add(W.box(1.12, 0.24, 0.05, W.mat.wood, x, 0.12, (L - 0.6) / 2, 0.01), W.box(1.12, 0.24, 0.05, W.mat.wood, x, 0.12, -(L - 0.6) / 2, 0.01)); for (const s of [-1, 1]) W.add(W.box(0.05, 0.24, L - 0.6, W.mat.wood, x + s * 0.56, 0.12, 0, 0.01)); }
    W.path = W.box(0.7, 0.02, L - 0.4, W.pbr('dry_ground_rocks', { rep: 1.2, tint: '#cbbba5' }), 0, 0.01, 0, 0.005); W.add(W.path);
    // plants: seedlings that grow into vegetables
    const pb = new THREE.Box3().setFromObject(W.M.weed_plant_02), PS = 0.45 / (pb.max.y - pb.min.y); const r = rngf(5);
    const fruitM = [new THREE.MeshPhysicalMaterial({ color: 0xc0301e, roughness: 0.25, clearcoat: 0.6 }), new THREE.MeshPhysicalMaterial({ color: 0xd88a1a, roughness: 0.3, clearcoat: 0.5 })];
    W.plants = []; for (const x of [-BX - 0.25, -BX + 0.25, BX - 0.25, BX + 0.25]) for (let i = 0; i < 11; i++) { const g = new THREE.Group(); g.position.set(x, 0.22, -L / 2 + 0.75 + i * 0.65); const p = W.M.nettle_plant.clone(); const nb = new THREE.Box3().setFromObject(p); p.scale.setScalar(0.45 / (nb.max.y - nb.min.y) * (0.85 + r() * 0.3)); p.rotation.y = r() * 6; g.add(p);
      const fr = []; for (let k = 0; k < 3; k++) { const f = W.sph(0.025, fruitM[(i + k) % 2], (r() - 0.5) * 0.16, 0.15 + r() * 0.2, (r() - 0.5) * 0.16); g.add(f); fr.push(f); } W.scene.add(g); W.plants.push({ g, fr }); }
    // frost layer
    W.frost = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.012, 0), new THREE.MeshStandardMaterial({ color: 0xf2f8ff, roughness: 0.3, emissive: 0x223344 }), 1400); W.frost.frustumCulled = false;
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(); for (let i = 0; i < 1400; i++) { s.setScalar(0.5 + r()); m4.compose(v.set((r() - 0.5) * 3.2, 0.225 + r() * 0.01, (r() - 0.5) * (L - 0.7)), q, s); if (Math.abs(v.x) < 0.38) v.x += 0.5 * Math.sign(v.x || 1); m4.compose(v, q, s); W.frost.setMatrixAt(i, m4); } }
    W.add(W.frost); W.frostSheet = W.box(1.0, 0.004, L - 0.6, new THREE.MeshStandardMaterial({ color: 0xe9f2fb, roughness: 0.5, transparent: true, opacity: 0.55, depthWrite: false }), -BX, 0.226, 0, 0.001); W.add(W.frostSheet); W.frost2 = W.frostSheet.clone(); W.frost2.position.x = BX; W.add(W.frost2);
    // steel hoops + ridge
    W.hoops = []; for (let i = 0; i < NH; i++) { const h = new THREE.Mesh(new THREE.TorusGeometry(R, 0.022, 10, 64, Math.PI), W.mat.galv); h.position.z = -L / 2 + i * L / (NH - 1); h.castShadow = true; W.add(h); W.hoops.push(h); }
    W.ridge = W.cyl(0.02, 0.02, L, W.mat.galv, 0, R, 0, 12); W.ridge.rotation.x = Math.PI / 2; W.add(W.ridge);
    for (const s of [-1, 1]) { const b = W.cyl(0.02, 0.02, L, W.mat.galv, s * R * Math.cos(0.42), R * Math.sin(0.42), 0, 12); b.rotation.x = Math.PI / 2; W.add(b); W.hoops.push(b); }
    W.hoops.push(W.ridge);
    // plastic: upper part + two roll-up side strips
    const plM = new THREE.MeshPhysicalMaterial({ color: 0xf2f5f2, roughness: 0.25, transparent: true, opacity: 0.22, envMapIntensity: 0.6, specularIntensity: 0.4, depthWrite: false, side: THREE.DoubleSide });
    const a = Math.asin(VH / R);
    const cylPart = (t0, tl) => { const g = new THREE.CylinderGeometry(R + 0.03, R + 0.03, L + 0.02, 64, 1, true, t0, tl); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, plM); };
    W.plastic = cylPart(Math.PI / 2 + a, Math.PI - 2 * a); W.plastic.renderOrder = 6; W.add(W.plastic);
    W.vents = [[Math.PI / 2, a, 1], [3 * Math.PI / 2 - a, a, -1]].map(([t0, tl, sx]) => { const m = cylPart(t0, tl); m.geometry.translate(0, -VH, 0); const g = new THREE.Group(); g.position.y = VH; g.add(m); const roll = W.cyl(0.045, 0.045, L, new THREE.MeshPhysicalMaterial({ color: 0xe8ece8, roughness: 0.35, transparent: true, opacity: 0.8 }), 0, 0, 0, 16); roll.rotation.x = Math.PI / 2; W.add(g, roll); m.renderOrder = 6; return { g, m, roll, sx }; });
    // end walls with door frames
    const endShape = (door) => { const s = new THREE.Shape(); s.moveTo(-R, 0); s.absarc(0, 0, R, Math.PI, 0, true); s.lineTo(-R, 0); if (door) { const h = new THREE.Path(); h.moveTo(-0.45, 0); h.lineTo(0.45, 0); h.lineTo(0.45, 1.9); h.lineTo(-0.45, 1.9); h.lineTo(-0.45, 0); s.holes.push(h); } return new THREE.ShapeGeometry(s, 48); };
    W.ends = [-1, 1].map(s => { const m = new THREE.Mesh(endShape(true), plM); m.position.z = s * (L / 2 + 0.03); m.renderOrder = 6; W.add(m); return m; });
    W.doors = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(-0.45, 0, s * (L / 2 + 0.05)); const fr = W.mat.wood;
      g.add(W.box(0.05, 1.9, 0.05, fr, 0.025, 0.95, 0, 0.008), W.box(0.05, 1.9, 0.05, fr, 0.875, 0.95, 0, 0.008), W.box(0.9, 0.05, 0.05, fr, 0.45, 1.875, 0, 0.008), W.box(0.9, 0.05, 0.05, fr, 0.45, 0.025, 0, 0.008), W.box(0.9, 0.05, 0.05, fr, 0.45, 0.95, 0, 0.008));
      const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.84), plM); pp.position.set(0.45, 0.95, 0); g.add(pp); W.add(g); return { g, s }; });
    W.frames = [-1, 1].map(s => { const g = W.group(W.box(0.06, 1.95, 0.06, W.mat.wood, -0.48, 0.975, s * (L / 2 + 0.03), 0.008), W.box(0.06, 1.95, 0.06, W.mat.wood, 0.48, 0.975, s * (L / 2 + 0.03), 0.008), W.box(1.02, 0.06, 0.06, W.mat.wood, 0, 1.93, s * (L / 2 + 0.03), 0.008)); return g; });
    // black water barrels along the north wall
    const bm = new THREE.MeshPhysicalMaterial({ color: 0x141516, roughness: 0.35, roughnessMap: W.rough, clearcoat: 0.3, emissive: 0x000000 }); W.barrelM = bm;
    W.barrels = [...Array(5)].map((_, i) => { const g = W.group(W.cyl(0.29, 0.29, 0.88, bm, 0, 0.44, 0, 40)); for (const y of [0.25, 0.63]) g.add(W.cyl(0.298, 0.298, 0.03, bm, 0, y, 0, 40)); g.add(W.cyl(0.04, 0.04, 0.02, W.mat.dark, 0.14, 0.89, 0.05, 12)); g.position.set(-R + 0.5, 0, -L / 2 + 0.8 + i * 0.72); return g; });
    W.barrelHeat = W.barrels.map(b => W.add(W.flow([[b.position.x + 0.1, 0.9, b.position.z], [b.position.x + 0.45, 1.4, b.position.z + 0.1], [b.position.x + 0.9, 1.9, b.position.z - 0.1]], '#ff7a2a', 0.02, 3)));
    // shade cloth (knitted mesh)
    const knit = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#000'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) g.fillRect(i * 8 + 2, j * 8 + 2, 4, 4); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(160, 120); return t; })();
    knit.repeat.set(40, 30); const scM = new THREE.MeshStandardMaterial({ color: 0x1d2a20, roughness: 0.9, alphaMap: knit, transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide });
    { const g = new THREE.CylinderGeometry(R + 0.09, R + 0.09, L - 0.4, 64, 1, true, Math.PI / 2 + 0.7, Math.PI - 1.4); g.rotateX(Math.PI / 2); W.shade = new THREE.Mesh(g, scM); W.shade.castShadow = true; W.add(W.shade); }
    // effects: sun rays, trapped heat loops, breeze, heat haze, cold night air
    const sd = [0.599, 0.672, 0.436];
    W.rays = [...Array(6)].map((_, i) => { const p = [-1.2 + (i % 3) * 1.2, 0.3, -1.5 + Math.floor(i / 3) * 2.4]; return W.add(W.flow([[p[0] + sd[0] * 6, p[1] + sd[1] * 6, p[2] + sd[2] * 6], p], '#ffd36a', 0.012, 4)); });
    W.trap = [...Array(5)].map((_, i) => W.add(W.flow([[-1.2, 0.4, -2.6 + i * 1.3], [0, 1.7, -2.4 + i * 1.3], [1.2, 0.4, -2.6 + i * 1.3], [0, 0.9, -2.8 + i * 1.3], [-1.2, 0.4, -2.6 + i * 1.3]], '#ff7a2a', 0.014, 4)));
    W.breeze = [...Array(8)].map((_, i) => { const y = 0.5 + (i % 4) * 0.35; const x = (i < 4 ? -1 : 1) * 0.0; return W.add(i < 4 ? W.flow([[-R - 1.6, y, -2 + i * 1.2], [0, y + 0.25, -1.8 + i * 1.2], [R + 1.6, y + 0.4, -2.1 + i * 1.2]], '#bfe6ff', 0.012, 4) : W.flow([[0.1 * i - 0.4, 0.6 + (i - 4) * 0.3, L / 2 + 1.5], [0, 0.8 + (i - 4) * 0.3, 0], [0.1 * i - 0.4, 0.9 + (i - 4) * 0.3, -L / 2 - 1.5]], '#bfe6ff', 0.012, 6)); });
    W.cold = [...Array(5)].map((_, i) => W.add(W.flow([[-1.4 + i * 0.7, 1.8, -1 + i * 0.4], [-1.3 + i * 0.7, 1.0, -0.8 + i * 0.4], [-1.4 + i * 0.7, 0.35, -1 + i * 0.4]], '#5aa8ff', 0.012, 3)));
    W.glowN = W.add(new THREE.PointLight(0x7aa8ff, 0, 10, 2)); W.glowN.position.set(0, 3, 0);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, m4 = new THREE.Matrix4(), night = !!s.night;
    const hoopK = pr(t, LS[2], LS[2] + 2.0); W.hoops.forEach((h, i) => { const k = pr(hoopK, i / W.hoops.length * 0.7, i / W.hoops.length * 0.7 + 0.3); h.visible = k > 0; h.scale.setScalar(Math.max(0.01, eo(k))); });
    const plK = pr(t, Wt('stretches', 3) - 0.2, Wt('buries', 3) + 0.3); W.plastic.visible = plK > 0; W.plastic.scale.z = Math.max(0.01, eo(plK));
    const ventOpen = sm(pr(t, Wt('roll-up', 7) - 0.2, Wt('vents', 7) + 0.8)) * (1 - sm(pr(t, LS[9], LS[9] + 0.8))) + (t > LS[11] && t < LS[12] ? 0 : 0);
    W.vents.forEach(v => { v.g.visible = plK >= 1; v.g.scale.y = Math.max(0.04, 1 - ventOpen); v.roll.visible = plK >= 1; v.roll.position.set(v.sx * (R + 0.06) * Math.cos(Math.asin(VH * (1 - ventOpen) / R) * 0 + 0), VH * (1 - ventOpen) + 0.02, 0); v.roll.position.x = v.sx * Math.sqrt(Math.max(0, R * R - (VH * (1 - ventOpen)) ** 2)) * 1.02 + v.sx * 0.03; });
    W.ends.forEach(e => { e.visible = plK >= 1; }); W.frames.forEach(f => { f.visible = plK >= 1; });
    const doorK = sm(pr(t, Wt('door', 7) - 0.2, Wt('door', 7) + 1.0)) * (1 - sm(pr(t, LS[9], LS[9] + 0.8)));
    W.doors.forEach(d => { d.g.visible = plK >= 1; d.g.rotation.y = d.s * doorK * 1.4; });
    // frost + plant health
    const frostK = t < LS[2] ? 1 : 1 - sm(pr(t, LS[4], LS[5])); W.frost.visible = W.frostSheet.visible = W.frost2.visible = frostK > 0.02; W.frostSheet.material.opacity = 0.35 * frostK; W.frost.scale.y = 1;
    const grow = t < LS[4] ? 0 : sm(pr(t, LS[4], LS[5] + 1)); const burn = sm(pr(t, Wt('burn', 6) - 1, Wt('burn', 6) + 0.5)) * (1 - sm(pr(t, LS[8], LS[9])));
    const big = sm(pr(t, LS[12], LS[14]));
    W.plants.forEach((P, i) => { const h = t < LS[2] ? 0.1 : 0.25 + 0.75 * grow - 0.5 * burn; P.g.rotation.x = (1 - Math.min(1, Math.max(0, h))) * 0.9 * (i % 2 ? 1 : -1); P.g.scale.setScalar(0.5 + 0.4 * grow + 0.3 * big); P.fr.forEach(f => { f.visible = big > 0.3; }); });
    const sunny = t > LS[4] && t < LS[5]; W.rays.forEach(r => { r.visible = sunny || (t > LS[11] && t < Wt('slowly', 11) && !s.night); r.userData.speed = 1.4; });
    W.trap.forEach(f => { f.visible = (t > Wt('heat', 4) - 0.3 && t < LS[5]) || (t > LS[6] && t < LS[7]); f.userData.speed = 0.6; f.material.opacity = t > LS[6] ? 0.95 : 0.6; });
    W.breeze.forEach(b => { b.visible = t > Wt('breeze', 8) - 0.3 && t < LS[9]; b.userData.speed = 1.4; b.material.opacity = 0.6; });
    W.cold.forEach(c => { c.visible = t > LS[9] && t < LS[10]; c.userData.speed = 0.7; });
    const bK = pr(t, Wt('barrels', 10) - 0.3, Wt('wall', 10) + 0.4); W.barrels.forEach((b, i) => { const k = pr(bK, i * 0.12, i * 0.12 + 0.5); b.visible = k > 0; b.position.y = (1 - eo(k)) * 1.5; });
    W.barrelHeat.forEach(f => { f.visible = night && t > LS[11]; f.userData.speed = 0.5; }); 
    const scK = pr(t, Wt('shade', 12) - 0.2, Wt('cloth', 12) + 0.8); W.shade.visible = scK > 0 && t < LS[13] + 0.2; W.shade.scale.z = Math.max(0.01, eo(scK));
    W.glowN.intensity = s.night ? 6 : 0;
  },
  shots(C) {
    const { L: Ln, Wt } = C, sh = shotList(), IN = [0, 0.6, 0];
    sh(0, Ln(1), { cam: [0.6, 0.6, 4.4], cam2: [0.4, 0.45, 3.6], look: [-0.6, 0.2, 1.4], fov: 40, shadow: 4, focus: [-0.6, 0.2, 1.4], sun: 1.2, skyDim: 0.75 });
    sh(Ln(1), Ln(2), { cam: [6.0, 2.5, 8.5], look: [0, 0.6, 0], fov: 40, shadow: 7, focus: IN, sun: 1.6, robot: { at: [2.4, 0, 3.4], ry: -0.6, anim: 'Idle' } });
    sh(Ln(2), Ln(3), { cam: [5.6, 2.6, 7.2], cam2: [5.0, 2.8, 6.6], look: [0, 1.1, 0], fov: 42, shadow: 7, focus: IN, robot: { at: [2.6, 0, 2.6], ry: -0.9, anim: 'Idle', seq: [[1.4, 'Yes']] } });
    sh(Ln(3), Ln(4), { cam: [-5.2, 2.3, 6.4], cam2: [-4.8, 2.0, 5.8], look: [0, 1.0, 0], fov: 42, shadow: 7, focus: IN, robot: { at: [-2.6, 0, 2.4], ry: 0.7, anim: 'Idle' } });
    sh(Ln(4), Ln(5), { cam: [1.4, 1.3, 3.3], look: [-0.3, 0.6, -1.5], fov: 44, shadow: 5, focus: IN });
    sh(Ln(5), Ln(6), { cam: [0.2, 1.1, 2.9], look: [-0.9, 0.35, 0.8], fov: 40, shadow: 3, focus: [-0.9, 0.3, 1.2], robot: { at: [0, 0, 0.6], ry: -0.3, anim: 'Idle', seq: [[1.2, 'Yes']] } });
    sh(Ln(6), Ln(7), { cam: [0.3, 1.5, 3.3], look: [0, 0.6, -0.8], fov: 46, shadow: 5, focus: IN, robot: { at: [0, 0, -0.6], ry: 0.1, anim: 'No' } });
    sh(Ln(7), Ln(8), { cam: [5.2, 1.3, 6.0], cam2: [4.6, 1.2, 5.6], look: [0, 0.8, 1.0], fov: 42, shadow: 7, focus: IN });
    sh(Ln(8), Ln(9), { cam: [5.6, 2.8, 4.0], look: [0, 0.8, 0], fov: 42, shadow: 7, focus: IN });
    sh(Ln(9), Ln(10), { night: true, cam: [5.0, 2.0, 6.2], look: [0, 0.9, 0], fov: 42, shadow: 7, focus: IN });
    sh(Ln(10), Ln(11), { cam: [0.6, 1.3, 3.4], cam2: [0.5, 1.2, 3.0], look: [-1.4, 0.5, -0.5], fov: 44, shadow: 5, focus: [-1.4, 0.4, 0], robot: { at: [0.1, 0, -1.2], ry: -0.4, anim: 'Idle', seq: [[1.8, 'ThumbsUp']] } });
    sh(Ln(11), Wt('slowly', 11), { cam: [0.7, 1.1, 3.0], look: [-1.4, 0.6, 0], fov: 44, shadow: 5, focus: [-1.4, 0.4, 0] });
    sh(Wt('slowly', 11), Ln(12), { night: true, cam: [0.7, 1.1, 3.0], look: [-1.4, 0.8, 0], fov: 44, shadow: 5, focus: [-1.4, 0.4, 0] });
    sh(Ln(12), Ln(13), { cam: [-5.5, 3.4, 5.6], cam2: [-5.0, 3.0, 5.0], look: [0, 1.0, 0], fov: 42, shadow: 7, focus: IN });
    sh(Ln(13), Ln(14), { cam: [0.5, 0.9, 3.2], cam2: [0.3, 0.8, 2.4], look: [0, 0.5, -1.0], fov: 44, shadow: 5, focus: IN, robot: { at: [0, 0, -1.8], ry: 0.0, anim: 'Idle', seq: [[1.0, 'Wave']] } });
    sh(Ln(14), C.DUR + 1, { cam: [6.0, 2.6, 7.2], cam2: [7.2, 4.6, 9.0], look: [0, 1.0, 0], fov: 42, shadow: 8, focus: IN, robot: { at: [1.0, 0, 4.6], ry: 0.5, anim: 'Idle', seq: [[0.4, 'ThumbsUp']] } });
    return sh.list;
  },
  labels: [['frost', 0, 'FROST: −4 °C', 'p'], ['months', 1, 'SHORT SEASON', 'p'], ['steel', 2, 'STEEL HOOPS', 'n'], ['plastic', 3, 'CLEAR PLASTIC', 'n'], ['buries', 3, 'EDGES BURIED', 'n'],
    ['sunlight', 4, 'SUNLIGHT IN', 'ok'], ['trapped', 4, 'HEAT TRAPPED', 'ok'], ['noon', 5, 'UNTIL NOON…', 'p'], ['hot', 6, '45 °C INSIDE', 'p'], ['burn', 6, 'LEAVES BURN', 'p'],
    ['roll-up', 7, 'ROLL-UP VENTS', 'n'], ['door', 7, 'END DOORS', 'n'], ['breeze', 8, 'CROSS BREEZE', 'ok'], ['night', 9, 'COLD NIGHT', 'p'], ['barrels', 10, 'BLACK WATER BARRELS', 'n'],
    ['release', 11, 'HEAT RELEASED AT NIGHT', 'ok'], ['shade', 12, 'SHADE CLOTH', 'n'], ['year', 13, 'ALMOST ALL YEAR', 'ok'], ['greenhouse', 14, 'GREENHOUSE', 'ok']],
  pins: [['STEEL HOOPS', [0, R + 0.1, 3]], ['ROLL-UP VENT', [R + 0.05, 0.6, 2.5]], ['END DOOR', [0, 1.5, L / 2]], ['WATER BARRELS', [-R + 0.5, 1.0, 1.2]]],
}, AS);
