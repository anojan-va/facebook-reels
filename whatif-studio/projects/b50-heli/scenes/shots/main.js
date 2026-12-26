// Helicopter — photoreal Three.js build reel. Helicopter group W.H (nose +x), body group W.B (yaw / pitch), main rotor W.R at body (0, RY, 0)
// with 4 airfoil blades (span along local +x, leading edge forward for anticlockwise rotation seen from above); swashplate at the mast base.
// Helipad at origin, runway at z -35, tower with a rooftop pad at (75, 20, 15).
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf } from '/library/build3d.js';
const AS = await assets({ hdri: ['alps_field', 'farmland_overcast'], tex: ['leafy_grass', 'dirty_concrete', 'asphalt_02', 'clay_plaster', 'metal_plate'], mod: ['shrub_03', 'shrub_04'] });
const cl = x => Math.max(0, Math.min(1, x)), RY = 3.95, RL = 5.6, TOW = [75, 20, 15];

reel({
  env: { hdri: 'alps_field', sunI: 2.8, envI: 0.95 }, ground: { tex: 'leafy_grass', rep: 3, radius: 160, tint: '#b8c49a' },
  build(W) {
    const r = rngf(50);
    const conc = W.pbr('dirty_concrete', { rep: 2, tint: '#cfcbc4' }), asph = W.pbr('asphalt_02', { rep: 3 }), plaster = W.pbr('clay_plaster', { rep: 2, tint: '#e6e2da' });
    const paint = new THREE.MeshStandardMaterial({ color: 0xc8302a, metalness: 0.5, roughness: 0.28 }), white = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, metalness: 0.3, roughness: 0.3 }), glass = new THREE.MeshStandardMaterial({ color: 0x1a2a38, metalness: 0.9, roughness: 0.08 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x26282a, metalness: 0.6, roughness: 0.4 }), steel = new THREE.MeshStandardMaterial({ color: 0x9aa2a8, metalness: 0.95, roughness: 0.25 });
    // helipad + runway + tower
    const pad = (x, y, z, rr) => { const g = new THREE.Group(); g.position.set(x, y, z); W.add(g); g.add(W.cyl(rr, rr, 0.12, conc, 0, 0.06, 0, 48)); const ring = new THREE.Mesh(new THREE.TorusGeometry(rr * 0.82, 0.12, 6, 64), white); ring.rotation.x = Math.PI / 2; ring.position.y = 0.13; g.add(ring);
      g.add(W.box(0.5, 0.03, 3.4, white, -1, 0.13, 0, 0.01), W.box(0.5, 0.03, 3.4, white, 1, 0.13, 0, 0.01), W.box(2, 0.03, 0.5, white, 0, 0.13, 0, 0.01)); return g; };
    pad(0, 0, 0, 7); W.add(W.box(200, 0.1, 14, asph, 0, 0.05, -35, 0.01)); for (let i = 0; i < 16; i++) W.add(W.box(5, 0.11, 0.5, white, -90 + i * 12, 0.06, -35, 0.01));
    W.add(W.group(W.box(16, 20, 16, plaster, TOW[0], 10, TOW[2], 0.1), ...[...Array(6)].map((_, i) => W.box(16.1, 1.3, 16.1, glass, TOW[0], 2.5 + i * 3.1, TOW[2], 0.01)))); pad(TOW[0], 20, TOW[2], 6.5);
    for (let i = 0; i < 10; i++) { const x = 60 + r() * 50, z = -20 + r() * 70, h = 8 + r() * 20; if (Math.abs(x - TOW[0]) < 12 && Math.abs(z - TOW[2]) < 12) continue; W.add(W.group(W.box(10, h, 10, plaster, x, h / 2, z, 0.1), W.box(10.1, h * 0.7, 10.1, glass, x, h / 2, z, 0.01))); }
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = 22 + r() * 70; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(z + 35) < 10 || x > 50) continue; W.place(i % 2 ? 'shrub_03' : 'shrub_04', x, z, 2 + r() * 3, r() * 6); }
    // plane (line 1)
    W.plane = new THREE.Group(); W.add(W.plane); W.plane.add(W.cyl(0.6, 0.45, 7, white, 0, 1.4, 0, 16)); W.plane.children[0].rotation.z = Math.PI / 2; W.plane.add(W.box(1.6, 0.15, 10, white, 0.6, 1.5, 0, 0.05), W.box(1, 1.4, 0.12, paint, -3.2, 2.2, 0, 0.05), W.box(0.9, 0.1, 3.4, white, -3.2, 1.6, 0, 0.03), W.box(1.4, 0.5, 1.1, glass, 1.4, 1.9, 0, 0.1));
    W.plane.add(W.cyl(0.08, 0.08, 1.2, dark, 0.3, 0.6, 0, 6)); W.plane.add(W.cyl(0.25, 0.25, 0.18, dark, 0.3, 0.25, 0, 12)); W.plane.children.slice(-1)[0].rotation.x = Math.PI / 2;
    W.wingF = [-3, 3].map(z => { const f = W.flow([[3, 1.65, z], [0.6, 1.75, z], [-2, 1.4, z]], '#9fd4ff', 0.06, 4); W.plane.add(f); return f; });
    // helicopter
    W.H = new THREE.Group(); W.add(W.H); W.B = new THREE.Group(); W.H.add(W.B); const B = W.B;
    const cab = W.sph(1, paint, 0.4, 1.85, 0); cab.scale.set(2.6, 1.45, 1.35); B.add(cab); const ws = W.sph(1, glass, 1.15, 2.05, 0); ws.scale.set(1.9, 1.05, 1.2); B.add(ws);
    B.add(W.box(2.6, 0.5, 2.6, white, -0.2, 1.05, 0, 0.3)); const boom = W.cyl(0.16, 0.38, 6.2, paint, -4.6, 2.35, 0, 20); boom.rotation.z = Math.PI / 2 + 0.04; B.add(boom);
    B.add(W.box(1.0, 1.5, 0.12, paint, -7.6, 2.9, 0, 0.1), W.box(0.8, 0.08, 1.8, paint, -6.9, 2.4, 0, 0.03), W.box(2.2, 0.7, 1.1, white, -0.2, 3.1, 0, 0.25), W.cyl(0.09, 0.09, 0.7, steel, 0, 3.7, 0, 12));
    [-1.15, 1.15].forEach(z => { const sk = W.cyl(0.07, 0.07, 4.2, dark, 0.2, 0.1, z, 10); sk.rotation.z = Math.PI / 2; B.add(sk, W.line([1, 0.1, z], [0.9, 1.1, z * 0.7], 0.06, dark), W.line([-0.8, 0.1, z], [-0.8, 1.1, z * 0.7], 0.06, dark)); });
    // main rotor with airfoil blades
    const af = new THREE.Shape(); const ch = 0.46; af.moveTo(0.15, 0); for (let i = 0; i <= 16; i++) { const u = i / 16, x = 0.15 - u * ch, y = 0.055 * Math.sin(Math.PI * Math.sqrt(u)) * (1 - u * 0.3); af.lineTo(x, y); } for (let i = 16; i >= 0; i--) { const u = i / 16, x = 0.15 - u * ch, y = -0.018 * Math.sin(Math.PI * Math.sqrt(u)); af.lineTo(x, y); }
    const bGeo = new THREE.ExtrudeGeometry(af, { depth: RL - 0.4, bevelEnabled: false, curveSegments: 4 }); bGeo.translate(0, 0, 0.4); bGeo.rotateY(Math.PI / 2);
    W.R = new THREE.Group(); W.R.position.y = RY; B.add(W.R); W.R.add(W.cyl(0.32, 0.32, 0.22, steel, 0, 0, 0, 20));
    W.blades = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); g.rotation.y = i * Math.PI / 2; W.R.add(g); const p = new THREE.Group(); g.add(p); const m = new THREE.Mesh(bGeo, new THREE.MeshStandardMaterial({ color: 0x2a2c2e, metalness: 0.4, roughness: 0.45 })); m.castShadow = true; p.add(m); p.add(W.box(0.2, 0.02, 0.47, new THREE.MeshStandardMaterial({ color: 0xffd040 }), RL - 0.15, 0.03, 0.08, 0.005)); p.add(W.box(0.5, 0.1, 0.12, steel, 0.35, 0, -0.08, 0.02)); return p; });
    W.disc = W.add(new THREE.Mesh(new THREE.CircleGeometry(RL, 64), new THREE.MeshBasicMaterial({ color: 0xdfe6ea, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }))); W.disc.rotation.x = -Math.PI / 2; W.R.add(W.disc); W.disc.position.y = 0.02;
    // swashplate + pitch links
    W.sw = new THREE.Group(); W.sw.position.y = 3.5; B.add(W.sw); W.sw.add(W.cyl(0.44, 0.44, 0.05, dark, 0, 0, 0, 32), W.cyl(0.4, 0.4, 0.05, steel, 0, 0.07, 0, 32));
    W.links = [0, 1, 2, 3].map(() => { const m = W.box(0.035, 1, 0.035, steel, 0, 0, 0, 0.005); B.add(m); return m; });
    // tail rotor
    W.TR = new THREE.Group(); W.TR.position.set(-7.75, 2.9, 0.22); B.add(W.TR); W.TR.add(W.cyl(0.08, 0.08, 0.12, steel, 0, 0, 0, 10)); W.TR.children[0].rotation.x = Math.PI / 2; [0, Math.PI].forEach(a => { const b = W.box(0.95, 0.14, 0.03, dark, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0, 0.01); b.rotation.z = a; W.TR.add(b); });
    W.trDisc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ color: 0xdfe6ea, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); W.TR.add(W.trDisc);
    // flows: straight-up arrow, air over blades, downwash, lift, torque, tail push
    W.upF = W.add(W.flow([[0, 0.5, 0], [0, 6, 0], [0, 12, 0]], '#ffd24a', 0.2, 6));
    W.ringF = W.add(W.flow([...Array(17)].map((_, i) => [Math.cos(i / 16 * 6.0) * 4.2, RY + 0.4, Math.sin(i / 16 * 6.0) * 4.2]), '#c8f0ff', 0.07, 8));
    W.downF = [...Array(8)].map((_, i) => { const a = i / 8 * 6.28, rr = 2 + (i % 2) * 2; return W.add(W.flow([[Math.cos(a) * rr, RY + 1.0, Math.sin(a) * rr], [Math.cos(a) * rr * 1.05, RY - 2, Math.sin(a) * rr * 1.05], [Math.cos(a) * rr * 1.3, 0.3, Math.sin(a) * rr * 1.3]], '#9fd4ff', 0.09, 4)); });
    W.liftF = W.add(W.flow([[0, RY + 1, 0], [0, RY + 4, 0]], '#ffd24a', 0.22, 3));
    W.torqF = W.add(W.flow([...Array(13)].map((_, i) => [Math.cos(-i / 12 * 5.2) * 3.2, 1.6, Math.sin(-i / 12 * 5.2) * 3.2]), '#ff7a5a', 0.1, 6));
    W.tailF = W.add(W.flow([[-7.75, 2.9, 0.4], [-7.75, 2.9, 2.6]], '#ffd24a', 0.12, 3));
    W.foilF = [0.06, 0.0].map((dy, i) => W.add(W.flow([[1.2, RY + 0.12 + dy - i * 0.12, RL - 0.4], [0.15, RY + 0.08 + dy - i * 0.1, RL - 0.4], [-0.35, RY + 0.03 + dy - i * 0.08, RL - 0.4], [-1.1, RY - 0.18 - i * 0.1, RL - 0.4]], '#9fd4ff', 0.02, 4)));
    W.fwdF = W.add(W.flow([[2, 2, 0], [8, 2, 0]], '#ffd24a', 0.15, 3));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {};
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // helicopter path
    let x = 0, y = 0, z = 0, yaw = 0, pitch = 0, tilt = 0;
    const lift5 = sm(pr(t, LS[5] + 0.5, LS[5] + 2)) * (1 - sm(pr(t, LS[6] + 2.5, LS[7]))), spinY = t > LS[5] && t < LS[7] ? -2 * Math.PI * sm(pr(t, LS[5] + 1.0, Wt('stops', 6))) : 0;
    y = 1.4 * lift5; yaw = spinY;
    if (t > LS[7] - 0.2) { y = lerp(0, 8, sm(pr(t, Wt('up', 7), LS[8] - 0.5))); yaw = 0; }
    const fw = sm(pr(t, Wt('tips', 9) - 0.6, LS[10] - 0.3)); if (t > LS[8]) { tilt = -0.14 * sm(pr(t, Wt('swashplate', 8), Wt('back', 8))) * (t < LS[10] ? 1 : 1 - sm(pr(t, LS[10], LS[10] + 1))); x = 40 * fw; pitch = -0.12 * fw * (1 - fw) * 4 * (t < LS[10] ? 1 : 0); }
    if (t > LS[10] - 0.3 && t < LS[11]) yaw = 0.8 * Math.sin((t - LS[10]) * 1.6) * sm(pr(t, LS[10], LS[10] + 0.6));
    if (t > LS[11] - 0.2) { const k = sm(pr(t, LS[11] - 0.2, LS[12] - 0.3)); x = lerp(40, TOW[0], k); z = lerp(0, TOW[2], k); y = lerp(8, TOW[1] + 0.12, Math.min(1, k * 1.25)) + Math.sin(k * Math.PI) * 4; yaw = -0.4 * Math.sin(k * Math.PI); }
    W.H.position.set(x, y, z); W.B.rotation.set(0, yaw, pitch);
    // build-up: rotor + mast first (line 2), body (line 3), tail rotor (line 6)
    const rotOn = t > LS[2] - 0.3, bodyK = eo(pr(t, LS[3] - 0.3, LS[3] + 1.0)); W.H.visible = rotOn; W.B.children.forEach(m => { if (m !== W.R && m !== W.sw && !W.links.includes(m) && m !== W.TR) m.visible = bodyK > 0.01; }); W.TR.visible = t > Wt('tail', 6) - 0.4;
    W.B.scale.setScalar(1); W.sw.visible = W.R.visible = rotOn;
    // rotor angle (snap-friendly: shots cut at line starts)
    let ra, rate; const tf1 = Wt('pushes', 4) - 0.4;
    if (t < LS[3]) { const tau = Math.max(0, t - LS[2] - 0.3); ra = 0.6 * tau * tau; rate = 1.2 * tau; }
    else if (t >= LS[4] && t < tf1) { ra = -Math.PI / 2; rate = 0; }
    else if (t >= tf1 && t < LS[5]) { const tau = t - tf1; ra = -Math.PI / 2 + 9 * Math.min(tau, 1) ** 2 + 18 * Math.max(0, tau - 1); rate = 18 * Math.min(1, tau); }
    else if (t >= LS[8] && t < LS[9]) { ra = 2.2 * t; rate = 2.2; }
    else { ra = 18 * t; rate = 18; }
    W.R.rotation.y = ra; W.disc.material.opacity = 0.09 * cl((rate - 6) / 8);
    const tra = t * 40; W.TR.rotation.z = tra; W.trDisc.material.opacity = W.TR.visible ? 0.12 : 0;
    // collective + cyclic pitch through the swashplate
    const coll = 0.06 + 0.12 * sm(pr(t, Wt('tilts', 7) - 0.3, Wt('bite', 7))); W.sw.rotation.z = tilt; W.sw.position.y = 3.5 + (coll - 0.06) * 0.8;
    W.blades.forEach((p, i) => { const psi = ra + i * Math.PI / 2, dx = Math.cos(psi), dz = -Math.sin(psi), dy = 0.42 * dx * Math.sin(tilt) + (coll - 0.06) * 0.8; p.rotation.x = coll + (0.42 * dx * Math.sin(tilt)) * 2.6;
      const a = new THREE.Vector3(0.42 * dx, 3.57 + dy, 0.42 * dz), b = new THREE.Vector3(0.42 * dx, RY - 0.08 + dy * 0.5, 0.42 * dz); const m = W.links[i]; m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = a.distanceTo(b); m.visible = rotOn; });
    // plane takes off along the runway (line 1)
    const pk = pr(t, LS[1] - 0.2, LS[2]); W.plane.visible = t > LS[1] - 0.2 && t < LS[2]; const px = lerp(-70, 40, pk * pk); W.plane.position.set(px, Math.max(0, (pk - 0.65) * 30), -35); W.plane.rotation.z = pk > 0.6 ? 0.18 : 0; W.wingF.forEach(f => fl(f, pk > 0.45, 2 + pk * 4));
    fl(W.upF, t < LS[1], 1.2); fl(W.ringF, t > Wt('rushes', 3) - 0.6 && t < LS[4], 2.5); W.ringF.position.set(x, y, z);
    const dOn = t > Wt('pushes', 4) - 0.3 && t < LS[5] || (t > LS[7] && t < LS[8]); W.downF.forEach(f => { fl(f, dOn, 1.6); f.position.set(x, y, z); }); fl(W.liftF, dOn, 1.2); W.liftF.position.set(x, y, z);
    fl(W.torqF, t > Wt('body', 5) - 0.3 && t < Wt('stops', 6), 1.2); W.torqF.position.set(x, y, z);
    fl(W.tailF, t > Wt('sideways', 6) - 0.4 && t < LS[7], 1.2); W.tailF.position.set(x, y, z); W.tailF.rotation.y = yaw;
    W.foilF.forEach(f => fl(f, t >= LS[4] && t < Wt('pushes', 4) - 0.4, 1));
    fl(W.fwdF, t > Wt('pulls', 9) - 0.4 && t < LS[10], 1.5); W.fwdF.position.set(x, y + 1, z);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR;
    sh(0, L(1), { cam: [11, 3.4, 15], cam2: [9.5, 3.6, 13], look: [0, 3.5, 0], fov: 52, shadow: 18, focus: [1, 1, 3], robot: { at: [2.4, 0.12, 3.4], ry: 0.6, anim: 'Idle', seq: [[1.5, 'Yes']] } });
    sh(L(1), L(2), { cam: [-8, 6, -6], cam2: [-2, 6.5, -7], look: [-30, 2, -35], fov: 56, shadow: 30, focus: [-10, 2, -35] });
    sh(L(2), L(3), { cam: [7, 4.6, 9.5], cam2: [6.5, 4.8, 8.5], look: [0, 3.7, 0], fov: 50, shadow: 14, focus: [0, 3.7, 0], robot: { at: [3.4, 0.12, 3.6], ry: -0.5, anim: 'Idle' } });
    sh(L(3), L(4), { cam: [13, 5.5, 15], cam2: [11.5, 5, 13.5], look: [0, 2.6, 0], fov: 52, shadow: 20, focus: [0, 2.5, 0] });
    sh(L(4), Wt('pushes', 4) - 0.4, { cam: [0.05, RY + 0.14, 7.0], cam2: [0.04, RY + 0.12, 6.6], look: [0, RY, 0], fov: 40, shadow: 8, focus: [0, RY, 5.2] });
    sh(Wt('pushes', 4) - 0.4, L(5), { cam: [14, 4.5, 16], cam2: [13, 4.2, 15], look: [0, 3.5, 0], fov: 52, shadow: 22, focus: [0, 3, 0] });
    sh(L(5), L(6), { cam: [15, 7, 17], cam2: [14, 6.5, 16], look: [0, 3, 0], fov: 52, shadow: 22, focus: [0, 3, 0] });
    sh(L(6), L(7), { cam: [-11, 4.2, 8], cam2: [-10.5, 4.0, 7.2], look: [-7.5, 3, 0], fov: 50, shadow: 16, focus: [-6, 3, 0] });
    sh(L(7), L(8), { cam: [20, 4, 20], cam2: [19, 5, 19], look: [0, 6, 0], fov: 52, shadow: 30, focus: [0, 6, 0] });
    sh(L(8), L(9), { cam: [3.0, 12.9, 3.4], cam2: [2.7, 12.8, 3.0], look: [0, 11.6, 0], fov: 46, shadow: 8, focus: [0, 11.6, 0] });
    sh(L(9), L(10), { cam: [-1, 10.5, 24], cam2: [37, 11, 24], look: [0, 8, 0], look2: [39, 8, 0], fov: 52, shadow: 50, focus: [20, 9, 0] });
    sh(L(10), L(11), { cam: [50, 10.5, 16], cam2: [49, 10.8, 15.5], look: [40.5, 8, 0], fov: 50, shadow: 30, focus: [40, 9, 0] });
    sh(L(11), L(12), { cam: [52, 30, 52], cam2: [56, 31, 54], look: [64, 18, 10], fov: 54, shadow: 60, focus: [64, 18, 10] });
    sh(L(12), D + 1, { cam: [87, 23.5, 31], cam2: [90, 25, 35], look: [74, 22.5, 14], fov: 52, shadow: 30, focus: [80, 21, 21], robot: { at: [80, 20.12, 21], ry: 0.6, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['straight', 0, 'TAKE OFF STRAIGHT UP', 'n'], ['hover', 0, 'HOVER IN ONE SPOT', 'n'], ['runway', 1, 'PLANES NEED A RUNWAY', 'p'], ['spin', 2, 'SPINNING WINGS', 'ok'], ['blades', 3, 'ROTOR BLADES', 'n'], ['wing', 4, 'EACH BLADE IS A WING', 'n'], ['pushes', 4, 'AIR DOWN, LIFT UP', 'ok'],
    ['problem', 5, 'BODY SPINS THE OTHER WAY', 'p'], ['tail', 6, 'TAIL ROTOR', 'ok'], ['tilts', 7, 'MORE PITCH = GO UP', 'ok'], ['swashplate', 8, 'SWASHPLATE', 'n'], ['tips', 9, 'DISC TIPS FORWARD', 'ok'], ['pedals', 10, 'PEDALS TURN LEFT + RIGHT', 'n'], ['rooftop', 11, 'LANDS ALMOST ANYWHERE', 'ok'], ['helicopter', 12, 'HELICOPTER', 'ok']],
  pins: [],
}, AS);
