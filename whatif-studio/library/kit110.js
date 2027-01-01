// library/kit110.js — shared helpers for build reels b111+ (ships, cars, trusses, camera helpers).
import { THREE } from '/library/build3d.js';
export const face = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
// camera placed d metres behind a point a (away from look), h metres up
export const rob = (a, look, d = 8.5, h = 2.9) => { const dx = a[0] - look[0], dz = a[2] - look[2], n = Math.hypot(dx, dz) || 1; return [a[0] + dx / n * d, a[1] + h, a[2] + dz / n * d]; };
// plain physical material
export const M = (col, rough = 0.6, metal = 0, o = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: rough, metalness: metal, ...o });
// strip detail maps (for huge far-away surfaces that would blotch)
export const flat = (m, rough = 0.95) => { m.normalMap = null; m.roughnessMap = null; m.aoMap = null; m.displacementMap = null; m.roughness = rough; m.needsUpdate = true; return m; };
export const seeThrough = (col, op = 0.25) => new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, roughness: 0.6 });
export const glow = (col, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k) });

// cargo ship along +x (bow at +x), waterline at y=0, length len
export function ship(W, { len = 30, beam = len / 6.5, hull = 0x20324a, boxes = true, seed = 1 } = {}) {
  const g = new THREE.Group(), hm = M(hull, 0.5, 0.2), red = M(0x7a2a22, 0.6), H = len * 0.09;
  g.add(W.box(len * 0.86, H, beam, hm, -len * 0.07, H / 2 - H * 0.35, 0, 0.1));
  const bow = new THREE.Mesh(new THREE.CylinderGeometry(beam / 2, beam / 2, H, 3, 1), hm); bow.rotation.y = Math.PI / 2; bow.scale.set(1, 1, 1.6); bow.position.set(len * 0.36, H / 2 - H * 0.35, 0); bow.castShadow = true; g.add(bow);
  g.add(W.box(len * 0.86, H * 0.3, beam * 1.002, red, -len * 0.07, -H * 0.2, 0, 0.02));
  g.add(W.box(len * 0.82, 0.12, beam * 0.96, M(0x8a4a3a, 0.8), -len * 0.07, H * 0.66, 0, 0.01));
  const sup = W.box(len * 0.09, H * 1.6, beam * 0.9, W.mat.white, -len * 0.42, H * 0.65 + H * 0.8, 0, 0.05); g.add(sup);
  g.add(W.box(len * 0.092, H * 0.18, beam * 0.92, M(0x1a2330, 0.2, 0.3), -len * 0.42, H * 0.65 + H * 1.4, 0, 0.02));
  g.add(W.cyl(beam * 0.12, beam * 0.14, H * 0.9, M(0xb03a2a, 0.5), -len * 0.47, H * 2.2, 0, 16));
  if (boxes) { const cols = [0xb8442e, 0x2f6a9a, 0xd9a13a, 0x3f7f4f, 0x8a8f96, 0xe6e2da]; let s = seed; const rr = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const cw = len * 0.08, ch = H * 0.5; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) { if (rr() < 0.12) continue; g.add(W.box(cw * 0.95, ch * 0.95, beam * 0.3, M(cols[Math.floor(rr() * cols.length)], 0.55, 0.3), -len * 0.3 + i * cw * 1.02, H * 0.72 + ch / 2 + k * ch, (j - 1) * beam * 0.31, 0.02)); } }
  g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return g;
}
// simple car along +x, wheels on y=0
export function car(W, col = 0xa8281e, len = 4.3) {
  const g = new THREE.Group(), b = M(col, 0.3, 0.5, { clearcoat: 1 }), k = len / 4.3;
  g.add(W.box(4.3 * k, 0.75 * k, 1.8 * k, b, 0, 0.62 * k, 0, 0.12 * k)); g.add(W.box(2.3 * k, 0.6 * k, 1.62 * k, b, -0.25 * k, 1.25 * k, 0, 0.18 * k));
  g.add(W.box(2.32 * k, 0.42 * k, 1.64 * k, M(0x141b22, 0.05, 0.6), -0.25 * k, 1.28 * k, 0, 0.12 * k));
  [[1.35, 0.9], [1.35, -0.9], [-1.35, 0.9], [-1.35, -0.9]].forEach(([x, z]) => { const w = W.cyl(0.34 * k, 0.34 * k, 0.24 * k, W.mat.rubber, x * k, 0.34 * k, z * k, 16); w.rotation.x = Math.PI / 2; g.add(w); });
  [[2.16, 0.6], [2.16, -0.6]].forEach(([x, z]) => g.add(W.box(0.04, 0.14 * k, 0.32 * k, glow(0xfff4d0, 1.5), x * k, 0.72 * k, z * k, 0.01)));
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
// lattice truss between points with diagonal bracing; returns group of members
export function truss(W, pts, r, mat) { const g = new THREE.Group(); for (let i = 0; i < pts.length - 1; i++) g.add(W.line(pts[i], pts[i + 1], r, mat)); return g; }
// a human-ish worker figure (capsule + head), height ~1.75
export function worker(W, col = 0xd87a2a) { const g = new THREE.Group(); const b = M(col, 0.7); const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.9, 4, 10), b); c.position.y = 0.75; g.add(c); g.add(W.sph(0.15, M(0xc89a7a, 0.6), 0, 1.5, 0)); g.add(W.sph(0.17, M(0xf0c020, 0.4), 0, 1.6, 0)); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
// point d metres from the camera along the horizontal view direction (for placing the robot in frame), at height y
export const inView = (cam, look, d, y = 0, side = 0) => { const dx = look[0] - cam[0], dz = look[2] - cam[2], n = Math.hypot(dx, dz) || 1; return [cam[0] + dx / n * d - dz / n * side, y, cam[2] + dz / n * d + dx / n * side]; };
