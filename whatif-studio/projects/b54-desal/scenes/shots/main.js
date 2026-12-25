// Desalination plant — photoreal Three.js build reel. Coast: land x<0 (top 0.6), sea x>0 with the seabed falling to -15.
// Plant: sand filters (x -48..-30, z 6..12), reverse-osmosis hall (x -42..-16, z -20..0, roof + front wall cut away in hall shots),
// remineralisation tank, intake pipe to an intake head at x 120, brine outfall with diffuser at x 66..80, z -30. City at x < -60.
// Lab set (dark background): U-tube osmosis at VA, membrane micro view at VB, membrane roll at VC.
import { assets, reel, THREE, shotList, pr, sm, eo, lerp, rngf, metreUV } from '/library/build3d.js';
const AS = await assets({ hdri: ['dry_meadow', 'goegap'], tex: ['coast_sand_01', 'dry_ground_01', 'dirty_concrete', 'white_plaster_02', 'metal_plate', 'corrugated_iron_02', 'asphalt_02', 'rocky_terrain_02'], mod: ['rock_07', 'boulder_01', 'shrub_03'] });
const hT = x => x < -5 ? 0.6 : x < 0 ? 0.6 * (-x / 5) : -Math.min(15, 0.13 * x + 0.002 * x * x / 2);
const VA = [500, 0, 1000], VB = [500, 0, 1040], VC = [500, 0, 1080], cl = x => Math.max(0, Math.min(1, x));

reel({
  env: { hdri: 'dry_meadow', sunI: 3.0, envI: 1.0 }, ground: { tex: 'dry_ground_01', radius: 2 },
  build(W) {
    const r = rngf(54); W.ground.position.y = -60;
    const sand = W.pbr('coast_sand_01', { rep: 3 }), dry = W.pbr('dry_ground_01', { rep: 4, tint: '#c8b89a' }), conc = W.pbr('dirty_concrete', { rep: 2, tint: '#d4d0c8' }), plaster = W.pbr('white_plaster_02', { rep: 3, tint: '#ece8e0' }), roofT = W.pbr('corrugated_iron_02', { rep: 2, tint: '#c8ccd0' }), asph = W.pbr('asphalt_02', { rep: 3 }), seab = W.pbr('rocky_terrain_02', { rep: 4, tint: '#a89c80' });
    const steel = new THREE.MeshStandardMaterial({ color: 0x8c949a, metalness: 0.9, roughness: 0.3 }), blue = new THREE.MeshStandardMaterial({ color: 0x1e5aa8, metalness: 0.5, roughness: 0.35 }), frp = new THREE.MeshStandardMaterial({ color: 0xf0f0ec, metalness: 0.1, roughness: 0.35 }), pipeM = new THREE.MeshStandardMaterial({ color: 0x3a4a5a, metalness: 0.4, roughness: 0.5 });
    const glass = new THREE.MeshStandardMaterial({ color: 0xd8eef4, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false });
    // terrain: land plane + sand/seabed heightfield
    const land = new THREE.Mesh(new THREE.PlaneGeometry(400, 500), dry); land.rotation.x = -Math.PI / 2; land.position.set(-205, 0.6, 0); metreUV(land.geometry); land.receiveShadow = true; W.add(land);
    const sg = new THREE.PlaneGeometry(420, 500, 210, 50); sg.rotateX(-Math.PI / 2); const pa = sg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + 205; pa.setY(i, hT(x) + (x > 2 ? Math.sin(x * 0.3 + pa.getZ(i) * 0.2) * 0.15 : 0)); } sg.computeVertexNormals(); metreUV(sg);
    const sb = new THREE.Mesh(sg, seab); sb.position.x = 205 - 2; sb.receiveShadow = true; W.add(sb); const beach = new THREE.Mesh(new THREE.PlaneGeometry(10, 500), sand); beach.rotation.x = -Math.PI / 2; beach.rotation.y = Math.atan2(0.6, 5); beach.position.set(-2.5, 0.31, 0); metreUV(beach.geometry); W.add(beach);
    W.sea = new THREE.Mesh(new THREE.PlaneGeometry(420, 500), W.waterM('#2a6a86', 0.82, 6)); W.sea.rotation.x = -Math.PI / 2; W.sea.position.set(208, 0.02, 0); W.add(W.sea);
    for (let i = 0; i < 14; i++) W.place(i % 2 ? 'rock_07' : 'boulder_01', -3 + r() * 6, -60 + r() * 120, 0.6 + r() * 1.2, r() * 6, 0.2);
    // city
    for (let i = 0; i < 60; i++) { const x = -70 - r() * 90, z = -120 + r() * 240, h = 10 + r() * 45, w = 8 + r() * 8; W.add(W.box(w, h, w, plaster, x, h / 2 + 0.6, z, 0.1)); W.add(W.box(w + 0.1, h * 0.8, w + 0.1, new THREE.MeshStandardMaterial({ color: 0x2a3a4a, metalness: 0.9, roughness: 0.15 }), x, h * 0.45 + 0.6, z, 0.02)); }
    W.tower = W.group(W.cyl(4, 3, 4, plaster, -62, 22, 6, 24), W.cyl(0.8, 1.2, 20, conc, -62, 10.6, 6, 16));
    for (let i = 0; i < 20; i++) W.place('shrub_03', -58 + r() * 6, -40 + r() * 80, 2 + r() * 2, r() * 6, 0.6);
    W.add(W.box(14, 0.05, 120, asph, -54, 0.62, 0, 0.01));
    // sand filters (line 3)
    const FY = 0.6; W.filt = []; W.fFront = [];
    for (let k = 0; k < 4; k++) { const x0 = -46 + k * 4.5, g = new THREE.Group(); W.add(g); g.add(W.box(4.4, 3.2, 0.3, conc, x0, FY + 1.6, 6, 0.02), W.box(0.3, 3.2, 6, conc, x0 - 2.05, FY + 1.6, 9, 0.02), W.box(0.3, 3.2, 6, conc, x0 + 2.05, FY + 1.6, 9, 0.02), W.box(4.4, 0.3, 6, conc, x0, FY + 0.15, 9, 0.02));
      const fr = W.box(4.4, 3.2, 0.3, conc, x0, FY + 1.6, 12, 0.02); W.add(fr); W.fFront.push(fr);
      g.add(W.box(3.8, 0.4, 5.6, W.pbr('rocky_terrain_02', { rep: 0.6, tint: '#8a8a88' }), x0, FY + 0.5, 9, 0.01), W.box(3.8, 1.0, 5.6, W.pbr('coast_sand_01', { rep: 1 }), x0, FY + 1.2, 9, 0.01), W.box(3.8, 0.5, 5.6, new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.8 }), x0, FY + 1.95, 9, 0.01));
      const wt = W.box(3.8, 0.8, 5.6, new THREE.MeshStandardMaterial({ color: 0x5a6a4a, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.6 }), x0, FY + 2.6, 9, 0.005); g.add(wt); W.filt.push(g); }
    W.mud = [...Array(60)].map(() => { const m = W.sph(0.04, new THREE.MeshStandardMaterial({ color: 0x5a4a2a, roughness: 0.9 }), 0, 0, 0); m.userData = { x: -47.8 + r() * 15, z: 6.4 + r() * 5.2, ph: r() }; return W.add(m); });
    W.filtF = [-46, -41.5, -37, -32.5].map(x => W.add(W.flow([[x, FY + 3.2, 11.6], [x, FY + 0.5, 11.6], [x + 1.5, FY + 0.35, 11.6]], '#7ac8ff', 0.08, 4)));
    // RO hall: shell, racks of pressure vessels, high-pressure pumps, pressure exchangers
    W.hall = []; W.hallCut = []; const hb = (m, cut) => { W.add(m); W.hall.push(m); if (cut) W.hallCut.push(m); return m; };
    hb(W.box(26, 8, 0.3, plaster, -29, FY + 4, -20, 0.02)); hb(W.box(0.3, 8, 20, plaster, -42, FY + 4, -10, 0.02)); hb(W.box(0.3, 8, 20, plaster, -16, FY + 4, -10, 0.02)); hb(W.box(26, 8, 0.3, plaster, -29, FY + 4, 0, 0.02), 1); hb(W.box(26.4, 0.3, 20.4, roofT, -29, FY + 8.1, -10, 0.02), 1);
    hb(W.box(26, 0.1, 20, conc, -29, FY + 0.05, -10, 0.01));
    const vg = new THREE.CylinderGeometry(0.2, 0.2, 6.5, 16); vg.rotateZ(Math.PI / 2); const NV = 3 * 8 * 6; W.vessels = new THREE.InstancedMesh(vg, frp, NV); const mm = new THREE.Matrix4(); let n = 0; W.vPos = [];
    [-16, -10.5, -5].forEach(zc => { for (let c = 0; c < 8; c++) for (let rr = 0; rr < 6; rr++) { const p = [-26, FY + 0.8 + rr * 0.5, zc - 1.75 + c * 0.5]; W.vPos.push(p); mm.makeTranslation(...p); W.vessels.setMatrixAt(n++, mm); } W.hall.push(W.add(W.box(7, 0.08, 4, steel, -26, FY + 0.5, zc, 0.01))); [-29.4, -22.6].forEach(x => [-1.95, 1.95].forEach(dz => W.hall.push(W.add(W.box(0.1, 3.4, 0.1, steel, x, FY + 1.9, zc + dz, 0.01))))); });
    W.vessels.castShadow = true; W.add(W.vessels); W.hall.push(W.vessels);
    const capG = new THREE.CylinderGeometry(0.21, 0.21, 0.12, 16); capG.rotateZ(Math.PI / 2); W.caps = new THREE.InstancedMesh(capG, blue, NV * 2); n = 0; W.vPos.forEach(p => [-3.25, 3.25].forEach(dx => { mm.makeTranslation(p[0] + dx, p[1], p[2]); W.caps.setMatrixAt(n++, mm); })); W.add(W.caps); W.hall.push(W.caps);
    W.pumps = []; [-16, -10.5, -5].forEach(z => { const g = new THREE.Group(); W.add(g); const mo = W.cyl(0.45, 0.45, 1.4, new THREE.MeshStandardMaterial({ color: 0x4a6a8a, metalness: 0.5, roughness: 0.4 }), -39.4, FY + 0.75, z, 24), pu = W.cyl(0.38, 0.38, 0.9, blue, -38.2, FY + 0.75, z, 24); mo.rotation.z = pu.rotation.z = Math.PI / 2; g.add(mo, pu, W.box(2.6, 0.2, 1, steel, -38.8, FY + 0.15, z, 0.01), W.line([-37.7, FY + 0.75, z], [-29.5, FY + 0.8, z], 0.14, pipeM)); W.pumps.push(g); W.hall.push(g); });
    W.px = []; for (let i = 0; i < 6; i++) { const z = -18.5 + i * 0.8, g = new THREE.Group(); W.add(g); g.add(W.cyl(0.2, 0.2, 1.4, steel, -35.2, FY + 1.0, z, 20)); const rot = W.cyl(0.12, 0.12, 1.2, new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.3 }), -35.2, FY + 1.0, z, 12); g.add(rot); W.px.push(rot); W.hall.push(g); }
    W.pxShell0 = W.hall[W.hall.length - 6].children[0]; W.pxShell0.material = new THREE.MeshStandardMaterial({ color: 0x8c949a, metalness: 0.9, roughness: 0.3, transparent: true, opacity: 0.25 });
    W.roF = { hp: W.add(W.flow([[-38, FY + 0.75, -10.5], [-30, FY + 0.8, -10.5], [-29.3, FY + 2, -10.5]], '#ff6a3a', 0.12, 4)), brine: W.add(W.flow([[-22.6, FY + 1.5, -18.5], [-30, FY + 2.6, -18.5], [-35.2, FY + 1.9, -18.5]], '#ff4a2a', 0.1, 4)), sw: W.add(W.flow([[-35.2, FY + 0.2, -17.7], [-35.2, FY + 1.0, -17.7], [-29, FY + 1.0, -17.7]], '#5ab8ff', 0.1, 4)), fresh: W.add(W.flow([[-22.6, FY + 1.2, -10.5], [-18, FY + 1.2, -10.5], [-12.5, FY + 1.2, -12]], '#5ae0ff', 0.12, 4)) };
    // remineralisation: limestone contactor + product tank
    W.rem = [W.add(W.cyl(2.5, 2.5, 4.5, plaster, -10, FY + 2.25, -14, 32)), W.add(W.box(4.4, 2, 3, conc, -10, FY + 1, -6, 0.02))]; W.chips = []; for (let i = 0; i < 70; i++) { const m = W.sph(0.12 + r() * 0.08, new THREE.MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.8 }), -11.9 + r() * 3.8, FY + 2.0 + r() * 0.12, -7.3 + r() * 2.6); m.scale.y = 0.6; W.add(m); W.chips.push(m); }
    W.remF = W.add(W.flow([[-12.5, FY + 1.2, -12], [-12.5, FY + 2.3, -7], [-10, FY + 2.3, -6], [-8, FY + 1.6, -10], [-10, FY + 4.4, -14]], '#5ae0ff', 0.1, 5)); W.cityF = W.add(W.flow([[-10, FY + 0.4, -14], [-40, FY + 0.4, 22], [-62, FY + 2, 6], [-62, 22, 6]], '#5ae0ff', 0.14, 6));
    // intake pipe + head with screen; brine outfall with diffuser risers
    const ip = [[-32, FY + 0.6, 10], [-6, FY + 0.6, 12]]; for (let x = 0; x <= 120; x += 4) ip.push([x, hT(x) + 0.9, 12 - x * 0.1]); W.intake = W.add(W.tube(ip, 0.85, pipeM)); W.intakeF = W.add(W.flow(ip.slice().reverse(), '#5ab8ff', 0.25, 20));
    const IH = [120, hT(120), 0]; W.head = W.group(W.cyl(0.9, 1.1, 3.4, conc, IH[0], IH[1] + 1.7, IH[2], 24), W.cyl(2.2, 2.2, 0.3, conc, IH[0], IH[1] + 4.7, IH[2], 32));
    const sc = document.createElement('canvas'); sc.width = sc.height = 32; const sx = sc.getContext('2d'); sx.fillStyle = '#8a9098'; sx.fillRect(0, 0, 32, 32); sx.globalCompositeOperation = 'destination-out'; sx.fillRect(4, 4, 24, 24); const st = new THREE.CanvasTexture(sc); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(40, 4);
    W.screen = W.add(new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 1.4, 48, 1, true), new THREE.MeshStandardMaterial({ map: st, transparent: true, alphaTest: 0.4, metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide }))); W.screen.position.set(IH[0], IH[1] + 3.85, IH[2]);
    W.fish = [...Array(14)].map((_, i) => { const g = new THREE.Group(); const fm = new THREE.MeshStandardMaterial({ color: [0xc8ccd0, 0xe8a040, 0x8a9aa8][i % 3], metalness: 0.6, roughness: 0.35 }); const b = W.sph(0.25, fm, 0, 0, 0); b.scale.set(1.6, 0.7, 0.45); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 4), fm); tl.rotation.z = Math.PI / 2; tl.position.x = -0.5; tl.scale.z = 0.3; g.add(b, tl); g.userData = { rad: 3 + r() * 4, y: 1 + r() * 4, sp: 0.3 + r() * 0.3, ph: r() * 6 }; W.add(g); return g; });
    const op = [[-20, FY + 0.6, -8], [-6, FY + 0.6, -10]]; for (let x = 0; x <= 80; x += 4) op.push([x, hT(x) + 0.5, -10 - x * 0.25]); W.outfall = W.add(W.tube(op, 0.5, pipeM)); W.outF = W.add(W.flow(op, '#ff6a4a', 0.15, 14));
    W.plumes = []; for (let x = 64; x <= 80; x += 2) { const z = -10 - x * 0.25, y = hT(x) + 0.5; W.add(W.cyl(0.12, 0.12, 0.9, pipeM, x, y + 0.45, z, 10)); const pl = [...Array(10)].map(() => { const m = W.sph(0.12, new THREE.MeshStandardMaterial({ color: 0xe8f4f8, transparent: true, opacity: 0.4, depthWrite: false }), 0, 0, 0); m.userData = { x, y: y + 0.9, z, ph: r(), dx: (r() - 0.5) * 2, dz: (r() - 0.5) * 2 }; W.add(m); return m; }); W.plumes.push(...pl); }
    // glass of seawater on the beach (line 1)
    W.glassG = W.group(W.cyl(0.04, 0.035, 0.12, glass, -2, 0.7, 30, 24), W.cyl(0.037, 0.033, 0.09, new THREE.MeshStandardMaterial({ color: 0x6aa8b8, transparent: true, opacity: 0.55, roughness: 0.05 }), -2, 0.685, 30, 24));
    W.salt = [...Array(40)].map(() => { const m = W.box(0.004, 0.004, 0.004, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0x404040 }), -2 + (r() - 0.5) * 0.06, 0.645 + r() * 0.08, 30 + (r() - 0.5) * 0.06, 0.001); m.rotation.set(r() * 3, r() * 3, 0); return W.add(m); });
    W.add(W.box(0.5, 0.06, 0.5, W.pbr('rocky_terrain_02', { rep: 0.5 }), -2, 0.61, 30, 0.02));
    // lab A: osmosis U-tube
    W.labA = new THREE.Group(); W.labA.position.set(...VA); W.add(W.labA); const LA = W.labA;
    [-0.6, 0.6].forEach(x => LA.add(W.cyl(0.3, 0.3, 2.2, glass, x, 1.4, 0, 32))); const bt = W.cyl(0.3, 0.3, 1.5, glass, 0, 0.3, 0, 32); bt.rotation.z = Math.PI / 2; LA.add(bt);
    const wM = new THREE.MeshStandardMaterial({ color: 0x4aa8d8, transparent: true, opacity: 0.6, roughness: 0.05 }), sM = new THREE.MeshStandardMaterial({ color: 0x2a78a8, transparent: true, opacity: 0.7, roughness: 0.05 });
    const bwL = W.cyl(0.28, 0.28, 0.6, wM, -0.375, 0.3, 0, 24); bwL.rotation.z = Math.PI / 2; const bwR = W.cyl(0.28, 0.28, 0.6, sM, 0.375, 0.3, 0, 24); bwR.rotation.z = Math.PI / 2; LA.add(bwL, bwR);
    W.colL = W.cyl(0.28, 0.28, 1, wM, -0.6, 0, 0, 24); W.colR = W.cyl(0.28, 0.28, 1, sM, 0.6, 0, 0, 24); LA.add(W.colL, W.colR);
    const mem = W.cyl(0.31, 0.31, 0.03, new THREE.MeshStandardMaterial({ color: 0xffd040, transparent: true, opacity: 0.8 }), 0, 0.3, 0, 32); mem.rotation.z = Math.PI / 2; LA.add(mem);
    W.saltA = [...Array(70)].map(() => { const m = W.sph(0.028, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x808080 }), 0, 0, 0); m.userData = { a: r() * 6.28, d: r() * 0.24, h: r(), ph: r() }; LA.add(m); return m; });
    W.piston = new THREE.Group(); LA.add(W.piston); W.piston.add(W.cyl(0.29, 0.29, 0.08, steel, 0.6, 0, 0, 32), W.cyl(0.04, 0.04, 1.2, steel, 0.6, 0.64, 0, 12));
    W.osF = W.flow([[-0.45, 0.3, 0.32], [0.45, 0.3, 0.32]], '#5ab8ff', 0.035, 2); LA.add(W.osF); W.roFA = W.flow([[0.45, 0.3, 0.32], [-0.45, 0.3, 0.32]], '#5ab8ff', 0.035, 2); LA.add(W.roFA); W.pushA = W.flow([[0.6, 2.9, 0.0], [0.6, 2.4, 0.0]], '#ff6a3a', 0.06, 2); LA.add(W.pushA);
    // lab B: membrane micro view (salty high-pressure side at -x, fresh side at +x)
    W.labB = new THREE.Group(); W.labB.position.set(...VB); W.add(W.labB); const LB = W.labB;
    const hc = document.createElement('canvas'); hc.width = hc.height = 64; const hx = hc.getContext('2d'); hx.fillStyle = '#e8d070'; hx.fillRect(0, 0, 64, 64); hx.globalCompositeOperation = 'destination-out'; hx.beginPath(); hx.arc(32, 32, 14, 0, 6.29); hx.fill(); const ht = new THREE.CanvasTexture(hc); ht.wrapS = ht.wrapT = THREE.RepeatWrapping; ht.repeat.set(7, 7);
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), new THREE.MeshStandardMaterial({ map: ht, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.6 })); sheet.rotation.y = Math.PI / 2; sheet.position.y = 1.5; LB.add(sheet);
    W.wMol = [...Array(40)].map(() => { const m = W.sph(0.07, new THREE.MeshStandardMaterial({ color: 0x4ab8ff, emissive: 0x1060c0, emissiveIntensity: 0.6, roughness: 0.3 }), 0, 0, 0); const k = Math.floor(r() * 49); m.userData = { y: 0.25 + 0.5 * Math.floor(k / 7) - 0.0, z: -1.5 + 0.5 * (k % 7), ph: r() }; LB.add(m); return m; });
    W.ions = [...Array(26)].map((_, i) => { const na = i % 2 === 0, m = W.sph(na ? 0.2 : 0.26, new THREE.MeshStandardMaterial({ color: na ? 0x9a5ad8 : 0x4ac86a, roughness: 0.35 }), 0, 0, 0); m.userData = { y: 0.2 + r() * 2.6, z: -1.6 + r() * 3.2, ph: r(), rad: na ? 0.2 : 0.26 }; LB.add(m); return m; });
    // lab C: membrane roll (spiral-wound element)
    W.labC = new THREE.Group(); W.labC.position.set(...VC); W.add(W.labC); const LC = W.labC;
    W.shells = [...Array(7)].map((_, i) => { const rr = 0.08 + i * 0.06, m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 2.6, 40, 1, true, 0, Math.PI * 1.5), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x3a78c8 : 0xf0d060, roughness: 0.5, side: THREE.DoubleSide })); m.rotation.z = Math.PI / 2; m.position.y = 1.5; LC.add(m); return m; });
    const core = W.cyl(0.05, 0.05, 2.9, new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.4 }), 0, 1.5, 0, 16); core.rotation.z = Math.PI / 2; LC.add(core);
    W.leaf = new THREE.Group(); LC.add(W.leaf); W.leaf.position.set(0, 1.5 + 0.44, 0); [0xf0d060, 0x3a78c8, 0xf0d060].forEach((c, i) => W.leaf.add(W.box(2.6, 0.012, 2.2, new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, side: THREE.DoubleSide }), 0, i * 0.03, 1.1, 0.002)));
  },
  update(W, C, t) {
    const { Wt, LS } = C, s = W.shot || {}, FY = 0.6;
    const fl = (f, on, sp) => { f.visible = on; f.userData.speed = sp; };
    // build-up
    const fOn = t > LS[3] - 0.3, hOn = t > LS[6] - 0.3, cut = !!s.cut; W.filt.forEach(g => g.visible = fOn); W.fFront.forEach(m => m.visible = fOn && !(t > LS[3] - 0.3 && t < LS[4]));
    W.hall.forEach(m => m.visible = hOn); W.hallCut.forEach(m => m.visible = hOn && !cut);
    W.vessels.visible = W.caps.visible = t > Wt('hundreds', 8) - 0.5; W.rem.forEach(m => m.visible = t > LS[11] - 0.3); W.chips.forEach(m => m.visible = t > LS[11] - 0.3);
    const iOn = t > Wt('pipe', 2) - 0.6; W.intake.visible = iOn; W.head.visible = W.screen.visible = iOn; W.outfall.visible = t > LS[10] - 0.3;
    // filters: mud settles on the top layer
    W.mud.forEach(m => { const u = m.userData, on = t > LS[3] - 0.3 && t < LS[4] + 0.5, f = cl(((t - LS[3]) * 0.25 + u.ph * 0.6)); m.visible = on; m.position.set(u.x, FY + 3.3 - f * 1.05, u.z); });
    W.filtF.forEach(f => fl(f, t > LS[3] && t < LS[4], 1));
    // fish dodge the screen
    W.fish.forEach(g => { const u = g.userData, a = t * u.sp + u.ph; g.visible = t > LS[2] - 0.3 && t < LS[3]; g.position.set(120 + Math.cos(a) * (u.rad + 1.5), hT(120) + u.y, Math.sin(a) * (u.rad + 1.5)); g.rotation.y = -a - Math.PI / 2 * 0; g.lookAt(120 + Math.cos(a + 0.1) * (u.rad + 1.5), hT(120) + u.y, Math.sin(a + 0.1) * (u.rad + 1.5)); g.rotateY(-Math.PI / 2); });
    fl(W.intakeF, t > Wt('pipe', 2) && t < LS[4], 3);
    // U-tube
    const os = sm(pr(t, Wt('osmosis', 5) - 1.5, LS[6])), ro = sm(pr(t, Wt('pushes', 6) + 0.2, Wt('pumps', 6) - 0.2));
    const hL = 1.5 - 0.45 * os + 0.85 * ro, hR = 1.5 + 0.45 * os - 0.85 * ro; W.colL.scale.y = hL; W.colL.position.y = 0.3 + hL / 2; W.colR.scale.y = hR; W.colR.position.y = 0.3 + hR / 2;
    W.piston.visible = t > LS[6] - 0.3; W.piston.position.y = 0.34 + hR; fl(W.osF, t > LS[5] + 0.5 && t < LS[6], 0.8); fl(W.roFA, t > Wt('pushes', 6) && t < LS[7], 0.8); fl(W.pushA, t > Wt('pushes', 6) - 0.3 && t < LS[7], 1);
    W.saltA.forEach(m => { const u = m.userData; const hh = 0.3 + hR * u.h; m.position.set(0.6 + Math.cos(u.a + t * 0.2) * u.d, u.h < 0.15 ? 0.3 + Math.sin(u.ph * 6 + t) * 0.15 : hh, Math.sin(u.a + t * 0.2) * u.d); if (u.h < 0.15) m.position.x = 0.15 + u.ph * 0.5; });
    // membrane micro
    W.wMol.forEach(m => { const u = m.userData, f = ((t * 0.3 + u.ph) % 1); m.position.set(-2.5 + f * 5, u.y + Math.sin(f * 9 + u.ph * 6) * 0.05 * Math.abs(f - 0.5) * 4, u.z); });
    W.ions.forEach(m => { const u = m.userData, f = ((t * 0.25 + u.ph) % 1), x = -2.6 + Math.abs(Math.sin(f * Math.PI)) * (2.6 - u.rad - 0.05); m.position.set(x, u.y, u.z); });
    // membrane roll wraps up
    const wrap = sm(pr(t, Wt('wraps', 8) - 0.3, Wt('rolls', 8) + 0.8)); W.leaf.scale.z = Math.max(0.02, 1 - wrap); W.leaf.visible = wrap < 0.98; W.shells.forEach((m, i) => m.visible = wrap > i / 7 * 0.9);
    // RO hall flows + pressure exchangers
    fl(W.roF.hp, t > Wt('pumps', 6) - 0.3 && t < LS[7] || (t > LS[9] && t < LS[10]), 2); fl(W.roF.brine, t > LS[9] - 0.2 && t < LS[10], 1.5); fl(W.roF.sw, t > LS[9] - 0.2 && t < LS[10], 1.5); fl(W.roF.fresh, t > Wt('hundreds', 8) && t < LS[9] || (t > LS[11] && t < LS[12]), 1.5);
    W.px.forEach((m, i) => m.rotation.y = t * 8 + i);
    // brine outfall plumes
    fl(W.outF, t > LS[10] && t < LS[11], 2.5); W.plumes.forEach(m => { const u = m.userData, f = ((t * 0.35 + u.ph) % 1); m.visible = t > Wt('outlets', 10) - 0.5 && t < LS[11]; m.position.set(u.x + u.dx * f * 1.6, u.y + f * 3.2, u.z + u.dz * f * 1.6); m.scale.setScalar(1 + f * 2.2); m.material.opacity = 0.35 * (1 - f); });
    fl(W.remF, t > LS[11] && t < LS[12], 1.2); fl(W.cityF, t > Wt('tastes', 11) - 0.5 && t < D_END(C), 2.5);
  },
  shots(C) {
    const { L, Wt } = C, sh = shotList(), D = C.DUR, FY = 0.6;
    sh(0, L(1), { cam: [60, 28, 62], cam2: [54, 25, 56], look: [-45, 8, -5], fov: 54, shadow: 80, focus: [-30, 5, 0] });
    sh(L(1), L(2), { cam: [-1.78, 0.74, 30.28], cam2: [-1.8, 0.73, 30.24], look: [-2, 0.68, 30], fov: 44, shadow: 1.5, focus: [-2, 0.68, 30] });
    sh(L(2), L(3), { cam: [106, -9.5, 14], cam2: [108, -9, 12], look: [120, -11.5, 0], fov: 52, shadow: 20, focus: [120, -11, 0], xray: true });
    sh(L(3), L(4), { cam: [-38.5, 5.6, 27], cam2: [-38, 5.0, 24.5], look: [-38.5, 1.8, 10], fov: 50, shadow: 20, focus: [-39, 2, 11] });
    sh(L(4), Wt('pumps', 6) - 0.2, { cam: [VA[0] + 0.2, 1.5, VA[2] + 4.6], cam2: [VA[0] + 0.1, 1.45, VA[2] + 4.2], look: [VA[0], 1.25, VA[2]], fov: 46, shadow: 4, focus: [VA[0], 1.2, VA[2]], xray: true });
    sh(Wt('pumps', 6) - 0.2, L(7), { cam: [-31, 3.2, 1.5], cam2: [-32, 3.0, 0.5], look: [-38.5, 0.9, -10.5], fov: 52, shadow: 14, focus: [-38.5, 1, -10.5], cut: true });
    sh(L(7), L(8), { cam: [VB[0] - 1.6, 1.9, VB[2] + 4.4], cam2: [VB[0] - 1.2, 1.7, VB[2] + 3.9], look: [VB[0], 1.4, VB[2]], fov: 50, shadow: 5, focus: [VB[0], 1.4, VB[2]], xray: true });
    sh(L(8), Wt('hundreds', 8) - 0.3, { cam: [VC[0] + 2.2, 2.6, VC[2] + 4.2], cam2: [VC[0] + 1.8, 2.4, VC[2] + 3.6], look: [VC[0], 1.6, VC[2] + 0.5], fov: 48, shadow: 5, focus: [VC[0], 1.5, VC[2] + 0.5], xray: true });
    sh(Wt('hundreds', 8) - 0.3, L(9), { cam: [-19, 4.5, 2.5], cam2: [-20, 4.0, 1.5], look: [-27, 1.8, -10.5], fov: 54, shadow: 16, focus: [-26, 2, -8], cut: true });
    sh(L(9), L(10), { cam: [-31.5, 3.2, -14.5], cam2: [-32.2, 2.9, -15.2], look: [-35.4, 1.3, -17.6], fov: 50, shadow: 8, focus: [-35.2, 1.2, -17.6], cut: true });
    sh(L(10), L(11), { cam: [62, -6.5, -16], cam2: [64, -6.0, -18], look: [74, -9.5, -28.5], fov: 54, shadow: 20, focus: [72, -9, -28], xray: true });
    sh(L(11), L(12), { cam: [0, 7, 4], cam2: [-1, 7.5, 6], look: [-14, 2.5, -10], fov: 54, shadow: 25, focus: [-10, 2, -10] });
    sh(L(12), D + 1, { cam: [1.5, 2.3, 31], cam2: [3, 3.4, 34], look: [-30, 3, -6], fov: 54, shadow: 60, focus: [-2.5, 1.2, 26.5], robot: { at: [-2.5, FY, 26.5], ry: 0.75, anim: 'Idle', seq: [[0.3, 'Wave']] } });
    return sh.list;
  },
  labels: [['drink', 0, 'NOT SAFE TO DRINK', 'p'], ['salt', 1, 'SEAWATER = SALTY', 'p'], ['pipe', 2, 'INTAKE FAR OUT AT SEA', 'n'], ['screen', 2, 'SCREEN KEEPS FISH OUT', 'ok'], ['sand', 3, 'SAND FILTERS', 'n'], ['salt', 4, 'HOW TO REMOVE SALT?', 'p'],
    ['osmosis', 5, 'OSMOSIS', 'n'], ['pushes', 6, 'PUSH BACK HARDER', 'n'], ['pumps', 6, 'HIGH-PRESSURE PUMPS', 'n'], ['molecules', 7, 'ONLY WATER GETS THROUGH', 'ok'], ['rolls', 8, 'MEMBRANE ROLLS', 'n'], ['hundreds', 8, 'HUNDREDS OF TUBES', 'n'],
    ['pressure', 9, 'PRESSURE RECOVERED', 'ok'], ['outlets', 10, 'BRINE DIFFUSER', 'n'], ['minerals', 11, 'MINERALS ADDED', 'ok'], ['desalination', 12, 'DESALINATION PLANT', 'ok']],
  pins: [],
}, AS);
function D_END(C) { return C.DUR + 1; }
