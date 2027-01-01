// Pumped storage — hill (heightfield, peak at x 50, flat top y 40) with an upper reservoir ringed by an embankment dam;
// lower lake at x -100. Tunnel from top lake to machine cavern (x -50, y -4) to lower lake. Solar farm south, city west.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['leafy_grass', 'dirty_concrete', 'metal_plate', 'blue_metal_plate', 'rock_wall_10', 'white_plaster_02'], mod: ['shrub_03', 'shrub_04'] });
const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz); return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
const hgt = (x, z) => Math.min(40, 44 * Math.exp(-((x - 50) ** 2 + z * z) / 4900)) - 3 * Math.exp(-((x + 100) ** 2 + z * z) / 700);
const MC = [-50, -4, 0];

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.2, envI: 1.0, skyRadius: 320, skyHeight: 8 }, ground: { tex: 'leafy_grass', rep: 16, radius: 700, tint: '#7a8a58' },
  build(W) {
    const r = rngf(102), conc = W.pbr('dirty_concrete', { rep: 8, tint: '#d8d4cc' });
    const g = new THREE.PlaneGeometry(320, 260, 160, 130); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i)) + 0.5); g.computeVertexNormals();
    W.hillM = W.pbr('leafy_grass', { rep: 40, tint: '#86965e' }); W.hillM.normalMap = null; W.hillM.roughnessMap = null; W.hillM.aoMap = null; W.hillM.displacementMap = null; W.hillM.roughness = 0.95; W.hillM.needsUpdate = true; W.hill = new THREE.Mesh(g, W.hillM); W.hill.receiveShadow = true; W.hill.castShadow = false; W.add(W.hill);
    const ps = new THREE.Shape(); ps.moveTo(-160, -24); for (let x = -160; x <= 160; x += 2) ps.lineTo(x, hgt(x, 0)); ps.lineTo(160, -24); ps.closePath();
    W.prof = new THREE.Mesh(new THREE.ExtrudeGeometry(ps, { depth: 2, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x8a7050, roughness: 1 })); W.prof.position.z = -4; W.add(W.prof);
    W.profTop = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const q = new THREE.Shape(); q.moveTo(-160, hgt(-160, 0)); for (let x = -160; x <= 160; x += 2) q.lineTo(x, hgt(x, 0)); for (let x = 160; x >= -160; x -= 2) q.lineTo(x, hgt(x, 0) - 1.2); q.closePath(); return q; })(), { depth: 2.1, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x5a8a3a, roughness: 1 })); W.profTop.position.z = -4; W.add(W.profTop);
    for (let i = 0; i < 70; i++) { const x = -150 + r() * 300, z = -120 + r() * 240; if (Math.hypot(x + 100, z) < 36 || Math.hypot(x - 50, z) < 30 || (z > 50 && x > -50 && x < 30)) continue; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 3 + r() * 3, r() * 6, hgt(x, z)); }
    // lakes
    W.low = new THREE.Mesh(new THREE.CircleGeometry(34, 48), W.waterM('#3a6a78', 0.95, 10)); W.low.rotation.x = -Math.PI / 2; W.low.position.set(-100, 0.2, 0); W.add(W.low);
    W.dam = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(15, 0), new THREE.Vector2(19, 6), new THREE.Vector2(22, 6), new THREE.Vector2(28, 0)], 64), new THREE.MeshStandardMaterial({ color: 0xb4b0a6, roughness: 0.92 })); W.dam.position.set(50, 39.9, 0); W.dam.castShadow = W.dam.receiveShadow = true; W.add(W.dam);
    W.up = new THREE.Mesh(new THREE.CircleGeometry(19, 48), W.waterM('#3a6a78', 0.95, 8)); W.up.rotation.x = -Math.PI / 2; W.up.position.set(50, 41, 0); W.add(W.up);
    W.add(W.box(4, 1, 4, conc, 50, 40.2, 0, 0.1));
    // tunnel
    const pts = [[50, 39.6, 0], [44, 36, 0], [20, 14, 0], [-30, -2, 0], [MC[0], MC[1] + 1, 0], [-72, -1, 0], [-82, 0, 0]].map(a => new THREE.Vector3(...a));
    W.tun = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 1.8, 12), new THREE.MeshStandardMaterial({ color: 0x9ab0c0, roughness: 0.5, transparent: true, opacity: 0.4, depthWrite: false })); W.add(W.tun);
    const fp = pts.map(v => [v.x, v.y + 0.2, v.z + 0.4]); W.fUp = W.add(W.flow([...fp].reverse(), '#5ab8ff', 0.6, 6)); W.fDn = W.add(W.flow(fp, '#5ab8ff', 0.6, 6));
    // machine cavern
    const MG = new THREE.Group(); MG.position.set(...MC); W.add(MG); W.mach = MG;
    MG.add(W.box(16, 14, 12, new THREE.MeshStandardMaterial({ color: 0x5a5a60, roughness: 1, transparent: true, opacity: 0.35, depthWrite: false }), 0, 3, 0, 0.1));
    MG.add(new THREE.Mesh(new THREE.TorusGeometry(3.2, 1.1, 12, 40), W.mat.steel)); MG.children[1].rotation.x = Math.PI / 2;
    W.run = new THREE.Group(); MG.add(W.run); for (let k = 0; k < 12; k++) { const b = W.box(0.3, 1.4, 2.4, W.mat.brass, 0, 0, 0, 0.02); b.position.set(Math.cos(k * Math.PI / 6) * 1.4, 0, Math.sin(k * Math.PI / 6) * 1.4); b.rotation.y = -k * Math.PI / 6 + 0.5; W.run.add(b); }
    MG.add(W.cyl(0.4, 0.4, 6, W.mat.steel, 0, 3, 0, 10));
    W.mg = W.cyl(3, 3, 3.6, new THREE.MeshStandardMaterial({ color: 0x4a5a6a, metalness: 0.6, roughness: 0.4, emissive: 0x000000 }), 0, 7.4, 0, 32); MG.add(W.mg);
    // solar farm
    W.solar = new THREE.Group(); W.add(W.solar);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const x = -40 + i * 8, z = 62 + j * 9, y = hgt(x, z); const pnl = W.box(7, 0.2, 4, W.pbr('blue_metal_plate', { rep: 1, tint: '#2a3a6a' }), x, y + 2, z, 0.02); pnl.rotation.x = 0.45; W.solar.add(pnl); W.solar.add(W.box(0.2, 2, 0.2, W.mat.galv, x, y + 1, z, 0.01)); }
    // city
    W.win = []; for (let i = 0; i < 16; i++) { const x = -150 + (i % 4) * 12, z = -90 + Math.floor(i / 4) * 14, h = 8 + r() * 26; W.add(W.box(9, h, 9, W.pbr('white_plaster_02', { rep: 2, tint: '#e0dcd4' }), x, h / 2, z, 0.1)); for (let k = 2; k < h - 1; k += 3) { const w = W.box(9.1, 0.8, 9.1, new THREE.MeshBasicMaterial({ color: 0xffd890 }), x, k, z, 0.01); W.add(w); W.win.push(w); } }
    // power flows
    W.pIn = W.add(W.flow([[-10, 10, 70], [-30, 10, 40], [-46, 8, 10], [MC[0], MC[1] + 9, 0]], '#ffd84a', 0.45, 6));
    W.pOut = W.add(W.flow([[MC[0], MC[1] + 9, 0], [-80, 14, -30], [-120, 16, -60], [-140, 16, -70]], '#ffd84a', 0.45, 6));
    // pylons
    [[-30, 40], [-80, -30], [-120, -60]].forEach(([x, z]) => { const y = hgt(x, z); [-1, 1].forEach(s => W.add(W.box(0.4, 16, 0.4, W.mat.galv, x + s * 1.6, y + 8, z, 0.01))); W.add(W.box(6, 0.4, 0.4, W.mat.galv, x, y + 15.6, z, 0.01)); });
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    W.hill.visible = !xr; W.prof.visible = W.profTop.visible = xr; W.solar.visible = !xr;
    W.dam.visible = t > LS[3] - 0.2; W.dam.scale.y = Math.max(0.01, eo(pr(t, LS[3] - 0.2, LS[3] + 2)));
    const upOn = t > LS[3] + 1; W.up.visible = upOn;
    let lvl = 41; if (t > LS[7]) lvl = lerp(40.6, 44.5, sm(pr(t, LS[7], LS[8]))); if (t > LS[8]) lvl = lerp(44.5, 41.5, sm(pr(t, LS[8], LS[10])));
    const alt = t > LS[11]; if (alt) lvl = 43 + 1.5 * Math.sin((t - LS[11]) * 1.4); W.up.position.y = lvl; W.low.position.y = Math.max(0.14, 0.3 - (lvl - 41) * 0.04);
    const td = pr(t, LS[4], LS[5] - 0.3); W.tun.visible = t > LS[4]; const n = W.tun.geometry.index.count; W.tun.geometry.setDrawRange(0, Math.floor(n * (t > LS[5] ? 1 : td) / 6) * 6);
    W.mach.visible = t > LS[5] - 0.3;
    const pumping = (t > LS[6] && t < LS[8]) || (alt && Math.sin((t - LS[11]) * 1.4) > 0), gen = (t > LS[8] && t < LS[11]) || (alt && !pumping);
    fl(W.fUp, xr && pumping, 6); fl(W.fDn, xr && gen && t > LS[8] + 0.3, 6);
    const ramp = t > LS[10] && t < LS[11] ? sm(pr(t, LS[10] + 0.5, LS[10] + 3)) : 1;
    W.run.rotation.y = pumping ? t * 6 : gen ? -t * 6 * ramp : 0; W.mg.material.emissive.setRGB(gen ? 0.35 * ramp : pumping ? 0.05 : 0, gen ? 0.27 * ramp : pumping ? 0.2 : 0, pumping ? 0.4 : 0);
    fl(W.pIn, pumping && !s.night, 6); fl(W.pOut, gen && t > LS[9], 6);
    W.win.forEach(w => w.visible = !!s.night);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    const nt = Wt('none', 0);
    sh(0, nt, { cam: [30, 22, 130], cam2: [26, 20, 122], look: [-10, 6, 70], fov: 56, shadow: 120, focus: [-10, 6, 75] });
    sh(nt, L(1), { cam: [26, 20, 122], cam2: [22, 19, 116], look: [-10, 6, 70], fov: 56, shadow: 120, focus: [-10, 6, 75], night: true });
    const a1 = [-48, hgt(-48, 70) + 0.1, 72], l1 = [20, 16, 20], c1 = rob(a1, l1, 8.5, 3);
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] - 0.6, c1[1] + 0.2, c1[2] + 0.4], look: l1, fov: 56, shadow: 60, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle' } });
    sh(L(2), L(3), { cam: [-190, 90, 150], cam2: [-180, 86, 140], look: [-30, 14, 0], fov: 54, shadow: 110, focus: [-50, 10, 30] });
    sh(L(3), L(4), { cam: [90, 70, 70], cam2: [84, 68, 64], look: [50, 40, 0], fov: 56, shadow: 160, focus: [50, 40, 0] });
    sh(L(4), L(5), { cam: [0, 30, 150], cam2: [0, 28, 140], look: [0, 14, 0], fov: 58, shadow: 260, focus: [0, 14, 0], xray: true });
    sh(L(5), L(6), { cam: [MC[0] + 14, MC[1] + 10, 24], cam2: [MC[0] + 12, MC[1] + 9, 21], look: [MC[0], MC[1] + 3, 0], fov: 54, shadow: 60, focus: [MC[0], MC[1] + 3, 0], xray: true });
    sh(L(6), L(7), { cam: [-20, 24, 90], cam2: [-24, 22, 84], look: [-40, 4, 20], fov: 56, shadow: 200, focus: [-40, 4, 20], xray: true });
    sh(L(7), L(8), { cam: [0, 40, 150], cam2: [6, 42, 140], look: [10, 18, 0], fov: 58, shadow: 260, focus: [10, 18, 0], xray: true });
    sh(L(8), L(9), { cam: [0, 40, 150], cam2: [-6, 38, 140], look: [0, 14, 0], fov: 58, shadow: 260, focus: [0, 14, 0], xray: true, night: true });
    sh(L(9), L(10), { cam: [-10, 34, 36], cam2: [-14, 32, 32], look: [-90, 6, -40], fov: 56, shadow: 200, focus: [-90, 6, -40], xray: true, night: true });
    sh(L(10), L(11), { cam: [MC[0] + 10, MC[1] + 8, 16], cam2: [MC[0] + 8, MC[1] + 8, 13], look: [MC[0], MC[1] + 4, 0], fov: 50, shadow: 50, focus: [MC[0], MC[1] + 4, 0], xray: true, night: true });
    sh(L(11), L(12), { cam: [0, 50, 160], cam2: [0, 48, 150], look: [0, 14, 0], fov: 58, shadow: 260, focus: [0, 14, 0], xray: true });
    const aF = [50 - 20.5, 46, 4], lF = [-100, 0, 0], cF = rob(aF, lF, 11, 6);
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] + 1.2, cF[1] + 0.6, cF[2] + 1.2], look: [-40, 14, 0], fov: 56, shadow: 120, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['noon', 0, 'LOTS OF POWER AT NOON…', 'n'], ['battery', 1, 'A GIANT BATTERY?', 'n'], ['hill', 2, 'A HILL + A LOWER LAKE', 'n'], ['dam', 3, 'AN UPPER LAKE + DAM', 'n'], ['tunnel', 4, 'A TUNNEL THROUGH THE HILL', 'n'],
    ['ways', 5, 'MACHINES THAT WORK BOTH WAYS', 'ok'], ['pumps', 6, 'EXTRA POWER → PUMPS', 'n'], ['top', 7, 'WATER PUSHED UP', 'n'], ['night', 8, 'AT NIGHT: WATER FLOWS DOWN', 'p'], ['turbines', 9, 'TURBINES MAKE ELECTRICITY', 'ok'],
    ['minute', 10, 'FULL POWER IN ~1 MINUTE', 'ok'], ['years', 11, 'SAME WATER FOR YEARS', 'ok'], ['pumped', 12, 'PUMPED STORAGE POWER PLANT', 'ok']],
  pins: [],
}, AS);
