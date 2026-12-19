// library/worlds.js — configurable What-If worlds for plan-driven reels.
// A world: WORLDS[name](T, opts) -> { stage, update(t, ev, info), anchors:{name: Object3D|[x,y,z]}, focus:[x,y,z], dist, height }
// ev(name) returns 0..1 progress of a plan event (eased), so worlds animate on the narrator's words.
import * as W from '/engine/world3d.js';
import * as P from '/library/props.js';
import { rng, clamp, lerp, ease, E } from '/engine/core.js';
const THREE = W.THREE;

// ---------- props from a plan list ----------
const BUILD = {
  person: (o) => P.person(o), astronaut: (o) => P.astronaut(o), robot: (o) => P.robot(o), car: (o) => P.car(o), truck: (o) => P.car({ ...o, truck: true }), taxi: (o) => P.car({ ...o, taxi: true, color: '#f5c518' }),
  house: (o) => P.house(o), tree: (o) => P.tree(o), pine: (o) => P.pine(o), flock: (o) => P.flock(o), fish: (o) => P.fishSchool(o), jelly: (o) => P.jellyfish(o), coral: (o) => P.coral(o), boat: (o) => P.boat(o),
  tower: (o) => P.powerTower(o), rocket: (o) => P.rocket(o), dome: (o) => P.dome(o), bed: (o) => P.bed(o), desk: (o) => P.desk(o), shelf: (o) => P.shelf(o), heart: (o) => P.heart(o), salt: (o) => P.saltShaker(o),
  compass: (o) => P.compass(o), bear: (o) => P.bear(o), seal: (o) => P.seal(o), dolphin: (o) => P.dolphin(o), pod: (o) => P.pod(o), conveyor: (o) => P.conveyor(o), arm: (o) => P.robotArm(o), calendar: (o) => P.calendar(o), cards: (o) => P.cards(o),
  bubble: (o) => P.bubble(o.text || '?', o), tag: (o) => P.priceTag(o.text || '$', o), label: (o) => W.label3D(o.text || '', o), earth: (o) => W.earth(o), moon: (o) => W.moon(o), planet: (o) => W.planet(o),
  table: (o) => { const g = new THREE.Group(); const m = W.THREE && new THREE.MeshStandardMaterial({ color: o.color || '#2e7d4f', roughness: 0.9 }); const top = new THREE.Mesh(new THREE.CylinderGeometry(o.r || 2.2, o.r || 2.2, 0.12, 32), m); top.position.y = 1; top.receiveShadow = true; g.add(top); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 1, 12), new THREE.MeshStandardMaterial({ color: '#4a3424' })); leg.position.y = 0.5; g.add(leg); return g; },
  box: (o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...(o.size || [1, 1, 1])), new THREE.MeshStandardMaterial({ color: o.color || '#888', roughness: 0.8, emissive: o.emissive || '#000', emissiveIntensity: o.ei ?? 0.6 })); m.position.y = (o.size || [1, 1, 1])[1] / 2; m.castShadow = m.receiveShadow = true; return m; },
  glow: (o) => W.glow(o.color || '#ffcf8a', o.size || 2, o.opacity ?? 0.8),
  fire: (o) => W.fire(o), smoke: (o) => W.smoke(o),
  sun: (o) => W.sun({ r: o.r || 3, color: o.color }),
  cyclone: (o) => { const n = o.count || 9000, R = o.r || 20, eye = o.eye || 2.2; const pos = new Float32Array(n * 3); const r = rng(o.seed || 3);
    for (let i = 0; i < n; i++) { const arm = i % 4; const u = Math.pow(r(), 0.7); const rad = eye + u * (R - eye); const a = arm / 4 * Math.PI * 2 + Math.log(rad / eye + 1) * 2.6 + (r() - 0.5) * 0.9; pos[i * 3] = Math.cos(a) * rad; pos[i * 3 + 1] = (r() - 0.5) * 1.2 * (1 - u * 0.5); pos[i * 3 + 2] = Math.sin(a) * rad; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: o.color || '#f4f8ff', map: W.softTex(), size: (o.size || 0.9) * 1.8, transparent: true, opacity: o.opacity ?? 0.55, depthWrite: false, fog: false }));
    const g = new THREE.Group(); g.add(pts); g.update = (t) => { pts.rotation.y = -t * (o.spin || 0.25); }; return g; },
  hemi: (o) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(o.r || 1.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: o.color || '#d0404a', roughness: 0.45, emissive: o.emissive || '#3a0a10', emissiveIntensity: 0.7 })); m.scale.y = o.sy ?? 0.55; m.castShadow = true; g.add(m); return g; },
  hubble: (o) => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#e8ecf4', metalness: 0.3, roughness: 0.35, emissive: '#5a6070' }); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 3.2, 24), m); body.rotation.z = Math.PI / 2; g.add(body);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 24), new THREE.MeshStandardMaterial({ color: '#888', emissive: '#333' })); cap.rotation.z = Math.PI / 2; cap.position.x = 1.62; g.add(cap);
    const pm = new THREE.MeshStandardMaterial({ color: '#2a4a9a', metalness: 0.5, roughness: 0.4, emissive: '#0a1a4a' }); for (const z of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 2.2), pm); p.position.set(-0.3, 0, z); g.add(p); } return g; },

  giraffe: (o) => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#e0a948', roughness: 0.8 }), d = new THREE.MeshStandardMaterial({ color: '#7a4a1e' }); const B = (w, h, dd, mm, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), mm); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
    B(0.9, 0.7, 1.8, m, 0, 2.1, 0); for (const x of [-0.3, 0.3]) for (const z of [-0.7, 0.7]) B(0.16, 1.8, 0.16, m, x, 0.9, z); const n = B(0.28, 2.0, 0.28, m, 0, 3.2, 0.95); n.rotation.x = 0.35; B(0.36, 0.36, 0.7, m, 0, 4.25, 1.45);
    const r = rng(o.seed || 2); for (let k = 0; k < 10; k++) B(0.2, 0.2, 0.02, d, (r() - 0.5) * 0.6, 1.9 + r() * 0.4, (r() > 0.5 ? 0.91 : -0.91) * 0 + (r() - 0.5) * 1.4).position.x = 0.46; g.update = (t) => { n.rotation.x = 0.35 + Math.sin(t * 0.8 + (o.seed || 0)) * 0.05; }; return g; },
  hippo: (o) => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#7a6a7e', roughness: 0.7 }); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m); b.scale.set(1.0, 0.75, 1.6); b.position.y = 0.9; g.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.7, 1.0), m); h.position.set(0, 1.1, 1.7); g.add(h); for (const x of [-0.5, 0.5]) for (const z of [-0.8, 0.8]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 10), m); l.position.set(x, 0.3, z); g.add(l); } g.traverse(c => c.isMesh && (c.castShadow = true)); return g; },
  tent: (o) => { const m = new THREE.Mesh(new THREE.ConeGeometry(o.r || 1.4, o.h || 1.6, 4), new THREE.MeshStandardMaterial({ color: o.color || '#ff8a1a', roughness: 0.6 })); m.position.y = (o.h || 1.6) / 2; m.rotation.y = Math.PI / 4; m.castShadow = true; const g = new THREE.Group(); g.add(m); return g; },
  flag: (o) => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), new THREE.MeshStandardMaterial({ color: '#dddddd' })); p.position.y = 1.2; g.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6, 10, 1), new THREE.MeshStandardMaterial({ color: o.color || '#e74c3c', side: THREE.DoubleSide })); f.position.set(0.52, 2.1, 0); g.add(f); g.update = (t) => { const a = f.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 5 + t * 8) * 0.06 * (a.getX(i) + 0.5)); a.needsUpdate = true; }; return g; },
  apple: (o) => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), new THREE.MeshStandardMaterial({ color: o.color || '#d62828', roughness: 0.4 })); a.position.y = 0.22; g.add(a); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 6), new THREE.MeshStandardMaterial({ color: '#5a3a1a' })); st.position.y = 0.47; g.add(st); return g; },
  shower: (o) => { const m = W.precip({ type: 'rain', count: o.count || 700, area: o.area || 1.1, height: o.h || 2.3, wind: 0, seed: 4 }); m.material.size = 0.09; m.material.color.set('#9fd8ff'); m.material.opacity = 0.95; return m; },
  burger: (o) => { const g = new THREE.Group(); const S = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }); const cy = (r, h, c, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), S(c)); m.position.y = y; m.castShadow = true; g.add(m); };
    cy(0.5, 0.16, '#d99a52', 0.08); cy(0.53, 0.14, '#4a2a14', 0.23); const ch = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.95), S('#ffc23a')); ch.position.y = 0.32; ch.rotation.y = 0.6; g.add(ch); cy(0.56, 0.05, '#5fbf3a', 0.36);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.52, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), S('#e0a458')); top.position.y = 0.38; top.scale.y = 0.75; top.castShadow = true; g.add(top); return g; },
  fries: (o) => { const g = new THREE.Group(); const box = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 4), new THREE.MeshStandardMaterial({ color: '#d62828' })); box.rotation.y = Math.PI / 4; box.position.y = 0.27; g.add(box); const fm = new THREE.MeshStandardMaterial({ color: '#ffd24a' }); const r = rng(3);
    for (let k = 0; k < 14; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.06), fm); f.position.set((r() - 0.5) * 0.3, 0.6, (r() - 0.5) * 0.3); f.rotation.z = (r() - 0.5) * 0.4; g.add(f); } return g; },
  cup: (o) => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.8, 20), new THREE.MeshStandardMaterial({ color: o.color || '#c0392b' })); c.position.y = 0.4; g.add(c); const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 20), new THREE.MeshStandardMaterial({ color: '#eeeeee' })); lid.position.y = 0.82; g.add(lid); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), new THREE.MeshStandardMaterial({ color: '#ffffff' })); st.position.set(0.08, 1.05, 0); st.rotation.z = 0.2; g.add(st); return g; },
  cat: (o) => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: o.color || '#e08a3a', roughness: 0.75 }), w = new THREE.MeshStandardMaterial({ color: '#fff3e0', roughness: 0.8 }), k = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.3 }), pk = new THREE.MeshStandardMaterial({ color: '#ff9ab0' });
    const S = (r, mm, x, y, z, sx = 1, sy = 1, sz = 1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mm); b.position.set(x, y, z); b.scale.set(sx, sy, sz); b.castShadow = true; g.add(b); return b; };
    const body = S(0.5, m, 0, 0.45, 0, 0.9, 0.75, 1.35); const belly = S(0.36, w, 0, 0.36, 0.25, 0.9, 0.7, 1.1); const head = new THREE.Group(); head.position.set(0, 0.85, 0.62); g.add(head);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), m); hd.castShadow = true; head.add(hd); const mz = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), w); mz.position.set(0, -0.08, 0.27); mz.scale.set(1.3, 0.8, 0.8); head.add(mz);
    for (const x of [-0.18, 0.18]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), m); e.position.set(x, 0.3, 0); e.rotation.z = -x * 1.4; head.add(e); const ie = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), pk); ie.position.set(x, 0.29, 0.04); ie.rotation.z = -x * 1.4; head.add(ie);
      const ey = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshStandardMaterial({ color: '#7acf3a', emissive: '#2a5a10', emissiveIntensity: 0.6 })); ey.position.set(x * 0.65, 0.04, 0.29); ey.scale.y = o.sleepy ? 0.25 : 1; head.add(ey); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), k); pu.position.set(x * 0.65, 0.04, 0.34); pu.scale.y = o.sleepy ? 0.3 : 1.6; head.add(pu); }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), pk); nose.position.set(0, -0.03, 0.4); head.add(nose);
    for (const x of [-0.25, 0.25]) for (const z of [-0.42, 0.4]) S(0.12, m, x, 0.1, z, 1, 0.9, 1.2);
    const tail = new THREE.Group(); tail.position.set(0, 0.6, -0.6); g.add(tail); for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), m); b.position.set(0, i * 0.1, -Math.sin(i * 0.25) * 0.2); tail.add(b); }
    g.update = (t) => { const pr = o.purr ? Math.sin(t * 2 * Math.PI * 1.1) * 0.03 : Math.sin(t * 2) * 0.015; body.scale.y = 0.75 * (1 + pr); belly.scale.y = 0.7 * (1 + pr); tail.rotation.z = Math.sin(t * 1.4) * 0.35; head.rotation.z = Math.sin(t * 0.7) * 0.06; if (o.purr) head.position.y = 0.85 + Math.sin(t * 60) * 0.004; }; return g; },
  bee: (o) => { const g = new THREE.Group(); const y = new THREE.MeshStandardMaterial({ color: '#ffc21a', roughness: 0.5, emissive: '#5a3a00', emissiveIntensity: 0.4 }), k = new THREE.MeshStandardMaterial({ color: '#1a1410', roughness: 0.6 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), y); b.scale.set(0.85, 0.85, 1.3); g.add(b); for (const z of [-0.18, 0.0, 0.18]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 24), k); r.rotation.x = Math.PI / 2; r.position.z = z - 0.04; r.scale.set(1 - Math.abs(z) * 0.9, 1, 1 - Math.abs(z) * 0.9); g.add(r); }
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), k); h.position.z = 0.42; g.add(h); for (const x of [-0.09, 0.09]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.2 })); e.position.set(x, 0.05, 0.54); g.add(e); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.25, 6), k); a.position.set(x, 0.2, 0.52); a.rotation.x = 0.5; g.add(a); }
    const st = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), k); st.rotation.x = -Math.PI / 2; st.position.z = -0.44; g.add(st);
    const wm = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }); const W2 = []; for (const x of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), wm); w.scale.set(1, 0.55, 1); w.rotation.x = -Math.PI / 2; const p = new THREE.Group(); p.position.set(x * 0.12, 0.22, 0.05); w.position.x = x * 0.26; p.add(w); g.add(p); W2.push([p, x]); }
    g.traverse(c => c.isMesh && (c.castShadow = true)); g.update = (t) => { const f = Math.sin(t * (o.flap || 60)) * 0.6; W2.forEach(([p, x]) => p.rotation.z = x * (0.3 + f)); g.position.y += 0; }; return g; },
  flower: (o) => { const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, o.h || 1.2, 8), new THREE.MeshStandardMaterial({ color: '#3a9a3a' })); st.position.y = (o.h || 1.2) / 2; g.add(st); const top = new THREE.Group(); top.position.y = o.h || 1.2; top.rotation.x = 0.5; g.add(top);
    const pm = new THREE.MeshStandardMaterial({ color: o.color || '#ff6aa8', roughness: 0.6, emissive: o.color || '#ff6aa8', emissiveIntensity: 0.15 }); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), pm); p.scale.set(1, 0.3, 0.55); p.position.set(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2); p.rotation.y = -a; top.add(p); }
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: '#ffc21a', emissive: '#7a4a00', emissiveIntensity: 0.5 })); c.position.y = 0.04; c.scale.y = 0.6; top.add(c); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), st.material); lf.scale.set(1, 0.15, 0.45); lf.position.set(0.14, (o.h || 1.2) * 0.4, 0); lf.rotation.z = 0.5; g.add(lf);
    g.traverse(m => m.isMesh && (m.castShadow = true)); g.update = (t) => { top.rotation.z = Math.sin(t * 1.2 + (o.seed || 0)) * 0.08; }; return g; },
  firefly: (o) => { const g = new THREE.Group(); const k = new THREE.MeshStandardMaterial({ color: '#2a2018', roughness: 0.5 }), r = new THREE.MeshStandardMaterial({ color: '#d0402a', roughness: 0.5 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), k); b.scale.set(0.8, 0.6, 1.5); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), r); h.position.z = 0.32; g.add(h);
    const lm = new THREE.MeshStandardMaterial({ color: '#d8ff6a', emissive: o.color || '#b8ff3a', emissiveIntensity: 1 }); const tl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), lm); tl.position.z = -0.3; tl.scale.set(1, 0.8, 1.2); g.add(tl); const gl = W.glow(o.color || '#c8ff4a', o.glow || 1.4, 0.9); gl.position.z = -0.32; g.add(gl);
    const wm = new THREE.MeshStandardMaterial({ color: '#c8c0a8', transparent: true, opacity: 0.45, side: THREE.DoubleSide }); const ws = []; for (const x of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), wm); w.scale.set(0.5, 1, 1); w.rotation.x = -Math.PI / 2; const p = new THREE.Group(); p.position.set(x * 0.08, 0.12, 0.05); w.position.x = x * 0.12; p.add(w); g.add(p); ws.push([p, x]); }
    g.update = (t) => { const ph = ((t * (o.rate || 0.7) + (o.phase || 0)) % 1); const pat = o.pattern || 1; let v = 0; for (let i = 0; i < pat; i++) { const c = 0.12 + i * 0.16; v = Math.max(v, Math.exp(-Math.pow((ph - c) / 0.04, 2))); } if (o.steady) v = 1; lm.emissiveIntensity = 0.15 + 1.6 * v; gl.material.opacity = 0.05 + 0.9 * v; gl.scale.setScalar((o.glow || 1.4) * (0.6 + 0.4 * v)); ws.forEach(([p, x]) => p.rotation.z = x * (0.4 + Math.sin(t * 40) * 0.5)); }; return g; },
  hand: (o) => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: o.color || '#e0a888', roughness: 0.7 }), d = new THREE.MeshStandardMaterial({ color: '#a06850', roughness: 0.9 }); const palm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 0.3), m); palm.position.y = 0.5; g.add(palm);
    const F = [[-0.33, 0.62], [-0.11, 0.72], [0.11, 0.68], [0.33, 0.55]]; F.forEach(([x, L]) => { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, L, 6, 12), m); f.position.set(x, 1.0 + L / 2 + 0.05, 0); g.add(f); if (o.wrinkle) for (let k = 0; k < 5; k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.014, 0.02), d); w.position.set(x + (k % 2 ? 0.01 : -0.01), 1.0 + L + 0.02 - k * 0.07, 0.1); w.rotation.z = (k % 2 ? 0.15 : -0.15); g.add(w); } });
    const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.45, 6, 12), m); th.position.set(0.55, 0.55, 0.05); th.rotation.z = -0.7; g.add(th); g.traverse(c => c.isMesh && (c.castShadow = true)); return g; },
  comb: (o) => { const g = new THREE.Group(); const R = o.r || 0.32, cols = o.cols || 7, rows = o.rows || 6; const wax = new THREE.MeshStandardMaterial({ color: '#d8a030', roughness: 0.5, emissive: '#5a3a00', emissiveIntensity: 0.3 }); const hon = new THREE.MeshStandardMaterial({ color: '#ffb020', roughness: 0.15, emissive: '#c06000', emissiveIntensity: 0.6, transparent: true, opacity: 0.92 }); const cap = new THREE.MeshStandardMaterial({ color: '#f4e0a0', roughness: 0.8 });
    const r = rng(o.seed || 3); for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = (i - (cols - 1) / 2) * R * 1.75, y = (j - (rows - 1) / 2) * R * 2.02 + (i % 2) * R * 1.01; const c = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.3, 6, 1, true), wax); c.rotation.x = Math.PI / 2; c.rotation.y = Math.PI / 6; c.position.set(x, y, 0); g.add(c); const back = new THREE.Mesh(new THREE.CircleGeometry(R * 0.95, 6), wax); back.position.set(x, y, -0.14); g.add(back);
      const fill = o.fill ?? 0.7; if (r() < fill) { const h = new THREE.Mesh(new THREE.CircleGeometry(R * 0.88, 6), o.capped ? cap : hon); h.position.set(x, y, o.capped ? 0.15 : 0.05); h.rotation.z = Math.PI / 6; g.add(h); } }
    g.position.y = o.y0 ?? 0; return g; },
  bolt: (o) => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: o.color || '#bfe0ff', emissiveIntensity: 2.5 }); const r = rng(o.seed || 5); let x = 0, y = o.h || 12; const segs = o.segs || 12; const dy = y / segs;
    const seg = (x0, y0, x1, y1, w) => { const L = Math.hypot(x1 - x0, y1 - y0); const b = new THREE.Mesh(new THREE.BoxGeometry(w, L, w), m); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); b.rotation.z = Math.atan2(x0 - x1, y1 - y0); g.add(b); };
    for (let i = 0; i < segs; i++) { const nx = x + (r() - 0.5) * dy * 1.4, ny = y - dy; seg(x, y, nx, ny, o.w || 0.18); if (r() < 0.3) { let bx = nx, by = ny; for (let k = 0; k < 3; k++) { const cx = bx + (r() - 0.3) * dy, cy = by - dy * 0.7; seg(bx, by, cx, cy, (o.w || 0.18) * 0.5); bx = cx; by = cy; } } x = nx; y = ny; }
    const gl = W.glow(o.color || '#bfe0ff', (o.h || 12) * 0.9, 0.35); gl.position.y = (o.h || 12) / 2; g.add(gl); g.update = (t) => { const f = 0.6 + 0.4 * Math.abs(Math.sin(t * 37)); m.emissiveIntensity = 2.5 * f; }; return g; },
  chair: (o) => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: o.color || '#2a2e36', roughness: 0.7 }); const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.7), m); seat.position.y = 0.45; const back = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.08), m); back.position.set(0, 0.85, -0.33); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), m); leg.position.y = 0.22; g.add(seat, back, leg); g.traverse(c => { if (c.isMesh) c.castShadow = true; }); return g; },
};
function placeProps(st, list = [], anchors) {
  const items = [];
  for (const p of list) {
    const r = rng(p.seed || 7); const n = p.rep ? p.rep.n : p.row ? p.row.n : 1;
    for (let i = 0; i < n; i++) {
      const o = { ...(p.kid ? { kid: true } : {}), ...(p.female ? { female: true } : {}), ...(p.o || {}), seed: (p.o?.seed ?? 0) + i + (p.seed || 0) };
      const obj = BUILD[p.type]?.(o); if (!obj) { console.log('unknown prop', p.type); continue; }
      let [x, y, z] = p.pos || [p.at?.[0] || 0, p.y || 0, p.at?.[1] || 0];
      if (p.rep) { const [aw, ad] = p.rep.area || [20, 20]; x += (r() - 0.5) * aw; z += (r() - 0.5) * ad; }
      if (p.row) { x += (i - (n - 1) / 2) * (p.row.dx || 0); z += (i - (n - 1) / 2) * (p.row.dz || 0); }
      obj.position.set(x, y, z); if (p.ry != null) obj.rotation.y = p.ry + (p.rep && p.jitter !== false ? (r() - 0.5) * (p.rj ?? 1.2) : 0); if (p.rx != null) obj.rotation.x = p.rx; if (p.rz != null) obj.rotation.z = p.rz;
      if (p.s && !obj.isSprite) obj.scale.multiplyScalar(p.s);
      st.add(obj); const it = { p, obj, i, base: new THREE.Vector3(x, y, z), bs: obj.scale.clone(), phase: r() * 6.28, rnd: r() }; items.push(it);
      if (p.name && i === 0) anchors[p.name] = obj;
    }
  }
  return items;
}
// animate placed props: p.anim (static update flags), p.ev ({flag: 'eventName'} -> 0..1), p.drive [vx,vz] + p.wrap, p.show/p.hide event, p.bob, p.spinY
function animProps(items, t, ev) {
  for (const it of items) {
    const { p, obj } = it; const tt = t + it.phase * (p.sync ? 0 : 1);
    if (p.drive) { const w = p.wrap || 60; const dx = p.drive[0] * t, dz = p.drive[1] * t; obj.position.x = p.drive[0] ? ((it.base.x + dx + w / 2) % w + w) % w - w / 2 : it.base.x; obj.position.z = p.drive[1] ? ((it.base.z + dz + w / 2) % w + w) % w - w / 2 : it.base.z; }
    if (p.bob) obj.position.y = it.base.y + Math.sin(tt * 1.5) * p.bob;
    if (p.spinY) obj.rotation.y = (p.ry || 0) + t * p.spinY;
    const u = { ...(p.anim || {}) }; if (p.ev) for (const k in p.ev) { const v = p.ev[k]; u[k] = typeof v === 'string' ? ev(v) : v; }
    if (p.jumpEv) { const k = ev(p.jumpEv); u.jump = k > 0 ? Math.max(0, Math.sin(Math.min(1, k) * Math.PI)) * (p.jumpH || 1.5) : 0; }
    if (obj.update) obj.update(tt, u);
    let vis = 1; if (p.show) vis *= ev(p.show) > (p.rnd ? it.rnd : 0.001) ? 1 : 0; if (p.hide) vis *= ev(p.hide) > (p.rnd ? it.rnd : 0.999) ? 0 : 1;
    if (p.show && p.pop && !p.rnd) { const k = ev(p.show); obj.scale.copy(it.bs).multiplyScalar(Math.max(0.001, ease.outBack(clamp(k * 1.2)))); }
    if (p.call) for (const m in p.call) if (obj[m]) { const v = p.call[m]; obj[m](typeof v === 'string' ? ev(v) : Array.isArray(v) ? lerp(v[1], v[2], ev(v[0])) : v); }
    if (p.twinkle && obj.material) { const b = p.o?.opacity ?? 0.8; obj.material.opacity = b * (0.25 + 0.75 * Math.abs(Math.sin(t * p.twinkle * (0.7 + it.rnd) + it.rnd * 40))); }
    if (p.move) { const k = ev(p.move[0]); obj.position.set(it.base.x + p.move[1][0] * k, it.base.y + (p.move[1][1] || 0) * k, it.base.z + (p.move[1][2] || 0) * k); }
    obj.visible = !!vis;
    if (p.grow) { const k = ev(p.grow[0]); obj.scale.copy(it.bs).multiplyScalar(lerp(1, p.grow[1], k)); }
    if (p.sink) obj.position.y = it.base.y - ev(p.sink) * (p.sinkBy || 3);
  }
}

// ---------- SPACE: Earth (field lines, solar wind, aurora, satellites, growth), Mars, Moon, ships ----------
function fieldLines(r, color = '#5ad1ff') { const g = new THREE.Group(); const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; for (const L of [1.9, 2.8, 4.0]) { const pts = []; for (let i = 0; i <= 80; i++) { const th = 0.12 + i / 80 * (Math.PI - 0.24); const rr = r * L * Math.sin(th) ** 2; const sq = Math.cos(a) > 0 ? 1.0 : 1.0 + 0.8 * -Math.cos(a); pts.push(new THREE.Vector3(Math.cos(a) * rr * (Math.cos(a) > 0 ? 0.75 : sq), r * L * Math.sin(th) ** 2 * Math.cos(th) * 1.2, Math.sin(a) * rr)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m)); } }
  g.mat = m; return g; }
function solarWind(o = {}) { const n = o.count || 1400, r = rng(4); const pos = new Float32Array(n * 3); const base = [...Array(n)].map(() => [r(), (r() - 0.5) * 2, (r() - 0.5) * 2, r()]); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color: o.color || '#ffcf7a', size: o.size || 0.07, map: W.softTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 })); m.frustumCulled = false;
  m.update = (t, u = {}) => { const shield = u.shield ?? 1, R = o.r || 2, L = o.len || 24; base.forEach((b, i) => { let x = -L / 2 + ((b[0] * L + t * (o.speed || 6)) % L); let y = b[1] * (o.w || 5), z = b[2] * (o.w || 5); const d = Math.hypot(y, z); const bow = R * 2.6; if (shield > 0.01 && x > -bow - 2 && d < bow * 1.3) { const push = shield * clamp(1 - (x + bow) / (bow * 2.5 + 2)) * 0; const ang = Math.atan2(z, y); const need = bow * 1.3 * shield; if (d < need && x > -bow) { const k = clamp((x + bow) / 2); const nd = lerp(d, need, k * shield); y = Math.cos(ang) * nd; z = Math.sin(ang) * nd; } } pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; }); geo.attributes.position.needsUpdate = true; };
  return m; }
let _curtain = null; const curtainTex = () => (_curtain ||= (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); for (let x = 0; x < 256; x++) { const a = 0.35 + 0.65 * Math.abs(Math.sin(x * 0.13) * Math.sin(x * 0.041 + 1)); const gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.25, `rgba(255,255,255,${a * 0.7})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, 0, 1, 128); } const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t; })());
function auroraRing(r, color = '#4dff9a') { const g = new THREE.Group(); for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.38, r * 0.4, r * 0.12, 64, 1, true), new THREE.MeshBasicMaterial({ color, map: curtainTex(), transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); m.position.y = s * r * 0.93; if (s < 0) m.rotation.x = Math.PI; g.add(m); } return g; }
function satellites(n, R, seed = 3) { const g = new THREE.Group(), r = rng(seed); const body = new THREE.MeshStandardMaterial({ color: '#d8d8d8', metalness: 0.7, roughness: 0.3 }), pan = new THREE.MeshStandardMaterial({ color: '#2a4a9a', metalness: 0.5, roughness: 0.3, emissive: '#0a1a4a' }); g.items = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Group(); s.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.09), body)); const pl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.005, 0.07), pan); s.add(pl); const pivot = new THREE.Group(); pivot.rotation.set(r() * Math.PI, r() * Math.PI, 0); pivot.add(s); s.position.x = R * (1.15 + r() * 0.45); g.add(pivot); g.items.push({ pivot, s, sp: 0.25 + r() * 0.3, ph: r() * 6 }); }
  g.update = (t, u = {}) => g.items.forEach(it => { it.pivot.rotation.y = it.ph + t * it.sp; it.s.rotation.y = -it.pivot.rotation.y; const h = u.hit || 0; it.s.children.forEach(c => { if (c.material.emissive) c.material.emissiveIntensity = h > 0 ? 0.5 + Math.abs(Math.sin(t * 30 + it.ph)) * 3 * h : 0; }); });
  return g; }
function ship(o = {}) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#dfe4ea', metalness: 0.6, roughness: 0.35 }); const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 4, 20), m); hull.rotation.z = Math.PI / 2; g.add(hull); const nose = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 20), m); nose.rotation.z = -Math.PI / 2; nose.position.x = 2.6; g.add(nose);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.12, 10, 40), m); ring.rotation.y = Math.PI / 2; ring.position.x = -0.5; g.add(ring); const pan = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 3.4), new THREE.MeshStandardMaterial({ color: '#2a4a9a', metalness: 0.5, emissive: '#0a1a4a' })); pan.position.x = -1.4; g.add(pan);
  const eng = W.glow('#7ac8ff', 1.4, 0.9); eng.position.x = -2.3; g.add(eng); const win = new THREE.MeshBasicMaterial({ color: '#ffd89a' }); for (let k = 0; k < 4; k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.02), win); w.position.set(-1 + k * 0.6, 0.15, 0.5); g.add(w); } return g; }

export const WORLDS = {
  space(T, o = {}) {
    const st = W.spaceStage({ sunDir: o.sunDir || [-1, 0.25, 0.55] }); const anchors = {}; const R = o.r || 2;
    let earth = null, field = null, wind = null, aur = null, sats = null, mars = null, moon = null, ghost = null, sun = null, shp = null;
    if (o.earth !== false) { earth = st.add(W.earth({ r: R, sunDir: st.sunDir, phase: o.phase ?? 2.0, ...(o.earthOpts || {}) })); anchors.earth = earth; }
    if (o.sun) { sun = st.add(W.sun({ r: o.sunR || 6, color: o.sunColor })); sun.core.material.color.set('#fff2d0'); sun.children.slice(1).forEach((h, i) => { h.material.opacity *= [0.45, 0.35, 0.0][i] ?? 0; h.visible = i < 2; }); if (o.sunAt) sun.position.set(...o.sunAt); else sun.position.copy(st.sunDir.clone().multiplyScalar(300)); anchors.sun = sun; }
    if (o.field) { field = st.add(fieldLines(R, o.fieldColor)); anchors.field = field; }
    if (o.wind) { wind = st.add(solarWind({ r: R, ...(o.windOpts || {}) })); wind.rotation.y = Math.atan2(st.sunDir.z, -st.sunDir.x) * 0; wind.lookAt?.(0, 0, 0); }
    if (o.aurora) { aur = st.add(auroraRing(R)); if (earth) aur.rotation.z = earth.rotation.z; }
    if (o.sats) { sats = st.add(satellites(o.sats, R)); anchors.sat = sats.items[0].s; }
    if (o.mars) { mars = st.add(W.planet({ type: 'mars', r: o.marsR || R, atmosphere: '#d88a5a', sunDir: st.sunDir })); mars.position.set(...(o.marsAt || [0, 0, 0])); anchors.mars = mars; }
    if (o.moon) { moon = st.add(W.moon({ r: o.moonR || R * 0.27 })); moon.position.set(...(o.moonAt || [R * 2.2, R * 0.6, R * 1.2])); anchors.moon = moon; }
    if (o.ghost && earth) { ghost = st.add(W.earth({ r: R, sunDir: st.sunDir, phase: 2.6, clouds: false, atmosphere: false })); ghost.position.set(...(o.ghostAt || [R * 2.6, -R * 0.6, 0])); anchors.small = ghost; }
    let ice = null; if (o.iceEv && earth) { ice = st.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.008, 64, 32), new THREE.MeshStandardMaterial({ color: '#c8dcea', roughness: 0.7, metalness: 0.0, transparent: true, opacity: 0, emissive: '#000000' }))); }
    if (o.ship) { shp = st.add(ship()); shp.position.set(...(o.shipAt || [0, 0, 0])); shp.scale.setScalar(o.shipS || 1); anchors.ship = shp; }
    const items = placeProps(st, o.props, anchors);
    return { stage: st, anchors, focus: o.focus || [0, 0, 0], dist: o.dist || R * 5.2, height: o.height ?? R * 0.5,
      update(t, ev) {
        if (earth) { earth.update(t, 0.05 * (o.spin || 1)); const g = o.growEv ? lerp(1, o.growTo || 2, ease.inOut(ev(o.growEv))) : 1; const q = o.squashEv ? ease.inOut(ev(o.squashEv)) * (o.squash || 0.12) : 0; earth.scale.set(g * (1 + q), g * (1 - q), g * (1 + q)); if (o.stripEv) { const k = ev(o.stripEv); if (earth.atmo) earth.atmo.material.uniforms.strength.value = lerp(1.3, 0.05, k); if (earth.cloudLayer) earth.cloudLayer.material.opacity = lerp(0.9, 0.0, k); earth.uniforms.tint.value.set(new THREE.Color('#ffffff').lerp(new THREE.Color('#d8906a'), k)); }
          if (o.tintEv) earth.uniforms.tint.value.set(new THREE.Color('#ffffff').lerp(new THREE.Color(o.tintTo || '#f4fbff'), ev(o.tintEv))); if (ice) { const k = ev(o.iceEv) * (1 - (o.thawEv ? ev(o.thawEv) : 0)); ice.material.opacity = 0.92 * k; ice.visible = k > 0.01; ice.scale.copy(earth.scale); } if (o.lightsEv) earth.uniforms.nightK.value = lerp(1, 0, ev(o.lightsEv)); if (o.lightsUpEv) earth.uniforms.nightK.value = lerp(1, 2.6, ev(o.lightsUpEv)); }
        if (ghost) ghost.update(t);
        if (field) { const off = o.fieldEv ? ev(o.fieldEv) : 0; field.mat.opacity = 0.55 * (1 - off) * (0.85 + 0.15 * Math.sin(t * 3)); field.visible = off < 0.99; field.rotation.y = t * 0.05; if (earth) field.scale.setScalar(earth.scale.x); }
        if (wind) wind.update(t, { shield: field ? 1 - (o.fieldEv ? ev(o.fieldEv) : 0) : 0 });
        if (aur) { const k = o.auroraEv ? ev(o.auroraEv) : 0; aur.children.forEach((m, i) => { m.material.opacity = (0.22 + 0.08 * Math.sin(t * 4 + i)) * (1 + k * 1.5); m.material.map.offset.x = t * 0.05; m.scale.set(1 + k * 0.9, 1 + k * 0.8, 1 + k * 0.9); }); }
        if (sats) sats.update(t, { hit: o.hitEv ? ev(o.hitEv) : 0 }); if (mars) mars.update(t); if (moon) moon.update(t); if (sun) { sun.update(t); if (o.sunGrowEv) sun.scale.setScalar(lerp(1, o.sunGrowTo || 2, ease.inOut(ev(o.sunGrowEv)))); }
        if (shp && o.shipDrive) shp.position.x = (o.shipAt?.[0] || 0) + t * o.shipDrive;
        animProps(items, t, ev);
      } };
  },

  // LAND: outdoor scene — terrain, optional water, city skyline, aurora, snow, plus any props
  land(T, o = {}) {
    const moonish = o.palette === 'moon'; const anchors = {};
    const st = moonish ? W.spaceStage({ sunDir: o.sunDir || [-1, 0.35, 0.4], stars: 5000, milkyWay: 0.35, ambient: 0.25, sunIntensity: 3.0 }) : W.groundStage({ time: o.time || 'day', sun: o.sun || [-40, 45, 40], fog: o.fog || [40, 320], sunSize: o.sunSize, sky: o.skyCols, palette: o.fogColor ? { fog: o.fogColor } : undefined });
    if (moonish) { st.camera.near = 0.1; st.camera.updateProjectionMatrix(); }
    let land = null; if (o.terrain !== false) { land = st.add(W.terrain({ size: o.size || 600, segs: o.segs || 110, height: o.hills ?? 26, seed: o.seed || 5, palette: moonish ? 'snow' : (o.palette || 'green'), flatCenter: o.flat ?? 40 })); land.position.y = o.groundY ?? -0.6; if (moonish) land.material.color.set('#8d8d90'); anchors.land = land; }
    if (o.ground) { const gm = T.ground(o.groundSize || 200, o.groundSize || 200, o.ground); gm.position.y = 0.01; st.add(gm); }
    if (o.road) { const rd = T.ground(o.road.w || 14, 600, '#2a2c30'); rd.position.set(o.road.x || 0, 0.03, 0); st.add(rd); for (let k = -40; k < 40; k++) { const ln = T.ground(0.25, 2.5, '#f2f2f2'); ln.position.set((o.road.x || 0), 0.04, k * 7); st.add(ln); } }
    let sea = null; if (o.water) { sea = st.add(W.ocean({ size: 700, segs: 100, amp: o.amp ?? 0.4, color: o.water === true ? '#2a78a8' : o.water })); sea.position.y = o.waterY ?? (o.ground ? -0.8 : 0); }
    let city = null; if (o.city) { city = st.add(W.city({ blocks: 12, spacing: 8, height: 46, lit: 0.6, ...o.city })); city.position.set(...(o.cityAt || [0, 0, -140])); anchors.city = city; }
    let aur = null; if (o.aurora) { aur = new THREE.Group(); const cols = ['#3dff8a', '#5affc8', '#a46aff']; for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 60, 60, 1), new THREE.MeshBasicMaterial({ color: cols[k % 3], map: curtainTex(), transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.position.set((k - 2) * 40, 70 + k * 6, -220 - k * 30); m.rotation.y = (k - 2) * 0.25; aur.add(m); } st.add(aur); }
    let snow = null; if (o.snow) snow = st.add(W.precip({ type: 'snow', count: 4000, area: 70, height: 30, wind: 3, center: [0, 0, 0] }));
    let rain = null; if (o.rain) rain = st.add(W.precip({ type: 'rain', count: 5000, area: 70, height: 30, wind: 2 }));
    let earthSky = null; if (o.earthSky) { earthSky = st.add(W.earth({ r: o.earthSky.r || 14, sunDir: st.sunDir || new THREE.Vector3(-1, 0.3, 0.4).normalize(), phase: 2.4 })); earthSky.position.set(...(o.earthSky.at || [30, 70, -260])); anchors.earth = earthSky; }
    const items = placeProps(st, o.props, anchors);
    const mtn = o.mountain ? (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(o.mountain.r || 60, o.mountain.h || 90, 32, 1), new THREE.MeshStandardMaterial({ color: o.mountain.color || '#7a7a82', flatShading: false, roughness: 1 })); const cap = new THREE.Mesh(new THREE.ConeGeometry((o.mountain.r || 60) * 0.37, (o.mountain.h || 90) * 0.32, 32), new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: false })); cap.position.y = (o.mountain.h || 90) * 0.34; if (o.mountain.cap !== false) m.add(cap); m.position.set(...(o.mountain.at || [0, (o.mountain.h || 90) / 2 - 2, -200])); st.add(m); m.traverse(c => { c.castShadow = false; c.receiveShadow = false; }); anchors.mountain = m; return m; })() : null;
    return { stage: st, anchors, focus: o.focus || [0, 1.2, 0], dist: o.dist || 9, height: o.height ?? 2.2,
      update(t, ev) {
        if (sea) { sea.update(t); if (o.riseEv) sea.position.y = (o.waterY ?? (o.ground ? -0.8 : 0)) + ev(o.riseEv) * (o.riseBy || 3); } if (snow) snow.update(t + 3); if (rain) rain.update(t); if (earthSky) earthSky.update(t * 0.2);
        if (aur) { const k = o.auroraEv ? ev(o.auroraEv) : 1; aur.children.forEach((m, i) => { m.material.opacity = (0.35 + 0.15 * Math.sin(t * 1.4 + i)) * (0.25 + k * 0.75) * 1.6; const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j); p.setZ(j, Math.sin(x * 0.03 + t * 0.8 + i) * 12); } p.needsUpdate = true; }); }
        if (city && o.lightsEv) city.material.emissiveIntensity = lerp(o.city.glow ?? 0.8, 0.03, ev(o.lightsEv));
        if (mtn && o.shrinkEv) { const k = ev(o.shrinkEv); mtn.scale.y = lerp(1, 0.5, ease.inOut(k)); mtn.position.y = (o.mountain.h || 90) / 2 * mtn.scale.y - 2; }
        if (o.lightsEv) items.forEach(it => { if (it.obj.win) it.obj.win.emissiveIntensity = lerp(1, 0, ev(o.lightsEv)); });
        animProps(items, t, ev);
      } };
  },

  // ROOM: interior (office, bedroom, kitchen, lab, store, factory, clinic, home) with props
  room(T, o = {}) {
    const K = { office: ['#d9dde6', '#9aa3b5', '#5a6274'], bedroom: ['#c9b8e6', '#8a6a5a', '#3a3050'], kitchen: ['#f2e6c8', '#c8a878', '#6a5a4a'], lab: ['#e6f0f4', '#b8c8d0', '#4a6070'], store: ['#f4f4f0', '#d0d0c8', '#8a8a80'], factory: ['#3a3f4a', '#2a2e36', '#1a1d22'], clinic: ['#e8f4f2', '#c8dedb', '#5a7a76'], home: ['#f2dcc0', '#b8865a', '#6a4a32'], bathroom: ['#e6f2f6', '#bcd4dc', '#5a7a86'], dark: ['#1a1e2a', '#141820', '#0a0c12'] }[o.kind || 'office'];
    const night = o.kind === 'factory' || o.kind === 'dark' || o.night;
    const st = T.stage({ fov: o.fov || 50, sky: night ? '#0a0c12' : '#20242e', fog: [30, 90], fogColor: night ? '#0a0c12' : K[0], ambient: night ? 0.9 : 1.05, ambientSky: night ? '#8a9aba' : '#ffffff', keyIntensity: night ? 1.8 : 2.0, mood: 'day', keyPos: o.key || [-6, 12, 8], keyColor: o.keyColor || (night ? '#bcd0ff' : '#fff2dc'), shadowSize: 16, bloom: o.bloom ?? 0.45 });
    const anchors = {}; const Wd = o.w || 18, D = o.d || 14, H = o.h || 6;
    const floor = T.ground(Wd * 2, D * 2, K[1], o.kind === 'factory' ? T.tiles('#2a2e36', 10, [8, 8]) : o.kind === 'office' || o.kind === 'store' || o.kind === 'lab' || o.kind === 'clinic' || o.kind === 'bathroom' ? T.tiles(K[1], 10, [8, 8]) : T.planks(K[1], 16, [6, 6])); st.add(floor);
    const wall = T.mat(K[0]); const back = T.box(Wd * 2, H, 0.3, wall, 0, H / 2, -D / 2); st.add(back); const l = T.box(0.3, H, D * 2, wall, -Wd / 2, H / 2, 0), r = T.box(0.3, H, D * 2, wall, Wd / 2, H / 2, 0); st.add(l, r);
    if (o.window !== false && !night) { const win = T.box(5, 2.6, 0.1, T.mat('#bfe6ff', { emissive: '#9fd8ff', emissiveIntensity: 0.9 }), o.windowX ?? 4, H * 0.58, -D / 2 + 0.2); st.add(win); }
    if (night) for (let k = -2; k <= 2; k++) { const lamp = T.box(3, 0.15, 0.6, T.basic('#fff2d0'), k * 5, H - 0.2, -2); st.add(lamp); }
    else { const lamp = T.box(4, 0.12, 0.8, T.basic('#ffffff'), 0, H - 0.1, 0); st.add(lamp); }
    const fill = new THREE.PointLight(night ? '#ffd8a0' : '#fff4e0', night ? 30 : 18, 30); fill.position.set(2, H - 1, 4); st.add(fill);
    const items = placeProps(st, o.props, anchors);
    return { stage: st, anchors, focus: o.focus || [0, 1.4, 0], dist: o.dist || 7, height: o.height ?? 2.2, update(t, ev) { animProps(items, t, ev); if (o.dimEv) { const k = ev(o.dimEv); st.sun.intensity = lerp(night ? 1.4 : 2.0, 0.25, k); st.hemi.intensity = lerp(night ? 0.55 : 1.05, 0.15, k); } } };
  },

  // SEA: underwater — sand floor, light shafts, coral, fish school, jellyfish
  sea(T, o = {}) {
    const st = T.stage({ fov: o.fov || 50, sky: ['#0a6a9a', '#063a5a', '#021624'], fog: [8, o.fogFar || 70], fogColor: '#05354f', ambient: 1.0, ambientSky: '#6ad0ff', keyIntensity: 1.6, keyPos: [0, 30, 5], keyColor: '#bfefff', shadowSize: 20, bloom: 0.6 });
    const anchors = {}; const floor = st.add(W.terrain({ size: 220, segs: 80, height: 6, seed: 4, palette: 'desert', flatCenter: 10 })); floor.position.y = -0.2; floor.material.color.set('#f0e2c0');
    for (let k = 0; k < 6; k++) { const sh = T.shaft(4 + k, 60, '#bfefff', 0.05); sh.position.set(-15 + k * 6, 25, -10 - k * 3); sh.rotation.z = 0.2; st.add(sh); }
    const cor = o.coral !== false ? st.add(P.coral({ count: o.coralCount || 90, area: 40 })) : null; anchors.coral = cor;
    const fish = o.fish !== false ? st.add(P.fishSchool({ count: o.fishCount || 220, radius: 8, height: 5 })) : null; if (fish) { fish.position.set(0, 4, -4); anchors.fish = fish; }
    const jel = []; for (let k = 0; k < (o.jelly || 0); k++) { const j = P.jellyfish({ seed: k, color: ['#ff9ad8', '#c89aff', '#9ad8ff'][k % 3] }); const r = rng(k + 3); j.position.set((r() - 0.5) * 24, 2 + r() * 8, -4 - r() * 16); j.userData.rnd = r(); st.add(j); jel.push(j); }
    const bubbles = st.add(W.precip({ type: 'snow', count: 600, area: 40, height: 16, wind: 0 })); bubbles.material.size = 0.1; bubbles.material.color.set('#dff6ff'); bubbles.material.opacity = 0.5;
    const items = placeProps(st, o.props, anchors);
    return { stage: st, anchors, focus: o.focus || [0, 3, 0], dist: o.dist || 14, height: o.height ?? 4,
      update(t, ev) { if (fish) fish.update(t, { gone: o.goneEv ? ev(o.goneEv) : 0 }); if (cor && o.algaeEv) cor.fadeTo(ev(o.algaeEv), '#5a6a3a'); const jk = o.jellyEv ? ev(o.jellyEv) : 1; jel.forEach(j => { j.update(t); j.visible = j.userData.rnd < jk; }); bubbles.update(-t * 1.5); animProps(items, t, ev); } };
  },

  // BODY: inside the body — neuron with travelling signals, blood vessel with cells + sodium ions, or a beating heart
  body(T, o = {}) {
    const kind = o.kind || 'neuron'; const st = T.stage({ fov: o.fov || 45, sky: kind === 'neuron' ? ['#04081a', '#0a1440', '#04081a'] : ['#2a0408', '#5a0a12', '#1a0204'], fog: [6, 40], fogColor: kind === 'neuron' ? '#050a20' : '#2a0408', ambient: 0.8, ambientSky: kind === 'neuron' ? '#6a8aff' : '#ff8a8a', keyIntensity: 1.6, keyPos: [-4, 8, 6], shadowSize: 10, bloom: 1.0, bloomThreshold: 0.5 });
    const anchors = {}; const r = rng(5); let upd = () => {};
    if (kind === 'neuron') { const g = new THREE.Group(); st.add(g); const mem = new THREE.MeshStandardMaterial({ color: '#7a6aff', emissive: '#3a2aaa', emissiveIntensity: 0.6, roughness: 0.4 });
      const soma = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 2), mem); g.add(soma); anchors.cell = soma; const paths = [];
      const axonPts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(4, 0.6, -1), new THREE.Vector3(9, -0.4, -2), new THREE.Vector3(14, 0.5, -3), new THREE.Vector3(20, 0, -5)]; const ax = new THREE.CatmullRomCurve3(axonPts); g.add(new THREE.Mesh(new THREE.TubeGeometry(ax, 80, 0.22, 10), mem)); paths.push(ax);
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + 1; const pts = [new THREE.Vector3(0, 0, 0)]; let p = new THREE.Vector3(); for (let s = 1; s < 4; s++) { p = p.clone().add(new THREE.Vector3(Math.cos(a) * -1.6 + (r() - 0.5), Math.sin(a) * 1.6 + (r() - 0.5), (r() - 0.5) * 1.5)); pts.push(p); } const c = new THREE.CatmullRomCurve3(pts); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.12, 8), mem)); paths.push(c); }
      const pulses = []; const pm = new THREE.MeshBasicMaterial({ color: '#fff27a' }); for (let k = 0; k < 18; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), pm); const gl = W.glow('#ffe14a', 1.4, 0.9); s.add(gl); g.add(s); pulses.push({ s, path: paths[k % paths.length], off: r() }); }
      const na = []; for (let k = 0; k < 160; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd23f' })); s.position.set((r() - 0.3) * 24, (r() - 0.5) * 8, (r() - 0.5) * 8 - 2); s.userData.rnd = r(); g.add(s); na.push(s); }
      g.rotation.y = -0.35; upd = (t, ev) => { const slow = o.slowEv ? ev(o.slowEv) : 0; const drain = o.drainEv ? ev(o.drainEv) : 0; pulses.forEach(p => { const k = ((p.off + t * 0.35 * (1 - slow * 0.92)) % 1); p.s.position.copy(p.path.getPoint(p.path === paths[0] ? k : 1 - k)); p.s.visible = (1 - slow) > p.off * 0.9; }); na.forEach(s => { s.visible = s.userData.rnd > drain * 0.85; s.position.y += Math.sin(t * 2 + s.userData.rnd * 9) * 0.003; }); soma.scale.setScalar(1 + Math.sin(t * 3) * 0.03); };
    } else if (kind === 'blood') { const cells = []; const cm = new THREE.MeshStandardMaterial({ color: '#d0202a', roughness: 0.35, emissive: '#400004', emissiveIntensity: 0.4 }); const tg = new THREE.TorusGeometry(0.5, 0.28, 12, 24);
      for (let k = 0; k < 120; k++) { const c = new THREE.Mesh(tg, cm); const a = r() * 6.28, rad = r() * 5; c.userData = { y: Math.sin(a) * rad, z: Math.cos(a) * rad - 4, x0: r() * 60, sp: 2 + r() * 2, rot: r() * 6 }; st.add(c); cells.push(c); }
      const wallM = new THREE.MeshStandardMaterial({ color: '#7a1018', side: THREE.BackSide, roughness: 0.6 }); const tube = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 120, 32, 1, true), wallM); tube.rotation.z = Math.PI / 2; tube.position.z = -4; st.add(tube);
      const na = []; for (let k = 0; k < 140; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe14a' })); s.add(W.glow('#ffd23f', 0.8, 0.6)); s.userData = { y: (r() - 0.5) * 9, z: (r() - 0.5) * 9 - 4, x0: r() * 60, rnd: r() }; st.add(s); na.push(s); } anchors.ion = na[0];
      upd = (t, ev) => { const drain = o.drainEv ? ev(o.drainEv) : 0; cells.forEach(c => { const u = c.userData; c.position.set(((u.x0 + t * u.sp) % 60) - 30, u.y, u.z); c.rotation.set(u.rot + t, u.rot, 0); }); na.forEach(s => { const u = s.userData; s.position.set(((u.x0 + t * 2.5) % 60) - 30, u.y + Math.sin(t * 3 + u.rnd * 9) * 0.2, u.z); s.visible = u.rnd > drain * 0.9; }); };
    } else { const h = st.add(P.heart({})); h.scale.setScalar(2.2); anchors.heart = h; const g2 = st.add(W.glow('#ff3a3a', 9, 0.25)); g2.position.z = -2;
      upd = (t, ev) => { const weak = o.weakEv ? ev(o.weakEv) : 0; h.update(t, { rate: lerp(1.25, 0.6, weak), amp: lerp(0.14, 0.04, weak) }); h.rotation.y = Math.sin(t * 0.5) * 0.3; }; }
    const items = placeProps(st, o.props, anchors);
    return { stage: st, anchors, focus: o.focus || [0, 0, 0], dist: o.dist || 9, height: o.height ?? 0.5, update(t, ev) { upd(t, ev); animProps(items, t, ev); } };
  },
};
