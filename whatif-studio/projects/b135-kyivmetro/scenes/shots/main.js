// Arsenalna-style deep station (1 unit = 2 m). The hill is an extruded cut-away: its cut face is the plane z=0, the hill body lies at z<0, the city sits on top.
// Tunnels, hall and escalator shafts are half-tubes cut by the same plane, so the camera (z>0) looks straight into them.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, inView, glow, seeThrough } from '/library/kit110.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['leafy_grass', 'rocky_terrain_02', 'dirty_concrete', 'stone_tiles_02', 'marble_01', 'white_plaster_02', 'brick_wall_02'], mod: ['shrub_03', 'shrub_04'] });
const hY = x => 4 + 46 * Math.exp(-(((x + 5) / 62) ** 4)) - (x > 130 ? Math.min(4, (x - 130) * 0.4) : 0);
const TY = -2, TR = 2.6, EX = 40, E = [EX, hY(EX) - 1.5], MID = [10, 22], S = [-14, TY + 0.6];

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 2.8, envI: 1.0, skyRadius: 330, skyHeight: 10 }, ground: { tex: 'leafy_grass', rep: 20, radius: 340, tint: '#6a8a4a' },
  build(W) {
    if (W.ground) W.ground.position.y = -40;
    const r = rngf(135), earth = W.pbr('rocky_terrain_02', { rep: 0.04, tint: '#c8b090' }), grass = flat(W.pbr('leafy_grass', { rep: 0.05, tint: '#7a9a5a' })), conc = W.pbr('dirty_concrete', { rep: 2 }), iron = M(0x4a4a50, 0.45, 0.8);
    // hill cut-away
    const sh = new THREE.Shape(); sh.moveTo(-220, -34); sh.lineTo(220, -34); for (let x = 220; x >= -220; x -= 4) sh.lineTo(x, hY(x)); sh.closePath();
    const hole = (cx, cy, w, h) => { const p = new THREE.Path(); p.moveTo(cx - w / 2, cy - h / 2); p.lineTo(cx + w / 2, cy - h / 2); p.lineTo(cx + w / 2, cy + h / 2); p.lineTo(cx - w / 2, cy + h / 2); p.closePath(); return p; };
    const g = new THREE.ExtrudeGeometry(sh, { depth: 90, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -93.6);
    W.hill = W.add(new THREE.Mesh(g, [earth, grass])); W.hill.receiveShadow = true;
    W.river = W.add(W.pool(80, 90, '#3a5a5a', 0.9, 8)); W.river.position.set(180, 1.2, -45);
    // strata lines on the face
    for (let k = 0; k < 6; k++) { const y = -30 + k * 7 + r() * 2; const l = W.box(440, 0.25, 0.05, M(0x6a5a48, 0.9), 0, y, -3.57, 0.01); W.add(l); }
    // city on top
    const bm = [W.pbr('white_plaster_02', { rep: 1 }), W.pbr('brick_wall_02', { rep: 1 }), M(0xd8c8a8, 0.7)];
    for (let i = 0; i < 90; i++) { const x = -200 + r() * 400, z = -8 - r() * 78; if (Math.abs(x - EX) < 10 && z > -18) continue; const h = 4 + r() * 10, y = hY(x); const b = W.box(5 + r() * 5, h, 5 + r() * 5, bm[i % 3], x, y + h / 2 - 0.5, z, 0.1); b.castShadow = true; W.add(b); }
    for (let i = 0; i < 30; i++) { const x = -200 + r() * 400; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, -6 - r() * 80, 2 + r() * 2, r() * 6, hY(x) - 0.2); }
    // entrance pavilion + golden dome
    W.add(W.box(10, 5, 8, W.pbr('marble_01', { rep: 1 }), EX, hY(EX) + 2.2, -8, 0.2)); W.add(W.sph(2.6, M(0xd8a83a, 0.3, 1), EX, hY(EX) + 5, -8, 16)); W.add(W.box(3, 3.5, 0.2, M(0x1a2430, 0.1, 0.6), EX, hY(EX) + 1.7, -3.9, 0.02));
    // half-tube helper (cut at z=0): axis from a to b
    const halfTube = (a, b, rad, mat) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B); const geo = new THREE.CylinderGeometry(rad, rad, len, 24, 1, true, Math.PI / 2, Math.PI); const m = new THREE.Mesh(geo, mat); m.material.side = THREE.DoubleSide;
      m.position.copy(A.clone().add(B).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.receiveShadow = true; return m; };
    // tunnel line (half tube) with rings
    const lining = M(0x6a6a70, 0.6, 0.5); W.tunnels = [halfTube([-220, TY, 0], [-30, TY, 0], TR, lining), halfTube([20, TY, 0], [220, TY, 0], TR, lining)].map(m => W.add(m));
    W.rings = []; for (let x = -218; x < 218; x += 1.5) { if (x > -31 && x < 21) continue; const tr = new THREE.Mesh(new THREE.TorusGeometry(TR - 0.05, 0.09, 6, 24, Math.PI), iron); tr.position.set(x, TY, 0); tr.rotation.set(0, Math.PI / 2, -Math.PI / 2); W.add(tr); W.rings.push(tr); }
    W.track = W.add(W.box(440, 0.2, 1.6, conc, 0, TY - TR + 0.5, -1.2, 0.01));
    // hall (half box)
    W.hall = new THREE.Group(); W.add(W.hall); const hm = W.pbr('marble_01', { rep: 2 }); W.hall.add(W.box(52, 0.3, 3.6, W.pbr('stone_tiles_02', { rep: 8 }), -5, TY - 2.2, -1.8, 0.01)); W.hall.add(W.box(52, 0.3, 3.6, W.pbr('white_plaster_02', { rep: 4 }), -5, TY + 4.6, -1.8, 0.01)); W.hall.add(W.box(52, 7, 0.3, hm, -5, TY + 1.2, -3.45, 0.01));
    for (let k = 0; k < 9; k++) W.hall.add(W.box(0.7, 6.6, 0.7, hm, -27 + k * 5.5, TY + 1.2, -2.6, 0.05)); W.hall.add(W.box(52, 1.0, 1.2, W.pbr('stone_tiles_02', { rep: 4 }), -5, TY - 1.6, -0.6, 0.01));
    for (let k = 0; k < 8; k++) { const lamp = W.box(1.2, 0.2, 1.2, glow(0xfff0c8, 1.4), -26 + k * 6, TY + 4.3, -1.8, 0.02); W.hall.add(lamp); }
    W.hallLight = new THREE.PointLight(0xfff0d8, 400, 40); W.hallLight.position.set(-5, TY + 3, -3); W.add(W.hallLight);
    // escalator shafts (half tubes) + steps + handrail glow
    const shaftM = M(0xb8b0a0, 0.6, 0.2); W.shafts = [halfTube([E[0], E[1], 0], [MID[0], MID[1], 0], 3.4, shaftM), halfTube([MID[0], MID[1], 0], [S[0], S[1], 0], 3.4, shaftM.clone())].map(m => W.add(m));
    W.midHall = W.add(W.box(12, 6, 0.3, W.pbr('white_plaster_02', { rep: 2 }), MID[0] - 1, MID[1] - 0.5, -3.45, 0.1)); W.midHall.material = W.midHall.material; W.midHall.scale.z = 1;
    W.esc = []; [[E, MID], [MID, S]].forEach(([a, b], si) => { for (let lane = 0; lane < 3; lane++) { const z = -1.2 - lane * 1.2; const st = W.line([a[0], a[1] - 2.6, z], [b[0], b[1] - 2.6, z], 0.32, M(0x3a3a3a, 0.4, 0.6)); W.add(st); W.esc.push(st); }
      const rail = W.flow([[a[0], a[1] - 1.7, -0.6], [b[0], b[1] - 1.7, -0.6]], '#ffd890', 0.05, 0.02); W.add(rail); W.esc.push(rail); });
    W.digF = W.add(W.flow([[E[0], E[1], 0.5], [MID[0], MID[1], 0.5], [S[0], S[1], 0.5]], '#ffb040', 0.5, 1.2));
    // people riding down
    W.people = [...Array(24)].map((_, k) => { const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.5, 4, 8), M([0xa8281e, 0x2a4a8a, 0xd8d8d8, 0x3a6a3a][k % 4], 0.7)); W.add(p); return p; });
    // trains
    W.train = new THREE.Group(); W.add(W.train); for (let k = 0; k < 4; k++) { W.train.add(W.box(9.6, 1.9, 1.5, M(0x2a5a9a, 0.4, 0.3, { clearcoat: 0.5 }), -k * 10, 0, -1.2, 0.2)); W.train.add(W.box(9.6, 0.5, 1.52, glow(0xfff0c8, 1.2), -k * 10, 0.35, -1.2, 0.02)); }
    // steep-path demo + depth arrow + 30-storey ghost building + station marker
    W.steep = W.add(W.flow([...Array(30)].map((_, k) => { const x = 180 - k * 7; return [x, hY(x) - 4, 0.4]; }), '#ff4a3a', 0.35, 3));
    W.depth = W.add(W.flow([[-5, hY(-5), 1], [-5, TY + 3, 1]], '#ffd24a', 0.5, 1));
    W.bld = new THREE.Group(); W.add(W.bld); W.bld.add(W.box(10, 45, 8, seeThrough(0x9ad8ff, 0.25), -40, TY - 2 + 22.5, 4, 0.05)); for (let k = 1; k < 30; k++) W.bld.add(W.box(10.1, 0.08, 8.1, seeThrough(0xffffff, 0.35), -40, TY - 2 + k * 1.5, 4, 0.005));
    W.marker = W.add(new THREE.Mesh(new THREE.TorusGeometry(6, 0.4, 8, 32), glow(0xffd24a, 1.6))); W.marker.rotation.x = Math.PI / 2; W.marker.position.set(-5, hY(-5) + 1, -10);
    W.mkDown = W.add(W.flow([[-5, hY(-5) - 1, 0.6], [-5, TY + 2, 0.6]], '#ffd24a', 0.2, 2));
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 1) => { f.visible = on; f.userData.speed = sp; };
    const trOn = t > LS[0] + 1; W.tunnels.forEach(m => m.visible = trOn); W.track.visible = trOn;
    W.rings.forEach(rg => rg.visible = t < LS[6] ? trOn : trOn && (Math.abs(rg.position.x + 70) > 12 || t > LS[6] + 0.5 + ((rg.position.x + 82) / 24) * 3));
    fl(W.steep, t > LS[2] + 0.5 && t < LS[3], 2);
    W.marker.visible = t > LS[1] && t < LS[3]; W.marker.scale.setScalar(1 + 0.08 * Math.sin(t * 5)); fl(W.mkDown, t > LS[1] + 1.5 && t < LS[3], 1.5);
    fl(W.depth, t > LS[3] && t < LS[5], 1); W.bld.visible = t > LS[4] && t < LS[5] + 0.5; W.bld.scale.y = sm(pr(t, LS[4], LS[4] + 1.5)) || 0.01;
    // shafts dig
    const dk = t > LS[5] ? pr(t, LS[5], LS[6] - 0.3) : 0; W.shafts[0].visible = dk > 0.02; W.shafts[0].scale.y = Math.min(1, dk * 2) || 0.01; W.shafts[0].position.set(lerp(E[0], (E[0] + MID[0]) / 2, Math.min(1, dk * 2)), lerp(E[1], (E[1] + MID[1]) / 2, Math.min(1, dk * 2)), 0);
    const d2 = Math.max(0, dk * 2 - 1); W.shafts[1].visible = d2 > 0.02; W.shafts[1].scale.y = d2 || 0.01; W.shafts[1].position.set(lerp(MID[0], (MID[0] + S[0]) / 2, d2), lerp(MID[1], (MID[1] + S[1]) / 2, d2), 0);
    W.midHall.visible = dk >= 0.5; fl(W.digF, t > LS[5] && t < LS[6], 1);
    W.hall.visible = t > LS[7]; W.hall.scale.x = sm(pr(t, LS[7], LS[7] + 2)) || 0.01; W.hallLight.visible = t > LS[7];
    W.esc.forEach((e, i) => { e.visible = t > LS[8] + (i > 3 ? 0.6 : 0) + (i % 4) * 0.15; if (e.userData.speed !== undefined) e.userData.speed = 1; });
    W.people.forEach((p, k) => { const on = t > LS[8] + 1; p.visible = on; const f = ((t - LS[8]) * 0.08 + k / 24) % 1; const [a, b] = f < 0.5 ? [E, MID] : [MID, S]; const u = (f % 0.5) * 2; p.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 1.9, -1.2 - (k % 3) * 1.2); });
    W.train.visible = t > LS[0] + 1.5; W.train.position.set(t < LS[7] ? lerp(-260, 260, ((t * 0.08) % 1)) : lerp(-60, 15, sm(pr(t, LS[11], LS[12]))), TY - TR + 1.65, 0);
    if (t > LS[7] && t < LS[11]) W.train.position.x = 15;
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [90, 70, 140], cam2: [70, 66, 130], look: [0, 25, -30], fov: 56, shadow: 160 });
    sh(L(1), L(2), { cam: [20, 60, 100], cam2: [14, 56, 92], look: [-5, 28, -5], fov: 58, shadow: 120 });
    sh(L(2), L(3), { cam: [70, 26, 140], cam2: [60, 28, 130], look: [60, 12, 0], fov: 58, shadow: 140 });
    sh(L(3), L(4), { cam: [0, 24, 92], cam2: [-2, 22, 86], look: [-5, 22, 0], fov: 60, shadow: 100 });
    sh(L(4), L(5), { cam: [-20, 24, 96], cam2: [-24, 23, 90], look: [-28, 22, 0], fov: 60, shadow: 100 });
    sh(L(5), L(6), { cam: [22, 30, 66], cam2: [18, 28, 60], look: [14, 22, 0], fov: 58, shadow: 80 });
    sh(L(6), L(7), { cam: [-62, TY + 0.6, 8], cam2: [-64, TY + 0.6, 7], look: [-76, TY + 0.2, -1.5], fov: 60, shadow: 20 });
    sh(L(7), L(8), { cam: [4, TY + 2.4, 17], cam2: [0, TY + 2.2, 15], look: [-8, TY + 0.6, -4], fov: 62, shadow: 30 });
    sh(L(8), L(9), { cam: [34, 34, 18], cam2: [31, 32, 16], look: [22, 26, -2], fov: 58, shadow: 30 });
    sh(L(9), L(10), { cam: [24, 20, 48], cam2: [20, 18, 44], look: [8, 14, -2], fov: 58, shadow: 60 });
    const aR = [MID[0] - 6, lerp(MID[1], S[1], 0.24) - 2.6, -2.4], cR = [aR[0] + 6, aR[1] + 3.2, 7];
    sh(L(10), L(11), { cam: cR, cam2: [aR[0] + 5, aR[1] + 3.0, 6.5], look: [aR[0] - 3, aR[1] - 1, -2], fov: 58, shadow: 20, focus: aR, robot: { at: aR, ry: face(aR, cR), anim: 'Idle' } });
    sh(L(11), L(12), { cam: [0, 26, 170], cam2: [0, 30, 160], look: [0, 18, 0], fov: 58, shadow: 180 });
    const aF = [EX + 6, hY(EX + 6) - 0.1, -3], cF = [EX + 15, hY(EX + 6) + 3.5, 12];
    sh(L(12), D + 1, { cam: cF, cam2: [EX + 16, hY(EX + 6) + 3.8, 13], look: [EX + 1, hY(EX) + 1.5, -6], fov: 58, shadow: 20, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['hills', 0, 'A CITY ON HILLS', 'n'], ['hill', 1, 'A STATION UNDER THE HILLTOP', 'n'], ['steeply', 2, 'NO STEEP SLOPES', 'p'], ['hundred', 3, '105 M UNDERGROUND', 'ok'], ['thirty-storey', 4, 'DEEPER THAN 30 FLOORS', 'ok'],
    ['shaft', 5, 'A LONG SLOPING SHAFT', 'n'], ['rings', 6, 'IRON RINGS HOLD THE GROUND', 'n'], ['hall', 7, 'A WIDE PLATFORM HALL', 'n'], ['escalators', 8, 'VERY LONG ESCALATORS', 'n'], ['halfway', 9, 'TWO ESCALATORS', 'n'],
    ['five', 10, '5 MINUTES DOWN', 'ok'], ['deepest', 11, 'ONE OF THE DEEPEST', 'ok'], ['Arsenalna', 12, 'ARSENALNA, KYIV', 'ok']],
  pins: [],
}, AS);
