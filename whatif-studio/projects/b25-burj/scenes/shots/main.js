// Burj Khalifa — photoreal Three.js build reel. Y-plan tower of stepped tiers around a hexagonal core, desert city around it.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, canvasTexture } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap'], tex: ['coast_sand_01', 'dirty_concrete', 'dry_ground_rocks', 'metal_plate', 'clay_plaster'], mod: ['rock_07', 'shrub_03'] });
const NT = 27, TH = 1.32, WL = 3.4, WW = 1.35, SPY = NT * TH, ANG = [Math.PI / 2, Math.PI / 2 + 2.094, Math.PI / 2 + 4.189];
const ss = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
const wingL = (w, k) => Math.max(0.0, WL - 0.42 * Math.floor((k + 2 - w) / 3)) ;        // each wing steps back every third tier, in a spiral

reel({
  env: { hdri: 'goegap', sunI: 3.0 }, ground: { tex: 'coast_sand_01', tint: '#f0dcc0', rep: 3, radius: 70 },
  build(W) {
    const r = rngf(25);
    // glass curtain wall texture (window grid) + night glow map
    const mkT = (night) => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = night ? '#000' : '#8ea4b4'; g.fillRect(0, 0, 256, 256); const rr = rngf(night ? 3 : 4);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { if (night) { g.fillStyle = rr() < 0.7 ? `rgba(255,${200 + rr() * 40},${130 + rr() * 60},${0.5 + rr() * 0.5})` : '#000'; g.fillRect(x * 32 + 3, y * 32 + 6, 26, 22); } else { g.fillStyle = `rgb(${110 + rr() * 30},${135 + rr() * 30},${155 + rr() * 30})`; g.fillRect(x * 32 + 2, y * 32 + 5, 28, 24); } }
      if (!night) { g.fillStyle = '#d4dade'; for (let y = 0; y < 8; y++) g.fillRect(0, y * 32, 256, 5); g.fillStyle = '#c0c8cc'; for (let x = 0; x < 8; x++) g.fillRect(x * 32, 0, 2, 256); }
      const t = canvasTexture(c, { srgb: true }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const dayT = mkT(false), nightT = mkT(true);
    W.glass = new THREE.MeshPhysicalMaterial({ map: dayT, emissiveMap: nightT, emissive: new THREE.Color(1.6, 1.2, 0.8), emissiveIntensity: 0, metalness: 0.75, roughness: 0.16, envMapIntensity: 1.5, clearcoat: 0.6, transparent: true, opacity: 1 });
    W.fin = new THREE.MeshPhysicalMaterial({ color: 0xd6dadc, metalness: 0.9, roughness: 0.25 });
    // tiers: 3 wings (box + rounded nose) + core
    const uvBox = (g, w, h, d) => { const p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)) > 0.5 ? 'z' : 'x'; uv.setXY(i, (ax === 'x' ? p.getX(i) : p.getZ(i)) / 1.2, p.getY(i) / 1.32); } };
    W.tiers = []; for (let k = 0; k < NT; k++) { const g = new THREE.Group(); g.position.y = k * TH; W.add(g); const wings = [];
      for (let w = 0; w < 3; w++) { const L = wingL(w, k); if (L < 0.5) { wings.push(null); continue; } const wg = new THREE.Group(); wg.rotation.y = -ANG[w]; g.add(wg);
        const bg = new THREE.BoxGeometry(L, TH - 0.02, WW); bg.translate(L / 2, TH / 2, 0); uvBox(bg); const b = new THREE.Mesh(bg, W.glass); b.castShadow = b.receiveShadow = true; wg.add(b);
        const ng = new THREE.CylinderGeometry(WW / 2, WW / 2, TH - 0.02, 24, 1, false, 0, Math.PI); ng.translate(0, TH / 2, 0); { const p = ng.attributes.position, uv = ng.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getZ(i), p.getX(i)) * 0.6, p.getY(i) / 1.32); } const nose = new THREE.Mesh(ng, W.glass); nose.position.x = L; nose.rotation.y = Math.PI / 2; nose.castShadow = true; wg.add(nose);
        const finM = new THREE.Mesh(new THREE.BoxGeometry(0.08, TH, 0.08), W.fin); finM.position.set(L + WW / 2, TH / 2, 0); wg.add(finM); wings.push(wg); }
      const core = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, TH - 0.02, 6), W.glass); core.position.y = TH / 2; core.castShadow = true; g.add(core);
      g.add(W.cyl(1.06, 1.06, 0.05, W.fin, 0, TH - 0.01, 0, 6)); g.userData.core = core; W.tiers.push(g); }
    // concrete core + lifts (visible when the glass is ghosted)
    W.core = W.cyl(0.7, 0.7, SPY, W.pbr('dirty_concrete', { rep: 0.4 }), 0, SPY / 2, 0, 6); W.add(W.core);
    W.lifts = [...Array(4)].map((_, i) => { const m = W.box(0.24, 0.3, 0.24, W.mat.yellow, Math.cos(i * 1.57) * 0.82, 1, Math.sin(i * 1.57) * 0.82, 0.02); W.add(m); return m; });
    // spire
    W.spire = new THREE.Group(); W.spire.position.y = SPY; W.add(W.spire); for (let i = 0; i < 4; i++) W.spire.add(W.cyl(0.42 - i * 0.1, 0.5 - i * 0.1, 2.2, W.fin, 0, 1.1 + i * 2.2, 0, 16)); W.spire.add(W.cyl(0.03, 0.1, 2.6, W.fin, 0, 10.0, 0, 8));
    // plain slab tower for the wind problem
    W.slab = W.group(W.box(3.2, 22, 3.2, W.glass, 0, 11, 0, 0.05));
    // foundation: raft + piles (cut-away)
    const conc = W.pbr('dirty_concrete', { rep: 0.6 });
    W.raft = W.cyl(5.2, 5.2, 0.9, conc, 0, -0.45, 0, 6); W.add(W.raft);
    W.piles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 10), conc, 200); W.piles.castShadow = true; W.piles.frustumCulled = false; W.add(W.piles);
    W.pileXY = []; for (let i = 0; i < 200; i++) { const a = i * 2.399, rr = Math.sqrt((i + 0.5) / 200) * 4.8; W.pileXY.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const secT = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#e2c8a0'); gr.addColorStop(0.3, '#c8a878'); gr.addColorStop(0.55, '#9a8a72'); gr.addColorStop(1, '#5e574e'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const rr = rngf(7); for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(${rr() < 0.5 ? '40,30,20' : '250,240,220'},${0.1 + rr() * 0.2})`; g.fillRect(rr() * 512, rr() * 512, 2, 2); } return canvasTexture(c, { srgb: true }); })();
    W.sec = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshStandardMaterial({ map: secT, roughness: 1 })); W.sec.position.set(0, -7, -5.4); W.add(W.sec);
    W.secTop = W.box(26, 0.3, 11, W.pbr('coast_sand_01', { rep: 1 }), 0, -0.15, 0.1, 0.01); W.secTop.visible = false; W.xray = [W.sec];
    W.ghost = W.group(W.box(3.4, 16, 3.4, new THREE.MeshPhysicalMaterial({ color: 0x9ab0c0, transparent: true, opacity: 0.35, roughness: 0.2, depthWrite: false }), 0, 8, 0, 0.05));
    // desert city
    const cityM = [W.pbr('clay_plaster', { rep: 1.4, tint: '#efe6d8' }), W.glass.clone(), W.pbr('dirty_concrete', { rep: 1, tint: '#e6e2da' })]; cityM[1].transparent = false;
    W.city = []; for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = 11 + r() * 34, h = 1.5 + r() * r() * 11, w = 1.4 + r() * 2.2, x = Math.cos(a) * d, z = Math.sin(a) * d; const b = W.box(w, h, w * (0.7 + r() * 0.6), cityM[i % 3], x, h / 2, z, 0.04); b.rotation.y = r() * 3; b.castShadow = b.receiveShadow = true; W.add(b); W.city.push(b); }
    W.road = W.box(3, 0.02, 120, W.pbr('dirty_concrete', { rep: 0.5, tint: '#55524e' }), 8, 0.012, 0, 0.004); W.add(W.road);
    // wind: straight streams + swirls behind the slab
    W.wind = [...Array(7)].map((_, i) => W.add(W.flow([[-16, 4 + i * 2.4, -4 + (i % 3) * 4], [-3, 4.2 + i * 2.4, (i % 2 ? 2.6 : -2.6)], [3, 4.0 + i * 2.4, (i % 2 ? 2.8 : -2.8)], [16, 4 + i * 2.4, -4 + (i % 3) * 4]], '#eaf6ff', 0.06, 6)));
    W.swirl = [...Array(6)].map((_, i) => { const pts = []; const cz = (i % 2 ? 1.6 : -1.6), cy = 5 + i * 2.8; for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2; pts.push([3.2 + 1.2 + Math.cos(a) * 1.1, cy + Math.sin(a) * 0.3, cz + Math.sin(a) * 1.1]); } return W.add(W.flow(pts, '#ff9a4a', 0.05, 4)); });
    W.brace = [0, 1, 2].map(w => { const a = -ANG[w], b = -ANG[(w + 1) % 3]; return W.add(W.flow([[Math.cos(a) * 2.6, 2.2, -Math.sin(a) * 2.6 * -1], [0, 2.2, 0], [Math.cos(b) * 2.6, 2.2, -Math.sin(b) * 2.6 * -1]], '#ffd24a', 0.07, 3)); });
    W.pump = W.add(W.flow([[1.2, 0.3, 4], [0.85, 2, 0.85], [0.85, SPY * 0.5, 0.85], [0.85, SPY - 2, 0.85]], '#bdb6aa', 0.08, 14));
    W.crane = W.group(W.box(0.15, 4, 0.15, W.mat.yellow, 0.4, 0, 0.4, 0.01), W.box(5, 0.15, 0.15, W.mat.yellow, 1.6, 2, 0.4, 0.01)); W.craneLight = new THREE.PointLight(0xfff0d0, 0, 12, 2); W.add(W.craneLight);
    W.truckP = W.group(W.box(1.4, 0.7, 0.7, W.mat.white, 1.6, 0.45, 4.6, 0.05), W.cyl(0.32, 0.32, 0.7, W.mat.dark, 2.2, 0.55, 4.6, 16));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion();
    // sinking ghost tower (line 1)
    W.ghost.visible = xr && t > LS[1] - 0.3 && t < LS[2]; W.ghost.position.y = -sm(pr(t, Wt('sink', 1) - 0.8, Wt('sink', 1) + 0.8)) * 2.2;
    // piles drilled (line 2), raft cap
    const pk = pr(t, Wt('drills', 2) - 0.2, Wt('piles', 2) + 0.6), dep = eo(pr(t, Wt('deep', 2) - 0.3, Wt('caps', 2))); W.piles.visible = t > Wt('drills', 2) - 0.2 && (xr || t < LS[3]); let n = 0;
    if (W.piles.visible) { for (let i = 0; i < 200; i++) { if (i / 200 > pk) continue; const L = 0.4 + dep * 9.0; m4.compose(v.set(W.pileXY[i][0], -0.9 - L / 2, W.pileXY[i][1]), q.identity(), new THREE.Vector3(1, L, 1)); W.piles.setMatrixAt(n++, m4); } } W.piles.count = n; W.piles.instanceMatrix.needsUpdate = true;
    W.raft.visible = t > Wt('caps', 2) - 0.2; W.raft.scale.y = Math.max(0.01, eo(pr(t, Wt('caps', 2) - 0.2, Wt('raft', 2) + 0.4)));
    // plain slab tower swaying in the wind (lines 3-4)
    const slabOn = t > LS[3] - 0.3 && t < LS[5]; W.slab.visible = slabOn; const sway = sm(pr(t, Wt('sway', 4) - 0.6, Wt('shake', 4))); W.slab.rotation.z = slabOn ? Math.sin(t * 3.0) * 0.035 * sway : 0; W.slab.rotation.x = slabOn ? Math.sin(t * 2.3 + 1) * 0.02 * sway : 0;
    W.wind.forEach((f, i) => { f.visible = (t > LS[3] && t < LS[5]) || (t > Wt('confuses', 9) - 0.4 && t < LS[10]); f.userData.speed = 2.2; f.scale.set(1, 1, 1); });
    W.swirl.forEach((f, i) => { f.visible = t > Wt('swirling', 4) - 0.3 && t < LS[5]; f.userData.speed = 2.0; f.rotation.y = 0; });
    // Y tower tiers: first 6 tiers (line 5), slowly to 8 (lines 6-7), then rise to full height with spiral setbacks (line 8)
    const nT = t < LS[5] ? 0 : t < LS[8] ? lerp(0, 6, eo(pr(t, Wt('shapes', 5) - 0.2, Wt('wings', 5) + 0.4))) + 2 * pr(t, LS[6], LS[8]) : lerp(8, NT, sm(pr(t, Wt('rises', 8) - 0.6, Wt('spiral', 8) + 0.6)));
    W.tiers.forEach((g, k) => { g.visible = k < nT - 0.001; g.scale.y = cl(nT - k); });
    const ghostK = s.ghost ? 1 : 0; W.glass.opacity = 1 - 0.78 * ghostK; W.glass.depthWrite = !ghostK; W.core.visible = t > LS[7] - 0.3 && s.ghost; W.core.scale.y = Math.max(0.01, Math.min(1, nT * TH / SPY)); W.core.position.y = W.core.scale.y * SPY / 2;
    W.lifts.forEach((m, i) => { m.visible = !!s.ghost; m.position.y = 0.4 + ((t * 0.9 + i * 2.3) % Math.max(1, nT * TH - 0.8)); });
    W.brace.forEach(f => { f.visible = t > Wt('brace', 6) - 0.3 && t < LS[7]; f.userData.speed = 1.5; });
    // night pour (line 10)
    const night = !!s.night; W.glass.emissiveIntensity = night ? 1 : 0; W.pump.visible = t > Wt('pumped', 10) - 0.4 && t < LS[11]; W.pump.userData.speed = 2.4;
    W.crane.visible = t > LS[8] && t < LS[11] + 0.5; W.crane.position.y = nT * TH; W.craneLight.intensity = night ? 40 : 0; W.craneLight.position.set(1.4, nT * TH + 2.6, 1.4); W.truckP.visible = W.pump.visible;
    // spire (line 11)
    const spK = eo(pr(t, Wt('spire', 11) - 0.4, Wt('sky', 11) + 0.4)); W.spire.visible = t > Wt('spire', 11) - 0.4; W.spire.scale.y = Math.max(0.01, spK);
    W.city.forEach(b => { b.visible = !xr; });
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList();
    sh(0, L(1), { cam: [7, 2.2, 9], cam2: [6, 2.8, 8], look: [0, 3.5, 0], fov: 46, shadow: 30, focus: [0, 2, 0], robot: { at: [3.6, 0, 5.0], ry: 0.9, anim: 'Idle', seq: [[1.6, 'Wave']] } });
    sh(L(1), L(2), { xray: true, cam: [0, 4, 20], cam2: [0, 2.5, 18], look: [0, 0.5, 0], fov: 50 });
    sh(L(2), L(3), { xray: true, cam: [0, 2.5, 18], cam2: [0, -1.5, 17], look: [0, -3.5, 0], fov: 50 });
    sh(L(3), L(5), { cam: [-14, 12, 22], cam2: [-12, 14, 20], look: [0, 11, 0], fov: 52, shadow: 30, focus: [0, 8, 0] });
    sh(L(5), L(6), { cam: [2, 18, 7], cam2: [2.4, 17, 6.4], look: [0, 2, 0], fov: 50, shadow: 16, focus: [0, 4, 0] });
    sh(L(6), L(7), { cam: [8, 12, 9], cam2: [7, 11, 8], look: [0, 3, 0], fov: 50, shadow: 16, focus: [0, 4, 0] });
    sh(L(7), L(8), { ghost: true, cam: [7.6, 6, 7.2], cam2: [6.8, 7, 6.4], look: [0, 6, 0], fov: 50, shadow: 16, focus: [0, 5, 0] });
    sh(L(8), L(9), { cam: [24, 6, 20], cam2: [26, 14, 22], look: [0, 16, 0], fov: 52, shadow: 40, focus: [0, 15, 0] });
    sh(L(9), L(10), { cam: [-22, 30, 20], cam2: [-20, 26, 22], look: [0, 22, 0], fov: 52, shadow: 40, focus: [0, 20, 0] });
    sh(L(10), L(11), { night: true, cam: [9, SPY - 4, 12], cam2: [8, SPY - 2, 11], look: [0, SPY - 6, 0], fov: 50, shadow: 20, focus: [0, SPY - 5, 0] });
    sh(L(11), L(12), { cam: [6, SPY + 2, 10], cam2: [5, SPY + 6, 9], look: [0, SPY + 5, 0], fov: 50, shadow: 20, focus: [0, SPY, 0] });
    sh(L(12), C.DUR + 1, { cam: [26, 4, 30], cam2: [34, 6, 40], look: [0, 22, 0], fov: 52, shadow: 50, focus: [0, 20, 0], robot: { at: [4.8, 0, 6.6], ry: 0.7, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['higher', 0, 'HIGHER THAN EVER', 'n'], ['sand', 1, 'SAND + WEAK ROCK', 'p'], ['sink', 1, 'IT WOULD SINK', 'p'], ['two', 2, '~200 DEEP PILES', 'n'], ['raft', 2, 'CONCRETE RAFT', 'ok'],
    ['wind', 3, 'STRONG WIND', 'p'], ['sway', 4, 'SWAY + SHAKE', 'p'], ['flower', 5, 'DESERT FLOWER', 'n'], ['three', 5, 'Y: 3 WINGS', 'ok'], ['tripod', 6, 'LIKE A TRIPOD', 'ok'], ['core', 7, 'CONCRETE CORE', 'n'], ['lifts', 7, 'LIFTS + STAIRS', 'n'],
    ['step', 8, 'SPIRAL SETBACKS', 'n'], ['swirls', 9, 'SWIRLS BROKEN UP', 'ok'], ['night', 10, 'POURED AT NIGHT', 'n'], ['spire', 11, 'STEEL SPIRE', 'n'], ['eight', 11, '828 METRES', 'ok'], ['burj', 12, 'BURJ KHALIFA', 'ok']],
  pins: [['SPIRE', [0, SPY + 6, 0]], ['SETBACKS', [1.6, SPY * 0.62, 1.2]], ['Y-SHAPED BASE', [2.2, 3.5, 1.8]]],
}, AS);
