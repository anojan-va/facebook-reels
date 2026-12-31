// library/build3d.js — shared photoreal "You just built…" reel framework (Three.js).
// A reel file calls  reel({ assets, env, ground, build(W, C), update(W, C), shots(C), labels, pins })  and gets:
// HDRI image-based lighting + grounded HDRI sky, PBR materials (Poly Haven scans), tight soft shadows, GTAO, bloom, SMAA,
// a rigged robot host, rain / fire / smoke / water / air-flow effects, camera shots cut on the narration, label tags.
import { registerShot, E } from '/engine/core.js';
import { THREE, loadHDR, loadGLTF, loadSet, pbr, realStage, box as rbox, metreUV, noiseTex, noiseCanvas, normalFromHeight, canvasTexture, rngf, project } from '/engine/real3d.js';
export { THREE, metreUV, rngf, noiseCanvas, canvasTexture, normalFromHeight };
const A = '/assets3d';
export const SUN = { dry_meadow: [0.77, 0.299, 0.564], goegap: [0.535, 0.726, 0.431], hilly_terrain_01: [0.794, 0.198, 0.574], alps_field: [0.599, 0.672, 0.436], farmland_overcast: [0.5, 0.7, 0.5] };

export async function assets({ hdri = ['dry_meadow'], tex = [], mod = [] }) {
  const H = {}; for (const h of new Set([...hdri, 'farmland_overcast'])) H[h] = await loadHDR(`${A}/hdri/${h}/${h}_2k.hdr`);
  const T = {}; for (const k of new Set([...tex, 'dirty_concrete', 'brown_planks_05', 'rusty_metal_02'])) T[k] = await loadSet(`${A}/tex/${k}`);
  const M = {}; for (const k of mod) M[k] = (await loadGLTF(`${A}/mod/${k}/${k}.gltf`)).scene;
  const ROBOT = await loadGLTF(`${A}/RobotExpressive.glb`);
  return { H, T, M, ROBOT };
}

// ---------- maths / timing context ----------
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => x * x * (3 - 2 * x), eo = x => 1 - (1 - x) ** 3, lerp = (a, b, k) => a + (b - a) * k;
export const pr = (t, a, b) => cl((t - a) / (b - a));
function context() {
  const LS = E.lines.map(l => l.start), DUR = E.cfg.duration;
  const L = i => (i < LS.length ? LS[i] : DUR);
  const Wt = (w, line, nth = 0) => { const h = E.words.filter(x => x.line === line && x.word.toLowerCase().replace(/[^a-z0-9-]/g, '').startsWith(w)); if (!h.length) console.log('missing word', w, line); return (h[nth] || h[0] || { start: L(line) }).start; };
  return { LS, DUR, L, Wt, pr, sm, eo, lerp, cl, t: 0 };
}

// ---------- world ----------
function makeWorld(kit, R, def, AS) {
  const W0 = R.domElement.width, H0 = R.domElement.height, env = def.env || {};
  const hd = env.hdri || 'dry_meadow';
  const st = realStage(R, W0, H0, { hdrs: { sun: AS.H[hd], cloud: AS.H.farmland_overcast }, env: 'sun', skyHdr: AS.H[hd], sky: { height: env.skyHeight ?? 1.7, radius: env.skyRadius ?? 150 }, envIntensity: env.envI ?? 0.85,
    sunDir: env.sunDir || SUN[hd], sunIntensity: env.sunI ?? 3.0, exposure: env.exposure ?? 1.0, tone: 'agx', fov: 38, aoRadius: 0.5, aoIntensity: 1.0, bloom: env.bloom ?? 0.2, bloomThreshold: env.bloomThreshold ?? 2.2 });
  const { scene } = st, T = AS.T, M = AS.M;
  const W = { ...st, R, W0, H0, T, M, def, fx: [] };
  W.add = (...o) => { o.forEach(x => scene.add(x)); return o[0]; };
  W.rough = noiseTex({ seed: 3, lo: 0.25, hi: 0.75, contrast: 1.4, rep: [2, 2] });
  W.pbr = (k, o = {}) => pbr(T[k], o);
  const P = (o) => new THREE.MeshPhysicalMaterial({ roughnessMap: W.rough, envMapIntensity: 1, ...o });
  W.mat = {
    galv: P({ color: 0xb9bdc0, metalness: 1, roughness: 0.42 }), steel: P({ color: 0x8d9196, metalness: 1, roughness: 0.38 }), dark: P({ color: 0x2b2d30, metalness: 0.6, roughness: 0.5 }),
    black: P({ color: 0x151515, metalness: 0.2, roughness: 0.55 }), copper: P({ color: 0xc27a4a, metalness: 1, roughness: 0.3 }), brass: P({ color: 0xc9a25a, metalness: 1, roughness: 0.28 }),
    pvc: P({ color: 0x8e9196, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }), white: P({ color: 0xeeeeea, roughness: 0.4, clearcoat: 0.3 }), blue: P({ color: 0x2a6fb5, roughness: 0.35, clearcoat: 0.5 }),
    green: P({ color: 0x2d4630, roughness: 0.45, clearcoat: 0.2 }), red: P({ color: 0xa8281e, roughness: 0.4, clearcoat: 0.3 }), rubber: P({ color: 0x1d1d1f, roughness: 0.75 }), yellow: P({ color: 0xd8a21a, roughness: 0.4, clearcoat: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xaab8bd, roughness: 0.03, transparent: true, opacity: 0.22, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide }),
    plastic: new THREE.MeshPhysicalMaterial({ color: 0xf4f6f4, roughness: 0.15, transparent: true, opacity: 0.32, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide }),
    concrete: pbr(T.dirty_concrete, { rep: 1.4 }), wood: pbr(T.brown_planks_05, { rep: 1.2, tint: '#a07e60' }), woodDark: pbr(T.brown_planks_05, { rep: 1.4, tint: '#6e5240' }), rust: pbr(T.rusty_metal_02, { rep: 1, metal: 1 }),
  };
  W.box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0.01) => { const b = rbox(w, h, d, m, r); if (m && m.map) metreUV(b.geometry); b.position.set(x, y, z); return b; };
  W.cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, seg = 32, open = false) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; return c; };
  W.sph = (r, m, x = 0, y = 0, z = 0) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), m); s.position.set(x, y, z); s.castShadow = s.receiveShadow = true; return s; };
  W.tube = (pts, r = 0.045, m = W.mat.pvc, tension = 0.05, seg = 96) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', tension); const me = new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 16, false), m); me.castShadow = me.receiveShadow = true; me.userData.curve = c; return me; };
  W.line = (a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 12), m); me.position.copy(A).add(B).multiplyScalar(0.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); me.castShadow = true; return me; };
  W.group = (...o) => { const g = new THREE.Group(); o.forEach(x => g.add(x)); scene.add(g); return g; };
  W.place = (k, x, z, s = 1, ry = 0, y = 0) => { const o = M[k].clone(); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = ry; scene.add(o); return o; };
  // ---- water ----
  W.rip = normalFromHeight(noiseCanvas(256, { seed: 7, scale: 8, octaves: 4, contrast: 1.2 }), 5); W.rip.repeat.set(3, 3);
  W.streakT = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); const r = rngf(4); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 90; i++) { const x = r() * 64, w = 1 + r() * 4; const gr = g.createLinearGradient(0, 0, 0, 256); const a = 0.3 + r() * 0.7; gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(r(), 'rgba(255,255,255,0.15)'); gr.addColorStop(1, `rgba(255,255,255,${a})`); g.fillStyle = gr; g.fillRect(x, 0, w, 256); } return canvasTexture(c); })();
  W.waterM = (col, op = 0.9, rep = 3) => { const n = W.rip.clone(); n.repeat.set(rep, rep); n.needsUpdate = true; const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(col), roughness: 0.03, transparent: true, opacity: op, normalMap: n, normalScale: new THREE.Vector2(0.4, 0.4), envMapIntensity: 1.3, depthWrite: false }); m.userData.flow = true; return m; };
  W.streamM = (col = 0xdfe9ee, op = 0.4) => { const n = W.rip.clone(); n.repeat.set(1, 5); n.needsUpdate = true; const a = W.streakT.clone(); a.repeat.set(2, 2); a.needsUpdate = true; const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.05, transparent: true, opacity: op, alphaMap: a, normalMap: n, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide }); m.userData.stream = 3; return m; };
  W.stream = (r, len, col, op = 0.4) => { op = Math.min(op, 0.45); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.25, len, 20, 1, true), W.streamM(col, op)); m.geometry.translate(0, -len / 2, 0); m.renderOrder = 5; return m; };
  W.streamAlong = (pts, r, col, op) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 64, r, 12, false), W.streamM(col, op)); m.renderOrder = 5; return m; };
  W.pool = (w, d, col = '#3c4a48', op = 0.88, rep = 2) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), W.waterM(col, op, rep)); m.rotation.x = -Math.PI / 2; m.renderOrder = 4; return m; };
  W.disc = (r, col = '#3c4a48', op = 0.88) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), W.waterM(col, op)); m.rotation.x = -Math.PI / 2; m.renderOrder = 4; return m; };
  // ---- air / heat flow ribbons (animated dashes along a curve) ----
  const dashT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 16; const g = c.getContext('2d'); for (let i = 0; i < 4; i++) { const gr = g.createLinearGradient(i * 64, 0, i * 64 + 48, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(i * 64, 0, 48, 16); } return canvasTexture(c); })();
  W.flow = (pts, col = '#9fd4ff', r = 0.03, rep = 4) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const a = dashT.clone(); a.repeat.set(rep, 1); a.needsUpdate = true; const m = new THREE.Mesh(new THREE.TubeGeometry(c, 96, r, 8, false), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.6), alphaMap: a, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); m.userData.flowDash = 1; m.renderOrder = 8; m.userData.noAO = true; return m; };
  // ---- billboards: fire, smoke, glow ----
  const radT = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, s]) => gr.addColorStop(o, s)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return canvasTexture(c, { srgb: true }); };
  const fireT = radT([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,230,160,0.9)'], [0.55, 'rgba(255,120,30,0.45)'], [1, 'rgba(255,60,0,0)']]);
  const smokeT = (() => { const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const im = g.createImageData(N, N); const r = rngf(61); const ph = [...Array(8)].map(() => [r() * 6.28, 2 + r() * 5, 2 + r() * 5]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, d = Math.hypot(u - 0.5, v - 0.5) * 2; let n = 0; ph.forEach(([p, a, b]) => { n += Math.sin(u * a * 3.1 + p) * Math.sin(v * b * 3.1 + p * 1.7); }); n = 0.6 + n * 0.08; const f = Math.max(0, 1 - d); const val = Math.max(0, Math.min(1, n * f * f * (3 - 2 * f))) * 255; const k = (y * N + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = val; }
    g.putImageData(im, 0, 0); return canvasTexture(c, { srgb: true }); })();
  W.bills = [];
  W.fire = (x, y, z, s = 0.3, n = 14, seed = 1) => { const g = new THREE.Group(); g.position.set(x, y, z); const r = rngf(seed); const parts = [];
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: fireT, color: new THREE.Color(4, 2.2, 0.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.userData.noAO = true; m.renderOrder = 9; parts.push({ m, ph: r(), sp: 0.8 + r() * 0.8, dx: (r() - 0.5) * s * 0.6, dz: (r() - 0.5) * s * 0.6 }); g.add(m); }
    const light = new THREE.PointLight(0xff8a3a, 6 * s, 6 * s + 2, 2); light.position.y = s * 0.4; g.add(light);
    g.userData.update = (t, k = 1) => { g.visible = k > 0.01; parts.forEach(p => { const f = (t * p.sp + p.ph) % 1; p.m.position.set(p.dx * (1 - f), f * s * 1.6, p.dz * (1 - f)); p.m.scale.setScalar(s * (1 - f * 0.7) * k * (0.9 + 0.2 * Math.sin(t * 17 + p.ph * 9))); p.m.material.opacity = (1 - f) * 0.9; p.m.quaternion.copy(W.camera.quaternion); }); light.intensity = 6 * s * k * (0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7)); };
    scene.add(g); return g; };
  W.smoke = (x, y, z, s = 0.5, n = 12, col = 0x8a8580, seed = 2) => { const g = new THREE.Group(); g.position.set(x, y, z); const r = rngf(seed); const parts = [];
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: col, map: smokeT, transparent: true, depthWrite: false, roughness: 1 })); m.userData.noAO = true; m.renderOrder = 7; parts.push({ m, ph: r(), sp: 0.15 + r() * 0.12, dx: (r() - 0.5), rot: r() * 6 }); g.add(m); }
    g.userData.update = (t, k = 1, rise = 2.5) => { g.visible = k > 0.01; parts.forEach(p => { const f = (t * p.sp + p.ph) % 1; p.m.position.set(p.dx * s * f * 2 + f * 0.6, f * rise, p.dx * 0.2); p.m.scale.setScalar(s * (0.4 + f * 1.8)); p.m.material.opacity = Math.sin(f * Math.PI) * 0.55 * k; p.m.quaternion.copy(W.camera.quaternion); p.m.rotateZ(p.rot + f); }); };
    scene.add(g); return g; };
  // ---- rain ----
  const NR = 3600; W.rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.42, 0.006), new THREE.MeshBasicMaterial({ color: 0xcfd6dd, transparent: true, opacity: 0.32, depthWrite: false }), NR); W.rain.frustumCulled = false;
  W.rain.userData.b = Array.from({ length: NR }, (_, i) => { const r = rngf(500 + i * 7); return [r() * 22 - 11, r() * 12, r() * 22 - 11, 7 + r() * 3]; }); scene.add(W.rain);
  // ---- ground: textured yard fading into the HDRI ground ----
  const gd = def.ground || {}; if (gd !== false) {
    const fadeT = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const gr = g.createRadialGradient(256, 256, 120, 256, 256, 256); gr.addColorStop(0, '#fff'); gr.addColorStop(0.78, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); return canvasTexture(c); })(); fadeT.channel = 1;
    const GR = gd.radius || 16; let gg;
    if (gd.holes) { const sh = new THREE.Shape(); sh.absarc(0, 0, GR, 0, Math.PI * 2, false); for (const [hx, hz, hr] of gd.holes) { const hp = new THREE.Path(); hp.absarc(hx - (gd.center?.[0] || 0), -(hz - (gd.center?.[2] || 0)), hr, 0, Math.PI * 2, true); sh.holes.push(hp); }
      gg = new THREE.ShapeGeometry(sh, 96); gg.rotateX(-Math.PI / 2); const p = gg.attributes.position, u1 = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u1[i * 2] = p.getX(i) / GR / 2 + 0.5; u1[i * 2 + 1] = -p.getZ(i) / GR / 2 + 0.5; } gg.setAttribute('uv1', new THREE.BufferAttribute(u1, 2)); }
    else { gg = new THREE.CircleGeometry(GR, 96); gg.rotateX(-Math.PI / 2); gg.setAttribute('uv1', gg.attributes.uv.clone()); }
    metreUV(gg);
    const gm = pbr(T[gd.tex || 'dry_ground_rocks'], { rep: gd.rep || 2.6, normal: 1.2, tint: gd.tint || '#efe3d2', antiTile: true }); gm.alphaMap = fadeT; gm.alphaHash = true;
    W.ground = new THREE.Mesh(gg, gm); W.ground.receiveShadow = true; W.ground.position.set(...(gd.center || [0, 0.002, 0])); W.ground.renderOrder = -5; scene.add(W.ground);
    W.fadeT = fadeT;
  }
  W.patch = (k, r, x, z, o = {}) => { const f = W.fadeT.clone(); f.channel = 1; f.needsUpdate = true; const m = pbr(T[k], { rep: o.rep || 2, tint: o.tint, antiTile: true, normal: o.normal ?? 1 }); m.alphaMap = f; m.alphaHash = true; m.polygonOffset = true; m.polygonOffsetFactor = -2 - (o.layer || 0);
    const me = new THREE.Mesh(new THREE.CircleGeometry(r, 64), m); me.rotation.x = -Math.PI / 2; me.position.set(x, 0.004 + (o.layer || 0) * 0.002, z); me.receiveShadow = true; if (o.sx) me.scale.x = o.sx; if (o.ry) me.rotation.z = o.ry; scene.add(me); metreUVflat(me.geometry, r); return me; };
  // ---- simple village hut: plaster walls, dark door, corrugated mono-pitch roof ----
  W.hut = (x, z, w = 4, d = 3.5, ry = 0, o = {}) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const h = o.h || 2.4;
    const wallM = o.wall || pbr(T[o.wallTex || 'clay_plaster'], { rep: 2.2, tint: o.tint || '#e9dcc8' }); const b = rbox(w, h, d, wallM, 0.03); metreUV(b.geometry); b.position.y = h / 2; g.add(b);
    const door = rbox(0.85, 1.9, 0.06, W.mat.woodDark, 0.01); metreUV(door.geometry); door.position.set(-w * 0.2, 0.95, d / 2 + 0.01); g.add(door);
    const win = rbox(0.7, 0.6, 0.05, new THREE.MeshStandardMaterial({ color: 0x1e1a18, roughness: 0.4 }), 0.01); win.position.set(w * 0.22, 1.4, d / 2 + 0.01); g.add(win); const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.52), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.2, 1.0) })); gl.position.set(w * 0.22, 1.4, d / 2 + 0.045); gl.visible = false; gl.userData.noAO = true; g.add(gl); g.userData.glow = gl;
    const roofM = pbr(T.corrugated_iron_02 || T.rusty_metal_02, { rep: [1.2, 1.2], metal: 1, normal: 0.6, tint: '#bdb8b0' }); const rf = rbox(w + 0.6, 0.05, d + 0.7, roofM, 0.01); metreUV(rf.geometry); rf.position.y = h + 0.2; rf.rotation.x = 0.12; g.add(rf);
    g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); scene.add(g); return g; };
  // ---- robot ----
  const robot = AS.ROBOT.scene; { const bb = new THREE.Box3().setFromObject(robot); robot.scale.setScalar(1.25 / (bb.max.y - bb.min.y)); }
  robot.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = o.receiveShadow = true; const m = o.material; if (m) { m.roughness = Math.min(m.roughness ?? 0.5, 0.5); m.metalness = 0.15; m.envMapIntensity = 1.1; } } }); scene.add(robot);
  W.robot = robot; W.mixer = new THREE.AnimationMixer(robot); W.ACT = {}; for (const c of AS.ROBOT.animations) W.ACT[c.name] = W.mixer.clipAction(c);
  for (const k of ['Wave', 'Yes', 'No', 'ThumbsUp', 'Jump', 'Punch']) if (W.ACT[k]) { W.ACT[k].setLoop(THREE.LoopOnce); W.ACT[k].clampWhenFinished = true; }
  let hand = null; robot.traverse(o => { if (!hand && o.isBone && /hand/i.test(o.name) && /r/i.test(o.name.replace(/hand/i, ''))) hand = o; }); W.hand = hand;
  W.carry = (obj, s = 1, off = [0, -0.2, 0]) => { if (!hand) return; const k = 1 / robot.scale.x; obj.scale.setScalar(s * k); obj.position.set(off[0] * k, off[1] * k, off[2] * k); hand.add(obj); obj.visible = false; return obj; };
  return W;
}
function metreUVflat(geo, r) { const p = geo.attributes.position, uv = geo.attributes.uv; geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2)); for (let i = 0; i < p.count; i++) geo.attributes.uv.setXY(i, p.getX(i), p.getY(i)); geo.setAttribute('uv1', uv); geo.attributes.uv.needsUpdate = true;
  // fade mask must use 0..1 uvs: patch() set the mask on channel 0 → move it to channel 1
}

// ---------- per-frame common updates ----------
function common(W, shot, t, lt, k, C) {
  const c = W.camera, P = (a, b) => (b ? [0, 1, 2].map(i => lerp(a[i], b[i], k)) : a);
  const cam = P(shot.cam, shot.cam2), look = P(shot.look, shot.look2);
  if (shot.shake) { cam[0] += Math.sin(t * 31) * shot.shake; cam[1] += Math.sin(t * 27) * shot.shake; }
  c.position.set(...cam); c.lookAt(...look); c.fov = shot.fov || 38; c.updateProjectionMatrix();
  W.focusShadow(shot.focus || look, shot.shadow || 7);
  const wx = shot.wx || 'sun', storm = wx === 'storm', wet = wx === 'rain' || storm || wx === 'drizzle' || wx === 'cloud';
  W.scene.environment = W.envs[wet ? 'cloud' : 'sun']; W.scene.environmentIntensity = storm ? 0.55 : wet ? 0.8 : (W.def.env?.envI ?? 0.85);
  W.sun.intensity = (shot.sun ?? (storm ? 0.0 : wet ? 0.25 : (W.def.env?.sunI ?? 3.0))); W.sky.material.color.setScalar(shot.skyDim ?? (storm ? 0.32 : wet ? 0.6 : 1.0));
  W.scene.fog = wet ? (W._fogW ||= new THREE.FogExp2(0x9aa1a8, 0.018)) : null; if (storm) { W._fogS ||= new THREE.FogExp2(0x6a7078, 0.035); W.scene.fog = W._fogS; }
  if (shot.envI != null) W.scene.environmentIntensity = shot.envI;
  if (shot.night) { W.sun.intensity = 0.15; W.scene.environmentIntensity = 0.08; W.sky.material.color.setScalar(0.06); }
  const rainK = storm ? 1 : wx === 'rain' ? 0.65 : wx === 'drizzle' ? 0.3 : 0;
  W.rain.count = Math.round(W.rain.userData.b.length * rainK);
  if (rainK > 0) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, 0, 0.06)), sc = new THREE.Vector3(1, 1, 1);
    W.rain.userData.b.forEach(([x, y, z, v], i) => { if (i >= W.rain.count) return; const yy = ((y - v * t) % 12 + 12) % 12; m4.compose(new THREE.Vector3(look[0] + x, yy - 1 + Math.min(0, look[1] - 1), look[2] + z), q, sc); W.rain.setMatrixAt(i, m4); }); W.rain.instanceMatrix.needsUpdate = true; }
  // animate all water / stream / flow materials
  W.scene.traverse(o => { const m = o.material; if (!m || !m.userData) return; if (m.userData.stream && m.alphaMap) { const v = o.userData.speed ?? m.userData.stream; m.alphaMap.offset.y = t * v; m.normalMap.offset.y = t * v; }
    else if (m.userData.flow && m.normalMap) { const f = o.userData.flowDir || [0.05, 0.07]; m.normalMap.offset.set(t * f[0], t * f[1]); }
    if (o.userData.flowDash) m.alphaMap.offset.x = -t * (o.userData.speed || 0.8); });
  // cut-away (x-ray) view: hide sky + ground, dark studio background, show the reel's W.xray objects
  const xr = !!shot.xray; W.sky.visible = !xr; if (W.ground) W.ground.visible = !xr; (W.hideInXray || []).forEach(o => { o.userData._xh = xr; }); W.scene.background = xr ? (W._xbg ||= new THREE.Color(0x14171b)) : null; (W.xray || []).forEach(o => { o.visible = xr; });
  if (xr) { W.sun.intensity = 2.2; W.scene.environmentIntensity = 0.7; W.scene.fog = null; W.rain.count = 0; }
  // robot
  const rb = shot.robot; W.robot.visible = !!rb;
  if (rb) { const kk = rb.dur ? sm(pr(lt, rb.delay || 0, (rb.delay || 0) + rb.dur)) : 0; const a = rb.at, b = rb.to || rb.at; W.robot.position.set(lerp(a[0], b[0], kk), lerp(a[1] ?? 0, b[1] ?? 0, kk), lerp(a[2], b[2], kk)); W.robot.rotation.y = rb.ry ?? 0;
    let name = rb.anim || 'Idle', at = lt; for (const [ts, nm] of rb.seq || []) if (lt >= ts) { name = nm; at = lt - ts; }
    W.mixer.stopAllAction(); const act = W.ACT[name] || W.ACT.Idle; act.reset(); act.play(); W.mixer.setTime(Math.min(at, act.loop === THREE.LoopOnce ? act.getClip().duration - 0.01 : 1e6)); }
  W.robotCarry = rb?.carry;
}

// ---------- tags ----------
function tag(g, txt, kind, cx, cy, u, small) {
  const s = (0.6 + 0.4 * eo(u) + 0.08 * Math.sin(u * Math.PI)) * (small ? 0.68 : 1), fs = 50 * s;
  g.font = `900 ${fs}px Nunito`; const tw = g.measureText(txt).width, ck = kind === 'ok' ? fs * 1.05 : 0, pw = 30 * s, ph = 17 * s, w = tw + 2 * pw + ck, h = fs * 1.05 + 2 * ph;
  g.globalAlpha = u; const x = cx - w / 2, y = cy - h / 2;
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = kind === 'p' ? 'rgb(238,102,20)' : 'rgba(16,16,18,.93)'; g.beginPath(); g.roundRect(x, y, w, h, 12 * s); g.fill(); g.restore();
  g.lineWidth = 3; g.strokeStyle = kind === 'p' ? 'rgb(255,190,140)' : '#fff'; g.beginPath(); g.roundRect(x, y, w, h, 12 * s); g.stroke();
  g.fillStyle = kind === 'p' ? '#140a05' : '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left';
  if (ck) { g.font = `900 ${fs * 1.05}px Nunito`; g.fillText('✓', x + pw - 2, cy + 2); g.font = `900 ${fs}px Nunito`; }
  g.fillText(txt, x + pw + ck, cy + 2); g.globalAlpha = 1;
}

// ---------- reel registration ----------
export function reel(def, AS) {
  let C = null, SHOTS = null, TAGS = null;
  registerShot('main', {
    kind: '3d',
    init(kit) { C = context(); const R = kit.getRenderer(); const W = makeWorld(kit, R, def, AS); W.C = C; def.build(W, C); SHOTS = def.shots(C, W).map(s => ({ ...s }));
      TAGS = (def.labels || []).map(([w, l, txt, kind]) => { const t0 = C.Wt(w, l) - 0.1; return { t0, t1: Math.min(t0 + 2.6, C.L(l + 1) - 0.15), txt, kind }; });
      TAGS.forEach((a, i) => { a.row = TAGS.slice(0, i).some(b => b.t0 < a.t0 && a.t0 < b.t1 && b.row === 0) ? 1 : 0; }); return W; },
    draw(W, t) {
      const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1], lt = t - shot.t0, k = sm(pr(t, shot.t0, shot.t1));
      C.t = t; common(W, shot, t, lt, k, C); W.shot = shot; W.lt = lt; def.update(W, C, t);
    },
    overlay(g, t, info, W) {
      for (const a of TAGS) if (t >= a.t0 && t < a.t1) { let u = cl((t - a.t0) / 0.22); if (t > a.t1 - 0.2) u = Math.min(u, (a.t1 - t) / 0.2); tag(g, a.txt, a.kind, E.W / 2, 300 + a.row * 112, u); }
      const last = C.LS.length - 1, tb = C.Wt(def.pinWord || 'built', last);
      if (t > tb) (def.pins || []).forEach(([name, p], i) => { const ti = tb + 0.4 + i * 0.3; if (t < ti) return; const q = project(W.camera, p, E.W, E.H); if (!q.front || q.x < 90 || q.x > E.W - 90 || q.y < 420 || q.y > E.H - 160) return; tag(g, name, 'n', q.x, q.y - 46, cl((t - ti) / 0.22), true); });
    },
  });
}
// shot helper: sh(list)(t0, t1, opts)
export const shotList = () => { const S = []; const sh = (t0, t1, o) => S.push({ t0, t1, ...o }); sh.list = S; return sh; };
// reveal helpers: drop in from above, grow along y, pop scale
export const drop = (o, k, h = 2, y0 = 0) => { o.visible = k > 0.001; o.position.y = y0 + (1 - eo(k)) * h; };
export const pop = (o, k) => { o.visible = k > 0.001; o.scale.setScalar(Math.max(0.001, eo(k))); };
export const growY = (o, k) => { o.visible = k > 0.001; o.scale.y = Math.max(0.001, k); };
