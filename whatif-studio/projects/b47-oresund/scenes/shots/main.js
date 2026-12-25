// Øresund — photoreal Three.js build reel (compressed scale). Strait along x: coast A (east) x > 120, coast B with the airport x < -140.
// Two-deck cable-stayed bridge x 120 → -15 (pylons at x 25 / 75), artificial island x -60..-15, immersed tunnel x -60 → -140 in a seabed trench.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'farmland_overcast'], tex: ['leafy_grass', 'dirty_concrete', 'coast_sand_01', 'rocky_terrain_02', 'asphalt_02', 'dry_ground_01', 'clay_plaster'], mod: ['shrub_03'] });
const cl = x => Math.max(0, Math.min(1, x)), SB = -8, TB = -13, EL = [-70, -90, -110, -130];
const deckY = x => x >= 75 ? lerp(16, 5, (x - 75) / 45) : x <= 25 ? lerp(16, 5, (25 - x) / 40) : 16;
const route = u => { // car path, u 0..1: bridge top deck → island → ramp → tunnel → coast B
  const pts = [[128, 2.6], [120, 5.4], [-15, 5.4], [-25, 2.9], [-38, 2.9], [-62, -12.1], [-140, -12.1], [-158, 2.4], [-175, 2.4]];
  const x = lerp(128, -175, u); for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; if (x <= x0 && x >= x1) { if (i === 1) return [x, deckY(x) + 0.4]; return [x, lerp(y0, y1, (x0 - x) / (x0 - x1))]; } } return [x, 2.4]; };

reel({
  env: { hdri: 'dry_meadow', sunI: 2.6, envI: 0.95 }, ground: { tex: 'leafy_grass', radius: 2 },
  build(W) {
    const r = rngf(47); W.ground.position.y = -60;
    const conc = W.pbr('dirty_concrete', { rep: 2.5, tint: '#d4d0c8' }), sand = W.pbr('coast_sand_01', { rep: 4 }), rock = W.pbr('rocky_terrain_02', { rep: 2, tint: '#9a968e' }), asph = W.pbr('asphalt_02', { rep: 3 }), grass = W.pbr('leafy_grass', { rep: 4, tint: '#b0bc90' }), seabed = W.pbr('coast_sand_01', { rep: 6, tint: '#8a8270' });
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa4ac, metalness: 0.7, roughness: 0.4 }), cable = new THREE.MeshStandardMaterial({ color: 0xe8ecef, metalness: 0.8, roughness: 0.3 });
    // sea + seabed with a trench (front half hides in x-ray)
    W.sea = W.add(W.pool(700, 500, '#3e6878', 0.88, 40));
    W.bedB = W.add(W.group(W.box(700, 20, 192, seabed, 0, SB - 10, -104, 0.01), W.box(700, 20, 8, seabed, 0, TB - 10, -4, 0.01)));
    W.bedF = W.add(W.group(W.box(700, 20, 192, seabed, 0, SB - 10, 104, 0.01), W.box(700, 20, 8, seabed, 0, TB - 10, 4, 0.01)));
    // coasts
    W.coastA = W.add(W.group(W.box(200, 14, 400, grass, 220, -5, 0, 0.02), W.box(6, 12, 400, rock, 121, -4.5, 0, 0.3))); W.coastB = W.add(W.group(W.box(200, 14, 400, grass, -240, -5, 0, 0.02), W.box(6, 12, 400, rock, -141, -4.5, 0, 0.3)));
    W.add(W.box(16, 0.2, 9, asph, 130, 2.05, 0, 0.01)); const rmpA = W.add(W.box(12, 0.3, 9, asph, 126, 3.7, 0, 0.01)); rmpA.rotation.z = -0.24;
    const plaster = W.pbr('clay_plaster', { rep: 2, tint: '#e8e2d6' }), winM = new THREE.MeshStandardMaterial({ color: 0x223038, metalness: 0.5, roughness: 0.25 });
    for (let i = 0; i < 22; i++) { const x = 150 + r() * 120, z = -150 + r() * 300; if (Math.abs(z) < 12) continue; const h = 6 + r() * 18, w = 8 + r() * 10; W.add(W.group(W.box(w, h, w * 0.8, plaster, x, 2 + h / 2, z, 0.05), W.box(w * 0.9, h * 0.7, w * 0.82, winM, x, 2 + h / 2, z, 0.01))); }
    for (let i = 0; i < 30; i++) W.place('shrub_03', 135 + r() * 100, -140 + r() * 280, 3 + r() * 3, r() * 6, 2);
    // airport on coast B: runway along x, terminal, tower
    W.add(W.box(120, 0.12, 12, asph, -215, 2.06, 30, 0.01)); for (let i = 0; i < 12; i++) W.add(W.box(4, 0.13, 0.5, W.mat.white, -160 - i * 9, 2.08, 30, 0.01));
    W.add(W.group(W.box(50, 9, 16, W.pbr('clay_plaster', { rep: 2, tint: '#f2f2f0' }), -210, 6.5, -10, 0.1), W.box(50.2, 4, 16.2, winM, -210, 7, -10, 0.01), W.cyl(1.6, 2, 22, plaster, -180, 13, -14, 16), W.cyl(3.2, 3.2, 3.5, winM, -180, 25.5, -14, 16)));
    const plane = new THREE.Group(); W.add(plane); plane.add(W.cyl(1.4, 1.4, 22, W.mat.white, 0, 0, 0, 20)); plane.children[0].rotation.z = Math.PI / 2; plane.add(W.sph(1.4, W.mat.white, -11, 0, 0)); plane.children[1].scale.set(2, 1, 1);
    plane.add(W.box(5, 0.3, 26, W.mat.white, 1, -0.4, 0, 0.1), W.box(3, 4, 0.3, new THREE.MeshStandardMaterial({ color: 0x2a4a8a, roughness: 0.5 }), 10, 2.5, 0, 0.1), W.box(2.5, 0.25, 9, W.mat.white, 10, 0.6, 0, 0.05)); W.plane = plane;
    // ghost tall bridge near the airport (line 2) and ghost low deck (line 3)
    const ghostM = new THREE.MeshStandardMaterial({ color: 0xff5a4a, transparent: true, opacity: 0.4, depthWrite: false });
    W.ghostT = W.add(W.group(W.box(2.5, 70, 2.5, ghostM, -95, 35, -6, 0.01), W.box(2.5, 70, 2.5, ghostM, -95, 35, 6, 0.01), W.box(80, 1.5, 9, ghostM, -100, 18, 0, 0.01)));
    W.ghostL = W.add(W.box(125, 2.5, 9, ghostM, -78, 6, 0, 0.01));
    // big ship
    const hullM = new THREE.MeshStandardMaterial({ color: 0x24324a, metalness: 0.3, roughness: 0.5 }), redM = new THREE.MeshStandardMaterial({ color: 0x8a2a22, roughness: 0.6 });
    W.ship = new THREE.Group(); W.add(W.ship); W.ship.add(W.box(8, 4, 40, hullM, 0, 1.2, 0, 0.4), W.box(8.1, 1.6, 40.1, redM, 0, -1.4, 0, 0.4), W.box(7, 6, 6, W.mat.white, 0, 6, 15, 0.1), W.box(7.2, 1, 6.2, winM, 0, 8, 15, 0.02), W.cyl(0.3, 0.3, 16, steel, 0, 11, 8, 8));
    const cc = [0xb84a30, 0x2a6a9a, 0x3a8a4a, 0xd8a030]; for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) W.ship.add(W.box(3.3, 2.5, 3.8, new THREE.MeshStandardMaterial({ color: cc[(i + j + k) % 4], roughness: 0.6, metalness: 0.3 }), -1.75 + j * 3.5, 4.5 + k * 2.6, -14 + i * 3.9, 0.03));
    // bridge: piers, deck segments (two decks + truss), pylons, cables
    W.piers = []; for (let x = -10; x <= 120; x += 10) { if (x > 25 && x < 75) continue; const y1 = deckY(x) - 3.8, g = W.add(W.group(W.box(2.2, y1 - SB, 2.2, conc, x, (y1 + SB) / 2, -3, 0.1), W.box(2.2, y1 - SB, 2.2, conc, x, (y1 + SB) / 2, 3, 0.1), W.box(2.6, 1.2, 9, conc, x, y1 + 0.2, 0, 0.1))); g.userData.x = x; W.piers.push(g); }
    W.segs = []; for (let x = -15; x < 120; x += 5) { const xm = x + 2.5, y0 = deckY(x), y1 = deckY(x + 5), ym = (y0 + y1) / 2, a = Math.atan2(y1 - y0, 5), g = new THREE.Group(); g.position.set(xm, ym, 0); g.rotation.z = a; W.add(g);
      g.add(W.box(5.05, 0.45, 9, conc, 0, 0, 0, 0.02), W.box(5.05, 0.08, 7.6, asph, 0, 0.26, 0, 0.005), W.box(5.05, 0.35, 6, conc, 0, -3.2, 0, 0.02)); [-4.3, 4.3].forEach(z => { g.add(W.line([-2.5, -3.2, z], [2.5, 0, z], 0.09, steel), W.line([2.5, -3.2, z], [2.5, 0, z], 0.08, steel), W.line([-2.5, -3.2, z], [2.5, -3.2, z], 0.08, steel), W.box(5.05, 0.6, 0.12, steel, 0, 0.55, z * 0.98, 0.01)); });
      [-1.4, 1.4].forEach(z => g.add(W.box(5.05, 0.12, 0.2, steel, 0, -2.95, z, 0.01))); g.userData.x = x; W.segs.push(g); }
    W.pyl = [25, 75].map(px => { const g = new THREE.Group(); g.position.x = px; W.add(g); [-5.5, 5.5].forEach(z => g.add(W.box(2.6, 62 - SB, 2.6, conc, 0, (62 + SB) / 2, z, 0.2))); g.add(W.box(2.6, 2, 13.6, conc, 0, 10, 0, 0.1)); return g; });
    W.cables = []; W.pyl.forEach(g => { const px = g.position.x; [-5.5, 5.5].forEach(z => { for (let k = 1; k <= 8; k++) [-1, 1].forEach(sg => { const dx = sg * k * 5.6, c = W.add(W.line([px, 60 - k * 2.6, z], [px + dx, deckY(px + dx) + 0.6, z * 0.78], 0.07, cable)); c.userData = { px, k }; W.cables.push(c); }); }); });
    // island
    W.island = W.add(W.group(W.box(48, 12, 34, sand, -37.5, -3.5, 0, 0.5), W.box(46, 0.3, 30, grass, -37.5, 2.6, 0, 0.1), W.box(50, 6, 2, rock, -37.5, -0.5, 17.5, 0.4), W.box(50, 6, 2, rock, -37.5, -0.5, -17.5, 0.4), W.box(2, 6, 34, rock, -13, -0.5, 0, 0.4)));
    for (let i = 0; i < 16; i++) W.island.add(W.sph(0.6 + r() * 0.6, rock, -60 + r() * 46, 1.4, (r() < 0.5 ? -1 : 1) * (16.5 + r() * 1.5)));
    W.road = W.add(W.group(W.box(10.4, 0.3, 8, asph, -20, 4.1, 0, 0.01), W.box(13, 0.3, 8, asph, -31.5, 2.95, 0, 0.01)));
    W.road.children[0].rotation.z = Math.atan2(5.4 - 2.9, 10);
    // open cut + portal + ramp down to the tunnel
    const ra = Math.atan2(2.9 + 12.1, 24); W.cut = W.add(W.group(W.box(26, 0.4, 8, asph, -50, -4.6, 0, 0.01), W.box(26, 9, 1, conc, -50, -1.5, 4.6, 0.02), W.box(26, 9, 1, conc, -50, -1.5, -4.6, 0.02), W.box(3, 3.2, 12, conc, -59.5, 1.3, 0, 0.05)));
    W.cut.children[0].rotation.z = ra; W.cut.children[1].rotation.z = ra * 0.5; W.cut.children[2].rotation.z = ra * 0.5;
    // tunnel elements (fixed + demo), rock cover, dock
    const elG = () => { const g = new THREE.Group(); g.add(W.box(19.8, 5, 12, conc, 0, 0, 0, 0.1)); [-3, 3].forEach(z => g.add(W.box(19.9, 3.2, 4.4, new THREE.MeshStandardMaterial({ color: 0x15181a, roughness: 0.9 }), 0, -0.4, z, 0.01))); g.add(W.box(19.9, 0.25, 0.5, new THREE.MeshStandardMaterial({ color: 0xffd24a, emissive: 0x806010 }), 0, 1.1, 0, 0.01)); return g; };
    W.els = EL.map((x, i) => { const g = elG(); g.position.set(x, TB + 2.5, 0); W.add(g); g.userData.i = i; return g; });
    W.bulk = [-1, 1].map(sg => { const b = W.box(0.3, 5.2, 12.2, new THREE.MeshStandardMaterial({ color: 0x8a2a22, metalness: 0.4, roughness: 0.6 }), sg * 10, 0, 0, 0.01); W.els[2].add(b); return b; });
    W.cover = W.add(W.box(82, 1, 16, rock, -100, SB, 0, 0.3)); W.dumpF = [-108, -100, -92].map(x => W.add(W.flow([[x, 0, 2], [x, -4, 1], [x, -7.5, 0]], '#b0a898', 0.25, 4)));
    W.dock = W.add(W.group(W.box(36, 6, 1.5, conc, -40, -1, -22.5, 0.05), W.box(36, 6, 1.5, conc, -40, -1, -39.5, 0.05), W.box(1.5, 6, 18, conc, -58, -1, -31, 0.05), W.box(36, 0.5, 18, conc, -40, -4.2, -31, 0.01)));
    W.gate = W.add(W.box(1.5, 6, 18, conc, -22, -1, -31, 0.05));
    W.tugs = [0, 1].map(i => { const g = new THREE.Group(); W.add(g); g.add(W.box(3, 1.8, 7, redM, 0, 0.4, 0, 0.3), W.box(2.4, 2, 2.6, W.mat.white, 0, 2.2, 1, 0.1)); return g; });
    W.tugR = [0, 1].map(() => { const m = W.box(0.08, 0.08, 1, new THREE.MeshStandardMaterial({ color: 0xd8c8a0 }), 0, 0, 0, 0.01); m.geometry.translate(0, 0, 0.5); return W.add(m); });
    // car + train
    W.car = new THREE.Group(); W.add(W.car); W.car.add(W.box(4.2, 1.1, 1.9, new THREE.MeshStandardMaterial({ color: 0xc8302a, metalness: 0.6, roughness: 0.3 }), 0, 0.75, 0, 0.2), W.box(2.2, 0.8, 1.7, winM, -0.2, 1.6, 0, 0.15)); [[-1.3, -0.95], [-1.3, 0.95], [1.3, -0.95], [1.3, 0.95]].forEach(([x, z]) => W.car.add(W.cyl(0.36, 0.36, 0.3, new THREE.MeshStandardMaterial({ color: 0x111111 }), x, 0.36, z, 14)).children.slice(-1)[0].rotation.x = Math.PI / 2);
    W.train = new THREE.Group(); W.add(W.train); for (let i = 0; i < 4; i++) W.train.add(W.box(9.6, 2.4, 2.6, new THREE.MeshStandardMaterial({ color: i ? 0xd8dadc : 0x9a2a30, metalness: 0.5, roughness: 0.35 }), i * 10, 1.4, 0, 0.3), W.box(9.4, 0.6, 2.62, winM, i * 10, 1.9, 0, 0.01));
    W.routeF = W.add(W.flow([...Array(30)].map((_, i) => { const [x, y] = route(i / 29); return [x, y + 1.2, 0]; }), '#ffd24a', 0.5, 20));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, xr = !!s.xray;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.sea.material.opacity = xr ? 0.28 : 0.88; W.bedF.visible = !xr; W.coastA.visible = W.coastB.visible = true;
    // plane: lands at the airport in line 1, threads the ghost bridge in line 2
    let pOn = false; if (t > LS[1] - 0.3 && t < LS[2]) { const k = pr(t, LS[1] - 0.3, LS[2]); W.plane.position.set(lerp(-120, -230, k), lerp(14, 3.6, sm(k)), 30); W.plane.rotation.z = -0.04; pOn = true; }
    if (t > LS[2] && t < LS[3]) { const k = pr(t, LS[2], LS[3]); W.plane.position.set(lerp(-20, -170, k), lerp(32, 10, k), 0); W.plane.rotation.z = -0.1; pOn = true; } W.plane.visible = pOn;
    W.ghostT.visible = t > LS[2] - 0.2 && t < LS[3]; W.ghostL.visible = t > LS[3] - 0.2 && t < LS[4];
    // ship: crosses the strait (line 3, stopped by the ghost low deck); sails over the tunnel (line 10)
    let shz = 1e3, shx = -88; if (t > LS[3] - 0.3 && t < LS[4]) shz = lerp(-90, -30, eo(pr(t, LS[3] - 0.3, LS[4] - 0.5))); if (t > Wt('ships', 10) - 1 && t < LS[11]) { shz = lerp(-80, 60, pr(t, Wt('ships', 10) - 1, LS[11])); shx = -100; }
    W.ship.visible = shz < 500; W.ship.position.set(shx, Math.sin(t) * 0.1, shz);
    // bridge builds from coast A westward (line 4)
    const bx = lerp(125, -20, sm(pr(t, LS[4] - 0.2, LS[5] - 0.6)));
    W.segs.forEach(g => { g.visible = g.userData.x >= bx; }); W.piers.forEach(g => { const k = eo(pr(bx, g.userData.x + 8, g.userData.x)); g.visible = k > 0.01; g.scale.y = Math.max(0.01, k); });
    W.pyl.forEach(g => { const k = eo(pr(bx, g.position.x + 30, g.position.x - 5)); g.visible = k > 0.01; g.scale.y = Math.max(0.01, k); }); W.cables.forEach(c => { c.visible = bx < c.userData.px - 5 - c.userData.k * 1.5; });
    // island (line 6), road + cut (line 7)
    const ik = eo(pr(t, LS[6] - 0.2, LS[6] + 2.2)); W.island.visible = ik > 0.01; W.island.position.y = (1 - ik) * -12;
    W.road.visible = t > LS[7] - 0.4 || t < 0; W.cut.visible = t > Wt('dives', 7) - 0.5;
    // tunnel elements
    const floatK = sm(pr(t, Wt('floats', 8) - 0.4, LS[9] - 0.1)), sinkK = sm(pr(t, LS[9] - 0.1, Wt('joins', 9) - 0.6)), joinK = sm(pr(t, Wt('joins', 9) - 0.6, Wt('joins', 9) + 0.8));
    W.els.forEach(g => { const i = g.userData.i; if (i === 2) return; const t0 = i < 2 ? LS[8] - 0.4 + i * 0.6 : Wt('together', 9); g.visible = t > t0; g.position.y = TB + 2.5 + (1 - eo(pr(t, t0, t0 + 1.2))) * 10; });
    const d = W.els[2], path = [[-40, -31], [-40, -58], [-110, -58], [-110, 0]]; let px = -40, pz = -31;
    if (floatK > 0) { const L3 = floatK * 3, k = Math.min(2, Math.floor(L3)), f = L3 - k; px = lerp(path[k][0], path[k + 1][0], f); pz = lerp(path[k][1], path[k + 1][1], f); }
    d.visible = t > Wt('concrete', 8) - 0.5; const castK = eo(pr(t, Wt('concrete', 8) - 0.5, Wt('concrete', 8) + 1.0)); d.scale.set(1, Math.max(0.01, castK), 1);
    d.position.set(px - (sinkK > 0 ? 1.2 * (1 - joinK) : 0), floatK > 0 || t > Wt('floats', 8) - 0.8 ? lerp(-1.6, TB + 2.5, sinkK) : -1.7 - 2.5 + 2.5, pz); if (sinkK >= 1) d.position.x = -110 - (1 - joinK) * 1.2;
    W.bulk.forEach(b => { b.visible = t > Wt('seals', 8) - 0.3 && joinK < 0.95; });
    W.gate.visible = !(t > Wt('floats', 8) - 0.6) && t > LS[6] + 1; W.dock.visible = t > LS[6] + 1;
    const tugOn = floatK > 0 && floatK < 1; W.tugs.forEach((g, i) => { g.visible = tugOn; const k = Math.min(2, Math.floor(floatK * 3)), dir = new THREE.Vector2(path[k + 1][0] - path[k][0], path[k + 1][1] - path[k][1]).normalize(); g.position.set(px + dir.x * 22 + (i ? 2.5 : -2.5) * dir.y, 0, pz + dir.y * 22 - (i ? 2.5 : -2.5) * dir.x); g.rotation.y = Math.atan2(dir.x, dir.y);
      const rp = W.tugR[i], a = new THREE.Vector3(px + dir.x * 10, 0.8, pz + dir.y * 10), b = g.position.clone().setY(0.8); rp.visible = tugOn; rp.position.copy(a); rp.lookAt(b); rp.scale.z = a.distanceTo(b); });
    // rock cover (line 10)
    const ck = sm(pr(t, Wt('covers', 10) - 0.4, Wt('ships', 10))); W.cover.visible = ck > 0.01; W.cover.scale.y = Math.max(0.01, ck * 2.2); W.cover.position.y = SB + ck * 1.1 - 0.4; W.dumpF.forEach(f => fl(f, ck > 0 && ck < 1, 1.4));
    // car + train
    let cu = -1; if (t > LS[5] - 0.3 && t < LS[6]) cu = lerp(0.08, 0.2, pr(t, LS[5] - 0.3, LS[6])); if (t > LS[11] - 0.3 && t < LS[12] + 0.5) cu = lerp(0.0, 1.0, pr(t, LS[11] - 0.3, LS[12] + 0.5));
    W.car.visible = cu >= 0; if (cu >= 0) { const [x, y] = route(cu), [x2, y2] = route(Math.min(1, cu + 0.004)); W.car.position.set(x, y, -1.8); W.car.rotation.set(0, Math.PI, -Math.atan2(y2 - y, x - x2)); }
    const tOn = t > LS[5] - 0.3 && t < LS[6]; W.train.visible = tOn; if (tOn) { const x = lerp(110, 60, pr(t, LS[5] - 0.3, LS[6])); W.train.position.set(x, deckY(x) - 3.0, 0); W.train.rotation.z = Math.atan2(deckY(x + 1) - deckY(x), 1); }
    fl(W.routeF, t > LS[11] - 0.3 && t < LS[12] + 1.5, 3);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [150, 14, 34], cam2: [140, 13, 30], look: [-80, 0, 0], fov: 56, shadow: 160, focus: [0, 0, 0] });
    sh(L(1), L(2), { cam: [-125, 22, 75], cam2: [-130, 20, 68], look: [-185, 4, 20], fov: 52, shadow: 80, focus: [-185, 3, 20] });
    sh(L(2), L(3), { cam: [-40, 30, 85], cam2: [-50, 28, 78], look: [-105, 18, 0], fov: 54, shadow: 80, focus: [-100, 15, 0] });
    sh(L(3), L(4), { cam: [-45, 16, 50], cam2: [-50, 15, 45], look: [-85, 4, -15], fov: 52, shadow: 60, focus: [-88, 3, -20] });
    sh(L(4), L(5), { cam: [150, 38, 85], cam2: [140, 36, 78], look: [45, 14, 0], fov: 54, shadow: 120, focus: [50, 12, 0] });
    sh(L(5), L(6), { cam: [101, 12.5, 21], cam2: [98, 12, 19], look: [86, 9, 0], fov: 50, shadow: 20, focus: [88, 9, 0] });
    sh(L(6), L(7), { cam: [-5, 42, 70], cam2: [-10, 38, 62], look: [-38, 0, 0], fov: 52, shadow: 80, focus: [-38, 0, 0] });
    sh(L(7), L(8), { cam: [-24, 13, 28], cam2: [-27, 12, 25], look: [-52, -2, 0], fov: 52, shadow: 40, focus: [-50, -2, 0] });
    sh(L(8), L(9), { cam: [-14, 15, -62], cam2: [-20, 17, -70], look: [-42, -1, -31], fov: 52, shadow: 70, focus: [-60, 0, -40] });
    sh(L(9), L(10), { xray: true, cam: [-85, -5, 46], cam2: [-90, -6, 42], look: [-102, -10, 0], fov: 52, shadow: 50, focus: [-105, -10, 0] });
    sh(L(10), L(11), { xray: true, cam: [-80, 2, 62], cam2: [-86, 3, 58], look: [-100, -6, 0], fov: 52, shadow: 60, focus: [-100, -6, 0] });
    sh(L(11), L(12), { cam: [40, 75, 120], cam2: [30, 70, 110], look: [-30, 0, 0], fov: 56, shadow: 160, focus: [-20, 0, 0] });
    sh(L(12), D + 1, { cam: [-34, 5, 21], cam2: [-38, 6.5, 27], look: [0, 10, -6], fov: 52, shadow: 70, focus: [-25, 3, 13], robot: { at: [-25, 2.75, 13], ry: -0.84, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['sixteen', 0, '16 KM OF SEA', 'n'], ['airport', 1, 'BUSY AIRPORT', 'p'], ['planes', 2, 'IN THE WAY OF PLANES', 'p'], ['ships', 3, 'BIG SHIPS NEED ROOM', 'p'], ['tall', 4, 'TALL SECTION FOR SHIPS', 'ok'], ['cars', 5, 'CARS ON TOP', 'n'], ['trains', 5, 'TRAINS UNDERNEATH', 'n'],
    ['island', 6, 'A BRAND NEW ISLAND', 'ok'], ['tunnel', 7, 'ROAD DIVES INTO A TUNNEL', 'ok'], ['concrete', 8, 'CONCRETE SECTIONS', 'n'], ['floats', 8, 'SEALED + FLOATED OUT', 'n'], ['trench', 9, 'SUNK INTO A TRENCH', 'n'], ['joins', 9, 'JOINED UNDERWATER', 'ok'],
    ['stone', 10, 'COVERED WITH STONE', 'ok'], ['over', 11, 'OVER THE SEA...', 'n'], ['under', 11, '...THEN UNDER IT', 'ok'], ['resund', 12, 'ØRESUND BRIDGE', 'ok']],
  pins: [],
}, AS);
