// library/props.js — reusable 3D props for What-If worlds (cartoon people, robots, vehicles, animals, objects).
// Every prop is a THREE.Group facing +z, standing on y = 0, with an optional update(t, u) for animation.
import * as W from '/engine/world3d.js';
import * as T from '/engine/three-kit.js';
import { rng, clamp, lerp, ease } from '/engine/core.js';
const THREE = W.THREE;
const M = (c, o = {}) => T.mat(c, { roughness: 0.75, ...o });
const SK = ['#f1c7a0', '#d9a273', '#a86b42', '#7a4a2a', '#f6d2b4'];
const SH = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#ff6b9a', '#34495e'];
const HAIR = ['#2b1a12', '#5a3a1a', '#111111', '#c08a3a', '#7a2a12'];
export const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

function mesh(geo, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
const SPH = new THREE.SphereGeometry(1, 20, 14), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), BOX = new THREE.BoxGeometry(1, 1, 1);
const sph = (r, m, x, y, z) => { const o = mesh(SPH, m, x, y, z); o.scale.setScalar(r); return o; };
const cyl = (r, h, m, x, y, z) => { const o = mesh(CYL, m, x, y, z); o.scale.set(r, h, r); return o; };
const box = (w, h, d, m, x, y, z) => { const o = mesh(BOX, m, x, y, z); o.scale.set(w, h, d); return o; };
// a limb hanging from a pivot (rotate the pivot to swing it)
function limb(r, len, m, x, y, z, foot) { const p = new THREE.Group(); p.position.set(x, y, z); const c = cyl(r, len, m, 0, -len / 2, 0); p.add(c); p.add(sph(r * 1.05, foot || m, 0, -len, 0)); return p; }

// cartoon person: big head, round eyes, coloured shirt. person({ seed, skin, shirt, pants, hair, s, kid, female, hat, coat })
// update(t, { walk, wave, cheer, sleep, slump, shiver, think, jump, run, armsUp, talk })
export function person(o = {}) {
  const i = o.seed ?? 0, s = o.s || 1;
  const skin = M(o.skin || pick(SK, i)), shirt = M(o.shirt || pick(SH, i * 3 + 1)), pants = M(o.pants || pick(['#2c3e50', '#3b3b4f', '#4a3a2a', '#1f2a44'], i)), shoe = M('#1a1a1a'), hairM = M(o.hair || pick(HAIR, i * 7 + 2));
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g); g.scale.setScalar(s * (o.kid ? 0.7 : 1));
  const legL = limb(0.1, 0.78, pants, -0.13, 0.82, 0, shoe), legR = limb(0.1, 0.78, pants, 0.13, 0.82, 0, shoe); g.add(legL, legR);
  const torso = new THREE.Group(); torso.position.y = 0.82; g.add(torso);
  const body = mesh(new THREE.CapsuleGeometry(0.27, 0.5, 6, 14), shirt, 0, 0.42, 0); torso.add(body);
  if (o.female) { const skirt = mesh(new THREE.ConeGeometry(0.36, 0.45, 16, 1, true), shirt, 0, 0.05, 0); skirt.material = shirt; torso.add(skirt); }
  if (o.coat) { const c = mesh(new THREE.CylinderGeometry(0.29, 0.36, 0.85, 14, 1, true), M(o.coat, { side: THREE.DoubleSide }), 0, 0.3, 0); torso.add(c); }
  const armL = limb(0.075, 0.62, shirt, -0.36, 0.72, 0, skin), armR = limb(0.075, 0.62, shirt, 0.36, 0.72, 0, skin); torso.add(armL, armR);
  const head = new THREE.Group(); head.position.y = 1.18; torso.add(head);
  head.add(sph(0.33, skin, 0, 0.2, 0));
  const hair = mesh(new THREE.SphereGeometry(0.345, 20, 12, 0, Math.PI * 2, 0, o.female ? Math.PI * 0.62 : Math.PI * 0.45), hairM, 0, 0.21, -0.01); head.add(hair);
  if (o.female) head.add(sph(0.2, hairM, 0, 0.0, -0.22));
  const white = M('#ffffff', { roughness: 0.3 }), black = M('#111111', { roughness: 0.3 });
  const eyes = []; for (const x of [-0.11, 0.11]) { const e = sph(0.085, white, x, 0.24, 0.27); const p = sph(0.045, black, x, 0.24, 0.345); head.add(e, p); eyes.push(e, p); }
  const mouth = mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12, Math.PI), M('#7a2a22'), 0, 0.09, 0.31); mouth.rotation.z = Math.PI; head.add(mouth);
  if (o.hat) { const hm = M(o.hat); head.add(cyl(0.36, 0.04, hm, 0, 0.42, 0), cyl(0.24, 0.22, hm, 0, 0.53, 0)); }
  if (o.helmet) { const hm = new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.3 }); head.add(sph(0.48, hm, 0, 0.2, 0)); }
  const yawnM = sph(0.075, M('#3a0a0a'), 0, 0.075, 0.29); yawnM.visible = false; head.add(yawnM);
  root.parts = { legL, legR, armL, armR, torso, head, eyes, mouth, g };
  root.update = (t, u = {}) => {
    const w = u.walk ? Math.sin(t * (u.run ? 11 : 7)) : 0, amp = u.run ? 0.9 : 0.5;
    legL.rotation.x = w * amp; legR.rotation.x = -w * amp; armL.rotation.x = -w * amp * 0.9; armR.rotation.x = w * amp * 0.9; armL.rotation.z = 0.08; armR.rotation.z = -0.08;
    torso.rotation.set(0, 0, 0); g.position.y = u.walk ? Math.abs(Math.sin(t * (u.run ? 11 : 7))) * 0.05 : 0; head.rotation.set(0, 0, 0);
    if (u.wave) { armR.rotation.z = -2.6 + Math.sin(t * 9) * 0.35; }
    if (u.cheer || u.armsUp) { armL.rotation.z = 2.7 + Math.sin(t * 8) * (u.cheer ? 0.2 : 0); armR.rotation.z = -2.7 - Math.sin(t * 8) * (u.cheer ? 0.2 : 0); if (u.cheer) g.position.y = Math.abs(Math.sin(t * 6)) * 0.25; }
    if (u.think) { armR.rotation.x = -2.2; armR.rotation.z = 0.5; head.rotation.z = 0.12; }
    if (u.slump) { const k = clamp(u.slump); torso.rotation.x = 0.45 * k; head.rotation.x = 0.4 * k; armL.rotation.z = 0.02; armR.rotation.z = -0.02; g.position.y = -0.08 * k; }
    if (u.shiver) { torso.rotation.z = Math.sin(t * 40) * 0.03 * u.shiver; armL.rotation.x = -1.2; armR.rotation.x = -1.2; armL.rotation.z = -0.5; armR.rotation.z = 0.5; }
    if (u.heavy) { const k = clamp(u.heavy); g.scale.set(s * (1 + 0.12 * k), s * (1 - 0.18 * k), s * (1 + 0.12 * k)); torso.rotation.x = 0.35 * k; } else g.scale.setScalar(s * (o.kid ? 0.7 : 1));
    if (u.jump != null) { const k = u.jump; g.position.y = Math.max(0, k); legL.rotation.x = -0.4 * clamp(k); legR.rotation.x = 0.2 * clamp(k); armL.rotation.z = 1.4 * clamp(k); armR.rotation.z = -1.4 * clamp(k); }
    if (u.talk) mouth.scale.y = 0.6 + Math.abs(Math.sin(t * 13)) * 1.2; else mouth.scale.y = 1;
    if (u.sleep) { const k = clamp(u.sleep); g.rotation.x = -Math.PI / 2 * k; g.position.y = 0.35 * k; eyes.forEach((e, j) => e.scale.y = (j % 2 ? 0.045 : 0.085) * (1 - 0.9 * k)); } else { g.rotation.x = 0; eyes.forEach((e, j) => e.scale.y = j % 2 ? 0.045 : 0.085); }
    if (u.yawn) { const k = Math.sin(Math.PI * clamp(u.yawn)); yawnM.visible = k > 0.05; mouth.visible = !yawnM.visible; yawnM.scale.set(0.075 * (1 + 0.3 * k), 0.075 * (0.4 + 1.6 * k), 0.04); head.rotation.x = -0.35 * k; armL.rotation.z = 2.5 * k; armR.rotation.z = -2.5 * k; torso.rotation.x = -0.12 * k; eyes.forEach((e, j) => e.scale.y = (j % 2 ? 0.045 : 0.085) * (1 - 0.8 * k)); } else { yawnM.visible = false; mouth.visible = true; }
    if (u.blink && !u.yawn) { const ph = (t * u.blink) % 1, k = ph < 0.12 ? Math.sin(Math.PI * ph / 0.12) : 0; eyes.forEach((e, j) => e.scale.y = (j % 2 ? 0.045 : 0.085) * (1 - 0.95 * k)); }
    if (u.shut != null && !u.yawn) eyes.forEach((e, j) => e.scale.y = (j % 2 ? 0.045 : 0.085) * (1 - 0.95 * clamp(u.shut)));
    if (u.point) { armR.rotation.x = -1.5 * clamp(u.point); }
    if (u.look != null) head.rotation.y = u.look;
    if (u.sit) { const k = clamp(u.sit); legL.rotation.x = -1.5 * k; legR.rotation.x = -1.5 * k; g.position.y = -0.36 * k + (u.slump ? -0.08 : 0); }
  };
  root.update(0); return root;
}
export function astronaut(o = {}) { const p = person({ shirt: '#f2f2f2', pants: '#e6e6e6', skin: '#f1c7a0', helmet: true, ...o }); const pack = box(0.5, 0.6, 0.25, M('#d8d8d8'), 0, 1.25, -0.32); p.parts.g.add(pack); return p; }

// robot worker: boxy metal body, glowing visor. update(t, { work, walk, wave })
export function robot(o = {}) {
  const metal = M(o.color || '#c7ced8', { metalness: 0.6, roughness: 0.35 }), dark = M('#2a2f3a', { metalness: 0.5, roughness: 0.4 }), glowM = new THREE.MeshBasicMaterial({ color: o.eye || '#3fe0ff' });
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g); g.scale.setScalar(o.s || 1);
  const legL = limb(0.1, 0.75, dark, -0.15, 0.8, 0), legR = limb(0.1, 0.75, dark, 0.15, 0.8, 0); g.add(legL, legR);
  g.add(box(0.62, 0.72, 0.42, metal, 0, 1.18, 0)); g.add(box(0.3, 0.12, 0.05, glowM, 0, 1.3, 0.22));
  const armL = limb(0.07, 0.65, metal, -0.4, 1.48, 0), armR = limb(0.07, 0.65, metal, 0.4, 1.48, 0); g.add(armL, armR);
  const head = new THREE.Group(); head.position.y = 1.78; g.add(head); head.add(box(0.48, 0.38, 0.4, metal, 0, 0, 0)); head.add(box(0.38, 0.1, 0.05, glowM, 0, 0.03, 0.21)); head.add(cyl(0.015, 0.25, dark, 0, 0.3, 0)); head.add(sph(0.045, glowM, 0, 0.44, 0));
  root.update = (t, u = {}) => { const w = u.walk ? Math.sin(t * 6) : 0; legL.rotation.x = w * 0.45; legR.rotation.x = -w * 0.45; armL.rotation.x = -w * 0.4; armR.rotation.x = w * 0.4;
    if (u.work) { armL.rotation.x = -1.3 + Math.sin(t * 7) * 0.3; armR.rotation.x = -1.3 + Math.sin(t * 7 + 1.5) * 0.3; }
    if (u.wave) armR.rotation.z = -2.5 + Math.sin(t * 8) * 0.3; else armR.rotation.z = 0; head.rotation.y = Math.sin(t * 1.3 + (o.seed || 0)) * 0.25; };
  root.update(0); return root;
}
// car / taxi / truck. update(t, { drive: speed m/s, axis:'z' })
export function car(o = {}) {
  const col = M(o.color || pick(['#e74c3c', '#3498db', '#f1c40f', '#ecf0f1', '#2ecc71', '#34495e'], o.seed || 0), { metalness: 0.4, roughness: 0.35 }), glass = M('#1c2a3a', { metalness: 0.8, roughness: 0.1 }), tyre = M('#151515');
  const g = new THREE.Group(); const L = o.truck ? 7 : 4.2, H = o.truck ? 2.6 : 1.0;
  if (o.truck) { g.add(box(2.3, 2.6, 5.0, M(o.box || '#f2f2f2'), 0, 1.9, -1.1)); g.add(box(2.2, 2.0, 1.7, col, 0, 1.6, 2.3)); g.add(box(2.0, 0.9, 0.1, glass, 0, 2.2, 3.16)); }
  else { g.add(box(1.8, 0.7, L, col, 0, 0.7, 0)); g.add(box(1.6, 0.6, 2.2, glass, 0, 1.3, -0.2)); g.add(box(1.62, 0.12, 2.0, col, 0, 1.62, -0.2)); if (o.taxi) g.add(box(0.6, 0.22, 0.3, M('#ffd23f', { emissive: '#ffb000', emissiveIntensity: 0.6 }), 0, 1.8, -0.2)); }
  const wheels = []; for (const x of [-0.95, 0.95]) for (const z of [L * 0.32, -L * 0.32]) { const w = cyl(0.36, 0.3, tyre, x * (o.truck ? 1.2 : 1), 0.36, z); w.rotation.z = Math.PI / 2; g.add(w); wheels.push(w); }
  const lightM = new THREE.MeshBasicMaterial({ color: '#fff4c8' }); for (const x of [-0.6, 0.6]) g.add(box(0.3, 0.15, 0.05, lightM, x, o.truck ? 1.1 : 0.75, L / 2 + (o.truck ? 0.5 : 0.01)));
  if (o.sensor) { g.add(cyl(0.18, 0.2, M('#222'), 0, (o.truck ? 3.3 : 1.85), 0)); }
  g.update = (t, u = {}) => { wheels.forEach(w => w.rotation.x = t * 8); };
  return g;
}
export function house(o = {}) { const i = o.seed || 0; const g = new THREE.Group(); const wall = M(o.wall || pick(['#f4e1c1', '#e8d0b0', '#cfe0e8', '#f0c8b0', '#e0e0d0'], i)), roof = M(o.roof || pick(['#a0402a', '#5a3a2a', '#3a4a5a', '#7a2a2a'], i), { flat: true });
  g.add(box(4, 3, 4, wall, 0, 1.5, 0)); const r = mesh(new THREE.ConeGeometry(3.3, 2, 4), roof, 0, 4, 0); r.rotation.y = Math.PI / 4; g.add(r); g.add(box(0.9, 1.6, 0.1, M('#5a3a22'), 0, 0.8, 2.01));
  const win = M('#ffe7a0', { emissive: '#ffcf7a', emissiveIntensity: o.lit ? 1 : 0.15 }); g.add(box(0.8, 0.8, 0.08, win, -1.2, 1.9, 2.01), box(0.8, 0.8, 0.08, win, 1.2, 1.9, 2.01)); g.win = win; return g; }
export function tree(o = {}) { const g = new THREE.Group(); const s = o.s || 1; g.add(cyl(0.18 * s, 1.6 * s, M('#6b4a2a'), 0, 0.8 * s, 0)); const leaf = M(o.color || '#3f8a3a', { flat: true }); for (const [x, y, z, r] of [[0, 2.3, 0, 1.1], [0.6, 1.9, 0.2, 0.8], [-0.6, 2.0, -0.1, 0.8], [0, 2.9, 0, 0.75]]) { const b = mesh(new THREE.IcosahedronGeometry(r * s, 0), leaf, x * s, y * s, z * s); g.add(b); } return g; }
export function pine(o = {}) { const g = new THREE.Group(); const s = o.s || 1; g.add(cyl(0.15 * s, 1 * s, M('#5a3a22'), 0, 0.5 * s, 0)); const m = M(o.color || '#2f6a3a', { flat: true }); for (let k = 0; k < 3; k++) g.add(mesh(new THREE.ConeGeometry((1.3 - k * 0.3) * s, 1.6 * s, 7), m, 0, (1.3 + k * 0.9) * s, 0)); if (o.snow) for (let k = 0; k < 3; k++) g.add(mesh(new THREE.ConeGeometry((0.7 - k * 0.15) * s, 0.5 * s, 7), M('#ffffff'), 0, (1.85 + k * 0.9) * s, 0)); return g; }
// bird flock (instanced V shapes) update(t, { scatter 0..1 })
export function flock(o = {}) { const n = o.count || 40, r = rng(o.seed || 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.3, -0.7, 0.15, -0.1, 0, 0, -0.1, 0, 0, 0.3, 0.7, 0.15, -0.1, 0, 0, -0.1], 3)); geo.computeVertexNormals();
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: o.color || '#1a1a22', side: THREE.DoubleSide }), n); const base = []; for (let i = 0; i < n; i++) base.push([(r() - 0.5) * (o.spread || 30), (r() - 0.5) * 6, (r() - 0.5) * (o.spread || 30), r() * 6, (r() - 0.5) * 2]);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  m.update = (t, u = {}) => { const sct = u.scatter || 0; for (let i = 0; i < n; i++) { const b = base[i]; const ang = sct * b[4] * 3 * t; v.set(b[0] + Math.sin(t * 0.5 + b[3]) * 2 + Math.sin(ang) * sct * 15, b[1] + Math.sin(t * 2 + b[3]) * 0.5, b[2] + t * (o.speed ?? 4) * (1 - sct) + Math.cos(ang) * sct * 15); e.set(0, sct * ang, Math.sin(t * 12 + b[3]) * 0.5); q.setFromEuler(e); sc.setScalar(o.size || 1); m4.compose(v, q, sc); m.setMatrixAt(i, m4); } m.instanceMatrix.needsUpdate = true; };
  m.update(0); return m; }
// fish school (instanced). update(t, { gone 0..1 }) — fish swim around a centre, then shrink away
export function fishSchool(o = {}) { const n = o.count || 160, r = rng(o.seed || 5); const geo = new THREE.ConeGeometry(0.18, 0.7, 6); geo.rotateX(Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, M('#ffffff', { roughness: 0.4, metalness: 0.3 }), n); const cols = o.colors || ['#ffb347', '#ffd23f', '#5ad1ff', '#ff6b6b', '#c0c8d0']; const base = []; const c = new THREE.Color();
  for (let i = 0; i < n; i++) { base.push([r() * Math.PI * 2, 3 + r() * (o.radius || 7), (r() - 0.5) * (o.height || 5), 0.6 + r() * 0.6, r()]); m.setColorAt(i, c.set(cols[i % cols.length])); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  m.update = (t, u = {}) => { const gone = u.gone || 0; for (let i = 0; i < n; i++) { const b = base[i]; const a = b[0] + t * 0.35 * b[3]; v.set(Math.cos(a) * b[1], b[2] + Math.sin(t * 1.5 + b[0]) * 0.3, Math.sin(a) * b[1]); e.set(0, -a, Math.sin(t * 10 + b[0]) * 0.15); q.setFromEuler(e); const k = clamp((gone - b[4] * 0.7) / 0.3); sc.setScalar((o.size || 1) * (1 - k)); m4.compose(v, q, sc); m.setMatrixAt(i, m4); } m.instanceMatrix.needsUpdate = true; };
  m.update(0); return m; }
export function jellyfish(o = {}) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: o.color || '#ff9ad8', emissive: o.color || '#ff6ac8', emissiveIntensity: 0.6, transparent: true, opacity: 0.75, roughness: 0.2 });
  const bell = mesh(new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); g.add(bell); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const tn = cyl(0.02, 1.2, m, Math.cos(a) * 0.3, -0.6, Math.sin(a) * 0.3); g.add(tn); }
  g.update = (t) => { const p = 1 + Math.sin(t * 3 + (o.seed || 0)) * 0.12; bell.scale.set(p, 1 / p, p); g.position.y += Math.sin(t * 3 + (o.seed || 0)) * 0.004; }; return g; }
export function coral(o = {}) { const g = new THREE.Group(), r = rng(o.seed || 2); const hues = o.colors || ['#ff6a8a', '#ff9a4a', '#c86aff', '#ffd23f', '#4ae0c8']; g.items = [];
  for (let i = 0; i < (o.count || 60); i++) { const x = (r() - 0.5) * (o.area || 30), z = (r() - 0.5) * (o.area || 30), h = 0.6 + r() * 1.8; const col = hues[i % hues.length]; const mm = M(col, { flat: true }); const c = r() < 0.5 ? mesh(new THREE.ConeGeometry(0.3 + r() * 0.4, h, 6), mm, x, h / 2, z) : mesh(new THREE.IcosahedronGeometry(0.4 + r() * 0.5, 0), mm, x, 0.3, z); g.add(c); g.items.push({ c, base: new THREE.Color(col) }); }
  g.fadeTo = (k, col = '#6a7a5a') => { const tc = new THREE.Color(col); g.items.forEach(({ c, base }) => c.material.color.copy(base).lerp(tc, k)); }; return g; }
export function boat(o = {}) { const g = new THREE.Group(); g.add(box(2.4, 0.9, 6, M(o.color || '#c0392b'), 0, 0.3, 0)); g.add(box(1.6, 1.4, 1.8, M('#ecf0f1'), 0, 1.4, -0.8)); g.add(cyl(0.06, 3.5, M('#5a3a22'), 0, 2.5, 1.2)); g.update = (t) => { g.rotation.z = Math.sin(t * 1.2) * 0.05; g.rotation.x = Math.sin(t * 0.9) * 0.03; }; return g; }
export function powerTower(o = {}) { const g = new THREE.Group(); const m = M('#8a909a', { metalness: 0.6 }); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = cyl(0.08, 14, m, x * 0.6, 7, z * 0.6); l.rotation.z = -x * 0.06; l.rotation.x = z * 0.06; g.add(l); } g.add(box(5, 0.2, 0.2, m, 0, 12, 0), box(3.6, 0.2, 0.2, m, 0, 9.5, 0)); return g; }
export function rocket(o = {}) { const g = new THREE.Group(); const w = M('#f2f2f2', { metalness: 0.3, roughness: 0.4 }), red = M('#d63031'); g.add(cyl(1, 12, w, 0, 6, 0)); g.add(mesh(new THREE.ConeGeometry(1, 3, 20), red, 0, 13.5, 0)); for (let k = 0; k < 4; k++) { const f = box(0.15, 2.5, 1.6, red, 0, 1.2, 0); const a = k / 4 * Math.PI * 2; f.position.set(Math.cos(a) * 1.1, 1.2, Math.sin(a) * 1.1); f.rotation.y = -a; g.add(f); }
  const flame = W.fire({ count: 120, origin: [0, -0.5, 0], area: 0.8, rise: -6, size: 2.2, life: 0.6 }); g.add(flame); g.flame = flame; return g; }
export function dome(o = {}) { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(o.r || 4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(o.color || '#e8ecf2', { metalness: 0.2, roughness: 0.5 }))); g.add(box(1.4, 2, 2.5, M('#c8ccd2'), 0, 1, (o.r || 4))); const win = M('#ffe2a0', { emissive: '#ffc870', emissiveIntensity: 1.2 }); g.add(box(0.8, 0.6, 0.1, win, 0, 1.3, (o.r || 4) + 1.26)); return g; }
export function bed(o = {}) { const g = new THREE.Group(); g.add(box(2.2, 0.5, 3.4, M('#6a4a32'), 0, 0.25, 0), box(2.0, 0.3, 3.2, M('#f2f2f2'), 0, 0.6, 0), box(2.02, 0.32, 2.0, M(o.blanket || '#4a6aa8'), 0, 0.65, 0.6), box(1.2, 0.25, 0.6, M('#ffffff'), 0, 0.85, -1.2), box(2.2, 1.4, 0.15, M('#5a3a22'), 0, 0.9, -1.75)); return g; }
export function desk(o = {}) { const g = new THREE.Group(); const wood = M(o.color || '#8a6a4a'); g.add(box(2.4, 0.08, 1.2, wood, 0, 1.0, 0)); for (const x of [-1.1, 1.1]) for (const z of [-0.5, 0.5]) g.add(box(0.08, 1.0, 0.08, wood, x, 0.5, z));
  if (o.computer !== false) { const scr = M('#1a2a4a', { emissive: o.screen || '#3a7aff', emissiveIntensity: 0.9 }); g.add(box(1.1, 0.7, 0.06, M('#222'), 0, 1.5, -0.35), box(1.0, 0.6, 0.02, scr, 0, 1.5, -0.31), box(0.1, 0.3, 0.1, M('#222'), 0, 1.15, -0.38)); g.screen = scr; } return g; }
export function shelf(o = {}) { const g = new THREE.Group(), r = rng(o.seed || 1); g.add(box(o.w || 6, 3, 0.8, M('#d8d8d8'), 0, 1.5, 0)); g.items = []; const cols = ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#e67e22', '#9b59b6', '#ffffff'];
  for (let row = 0; row < 4; row++) for (let k = 0; k < Math.round((o.w || 6) / 0.45); k++) { const it = box(0.32, 0.45, 0.3, M(cols[Math.floor(r() * cols.length)]), -(o.w || 6) / 2 + 0.3 + k * 0.45, 0.4 + row * 0.7, 0.5); g.add(it); g.items.push({ it, r: r() }); }
  g.empty = (k) => g.items.forEach(({ it, r }) => { it.visible = r > k; }); return g; }
export function heart(o = {}) { const sh = new THREE.Shape(); sh.moveTo(0, 0.5); sh.bezierCurveTo(0, 0.8, -0.5, 1, -0.9, 0.7); sh.bezierCurveTo(-1.3, 0.3, -0.9, -0.3, 0, -1); sh.bezierCurveTo(0.9, -0.3, 1.3, 0.3, 0.9, 0.7); sh.bezierCurveTo(0.5, 1, 0, 0.8, 0, 0.5);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.25, bevelSegments: 6 }); geo.center(); const g = new THREE.Group(); const m = mesh(geo, M(o.color || '#d6303a', { roughness: 0.35, emissive: '#5a0a10', emissiveIntensity: 0.4 })); g.add(m);
  g.update = (t, u = {}) => { const rate = u.rate ?? 1.2, k = Math.max(0, Math.sin(t * rate * Math.PI * 2)) ** 6; m.scale.setScalar(1 + k * (u.amp ?? 0.12)); }; return g; }
export function saltShaker(o = {}) { const g = new THREE.Group(); const glass = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, roughness: 0.05 }); g.add(cyl(0.5, 1.4, glass, 0, 0.7, 0), cyl(0.42, 1.0, M('#ffffff'), 0, 0.55, 0), cyl(0.52, 0.4, M('#c0c6ce', { metalness: 0.8, roughness: 0.25 }), 0, 1.55, 0)); return g; }
export function compass(o = {}) { const g = new THREE.Group(); g.add(cyl(1.6, 0.3, M('#b8862a', { metalness: 0.8, roughness: 0.3 }), 0, 0.15, 0)); const face = new THREE.Mesh(new THREE.CircleGeometry(1.45, 40), new THREE.MeshStandardMaterial({ map: T.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', 128, 34); c.fillText('S', 128, 222); c.fillText('E', 222, 128); c.fillText('W', 34, 128); }) }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.31; g.add(face); const nd = new THREE.Group(); nd.position.y = 0.36; g.add(nd); const red = mesh(new THREE.ConeGeometry(0.12, 1.1, 4), M('#d63031'), 0, 0, -0.55); red.rotation.x = -Math.PI / 2; const wh = mesh(new THREE.ConeGeometry(0.12, 1.1, 4), M('#ecf0f1'), 0, 0, 0.55); wh.rotation.x = Math.PI / 2; nd.add(red, wh);
  g.update = (t, u = {}) => { nd.rotation.y = u.spin ? t * u.spin * 6 + Math.sin(t * 7) * 2 : Math.sin(t * 2) * 0.06; }; return g; }
export function bear(o = {}) { const g = new THREE.Group(); const fur = M(o.color || '#5a3a22'); g.add(sph(1, fur, 0, 1, 0)); g.children[0].scale.set(1.1, 0.9, 1.5); const hd = sph(0.55, fur, 0, 1.4, 1.4); g.add(hd); g.add(sph(0.18, fur, -0.35, 1.9, 1.4), sph(0.18, fur, 0.35, 1.9, 1.4), sph(0.2, M('#3a2412'), 0, 1.3, 1.9)); for (const [x, z] of [[-0.6, 0.8], [0.6, 0.8], [-0.6, -0.8], [0.6, -0.8]]) g.add(cyl(0.25, 0.7, fur, x, 0.35, z)); g.update = (t) => { g.children[0].scale.y = 0.9 + Math.sin(t * 1.2) * 0.03; }; return g; }
export function seal(o = {}) { const g = new THREE.Group(); const m = M('#6a6e78'); const b = sph(0.6, m, 0, 0.5, 0); b.scale.set(0.8, 0.7, 1.8); g.add(b); g.add(sph(0.35, m, 0, 0.8, 1.1)); return g; }
export function dolphin(o = {}) { const g = new THREE.Group(); const m = M('#7a8ea8', { roughness: 0.3 }); const b = sph(0.7, m); b.scale.set(0.6, 0.6, 2.2); g.add(b); const f = mesh(new THREE.ConeGeometry(0.25, 0.7, 4), m, 0, 0.55, 0); g.add(f); return g; }
export function pod(o = {}) { const g = new THREE.Group(); g.add(mesh(new THREE.CapsuleGeometry(0.9, 2.4, 8, 16), new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.2 }))); g.children[0].rotation.x = Math.PI / 2; g.add(box(2.0, 0.4, 4.4, M('#d0d6de', { metalness: 0.5 }), 0, -0.85, 0)); const lt = new THREE.MeshBasicMaterial({ color: '#3fe0ff' }); g.add(box(1.6, 0.06, 0.06, lt, 0, -0.62, 2.1)); return g; }
export function bubble(text, o = {}) { // floating thought bubble sprite with text
  const tex = T.canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(w / 2, h * 0.42, w * 0.46, h * 0.36, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(w * 0.3, h * 0.86, 18, 0, 7); c.fill(); c.beginPath(); c.arc(w * 0.22, h * 0.96, 9, 0, 7); c.fill(); c.fillStyle = o.color || '#111118'; const L = String(text).split('\n'); let fs = o.font || 96; c.font = `400 ${fs}px Anton, sans-serif`; while (fs > 30 && Math.max(...L.map(x => c.measureText(x).width)) > w * 0.78) { fs -= 4; c.font = `400 ${fs}px Anton, sans-serif`; } c.textAlign = 'center'; c.textBaseline = 'middle'; L.forEach((s, i) => c.fillText(s, w / 2, h * 0.43 + (i - (L.length - 1) / 2) * fs * 1.05)); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(0.8, 0.8, 0.8) })); s.renderOrder = 4; s.scale.set(o.w || 2.4, (o.w || 2.4) * 300 / 512, 1); return s; }
export function priceTag(text, o = {}) { const tex = T.canvasTex(512, 256, (c, w, h) => { c.fillStyle = o.bg || '#ffd23f'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 120px Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 6); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false })); s.scale.set(o.w || 2, (o.w || 2) / 2, 1); return s; }
export function conveyor(o = {}) { const g = new THREE.Group(); const L = o.len || 30; g.add(box(2.4, 0.9, L, M('#2a2f3a', { metalness: 0.4 }), 0, 0.45, 0)); g.add(box(2.2, 0.06, L, M('#111'), 0, 0.92, 0)); const boxes = []; for (let k = 0; k < (o.count || 12); k++) { const b = box(1.1, 0.9, 1.1, M('#c8955a'), 0, 1.4, 0); g.add(b); boxes.push(b); }
  g.update = (t) => boxes.forEach((b, k) => { b.position.z = ((k * L / boxes.length + t * 2.2) % L) - L / 2; }); return g; }
export function robotArm(o = {}) { const g = new THREE.Group(); const m = M(o.color || '#f39c12', { metalness: 0.4, roughness: 0.4 }), dk = M('#2a2f3a'); g.add(cyl(0.6, 0.5, dk, 0, 0.25, 0)); const a1 = new THREE.Group(); a1.position.y = 0.5; g.add(a1); a1.add(box(0.4, 2.2, 0.4, m, 0, 1.1, 0)); const a2 = new THREE.Group(); a2.position.y = 2.2; a1.add(a2); a2.add(sph(0.3, dk), box(0.3, 0.3, 1.8, m, 0, 0, 0.9)); const tip = sph(0.18, new THREE.MeshBasicMaterial({ color: '#ffb84a' }), 0, 0, 1.85); a2.add(tip);
  g.update = (t) => { const s = (o.seed || 0); a1.rotation.y = Math.sin(t * 1.6 + s) * 0.9; a1.rotation.x = 0.3 + Math.sin(t * 2.1 + s) * 0.25; a2.rotation.x = 0.6 + Math.sin(t * 2.6 + s) * 0.4; }; g.tip = tip; return g; }
export function calendar(o = {}) { const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; const g = new THREE.Group(); g.tiles = [];
  days.forEach((d, i) => { const work = i < (o.work ?? 5); const col = work ? '#3a4a6a' : '#27ae60'; const m = new THREE.MeshStandardMaterial({ map: T.canvasTex(256, 256, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = '900 64px Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d, w / 2, h * 0.38); c.font = '900 40px Nunito, sans-serif'; c.fillText(work ? 'WORK' : 'FREE', w / 2, h * 0.72); }), roughness: 0.6 });
    const tl = box(1.6, 1.6, 0.3, m, (i - 3) * 1.85, 1.2, 0); g.add(tl); g.tiles.push({ tl, d }); });
  g.setWork = (n) => g.tiles.forEach(({ tl }, i) => { const work = i < n; tl.material.map = T.canvasTex(256, 256, (c, w, h) => { c.fillStyle = work ? '#3a4a6a' : '#27ae60'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 64px Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(days[i], w / 2, h * 0.38); c.font = '900 40px Nunito, sans-serif'; c.fillText(work ? 'WORK' : 'FREE', w / 2, h * 0.72); }); tl.material.needsUpdate = true; });
  const _sw = g.setWork; g.setWork = (n) => { n = Math.round(n); if (g._n !== n) { g._n = n; _sw(n); } }; return g; }
export function cards(o = {}) { const g = new THREE.Group(), r = rng(o.seed || 9); for (let k = 0; k < (o.count || 10); k++) { const c = box(0.6, 0.02, 0.85, M(k % 3 ? '#ffffff' : '#c0392b'), (r() - 0.5) * 3, 1.03 + k * 0.005, (r() - 0.5) * 1.6); c.rotation.y = r() * 3; g.add(c); } for (let k = 0; k < 12; k++) g.add(cyl(0.18, 0.05 * (1 + k % 4), M(['#e74c3c', '#2c3e50', '#27ae60'][k % 3]), -1.5 + (k % 4) * 0.4, 1.05, 1 + Math.floor(k / 4) * 0.4)); return g; }
