// Rice terraces — photoreal Three.js build reel. Hillside heightfield along contour coordinate s = -z + 4 sin(0.07x) (slope rises with s).
// Ten terraces k=0..9 occupy s∈[6k,6k+6): cut-and-fill to a flat shelf at y=3k+1.5, stone wall + mud ridge on each front edge, water ribbons, spill gaps.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'hilly_terrain_01'], tex: ['forest_ground_04', 'castle_wall_slates', 'mud_cracked_dry_03'], mod: ['shrub_03', 'shrub_04', 'boulder_01'] });
const NK = 10, cl = x => Math.max(0, Math.min(1, x));
const zOf = (s, x) => -s + 4 * Math.sin(0.07 * x), sOf = (x, z) => -z + 4 * Math.sin(0.07 * x);
const slopeY = s => s < 0 ? 0 : s < 60 ? 0.5 * s : s < 100 ? 30 + 0.7 * (s - 60) : 58;

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.8, envI: 1.25 }, ground: { tex: 'forest_ground_04', radius: 2 },
  build(W) {
    const r = rngf(76); W.ground.position.y = -60;
    const fg = W.pbr('forest_ground_04', { rep: 1 }); fg.map.wrapS = fg.map.wrapT = THREE.RepeatWrapping;
    const g = new THREE.PlaneGeometry(90, 124, 120, 166); g.rotateX(-Math.PI / 2); g.translate(0, 0, -48); const uv = g.attributes.uv; const p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 6, p.getZ(i) / 6);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3)); W.tg = g; W.tS = new Float32Array(p.count); for (let i = 0; i < p.count; i++) W.tS[i] = sOf(p.getX(i), p.getZ(i));
    W.terrain = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: fg.map, normalMap: fg.normalMap, vertexColors: true, roughness: 0.95 })); W.terrain.receiveShadow = true; W.add(W.terrain);
    W.valley = W.add(new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshStandardMaterial({ map: fg.map, color: 0x8a9a6a, roughness: 1 }))); W.valley.rotation.x = -Math.PI / 2; W.valley.position.set(0, -0.05, 120); fg.map.repeat && 0;
    // walls, ridges, water, spills
    const stone = W.pbr('castle_wall_slates', { rep: 1 }); const ridgeM = new THREE.MeshStandardMaterial({ color: 0x6a5238, roughness: 1 });
    W.walls = []; W.ridges = []; W.water = []; W.spills = [];
    for (let k = 0; k < NK; k++) {
      const yb = k ? 3 * k - 1.5 : 0, yt = 3 * k + 1.5, xs = []; for (let x = -45; x <= 45; x += 1.5) xs.push(x);
      const wg = new THREE.BufferGeometry(), pos = [], uvs = [], idx = []; xs.forEach((x, i) => { const z = zOf(6 * k - 1.3, x); pos.push(x, yb - 0.3, z, x, yt + 0.06, z); uvs.push(x / 2.5, (yb - 0.3) / 2.5, x / 2.5, yt / 2.5); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
      wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); wg.setIndex(idx); wg.computeVertexNormals();
      const wm = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ map: stone.map, normalMap: stone.normalMap, roughness: 0.9, side: THREE.DoubleSide })); wm.castShadow = true; W.add(wm); wm.userData = { yb, yt }; W.walls.push(wm);
      { const cg = new THREE.BufferGeometry(), cp = [], ci = []; xs.forEach((x, i) => { cp.push(x, yt + 0.06, zOf(6 * k - 1.3, x), x, yt + 0.06, zOf(6 * k + 1.25, x)); if (i) { const a = (i - 1) * 2; ci.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setIndex(ci); cg.computeVertexNormals(); const cap = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: 0x7a6248, roughness: 1, side: THREE.DoubleSide })); cap.receiveShadow = true; wm.add(cap); }
      const rp = xs.map(x => [x, yt + 0.2, zOf(6 * k + 1.1, x)]); const rm = W.tube(rp, 0.22, ridgeM); W.add(rm); W.ridges.push(rm);
      const qg = new THREE.BufferGeometry(), qp = [], qi = []; xs.forEach((x, i) => { qp.push(x, yt + 0.1, zOf(6 * k + 1.3, x), x, yt + 0.1, zOf(6 * k + 4.6, x)); if (i) { const a = (i - 1) * 2; qi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
      qg.setAttribute('position', new THREE.Float32BufferAttribute(qp, 3)); qg.setIndex(qi); qg.computeVertexNormals(); const wa = new THREE.Mesh(qg, W.waterM('#8ab0c0', 0.85, 2)); wa.material.side = THREE.DoubleSide; W.add(wa); W.water.push(wa);
      if (k) { const xg = k % 2 ? 11 : -13; const f = W.flow([[xg, yt + 0.15, zOf(6 * k + 0.6, xg)], [xg, yt - 0.4, zOf(6 * k - 0.4, xg)], [xg, yb + 0.15, zOf(6 * k - 1.4, xg)]], '#b8e0f0', 0.18, 3); W.add(f); W.spills[k] = f; }
    }
    // channel + stream at the top
    W.channel = W.add(W.tube([[-40, 29.6, zOf(60.6, -40)], ...[...Array(21)].map((_, i) => { const x = -40 + i * 4; return [x, 29.6, zOf(60.6, x)]; })].slice(1), 0.45, new THREE.MeshStandardMaterial({ color: 0x5a4a38, roughness: 1 })));
    W.chF = W.add(W.flow([...Array(21)].map((_, i) => { const x = 30 - i * 3.5; return [x, 30.1, zOf(60.6, x)]; }), '#9ad8f0', 0.2, 10));
    W.stream = W.add(W.flow([[30, 50, zOf(88, 30)], [31, 42, zOf(76, 31)], [30, 35, zOf(67, 30)], [30, 30.1, zOf(60.6, 30)]], '#9ad8f0', 0.25, 6));
    // forest
    const pine = new THREE.MeshStandardMaterial({ color: 0x2a4a2a, roughness: 0.9 }), trunk = new THREE.MeshStandardMaterial({ color: 0x4a3420 });
    for (let i = 0; i < 160; i++) { const x = -44 + r() * 88, s = 63 + r() * 40, z = zOf(s, x), y = slopeY(s), h = 4 + r() * 4; const c = new THREE.Mesh(new THREE.ConeGeometry(h * 0.28, h, 7), pine); c.position.set(x, y + h / 2 + 1, z); c.castShadow = true; W.add(c); W.add(W.cyl(0.15, 0.2, 1.2, trunk, x, y + 0.6, z, 6)); }
    // rain + mud runoff
    W.drops = [...Array(260)].map(() => { const m = W.box(0.04, 1.2, 0.04, new THREE.MeshBasicMaterial({ color: 0xc8d8e8, transparent: true, opacity: 0.5 }), 0, 0, 0, 0.001); m.userData = { x: -30 + r() * 60, s: -5 + r() * 70, ph: r() }; W.add(m); return m; });
    W.mud = [-24, -8, 6, 20].map(x => W.add(W.flow([...Array(13)].map((_, i) => { const s = 60 - i * 5; return [x + Math.sin(i) * 1.5, slopeY(s) + 0.15, zOf(s, x)]; }), '#7a5a3a', 0.35, 6)));
    // rice (instanced)
    const n = 6000; W.rice = new THREE.InstancedMesh(new THREE.ConeGeometry(0.12, 0.7, 4), new THREE.MeshStandardMaterial({ color: 0x5aa83a, roughness: 0.7 }), n); { const m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const k = i % NK, x = -42 + r() * 84, s = 6 * k + 1.5 + r() * 3.0; m.makeTranslation(x, 3 * k + 1.5 + 0.3, zOf(s, x)); W.rice.setMatrixAt(i, m); } } W.add(W.rice);
    for (let i = 0; i < 10; i++) W.place(i % 2 ? 'shrub_03' : 'shrub_04', -40 + r() * 80, 4 + r() * 8, 1.5 + r(), r() * 6);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // build progress per terrace: wall w_k, fill f_k
    const w = [], f = [];
    for (let k = 0; k < NK; k++) { if (!k) { w[k] = sm(pr(t, Wt('wall', 3) - 1, LS[4] - 0.5)); f[k] = sm(pr(t, Wt('soil', 4) - 0.5, LS[5] - 0.5)); } else { const a = LS[5] + (k - 1) * 0.5; w[k] = sm(pr(t, a, a + 0.8)); f[k] = sm(pr(t, a + 0.4, a + 1.2)); } }
    const key = w.concat(f).map(v => v.toFixed(3)).join() + (t > LS[11] - 0.5 ? 'g' : '');
    if (key !== W.lastKey) { W.lastKey = key; const p = W.tg.attributes.position, c = W.tg.attributes.color, green = sm(pr(t, LS[11] - 0.5, LS[11] + 1.5));
      for (let i = 0; i < p.count; i++) { const sv = W.tS[i]; let y = slopeY(sv), col = sv > 62 ? [0.55, 0.62, 0.42] : [0.82, 0.72, 0.55]; const k = Math.floor(sv / 6);
        if (sv >= 0 && k < NK) { const ty = 3 * k + 1.5; y = lerp(y, ty, f[k]); const m = f[k]; col = [lerp(col[0], lerp(0.55, 0.45, green), m), lerp(col[1], lerp(0.42, 0.7, green), m), lerp(col[2], lerp(0.3, 0.3, green), m)]; }
        p.setY(i, y); c.setXYZ(i, col[0], col[1], col[2]); }
      p.needsUpdate = true; c.needsUpdate = true; W.tg.computeVertexNormals(); }
    W.walls.forEach((m, k) => { m.visible = w[k] > 0.01; const { yb, yt } = m.userData; m.scale.y = 1; m.position.y = -(1 - w[k]) * (yt - yb); });
    W.ridges.forEach((m, k) => m.visible = t > Wt('ridge', 6) - 0.5 + k * 0.15);
    // water: top first then cascade
    const fk = k => { const a = Wt('top', 8) - 0.3 + (NK - 1 - k) * ((LS[10] - 0.5 - Wt('top', 8)) / NK); return sm(pr(t, a, a + 1.2)); };
    W.water.forEach((m, k) => { const v = fk(k); m.visible = v > 0.01; m.scale.set(1, 1, 1); m.material.opacity = 0.85 * v; });
    W.spills.forEach((sp, k) => { if (sp) fl(sp, fk(k) > 0.6 && fk(k - 1) < 0.99 && t < LS[10] + 3 || (t > LS[9] && fk(k) > 0.9), 2); });
    const chOn = t > Wt('channel', 7) - 0.5; W.channel.visible = chOn; fl(W.chF, chOn, 3); fl(W.stream, t > Wt('streams', 7) - 0.4, 3);
    const raining = t < LS[1] - 0.5 || (t > LS[10] - 0.3 && t < LS[11]); W.drops.forEach(m => { const u = m.userData, ff = (t * 0.9 + u.ph) % 1; m.visible = raining; m.position.set(u.x, slopeY(u.s) + 30 * (1 - ff), zOf(u.s, u.x)); });
    W.mud.forEach(m => fl(m, t < LS[1] + 0.5, 4)); W.rice.visible = t > LS[11] - 0.5; W.rice.scale.y = 1;
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [14, 9, 78], cam2: [10, 10, 70], look: [0, 26, -30], fov: 56, shadow: 80, focus: [0, 20, -30] });
    sh(L(1), L(3), { cam: [5.5, 1.8, 31], cam2: [4.6, 2.0, 29.5], look: [0, 7, -10], fov: 56, shadow: 30, focus: [4.7, 0, 25], robot: { at: [4.7, 0, 25], ry: 3.0, anim: 'Idle' } });
    sh(L(3), L(5), { cam: [9, 4.5, 10], cam2: [7, 4.2, 8.5], look: [-2, 1.2, -2], fov: 54, shadow: 30, focus: [-2, 1, -2] });
    sh(L(5), L(7), { cam: [32, 22, 34], cam2: [28, 22, 30], look: [-2, 14, -26], fov: 56, shadow: 80, focus: [-2, 14, -26] });
    sh(L(7), L(8), { cam: [44, 40, -40], cam2: [40, 40, -42], look: [20, 32, -66], fov: 56, shadow: 80, focus: [20, 30, -62] });
    sh(L(8), L(9), { cam: [24, 34, -36], cam2: [20, 33, -36], look: [4, 27, -55], fov: 56, shadow: 60, focus: [4, 27, -55] });
    sh(L(9), L(10), { cam: [26, 24, 8], cam2: [22, 24, 4], look: [-6, 14, -30], fov: 56, shadow: 80, focus: [-6, 14, -30] });
    sh(L(10), L(11), { cam: [-14, 12, 22], cam2: [-12, 13, 18], look: [2, 16, -32], fov: 56, shadow: 80, focus: [2, 16, -32] });
    sh(L(11), L(12), { cam: [6, 34, 30], cam2: [4, 34, 24], look: [0, 16, -36], fov: 58, shadow: 80, focus: [0, 20, -30] });
    sh(L(12), D + 1, { cam: [7, 3.5, 18], cam2: [8, 4, 20], look: [0, 8, -14], fov: 56, shadow: 40, focus: [2, 0, 6], robot: { at: [2, 0, 6], ry: 0.4, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['steep', 0, 'TOO STEEP TO FARM', 'p'], ['flat', 1, 'RICE NEEDS FLAT, FLOODED FIELDS', 'n'], ['steps', 2, 'GIANT STEPS', 'ok'], ['wall', 3, 'STONE + MUD WALL', 'n'], ['shelf', 4, 'FLAT SHELF', 'n'], ['another', 5, 'STEP AFTER STEP', 'n'],
    ['ridge', 6, 'RIDGE HOLDS WATER', 'n'], ['channel', 7, 'CHANNEL FROM THE FOREST', 'n'], ['gap', 8, 'SPILLS THROUGH A GAP', 'n'], ['wasted', 9, 'NONE IS WASTED', 'ok'], ['soil', 10, 'SOIL STAYS PUT', 'ok'], ['thousand', 11, '2,000 YEARS OF FARMING', 'ok'], ['terraces', 12, 'RICE TERRACES', 'ok']],
  pins: [],
}, AS);
