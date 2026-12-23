// Rainwater harvesting reel — photoreal Three.js (PBR + HDRI IBL + GTAO + bloom + SMAA). One continuous 3D world,
// camera cuts per narration line. 1 unit = 1 m, Y up. House front faces +Z; the sun comes from +X+Z (matches the HDRI).
import { registerShot, E } from '/engine/core.js';
import { THREE, loadHDR, loadGLTF, loadSet, pbr, realStage, box, metreUV, noiseTex, noiseCanvas, normalFromHeight, canvasTexture, rngf, project, RoundedBoxGeometry } from '/engine/real3d.js';

const A = '/assets3d';
const [hdrSun, hdrCloud] = await Promise.all([loadHDR(`${A}/hdri/dry_meadow/dry_meadow_2k.hdr`), loadHDR(`${A}/hdri/farmland_overcast/farmland_overcast_2k.hdr`)]);
const T = {}; for (const k of ['dry_ground_01', 'dry_ground_rocks', 'clay_plaster', 'damaged_plaster', 'corrugated_iron_02', 'dirty_concrete', 'brown_planks_05', 'rusty_metal_02']) T[k] = await loadSet(`${A}/tex/${k}`);
const MOD = {}; for (const k of ['plastic_jerrycan', 'planter_box_01', 'barrel_03', 'rock_07', 'rock_09', 'shrub_03', 'shrub_04', 'wooden_bucket_02', 'painted_wooden_bench', 'ceramic_pot', 'dead_tree_trunk_02', 'nettle_plant'])
  MOD[k] = (await loadGLTF(`${A}/mod/${k}/${k}.gltf`)).scene;
const ROBOT = await loadGLTF(`${A}/RobotExpressive.glb`);

// ---------- timing ----------
const LS = E.lines.map(l => l.start), DUR = E.cfg.duration;
const Wt = (w, line, nth = 0) => { const h = E.words.filter(x => x.line === line && x.word.toLowerCase().replace(/[^a-z0-9-]/g, '').startsWith(w)); return (h[nth] || h[0] || { start: LS[line] }).start; };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), pr = (t, a, b) => cl((t - a) / (b - a)), sm = x => x * x * (3 - 2 * x), eo = x => 1 - (1 - x) ** 3, lerp = (a, b, k) => a + (b - a) * k;
const L = i => (i < LS.length ? LS[i] : DUR);

// ---------- layout ----------
const HX = 3, HZ = 2.25, EAVE = 2.72, RIDGE = 3.36, OVH = 0.42;           // house half-sizes, roof heights (mono-pitch, low at the front)
const roofY = z => lerp(RIDGE, EAVE, (z + HZ + OVH) / (2 * (HZ + OVH)));
const GUT = { y: EAVE - 0.07, z: HZ + OVH + 0.05, x0: -HX - 0.3, x1: HX + 0.25 };
const TANK = { x: 4.35, z: 1.55, r: 0.78, h: 1.72, base: 0.22 };
const TTOP = TANK.base + TANK.h;
const FF = { x: 3.55, z: 2.38, top: GUT.y - 0.42, bot: 0.62 };          // first-flush column
const TAP = { x: TANK.x, y: TANK.base + 0.22, z: TANK.z + TANK.r + 0.05 };
const FIL = { x: TANK.x + 0.42, y: 0.55, z: TANK.z + TANK.r + 0.18 };   // filter cartridge on a post
const GARDEN = { x: 7.6, z: 4.3 };
const OUT = [GUT.x1 - 0.12, GUT.y - 0.05, GUT.z];   // gutter outlet

registerShot('main', {
  kind: '3d',
  init(kit) {
    const R = kit.getRenderer(), W = R.domElement.width, H = R.domElement.height;
    const st = realStage(R, W, H, { hdrs: { sun: hdrSun, cloud: hdrCloud }, env: 'sun', skyHdr: hdrSun, sky: { height: 1.7, radius: 140 }, envIntensity: 0.85,
      sunDir: [0.770, 0.299, 0.563], sunIntensity: 3.2, exposure: 1.0, tone: 'agx', fov: 38, aoRadius: 0.5, aoIntensity: 1.0, bloom: 0.18, bloomThreshold: 2.2 });
    const { scene } = st; const add = (...o) => { o.forEach(x => scene.add(x)); return o[0]; };
    const rough = noiseTex({ seed: 3, lo: 0.25, hi: 0.75, contrast: 1.4, rep: [2, 2] }), grime = noiseTex({ seed: 9, lo: 0.55, hi: 1, contrast: 1.8, scale: 3 });

    // ---- ground: dusty yard that fades into the HDRI's dry meadow ----
    const yardFade = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const gr = g.createRadialGradient(256, 256, 120, 256, 256, 256); gr.addColorStop(0, '#fff'); gr.addColorStop(0.78, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
      return canvasTexture(c); })();
    const gGeo = new THREE.CircleGeometry(16, 96); gGeo.rotateX(-Math.PI / 2); gGeo.setAttribute('uv1', gGeo.attributes.uv.clone()); metreUV(gGeo); yardFade.channel = 1;
    const yardMat = pbr(T.dry_ground_rocks, { rep: 2.6, normal: 1.2, tint: '#efe3d2', antiTile: true }); yardMat.alphaMap = yardFade; yardMat.alphaHash = true;
    const yard = add(new THREE.Mesh(gGeo, yardMat)); yard.receiveShadow = true; yard.position.set(1.5, 0.002, 2.5); yard.renderOrder = -5;
    // compacted path to the far well (line 1)
    const pGeo = new THREE.PlaneGeometry(1.5, 60, 1, 60); pGeo.rotateX(-Math.PI / 2); pGeo.translate(0, 0, 30); pGeo.setAttribute('uv1', pGeo.attributes.uv.clone()); metreUV(pGeo);
    const pathFade = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, '#000'); gr.addColorStop(0.3, '#fff'); gr.addColorStop(0.7, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
      const gv = g.createLinearGradient(0, 0, 0, 512); gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(0.85, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gv; g.fillRect(0, 0, 64, 512); return canvasTexture(c); })();
    const pathMat = pbr(T.dry_ground_01, { rep: 4.0, tint: '#d9c8b0', antiTile: true }); pathFade.channel = 1; pathMat.alphaMap = pathFade; pathMat.alphaHash = true; pathMat.polygonOffset = true; pathMat.polygonOffsetFactor = -2;
    const path = add(new THREE.Mesh(pGeo, pathMat)); path.receiveShadow = true; path.position.set(-0.6, 0.006, 3.2); path.rotation.y = -0.22; path.renderOrder = -4;

    // ---- house ----
    const house = add(new THREE.Group());
    const plinth = box(2 * HX + 0.2, 0.3, 2 * HZ + 0.2, pbr(T.dirty_concrete, { rep: 1.5 }), 0.03); metreUV(plinth.geometry); plinth.position.y = 0.15; house.add(plinth);
    const wallM = pbr(T.clay_plaster, { rep: 2.2, tint: '#efe2cf', normal: 1.3 }); const wallM2 = pbr(T.damaged_plaster, { rep: 2.5, tint: '#e9dcc8' });
    const shapeMesh = (shape, m) => { const me = new THREE.Mesh(new THREE.ShapeGeometry(shape), m); me.castShadow = me.receiveShadow = true; return me; };
    const DOOR = { x: -1.1, w: 0.95, h: 2.05 }, WINS = [{ x: 1.15, y: 1.0, w: 1.15, h: 1.0 }, { x: -2.35, y: 1.05, w: 0.7, h: 0.85 }];
    { const s = new THREE.Shape(); s.moveTo(-HX, 0.3); s.lineTo(HX, 0.3); s.lineTo(HX, roofY(HZ)); s.lineTo(-HX, roofY(HZ)); s.closePath();
      const hd = new THREE.Path(); hd.moveTo(DOOR.x - DOOR.w / 2, 0.3); hd.lineTo(DOOR.x + DOOR.w / 2, 0.3); hd.lineTo(DOOR.x + DOOR.w / 2, 0.3 + DOOR.h); hd.lineTo(DOOR.x - DOOR.w / 2, 0.3 + DOOR.h); hd.closePath(); s.holes.push(hd);
      for (const w of WINS) { const p = new THREE.Path(); p.moveTo(w.x - w.w / 2, w.y); p.lineTo(w.x + w.w / 2, w.y); p.lineTo(w.x + w.w / 2, w.y + w.h); p.lineTo(w.x - w.w / 2, w.y + w.h); p.closePath(); s.holes.push(p); }
      const f = shapeMesh(s, wallM); f.position.z = HZ; house.add(f); }
    { const s = new THREE.Shape(); s.moveTo(-HX, 0.3); s.lineTo(HX, 0.3); s.lineTo(HX, roofY(-HZ)); s.lineTo(-HX, roofY(-HZ)); s.closePath(); const b = shapeMesh(s, wallM2); b.position.z = -HZ; b.rotation.y = Math.PI; house.add(b); }
    for (const sx of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(-HZ, 0.3); s.lineTo(HZ, 0.3); s.lineTo(HZ, roofY(HZ)); s.lineTo(-HZ, roofY(-HZ)); s.closePath(); const m = shapeMesh(s, sx > 0 ? wallM : wallM2); m.rotation.y = sx * Math.PI / 2; m.position.x = sx * HX; if (sx > 0) { m.scale.x = -1; m.material = m.material.clone(); m.material.side = THREE.DoubleSide; } house.add(m); }
    const inner = box(2 * HX - 0.3, 2.2, 2 * HZ - 0.3, new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 1 }), 0); inner.position.y = 1.45; house.add(inner);
    // reveals, sills, door, glass
    const wood = pbr(T.brown_planks_05, { rep: [1.2, 1.2], tint: '#9c7a5c' }), woodDark = pbr(T.brown_planks_05, { rep: [1.5, 1.5], tint: '#6e5240' });
    const doorM = box(DOOR.w - 0.04, DOOR.h - 0.02, 0.05, woodDark, 0.012); metreUV(doorM.geometry); doorM.position.set(DOOR.x, 0.3 + DOOR.h / 2, HZ - 0.06); house.add(doorM);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshStandardMaterial({ color: 0xb08a4a, metalness: 1, roughness: 0.35 })); knob.position.set(DOOR.x + 0.36, 1.3, HZ - 0.02); knob.castShadow = true; house.add(knob);
    const frameM = pbr(T.brown_planks_05, { rep: [2, 2], tint: '#d9d2c4', rough: 0.9 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x8a9aa0, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.55, envMapIntensity: 1.4, specularIntensity: 1 });
    for (const w of WINS) { const g = new THREE.Group(); g.position.set(w.x, w.y + w.h / 2, HZ);
      for (const [dx, dy, ww, hh] of [[0, w.h / 2, w.w + 0.12, 0.07], [0, -w.h / 2 - 0.02, w.w + 0.2, 0.07], [-w.w / 2, 0, 0.07, w.h], [w.w / 2, 0, 0.07, w.h], [0, 0, 0.04, w.h], [0, 0, w.w, 0.04]]) { const b = box(ww, hh, 0.12, frameM, 0.01); b.position.set(dx, dy, -0.02); g.add(b); }
      const sill = box(w.w + 0.25, 0.05, 0.2, pbr(T.dirty_concrete, { rep: 1 }), 0.012); sill.position.set(0, -w.h / 2 - 0.06, 0.06); g.add(sill);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(w.w, w.h), glass); gl.position.z = -0.05; g.add(gl); house.add(g); }
    const dframe = new THREE.Group(); for (const [dx, dy, ww, hh] of [[0, DOOR.h + 0.04, DOOR.w + 0.16, 0.08], [-DOOR.w / 2 - 0.04, DOOR.h / 2, 0.08, DOOR.h], [DOOR.w / 2 + 0.04, DOOR.h / 2, 0.08, DOOR.h]]) { const b = box(ww, hh, 0.12, frameM, 0.01); b.position.set(dx, dy, 0); dframe.add(b); }
    dframe.position.set(DOOR.x, 0.3, HZ); house.add(dframe);
    const step = box(1.3, 0.16, 0.5, pbr(T.dirty_concrete, { rep: 1 }), 0.025); metreUV(step.geometry); step.position.set(DOOR.x, 0.08, HZ + 0.35); house.add(step);

    // corrugated iron roof: real sine corrugation in the geometry + PBR rust/streak maps
    const roofLen = Math.hypot(2 * (HZ + OVH), RIDGE - EAVE), roofW = 2 * HX + 0.7, pitch = Math.atan2(RIDGE - EAVE, 2 * (HZ + OVH));
    const rg = new THREE.PlaneGeometry(roofW, roofLen, 560, 2); { const p = rg.attributes.position, uv = rg.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.011 * Math.sin(x / 0.076 * Math.PI * 2)); uv.setXY(i, (x + roofW / 2) / 1.8, (y + roofLen / 2) / 1.8); } rg.computeVertexNormals(); }
    const roofM = pbr(T.corrugated_iron_02, { rep: [1, 1], metal: 1, normal: 0.35, rough: 1.0, tint: '#c9c4bc', side: THREE.DoubleSide, env: 1.0 });
    const roof = new THREE.Mesh(rg, roofM); roof.castShadow = roof.receiveShadow = true; roof.rotation.x = -Math.PI / 2 + pitch; roof.position.set(0, (RIDGE + EAVE) / 2 + 0.05, 0); house.add(roof);
    // roof dust/bird-mess film that the first rain washes away (line 7)
    const dustT = (() => { const c = noiseCanvas(512, { seed: 33, scale: 14, octaves: 4, contrast: 1.3, lo: 0.15, hi: 0.85 }); const g = c.getContext('2d'); const r = rngf(5); g.fillStyle = 'rgba(245,240,230,0.9)'; for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3.5, 0, 7); g.fill(); } return canvasTexture(c, { rep: [3, 2] }); })();
    const dustM = new THREE.MeshStandardMaterial({ color: 0xa89274, roughness: 1, alphaMap: dustT, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    const dust = new THREE.Mesh(rg, dustM); dust.rotation.copy(roof.rotation); dust.position.copy(roof.position); dust.position.y += 0.004; dust.receiveShadow = true; house.add(dust);
    const fascia = box(roofW, 0.16, 0.04, wood, 0.008); fascia.position.set(0, EAVE - 0.03, HZ + OVH); house.add(fascia);
    for (let i = 0; i < 7; i++) { const raf = box(0.07, 0.12, 2 * (HZ + OVH), woodDark, 0.01); raf.position.set(-HX + i * HX / 3, (RIDGE + EAVE) / 2 - 0.06, 0); raf.rotation.x = pitch; house.add(raf); }

    // ---- gutter (half-round galvanised steel), brackets, leaf mesh ----
    const galv = new THREE.MeshPhysicalMaterial({ color: 0xb9bdc0, metalness: 1, roughness: 0.42, roughnessMap: rough, clearcoat: 0.0, envMapIntensity: 1.1, side: THREE.DoubleSide });
    const gutter = add(new THREE.Group()); gutter.position.set(GUT.x0, GUT.y, GUT.z);
    const gl = GUT.x1 - GUT.x0, gR = 0.075;
    const gg = new THREE.CylinderGeometry(gR, gR, gl, 40, 1, true, Math.PI, Math.PI); gg.rotateZ(Math.PI / 2); gg.translate(gl / 2, 0, 0);
    const gmesh = new THREE.Mesh(gg, galv); gmesh.castShadow = gmesh.receiveShadow = true; gutter.add(gmesh);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.006, 6, 12), galv); // bead along the front lip
    const bead = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, gl, 10), galv); bead.rotation.z = Math.PI / 2; bead.position.set(gl / 2, 0, gR); bead.castShadow = true; gutter.add(bead);
    for (const e of [0, gl]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(gR, 24, Math.PI, Math.PI), galv); cap.rotation.y = Math.PI / 2; cap.position.x = e; gutter.add(cap); }
    for (let x = 0.3; x < gl; x += 0.9) { const br = new THREE.Mesh(new THREE.TorusGeometry(gR + 0.006, 0.006, 6, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0x55585b, metalness: 1, roughness: 0.5 })); br.rotation.y = Math.PI / 2; br.rotation.z = Math.PI; br.position.x = x; br.castShadow = true; gutter.add(br); }
    const gWater = new THREE.Mesh(new THREE.PlaneGeometry(gl, 0.1), null); gWater.rotation.x = -Math.PI / 2; gWater.position.set(gl / 2, -0.045, 0); gutter.add(gWater);
    const meshT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let i = 0; i <= 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } return canvasTexture(c, { rep: [gl / 0.012, 0.17 / 0.012] }); })();
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(gl, 0.17), new THREE.MeshStandardMaterial({ color: 0x3a3d40, metalness: 0.9, roughness: 0.45, alphaMap: meshT, alphaTest: 0.4, side: THREE.DoubleSide }));
    screen.rotation.x = -Math.PI / 2; screen.position.set(gl / 2, 0.004, 0); screen.castShadow = true; gutter.add(screen);

    // ---- water materials ----
    const rip = normalFromHeight(noiseCanvas(256, { seed: 7, scale: 8, octaves: 4, contrast: 1.2 }), 5); rip.repeat.set(3, 3);
    const streak = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); const r = rngf(4); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 90; i++) { const x = r() * 64, w = 1 + r() * 4; const gr = g.createLinearGradient(0, 0, 0, 256); const a = 0.3 + r() * 0.7; gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(r(), 'rgba(255,255,255,0.15)'); gr.addColorStop(1, `rgba(255,255,255,${a})`); g.fillStyle = gr; g.fillRect(x, 0, w, 256); } return canvasTexture(c); })();
    const waterM = (col, op = 0.9) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color(col), roughness: 0.03, metalness: 0, transparent: true, opacity: op, normalMap: rip, normalScale: new THREE.Vector2(0.4, 0.4), envMapIntensity: 1.3, specularIntensity: 1, depthWrite: false });
    const streamM = () => { const n = rip.clone(); n.repeat.set(1, 5); n.needsUpdate = true; const a = streak.clone(); a.repeat.set(2, 2); a.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color: 0xdfe9ee, roughness: 0.05, transparent: true, opacity: 0.5, alphaMap: a, normalMap: n, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide }); };
    gWater.material = waterM('#7c6a52', 0.0);
    const stream = (r, len) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.25, len, 20, 1, true), streamM()); m.geometry.translate(0, -len / 2, 0); m.renderOrder = 5; return m; };

    // ---- PVC pipes ----
    const pvc = new THREE.MeshPhysicalMaterial({ color: 0x8e9196, roughness: 0.42, roughnessMap: rough, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 1.0 });
    const tube = (pts, r = 0.045, m = pvc) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.05); const me = new THREE.Mesh(new THREE.TubeGeometry(c, 96, r, 20, false), m); me.castShadow = me.receiveShadow = true; return me; };
    const ring = (p, r = 0.055, axis = 'y') => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.07, 24), pvc); me.position.set(...p); if (axis === 'x') me.rotation.z = Math.PI / 2; me.castShadow = true; return me; };
    const pipeDown = add(new THREE.Group()); pipeDown.add(tube([OUT, [OUT[0], 1.2, OUT[2]], [OUT[0], 0.45, OUT[2]], [OUT[0] + 0.02, 0.32, OUT[2] + 0.12], [OUT[0] + 0.03, 0.28, OUT[2] + 0.28]]), ring([OUT[0], 1.6, OUT[2]]), ring([OUT[0], 0.9, OUT[2]]));
    const sDown = stream(0.05, 0.3); sDown.position.set(OUT[0] + 0.03, 0.29, OUT[2] + 0.33); sDown.rotation.x = 0.35; pipeDown.add(sDown);
    const TEE = [FF.x, FF.top + 0.04, FF.z];
    const pipeTank = add(new THREE.Group());
    pipeTank.add(tube([OUT, [OUT[0], GUT.y - 0.32, OUT[2]], [OUT[0] + 0.12, FF.top + 0.1, OUT[2] - 0.08], TEE, [TEE[0] + 0.3, TEE[1] - 0.05, TEE[2] - 0.3], [TANK.x - 0.25, TTOP + 0.34, TANK.z + 0.38], [TANK.x - 0.12, TTOP + 0.26, TANK.z + 0.2], [TANK.x - 0.1, TTOP + 0.12, TANK.z + 0.16]]));
    const inletP = [TANK.x - 0.1, TTOP + 0.11, TANK.z + 0.16];
    const sTank = stream(0.04, 0.9); sTank.position.set(...inletP); pipeTank.add(sTank);
    // first-flush column: clear acrylic + dirty water rising inside + float ball + end cap
    const ffG = add(new THREE.Group());
    const acryl = new THREE.MeshPhysicalMaterial({ color: 0xe8eef0, roughness: 0.06, transparent: true, opacity: 0.16, envMapIntensity: 0.7, depthWrite: false, side: THREE.DoubleSide });
    const ffLen = FF.top - FF.bot; const ffTube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, ffLen, 32, 1, true), acryl); ffTube.position.set(FF.x, (FF.top + FF.bot) / 2, FF.z); ffTube.renderOrder = 6; ffG.add(ffTube);
    const ffWater = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 24), new THREE.MeshStandardMaterial({ color: 0x5b4228, roughness: 0.2, transparent: true, opacity: 0.92 })); ffWater.geometry.translate(0, 0.5, 0); ffWater.position.set(FF.x, FF.bot + 0.02, FF.z); ffG.add(ffWater);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.042, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xd9d4c8, roughness: 0.35, clearcoat: 0.5 })); ball.position.set(FF.x, FF.bot + 0.06, FF.z); ffG.add(ball);
    for (const y of [FF.top, FF.bot]) ffG.add(ring([FF.x, y, FF.z], 0.066)); { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 24), pvc); cap.position.set(FF.x, FF.bot - 0.04, FF.z); cap.castShadow = true; ffG.add(cap); }
    const clamp1 = box(0.05, 0.05, 0.25, galv, 0.01); clamp1.position.set(FF.x - 0.15, 1.4, FF.z - 0.1); ffG.add(clamp1);

    // ---- tank: ribbed lathe, light translucent plastic -> dark green sealed tank ----
    const prof = []; for (let i = 0; i <= 80; i++) { const y = i / 80 * TANK.h; const rib = 0.018 * Math.max(0, Math.cos((y / TANK.h) * Math.PI * 2 * 6)) ** 6; const bot = Math.min(1, y / 0.06), top = Math.min(1, (TANK.h - y) / 0.06); prof.push(new THREE.Vector2(TANK.r * (0.96 + 0.04 * Math.min(bot, top) ** 0.5) + rib, y)); }
    const tankM = new THREE.MeshPhysicalMaterial({ color: 0xe8e4da, roughness: 0.5, roughnessMap: rough, clearcoat: 0.15, sheen: 0.3, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 1, side: THREE.DoubleSide });
    const tank = add(new THREE.Group()); tank.position.set(TANK.x, TANK.base, TANK.z);
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), tankM); body.castShadow = body.receiveShadow = true; tank.add(body);
    const botD = new THREE.Mesh(new THREE.CircleGeometry(TANK.r, 48), tankM); botD.rotation.x = -Math.PI / 2; botD.position.y = 0.01; tank.add(botD);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(TANK.r - 0.01, 0.025, 12, 72), tankM); rim.rotation.x = Math.PI / 2; rim.position.y = TANK.h; rim.castShadow = true; tank.add(rim);
    const tWater = new THREE.Mesh(new THREE.CircleGeometry(TANK.r - 0.035, 64), waterM('#6a5032', 0.96)); tWater.rotation.x = -Math.PI / 2; tank.add(tWater);
    const lidProf = []; for (let i = 0; i <= 24; i++) { const a = i / 24; lidProf.push(new THREE.Vector2(TANK.r * 1.01 * Math.cos(a * Math.PI / 2) ** 0.6, 0.16 * Math.sin(a * Math.PI / 2))); }
    const lid = new THREE.Group(); const lidM = new THREE.MeshPhysicalMaterial({ color: 0x2d4630, roughness: 0.45, roughnessMap: rough, clearcoat: 0.2, envMapIntensity: 1 });
    const dome = new THREE.Mesh(new THREE.LatheGeometry(lidProf.reverse(), 72), lidM); dome.castShadow = dome.receiveShadow = true; lid.add(dome);
    const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.08, 48), lidM); hatch.position.y = 0.17; hatch.castShadow = true; lid.add(hatch);
    for (let k = 0; k < 16; k++) { const g = box(0.02, 0.06, 0.05, lidM, 0.005); const a = k / 16 * Math.PI * 2; g.position.set(Math.cos(a) * 0.225, 0.17, Math.sin(a) * 0.225); g.rotation.y = -a; lid.add(g); }
    lid.position.y = TANK.h; tank.add(lid);
    const padM = pbr(T.dirty_concrete, { rep: 1.2 }); const pad = new THREE.Mesh(new THREE.CylinderGeometry(TANK.r + 0.18, TANK.r + 0.22, TANK.base, 64), padM); metreUV(pad.geometry); pad.position.set(TANK.x, TANK.base / 2, TANK.z); pad.castShadow = pad.receiveShadow = true; add(pad);
    const overSheet = new THREE.Mesh(new THREE.CylinderGeometry(TANK.r + 0.03, TANK.r + 0.05, TANK.h, 64, 1, true, -0.9, 1.8), streamM()); overSheet.geometry.translate(0, TANK.h / 2, 0); overSheet.renderOrder = 6; tank.add(overSheet);
    // overflow pipe -> garden
    const OVP = [TANK.x + TANK.r * 0.7, TTOP - 0.18, TANK.z + TANK.r * 0.7];
    const overflow = add(new THREE.Group()); overflow.add(tube([[TANK.x + TANK.r * 0.6, TTOP - 0.18, TANK.z + TANK.r * 0.6], OVP, [OVP[0] + 0.5, OVP[1] - 0.25, OVP[2] + 0.5], [GARDEN.x - 1.3, 0.55, GARDEN.z - 1.0], [GARDEN.x - 0.9, 0.42, GARDEN.z - 0.7]], 0.04));
    const sOver = stream(0.035, 0.4); sOver.position.set(GARDEN.x - 0.85, 0.42, GARDEN.z - 0.67); sOver.rotation.x = 0.5; overflow.add(sOver);
    // tap + filter cartridge + jug
    const brass = new THREE.MeshPhysicalMaterial({ color: 0xc9a25a, metalness: 1, roughness: 0.28, roughnessMap: rough, envMapIntensity: 1.3 });
    const tapG = add(new THREE.Group()); tapG.position.set(TAP.x, TAP.y, TAP.z);
    { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 20), brass); a.rotation.x = Math.PI / 2; tapG.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.09, 20), brass); b.position.set(0, -0.05, 0.06); tapG.add(b);
      const h = box(0.11, 0.015, 0.025, brass, 0.006); h.position.set(0, 0.04, 0.03); tapG.add(h); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 8), brass); s.position.set(0, 0.022, 0.03); tapG.add(s); tapG.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
    const post = box(0.09, 1.0, 0.09, wood, 0.01); post.position.set(FIL.x + 0.12, 0.5, FIL.z - 0.02); tapG.parent.add(post);
    const filt = add(new THREE.Group()); filt.position.set(FIL.x, FIL.y, FIL.z);
    { const hous = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.3, 32), new THREE.MeshPhysicalMaterial({ color: 0xf1f1ee, roughness: 0.3, clearcoat: 0.4 })); hous.position.y = 0.0; filt.add(hous);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 32), new THREE.MeshPhysicalMaterial({ color: 0x2a6fb5, roughness: 0.3, clearcoat: 0.6 })); head.position.y = 0.18; filt.add(head);
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 12), brass); sp.rotation.z = Math.PI / 2; sp.position.set(-0.08, 0.18, 0); filt.add(sp);
      const sp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.09, 12), brass); sp2.position.set(0.0, -0.19, 0.0); filt.add(sp2); filt.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); }
    const hose = tube([[TAP.x, TAP.y - 0.08, TAP.z + 0.06], [TAP.x + 0.08, TAP.y - 0.2, TAP.z + 0.1], [FIL.x - 0.18, FIL.y + 0.18, FIL.z], [FIL.x - 0.08, FIL.y + 0.18, FIL.z]], 0.012, new THREE.MeshPhysicalMaterial({ color: 0x1d1d1f, roughness: 0.6 })); filt.parent.add(hose);
    const jug = MOD.ceramic_pot.clone(); jug.position.set(FIL.x, 0.0, FIL.z); jug.scale.setScalar(0.6); add(jug);
    const sTap = stream(0.008, 0.3); sTap.position.set(FIL.x, FIL.y - 0.23, FIL.z); add(sTap);

    // ---- puddle ----
    const pudA = (() => { const c = noiseCanvas(256, { seed: 44, scale: 3, contrast: 1.5 }); const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const d = g.getImageData(0, 0, 256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = d.data[i] > 95 ? 255 : d.data[i] * 2.6; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; } g.putImageData(d, 0, 0); return canvasTexture(c); })();
    const pud = new THREE.Mesh(new THREE.CircleGeometry(1, 64), waterM('#2a2b28', 0.9)); pud.material.alphaMap = pudA; pud.material.roughness = 0.02; pud.rotation.x = -Math.PI / 2; pud.position.set(3.0, 0.012, 3.4); pud.renderOrder = 3; add(pud);
    const drip = new THREE.Mesh(new THREE.CircleGeometry(1, 48), waterM('#4b4a44', 0.85)); drip.rotation.x = -Math.PI / 2; drip.position.set(OUT[0] + 0.05, 0.011, OUT[2] + 0.5); add(drip);

    // ---- props (Poly Haven scans) ----
    const place = (k, x, z, s = 1, ry = 0, y = 0) => { const o = MOD[k].clone(); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = ry; add(o); return o; };
    const cans = [place('plastic_jerrycan', -0.15, HZ + 0.45, 1, 0.3), place('plastic_jerrycan', 0.25, HZ + 0.38, 1, -0.2), place('plastic_jerrycan', 0.05, HZ + 0.8, 1, 1.4)];
    place('wooden_bucket_02', -2.0, HZ + 0.5, 1, 0.5); place('painted_wooden_bench', -2.4, HZ + 0.5, 1, 0); place('barrel_03', -HX - 0.6, -0.8, 1, 0.4);
    place('rock_07', -6.5, 5.5, 1.2, 0.3); place('rock_09', 9.5, -2.5, 1.4, 1.2); place('rock_07', 3.0, 9.0, 0.7, 2.2); place('rock_09', -4.0, -4.5, 0.9, 0.2);
    place('shrub_03', -5.2, 1.0, 1.3, 0.2); place('shrub_04', 7.5, -1.8, 1.1, 1.0); place('shrub_03', -7.5, -3.0, 1.6, 2.0); place('shrub_04', 10.0, 4.0, 1.2, 0.5);
    place('dead_tree_trunk_02', -9.5, 2.5, 1.0, 1.1);
    place('planter_box_01', GARDEN.x, GARDEN.z, 1.3, 0.6); place('planter_box_01', GARDEN.x + 0.9, GARDEN.z - 0.9, 1.3, 0.6); place('nettle_plant', GARDEN.x + 0.3, GARDEN.z + 0.7, 1.4, 0.3); place('nettle_plant', GARDEN.x - 0.5, GARDEN.z + 0.3, 1.1, 1.3); place('shrub_03', GARDEN.x + 1.6, GARDEN.z + 0.2, 0.8, 0.3);
    const gF = yardFade.clone(); gF.channel = 0; gF.needsUpdate = true; const gM = pbr(T.dry_ground_01, { rep: 2.5, tint: '#93795c', antiTile: true }); gM.alphaMap = gF; gM.alphaHash = true; gM.polygonOffset = true; gM.polygonOffsetFactor = -2;
    const garden = new THREE.Mesh(new THREE.CircleGeometry(1.8, 48), gM); garden.rotation.x = -Math.PI / 2; garden.position.set(GARDEN.x + 0.3, 0.008, GARDEN.z); garden.receiveShadow = true; add(garden);

    // ---- leaves (gutter + floating in the tank), mosquitoes, rain ----
    const leafT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); g.rotate(0.6); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 54, 22, 0, 0, 7); g.fill(); g.strokeStyle = '#999'; g.lineWidth = 3; g.beginPath(); g.moveTo(-54, 0); g.lineTo(54, 0); g.stroke(); return canvasTexture(c, { srgb: true }); })();
    const leafM = new THREE.MeshStandardMaterial({ map: leafT, alphaTest: 0.5, roughness: 0.8, side: THREE.DoubleSide, vertexColors: false });
    const leaves = (n, seed, spread, y) => { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.09), leafM, n); const r = rngf(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); im.userData.base = [];
      for (let i = 0; i < n; i++) { const p = spread(r); im.userData.base.push([p, r() * 6.28, r()]); q.setFromEuler(new THREE.Euler(-Math.PI / 2 + (r() - 0.5) * 0.4, r() * 6.28, 0, 'YXZ')); m4.compose(new THREE.Vector3(p[0], y, p[1]), q, new THREE.Vector3(1, 1, 1).multiplyScalar(0.7 + r() * 0.6)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.07 + r() * 0.05, 0.55, 0.22 + r() * 0.15)); }
      im.castShadow = true; return im; };
    const tLeaves = leaves(46, 11, r => { const a = r() * 6.28, d = Math.sqrt(r()) * (TANK.r - 0.1); return [Math.cos(a) * d, Math.sin(a) * d]; }, 0); tank.add(tLeaves);
    const gLeaves = leaves(70, 12, r => [r() * gl, (r() - 0.5) * 0.12], 0.012); gutter.add(gLeaves);
    const mosq = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 6, 4), new THREE.MeshBasicMaterial({ color: 0x111111 }), 40); mosq.userData.seed = Array.from({ length: 40 }, (_, i) => { const r = rngf(100 + i); return [r() * 6.28, r() * 0.6, 0.2 + r() * 0.5, r() * 6.28, 0.5 + r()]; }); tank.add(mosq);
    const NR = 4200, rainM = new THREE.MeshBasicMaterial({ color: 0xcfd6dd, transparent: true, opacity: 0.32, depthWrite: false });
    const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.42, 0.006), rainM, NR); rain.frustumCulled = false; rain.userData.b = Array.from({ length: NR }, (_, i) => { const r = rngf(500 + i * 7); return [r() * 22 - 11, r() * 12, r() * 22 - 11, 7 + r() * 3]; }); add(rain);
    const eaveDrops = new THREE.InstancedMesh(new THREE.BoxGeometry(0.005, 0.26, 0.005), new THREE.MeshPhysicalMaterial({ color: 0xe6eef2, roughness: 0.05, transparent: true, opacity: 0.35, envMapIntensity: 1.2, depthWrite: false }), 260); eaveDrops.frustumCulled = false;
    eaveDrops.userData.b = Array.from({ length: 260 }, (_, i) => { const r = rngf(900 + i); return [-HX - 0.3 + r() * (2 * HX + 0.6), r(), 5 + r() * 3, r() * 0.12]; }); add(eaveDrops);
    const sheetRoof = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX + 0.6, EAVE), streamM()); sheetRoof.position.set(0, EAVE / 2, HZ + OVH + 0.04); sheetRoof.renderOrder = 6; add(sheetRoof); // curtain of runoff (line 2)

    // ---- robot host ----
    const robot = ROBOT.scene; { const bb = new THREE.Box3().setFromObject(robot); const s = 1.25 / (bb.max.y - bb.min.y); robot.scale.setScalar(s); }
    robot.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; const m = o.material; if (m) { m.roughness = Math.min(m.roughness ?? 0.5, 0.5); m.metalness = 0.15; m.envMapIntensity = 1.1; } } }); add(robot);
    const mixer = new THREE.AnimationMixer(robot), ACT = {}; for (const c of ROBOT.animations) { ACT[c.name] = mixer.clipAction(c); }
    for (const k of ['Wave', 'Yes', 'No', 'ThumbsUp', 'Jump', 'Punch']) if (ACT[k]) { ACT[k].setLoop(THREE.LoopOnce); ACT[k].clampWhenFinished = true; }
    let hand = null; robot.traverse(o => { if (!hand && o.isBone && /hand/i.test(o.name) && /r/i.test(o.name.replace(/hand/i, ''))) hand = o; });
    const carry = MOD.plastic_jerrycan.clone(); carry.scale.setScalar(0.85); if (hand) { hand.add(carry); carry.scale.multiplyScalar(1 / robot.scale.x); carry.position.set(0, -0.2 / robot.scale.x, 0); }

    return { ...st, R, W, H, gutter, gWater, screen, gLeaves, pipeDown, pipeTank, sDown, sTank, ffG, ffWater, ball, tank, tankM, tWater, tLeaves, mosq, lid, overSheet, overflow, sOver, tapG, filt, hose, post, jug, sTap, pud, drip, rain, eaveDrops, sheetRoof, dustM, robot, mixer, ACT, carry, cans, gl };
  },

  draw(S, t) {
    const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1], lt = t - shot.t0, k = sm(pr(t, shot.t0, shot.t1));
    const c = S.camera, P = (a, b) => (b ? [0, 1, 2].map(i => lerp(a[i], b[i], k)) : a);
    c.position.set(...P(shot.cam, shot.cam2)); c.lookAt(...P(shot.look, shot.look2)); c.fov = shot.fov || 38; c.updateProjectionMatrix();
    S.focusShadow(shot.focus || shot.look, shot.shadow || 7);
    // weather
    const wx = shot.wx || 'sun', storm = wx === 'storm', wet = wx !== 'sun';
    S.scene.environment = S.envs[wet ? 'cloud' : 'sun']; S.scene.environmentIntensity = storm ? 0.55 : wet ? 0.8 : 0.85;
    S.sun.intensity = storm ? 0.0 : wet ? 0.25 : 3.2; S.sky.material.color.setScalar(storm ? 0.32 : wet ? 0.55 : 1.0);
    S.scene.fog = wet ? new THREE.FogExp2(storm ? 0x6a7078 : 0x9aa1a8, storm ? 0.035 : 0.018) : null;
    const rainK = storm ? 1 : wx === 'rain' ? 0.65 : wx === 'drizzle' ? 0.3 : 0;
    S.rain.count = Math.round(S.rain.userData.b.length * rainK);
    if (rainK > 0) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, 0, 0.06)), sc = new THREE.Vector3(1, 1, 1), ctr = new THREE.Vector3(...P(shot.look, shot.look2));
      S.rain.userData.b.forEach(([x, y, z, v], i) => { if (i >= S.rain.count) return; const yy = ((y - v * t) % 12 + 12) % 12; m4.compose(new THREE.Vector3(ctr.x + x, yy - 1, ctr.z + z), q, sc); S.rain.setMatrixAt(i, m4); }); S.rain.instanceMatrix.needsUpdate = true; }
    // runoff off the bare eave (before the gutter exists) — line 2
    const gutK = sm(pr(t, Wt('fixes', 3) + 0.2, Wt('roof', 3) + 0.4));
    const runoff = wet && gutK < 0.99;
    S.eaveDrops.visible = runoff; S.sheetRoof.visible = false;
    if (runoff) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1); S.eaveDrops.userData.b.forEach(([x, ph, v, dz], i) => { const f = ((ph + t * v / EAVE) % 1); sc.set(1, 0.5 + 1.5 * f, 1); m4.compose(new THREE.Vector3(x, EAVE - f * EAVE, HZ + OVH + 0.04 + dz + f * f * 0.2), q, sc); S.eaveDrops.setMatrixAt(i, m4); }); S.eaveDrops.instanceMatrix.needsUpdate = true;
      S.sheetRoof.material.alphaMap.offset.y = t * 2.2; S.sheetRoof.material.normalMap.offset.y = t * 2.2; S.sheetRoof.material.opacity = 0.45; }
    // gutter reveal (slides in from the right end) + screen
    S.gutter.visible = gutK > 0.001; S.gutter.scale.x = Math.max(0.001, gutK); S.gutter.position.x = GUT.x0 + (1 - gutK) * S.gl;
    const scrK = sm(pr(t, Wt('mesh', 6) - 0.3, Wt('mesh', 6) + 1.4)); S.screen.visible = scrK > 0.001; S.screen.scale.x = Math.max(0.001, scrK); S.screen.position.x = S.gl / 2 * scrK + (1 - scrK) * S.gl;
    S.gLeaves.visible = t > LS[6] && t < LS[7] + 0.5; S.gLeaves.position.y = 0.012 + (1 - sm(pr(t, LS[6] + 1.5, LS[6] + 3))) * 0.4;
    const flowing = wet && t > LS[4] - 0.2;
    const dirty = t < Wt('clean', 8);
    S.gWater.material.opacity = flowing && gutK > 0.9 ? 0.85 : 0; S.gWater.material.color.set(t > LS[7] && dirty ? '#6e5332' : '#8a8475'); S.gWater.material.normalMap.offset.x = -t * 0.6;
    // pipes
    const tankK = eo(pr(t, Wt('tank', 5) - 0.6, Wt('tank', 5) + 0.5));
    S.pipeDown.visible = t >= LS[4] && t < Wt('tank', 5); S.sDown.visible = flowing;
    S.pipeTank.visible = t >= Wt('tank', 5) + 0.5; S.sTank.visible = flowing && t < LS[10];
    const sAnim = (m, v = 3) => { m.material.alphaMap.offset.y = t * v; m.material.normalMap.offset.y = t * v; };
    [S.sDown, S.sTank, S.overSheet, S.sOver, S.sTap].forEach(m => sAnim(m));
    const dirtCol = '#a48a66', cleanCol = '#dfe9ee'; S.sTank.material.color.set(t > LS[7] && t < Wt('clean', 8) ? dirtCol : t < Wt('mesh', 6) ? '#bba68a' : cleanCol); S.sDown.material.color.set('#c2b19a');
    S.drip.visible = t >= LS[4] && t < Wt('tank', 5) + 0.3; S.drip.scale.setScalar(0.15 + 0.6 * pr(t, LS[4] + 1, Wt('tank', 5))); S.drip.material.normalMap.offset.set(t * 0.1, t * 0.13);
    // first flush
    const ffK = eo(pr(t, LS[8] - 0.2, LS[8] + 0.6)); S.ffG.visible = ffK > 0.001; S.ffG.scale.setScalar(1); S.ffG.position.y = (1 - ffK) * 0.6;
    const fill = sm(pr(t, Wt('fills', 8), Wt('first', 8, 1) + 0.3)); S.ffWater.scale.y = Math.max(0.001, fill * (FF.top - FF.bot - 0.08)); S.ball.position.y = FF.bot + 0.06 + fill * (FF.top - FF.bot - 0.16);
    // tank
    S.tank.visible = t > Wt('tank', 5) - 0.6; S.tank.position.y = TANK.base + (1 - tankK) * 3.2;
    const lvl = 0.05 + 0.55 * sm(pr(t, Wt('pours', 5), LS[6])) + 0.25 * sm(pr(t, LS[8], LS[9])) + 0.14 * sm(pr(t, LS[11], Wt('overflows', 11)));
    S.tWater.visible = t > Wt('pours', 5) - 0.2; S.tWater.position.y = lvl * TANK.h;
    const wc = new THREE.Color('#5e4530'); if (t > Wt('clean', 8)) wc.lerp(new THREE.Color('#33505a'), sm(pr(t, Wt('clean', 8), Wt('clean', 8) + 1.6))); if (t > LS[9]) wc.lerp(new THREE.Color('#3f5a24'), sm(pr(t, Wt('algae', 9) - 0.6, Wt('algae', 9) + 1.2)));
    S.tWater.material.color.copy(wc); S.tWater.material.normalMap.offset.set(t * 0.05, t * 0.07);
    S.tLeaves.visible = t > Wt('brown', 5) - 0.3 && t < LS[7]; if (S.tLeaves.visible) { S.tLeaves.position.y = S.tWater.position.y + 0.004; S.tLeaves.rotation.y = t * 0.05; }
    const mk = t > Wt('mosquitoes', 9) - 0.4 && t < Wt('lid', 10) + 0.8; S.mosq.visible = mk;
    if (mk) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1); S.mosq.userData.seed.forEach(([a, d, h, ph, sp], i) => { const aa = a + t * sp * 0.7; m4.compose(new THREE.Vector3(Math.cos(aa) * d + 0.05 * Math.sin(t * 9 + ph), TANK.h + h * 0.6 + 0.05 * Math.sin(t * 7 + ph), Math.sin(aa) * d), q, sc); S.mosq.setMatrixAt(i, m4); }); S.mosq.instanceMatrix.needsUpdate = true; }
    const lidK = eo(pr(t, Wt('lid', 10) - 0.4, Wt('lid', 10) + 0.7)); S.lid.visible = t > Wt('lid', 10) - 0.4; S.lid.position.y = TANK.h + (1 - lidK) * 1.6; S.lid.rotation.y = (1 - lidK) * 0.6;
    const dk = sm(pr(t, Wt('dark', 10) - 0.2, Wt('dark', 10) + 1.0)); S.tankM.color.set('#e8e4da').lerp(new THREE.Color('#2d4630'), dk); S.tankM.sheen = 0.3 * (1 - dk); S.tankM.roughness = lerp(0.5, 0.45, dk);
    // storm, overflow, puddle, garden pipe
    const ovK = pr(t, Wt('overflows', 11) - 0.2, Wt('overflows', 11) + 0.6); const ovPipe = t > Wt('overflow', 12) - 0.2;
    S.overSheet.visible = ovK > 0 && !ovPipe; S.overSheet.material.opacity = 0.7 * ovK;
    const pudK = sm(pr(t, Wt('overflows', 11), Wt('floods', 11) + 0.8)) * (1 - 0.75 * sm(pr(t, LS[12] + 0.5, LS[13])));
    S.pud.visible = pudK > 0.01 && t < LS[13]; S.pud.scale.set(0.3 + 3.2 * pudK, 0.3 + 2.4 * pudK, 1); S.pud.material.normalMap.offset.set(t * 0.12, t * 0.09); S.pud.material.normalScale.setScalar(storm ? 1.2 : 0.3);
    const opK = eo(pr(t, Wt('overflow', 12) - 0.3, Wt('overflow', 12) + 0.6)); S.overflow.visible = opK > 0.001; S.overflow.position.y = (1 - opK) * 1.5; S.sOver.visible = t > Wt('overflow', 12) + 0.5 && t < LS[13];
    // tap + filter
    const tpK = eo(pr(t, Wt('tap', 13) - 0.3, Wt('tap', 13) + 0.4)), flK = eo(pr(t, Wt('filter', 13) - 0.3, Wt('filter', 13) + 0.4));
    S.tapG.visible = tpK > 0.001; S.tapG.scale.setScalar(Math.max(0.001, tpK)); [S.filt, S.hose, S.post].forEach(o => { o.visible = flK > 0.001; }); S.filt.scale.setScalar(Math.max(0.001, flK));
    S.jug.visible = t > LS[13]; S.sTap.visible = t > Wt('drinking', 13) - 0.6 && t < LS[15];
    // roof dust washes away with the first rain
    S.dustM.opacity = 0.55 * (1 - sm(pr(t, Wt('washes', 7), Wt('roof', 7) + 1.2)));
    // robot
    const rb = shot.robot; S.robot.visible = !!rb;
    if (rb) { const kk = rb.dur ? sm(pr(lt, rb.delay || 0, (rb.delay || 0) + rb.dur)) : 0; const a = rb.at, b = rb.to || rb.at; S.robot.position.set(lerp(a[0], b[0], kk), a[1] ?? 0, lerp(a[2], b[2], kk)); S.robot.rotation.y = rb.ry ?? 0;
      let name = rb.anim, at = lt; for (const [ts, nm] of rb.seq || []) if (lt >= ts) { name = nm; at = lt - ts; }
      S.mixer.stopAllAction(); const act = S.ACT[name] || S.ACT.Idle; act.reset(); act.play(); S.mixer.setTime(Math.min(at, act.loop === THREE.LoopOnce ? act.getClip().duration - 0.01 : 1e6));
      S.carry.visible = !!rb.carry; }
    S.cans[0].visible = !(rb && rb.carry);
    S._shot = shot;
  },
  overlay(g, t, info, S) { drawTags(g, t, S); },
});

// ---------- camera shots (one world, cuts on the narration) ----------
const SHOTS = [];
const sh = (t0, t1, o) => SHOTS.push({ t0, t1, ...o });
{
  const l = L;
  sh(0, l(1), { cam: [-9.5, 2.6, 14.5], cam2: [-7.2, 2.1, 10.8], look: [0.6, 1.5, 0.5], look2: [0.9, 1.5, 0.6], fov: 40, shadow: 10, focus: [1, 0, 1], robot: { at: [-1.1, 0, HZ + 0.9], ry: 0.2, anim: 'Idle' } });
  sh(l(1), l(2), { cam: [0.4, 1.45, 3.4], cam2: [0.2, 1.5, 4.2], look: [-1.3, 0.85, 14], look2: [-1.6, 0.8, 16], fov: 38, shadow: 8, focus: [-0.8, 0, 8.5], robot: { at: [-0.2, 0, 5.6], to: [-1.4, 0, 11.0], dur: 4.4, ry: -0.2, anim: 'Walking', carry: true } });
  sh(l(2), Wt('away', 2) - 0.4, { wx: 'rain', cam: [-3.6, 1.0, 8.6], cam2: [-3.0, 1.05, 7.6], look: [0.2, 2.2, 2.6], fov: 40, shadow: 8 });
  sh(Wt('away', 2) - 0.4, l(3), { wx: 'rain', cam: [2.2, 0.55, 4.4], look: [0.6, 1.4, 2.7], look2: [0.4, 0.9, 2.8], fov: 46, shadow: 5 });
  sh(l(3), Wt('fixes', 3), { cam: [3.2, 1.3, 6.4], look: [0.8, 1.0, 3.4], fov: 38, shadow: 5, robot: { at: [0.9, 0, HZ + 1.25], ry: 0.5, anim: 'Idle', seq: [[0.6, 'ThumbsUp']] } });
  sh(Wt('fixes', 3), l(4), { cam: [4.9, 2.2, 6.6], cam2: [4.4, 2.35, 5.9], look: [0.6, 2.5, GUT.z], fov: 36, shadow: 6, focus: [1, 2, 2.5], robot: { at: [1.6, 0, HZ + 1.2], ry: Math.PI + 0.3, anim: 'Yes' } });
  sh(l(4), Wt('pipe', 4), { wx: 'rain', cam: [GUT.x1 + 0.9, GUT.y + 0.55, GUT.z + 0.9], look: [GUT.x1 - 2.5, GUT.y - 0.15, GUT.z], fov: 42, shadow: 4, focus: [2, 2.6, 2.7] });
  sh(Wt('pipe', 4), l(5), { wx: 'rain', cam: [5.0, 1.7, 5.5], cam2: [4.8, 1.2, 5.2], look: [OUT[0], 1.2, OUT[2]], look2: [OUT[0], 0.5, OUT[2]], fov: 40, shadow: 5 });
  sh(l(5), Wt('pours', 5) - 0.3, { wx: 'rain', cam: [7.4, 2.3, 6.2], look: [TANK.x - 0.5, 1.3, TANK.z], fov: 40, shadow: 6, focus: [TANK.x, 0, TANK.z] });
  sh(Wt('pours', 5) - 0.3, l(6), { wx: 'rain', cam: [TANK.x + 0.55, TTOP + 1.25, TANK.z + 1.25], cam2: [TANK.x + 0.4, TTOP + 1.0, TANK.z + 1.0], look: [TANK.x, TANK.base + 0.9, TANK.z], fov: 42, shadow: 3, focus: [TANK.x, 1.5, TANK.z] });
  sh(l(6), l(7), { cam: [1.3, GUT.y + 0.6, GUT.z + 0.55], cam2: [0.7, GUT.y + 0.55, GUT.z + 0.5], look: [-0.5, GUT.y - 0.06, GUT.z - 0.02], fov: 40, shadow: 3, focus: [0, 2.6, GUT.z] });
  sh(l(7), l(8), { wx: 'drizzle', cam: [-2.8, RIDGE + 2.2, 6.4], cam2: [-1.8, RIDGE + 1.6, 5.6], look: [0.6, roofY(0.5), 0.5], fov: 40, shadow: 6, focus: [0, 3, 0.5] });
  sh(l(8), Wt('then', 8), { wx: 'rain', cam: [5.0, 1.55, 4.5], cam2: [4.7, 1.7, 4.1], look: [FF.x, 1.25, FF.z], look2: [FF.x, 1.6, FF.z], fov: 38, shadow: 3, focus: [FF.x, 1.2, FF.z] });
  sh(Wt('then', 8), l(9), { wx: 'rain', cam: [TANK.x + 0.6, TTOP + 1.2, TANK.z + 1.3], look: [TANK.x - 0.05, TANK.base + 1.0, TANK.z], fov: 40, shadow: 3, focus: [TANK.x, 1.5, TANK.z] });
  sh(l(9), l(10), { cam: [TANK.x + 0.75, TTOP + 0.85, TANK.z + 1.05], cam2: [TANK.x + 0.6, TTOP + 0.7, TANK.z + 0.9], look: [TANK.x, TANK.base + 1.2, TANK.z], fov: 40, shadow: 3, focus: [TANK.x, 1.6, TANK.z] });
  sh(l(10), l(11), { cam: [8.2, 2.1, 5.6], cam2: [7.6, 2.0, 5.0], look: [TANK.x, 1.2, TANK.z], fov: 36, shadow: 4, focus: [TANK.x, 1, TANK.z] });
  sh(l(11), l(12), { wx: 'storm', cam: [9.0, 1.7, 8.2], cam2: [8.4, 1.5, 7.4], look: [3.2, 0.8, 2.0], fov: 42, shadow: 7, focus: [3.5, 0, 2.5] });
  sh(l(12), l(13), { wx: 'rain', cam: [10.6, 2.0, 1.0], cam2: [10.2, 1.9, 1.8], look: [6.2, 0.6, 3.2], fov: 42, shadow: 5, focus: [6.2, 0, 3.2] });
  sh(l(13), l(14), { cam: [FIL.x + 0.55, 0.85, FIL.z + 1.55], cam2: [FIL.x + 0.4, 0.8, FIL.z + 1.3], look: [FIL.x - 0.12, 0.45, TAP.z + 0.08], fov: 40, shadow: 2.5, focus: [TANK.x + 0.2, 0.4, TAP.z], robot: { at: [FIL.x + 0.95, 0, FIL.z + 0.2], ry: -Math.PI / 2 - 0.3, anim: 'Idle' } });
  sh(l(14), l(15), { cam: [12.5, 6.0, 14.5], cam2: [14.5, 7.6, 17.0], look: [1.6, 1.4, 0.8], fov: 38, shadow: 10, focus: [1.5, 0, 1.5], robot: { at: [3.0, 0, 3.8], ry: 0.7, anim: 'Idle' } });
  sh(l(15), l(16), { cam: [6.6, 1.35, 6.4], cam2: [6.3, 1.4, 5.9], look: [3.4, 0.95, 2.6], fov: 38, shadow: 4, focus: [3.5, 0, 3], robot: { at: [3.3, 0, 3.6], ry: 0.75, anim: 'Wave' } });
  sh(l(16), DUR + 1, { cam: [9.5, 2.6, 9.0], cam2: [5.5, 6.4, 12.5], look: [2.2, 1.4, 1.2], look2: [2.0, 1.3, 1.0], fov: 40, shadow: 9, focus: [2, 0, 1.5], robot: { at: [3.3, 0, 3.6], ry: 0.75, anim: 'Idle', seq: [[1.2, 'ThumbsUp']] } });
}

// ---------- label tags (same look as the other build reels) ----------
const LAB = [['farmhouse', 0, 'FARMHOUSE', 'n'], ['river', 0, 'NO RIVER NEARBY', 'p'],
  ['two', 1, '2 KM WALK', 'p'], ['water', 1, 'EVERY SINGLE DAY', 'p'],
  ['monsoon', 2, 'MONSOON', 'n'], ['tons', 2, 'TONS OF RAIN', 'n'], ['away', 2, 'ALL WASTED', 'p'],
  ['idea', 3, 'IDEA', 'n'], ['gutter', 3, 'METAL GUTTER', 'n'],
  ['catches', 4, 'CATCHES THE RAIN', 'ok'], ['pipe', 4, 'DOWNPIPE', 'n'],
  ['tank', 5, 'STORAGE TANK', 'n'], ['brown', 5, 'PROBLEM', 'p'], ['leaves', 5, 'DIRTY WATER', 'p'],
  ['mesh', 6, 'LEAF SCREEN', 'n'], ['leaves', 6, 'LEAVES STAY OUT', 'ok'],
  ['first', 7, 'PROBLEM', 'p'], ['dust', 7, 'ROOF DIRT', 'p'],
  ['first-flush', 8, 'FIRST-FLUSH DIVERTER', 'n'], ['clean', 8, 'CLEAN WATER IN', 'ok'],
  ['open', 9, 'PROBLEM', 'p'], ['mosquitoes', 9, 'MOSQUITOES', 'p'], ['algae', 9, 'ALGAE', 'p'],
  ['lid', 10, 'SEALED LID', 'n'], ['dark', 10, 'DARK = NO ALGAE', 'ok'],
  ['storm', 11, 'HEAVY STORM', 'p'], ['overflows', 11, 'TANK OVERFLOWS', 'p'], ['floods', 11, 'FLOODED YARD', 'p'],
  ['overflow', 12, 'OVERFLOW PIPE', 'n'], ['garden', 12, 'WATERS THE GARDEN', 'ok'],
  ['tap', 13, 'TAP', 'n'], ['filter', 13, 'WATER FILTER', 'n'], ['drinking', 13, 'SAFE TO DRINK', 'ok'],
  ['season', 14, 'ONE RAINY SEASON', 'n'], ['litres', 14, 'TENS OF THOUSANDS OF LITRES', 'ok'],
  ['walks', 15, 'NO MORE LONG WALKS', 'ok'], ['harvesting', 16, 'RAINWATER HARVESTING', 'ok']];
let TAGS = null;
function buildTags() {
  TAGS = LAB.map(([w, l, txt, kind]) => { const t0 = Wt(w, l) - 0.1; return { t0, t1: Math.min(t0 + 2.6, L(l + 1) - 0.15), txt, kind }; });
  TAGS.forEach((a, i) => { a.row = TAGS.slice(0, i).some(b => b.t0 < a.t0 && a.t0 < b.t1 && b.row === 0) ? 1 : 0; });
}
const PINS = [['GUTTER', [-0.6, GUT.y, GUT.z]], ['LEAF SCREEN', [1.6, GUT.y, GUT.z]], ['FIRST FLUSH', [FF.x, 1.3, FF.z]], ['SEALED TANK', [TANK.x, TTOP + 0.15, TANK.z]], ['OVERFLOW', [GARDEN.x - 1.3, 0.6, GARDEN.z - 1.0]], ['TAP + FILTER', [FIL.x, FIL.y + 0.1, FIL.z]]];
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
function drawTags(g, t, S) {
  if (!TAGS) buildTags();
  for (const a of TAGS) if (t >= a.t0 && t < a.t1) { let u = cl((t - a.t0) / 0.22); if (t > a.t1 - 0.2) u = Math.min(u, (a.t1 - t) / 0.2); tag(g, a.txt, a.kind, E.W / 2, 300 + a.row * 112, u); }
  const tb = Wt('built', 16);
  if (t > tb) PINS.forEach(([name, p], i) => { const ti = tb + 0.4 + i * 0.32; if (t < ti) return; const q = project(S.camera, p, E.W, E.H); if (!q.front || q.x < 90 || q.x > E.W - 90 || q.y < 420 || q.y > E.H - 160) return; tag(g, name, 'n', q.x, q.y - 46, cl((t - ti) / 0.22), true); });
}
