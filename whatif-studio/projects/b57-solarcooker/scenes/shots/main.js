// Solar box cooker — photoreal Three.js build reel at real scale. Box (group W.BX) at the origin on a brick stand: outer 0.7 x 0.35 x 0.7
// (y 0.2..0.55), double walls with insulation, black interior, dark pot, glass lid, four foil reflector flaps hinged on the top edges.
// Sun far away along SUN; rays drawn as flows. Village with smoky huts and firewood for the opening.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['goegap', 'dry_meadow'], tex: ['mud_cracked_dry_03', 'clay_block_wall', 'brown_planks_05', 'weathered_brown_planks', 'red_brick_03', 'bark_brown_02'], mod: ['dead_tree_trunk_02', 'shrub_04', 'rock_09', 'ceramic_pot'] });
const SUN = new THREE.Vector3(0.35, 0.85, 0.4).normalize(), BY = 0.2, BH = 0.35, cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'goegap', sunI: 3.8, envI: 0.9 }, ground: { tex: 'mud_cracked_dry_03', rep: 2.5, radius: 120, tint: '#d8b890' },
  build(W) {
    const r = rngf(57);
    const mud = W.pbr('clay_block_wall', { rep: 2, tint: '#c89a70' }), wood = W.pbr('weathered_brown_planks', { rep: 0.8, tint: '#c8a07a' }), brick = W.pbr('red_brick_03', { rep: 0.6 }), bark = W.pbr('bark_brown_02', { rep: 0.3 });
    // village + smoke + firewood (line 0)
    W.huts = []; for (let i = 0; i < 6; i++) { const a = -2.0 + i * 0.6, d = 9 + r() * 5, x = Math.cos(a) * d, z = -Math.abs(Math.sin(a)) * d - 2, rr = 1.8 + r() * 0.8; W.add(W.cyl(rr, rr, 2.3, mud, x, 1.15, z, 24)); const roof = new THREE.Mesh(new THREE.ConeGeometry(rr + 0.6, 2.1, 24), new THREE.MeshStandardMaterial({ color: 0xb89858, roughness: 1, map: W.pbr('brown_planks_05', { rep: 0.3, tint: '#d8b870' }).map })); roof.position.set(x, 3.35, z); roof.castShadow = true; W.add(roof); W.add(W.box(0.9, 1.6, 0.1, new THREE.MeshStandardMaterial({ color: 0x2a1a10 }), x, 0.8, z + rr, 0.01)); W.huts.push([x, z, rr]); }
    W.smoke = []; W.huts.slice(1, 4).forEach(([x, z, rr]) => { for (let k = 0; k < 14; k++) { const m = W.sph(0.25, new THREE.MeshStandardMaterial({ color: 0x8a8580, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0, 0); m.userData = { x, z: z + rr * 0.3, ph: r(), dx: (r() - 0.5) }; W.add(m); W.smoke.push(m); } });
    W.wood = new THREE.Group(); W.add(W.wood); W.wood.position.set(1.4, 0, 1.6); for (let i = 0; i < 16; i++) { const s = W.cyl(0.025, 0.03, 1.1, bark, (r() - 0.5) * 0.25, 0.05 + (i % 4) * 0.045, (r() - 0.5) * 0.2, 8); s.rotation.z = Math.PI / 2 + (r() - 0.5) * 0.2; s.rotation.y = (r() - 0.5) * 0.3; W.wood.add(s); } W.wood.add(W.cyl(0.006, 0.006, 0.55, new THREE.MeshStandardMaterial({ color: 0x8a6a3a }), 0, 0.12, 0, 6));
    W.place('dead_tree_trunk_02', -3.5, -3.2, 1.4, 0.6); for (let i = 0; i < 10; i++) W.place(i % 2 ? 'shrub_04' : 'rock_09', -12 + r() * 24, -12 + r() * 6, 0.6 + r() * 0.8, r() * 6);
    // sun sprite
    const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d'); const gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,240,180,0.9)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
    W.sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(sc), blending: THREE.AdditiveBlending, depthWrite: false })); W.sun.scale.setScalar(9); W.add(W.sun);
    // weak sun on a pot on the ground (line 2)
    W.gpot = W.place('ceramic_pot', -1.4, 1.2, 0.5, 0, 0);
    // thermometer label helper
    const tag = (txt, col) => { const c = document.createElement('canvas'); c.width = 256; c.height = 112; const k = c.getContext('2d'); k.fillStyle = 'rgba(20,20,22,0.85)'; k.beginPath(); k.roundRect(0, 0, 256, 112, 24); k.fill(); k.fillStyle = col; k.font = 'bold 76px sans-serif'; k.textAlign = 'center'; k.fillText(txt, 128, 84); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.scale.set(0.24, 0.105, 1); return W.add(s); };
    W.t45 = tag('45°C', '#ffb04a'); W.t45.position.set(-1.4, 0.5, 1.2); W.t120 = tag('120°C', '#ff5a2a'); W.t120.position.set(0.18, 0.62, 0.2);
    W.gRays = [-0.15, 0, 0.15].map(dx => W.add(W.flow([[-1.4 + dx + SUN.x * 3, 0.2 + SUN.y * 3, 1.2 + SUN.z * 3], [-1.4 + dx, 0.2, 1.2]], '#ffe27a', 0.012, 3)));
    // the cooker
    W.BX = new THREE.Group(); W.add(W.BX); const B = W.BX;
    W.stand = [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]].map(([x, z]) => { const m = W.box(0.22, BY, 0.11, brick, x, BY / 2, z, 0.005); B.add(m); return m; });
    W.inM = new THREE.MeshStandardMaterial({ color: 0xc8a07a, roughness: 0.7 }); W.insM = new THREE.MeshStandardMaterial({ color: 0xe8c860, roughness: 1 });
    const O = 0.35, Y1 = BY + BH, yc = BY + BH / 2; W.walls = [];
    const wall = (rot) => { const g = new THREE.Group(); g.rotation.y = rot; B.add(g); const out = W.box(0.7, BH, 0.02, wood, 0, yc, O - 0.01, 0.003), ins = W.box(0.66, BH - 0.03, 0.03, W.insM, 0, yc + 0.012, O - 0.035, 0.003), inn = W.box(0.6, BH - 0.04, 0.01, W.inM, 0, yc + 0.015, O - 0.055, 0.002); g.add(out, ins, inn); W.walls.push({ g, out, ins, inn }); return g; };
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(wall); B.add(W.box(0.7, 0.03, 0.7, wood, 0, BY + 0.015, 0, 0.003)); W.floorIn = W.box(0.6, 0.01, 0.6, W.inM, 0, BY + 0.035, 0, 0.002); B.add(W.floorIn);
    W.rim = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map(a => { const g = new THREE.Group(); g.rotation.y = a; g.add(W.box(0.7, 0.012, 0.07, wood, 0, Y1 + 0.006, O - 0.035, 0.002)); B.add(g); return g; });
    // foil reflectors
    const foil = new THREE.MeshStandardMaterial({ color: 0xeef0f2, metalness: 1.0, roughness: 0.12, side: THREE.DoubleSide }); const fs = new THREE.Shape(); fs.moveTo(-0.35, 0); fs.lineTo(0.35, 0); fs.lineTo(0.62, 0.55); fs.lineTo(-0.62, 0.55); fs.closePath();
    W.flaps = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map(a => { const g = new THREE.Group(); g.rotation.y = a; B.add(g); const h = new THREE.Group(); h.position.set(0, Y1 + 0.012, O); g.add(h); const m = new THREE.Mesh(new THREE.ShapeGeometry(fs), foil); h.add(m); const back = new THREE.Mesh(new THREE.ShapeGeometry(fs), new THREE.MeshStandardMaterial({ color: 0x9a7a5a, roughness: 0.9, side: THREE.DoubleSide })); back.position.z = 0.004; h.add(back); m.castShadow = true; return h; });
    // pot + lid + food
    W.pot = new THREE.Group(); W.pot.position.set(0, BY + 0.04, 0); B.add(W.pot); const potM = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, metalness: 0.4, roughness: 0.45 });
    W.pot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.12, 32, 1, true), potM)); W.pot.children[0].position.y = 0.06; W.pot.add(W.cyl(0.1, 0.1, 0.005, potM, 0, 0.003, 0, 32)); [-1, 1].forEach(s => W.pot.add(W.box(0.03, 0.012, 0.02, potM, s * 0.125, 0.1, 0, 0.004)));
    W.rice = W.cyl(0.105, 0.105, 0.01, new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: 0.8 }), 0, 0.095, 0, 32); W.pot.add(W.rice); W.lid = W.group(); W.pot.add(W.lid); W.lid.add(W.cyl(0.115, 0.115, 0.01, potM, 0, 0.125, 0, 32), W.cyl(0.015, 0.015, 0.02, potM, 0, 0.14, 0, 12));
    W.bread = W.sph(0.07, new THREE.MeshStandardMaterial({ color: 0xc8843a, roughness: 0.7 }), 0.19, BY + 0.09, 0.15); W.bread.scale.set(1.3, 0.6, 0.8); B.add(W.bread);
    W.steam = [...Array(16)].map(() => { const m = W.sph(0.012, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0, 0); m.userData = { a: r() * 6.28, ph: r() }; B.add(m); return m; });
    W.glass = W.box(0.66, 0.008, 0.66, new THREE.MeshStandardMaterial({ color: 0xd8eef4, metalness: 0.2, roughness: 0.02, transparent: true, opacity: 0.1, depthWrite: false }), 0, Y1 + 0.016, 0, 0.002); B.add(W.glass);
    W.glow = W.box(0.58, 0.004, 0.58, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.4, 0.1), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 0, BY + 0.042, 0, 0.001); B.add(W.glow);
    // rays bouncing into the box (line 4), sun through glass + trapped heat (line 8)
    W.bRays = []; [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(a => [-0.3, 0, 0.3].forEach(u => { const hp = new THREE.Vector3(u, Y1 + 0.3, O + 0.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), a); const st = hp.clone().addScaledVector(SUN, 1.6); W.bRays.push(W.add(W.flow([[st.x, st.y, st.z], [hp.x, hp.y, hp.z], [u * 0.2 * Math.cos(a), BY + 0.08, u * 0.2 * Math.sin(a)]], '#ffe27a', 0.008, 3))); }));
    W.inRays = [-0.15, 0, 0.15].map(dx => W.add(W.flow([[dx + SUN.x * 1.2, Y1 + SUN.y * 1.2, SUN.z * 1.2], [dx, Y1, 0], [dx * 0.5, BY + 0.06, 0]], '#ffe27a', 0.008, 3)));
    W.heatR = [-0.18, 0.05, 0.2].map(dx => W.add(W.flow([[dx, BY + 0.08, -0.05], [dx + 0.02, Y1 - 0.01, -0.05], [dx + 0.06, BY + 0.12, -0.05]], '#ff5a2a', 0.008, 3)));
    W.circRay = W.add(W.flow([...Array(21)].map((_, i) => { const a = 0.3 + i / 20 * 1.6; return [Math.cos(a) * 2.2, 1.6 + Math.sin(a) * 0.4, -Math.sin(a) * 2.2 + 0.4]; }), '#ffd24a', 0.02, 4));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    W.smoke.forEach(m => { const u = m.userData, f = (t * 0.12 + u.ph) % 1; m.visible = t < LS[2]; m.position.set(u.x + u.dx * f * 2, 3.8 + f * 4, u.z - f * 1.5); m.scale.setScalar(1 + f * 4); m.material.opacity = 0.35 * (1 - f); });
    W.wood.visible = t < LS[2];
    const turn = sm(pr(t, Wt('turns', 10) - 0.3, LS[11] - 0.5)) * 0.6; const sd = SUN.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), turn); W.sun.position.copy(sd).multiplyScalar(60);
    W.gRays.forEach(f => fl(f, t > LS[2] - 0.2 && t < LS[3], 1)); W.t45.visible = t > Wt('hot', 2) - 0.3 && t < LS[3]; if (W.gpot) W.gpot.visible = t > LS[2] - 0.3 && t < LS[3];
    // build sequence
    const bOn = t > LS[3] - 0.3; W.BX.visible = bOn; W.BX.rotation.y = turn;
    const fk = eo(pr(t, Wt('foil', 3) - 0.3, Wt('reflectors', 3) + 0.8)); W.flaps.forEach(h => { h.visible = fk > 0.01; h.rotation.x = lerp(-Math.PI / 2 + 0.02, 0.9, fk); });
    const blk = sm(pr(t, Wt('black', 5) - 0.6, Wt('black', 5) + 0.6)); W.inM.color.set(new THREE.Color(0xc8a07a).lerp(new THREE.Color(0x0e0e10), blk));
    W.glow.material.opacity = 0.15 * sm(pr(t, Wt('heat', 5) - 0.3, Wt('heat', 5) + 1.2)) * (t < LS[6] ? 1 : 0.4) + (t > LS[11] - 0.3 ? 0.12 : 0);
    const potK = eo(pr(t, LS[6] - 0.2, LS[6] + 0.8)); W.pot.visible = potK > 0.01; W.pot.position.y = BY + 0.04 + (1 - potK) * 0.5;
    const open = t > Wt('rice', 11) - 0.4 && t < LS[12] ? eo(pr(t, Wt('rice', 11) - 0.4, Wt('rice', 11) + 0.4)) : 0; W.lid.position.set(open * 0.16, open * 0.05, 0); W.lid.rotation.z = -open * 0.5; W.rice.visible = open > 0.05;
    W.bread.visible = t > Wt('bread', 11) - 0.4 && t < LS[12];
    W.steam.forEach(m => { const u = m.userData, f = (t * 0.4 + u.ph) % 1; m.visible = open > 0.5; m.position.set(Math.cos(u.a) * 0.05 * (1 + f), BY + 0.15 + f * 0.25, Math.sin(u.a) * 0.05 * (1 + f)); m.scale.setScalar(1 + f * 2); m.material.opacity = 0.35 * (1 - f); });
    const gk = eo(pr(t, LS[7] - 0.2, LS[7] + 0.8)); W.glass.visible = gk > 0.01 && open < 0.05; W.glass.position.y = BY + BH + 0.016 + (1 - gk) * 0.4;
    W.walls[0].out.position.y = BY + BH / 2 - 0.2 * sm(pr(t, Wt('insulates', 9) - 0.2, Wt('insulates', 9) + 0.8)) * (t < LS[10] ? 1 : 0);
    W.t120.visible = t > Wt('hundred', 11) - 0.4 && t < LS[12];
    W.bRays.forEach(f => fl(f, t > LS[4] - 0.2 && t < LS[5] || (t > LS[10] + 1.5 && t < LS[11]), 1.4)); W.inRays.forEach(f => fl(f, t > LS[8] - 0.2 && t < LS[9], 1)); W.heatR.forEach(f => fl(f, t > Wt('heat', 8) - 0.3 && t < LS[9], 0.8)); fl(W.circRay, t > Wt('sun', 10) - 0.5 && t < LS[11], 1.2);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [4.2, 1.9, 6.2], cam2: [3.8, 2.1, 5.6], look: [-1.2, 2.2, -6], fov: 52, shadow: 14, focus: [1.4, 0.3, 1.6] });
    sh(L(1), L(2), { cam: [2.0, 0.9, 3.4], cam2: [1.8, 1.0, 3.1], look: [0.2, 1.3, 0], fov: 50, shadow: 6, focus: [0.7, 0.6, 1.3], robot: { at: [0.7, 0, 1.3], ry: 0.3, anim: 'Idle' } });
    sh(L(2), L(3), { cam: [-0.7, 0.75, 2.4], cam2: [-0.8, 0.7, 2.2], look: [-1.4, 0.35, 1.2], fov: 48, shadow: 3, focus: [-1.4, 0.3, 1.2] });
    sh(L(3), L(4), { cam: [1.3, 1.25, 1.9], cam2: [1.2, 1.15, 1.7], look: [0, 0.5, 0], fov: 50, shadow: 4, focus: [0, 0.5, 0] });
    sh(L(4), L(5), { cam: [2.2, 1.9, 2.9], cam2: [2.0, 1.75, 2.6], look: [0, 0.65, 0], fov: 52, shadow: 5, focus: [0, 0.6, 0] });
    sh(L(5), L(7), { cam: [0.3, 1.5, 0.8], cam2: [0.27, 1.4, 0.72], look: [0, 0.3, 0], fov: 48, shadow: 3, focus: [0, 0.3, 0] });
    sh(L(7), L(8), { cam: [0.9, 1.55, 1.25], cam2: [0.8, 1.45, 1.1], look: [0, 0.42, 0], fov: 50, shadow: 4, focus: [0, 0.5, 0] });
    sh(L(8), L(9), { cam: [0.55, 1.4, 0.85], cam2: [0.5, 1.32, 0.78], look: [0, 0.38, 0], fov: 48, shadow: 3, focus: [0, 0.4, 0] });
    sh(L(9), L(10), { cam: [0.55, 0.62, 1.15], cam2: [0.5, 0.6, 1.05], look: [0.1, 0.38, 0.33], fov: 46, shadow: 2.5, focus: [0.1, 0.38, 0.35] });
    sh(L(10), L(11), { cam: [2.4, 1.6, 3.0], cam2: [2.2, 1.5, 2.8], look: [0, 0.7, 0], fov: 52, shadow: 5, focus: [0, 0.6, 0] });
    sh(L(11), L(12), { cam: [0.3, 1.5, 0.7], cam2: [0.27, 1.4, 0.62], look: [0.03, 0.3, 0], fov: 48, shadow: 3, focus: [0.03, 0.3, 0] });
    sh(L(12), D + 1, { cam: [1.7, 1.7, 3.1], cam2: [1.9, 1.9, 3.5], look: [-0.15, 0.55, 0], fov: 50, shadow: 6, focus: [-0.7, 0.6, 1.05], robot: { at: [-0.7, 0, 1.05], ry: 0.5, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['firewood', 0, 'HOURS COLLECTING FIREWOOD', 'p'], ['smoke', 0, 'SMOKE IN THE HOME', 'p'], ['sunlight', 1, 'COOK WITH SUNLIGHT', 'n'], ['concentrated', 2, 'MUST CONCENTRATE IT', 'p'], ['reflectors', 3, 'FOIL REFLECTORS', 'n'], ['middle', 4, 'LIGHT BOUNCED IN', 'ok'],
    ['black', 5, 'BLACK INSIDE', 'n'], ['heat', 5, 'LIGHT → HEAT', 'ok'], ['lid', 6, 'DARK POT, TIGHT LID', 'n'], ['glass', 7, 'GLASS LID', 'n'], ['trapped', 8, 'HEAT TRAPPED', 'ok'], ['insulates', 9, 'INSULATED WALLS', 'n'], ['sun', 10, 'TURN TO FOLLOW THE SUN', 'n'],
    ['hundred', 11, 'OVER 100°C', 'ok'], ['cooker', 12, 'SOLAR COOKER', 'ok']],
  pins: [],
}, AS);
