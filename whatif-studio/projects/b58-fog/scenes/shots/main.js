// Fog catcher — photoreal Three.js build reel. Coastal desert ridge along x (top y ~20 at z 0), sea to +z, fog drifting toward -z.
// Main net at x 0: poles at x +-5, mesh y 21..25, gutter, pipe down to a tank at (8, G, -30). Row of nets appears in line 10.
// Macro set at V (dark): fog droplets, threads, drops growing and running down.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'goegap'], tex: ['dry_ground_rocks', 'coast_sand_01', 'weathered_brown_planks', 'rusty_metal_02'], mod: ['rock_07', 'boulder_01', 'dead_tree_trunk_02'] });
const G = (x, z) => 20 * Math.exp(-z * z / 1800) * (1 - 0.0015 * Math.abs(x)) + 0.4 * Math.sin(x * 0.15) * Math.cos(z * 0.1), V = [0, 0, 600], TK = [8, -30];
const cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'farmland_overcast', sunI: 1.8, envI: 1.1 }, ground: { tex: 'dry_ground_rocks', radius: 2 },
  build(W) {
    const r = rngf(58); W.ground.position.y = -60;
    const dirt = W.pbr('dry_ground_rocks', { rep: 5, tint: '#c8b498' }), wood = W.pbr('weathered_brown_planks', { rep: 1 }), rust = W.pbr('rusty_metal_02', { rep: 1 });
    // terrain + sea
    const tg = new THREE.PlaneGeometry(500, 500, 200, 200); tg.rotateX(-Math.PI / 2); const pa = tg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, G(pa.getX(i), pa.getZ(i)) - (pa.getZ(i) > 100 ? (pa.getZ(i) - 100) * 0.06 : 0)); tg.computeVertexNormals(); metreUV(tg);
    const terr = W.terr = new THREE.Mesh(tg, dirt); terr.receiveShadow = true; W.add(terr);
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), W.waterM('#4a7a8a', 0.85, 8)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.set(0, 0.3, 260); W.add(W.sea);
    for (let i = 0; i < 40; i++) { const x = -80 + r() * 160, z = -60 + r() * 100; if (Math.abs(z) < 6 && Math.abs(x) < 45) continue; W.place(i % 3 ? 'rock_07' : 'boulder_01', x, z, 0.8 + r() * 1.6, r() * 6, G(x, z) - 0.2); }
    // nets
    const mc = document.createElement('canvas'); mc.width = mc.height = 32; const mx = mc.getContext('2d'); mx.fillStyle = '#2a2c2a'; mx.fillRect(0, 0, 32, 6); mx.fillRect(0, 0, 6, 32); const mt = new THREE.CanvasTexture(mc); mt.wrapS = mt.wrapT = THREE.RepeatWrapping; mt.repeat.set(10 / 0.05, 4 / 0.05); mt.anisotropy = 8;
    W.meshM = new THREE.MeshStandardMaterial({ map: mt, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.6, color: 0xffffff });
    const net = (x0, main) => { const g = new THREE.Group(); g.position.set(x0, 0, 0); W.add(g); const y0 = G(x0, 0);
      const poles = [-5, 5].map(x => { const p = W.cyl(0.09, 0.11, 6.5, wood, x, y0 + 3.25, 0, 10); g.add(p, W.line([x, y0 + 6.3, 0], [x + Math.sign(x) * 2.5, y0, -2.5], 0.015, rust), W.line([x, y0 + 6.3, 0], [x + Math.sign(x) * 2.5, y0, 2.5], 0.015, rust)); return p; });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), W.meshM); m.position.set(0, y0 + 3, 0); g.add(m); g.add(W.line([-5, y0 + 5, 0], [5, y0 + 5, 0], 0.012, rust), W.line([-5, y0 + 1, 0], [5, y0 + 1, 0], 0.012, rust));
      const gut = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 10.4, 16, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd8d8d0, roughness: 0.4, side: THREE.DoubleSide })); gut.rotation.z = Math.PI / 2; gut.position.set(0, y0 + 0.88, 0.0); g.add(gut);
      g.userData = { poles, mesh: m, gut, y0 }; return g; };
    W.net = net(0, true); W.row = [-36, -24, -12, 12, 24, 36].map(x => net(x));
    // wet droplets on the mesh, drips into the gutter
    const y0 = G(0, 0); W.wet = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshStandardMaterial({ color: 0xe8f6ff, roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.85 }), 600); const mm = new THREE.Matrix4(); for (let i = 0; i < 600; i++) { mm.makeTranslation(-4.9 + r() * 9.8, y0 + 1.05 + Math.pow(r(), 1.5) * 3.9, (r() - 0.5) * 0.02); W.wet.setMatrixAt(i, mm); } W.add(W.wet);
    W.drips = [...Array(30)].map(() => { const m = W.sph(0.018, new THREE.MeshStandardMaterial({ color: 0xc8e8ff, roughness: 0.02, transparent: true, opacity: 0.85 }), 0, 0, 0); m.userData = { x: -4.8 + r() * 9.6, ph: r() }; return W.add(m); });
    // pipe + tank
    const pp = [[5.2, y0 + 0.85, 0], [5.6, y0 + 0.4, -0.5]]; for (let k = 1; k <= 12; k++) { const u = k / 12, x = lerp(5.6, TK[0] - 1.6, u), z = lerp(-0.5, TK[1], u); pp.push([x, G(x, z) + 0.12, z]); } pp.push([TK[0] - 1.5, G(TK[0], TK[1]) + 1.9, TK[1]]);
    W.pipe = W.add(W.tube(pp, 0.04, new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.5 }))); W.pipeF = W.add(W.flow(pp, '#5ab8ff', 0.05, 10));
    const ty = G(TK[0], TK[1]) + 0.7; W.tank = W.group(W.cyl(1.5, 1.5, 2.0, new THREE.MeshStandardMaterial({ color: 0x3a5a6a, roughness: 0.4, transparent: true, opacity: 0.45, depthWrite: false }), TK[0], ty + 1.0, TK[1], 32), W.cyl(1.55, 1.55, 0.08, new THREE.MeshStandardMaterial({ color: 0x2a3a44, roughness: 0.5 }), TK[0], ty + 2.04, TK[1], 32), W.cyl(1.6, 1.6, 0.2, W.pbr('coast_sand_01', { rep: 1 }), TK[0], ty - 0.05, TK[1], 32));
    W.tw = W.add(W.cyl(1.45, 1.45, 1, new THREE.MeshStandardMaterial({ color: 0x4aa8d8, roughness: 0.05, transparent: true, opacity: 0.7 }), TK[0], ty, TK[1], 32));
    W.tap = W.group(W.cyl(0.03, 0.03, 0.3, new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.9, roughness: 0.3 }), TK[0], ty + 0.35, TK[1] + 1.65, 10)); W.tap.children[0].rotation.x = Math.PI / 2; W.tapS = W.add(W.cyl(0.015, 0.02, 0.3, new THREE.MeshStandardMaterial({ color: 0xc8e8ff, transparent: true, opacity: 0.6 }), TK[0], ty + 0.18, TK[1] + 1.8, 8));
    // fog sprites
    const fc = document.createElement('canvas'); fc.width = fc.height = 128; const fx = fc.getContext('2d'); const gr = fx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(240,244,246,0.9)'); gr.addColorStop(1, 'rgba(240,244,246,0)'); fx.fillStyle = gr; fx.fillRect(0, 0, 128, 128); const ft = new THREE.CanvasTexture(fc);
    W.fog = [...Array(90)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, transparent: true, opacity: 0.3, depthWrite: false })); s.userData = { x: -60 + r() * 120, y: 16 + r() * 14, z0: r() * 260, sc: 10 + r() * 14 }; s.scale.setScalar(s.userData.sc); W.add(s); return s; });
    W.windF = [-3, 0, 3].map(x => W.add(W.flow([[x, y0 + 3, 12], [x, y0 + 3, 0], [x, y0 + 3, -10]], '#d8f0ff', 0.08, 6)));
    // macro set
    W.mac = new THREE.Group(); W.mac.position.set(...V); W.add(W.mac); const MA = W.mac; const thM = new THREE.MeshStandardMaterial({ color: 0x2a2c2a, roughness: 0.6 });
    W.thr = new THREE.Group(); MA.add(W.thr); for (let i = -3; i <= 3; i++) { const v = W.cyl(0.035, 0.035, 5, thM, i * 0.6, 1.5, 0, 8); W.thr.add(v); const h = W.cyl(0.035, 0.035, 4.2, thM, 0, 1.5 + i * 0.6, 0, 8); h.rotation.z = Math.PI / 2; if (Math.abs(i) <= 3) W.thr.add(h); }
    const dropM = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, roughness: 0.02, metalness: 0.15, transparent: true, opacity: 0.8 });
    W.fd = [...Array(120)].map(() => { const m = W.sph(0.03, dropM, 0, 0, 0); const stick = r() < 0.55; const col = Math.floor(r() * 7) - 3; m.userData = { x: stick ? col * 0.6 + 0.045 * (r() < 0.5 ? -1 : 1) * 0 : -2 + r() * 4, y: -0.3 + r() * 3.6, ph: r(), stick, sp: 0.4 + r() * 0.3 }; MA.add(m); return m; });
    W.big = [...Array(14)].map((_, i) => { const m = W.sph(0.06, dropM, 0, 0, 0); m.userData = { x: (i % 7 - 3) * 0.6, y: 0.3 + Math.floor(i / 7) * 1.8 + (i % 3) * 0.3, ph: r() }; MA.add(m); return m; });
    W.rainM = W.sph(0.28, dropM, 2.2, 3, 0.8); MA.add(W.rainM); W.rainM.scale.y = 1.25;
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, y0 = W.net.userData.y0;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // fog rolls in from the sea
    const roll = t < LS[1] ? lerp(140, 0, sm(pr(t, 0, LS[1]))) : 0, near = t > LS[8] - 0.2;
    W.terr.visible = W.sea.visible = !s.xray; W.fog.forEach(sp => { sp.visible = !s.xray; const u = sp.userData, z = ((u.z0 - t * 4) % 260 + 260) % 260 - 120 + roll; sp.position.set(u.x, u.y, z); sp.material.opacity = (t > LS[10] - 0.2 && t < LS[11] ? 0.03 : near ? 0.12 : 0.3) * cl((z + 120) / 30); });
    // build
    const pk = eo(pr(t, LS[3] - 0.2, LS[3] + 1.2)); W.net.userData.poles.forEach(p => { p.scale.y = Math.max(0.01, pk); p.position.y = y0 + 3.25 * pk; }); W.net.visible = t > LS[3] - 0.3;
    const mk = eo(pr(t, Wt('stretches', 4) - 0.4, Wt('mesh', 4) + 0.8)); W.net.userData.mesh.scale.x = Math.max(0.01, mk); W.net.userData.gut.visible = t > Wt('gutter', 8) - 0.5;
    W.row.forEach((g, i) => { const k = eo(pr(t, Wt('row', 10) - 0.4 + i * 0.25, Wt('row', 10) + 0.6 + i * 0.25)); g.visible = k > 0.01; g.scale.y = Math.max(0.01, k); g.userData.gut.visible = true; });
    W.wet.visible = t > LS[5] && t > Wt('mesh', 4); W.wet.count = Math.floor(600 * cl(pr(t, LS[5], LS[8])));
    W.drips.forEach(m => { const u = m.userData, f = (t * 1.2 + u.ph) % 1; m.visible = t > LS[7] && t < LS[12]; m.position.set(u.x, y0 + 1.0 - f * 0.12, 0.0); });
    const pOn = t > LS[9] - 0.3; W.pipe.visible = pOn; W.tank.visible = pOn; W.tw.visible = pOn; fl(W.pipeF, t > LS[9] && t < LS[12], 2.5);
    const lvl = 0.15 + 1.6 * sm(pr(t, LS[9] + 1, LS[12])); W.tw.scale.y = lvl; W.tw.position.y = G(TK[0], TK[1]) + 0.75 + lvl / 2;
    W.tap.visible = W.tapS.visible = t > Wt('litres', 11) - 0.5 && t < LS[12];
    W.windF.forEach(f => fl(f, t > LS[3] && t < LS[4], 2));
    // macro: droplets drift, stick to threads, grow, run down
    const mOn = t > LS[1] - 0.2 && t < LS[3] || t > LS[5] - 0.2 && t < LS[8]; W.mac.visible = mOn; W.thr.visible = t > LS[5] - 0.2;
    W.fd.forEach(m => { const u = m.userData, f = ((t * u.sp * 0.25 + u.ph) % 1); let z = lerp(4, -4, f); if (W.thr.visible && u.stick && z < 0.06) z = 0.06; m.position.set(u.x, u.y + Math.sin(t * 0.8 + u.ph * 6) * 0.05, z); m.visible = !(W.thr.visible && u.stick && t > LS[6] + 1); });
    const grow = sm(pr(t, LS[6] - 0.3, LS[7])), run = t > LS[7] - 0.2 ? (t - LS[7] + 0.2) : 0; W.big.forEach(m => { const u = m.userData; m.visible = t > LS[6] - 0.3 && t < LS[8]; m.scale.setScalar(0.5 + grow * 2.2); m.scale.y *= 1 + run * 0.2; m.position.set(u.x, u.y - Math.min(run * run * 0.8, 3), 0.08); });
    W.rainM.visible = t > Wt('rain', 2) - 0.6 && t < LS[3]; W.rainM.position.y = 4 - ((t * 2.5) % 1) * 5;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR, y0 = G(0, 0);
    sh(0, L(1), { cam: [34, 32, 78], cam2: [30, 29, 70], look: [0, 18, 0], fov: 54, shadow: 80, focus: [0, 20, 0] });
    sh(L(1), L(3), { cam: [V[0] + 0.4, 1.6, V[2] + 6.5], cam2: [V[0] + 0.2, 1.5, V[2] + 5.8], look: [V[0], 1.4, V[2]], fov: 50, shadow: 5, focus: [V[0], 1.4, V[2] + 1], xray: true });
    sh(L(3), L(4), { cam: [13, y0 + 3, 19], cam2: [11, y0 + 2.6, 17], look: [0, y0 + 2.5, 0], fov: 52, shadow: 20, focus: [0, y0 + 3, 0] });
    sh(L(4), L(5), { cam: [1, y0 + 3.2, 15], cam2: [0.5, y0 + 3.1, 13], look: [0, y0 + 3, 0], fov: 54, shadow: 15, focus: [0, y0 + 3, 0] });
    sh(L(5), L(8), { cam: [V[0] + 0.6, 1.9, V[2] + 3.4], cam2: [V[0] + 0.3, 1.7, V[2] + 2.8], look: [V[0], 1.4, V[2]], fov: 50, shadow: 4, focus: [V[0], 1.4, V[2]], xray: true });
    sh(L(8), L(9), { cam: [2.6, y0 + 1.5, 2.2], cam2: [2.8, y0 + 1.4, 1.9], look: [3.5, y0 + 1.0, 0], fov: 48, shadow: 4, focus: [3.5, y0 + 1, 0] });
    sh(L(9), L(10), { cam: [17, G(17, -12) + 4, -12], cam2: [16, G(16, -15) + 3, -15], look: [8, G(8, -24) + 0.5, -24], fov: 54, shadow: 25, focus: [7, 14, -20] });
    sh(L(10), L(11), { cam: [30, y0 + 22, 62], cam2: [22, y0 + 20, 64], look: [0, y0 + 2, 0], fov: 56, shadow: 60, focus: [0, y0 + 2, 0] });
    sh(L(11), L(12), { cam: [12.5, G(TK[0], TK[1]) + 2.4, TK[1] + 6], cam2: [12, G(TK[0], TK[1]) + 2.2, TK[1] + 5.4], look: [TK[0], G(TK[0], TK[1]) + 1, TK[1]], fov: 52, shadow: 10, focus: [TK[0], G(TK[0], TK[1]) + 1, TK[1] + 1.5] });
    sh(L(12), D + 1, { cam: [5.5, y0 + 1.6, 9], cam2: [6.5, y0 + 2.0, 10.5], look: [0, y0 + 2.6, 0], fov: 54, shadow: 15, focus: [2.6, y0 + 0.7, 3.2], robot: { at: [2.6, G(2.6, 3.2), 3.2], ry: 0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['rains', 0, 'ALMOST NEVER RAINS', 'p'], ['fog', 0, 'THICK MORNING FOG', 'n'], ['droplets', 1, 'BILLIONS OF TINY DROPLETS', 'n'], ['small', 2, 'TOO SMALL TO FALL', 'p'], ['poles', 3, 'TWO TALL POLES', 'n'], ['wind', 3, 'FACING THE WIND', 'n'], ['mesh', 4, 'FINE PLASTIC MESH', 'n'],
    ['stick', 5, 'DROPLETS STICK', 'ok'], ['bigger', 6, 'BIGGER DROPS', 'n'], ['run', 7, 'RUN DOWN THE MESH', 'ok'], ['gutter', 8, 'GUTTER', 'n'], ['tank', 9, 'PIPE TO A TANK', 'n'], ['row', 10, 'A ROW ALONG THE RIDGE', 'n'], ['litres', 11, 'HUNDREDS OF LITRES A DAY', 'ok'], ['catcher', 12, 'FOG CATCHER', 'ok']],
  pins: [],
}, AS);
