// Brick kiln (clamp) — photoreal Three.js build reel (library/build3d.js).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow'], tex: ['dry_ground_01', 'dry_ground_rocks', 'clay_plaster', 'castle_brick_07', 'coast_sand_01', 'brown_planks_05'],
  mod: ['wooden_bucket_02', 'rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'wooden_crate_01'] });
const BW = 0.24, BHt = 0.08, BD = 0.12, KX = 12, KZ = 15, KY = 26, TUN = [-0.75, 0.75], TW = 0.42, TL = 6, S = [4.6, 0, -5.2], RV = [-6.4, 0, -3.0], MP = [-2.8, 0, 2.3], DX0 = 2.5, DZ0 = -1.7, DR = 10, DC = 24, MB = [3.4, 0, 1.95];
const KW = KX * BW + (KX - 1) * 0.02, KD = KZ * BD + (KZ - 1) * 0.015, KH = KY * BHt;

reel({
  env: { hdri: 'dry_meadow' }, ground: { tex: 'dry_ground_01', rep: 2 },
  build(W) {
    const r = rngf(7);
    W.place('shrub_03', -4.5, 5, 1.2, 0.3); W.place('shrub_04', 9, -3, 1.2, 1.0); W.place('rock_07', 7.6, 4.2, 0.8, 0.4);
    // school plot: pegs + string + chalkboard
    W.plot = W.group(); const pg = [[-2, -1.5], [2, -1.5], [2, 1.5], [-2, 1.5]].map(([x, z]) => [S[0] + x, S[2] + z]);
    pg.forEach(([x, z], i) => { W.plot.add(W.cyl(0.02, 0.025, 0.4, W.mat.wood, x, 0.2, z, 6)); const [x2, z2] = pg[(i + 1) % 4]; W.plot.add(W.line([x, 0.3, z], [x2, 0.3, z2], 0.004, W.mat.white)); });
    W.plot.add(W.box(1.0, 0.7, 0.04, new THREE.MeshStandardMaterial({ color: 0x1c2a22, roughness: 0.6 }), S[0] - 1.2, 1.0, S[2] + 2.0, 0.01), W.cyl(0.02, 0.02, 1.3, W.mat.woodDark, S[0] - 1.6, 0.65, S[2] + 1.98, 6), W.cyl(0.02, 0.02, 1.3, W.mat.woodDark, S[0] - 0.8, 0.65, S[2] + 1.98, 6));
    W.wall = W.box(4.0, 1.2, 0.24, W.pbr('castle_brick_07', { rep: 0.8 }), S[0], 0.6, S[2] - 1.5, 0.01); W.add(W.wall);
    // riverbank with clay
    const river = W.pool(2.4, 16, '#4a5a50', 0.9, 2); river.position.set(RV[0] - 1.8, 0.02, RV[2]); river.userData.flowDir = [0, -0.4]; W.add(river);
    const cg = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2); { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (r() - 0.5) * 0.12; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } cg.computeVertexNormals(); } metreUV(cg);
    const clayM = new THREE.MeshPhysicalMaterial({ color: 0x8a5a3a, roughness: 0.45, clearcoat: 0.3, normalMap: W.rip, normalScale: new THREE.Vector2(0.8, 0.8) });
    W.bank = new THREE.Mesh(cg, clayM); W.bank.scale.set(1.6, 0.5, 3.2); W.bank.position.set(RV[0], 0, RV[2]); W.bank.castShadow = W.bank.receiveShadow = true; W.add(W.bank);
    // mixing pit + sand + bucket + mould table
    W.mix = W.pool(1.6, 1.2, '#6a4430', 0.97, 1); W.mix.material.envMapIntensity = 0.35; W.mix.material.roughness = 0.3; W.mix.position.set(MP[0], 0.03, MP[2]); W.add(W.mix);
    W.add(W.box(1.8, 0.06, 0.1, W.mat.woodDark, MP[0], 0.03, MP[2] - 0.65, 0.005), W.box(1.8, 0.06, 0.1, W.mat.woodDark, MP[0], 0.03, MP[2] + 0.65, 0.005));
    const sand = new THREE.Mesh(cg, W.pbr('coast_sand_01', { rep: 1 })); sand.scale.set(0.6, 0.35, 0.5); sand.position.set(MP[0] - 1.4, 0, MP[2] - 0.4); sand.castShadow = true; W.add(sand); W.place('wooden_bucket_02', MP[0] - 1.2, MP[2] + 0.6, 0.9, 0.2);
    W.table = W.box(1.0, 0.7, 0.6, W.pbr('brown_planks_05', { rep: 0.4 }), MP[0] + 1.4, 0.35, MP[2] + 0.2, 0.01); W.add(W.table);
    W.mould = W.group(); for (const [w, d, x, z] of [[0.3, 0.02, 0, -0.07], [0.3, 0.02, 0, 0.07], [0.02, 0.14, -0.14, 0], [0.02, 0.14, 0.14, 0]]) W.mould.add(W.box(w, 0.09, d, W.mat.wood, x, 0, z, 0.002)); W.mould.add(W.box(0.18, 0.02, 0.03, W.mat.wood, 0.25, 0.03, 0, 0.002));
    W.mould.position.set(MP[0] + 1.4, 0.75, MP[2] + 0.2); W.moulded = W.box(BW, BHt, BD, clayM, 0, 0, 0, 0.004); W.mould.add(W.moulded);
    // brick materials
    const bM = new THREE.MeshStandardMaterial({ roughness: 0.8, roughnessMap: W.rough, normalMap: W.rip, normalScale: new THREE.Vector2(0.6, 0.6) }); W.bM = bM;
    const crackC = document.createElement('canvas'); crackC.width = crackC.height = 256; { const g = crackC.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; for (let k = 0; k < 9; k++) { let x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } }
    const crackT = new THREE.CanvasTexture(crackC); crackT.colorSpace = THREE.SRGBColorSpace; W.crackM = new THREE.MeshStandardMaterial({ map: crackT, roughness: 0.9, normalMap: W.rip, normalScale: new THREE.Vector2(0.5, 0.5) });
    const bG = new THREE.BoxGeometry(BW, BHt, BD, 2, 1, 1);
    // drying field: DR rows x DC bricks
    W.dry = new THREE.InstancedMesh(bG, bM, DR * DC); W.dryC = new THREE.InstancedMesh(bG, W.crackM, DR * DC); [W.dry, W.dryC].forEach(m => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; W.add(m); });
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0; for (let i = 0; i < DR; i++) for (let j = 0; j < DC; j++) { q.setFromEuler(new THREE.Euler(0, (r() - 0.5) * 0.06, 0)); m4.compose(new THREE.Vector3(DX0 + j * 0.27, BHt / 2, DZ0 + i * 0.36), q, new THREE.Vector3(1, 1, 1)); W.dry.setMatrixAt(k, m4); W.dryC.setMatrixAt(k, m4); k++; } W.dry.instanceMatrix.needsUpdate = W.dryC.instanceMatrix.needsUpdate = true; }
    const strawC = document.createElement('canvas'); strawC.width = 256; strawC.height = 64; { const g = strawC.getContext('2d'); g.fillStyle = '#b8964a'; g.fillRect(0, 0, 256, 64); for (let k = 0; k < 500; k++) { g.strokeStyle = `rgba(${200 + r() * 50},${170 + r() * 50},${80 + r() * 40},0.9)`; g.lineWidth = 1 + r(); const x = r() * 256, y = r() * 64, a = (r() - 0.5) * 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 6); g.stroke(); } }
    const strawT = new THREE.CanvasTexture(strawC); strawT.colorSpace = THREE.SRGBColorSpace; strawT.wrapS = THREE.RepeatWrapping; strawT.repeat.set(6, 1);
    W.straw = [...Array(DR)].map((_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(DC * 0.27 + 0.1, 0.05, 0.3, 24, 1, 2), new THREE.MeshStandardMaterial({ map: strawT, roughness: 1, normalMap: W.rip, normalScale: new THREE.Vector2(2, 2) })); const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) + Math.sin(p.getX(k) * 9 + i) * 0.012); m.geometry.computeVertexNormals(); m.position.set(DX0 + (DC - 1) * 0.135, BHt + 0.03, DZ0 + i * 0.36); m.castShadow = true; W.add(m); return m; });
    W.melt = W.box(BW, BHt, BD, bM.clone(), MB[0], BHt / 2, MB[2], 0.004); W.melt.material.color.set(0xb89a78); W.add(W.melt); W.mud = W.disc(0.2, '#6a4a30', 0.95); W.mud.position.set(MB[0], 0.006, MB[2]); W.add(W.mud);
    // the clamp kiln: KX x KZ x KY bricks with two fire tunnels underneath
    const list = []; for (let y = 0; y < KY; y++) for (let i = 0; i < KX; i++) for (let k = 0; k < KZ; k++) { const x = -KW / 2 + BW / 2 + i * (BW + 0.02) + (y % 2 ? 0.06 : 0), z = -KD / 2 + BD / 2 + k * (BD + 0.015), yy = BHt / 2 + y * BHt;
      if (y < TL && TUN.some(tx => Math.abs(x - tx) < TW / 2 + BW / 2 - 0.05)) continue; if (x > KW / 2) continue; list.push({ x, y: yy, z, l: y, edge: Math.min(i, KX - 1 - i, k, KZ - 1 - k, KY - 1 - y) }); }
    W.kb = list; W.kM = bM.clone(); W.kM.color.set(0xffffff); W.kiln = new THREE.InstancedMesh(bG, W.kM, list.length); W.kiln.castShadow = W.kiln.receiveShadow = true; W.kiln.frustumCulled = false; W.add(W.kiln);
    { const c = new THREE.Color(); list.forEach((b, j) => W.kiln.setColorAt(j, c.set(0xc29a74).multiplyScalar(0.9 + r() * 0.12))); W.kiln.instanceColor.needsUpdate = true; }
    W.lintels = TUN.map(tx => W.box(TW + 0.3, 0.05, KD, bM, tx, TL * BHt + 0.02, 0, 0.004)); W.lintels.forEach(o => { o.visible = false; });
    // heat section planes for cut views
    const heatTex = (inset) => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#c8a882'; g.fillRect(0, 0, 256, 256); const x0 = inset, y0 = inset, w = 256 - 2 * inset; const gr = g.createRadialGradient(128, 200, 10, 128, 160, w * 0.75); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(0.35, '#ff8a2a'); gr.addColorStop(0.8, '#c83a1a'); gr.addColorStop(1, 'rgba(160,40,20,0.0)'); g.save(); g.beginPath(); g.rect(x0, y0, w, 256 - y0); g.clip(); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.restore(); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; };
    W.heatA = new THREE.Mesh(new THREE.PlaneGeometry(KW, KH), new THREE.MeshBasicMaterial({ map: heatTex(46), transparent: true, opacity: 0.92 })); W.heatB = new THREE.Mesh(new THREE.PlaneGeometry(KW, KH), new THREE.MeshBasicMaterial({ map: heatTex(4), transparent: true, opacity: 0.92 }));
    [W.heatA, W.heatB].forEach(m => { m.position.set(0, KH / 2, 0.02); m.userData.noAO = true; W.add(m); });
    // mud plaster skin (sides + top), grows from the bottom
    const pl = W.pbr('clay_plaster', { rep: 1.2, tint: '#9a6a48' }); W.skin = [W.box(KW + 0.08, KH, 0.04, pl, 0, KH / 2, KD / 2 + 0.03, 0.01), W.box(KW + 0.08, KH, 0.04, pl, 0, KH / 2, -KD / 2 - 0.03, 0.01), W.box(0.04, KH, KD + 0.08, pl, -KW / 2 - 0.03, KH / 2, 0, 0.01), W.box(0.04, KH, KD + 0.08, pl, KW / 2 + 0.03, KH / 2, 0, 0.01), W.box(KW + 0.1, 0.04, KD + 0.1, pl, 0, KH + 0.02, 0, 0.01)];
    W.skin.forEach((o, i) => { if (i < 4) { o.position.y = 0; o.geometry.translate(0, KH / 2, 0); } W.add(o); }); W.skin[0].visible = false; W.add(W.skin[0]); { const fr = new THREE.Group(), z = KD / 2 + 0.03, th = TL * BHt; fr.add(W.box(KW + 0.08, KH - th, 0.04, pl, 0, th + (KH - th) / 2, z, 0.01)); const xs = [-KW / 2 - 0.04, TUN[0] - TW / 2, TUN[0] + TW / 2, TUN[1] - TW / 2, TUN[1] + TW / 2, KW / 2 + 0.04]; for (let k = 0; k < 6; k += 2) fr.add(W.box(xs[k + 1] - xs[k], th, 0.04, pl, (xs[k] + xs[k + 1]) / 2, th / 2, z, 0.01)); W.add(fr); W.skin[0] = fr; } W.skinFront = W.skin[0];
    // fires + smoke + heat flows
    W.fires = TUN.map((tx, i) => W.fire(tx, 0.02, KD / 2 - 0.1, 0.28, 14, 20 + i)); W.smallFire = W.fire(0, 0.02, 1.6, 0.25, 12, 30);
    W.glow = new THREE.PointLight(0xff7a2a, 0, 7, 2); W.glow.position.set(0, 0.4, KD / 2 + 0.6); W.add(W.glow); W.kSmoke = W.smoke(0, KH + 0.3, 0, 0.8, 14, 0x7a7470, 40);
    W.leak = [...Array(10)].map((_, i) => { const y = 0.4 + (i % 5) * 0.35, side = i < 5 ? 1 : -1; return W.add(W.flow([[side * (KW / 2 - 0.3), y, (i % 3 - 1) * 0.4], [side * (KW / 2 + 0.4), y + 0.2, (i % 3 - 1) * 0.5], [side * (KW / 2 + 1.1), y + 0.6, (i % 3 - 1) * 0.6]], '#ff8a3a', 0.012, 3)); });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot, cut = !!s.cut, night = !!s.night, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    // moulding
    W.mould.visible = t > LS[2] - 0.3 && t < LS[4]; W.moulded.visible = t > Wt('presses', 2); W.mould.position.y = 0.75 + (t > Wt('moulds', 2) + 0.6 ? 0.06 * Math.max(0, Math.sin((t - Wt('moulds', 2)) * 3)) : 0);
    // drying field: rows appear (line 3), crack (line 4), straw (line 5), slow dry
    const rowsK = pr(t, Wt('presses', 2), Wt('sun', 3)), cracked = t > Wt('crack', 4) - 0.3 && t < Wt('straw', 5) + 0.6, strawK = pr(t, Wt('straw', 5) - 0.2, Wt('straw', 5) + 1.2), dryK = sm(pr(t, Wt('slowly', 5), LS[6]));
    const nRows = Math.floor(rowsK * DR * DC); W.dry.count = cracked ? 0 : nRows; W.dryC.count = cracked ? Math.floor(DR * DC * 0.55) : 0; W.dry.visible = t > LS[2]; W.dryC.visible = cracked;
    W.bM.color.setRGB(lerp(0.4, 0.76, dryK), lerp(0.26, 0.6, dryK), lerp(0.18, 0.44, dryK), THREE.SRGBColorSpace); W.crackM.color.setRGB(0.8, 0.64, 0.48, THREE.SRGBColorSpace); W.bM.roughness = lerp(0.35, 0.9, dryK);
    W.straw.forEach((m, i) => { const k = pr(strawK, i / DR * 0.7, i / DR * 0.7 + 0.3); m.visible = k > 0 && t < LS[6] + 0.2; m.scale.x = Math.max(0.01, eo(k)); m.position.x = DX0 - 0.05 + (DC * 0.27 + 0.1) * eo(k) / 2; });
    // rain melts one dry brick (line 6)
    const meltK = sm(pr(t, Wt('splash', 6), Wt('mud', 6) + 0.8)); W.melt.visible = t > LS[6] - 0.3 && t < LS[7] && meltK < 0.98; W.melt.scale.set(1 + meltK * 0.3, Math.max(0.05, 1 - meltK), 1 + meltK * 0.3); W.melt.position.y = BHt / 2 * Math.max(0.05, 1 - meltK); W.melt.material.color.setRGB(lerp(0.76, 0.4, meltK), lerp(0.6, 0.27, meltK), lerp(0.44, 0.18, meltK), THREE.SRGBColorSpace);
    W.mud.visible = t > Wt('splash', 6) && t < LS[7]; W.mud.scale.setScalar(0.3 + meltK);
    W.smallFire.userData.update(t, t > LS[7] && t < LS[8] ? 1 : 0);
    // kiln stacking (line 8): layer by layer; cut views drop the front half
    const kN = pr(t, Wt('stacks', 8) - 0.2, LS[9] - 0.4) * KY, red = t > Wt('red', 12) - 0.6, skinOn = t > Wt('plasters', 10) - 0.3 && !red;
    W.kb.forEach((b, j) => { const k = Math.max(0, Math.min(1, kN - b.l)); const hide = k <= 0 || (cut && b.z > 0); sc.setScalar(hide ? 0.001 : 1); m4.compose(v.set(b.x, b.y + (1 - eo(k)) * 0.5, b.z), q, sc); W.kiln.setMatrixAt(j, m4); }); W.kiln.instanceMatrix.needsUpdate = true; W.kiln.visible = t > Wt('stacks', 8) - 0.3;
    if (red !== W._red) { W._red = red; const c = new THREE.Color(), r = rngf(3); W.kb.forEach((b, j) => W.kiln.setColorAt(j, red ? c.setRGB(0.52 + r() * 0.1, 0.2 + r() * 0.05, 0.11 + r() * 0.04, THREE.SRGBColorSpace) : c.set(0xc29a74).multiplyScalar(0.9 + r() * 0.12))); W.kiln.instanceColor.needsUpdate = true; }
    W.dry.visible = W.dry.visible && t < LS[8] + 0.5;
    // heat section (cut shots)
    W.heatA.visible = cut && t > LS[9] - 0.2 && t < Wt('plasters', 10); W.heatB.visible = cut && t > Wt('plasters', 10) && !red;
    // skin
    const sk = sm(pr(t, Wt('plasters', 10) - 0.3, Wt('heat', 10) + 0.8)); W.skin.forEach((o, i) => { o.visible = skinOn && (i < 4 ? sk > 0 : sk > 0.95) && !(cut && o === W.skinFront); if (i < 4) o.scale.y = Math.max(0.01, sk); });
    // fire
    const burn = t > Wt('fire', 8) - 0.5 && t < Wt('red', 12) - 0.6 && kN >= KY - 0.5 || (t > LS[9] - 0.3 && t < Wt('red', 12) - 0.6); W.fires.forEach(f => f.userData.update(t, burn ? (t > LS[11] ? 1.4 : 1) : 0)); W.glow.intensity = burn ? (night ? 18 : 4) : 0;
    W.kSmoke.userData.update(t, burn ? (skinOn ? 0.5 : 0.8) : 0, 2.0); W.leak.forEach(f => { f.visible = t > LS[9] - 0.2 && t < Wt('plasters', 10); f.userData.speed = 1.0; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), K = [0, 1.0, 0], D = [5.4, 0.05, 0];
    sh(0, L(1), { cam: [7.6, 1.7, -1.0], cam2: [7.2, 1.6, -1.6], look: [S[0], 0.6, S[2]], fov: 44, shadow: 6, focus: S, robot: { at: [S[0] + 1.6, 0, S[2] + 1.0], ry: -2.0, anim: 'Idle', seq: [[2.2, 'No']] } });
    sh(L(1), L(2), { cam: [-3.4, 1.3, -0.2], cam2: [-3.8, 1.2, -0.6], look: [RV[0], 0.3, RV[2]], fov: 42, shadow: 5, focus: RV });
    sh(L(2), L(3), { cam: [-1.0, 1.5, 4.6], cam2: [-1.3, 1.4, 4.2], look: [MP[0] + 0.4, 0.4, MP[2]], fov: 42, shadow: 4, focus: MP });
    sh(L(3), L(4), { cam: [10.2, 2.4, 4.4], cam2: [9.6, 2.2, 3.8], look: D, fov: 44, shadow: 6, focus: D });
    sh(L(4), L(5), { cam: [3.0, 0.45, 2.6], cam2: [3.1, 0.38, 2.3], look: [3.6, 0.04, 1.4], fov: 38, shadow: 2, focus: [3.6, 0.05, 1.4] });
    sh(L(5), L(6), { cam: [9.4, 1.8, 3.6], cam2: [9.0, 1.7, 3.2], look: [5.4, 0.1, 0.3], fov: 44, shadow: 5, focus: D, robot: { at: [9.2, 0, -0.8], ry: -1.4, anim: 'Idle', seq: [[2.4, 'Yes']] } });
    sh(L(6), L(7), { wx: 'rain', cam: [3.0, 0.36, 2.75], cam2: [3.1, 0.32, 2.6], look: [MB[0], 0.04, MB[2]], fov: 36, shadow: 2, focus: MB });
    sh(L(7), L(8), { cam: [1.4, 0.9, 4.2], cam2: [1.2, 0.8, 3.8], look: [0, 0.35, 1.5], fov: 40, shadow: 3, focus: [0, 0.3, 1.6], robot: { at: [-1.2, 0, 2.6], ry: 2.2, anim: 'Idle' } });
    sh(L(8), L(9), { cam: [4.4, 2.4, 5.4], cam2: [4.0, 2.6, 4.8], look: K, fov: 44, shadow: 6, focus: K, robot: { at: [-2.4, 0, 1.2], ry: 1.6, anim: 'Idle', seq: [[2.6, 'Yes']] } });
    sh(L(9), L(10), { cut: true, envI: 0.5, cam: [0.4, 1.2, 5.0], cam2: [0.3, 1.15, 4.6], look: [0, 1.0, 0], fov: 44, shadow: 5, focus: K });
    sh(L(10), Wt('heat', 10) + 0.4, { cam: [4.2, 1.8, 4.8], cam2: [3.8, 1.7, 4.4], look: K, fov: 44, shadow: 6, focus: K });
    sh(Wt('heat', 10) + 0.4, L(11), { cut: true, envI: 0.5, cam: [0.4, 1.2, 5.0], look: [0, 1.0, 0], fov: 44, shadow: 5, focus: K });
    sh(L(11), L(12), { night: true, cam: [3.8, 1.2, 5.0], cam2: [3.4, 1.1, 4.6], look: [0, 0.6, 0.6], fov: 44, shadow: 6, focus: [0, 0.5, 1] });
    sh(L(12), L(13), { cam: [2.6, 1.3, 3.4], cam2: [2.3, 1.2, 3.0], look: [0, 0.9, 0.4], fov: 42, shadow: 4, focus: K, robot: { at: [-2.4, 0, 1.4], ry: 1.2, anim: 'Idle', seq: [[1.6, 'ThumbsUp']] } });
    sh(L(13), C.DUR + 1, { cam: [7.8, 2.8, 7.4], cam2: [10.0, 4.6, 10.0], look: [1.8, 0.8, -1.6], fov: 46, shadow: 10, focus: [1.5, 0.8, -1.5], robot: { at: [2.6, 0, 1.4], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['school', 0, 'NEW SCHOOL', 'n'], ['afford', 0, 'NO MONEY FOR BRICKS', 'p'], ['clay', 1, 'FREE CLAY', 'ok'], ['sand', 2, 'CLAY + WATER + SAND', 'n'], ['moulds', 2, 'WOODEN MOULDS', 'n'], ['hundreds', 3, 'HUNDREDS OF BRICKS', 'n'],
    ['crack', 4, 'TOO FAST = CRACKS', 'p'], ['straw', 5, 'STRAW COVER', 'n'], ['weeks', 5, '2 WEEKS, SLOWLY', 'ok'], ['weak', 6, 'STILL WEAK', 'p'], ['mud', 6, 'RAIN = MUD', 'p'], ['fire', 7, 'NEEDS FIRE', 'n'],
    ['kiln', 8, 'TALL KILN', 'n'], ['tunnels', 8, 'FIRE TUNNELS', 'n'], ['escapes', 9, 'HEAT ESCAPES', 'p'], ['soft', 9, 'OUTER BRICKS SOFT', 'p'], ['plasters', 10, 'MUD PLASTER', 'n'], ['thousand', 11, '~1000°C', 'ok'], ['stone', 12, 'HARD AS STONE', 'ok'], ['kiln', 13, 'BRICK KILN', 'ok']],
  pins: [['FIRED BRICKS', [0, KH + 0.3, 0]], ['FIRE TUNNELS', [TUN[1], 0.2, KD / 2 + 0.1]], ['NEW SCHOOL WALL', [S[0], 1.5, S[2] - 1.5]]],
}, AS);
