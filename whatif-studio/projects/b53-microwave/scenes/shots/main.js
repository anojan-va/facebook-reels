// Microwave oven — photoreal Three.js build reel at real scale (metres). Oven group W.M on the counter (top y 0.92), front +z.
// Cavity local x[-0.24,0.10] y[0.03,0.27] z[-0.19,0.19]; electronics bay x[0.12,0.26]. Food = bowl of soup on a plate at the cavity centre.
// Molecule micro-scene at V (dark background, xray shots).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_orchard_meadow', 'farmland_overcast'], tex: ['brown_planks_05', 'marble_01', 'white_plaster_02', 'stone_tiles_02', 'weathered_brown_planks'], mod: ['ceramic_pot', 'potted_plant_02'] });
const CT = 0.92, MZ = -0.08, FX = -0.07, V = [200, 1.5, 0], cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'dry_orchard_meadow', sunI: 2.0, envI: 1.0 }, ground: { tex: 'brown_planks_05', rep: 1.2, radius: 40, tint: '#c8b8a0' },
  build(W) {
    const r = rngf(53);
    const marble = W.pbr('marble_01', { rep: 1, tint: '#e8e4de' }), plaster = W.pbr('white_plaster_02', { rep: 2, tint: '#efe9df' }), tiles = W.pbr('stone_tiles_02', { rep: 0.6, tint: '#d8d4cc' }), cab = W.pbr('weathered_brown_planks', { rep: 0.8, tint: '#c8a888' });
    const whiteM = new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.25, roughness: 0.3 }), blackM = new THREE.MeshStandardMaterial({ color: 0x18191b, metalness: 0.5, roughness: 0.35 }), cavM = new THREE.MeshStandardMaterial({ color: 0xd8d8d2, metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide });
    const copper = new THREE.MeshStandardMaterial({ color: 0xc87a3a, metalness: 0.95, roughness: 0.3 }), alu = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.9, roughness: 0.3 }), grey = new THREE.MeshStandardMaterial({ color: 0x606468, metalness: 0.8, roughness: 0.4 });
    // kitchen
    W.add(W.box(3.2, 0.04, 0.66, marble, 0, CT - 0.02, -0.02, 0.005)); W.add(W.box(3.2, CT - 0.04, 0.6, cab, 0, (CT - 0.04) / 2, -0.04, 0.01)); for (let i = 0; i < 5; i++) W.add(W.box(0.02, 0.12, 0.02, alu, -1.28 + i * 0.64, CT - 0.15, 0.27, 0.005));
    W.add(W.box(3.2, 0.7, 0.02, tiles, 0, CT + 0.35, -0.35, 0.002)); W.add(W.box(3.6, 3, 0.1, plaster, 0, 1.5, -0.41, 0.01)); W.add(W.box(3.2, 0.7, 0.36, cab, 0, 2.05, -0.2, 0.01));
    W.place('ceramic_pot', -0.75, -0.15, 0.9, 0, CT); W.place('potted_plant_02', 0.85, -0.18, 0.55, 1, CT);
    // food: plate + bowl of soup
    W.food = new THREE.Group(); W.food.position.set(FX, CT + 0.005, MZ); W.add(W.food);
    const lath = (pts, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 48), m);
    W.plateM = new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.25, metalness: 0.0 }); W.food.add(lath([[0, 0], [0.08, 0.002], [0.105, 0.012], [0.11, 0.016], [0.1, 0.014], [0.075, 0.006], [0, 0.006]], W.plateM));
    W.food.add(lath([[0, 0.006], [0.035, 0.007], [0.05, 0.02], [0.062, 0.05], [0.066, 0.068], [0.06, 0.068], [0.056, 0.05], [0.045, 0.024], [0, 0.02]], W.plateM));
    W.soupM = new THREE.MeshStandardMaterial({ color: 0xd86a1a, roughness: 0.35, emissive: 0xff5010, emissiveIntensity: 0 }); const soup = W.cyl(0.057, 0.057, 0.003, W.soupM, 0, 0.058, 0, 40); W.food.add(soup);
    for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = r() * 0.04; W.food.add(W.box(0.008, 0.005, 0.008, new THREE.MeshStandardMaterial({ color: i % 2 ? 0xe89a3a : 0x5a9a3a, roughness: 0.5 }), Math.cos(a) * d, 0.061, Math.sin(a) * d, 0.002)); }
    W.spots = [...Array(6)].map((_, i) => { const m = W.cyl(0.012, 0.012, 0.001, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.9, 0.2), transparent: true, opacity: 0.9 }), Math.cos(i * 2.1) * 0.03, 0.0605, Math.sin(i * 2.1) * 0.03, 16); W.food.add(m); return m; });
    W.drops = [...Array(26)].map(() => { const m = W.sph(0.004, new THREE.MeshStandardMaterial({ color: 0x5ab8ff, emissive: 0x2080ff, emissiveIntensity: 1.2, transparent: true, opacity: 0.9 }), 0, 0, 0); m.userData = { a: r() * 6.28, d: r() * 0.05, ph: r() }; W.food.add(m); return m; });
    W.steam = [...Array(18)].map(() => { const m = W.sph(0.005, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false }), 0, 0, 0); m.userData = { a: r() * 6.28, d: r() * 0.04, ph: r() }; W.food.add(m); return m; });
    // oven
    W.M = new THREE.Group(); W.M.position.set(0, CT, MZ); W.add(W.M); const M = W.M;
    W.shell = []; const sp = (m) => { M.add(m); W.shell.push(m); return m; };
    sp(W.box(0.52, 0.03, 0.42, whiteM, 0, 0.015, 0, 0.004)); sp(W.box(0.52, 0.03, 0.42, whiteM, 0, 0.295, 0, 0.004)); sp(W.box(0.52, 0.28, 0.02, whiteM, 0, 0.155, -0.2, 0.004)); sp(W.box(0.02, 0.28, 0.42, whiteM, -0.25, 0.155, 0, 0.004)); sp(W.box(0.02, 0.28, 0.42, whiteM, 0.25, 0.155, 0, 0.004)); sp(W.box(0.02, 0.24, 0.4, cavM, 0.11, 0.15, 0, 0.003));
    sp(W.box(0.34, 0.002, 0.38, cavM, -0.07, 0.031, 0, 0.001)); sp(W.box(0.34, 0.002, 0.38, cavM, -0.07, 0.269, 0, 0.001)); sp(W.box(0.002, 0.24, 0.38, cavM, -0.239, 0.15, 0, 0.001)); sp(W.box(0.34, 0.24, 0.002, cavM, -0.07, 0.15, -0.189, 0.001));
    for (let i = 0; i < 8; i++) sp(W.box(0.003, 0.002, 0.06, blackM, 0.15 + i * 0.012, 0.311, -0.05, 0.001));
    W.wg = sp(W.box(0.1, 0.04, 0.08, alu, 0.16, 0.245, -0.06, 0.003));
    // magnetron (line 3)
    W.mag = new THREE.Group(); W.mag.position.set(0.19, 0.12, -0.06); M.add(W.mag); W.mag.add(W.cyl(0.03, 0.03, 0.06, copper, 0, 0, 0, 24));
    for (let i = 0; i < 7; i++) W.mag.add(W.box(0.09, 0.0025, 0.09, alu, 0, -0.03 + i * 0.01, 0, 0.001)); [-0.035, 0.035].forEach(y => W.mag.add(W.cyl(0.042, 0.042, 0.012, grey, 0, y, 0, 24))); W.mag.add(W.cyl(0.012, 0.014, 0.03, alu, 0, 0.055, 0, 16), W.sph(0.012, alu, 0, 0.07, 0), W.box(0.06, 0.02, 0.02, blackM, 0, -0.05, 0.04, 0.003));
    // turntable (line 10)
    W.tt = new THREE.Group(); W.tt.position.set(FX, 0.033, 0); M.add(W.tt); W.ttGlass = new THREE.MeshStandardMaterial({ color: 0xd8f0f0, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.45 }); W.tt.add(W.cyl(0.14, 0.14, 0.006, W.ttGlass, 0, 0.012, 0, 48)); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.004, 6, 32), blackM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.005; W.tt.add(ring);
    // heat-map (standing-wave hot/cold spots) on the cavity floor
    const hc = document.createElement('canvas'); hc.width = hc.height = 128; const hx = hc.getContext('2d'); const id = hx.createImageData(128, 128);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const v = Math.abs(Math.cos(i / 128 * Math.PI * 2.8) * Math.cos(j / 128 * Math.PI * 3.2)); const k = (j * 128 + i) * 4; id.data[k] = 255 * Math.min(1, v * 1.6); id.data[k + 1] = 255 * v * v * 0.8; id.data[k + 2] = 255 * (1 - v) * 0.9; id.data[k + 3] = 200; }
    hx.putImageData(id, 0, 0); const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace; W.heat = new THREE.Mesh(new THREE.PlaneGeometry(0.336, 0.376), new THREE.MeshBasicMaterial({ map: ht, transparent: true, opacity: 0.85, depthWrite: false })); W.heat.rotation.x = -Math.PI / 2; W.heat.position.set(-0.07, 0.034, 0); M.add(W.heat);
    // door (line 8): frame + perforated mesh window, hinged at the left front edge
    const mc = document.createElement('canvas'); mc.width = mc.height = 32; const mx = mc.getContext('2d'); mx.fillStyle = '#16181a'; mx.fillRect(0, 0, 32, 32); mx.globalCompositeOperation = 'destination-out'; mx.beginPath(); mx.arc(16, 16, 10, 0, 6.29); mx.fill();
    const mt = new THREE.CanvasTexture(mc); mt.wrapS = mt.wrapT = THREE.RepeatWrapping; mt.repeat.set(0.24 / 0.004, 0.17 / 0.004); mt.anisotropy = 8;
    W.door = new THREE.Group(); W.door.position.set(-0.26, 0, 0.212); M.add(W.door); const D = W.door;
    D.add(W.box(0.38, 0.03, 0.02, blackM, 0.19, 0.29, 0.01, 0.003), W.box(0.38, 0.05, 0.02, blackM, 0.19, 0.025, 0.01, 0.003), W.box(0.06, 0.31, 0.02, blackM, 0.03, 0.155, 0.01, 0.003), W.box(0.08, 0.31, 0.02, blackM, 0.34, 0.155, 0.01, 0.003));
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.21), new THREE.MeshStandardMaterial({ map: mt, transparent: true, alphaTest: 0.4, metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide })); mesh.position.set(0.18, 0.155, 0.006); D.add(mesh);
    D.add(new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.21), new THREE.MeshStandardMaterial({ color: 0x0a0c0e, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.25 }))); D.children.slice(-1)[0].position.set(0.18, 0.155, 0.018);
    // control panel
    W.panel = new THREE.Group(); M.add(W.panel); W.panel.add(W.box(0.12, 0.29, 0.012, blackM, 0.19, 0.155, 0.214, 0.003));
    const dc = document.createElement('canvas'); dc.width = 128; dc.height = 48; const dx = dc.getContext('2d'); dx.fillStyle = '#031208'; dx.fillRect(0, 0, 128, 48); dx.fillStyle = '#3cff8a'; dx.font = 'bold 34px monospace'; dx.textAlign = 'center'; dx.fillText('0:30', 64, 36);
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.03), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dc) })); disp.position.set(0.19, 0.25, 0.221); W.panel.add(disp);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) W.panel.add(W.box(0.022, 0.016, 0.006, new THREE.MeshStandardMaterial({ color: 0x40444a, metalness: 0.5, roughness: 0.4 }), 0.16 + i * 0.03, 0.2 - j * 0.026, 0.222, 0.003));
    const knob = W.cyl(0.02, 0.02, 0.012, alu, 0.19, 0.06, 0.224, 24); knob.rotation.x = Math.PI / 2; W.panel.add(knob);
    W.lamp = new THREE.PointLight(0xffd8a0, 0, 0.6, 1.5); W.lamp.position.set(-0.07, 0.24, 0); M.add(W.lamp);
    // microwaves: instanced dots that follow a polyline with a sine wobble (wavelength 12 cm)
    const mkWave = (pts, col, n = 220) => { const P = pts.map(p => new THREE.Vector3(...p)); const Sx = [0]; for (let i = 1; i < P.length; i++) Sx.push(Sx[i - 1] + P[i].distanceTo(P[i - 1]));
      const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0035, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.2) }), n); M.add(m); m.userData = { P, Sx, L: Sx[Sx.length - 1], n }; return m; };
    W.wA = mkWave([[0.19, 0.2, -0.06], [0.19, 0.245, -0.06], [0.11, 0.245, -0.06], [FX + 0.02, 0.12, -0.01]], '#ff4a3a');
    W.wB = [mkWave([[0.105, 0.24, -0.05], [-0.239, 0.08, 0.08], [-0.1, 0.031, 0.17], [0.105, 0.2, -0.1], [-0.15, 0.269, -0.189], [-0.239, 0.1, 0.0]], '#ff4a3a'), mkWave([[0.105, 0.23, -0.07], [-0.05, 0.269, 0.15], [-0.239, 0.15, -0.1], [0.0, 0.031, -0.189], [0.105, 0.15, 0.1]], '#ff7a3a')];
    W.wD = mkWave([[FX, 0.2, -0.1], [FX + 0.05, 0.17, 0.205], [FX + 0.12, 0.13, -0.05]], '#ff4a3a', 140);
    W.light = [...Array(5)].map((_, i) => W.flow([[FX - 0.04 + i * 0.02, 0.09 + i * 0.012, 0.0], [FX - 0.04 + i * 0.022, 0.1 + i * 0.012, 0.3], [FX - 0.04 + i * 0.024, 0.11 + i * 0.012, 0.6]], '#fff3a0', 0.0025, 4)).map(f => { M.add(f); return f; });
    // molecule micro-scene
    const sym = (txt, col) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = col; x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 32, 34); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.scale.setScalar(0.26); return s; };
    W.Oms = []; W.mols = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) { const g = new THREE.Group(); g.position.set(V[0] - 2 + i * 1.0 + (j % 2) * 0.3, V[1] - 1.0 + j * 1.0, V[2] - k * 1.1); W.add(g);
      const om = new THREE.MeshStandardMaterial({ color: 0xd8382a, roughness: 0.3, emissive: 0xff3000, emissiveIntensity: 0 }); W.Oms.push(om); g.add(W.sph(0.26, om, 0, 0.08, 0)); const hm = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.3 });
      [-1, 1].forEach(s => g.add(W.sph(0.16, hm, s * 0.26, -0.13, 0))); const sm1 = sym('−', '#7ad0ff'); sm1.position.set(0, 0.42, 0.2); const sp1 = sym('+', '#ffd24a'); sp1.position.set(0, -0.38, 0.2); g.add(sm1, sp1); g.userData = { syms: [sm1, sp1], th0: (r() - 0.5) * 5, ph: r() * 6 }; W.mols.push(g); }
    W.field = new THREE.Group(); W.field.position.set(V[0], V[1] + 1.75, V[2] + 0.4); W.add(W.field); const am = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 0.4) });
    const sh = W.cyl(0.05, 0.05, 2.4, am, 0, 0, 0, 12); sh.rotation.z = Math.PI / 2; const hd = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 16), am); hd.rotation.z = -Math.PI / 2; hd.position.x = 1.35; W.field.add(sh, hd);
    W.mWave = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.5, 0.35) }), 120); W.add(W.mWave);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const mm = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
    const drawWave = (m, on, frac, omega, amp = 0.012) => { m.visible = on; if (!on) return; const { P, Sx, L, n } = m.userData; let c = 0; for (let i = 0; i < n; i++) { const d = i / n * L; if (d > L * frac) break; let j = 0; while (j < Sx.length - 2 && Sx[j + 1] < d) j++; const u = (d - Sx[j]) / (Sx[j + 1] - Sx[j]); v.lerpVectors(P[j], P[j + 1], u);
        const dir = P[j + 1].clone().sub(P[j]).normalize(), nrm = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1)); if (nrm.lengthSq() < 0.1) nrm.set(0, 1, 0); nrm.normalize(); v.addScaledVector(nrm, amp * Math.sin(d / 0.12 * Math.PI * 2 - omega)); mm.compose(v, q, one); m.setMatrixAt(c++, mm); } m.count = c; m.instanceMatrix.needsUpdate = true; };
    // oven parts by line
    const shellK = eo(pr(t, LS[7] - 0.3, LS[7] + 1.2)); W.shell.forEach(m => { m.visible = shellK > 0.01; m.scale.setScalar(1); }); W.M.scale.setScalar(1);
    W.shell.forEach((m, i) => { m.visible = shellK > i / W.shell.length * 0.9; });
    W.mag.visible = t > LS[3] - 0.3; W.door.visible = W.panel.visible = t > Wt('door', 8) - 0.5; W.tt.visible = t > Wt('turntable', 10) - 0.5;
    const open = t > LS[9] - 0.2 && t < LS[12] ? sm(pr(t, LS[9] - 0.2, LS[9] + 0.8)) : 0; W.door.rotation.y = -1.9 * open;
    W.heat.visible = t > Wt('pattern', 9) - 0.3 && t < LS[11];
    // food position + turntable spin
    const ttOn = W.tt.visible, ang = ttOn ? (t - Wt('turntable', 10)) * 1.3 : 0; W.tt.rotation.y = ang; W.food.position.y = CT + (ttOn ? 0.051 : t > LS[7] - 0.3 ? 0.033 : 0.005); W.food.rotation.y = ang;
    // heat in the soup
    const heat = Math.max(sm(pr(t, Wt('heat', 6) - 0.5, LS[7])) * (t < LS[9] ? 1 : 0.6), t > LS[10] + 1 ? sm(pr(t, LS[10] + 1, LS[11])) : 0); const therm = t > LS[11] - 0.2 && t < LS[12];
    W.soupM.emissiveIntensity = therm ? 2.2 : heat * 0.55; W.soupM.emissive.setHex(therm ? 0xff3a00 : 0xff5010);
    W.plateM.color.setHex(therm ? 0x2a5aff : 0xf4f2ee); W.plateM.emissive = new THREE.Color(therm ? 0x0a2aa0 : 0x000000); W.ttGlass.color.setHex(therm ? 0x3a7aff : 0xd8f0f0);
    W.spots.forEach(m => m.visible = t > Wt('hot', 9) - 0.3 && t < Wt('turntable', 10) + 1.5);
    W.drops.forEach(m => { const u = m.userData, on = t > LS[1] - 0.2 && t < LS[3]; m.visible = on; const f = (t * 0.6 + u.ph) % 1; m.position.set(Math.cos(u.a) * u.d, 0.035 + f * 0.04, Math.sin(u.a) * u.d); });
    W.steam.forEach(m => { const u = m.userData, on = heat > 0.4 || therm; m.visible = on && !therm; const f = (t * 0.35 + u.ph) % 1; m.position.set(Math.cos(u.a + f) * (u.d + f * 0.02), 0.07 + f * 0.12, Math.sin(u.a + f) * (u.d + f * 0.02)); m.scale.setScalar(1 + f * 2); m.material.opacity = 0.16 * (1 - f); });
    W.lamp.intensity = (t > LS[12] - 0.3 ? 0.35 : 0) + (open > 0 ? 0.2 : 0);
    // waves
    const om = t * 14;
    drawWave(W.wA, t > Wt('microwaves', 3) - 0.6 && t < LS[7], cl(pr(t, Wt('microwaves', 3) - 0.6, Wt('microwaves', 3) + 0.6)), om);
    W.wB.forEach((m, i) => drawWave(m, t > Wt('bounce', 7) - 0.6 && t < LS[8] || (t > LS[9] && t < LS[10]), cl(pr(t, Wt('bounce', 7) - 0.6, Wt('bounce', 7) + 1.2)), om + i));
    drawWave(W.wD, t > LS[8] && t < LS[9], 1, om); W.light.forEach(f => fl(f, false, 0.8));
    // molecules
    const micro = t > LS[2] - 0.2 && t < LS[3] || t > LS[4] && t < Wt('heat', 6) - 0.5; const E = Math.sin(t * Math.PI * 2 / 0.9), twist = t > LS[4] + 0.6 ? sm(pr(t, LS[4] + 0.6, LS[5])) : 0, jig = t > LS[6] - 0.3 ? 1 : 0;
    W.mols.forEach((g, i) => { g.visible = micro; const u = g.userData; g.rotation.z = lerp(u.th0, -Math.PI / 2 * Math.sign(E) * Math.min(1, Math.abs(E) * 3) + u.th0 * 0.1, twist) + jig * 0.15 * Math.sin(t * 40 + u.ph); g.position.y += 0; u.syms.forEach(sp => sp.visible = micro && t < LS[5]); });
    W.Oms.forEach(m => m.emissiveIntensity = jig * 0.8 * cl((t - LS[6]) / 2));
    W.field.visible = micro && t > LS[4]; W.field.scale.x = Math.sign(E) || 1;
    W.mWave.visible = micro && t > LS[4]; if (W.mWave.visible) { let c = 0; for (let i = 0; i < 120; i++) { const x = -3 + i * 0.05; v.set(V[0] + x, V[1] + 2.4 + 0.25 * Math.sin(x * 2.2 - t * 9), V[2] + 0.4); mm.compose(v, q, one); W.mWave.setMatrixAt(c++, mm); } W.mWave.count = c; W.mWave.instanceMatrix.needsUpdate = true; }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR, Y = CT, Vx = V[0], Vy = V[1];
    sh(0, L(1), { cam: [0.45, Y + 0.42, 0.85], cam2: [0.3, Y + 0.32, 0.65], look: [FX, Y + 0.05, MZ], fov: 46, shadow: 3, focus: [FX, Y + 0.05, MZ], robot: { at: [0.6, 0, 0.75], ry: -0.6, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [FX + 0.05, Y + 0.2, MZ + 0.24], cam2: [FX + 0.03, Y + 0.16, MZ + 0.19], look: [FX, Y + 0.06, MZ], fov: 42, shadow: 1.5, focus: [FX, Y + 0.06, MZ] });
    sh(L(2), L(3), { cam: [Vx + 0.6, Vy + 0.3, 6.5], cam2: [Vx + 0.2, Vy + 0.2, 5.6], look: [Vx, Vy, -0.4], fov: 46, shadow: 6, focus: [Vx, Vy, 0], xray: true });
    sh(L(3), L(4), { cam: [0.12, Y + 0.34, MZ + 1.0], cam2: [0.1, Y + 0.31, MZ + 0.9], look: [0.05, Y + 0.13, MZ], fov: 44, shadow: 2, focus: [0.1, Y + 0.15, MZ] });
    sh(L(4), L(6), { cam: [Vx + 0.3, Vy + 0.8, 7.5], cam2: [Vx - 0.2, Vy + 0.6, 6.8], look: [Vx, Vy + 0.6, -0.4], fov: 48, shadow: 6, focus: [Vx, Vy, 0], xray: true });
    sh(L(6), Wt('heat', 6) - 0.5, { cam: [Vx + 0.2, Vy + 0.6, 7.2], cam2: [Vx, Vy + 0.5, 6.4], look: [Vx, Vy + 0.4, -0.4], fov: 46, shadow: 6, focus: [Vx, Vy, 0], xray: true });
    sh(Wt('heat', 6) - 0.5, L(7), { cam: [FX + 0.12, Y + 0.24, MZ + 0.3], cam2: [FX + 0.08, Y + 0.2, MZ + 0.25], look: [FX, Y + 0.07, MZ], fov: 42, shadow: 1.5, focus: [FX, Y + 0.07, MZ] });
    sh(L(7), L(8), { cam: [-0.1, Y + 0.2, MZ + 0.62], cam2: [-0.05, Y + 0.18, MZ + 0.55], look: [-0.03, Y + 0.15, MZ], fov: 46, shadow: 2.5, focus: [-0.03, Y + 0.15, MZ] });
    sh(L(8), Wt('light', 8) - 0.4, { cam: [0.0, Y + 0.2, MZ + 0.62], cam2: [-0.07, Y + 0.16, MZ + 0.27], look: [-0.08, Y + 0.155, MZ + 0.2], fov: 40, shadow: 1, focus: [-0.08, Y + 0.155, MZ + 0.22] });
    sh(Wt('light', 8) - 0.4, L(9), { cam: [0.1, Y + 0.22, MZ + 0.75], cam2: [0.05, Y + 0.2, MZ + 0.68], look: [-0.02, Y + 0.15, MZ], fov: 44, shadow: 2.5, focus: [-0.02, Y + 0.15, MZ + 0.2] });
    sh(L(9), L(10), { cam: [-0.02, Y + 0.5, MZ + 0.5], cam2: [-0.04, Y + 0.46, MZ + 0.45], look: [FX, Y + 0.05, MZ], fov: 44, shadow: 2, focus: [FX, Y + 0.05, MZ] });
    sh(L(10), L(11), { cam: [0.05, Y + 0.32, MZ + 0.48], cam2: [0.02, Y + 0.3, MZ + 0.42], look: [FX, Y + 0.07, MZ], fov: 44, shadow: 2, focus: [FX, Y + 0.07, MZ] });
    sh(L(11), L(12), { cam: [FX + 0.02, Y + 0.25, MZ + 0.36], cam2: [FX, Y + 0.22, MZ + 0.31], look: [FX, Y + 0.07, MZ], fov: 42, shadow: 1.5, focus: [FX, Y + 0.07, MZ] });
    sh(L(12), D + 1, { cam: [0.0, 1.35, 3.3], cam2: [-0.1, 1.42, 3.7], look: [0.22, 0.85, 0.1], fov: 50, shadow: 4, focus: [-0.2, 0.9, 0.3], robot: { at: [0.62, 0, 0.55], ry: -0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['seconds', 0, 'HOT FOOD IN SECONDS', 'n'], ['fire', 0, 'NO FIRE', 'n'], ['plate', 0, 'COLD PLATE', 'n'], ['water', 1, 'FOOD = MOSTLY WATER', 'ok'], ['positive', 2, '+ AND − ENDS', 'n'], ['magnet', 2, 'LIKE A TINY MAGNET', 'n'], ['magnetron', 3, 'MAGNETRON', 'n'], ['microwaves', 3, 'MICROWAVES', 'n'],
    ['billion', 4, '2.5 BILLION FLIPS A SECOND', 'n'], ['twist', 5, 'MOLECULES TWIST', 'n'], ['heat', 6, 'FRICTION = HEAT', 'ok'], ['box', 7, 'METAL BOX', 'n'], ['bounce', 7, 'WAVES BOUNCE INSIDE', 'n'], ['mesh', 8, 'METAL MESH DOOR', 'n'], ['light', 8, 'LIGHT GETS OUT, WAVES DON\'T', 'ok'],
    ['hot', 9, 'HOT + COLD SPOTS', 'p'], ['turntable', 10, 'TURNTABLE', 'ok'], ['ceramic', 11, 'PLATE STAYS COOL', 'ok'], ['microwave', 12, 'MICROWAVE OVEN', 'ok']],
  pins: [],
}, AS);
