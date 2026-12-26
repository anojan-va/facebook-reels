// Lithium-ion battery — photoreal Three.js build reel. Main: desk with phone, charger, wall socket.
// LAB (V1, dark): cell stack — copper foil + graphite layers (left), separator (middle), aluminium foil + oxide (right), electrolyte,
// lithium ions shuttling, electrons going round an outer wire (charger / phone). V2: rolling the layers into a cylinder (jelly roll), finished cell.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['farmland_overcast', 'dry_meadow'], tex: ['wood_planks_grey', 'white_plaster_02', 'metal_plate'], mod: ['potted_plant_02', 'Lantern_01'] });
const V1 = [0, 0, 800], V2 = [0, 0, 1100], cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'farmland_overcast', sunI: 2.6, envI: 1.2 }, ground: { tex: 'wood_planks_grey', rep: 2, radius: 60 },
  build(W) {
    const r = rngf(71);
    const wood = W.pbr('wood_planks_grey', { rep: 1, tint: '#c8a080' }), plaster = W.pbr('white_plaster_02', { rep: 1 });
    // desk scene
    W.add(W.box(30, 12, 0.4, plaster, 0, 6, -6, 0.01)); W.add(W.box(14, 0.6, 6, wood, 0, 3, -2.5, 0.01)); [[-6.5, -4.8], [6.5, -4.8], [-6.5, -0.4], [6.5, -0.4]].forEach(([x, z]) => W.add(W.box(0.4, 2.7, 0.4, wood, x, 1.35, z, 0.01)));
    W.phone = new THREE.Group(); W.phone.position.set(0, 3.35, -2); W.add(W.phone);
    W.phone.add(W.box(1.5, 0.1, 3, new THREE.MeshStandardMaterial({ color: 0x1a1c20, metalness: 0.6, roughness: 0.3 }), 0, 0, 0, 0.001));
    W.screen = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.8), new THREE.MeshStandardMaterial({ color: 0x0a0a0a, emissive: 0x000000 })); W.screen.rotation.x = -Math.PI / 2; W.screen.position.y = 0.055; W.phone.add(W.screen);
    W.barC = document.createElement('canvas'); W.barC.width = 128; W.barC.height = 256; W.barT = new THREE.CanvasTexture(W.barC); W.barT.colorSpace = THREE.SRGBColorSpace; W.screen.material.emissiveMap = W.barT; W.screen.material.map = W.barT;
    W.socket = W.add(W.box(0.8, 1.2, 0.1, new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.4 }), 4.5, 5, -5.75, 0.001));
    W.plug = W.add(W.box(0.5, 0.7, 0.4, new THREE.MeshStandardMaterial({ color: 0xf8f8f8, roughness: 0.4 }), 4.5, 5, -5.5, 0.001));
    W.chCable = W.add(W.tube([[4.5, 4.6, -5.4], [4.2, 3.4, -4.8], [2.5, 3.32, -3.6], [0.8, 3.36, -3.6], [0, 3.36, -3.55]], 0.05, new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.5 })));
    W.place('potted_plant_02', -5, -3.5, 1, 0.3, 3.3); W.place('Lantern_01', 5.5, -3.8, 1.2, 0.6, 3.3);
    // ===== LAB: cell stack =====
    const A = W.lab = new THREE.Group(); A.position.set(...V1); W.add(A);
    const H = 8, D = 4;
    W.cu = W.box(0.25, H, D, new THREE.MeshStandardMaterial({ color: 0xc87a3a, metalness: 0.9, roughness: 0.25 }), -6, 0, 0, 0.001); A.add(W.cu);
    W.gr = new THREE.Group(); A.add(W.gr); for (let k = 0; k < 6; k++) W.gr.add(W.box(0.32, H, D, new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.3, roughness: 0.6 }), -5.6 + k * 0.48, 0, 0, 0.001));
    W.al = W.box(0.25, H, D, new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.25 }), 6, 0, 0, 0.001); A.add(W.al);
    W.ox = W.box(2.6, H, D, new THREE.MeshStandardMaterial({ color: 0x4a3a5a, roughness: 0.8 }), 4.55, 0, 0, 0.001); A.add(W.ox);
    { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e8e8f0'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#0a0a10'; for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) { x.beginPath(); x.arc(9 + i * 18, 9 + j * 18, 4, 0, 6.3); x.fill(); } const t = new THREE.CanvasTexture(c);
      W.sep = W.box(0.2, H, D, new THREE.MeshStandardMaterial({ map: t, alphaMap: t, transparent: true, roughness: 0.6, side: THREE.DoubleSide }), 0, 0, 0, 0.001); W.sep.material.alphaMap = null; A.add(W.sep); }
    W.elec = W.box(9.2, H, D, new THREE.MeshStandardMaterial({ color: 0x80c0ff, transparent: true, opacity: 0.0, roughness: 0.1, depthWrite: false }), 0.1, 0, 0, 0.001); A.add(W.elec);
    W.slots = []; for (let k = 0; k < 6; k++) for (let j = 0; j < 7; j++) W.slots.push([-5.36 + k * 0.48, -3.2 + j * 1.07, 2.2]);
    W.oxs = []; for (let k = 0; k < 6; k++) for (let j = 0; j < 7; j++) W.oxs.push([3.5 + (k % 3) * 0.8, -3.2 + j * 1.07, 2.25]);
    W.ions = W.oxs.slice(0, 30).map((p, i) => { const g = new THREE.Group(); g.add(W.sph(0.2, new THREE.MeshStandardMaterial({ color: 0xff4a6a, emissive: 0x5a0a1a, roughness: 0.3 }), 0, 0, 0)); g.add(W.box(0.2, 0.04, 0.04, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0.21, 0.001)); g.add(W.box(0.04, 0.2, 0.04, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0.21, 0.001)); g.userData = { a: p, b: W.slots[i], ph: r(), d: 0.15 + 0.7 * r() }; A.add(g); return g; });
    const wp = [[-6, 4.2, 0], [-6, 7, 0], [6, 7, 0], [6, 4.2, 0]]; W.wire = W.tube(wp, 0.12, new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.5 })); A.add(W.wire);
    W.box1 = W.box(3, 1.6, 1.2, new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.4 }), 0, 7, 0, 0.01); A.add(W.box1);
    W.lblC = document.createElement('canvas'); W.lblC.width = 256; W.lblC.height = 128; W.lblT = new THREE.CanvasTexture(W.lblC); W.lblT.colorSpace = THREE.SRGBColorSpace; const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), new THREE.MeshBasicMaterial({ map: W.lblT })); lp.position.set(0, 7, 0.62); A.add(lp); W.lblP = lp; W.lblLast = '';
    W.eF = W.flow(wp.map(([x, y, z]) => [x, y, z + 0.2]), '#40e0ff', 0.1, 10); A.add(W.eF); W.eB = W.flow(wp.slice().reverse().map(([x, y, z]) => [x, y, z + 0.2]), '#40e0ff', 0.1, 10); A.add(W.eB);
    W.blocked = W.group(); A.add(W.blocked); W.scene.remove(W.blocked); [0.7, -0.7].forEach(a => { const m = W.box(2.2, 0.18, 0.1, new THREE.MeshBasicMaterial({ color: 0xff2a1a }), 0, 0, 0, 0.001); m.rotation.z = a; W.blocked.add(m); }); W.blocked.position.set(0, -1, 2.3);
    W.eSep = W.sph(0.15, new THREE.MeshBasicMaterial({ color: 0x40e0ff }), 0, 0, 0); A.add(W.eSep);
    // ===== V2: jelly roll =====
    const Bq = W.rollSet = new THREE.Group(); Bq.position.set(...V2); W.add(Bq);
    Bq.add(W.box(14, 0.3, 8, wood, 0, -0.15, 0, 0.01));
    const NS = 4, cols = [0xc87a3a, 0xf0f0f0, 0xc8ccd0, 0xf0f0f0], N = 200, turns = 6, rr0 = 0.25, dr = 0.09;
    W.strips = cols.map((c, s) => { const g = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 2 * 3), idx = []; for (let i = 0; i < N; i++) { const a = i * 2, b = a + 1, c2 = a + 2, d = a + 3; idx.push(a, c2, b, b, c2, d); } g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, metalness: s % 2 ? 0 : 0.85, roughness: s % 2 ? 0.7 : 0.3, side: THREE.DoubleSide })); m.userData.s = s; Bq.add(m); return m; });
    W.rollF = k => { W.strips.forEach(m => { const s = m.userData.s, p = m.geometry.attributes.position, Ltot = 10; const rolled = k * Ltot; for (let i = 0; i <= N; i++) { const u = i / N * Ltot; let x, y; const off = s * dr / NS;
        const R = 0.6, th = u / R; let rad = rr0 + off + dr * th / (Math.PI * 2), thR = rolled / R, radR = rr0 + off + dr * thR / (Math.PI * 2);
        if (u < rolled) { x = rad * Math.sin(th - thR); y = 1.2 - rad * Math.cos(th - thR); } else { x = (u - rolled); y = 1.2 - radR + (rolled > 0 ? 0 : 0); if (rolled <= 0) y = 0.05 + s * 0.012; else y = Math.max(0.05 + s * 0.012, y - (u - rolled) * 0.15); }
        p.setXYZ(i * 2, x - 1.5, y, -2.8); p.setXYZ(i * 2 + 1, x - 1.5, y, 2.8); } p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); }); };
    W.can = W.cyl(1.1, 1.1, 6.4, new THREE.MeshStandardMaterial({ color: 0x2a6ad8, metalness: 0.5, roughness: 0.3 }), 3.5, 1.1, 0, 48); W.can.rotation.x = Math.PI / 2; Bq.add(W.can);
    W.capP = W.cyl(0.35, 0.35, 0.2, new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.2 }), 3.5, 1.1, 3.3, 24); W.capP.rotation.x = Math.PI / 2; Bq.add(W.capP);
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    const set = s.set || 0; W.lab.visible = set === 1; W.rollSet.visible = set === 2;
    // phone: battery bar drains in line 0, charges at end
    const plugged = t < Wt('unplug', 0) || t > LS[12]; W.plug.visible = W.chCable.visible = plugged;
    const lvl = t < LS[1] ? 1 - 0.85 * pr(t, Wt('unplug', 0), LS[1]) : t > LS[12] ? 0.15 + 0.85 * pr(t, LS[12], LS[12] + 3) : 0.15;
    if (Math.abs((W.lvlLast || -1) - lvl) > 0.01) { W.lvlLast = lvl; const x = W.barC.getContext('2d'); x.fillStyle = '#0a0e14'; x.fillRect(0, 0, 128, 256); x.strokeStyle = '#e8e8e8'; x.lineWidth = 5; x.strokeRect(34, 50, 60, 150); x.fillRect(54, 40, 20, 10); x.fillStyle = lvl < 0.25 ? '#ff3a2a' : '#2ad85a'; const h = 140 * lvl; x.fillRect(39, 195 - h, 50, h); W.barT.needsUpdate = true; }
    W.screen.material.emissive.setHex(0xffffff); W.screen.material.emissiveIntensity = 0.9;
    if (set === 1) {
      W.cu.visible = t > Wt('copper', 2) - 0.4; W.gr.visible = t > Wt('graphite', 2) - 0.4; W.al.visible = t > Wt('aluminium', 3) - 0.4; W.ox.visible = t > Wt('oxide', 3) - 0.4; W.sep.visible = t > Wt('separator', 4) - 0.4;
      W.elec.material.opacity = 0.12 * sm(pr(t, Wt('soaks', 5) - 0.3, Wt('soaks', 5) + 1));
      // ion state: 0 = in oxide, 1 = in graphite
      const chg = sm(pr(t, Wt('pulls', 6) - 0.3, LS[8] - 1)), dis = sm(pr(t, LS[9] - 0.3, LS[11] - 0.5)), k = t < LS[9] - 0.3 ? chg : 1 - dis;
      const ionsOn = t > Wt('oxide', 3) - 0.2; const swimming = t > Wt('swim', 5) - 0.3 && t < Wt('pulls', 6) - 0.3;
      W.ions.forEach((g, i) => { const u = g.userData; g.visible = ionsOn; const ki = cl((k - u.d * 0.6) / 0.4); const a = u.a, b = u.b; g.position.set(lerp(a[0], b[0], ki), lerp(a[1], b[1], ki) + Math.sin(ki * Math.PI) * 0.6 * Math.sin(i), lerp(a[2], b[2], ki)); if (swimming && i < 3) { const f = (t * 0.35 + i / 3) % 1; g.position.set(lerp(3.2, -3, f), -2 + i * 1.6, 1.8); } });
      const wOn = t > Wt('charge', 6) - 0.5; W.wire.visible = W.box1.visible = W.lblP.visible = wOn;
      const lbl = t < LS[8] ? 'CHARGER' : 'PHONE'; if (lbl !== W.lblLast) { W.lblLast = lbl; const x = W.lblC.getContext('2d'); x.fillStyle = '#f0f0f0'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#1a1a1a'; x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.fillText(lbl, 128, 80); W.lblT.needsUpdate = true; }
      fl(W.eF, t > Wt('electrons', 7) - 0.4 && t < LS[8], 3); fl(W.eB, t > Wt('round', 10) - 1.5 && t < LS[11], 3);
      const bl = t > Wt('follow', 9) - 0.8 && t < LS[10] + 1; W.blocked.visible = bl; W.eSep.visible = bl; if (bl) { const f = (t * 0.6) % 1; W.eSep.position.set(lerp(-2.5, -0.3, f), -1, 2.3); }
    }
    if (set === 2) { const rk = eo(pr(t, Wt('rolls', 11) - 0.3, LS[12] - 1.2)); W.rollF(rk); const ck = eo(pr(t, LS[12] - 1.2, LS[12] - 0.2)); W.can.visible = W.capP.visible = ck > 0.02; W.can.scale.set(1, Math.max(0.01, ck), 1); }
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [1.5, 6.6, 3.2], cam2: [0.9, 6.0, 2.4], look: [0, 3.3, -2.2], fov: 50, shadow: 12, focus: [0, 3.4, -2] });
    sh(L(1), L(2), { cam: [2, 5.2, 4.8], cam2: [1.5, 5, 4.2], look: [-0.6, 3.7, -1.6], fov: 54, shadow: 14, focus: [-1.6, 3.3, -0.8], robot: { at: [-1.6, 3.3, -0.8], ry: 0.6, anim: 'Idle' } });
    sh(L(2), L(6), { cam: [V1[0] + 2, V1[1] + 3, V1[2] + 30], cam2: [V1[0] + 0.5, V1[1] + 2.5, V1[2] + 28], look: [V1[0], V1[1] + 1, V1[2]], fov: 50, shadow: 20, focus: [V1[0], V1[1], V1[2]], xray: true, set: 1 });
    sh(L(6), L(8), { cam: [V1[0] + 1.5, V1[1] + 3, V1[2] + 31], cam2: [V1[0] - 1, V1[1] + 3, V1[2] + 29], look: [V1[0], V1[1] + 2, V1[2]], fov: 52, shadow: 20, focus: [V1[0], V1[1], V1[2]], xray: true, set: 1 });
    sh(L(8), L(9), { cam: [0.8, 6.4, 3.0], cam2: [0.4, 6.0, 2.4], look: [0, 3.3, -2.2], fov: 50, shadow: 12, focus: [0, 3.4, -2] });
    sh(L(9), L(11), { cam: [V1[0] - 1.5, V1[1] + 3, V1[2] + 31], cam2: [V1[0] + 1, V1[1] + 3, V1[2] + 29], look: [V1[0], V1[1] + 2, V1[2]], fov: 52, shadow: 20, focus: [V1[0], V1[1], V1[2]], xray: true, set: 1 });
    sh(L(11), L(12), { cam: [V2[0] + 1, V2[1] + 7, V2[2] + 17], cam2: [V2[0] + 0.5, V2[1] + 6, V2[2] + 15], look: [V2[0] + 1.2, V2[1] + 1, V2[2]], fov: 50, shadow: 14, focus: [V2[0], V2[1] + 1, V2[2]], xray: true, set: 2 });
    sh(L(12), D + 1, { cam: [1.5, 5.2, 4.5], cam2: [2, 5.5, 5.3], look: [-0.6, 3.7, -1.6], fov: 54, shadow: 14, focus: [-1.6, 3.3, -0.8], robot: { at: [-1.6, 3.3, -0.8], ry: 0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['day', 0, 'POWER ALL DAY', 'n'], ['pocket', 1, 'SMALL ENOUGH FOR A POCKET', 'p'], ['copper', 2, 'COPPER SHEET', 'n'], ['graphite', 2, 'GRAPHITE COATING', 'n'], ['aluminium', 3, 'ALUMINIUM SHEET', 'n'], ['lithium', 3, 'METAL OXIDE WITH LITHIUM', 'n'],
    ['separator', 4, 'SEPARATOR WITH TINY HOLES', 'n'], ['liquid', 5, 'ELECTROLYTE: IONS YES, ELECTRONS NO', 'n'], ['charge', 6, 'CHARGING', 'n'], ['shelf', 6, 'IONS STACK IN GRAPHITE', 'ok'], ['electrons', 7, 'ELECTRONS GO ROUND', 'n'],
    ['use', 8, 'USING THE PHONE', 'n'], ['follow', 9, 'ELECTRONS CAN\'T CROSS', 'p'], ['electricity', 10, 'THAT FLOW = ELECTRICITY', 'ok'], ['rolls', 11, 'ROLLED UP TIGHT', 'n'], ['battery', 12, 'LITHIUM-ION BATTERY', 'ok']],
  pins: [],
}, AS);
