// Sydney Opera House at 1:2 — podium top y=PY on a point in the harbour (water y=0.6). Every sail is a lune cut from the SAME sphere
// (radius R): pole = apex, wedge of ribs (narrow lunes) that appear one by one; concrete first, white tiles later.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
import { face, rob, M, flat, seeThrough, glow } from '/library/kit110.js';
const AS = await assets({ hdri: ['hilly_terrain_01', 'farmland_overcast'], tex: ['sandstone_blocks_08', 'stone_tiles_02', 'dirty_concrete', 'brown_planks_05', 'asphalt_02'], mod: ['potted_plant_02'] });
const R = 30, T = 1.45, WD = 0.62, PY = 8, NR = 10;
// [x, z, scale, facing(+1 = mouth to +x, -1 = to -x)]
const SAILS = [[32, 18, 1.0, 1], [19, 18, 0.9, 1], [7, 18, 0.76, 1], [-8, 18, 0.56, -1], [27, -18, 0.8, 1], [15, -18, 0.72, 1], [4, -18, 0.6, 1], [-9, -18, 0.46, -1], [-30, 0, 0.42, 1], [-38, 0, 0.32, -1]];

reel({
  env: { hdri: 'hilly_terrain_01', sunI: 3.3, envI: 1.0, skyRadius: 400, skyHeight: 10 }, ground: { tex: 'stone_tiles_02', rep: 6, radius: 420, tint: '#7a8a8a' },
  build(W) {
    const r = rngf(113);
    // tiles texture (chevron-ish grid, cream + white)
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 16) for (let x = 0; x < 512; x += 16) { g.fillStyle = (x / 16 + y / 16) % 7 === 0 ? '#ece6d8' : (r() < 0.2 ? '#ffffff' : '#f7f5ee'); g.fillRect(x + 1, y + 1, 14, 14); }
    const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace; tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(10, 10);
    W.tileM = new THREE.MeshPhysicalMaterial({ map: tt, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15, side: THREE.DoubleSide, envMapIntensity: 1.2 });
    W.concM = W.pbr('dirty_concrete', { rep: 3, tint: '#e0dcd2' }); W.concM.side = THREE.DoubleSide;
    // harbour water + point + podium + steps
    const sea = W.add(W.pool(900, 900, '#2e5a6e', 0.92, 40)); sea.position.set(0, 0.6, 0);
    const sand = W.pbr('stone_tiles_02', { rep: 2.5, tint: '#d8b8a0' });
    W.add(W.box(120, 2, 100, W.pbr('stone_tiles_02', { rep: 4, tint: '#b8aa98' }), -10, 1, 0, 0.2));
    W.add(W.box(200, 2, 160, W.pbr('asphalt_02', { rep: 6 }), -170, 1, 0, 0.2));
    W.add(W.box(92, PY - 2, 72, sand, -2, 2 + (PY - 2) / 2, 0, 0.2));
    for (let i = 0; i < 12; i++) W.add(W.box(3, (PY - 2) * (1 - i / 12), 54, sand, -49.5 - i * 3 + 1.5, 2 + (PY - 2) * (1 - i / 12) / 2, 0, 0.02));
    // city backdrop + arch bridge
    const cityM = [M(0x8a9098, 0.4, 0.3), M(0xa8a49a, 0.6), M(0x6a7480, 0.3, 0.4)];
    for (let i = 0; i < 26; i++) { const h = 20 + r() * 70; W.add(W.box(12 + r() * 10, h, 12 + r() * 10, cityM[i % 3], -150 - r() * 100, h / 2, -150 + r() * 300, 0.2)); }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(120, 2.2, 8, 64, Math.PI), M(0x5a5e62, 0.5, 0.6)); arch.position.set(-40, -40, -260); W.add(arch);
    W.add(W.box(360, 2, 14, M(0x4a4e52, 0.6, 0.4), -40, 50, -260, 0.2));
    // sails: each a group of rib lunes
    W.sails = SAILS.map(([x, z, s, f], si) => {
      const grp = new THREE.Group(); grp.position.set(x, PY, z); grp.rotation.y = f > 0 ? 0 : Math.PI; W.add(grp);
      const tilt = new THREE.Group(); tilt.rotation.z = -0.2; grp.add(tilt);
      const ribs = [...Array(NR)].map((_, i) => { const a0 = -WD + i * (2 * WD / NR); const geo = new THREE.SphereGeometry(R * s, 6, 40, a0 + 0.003, 2 * WD / NR - 0.006, 0, T); geo.translate(0, -R * s * Math.cos(T), 0);
        const m = new THREE.Mesh(geo, W.concM); m.castShadow = m.receiveShadow = true; tilt.add(m); return m; });
      // glass wall in the mouth (between the two edge meridians)
      const ap = R * s * (1 - Math.cos(T)), bx = -R * s * Math.sin(T) * Math.cos(WD), bz = R * s * Math.sin(T) * Math.sin(WD);
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute([0, ap * 0.97, 0, bx, 0.05, -bz * 0.97, bx, 0.05, bz * 0.97], 3)); gg.computeVertexNormals();
      const gl = new THREE.Mesh(gg, new THREE.MeshPhysicalMaterial({ color: 0x3a2a1a, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.85, side: THREE.DoubleSide, emissive: 0xffb050, emissiveIntensity: 0 })); tilt.add(gl);
      return { grp, ribs, gl, s, si };
    });
    // the imaginary ball with one sail marked
    W.ball = new THREE.Group(); W.add(W.ball);
    W.ball.add(new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), seeThrough(0x9ad0ff, 0.12)));
    W.ball.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.002, 24, 16), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, wireframe: true, transparent: true, opacity: 0.18 })));
    W.marks = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 24, 40, -WD + i * 2.1, 2 * WD, 0, T), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe08a, emissiveIntensity: 0.2, side: THREE.DoubleSide })); W.ball.add(m); return m; });
    W.ball.position.set(10, PY + 60, 0);
    // odd unmatched curved pieces (line 2)
    W.odd = [...Array(5)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(4, 20, 14, 0, 1 + r() * 1.5, 0, 0.8 + r()), W.concM); m.scale.set(1 + r() * 1.5, 0.5 + r(), 0.6 + r() * 2); m.position.set(-20 + i * 9, PY + 4, 44); m.rotation.set(r() * 2, r() * 3, r()); m.castShadow = true; W.add(m); return m; });
    // casting yard: moulds + rib segments
    W.yard = new THREE.Group(); W.add(W.yard); W.yard.position.set(-30, 2, 40);
    for (let i = 0; i < 4; i++) { W.yard.add(W.box(9, 1.2, 2.4, W.mat.woodDark, 0, 0.6, i * 3.5, 0.05)); const seg = new THREE.Mesh(new THREE.TorusGeometry(6, 0.55, 8, 20, 0.9), W.concM); seg.rotation.x = -Math.PI / 2; seg.position.set(-3.5, 1.4, i * 3.5 + 0.2); seg.castShadow = true; W.yard.add(seg); }
    // tower crane + hanging rib segment
    W.crane = new THREE.Group(); W.add(W.crane); W.crane.position.set(20, PY, 0);
    W.crane.add(W.box(1.6, 56, 1.6, W.mat.yellow, 0, 28, 0, 0.05)); W.jib = new THREE.Group(); W.jib.position.y = 56; W.crane.add(W.jib); W.jib.add(W.box(44, 1.4, 1.4, W.mat.yellow, 12, 0, 0, 0.05)); W.jib.add(W.box(6, 3, 3, W.mat.dark, -10, -1, 0, 0.05));
    W.hook = W.line([30, 0, 0], [30, -20, 0], 0.06, W.mat.black); W.jib.add(W.hook); W.load = new THREE.Mesh(new THREE.TorusGeometry(5, 0.5, 8, 20, 0.9), W.concM); W.load.position.set(30, -21, 0); W.jib.add(W.load);
    // cables along ribs (tension lines) on the front sail
    W.cables = [0.25, 0.5, 0.75].map(u => { const s0 = SAILS[0]; const pts = []; for (let k = 0; k <= 12; k++) { const th = k / 12 * T, ph = -WD + u * 2 * WD, rr = R * s0[2]; pts.push([-rr * Math.cos(ph) * Math.sin(th), rr * Math.cos(th) - rr * Math.cos(T) + 0.4, rr * Math.sin(ph) * Math.sin(th)]); }
      const f = W.flow(pts, '#ffd24a', 0.35, 6); const grp = new THREE.Group(); grp.position.set(s0[0], PY, s0[1]); const tl = new THREE.Group(); tl.rotation.z = -0.2; tl.add(f); grp.add(tl); W.add(grp); f.userData.grp = grp; return f; });
    // mini model on a table (line 0-1)
    W.mini = new THREE.Group(); W.mini.position.set(-80, 2, 30); W.add(W.mini); W.mini.add(W.box(3, 0.08, 2, W.mat.wood, 0, 0.86, 0, 0.02)); [[-1.35, -0.85], [1.35, -0.85], [-1.35, 0.85], [1.35, 0.85]].forEach(([x, z]) => W.mini.add(W.box(0.08, 0.84, 0.08, W.mat.woodDark, x, 0.42, z, 0.01))); W.mini.add(W.box(1.9, 0.06, 1.5, M(0xc8a890, 0.7), 0, 0.93, 0, 0.01));
    const mm = new THREE.MeshPhysicalMaterial({ color: 0xf6f2e8, roughness: 0.35, side: THREE.DoubleSide });
    SAILS.forEach(([x, z, s, f]) => { const geo = new THREE.SphereGeometry(R * s, 20, 16, -WD, 2 * WD, 0, T); geo.translate(0, -R * s * Math.cos(T), 0); const m = new THREE.Mesh(geo, mm); const g2 = new THREE.Group(); g2.rotation.y = f > 0 ? 0 : Math.PI; const tl = new THREE.Group(); tl.rotation.z = -0.2; tl.add(m); g2.add(tl); g2.position.set(x * 0.02, 0.96, z * 0.02); g2.scale.setScalar(0.02); m.castShadow = true; W.mini.add(g2); });
    W.place('potted_plant_02', -77.5, 31.5, 1, 0, 2);
    // boats
    W.boats = [0, 1].map(i => { const b = new THREE.Group(); b.add(W.box(12, 2, 4, W.mat.white, 0, 0.8, 0, 0.3)); b.add(W.box(5, 2, 3, M(0x2a5a3a, 0.5), -1, 2.6, 0, 0.2)); W.add(b); return b; });
  },
  update(W, C, t) {
    const { Wt, LS } = C, fl = (f, on, sp = 3) => { f.visible = on; f.userData.speed = sp; };
    const bk = pr(t, LS[6], LS[9] - 0.3); // rib build progress across all sails
    const tiles = pr(t, LS[9] + 0.2, LS[10] - 0.5);
    W.sails.forEach(({ grp, ribs, gl, si }) => { ribs.forEach((m, i) => { const at = (si + i / NR) / SAILS.length; m.visible = t > LS[12] - 0.1 || bk > at; const tiled = tiles > (si + 0.5) / SAILS.length || t > LS[10]; m.material = tiled ? W.tileM : W.concM; });
      gl.visible = t > LS[11] - 0.3; gl.material.emissiveIntensity = W.shot?.night ? 1.0 : 0.1; });
    W.ball.visible = t > LS[3] - 0.1 && t < LS[5]; W.marks.forEach((m, i) => m.visible = i === 0 ? t > Wt('cut', 3) : t > LS[4] + i * 0.8); W.ball.rotation.y = t * 0.15;
    W.odd.forEach((m, i) => { m.visible = t > LS[2] - 0.1 && t < LS[3]; m.rotation.y = t * 0.3 + i; });
    W.yard.visible = t > LS[5] - 0.2;
    W.crane.visible = t > LS[5] + 1 && t < LS[9]; W.jib.rotation.y = Math.sin(t * 0.5) * 0.9; W.load.position.y = -21 + 6 * Math.sin(t * 0.9);
    W.cables.forEach(f => fl(f, t > LS[8] && t < LS[9], 5));
    W.boats.forEach((b, i) => { const a = t * 0.02 + i * 2.5; b.position.set(80 * Math.cos(a), 0.6, 90 * Math.sin(a) + (i ? 30 : -20)); b.rotation.y = -a; });
  },
  shots(C) {
    const { L } = C, sh = shotList(), D = C.DUR;
    const mini = [-80, 2.96, 30];
    sh(0, L(1), { cam: [-76.6, 4.6, 33], cam2: [-77.4, 4.2, 32.6], look: mini, fov: 44, shadow: 6, focus: mini });
    const a1 = [-81.6, 2, 31.6], c1 = [-76, 4.2, 35.5];
    sh(L(1), L(2), { cam: c1, cam2: [c1[0] + 0.4, c1[1], c1[2] + 0.4], look: [-80.6, 2.9, 30.8], fov: 52, shadow: 8, focus: a1, robot: { at: a1, ry: face(a1, c1), anim: 'Idle', seq: [[1.2, 'No']] } });
    sh(L(2), L(3), { cam: [-2, 14, 80], cam2: [0, 15, 74], look: [0, 12, 44], fov: 54, shadow: 40, focus: [0, 10, 44] });
    sh(L(3), L(4), { cam: [80, 96, 120], cam2: [74, 92, 112], look: [10, 64, 0], fov: 56, shadow: 80, focus: [10, 60, 0] });
    sh(L(4), L(5), { cam: [-60, 70, 70], cam2: [-54, 68, 64], look: [10, 64, 0], fov: 56, shadow: 80, focus: [10, 60, 0] });
    sh(L(5), L(6), { cam: [-14, 14, 60], cam2: [-16, 13, 56], look: [-31, 3, 44], fov: 52, shadow: 30, focus: [-31, 3, 44] });
    sh(L(6), L(7), { cam: [90, 40, 80], cam2: [84, 44, 74], look: [10, 24, 0], fov: 56, shadow: 100, focus: [10, 20, 0] });
    sh(L(7), L(8), { cam: [80, 24, 40], cam2: [74, 30, 36], look: [14, 18, 10], fov: 56, shadow: 100, focus: [14, 16, 10] });
    sh(L(8), L(9), { cam: [50, 30, 50], cam2: [46, 32, 46], look: [24, 20, 16], fov: 54, shadow: 80, focus: [24, 20, 16] });
    sh(L(9), L(10), { cam: [110, 36, 70], cam2: [100, 34, 64], look: [0, 18, 0], fov: 54, shadow: 120, focus: [0, 18, 0] });
    sh(L(10), L(11), { cam: [42, 16, 36], cam2: [41, 15.5, 34], look: [28, 18, 18], fov: 54, shadow: 40, focus: [28, 18, 18] });
    sh(L(11), L(12), { cam: [120, 18, 30], cam2: [110, 20, 26], look: [10, 16, 0], fov: 54, shadow: 120, focus: [10, 16, 0], night: true });
    const aF = [44.5, PY, -5.2], cF = [50, PY + 1.7, -8];
    sh(L(12), D + 1, { cam: cF, cam2: [cF[0] - 1.2, cF[1] + 0.5, cF[2] + 1.2], look: [20, 14, 6], fov: 64, shadow: 60, focus: aF, robot: { at: aF, ry: face(aF, cF), anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['design', 0, 'ROOF LIKE SAILS', 'n'], ['nobody', 1, 'BUT NOBODY KNOWS HOW', 'p'], ['different', 2, 'EVERY CURVE DIFFERENT', 'p'], ['ball', 3, 'CUT FROM ONE BALL', 'ok'], ['match', 4, 'ALL CURVES MATCH', 'ok'],
    ['moulds', 5, 'A FEW REUSABLE MOULDS', 'n'], ['crane', 6, 'LIFTED INTO PLACE', 'n'], ['orange', 7, 'RIBS FAN OUT', 'n'], ['cables', 8, 'CABLES PULL THEM TIGHT', 'n'], ['million', 9, '1 MILLION+ WHITE TILES', 'ok'],
    ['clean', 10, 'SELF-CLEANING IN THE RAIN', 'ok'], ['music', 11, 'CONCERT HALLS', 'ok'], ['opera', 12, 'SYDNEY OPERA HOUSE', 'ok']],
  pins: [],
}, AS);
