// Fairy-tale castle on a rocky ridge (1 unit = 2 m). Ridge = lathe scaled 2.6x along x, plateau top at RT (radius 11 -> 28.6 x 11). Pointed cap blasted away (line 2).
// Switchback road on the +z face with horse carts; steam crane; Palas (main hall) at x=-10 with brick core -> pale stone cladding; hidden steel frame (x-ray); towers + roofs; interior services (x-ray).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['alps_field', 'hilly_terrain_01'], tex: ['rock_wall_10', 'red_brick_03', 'sandstone_blocks_08', 'white_plaster_02', 'forest_ground_04', 'castle_wall_slates', 'dry_ground_rocks'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const RT = 40, SX = 2.6, PROF = [[45, 0], [34, 8], [24, 18], [16, 30], [12, 37], [11, 39.4], [11, 40]];
const rAt = y => { for (let i = 0; i < PROF.length - 1; i++) { const [r0, y0] = PROF[i], [r1, y1] = PROF[i + 1]; if (y <= y1) return lerp(r0, r1, (y - y0) / (y1 - y0)); } return 11; };
const PAL = { x: -10, w: 20, h: 14, d: 9 }, GH = { x: 16, w: 10, h: 9, d: 12 };
const ROAD = (() => { const K = [[-75, 0], [45, 12], [-42, 24], [26, 33], [-8, 39.6]], pts = []; for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < 14; j++) { const u = j / 14, x = lerp(K[i][0], K[i + 1][0], u), y = lerp(K[i][1], K[i + 1][1], u); const r = rAt(y), zz = Math.sqrt(Math.max(1, r * r - (x / SX) ** 2)); pts.push([x, y + 0.4, zz + 0.9]); } const L = K[K.length - 1]; pts.push([L[0], L[1] + 0.4, Math.sqrt(121 - (L[0] / SX) ** 2) - 1]); return pts; })();
const roadAt = u => { const f = Math.max(0, Math.min(0.9999, u)) * (ROAD.length - 1), i = Math.floor(f), k = f - i; return ROAD[i].map((v, a) => lerp(v, ROAD[i + 1][a], k)); };

reel({
  env: { hdri: 'alps_field', sunI: 3.0, envI: 1.0, skyRadius: 320, skyHeight: 10 }, ground: { tex: 'forest_ground_04', rep: 30, radius: 330, tint: '#7a8a5a' },
  build(W) {
    const r = rngf(139), rock = W.pbr('rock_wall_10', { rep: 14, tint: '#a8a090' }), brick = W.pbr('red_brick_03', { rep: 3 }), stoneP = W.pbr('sandstone_blocks_08', { rep: 3, tint: '#f4eee2' }), slate = W.pbr('castle_wall_slates', { rep: 4, tint: '#5a6a80' }), steel = M(0x4a6a9a, 0.35, 0.8);
    // ridge
    const lg = new THREE.LatheGeometry(PROF.map(([x, y]) => new THREE.Vector2(x, y)), 64); W.ridge = new THREE.Mesh(lg, rock); W.ridge.scale.x = SX; W.ridge.receiveShadow = W.ridge.castShadow = true; W.add(W.ridge);
    W.top = new THREE.Mesh(new THREE.CircleGeometry(11, 48), W.pbr('dry_ground_rocks', { rep: 3, tint: '#b8b0a0' })); W.top.rotation.x = -Math.PI / 2; W.top.scale.x = SX; W.top.position.y = RT + 0.02; W.top.receiveShadow = true; W.add(W.top);
    W.cap = new THREE.Mesh(new THREE.ConeGeometry(11, 11, 48), rock); W.cap.scale.x = SX; W.cap.position.y = RT + 5.5; W.cap.castShadow = true; W.add(W.cap);
    W.blast = W.smoke(0, RT + 4, 0, 18, 30, 0xc8b8a0, 51); W.add(W.blast); W.flashes = [...Array(8)].map((_, k) => W.add(W.sph(1.2, glow(0xffc04a, 2), (k - 3.5) * 5, RT + 2 + (k % 3), (k % 2 ? 3 : -3), 10)));
    W.lake = W.add(W.pool(300, 120, '#3a6a8a', 0.9, 20)); W.lake.position.set(-30, 0.3, -190);
    // road + carts
    W.road = []; for (let i = 0; i < ROAD.length - 1; i++) { const a = new THREE.Vector3(...ROAD[i]), b = new THREE.Vector3(...ROAD[i + 1]), L = a.distanceTo(b); const m = W.box(2.2, 0.3, L + 0.2, flat(W.pbr('dry_ground_rocks', { rep: 1, tint: '#c8b898' })), 0, 0, 0, 0.02); m.position.copy(a).lerp(b, 0.5); m.lookAt(b); W.add(m); W.road.push(m); }
    W.carts = [...Array(3)].map(() => { const g = new THREE.Group(); W.add(g); g.add(W.box(1.4, 0.6, 2.2, M(0x6a4a2a, 0.9), 0, 0.9, 0, 0.05)); g.add(W.box(1.2, 0.5, 1.6, stoneP, 0, 1.4, 0, 0.05));
      [-1, 1].forEach(s => g.add(W.cyl(0.45, 0.45, 0.12, M(0x3a2a1a, 0.9), s * 0.75, 0.45, 0, 12).rotateZ(Math.PI / 2)));
      const horse = new THREE.Group(); horse.position.z = 2.2; g.add(horse); horse.add(W.box(0.6, 0.7, 1.6, M(0x5a3a22, 0.8), 0, 1.3, 0, 0.1)); horse.add(W.box(0.35, 0.7, 0.5, M(0x5a3a22, 0.8), 0, 1.8, 0.9, 0.08)); [[-0.2, -0.6], [0.2, -0.6], [-0.2, 0.6], [0.2, 0.6]].forEach(([x, z]) => horse.add(W.box(0.14, 1.0, 0.14, M(0x4a2a1a, 0.8), x, 0.5, z, 0.02))); return g; });
    // steam crane
    W.crane = new THREE.Group(); W.crane.position.set(4, RT, 5); W.add(W.crane); W.crane.add(W.box(3, 1.2, 3, M(0x3a3a3a, 0.7, 0.4), 0, 0.6, 0, 0.1)); W.crane.add(W.cyl(0.7, 0.7, 2.2, M(0x2a2a2a, 0.5, 0.6), -0.6, 2.2, 0, 14)); W.crane.add(W.cyl(0.15, 0.15, 1.6, M(0x1a1a1a, 0.6, 0.5), -0.6, 4, 0, 8));
    W.crane.add(W.box(0.4, 9, 0.4, M(0x6a4a2a, 0.9), 0.8, 5.7, 0, 0.02)); W.jib = new THREE.Group(); W.jib.position.set(0.8, 9.5, 0); W.crane.add(W.jib); W.jib.add(W.line([0, 0, 0], [0, 0.5, 9], 0.2, M(0x6a4a2a, 0.9)));
    W.load = W.add(W.box(1.6, 1.0, 1.2, stoneP, 0, 0, 0, 0.05)); W.steam = W.smoke(3.4, RT + 5, 5, 1.5, 12, 0xffffff, 53); W.add(W.steam);
    // Palas: brick core, cladding, windows, roof, turrets, balcony
    W.brick = W.add(W.box(PAL.w - 0.2, PAL.h, PAL.d - 0.2, brick, PAL.x, RT + PAL.h / 2, 0, 0.1)); W.clad = W.add(W.box(PAL.w + 0.1, PAL.h, PAL.d + 0.1, stoneP, PAL.x, RT + PAL.h / 2, 0, 0.1));
    W.wins = []; [-1, 1].forEach(s => { for (let fl = 0; fl < 3; fl++) for (let k = 0; k < 7; k++) { const w = W.box(1.0, 2.0, 0.12, M(0x1a2030, 0.3, 0.4), PAL.x - 7.8 + k * 2.6, RT + 3 + fl * 4, s * (PAL.d / 2 + 0.08), 0.02); W.add(w); W.wins.push(w); } });
    const tri = new THREE.Shape(); tri.moveTo(-PAL.d / 2 - 0.4, 0); tri.lineTo(PAL.d / 2 + 0.4, 0); tri.lineTo(0, 6); tri.closePath(); const rg = new THREE.ExtrudeGeometry(tri, { depth: PAL.w + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(PAL.w + 0.6) / 2);
    W.roof = new THREE.Mesh(rg, slate); W.roof.rotation.y = Math.PI / 2; W.roof.position.set(PAL.x, RT + PAL.h, 0); W.roof.castShadow = true; W.add(W.roof);
    const turret = (x, z, rr, h, y0) => { const g = new THREE.Group(); g.position.set(x, y0, z); W.add(g); g.add(W.cyl(rr, rr, h, stoneP, 0, h / 2, 0, 20)); const c = new THREE.Mesh(new THREE.ConeGeometry(rr * 1.25, rr * 3.2, 20), slate); c.position.y = h + rr * 1.6; c.castShadow = true; g.add(c); return g; };
    W.turrets = [[PAL.x - PAL.w / 2, PAL.d / 2], [PAL.x + PAL.w / 2, PAL.d / 2], [PAL.x - PAL.w / 2, -PAL.d / 2], [PAL.x + PAL.w / 2, -PAL.d / 2]].map(([x, z]) => turret(x, z, 1.1, PAL.h + 3, RT));
    W.mainTower = turret(3, -4, 2.3, 27, RT); W.stairTower = turret(-1, 4.6, 1.5, 19, RT);
    W.gate = W.add(W.box(GH.w, GH.h, GH.d, brick, GH.x, RT + GH.h / 2, 0, 0.1)); W.gateTurrets = [-1, 1].map(s => turret(GH.x + GH.w / 2, s * GH.d / 2, 1.0, GH.h + 2.5, RT));
    W.gateRoof = new THREE.Mesh(new THREE.ConeGeometry(7.5, 4, 4), slate); W.gateRoof.rotation.y = Math.PI / 4; W.gateRoof.scale.set(GH.w / 10.6, 1, GH.d / 10.6); W.gateRoof.position.set(GH.x, RT + GH.h + 2, 0); W.add(W.gateRoof);
    W.walls = [-1, 1].map(s => W.add(W.box(GH.x - GH.w / 2 - (PAL.x + PAL.w / 2), 4, 0.8, stoneP, (GH.x - GH.w / 2 + PAL.x + PAL.w / 2) / 2, RT + 2, s * 7.6, 0.05)));
    W.balcony = W.add(W.box(6, 0.4, 2.4, stoneP, PAL.x - 4, RT + 11, -PAL.d / 2 - 1.2, 0.05)); W.balRail = W.add(W.box(6, 1.0, 0.25, stoneP, PAL.x - 4, RT + 11.7, -PAL.d / 2 - 2.3, 0.02));
    // x-ray: ghost Palas, steel frame, floors, services
    W.xray = []; const gh = W.box(PAL.w + 0.1, PAL.h, PAL.d + 0.1, seeThrough(0xf4eee2, 0.14), PAL.x, RT + PAL.h / 2, 0, 0.01); W.add(gh); W.xray.push(gh);
    W.frame = new THREE.Group(); W.add(W.frame); W.frameParts = [];
    for (let k = 0; k <= 5; k++) for (const z of [-3.6, 3.6]) { const c = W.box(0.35, PAL.h - 0.5, 0.35, steel, PAL.x - 9 + k * 3.6, RT + (PAL.h - 0.5) / 2, z, 0.02); W.frame.add(c); W.frameParts.push({ m: c, o: k / 12 }); }
    for (const y of [4, 8, 12, 13.6]) { for (const z of [-3.6, 3.6]) { const b = W.box(18.4, 0.4, 0.3, steel, PAL.x, RT + y, z, 0.02); W.frame.add(b); W.frameParts.push({ m: b, o: 0.4 + y / 40 }); } for (let k = 0; k <= 5; k++) { const b = W.box(0.3, 0.35, 7.5, steel, PAL.x - 9 + k * 3.6, RT + y, 0, 0.02); W.frame.add(b); W.frameParts.push({ m: b, o: 0.45 + y / 40 + k / 40 }); } }
    W.floors = [4, 8, 12].map(y => { const f = W.box(PAL.w - 0.6, 0.2, PAL.d - 0.6, seeThrough(0xd8c8a8, 0.35), PAL.x, RT + y - 0.2, 0, 0.01); W.add(f); return f; });
    W.pipes = [-16, -8, -2].map(x => W.add(W.flow([[x, RT + 0.5, -3], [x, RT + 13, -3]], '#4ab8ff', 0.18, 2)));
    W.taps = [4, 8, 12].map(y => W.add(W.flow([[-16, RT + y + 0.8, -3], [-2, RT + y + 0.8, -3]], '#4ab8ff', 0.1, 1.5)));
    W.furnace = W.add(W.box(2, 1.6, 2, glow(0xff7a2a, 1.4), -12, RT + 0.9, 2, 0.05));
    W.heat = [-14, -10, -5].map(x => W.add(W.flow([[-12, RT + 1.6, 2], [x, RT + 3, 2.5], [x, RT + 12.5, 2.5]], '#ff9a4a', 0.22, 1.2)));
    W.phone = new THREE.Group(); W.phone.position.set(-7, RT + 8.9, 0); W.add(W.phone); W.phone.add(W.box(1.2, 0.6, 1.0, M(0x2a1a12, 0.5, 0.3), 0, 0, 0, 0.05)); W.phone.add(W.box(1.4, 0.25, 0.35, M(0x1a1a1a, 0.4, 0.4), 0, 0.5, 0, 0.05)); W.phone.add(W.box(1.6, 0.9, 1.4, M(0x6a4a2a, 0.8), 0, -0.75, 0, 0.05));
    W.rings = [0, 1, 2].map(k => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 30), glow(0xffe08a, 1.6)); m.position.set(-7, RT + 9.6, 0); W.add(m); return m; });
    W.sparkle = W.smoke(0, RT + 18, 0, 22, 14, 0xffe08a, 57); W.add(W.sparkle);
    // slope boulders + shrubs
    for (let i = 0; i < 70; i++) { const a = r() * 6.28, y = 2 + r() * 34, rr = rAt(y) - 0.6; const x = Math.cos(a) * rr * SX, z = Math.sin(a) * rr; if (z > 0 && Math.abs(x) < 70 && i % 3 === 0) continue; W.place(i % 2 ? 'boulder_01' : 'shrub_04', x, z, 2 + r() * 3, r() * 6, y); }
    // forest
    for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 60 + r() * 100; if (Math.sin(a) * d < -120) continue; W.place(i % 5 ? (i % 2 ? 'shrub_03' : 'shrub_04') : 'boulder_01', Math.cos(a) * d * 1.5, Math.sin(a) * d, 4 + r() * 5, r() * 6, 0); }
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!W.shot?.xray;
    const bk = t > LS[2] ? sm(pr(t, LS[2] + 0.8, LS[3] - 0.3)) : 0; W.cap.visible = bk < 0.99; W.cap.scale.y = Math.max(0.01, 1 - bk); W.cap.position.y = RT + 5.5 * (1 - bk);
    W.blast.userData.update(t, t > LS[2] + 0.5 && t < LS[3] + 0.5 ? 1 : 0, 2); W.flashes.forEach((f, k) => { const p = ((t - LS[2] - 0.4 - k * 0.35) % 3); f.visible = t > LS[2] + 0.4 && t < LS[3] - 0.5 && p > 0 && p < 0.25; f.scale.setScalar(1 + p * 8); });
    const rk = t > LS[3] ? pr(t, LS[3], LS[4] - 0.3) : 0; W.road.forEach((m, i) => m.visible = i / W.road.length < rk || t > LS[4]);
    W.carts.forEach((g, k) => { const on = t > LS[3] + 2 && t < LS[5] + 1; g.visible = on; const u = ((t - LS[3]) * 0.09 + k * 0.33) % 1; const p = roadAt(u), q = roadAt(u + 0.01); g.position.set(p[0], p[1] - 0.2, p[2]); g.lookAt(q[0], p[1] - 0.2, q[2]); });
    const crOn = t > LS[4] && t < LS[7]; W.crane.visible = crOn; W.jib.rotation.y = -0.8 + Math.sin((t - LS[4]) * 0.9) * 0.9; W.steam.userData.update(t, crOn ? 1 : 0, 1);
    const cyc = ((t - LS[4]) % 3) / 3; W.load.visible = crOn && t < LS[6]; const jp = new THREE.Vector3(0, 0.5, 9).applyAxisAngle(new THREE.Vector3(0, 1, 0), W.jib.rotation.y).add(new THREE.Vector3(4.8, RT + 9.5, 5)); W.load.position.set(jp.x, lerp(RT + 1, RT + 7.5, sm(cyc)), jp.z);
    // walls
    const wk = t > LS[5] ? sm(pr(t, LS[5], LS[5] + 2)) : 0, ck = t > LS[5] + 1.8 ? sm(pr(t, LS[5] + 1.8, LS[6] - 0.2)) : 0;
    W.brick.visible = wk > 0.01 && !xr; W.brick.scale.y = Math.max(0.02, wk); W.brick.position.y = RT + PAL.h * wk / 2;
    W.clad.visible = ck > 0.01 && !xr; W.clad.scale.y = Math.max(0.02, ck); W.clad.position.y = RT + PAL.h * ck / 2; W.wins.forEach(w => w.visible = !xr && ck > (w.position.y - RT) / PAL.h);
    W.gate.visible = wk > 0.01; W.gate.scale.y = Math.max(0.02, wk); W.gate.position.y = RT + GH.h * wk / 2; W.walls.forEach(m => m.visible = ck > 0.5);
    // steel frame
    const fk = t > LS[6] ? pr(t, LS[6] + 0.3, LS[7] - 1) : 0; W.frame.visible = xr && t > LS[6] && t < LS[8]; W.frameParts.forEach(({ m, o }) => m.visible = fk > o);
    // towers + roofs
    const tk = t > LS[7] ? pr(t, LS[7], LS[8] - 0.3) : 0, grow = (g, o) => { const k = sm(Math.max(0, Math.min(1, (tk - o) * 2.2))); g.visible = k > 0.01; g.scale.y = Math.max(0.02, k); };
    const done = t > LS[8]; [W.roof, W.gateRoof].forEach(m => { const k = done ? 1 : sm(Math.max(0, Math.min(1, tk * 2.5 - 0.3))); m.visible = k > 0.01 && !(xr && m === W.roof); m.scale.y = Math.max(0.02, k); });
    W.turrets.forEach((g, i) => { grow(g, 0.1 + i * 0.05); if (done) { g.visible = true; g.scale.y = 1; } if (xr) g.visible = false; }); [W.mainTower, W.stairTower, ...W.gateTurrets].forEach((g, i) => { grow(g, i * 0.08); if (done) { g.visible = true; g.scale.y = 1; } });
    W.balcony.visible = W.balRail.visible = t > LS[8] && !xr;
    // interior services
    const ins = xr && t > LS[8]; W.floors.forEach(f => f.visible = ins);
    const wt = Wt('water', 9), ht = Wt('heating', 9), pt = Wt('telephone', 9);
    W.pipes.forEach(f => fl(f, ins && t > Math.min(wt, LS[8] + 1.5), 2)); W.taps.forEach(f => fl(f, ins && t > wt, 1.5));
    W.furnace.visible = ins && t > ht - 0.8; W.heat.forEach(f => fl(f, ins && t > ht - 0.5, 1.2));
    W.phone.visible = ins && t > pt - 1.2; W.rings.forEach((m, k) => { const p = ((t - pt) * 0.8 + k / 3) % 1; m.visible = ins && t > pt - 0.2; m.scale.setScalar(0.5 + p * 2.5); m.material.opacity = 1 - p; m.rotation.y = 0; });
    W.sparkle.userData.update(t, t > LS[11] && t < LS[12] + 1 ? 1 : 0, 1);
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [95, 45, 135], cam2: [85, 44, 122], look: [0, 30, 0], fov: 56, shadow: 160 });
    const a1 = [-14, RT + 5.6, 0], c1 = [-6.5, RT + 8, 8.5];
    sh(L(1), L(2), { cam: c1, cam2: [-6, RT + 5.8, 9], look: [-15, RT + 5.6, -1], fov: 58, shadow: 20, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'No' } });
    sh(L(2), L(3), { cam: [55, 54, 62], cam2: [50, 52, 56], look: [0, RT + 3, 0], fov: 58, shadow: 80 });
    sh(L(3), L(4), { cam: [45, 32, 115], cam2: [38, 34, 108], look: [0, 20, 20], fov: 58, shadow: 140 });
    sh(L(4), L(5), { cam: [28, 50, 40], cam2: [25, 49, 36], look: [2, RT + 3, 2], fov: 58, shadow: 60 });
    sh(L(5), L(6), { cam: [-4, 48, 36], cam2: [-6, 49, 33], look: [-10, RT + 6, 0], fov: 58, shadow: 50 });
    sh(L(6), L(7), { cam: [-32, 58, 30], cam2: [-28, 57, 28], look: [-10, RT + 7, 0], fov: 58, shadow: 50, xray: true });
    sh(L(7), L(8), { cam: [42, 46, 58], cam2: [38, 50, 52], look: [-2, RT + 10, 0], look2: [-2, RT + 16, 0], fov: 60, shadow: 80 });
    sh(L(8), L(9), { cam: [-26, 52, 24], cam2: [-24, 51, 22], look: [-10, RT + 7, 0], fov: 58, shadow: 50, xray: true });
    sh(L(9), L(10), { cam: [-20, 50, 17], cam2: [-17, 49.5, 15], look: [-9, RT + 7, 0], fov: 58, shadow: 50, xray: true });
    sh(L(10), L(11), { cam: [-13, RT + 13, -7], cam2: [-14, RT + 13.2, -8], look: [-40, 14, -170], look2: [-10, 14, -170], fov: 62, shadow: 60 });
    sh(L(11), L(12), { cam: [115, 62, 100], cam2: [100, 58, 90], look: [0, RT + 12, 0], fov: 56, shadow: 160 });
    const cF = [5.5, RT + 3, 20], lF = [-4, RT + 7, 0], aF = [2, RT + 0.02, 10.4];
    sh(L(12), D + 1, { cam: cF, cam2: [5.8, RT + 3.1, 20.6], look: lF, fov: 64, shadow: 40, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['ridge', 0, 'A STEEP ROCKY RIDGE', 'n'], ['flat', 1, 'HARDLY ANY FLAT GROUND', 'p'], ['blast', 2, 'BLAST A LEVEL BASE', 'n'], ['road', 3, 'A ROAD FOR HORSE CARTS', 'n'], ['crane', 4, 'A STEAM CRANE', 'n'],
    ['brick', 5, 'BRICK, CLAD IN PALE STONE', 'n'], ['steel', 6, 'A HIDDEN STEEL FRAME', 'ok'], ['Towers', 7, 'TOWERS AND POINTED ROOFS', 'n'], ['new', 8, 'BRAND-NEW TECHNOLOGY', 'n'], ['telephone', 9, 'WATER, HEATING, TELEPHONE', 'ok'],
    ['view', 10, 'MOUNTAINS AND LAKES', 'n'], ['inspired', 11, 'IT INSPIRED FAIRY-TALE CASTLES', 'ok'], ['Neuschwanstein', 12, 'NEUSCHWANSTEIN CASTLE', 'ok']],
  pins: [],
}, AS);
