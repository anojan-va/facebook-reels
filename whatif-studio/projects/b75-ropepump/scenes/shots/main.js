// Rope pump — photoreal Three.js build reel. A village well at the origin; in xray shots the ground hides and a cut-away soil section shows the 30 m shaft.
// Rope loop: over the tyre wheel (centre y=1.2), down the open shaft at x=-0.45, round the guide block at y=-29.3, up inside the pipe at x=+0.45.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['dry_ground_01', 'castle_wall_slates', 'rocky_terrain_02', 'weathered_brown_planks', 'mud_cracked_dry_03'], mod: ['plastic_jerrycan', 'metal_jerrycan', 'wooden_bucket_02', 'shrub_03', 'dead_tree_trunk_02', 'ceramic_pot'] });
const WY = 1.75, WR = 0.45, BOT = -29.3, WL = -24, cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'goegap', sunI: 4.2, envI: 1.1 }, ground: { tex: 'dry_ground_01', rep: 3, radius: 160 },
  build(W) {
    const r = rngf(75);
    const stone = W.pbr('castle_wall_slates', { rep: 1 }), soil = W.pbr('rocky_terrain_02', { rep: 0.25, tint: '#9a7a5a' }), wood = W.pbr('weathered_brown_planks', { rep: 1 });
    // well ring (open cylinder)
    W.ring = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.8, 32, 1, true), new THREE.MeshStandardMaterial({ map: stone.map, normalMap: stone.normalMap, roughness: 0.9, side: THREE.DoubleSide })); W.ring.position.y = 0.4; W.add(W.ring);
    W.add(new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 32), new THREE.MeshStandardMaterial({ color: 0x8a8070, roughness: 0.9 }))); W.scene.children[W.scene.children.length - 1].rotation.x = Math.PI / 2; W.scene.children[W.scene.children.length - 1].position.y = 0.82;
    W.hole = new THREE.Mesh(new THREE.CircleGeometry(1.05, 32), new THREE.MeshBasicMaterial({ color: 0x050505 })); W.hole.rotation.x = -Math.PI / 2; W.hole.position.y = 0.03; W.add(W.hole);
    // old winch + bucket
    W.winch = W.group(W.box(0.15, 2.4, 0.15, wood, -1.3, 1.2, 0, 0.001), W.box(0.15, 2.4, 0.15, wood, 1.3, 1.2, 0, 0.001), W.box(2.8, 0.15, 0.15, wood, 0, 2.4, 0, 0.001));
    W.wRope = W.cyl(0.02, 0.02, 1, new THREE.MeshStandardMaterial({ color: 0xc8b080 }), 0, 0, 0, 6); W.add(W.wRope); W.wBucket = W.place('wooden_bucket_02', 0, 0, 0.9, 0, 0);
    // props
    for (let i = 0; i < 4; i++) W.place(i % 2 ? 'plastic_jerrycan' : 'metal_jerrycan', -2.2 - i * 0.6, 1.8 + (i % 2) * 0.3, 1, r() * 6, 0);
    W.place('ceramic_pot', 2.4, -1.6, 1.2, 0, 0); W.place('dead_tree_trunk_02', -6, -5, 1.4, 0.5, 0);
    for (let i = 0; i < 18; i++) { const a = r() * 6.28, d = 10 + r() * 30; W.place('shrub_03', Math.cos(a) * d, Math.sin(a) * d, 1.2 + r(), r() * 6); }
    // cut-away soil (shown in xray)
    W.cut = new THREE.Group(); W.add(W.cut);
    W.cut.add(W.box(16, 31, 0.4, soil, 0, -15.5, -1.0, 0.02), W.box(7.2, 31, 2, soil, -4.4, -15.5, 0, 0.02), W.box(7.2, 31, 2, soil, 4.4, -15.5, 0, 0.02), W.box(16, 2, 2.4, soil, 0, -32, 0, 0.02));
    W.cut.add(W.box(1.6, 30 + WL, 1.9, new THREE.MeshStandardMaterial({ color: 0x2a6aa8, transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false }), 0, (-31 + WL) / 2, 0, 0.001));
    W.cut.add(W.box(16.1, 0.08, 2.05, new THREE.MeshBasicMaterial({ color: 0x5ab0ff }), 0, WL, 0.02, 0.001));
    // rope loop path
    const pts = []; for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI; pts.push(new THREE.Vector3(WR * Math.cos(a), WY + WR * Math.sin(a), 0)); }
    for (let y = WY - 1; y > BOT; y -= 1) pts.push(new THREE.Vector3(-WR, y, 0)); for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * Math.PI; pts.push(new THREE.Vector3(WR * Math.cos(a), BOT + WR * Math.sin(a), 0)); }
    for (let y = BOT + 1; y < WY; y += 1) pts.push(new THREE.Vector3(WR, y, 0));
    W.loop = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.1); W.loopL = W.loop.getLength();
    W.rope = W.tube(pts.map(p => [p.x, p.y, p.z]).concat([[pts[0].x, pts[0].y, 0]]), 0.03, new THREE.MeshStandardMaterial({ color: 0xd8c890, roughness: 0.8 })); W.add(W.rope);
    W.np = Math.floor(W.loopL); W.pist = [...Array(W.np)].map(() => { const m = W.cyl(0.13, 0.13, 0.08, new THREE.MeshStandardMaterial({ color: 0xd82a1a, roughness: 0.4 }), 0, 0, 0, 20); W.add(m); return m; });
    W.drops = [...Array(30)].map(() => { const m = W.sph(0.03, new THREE.MeshBasicMaterial({ color: 0x8ad0ff }), 0, 0, 0); m.userData = { ph: r(), y: -2 - r() * 20 }; W.add(m); return m; });
    // pipe, guide, wheel, crank, spout
    W.pipe = W.cyl(0.16, 0.16, 30.2, new THREE.MeshStandardMaterial({ color: 0x5a8ad8, transparent: true, opacity: 0.35, roughness: 0.2, depthWrite: false }), WR, (BOT + 0.3 + 1.0) / 2, 0, 20); W.add(W.pipe);
    W.pw = W.cyl(0.14, 0.14, 1, new THREE.MeshStandardMaterial({ color: 0x3a8ae8, transparent: true, opacity: 0.6, roughness: 0.1 }), WR, 0, 0, 16); W.add(W.pw);
    W.guide = W.group(W.box(1.4, 0.5, 0.6, new THREE.MeshStandardMaterial({ color: 0x9a9a9a, roughness: 0.7 }), 0, BOT - 0.2, 0, 0.01));
    W.wheelG = new THREE.Group(); W.wheelG.position.set(0, WY, 0); W.add(W.wheelG); W.wheelG.add(new THREE.Mesh(new THREE.TorusGeometry(WR, 0.11, 12, 32), new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.85 })));
    for (let k = 0; k < 4; k++) { const s = W.box(0.05, WR * 2, 0.05, new THREE.MeshStandardMaterial({ color: 0x6a6a6a, metalness: 0.7 }), 0, 0, 0, 0.001); s.rotation.z = k * Math.PI / 4; W.wheelG.add(s); }
    W.crank = new THREE.Group(); W.wheelG.add(W.crank); W.crank.add(W.box(0.05, 0.6, 0.05, new THREE.MeshStandardMaterial({ color: 0x6a6a6a, metalness: 0.7 }), 0, -0.3, 0.3, 0.001), W.box(0.06, 0.06, 0.35, new THREE.MeshStandardMaterial({ color: 0x3a2a1a }), 0, -0.6, 0.45, 0.001));
    W.frame = W.group(W.box(0.12, WY, 0.12, wood, 0, WY / 2, -0.35, 0.001), W.box(0.12, WY, 0.12, wood, 0, WY / 2, 0.35, 0.001), W.box(0.08, 0.08, 0.8, new THREE.MeshStandardMaterial({ color: 0x6a6a6a, metalness: 0.7 }), 0, WY, 0, 0.001));
    W.spout = W.group(W.box(0.12, 0.12, 1.3, new THREE.MeshStandardMaterial({ color: 0x5a8ad8 }), WR, 1.08, 0.65, 0.001)); W.pBucket = W.place('wooden_bucket_02', WR, 1.5, 1, 0, 0);
    W.gush = W.flow([[WR, 1.05, 1.3], [WR, 0.8, 1.48], [WR, 0.35, 1.5]], '#6ac0ff', 0.06, 3); W.add(W.gush);
    W.fillW = W.cyl(0.2, 0.2, 0.02, new THREE.MeshStandardMaterial({ color: 0x3a8ad8, roughness: 0.05 }), WR, 0.1, 1.5, 20); W.add(W.fillW);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const xr = !!s.xray; W.ground.visible = !xr; W.cut.visible = xr; W.hole.visible = !xr;
    // old winch until the pump is built
    const wOn = t < LS[2]; W.winch.visible = W.wRope.visible = wOn; const by = lerp(-3, 1.6, (t * 0.06) % 1); if (W.wBucket) { W.wBucket.visible = wOn; W.wBucket.position.set(0, by, 0); } W.wRope.scale.y = 2.4 - by - 0.4; W.wRope.position.set(0, (2.4 + by + 0.4) / 2, 0);
    // pump parts in order
    const ropeOn = t > LS[2] - 0.3, pOn = t > Wt('piston', 3) - 0.5, pipeK = eo(pr(t, LS[4], LS[5] - 1)), gOn = t > Wt('guide', 5) - 0.5, whOn = t > Wt('wheel', 6) - 0.5;
    W.rope.visible = ropeOn; W.pipe.visible = t > LS[4]; W.pipe.position.y = (BOT + 1.3) / 2 + (1 - pipeK) * 30; W.guide.visible = gOn; W.wheelG.visible = W.frame.visible = whOn;
    const turning = t > Wt('turns', 8) - 0.5; const off = turning ? (t - (Wt('turns', 8) - 0.5)) * 1.6 : 0; W.wheelG.rotation.z = -off / WR;
    const nShow = pOn ? Math.min(W.np, Math.ceil(W.np * pr(t, Wt('piston', 3) - 0.5, LS[4]))) : 0; const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    W.pist.forEach((m, i) => { m.visible = i < nShow; const u = ((i / W.np) + off / W.loopL) % 1; const p = W.loop.getPointAt(u), tg = W.loop.getTangentAt(u); m.position.copy(p); m.quaternion.copy(q.setFromUnitVectors(Y, tg)); });
    const wl = turning ? lerp(WL, 1.0, pr(t, Wt('turns', 8), LS[10] - 0.3)) : WL; W.pw.visible = t > LS[4] + 1; W.pw.scale.y = wl - BOT; W.pw.position.y = (wl + BOT) / 2;
    W.drops.forEach(m => { const u = m.userData, f = (t * 1.2 + u.ph) % 1; m.visible = t > LS[9] - 0.3 && t < LS[10]; m.position.set(WR + 0.1 * Math.sin(u.ph * 20), u.y - f * 0.25, 0.1); });
    W.spout.visible = whOn; if (W.pBucket) W.pBucket.visible = t > LS[10] - 1; const gu = t > LS[10] - 0.2; fl(W.gush, gu, 3); W.fillW.visible = gu; const fk = cl((t - LS[10]) / 6); W.fillW.position.y = 0.1 + fk * 0.45; W.fillW.scale.setScalar(0.85 + fk * 0.35);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [3.2, 2.2, 5], cam2: [2.7, 2.4, 4.4], look: [0, 1.2, 0], fov: 54, shadow: 14, focus: [-1.6, 0, 1.4], robot: { at: [-1.6, 0, 1.4], ry: 0.9, anim: 'Idle' } });
    sh(L(1), L(2), { cam: [-1.5, 1.6, 6.5], cam2: [-1, 1.7, 5.8], look: [-0.5, 1.2, 0], fov: 54, shadow: 14, focus: [-1.6, 0, 1.4], robot: { at: [-1.6, 0, 1.4], ry: 0.5, anim: 'Idle' } });
    sh(L(2), L(3), { cam: [1, -13, 46], cam2: [1, -13, 42], look: [0, -14, 0], fov: 50, shadow: 30, focus: [0, -14, 0], xray: true });
    sh(L(3), L(4), { cam: [1.8, -9, 5], cam2: [1.4, -10, 4.3], look: [0, -10.5, 0], fov: 50, shadow: 14, focus: [0, -10, 0], xray: true });
    sh(L(4), L(5), { cam: [1.5, -12, 40], cam2: [1.5, -13, 37], look: [0, -13, 0], fov: 50, shadow: 30, focus: [0, -13, 0], xray: true });
    sh(L(5), L(6), { cam: [1.8, -27.5, 5.5], cam2: [1.4, -28, 4.8], look: [0, -29, 0], fov: 50, shadow: 14, focus: [0, -29, 0], xray: true });
    sh(L(6), L(7), { cam: [2.6, 2.8, 4.6], cam2: [2.2, 2.6, 4.0], look: [0, 1.4, 0], fov: 50, shadow: 14, focus: [0, 1.2, 0] });
    sh(L(7), L(8), { cam: [1.2, -10, 34], cam2: [1.2, -11, 31], look: [0, -11, 0], fov: 52, shadow: 30, focus: [0, -11, 0], xray: true });
    sh(L(8), L(9), { cam: [1.6, 2.4, 5.6], cam2: [1.2, 2.3, 5.1], look: [-0.8, 1.2, 0.3], fov: 52, shadow: 14, focus: [-1.6, 0, 1.3], robot: { at: [-1.6, 0, 1.3], ry: 0.4, anim: 'Idle' } });
    sh(L(9), L(10), { cam: [0.55, -10.6, 2.6], cam2: [0.5, -11.6, 2.3], look: [WR, -11.5, 0], fov: 46, shadow: 10, focus: [WR, -11.5, 0], xray: true });
    sh(L(10), L(11), { cam: [2.4, 1.6, 3.8], cam2: [2.1, 1.5, 3.4], look: [WR, 0.8, 1.2], fov: 50, shadow: 10, focus: [WR, 0.6, 0.6] });
    sh(L(11), L(12), { cam: [6, 3.5, 8], cam2: [5, 3.2, 7], look: [-0.5, 0.8, 0], fov: 54, shadow: 20, focus: [0, 0.8, 0] });
    sh(L(12), D + 1, { cam: [3, 2.1, 5.2], cam2: [3.4, 2.3, 5.9], look: [-0.3, 1, 0], fov: 54, shadow: 14, focus: [-1.3, 0, 1.4], robot: { at: [-1.3, 0, 1.4], ry: 0.7, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['thirty', 0, '30 M DEEP WELL', 'n'], ['exhausting', 0, 'ONE BUCKET AT A TIME', 'p'], ['cheap', 1, 'CHEAP PARTS, EASY FIX', 'n'], ['rope', 2, 'LOOP OF ROPE', 'n'], ['piston', 3, 'PISTON EVERY METRE', 'n'], ['pipe', 4, 'PIPE INTO THE WATER', 'n'],
    ['guide', 5, 'GUIDE BLOCK', 'n'], ['tyre', 6, 'TYRE WHEEL + CRANK', 'n'], ['inside', 7, 'UP INSIDE THE PIPE', 'n'], ['lifts', 8, 'EACH PISTON LIFTS WATER', 'ok'], ['fast', 9, 'TOO FAST TO SLIP BACK', 'ok'], ['spout', 10, 'WATER GUSHES OUT', 'ok'],
    ['little', 11, 'MORE WATER, LOW COST', 'ok'], ['pump', 12, 'ROPE PUMP', 'ok']],
  pins: [],
}, AS);
