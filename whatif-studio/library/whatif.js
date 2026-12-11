// library/whatif.js — plan-driven 3D shots. tools/plan_shots.py turns story/plan.json into shots.json,
// writing each shot's world / camera / events / gfx into shot.params (all times are shot-local seconds).
// A project's scenes/shots/plan.js just calls registerPlan() and every shot in shots.json renders from its params.
import { registerShot, E, V, clamp, lerp, ease, prog } from '/engine/core.js';
import * as W from '/engine/world3d.js';
import * as MG from '/engine/mograph.js';
import { WORLDS } from '/library/worlds.js';
const THREE = W.THREE;

const v3 = (a) => new THREE.Vector3(...a);
function anchorPos(st, a, fallback) { if (!a) return v3(fallback); if (Array.isArray(a)) return v3(a); const o = st.world.anchors[a]; if (!o) return v3(fallback); if (Array.isArray(o)) return v3(o); const p = new THREE.Vector3(); o.getWorldPosition(p); return p; }
function makeEv(events = []) { const m = {}; events.forEach(e => (m[e.e] = e)); return (lt) => (name) => { const e = m[name]; if (!e) return 0; return ease.inOut(clamp((lt - e.at) / (e.dur || 0.8))); }; }

// camera presets around a focus point. c = { type, focus, d, h, a (angle rad), from, to, fov, ease }
function camera(st, cam = {}, lt, dur) {
  const w = st.world, C = st.stage.camera; const f = anchorPos(st, cam.focus, w.focus); const d = cam.d ?? w.dist, h = cam.h ?? w.height, a0 = cam.a ?? 0.0;
  const p = (cam.ease === 'linear' ? clamp : ease.sine)(clamp(lt / Math.max(0.5, dur)));
  let pos, look = f.clone().add(v3(cam.look || [0, 0, 0]));
  const at = (ang, dist, hh) => f.clone().add(new THREE.Vector3(Math.sin(ang) * dist, hh, Math.cos(ang) * dist));
  switch (cam.type || 'push') {
    case 'push': pos = at(a0, d * lerp(cam.from ?? 1.25, cam.to ?? 0.85, p), h); break;
    case 'pull': pos = at(a0, d * lerp(cam.from ?? 0.8, cam.to ?? 1.3, p), h * lerp(1, 1.2, p)); break;
    case 'orbit': pos = at(lerp(cam.from ?? a0 - 0.5, cam.to ?? a0 + 0.5, p), d, h); break;
    case 'crane': pos = at(a0, d, lerp(cam.from ?? h * 0.2, cam.to ?? h * 2.2, p)); break;
    case 'low': pos = at(a0 + lerp(-0.15, 0.15, p), d * lerp(1.1, 0.9, p), cam.h ?? 0.4); look = f.clone().add(v3([0, (cam.up ?? 1.2), 0])); break;
    case 'slide': { const s = lerp(cam.from ?? -1, cam.to ?? 1, p) * (cam.span ?? d * 0.35); const side = new THREE.Vector3(Math.cos(a0), 0, -Math.sin(a0)); pos = at(a0, d, h).add(side.clone().multiplyScalar(s)); look = look.add(side.multiplyScalar(s * 0.6)); break; }
    case 'top': pos = f.clone().add(new THREE.Vector3(Math.sin(a0 + p * 0.4) * d * 0.15, d * lerp(1.15, 0.9, p), Math.cos(a0 + p * 0.4) * d * 0.15)); break;
    case 'keys': { const k = cam.keys; const i = k.findIndex(x => x[0] > lt); const A = i <= 0 ? k[Math.max(0, i === -1 ? k.length - 1 : 0)] : k[i - 1], B = i <= 0 ? A : k[i]; const q = B === A ? 1 : ease.inOut((lt - A[0]) / (B[0] - A[0])); pos = v3(A[1]).lerp(v3(B[1]), q); look = v3(A[2] || w.focus).lerp(v3(B[2] || w.focus), q); break; }
    default: pos = at(a0, d, h);
  }
  // shakes on beats
  (cam.shake || []).forEach(s => { const k = clamp((lt - s.at) / (s.dur || 0.6)); if (k > 0 && k < 1) { const amp = (s.amp ?? 0.15) * (1 - k) * d * 0.1; pos.x += Math.sin(lt * 61) * amp; pos.y += Math.sin(lt * 47 + 1) * amp; } });
  C.position.copy(pos); C.lookAt(look); if (cam.fov && C.fov !== cam.fov) { C.fov = cam.fov; C.updateProjectionMatrix(); }
}

const yPos = (y) => (y == null ? E.H * 0.3 : y <= 1 ? E.H * y : y);
function gfx(g, lt, list = [], st) {
  for (const x of list) {
    const at = x.at ?? 0, out = x.out ?? null, y = yPos(x.y);
    switch (x.t) {
      case 'kin': MG.kinetic(g, lt, x.text, { y, at, out, wordTimes: x.wt, hi: x.hi || [], size: x.size || V(118, 118), hiColor: x.hiColor || MG.MG.hot, color: x.color || '#ffffff' }); break;
      case 'ct': MG.counter(g, lt, { at, out, y, from: x.from ?? 0, to: x.to, dur: x.dur ?? 1.2, prefix: x.prefix || '', suffix: x.suffix || '', label: x.label || '', decimals: x.decimals ?? x.dec ?? 0, size: x.size || 150, color: x.color || MG.MG.hot }); break;
      case 'chip': MG.chip(g, lt, x.text, { at, out, y: x.y != null ? yPos(x.y) : V(80, 330), x: x.x ?? (x.align === 'center' ? E.W / 2 : 70), align: x.align || 'left', bg: x.bg || MG.MG.red, size: x.size || 50 }); break;
      case 'stamp': MG.stamp(g, lt, x.text, { at, out, y: x.y != null ? yPos(x.y) : E.H * 0.26, size: x.size || 72, color: x.color || '#ffffff' }); break;
      case 'banner': MG.banner(g, lt, x.text, { at, out, y: x.y != null ? yPos(x.y) : E.H * 0.42, color: x.color || MG.MG.red }); break;
      case 'bar': MG.meterBar(g, lt, { at, out, label: x.label, value: x.value, y: x.y != null ? yPos(x.y) : E.H * 0.33, color: x.color || MG.MG.hot, valueText: x.vt ?? null }); break;
      case 'steps': MG.steps(g, lt, x.items, { at, out, every: x.every ?? 0.6, y: x.y != null ? yPos(x.y) : E.H * 0.2 }); break;
      case 'call': { const p = st && W.toScreen(anchorPos(st, x.anchor, [0, 0, 0]).add(v3(x.off || [0, 0, 0])).toArray(), st.stage.camera); if (p && p[2]) MG.callout(g, lt, [p[0], p[1]], x.text, { at, out, dx: x.dx ?? 220, dy: x.dy ?? -200, sub: x.sub || '', color: x.color || MG.MG.hot }); break; }
      case 'ret': { const p = st && W.toScreen(anchorPos(st, x.anchor, [0, 0, 0]).toArray(), st.stage.camera); if (p && p[2]) MG.reticle(g, lt, [p[0], p[1]], { at, out, r: x.r || 90, label: x.label || '', color: x.color || MG.MG.cyan }); break; }
      case 'flash': MG.flash(g, lt, at, x.dur ?? 0.35, x.color || '#ffffff'); break;
      case 'glitch': MG.glitch(g, lt, at, x.dur ?? 0.4, x.amount ?? 1); break;
      case 'tint': { const k = clamp((lt - at) / (x.dur || 0.6)) * (out != null ? clamp(1 - (lt - out) / 0.4) : 1); if (k > 0) { g.save(); g.globalAlpha = k * (x.a ?? 0.35); g.fillStyle = x.color || '#ff2020'; g.fillRect(0, 0, E.W, E.H); g.restore(); } break; }
      case 'xmark': { const k = clamp((lt - at) / 0.25); if (k > 0 && (out == null || lt < out)) { g.save(); g.translate(x.x ?? E.W / 2, yPos(x.y ?? 0.42)); g.scale(ease.outBack(k), ease.outBack(k)); g.strokeStyle = '#ff3b3b'; g.lineCap = 'round'; g.lineWidth = 34; const r = x.r || 150; g.beginPath(); g.moveTo(-r, -r); g.lineTo(r, r); g.moveTo(r, -r); g.lineTo(-r, r); g.shadowColor = '#000'; g.shadowBlur = 20; g.stroke(); g.restore(); } break; }
      case 'check': { const k = clamp((lt - at) / 0.3); if (k > 0 && (out == null || lt < out)) { g.save(); g.translate(x.x ?? E.W / 2, yPos(x.y ?? 0.42)); g.scale(ease.outBack(k), ease.outBack(k)); g.strokeStyle = '#3ddc84'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 36; const r = x.r || 130; g.beginPath(); g.moveTo(-r, 0); g.lineTo(-r * 0.3, r * 0.65); g.lineTo(r, -r * 0.7); g.shadowColor = '#000'; g.shadowBlur = 20; g.stroke(); g.restore(); } break; }
    }
  }
}

export function planShot() {
  return {
    kind: '3d',
    init(T, info) { const P = info; const world = WORLDS[P.world || 'space'](T, P.w || {}); return { world, stage: world.stage, ev: makeEv(P.events), dispose: () => {} }; },
    draw(st, lt, info) { const P = info; const ev = st.ev(lt); st.world.update(lt + (P.tOff || 0), ev, info); camera(st, P.cam || {}, lt, info.dur); },
    overlay(g, lt, info, st) { gfx(g, lt, info.gfx, st); },
  };
}
export function registerPlan(shots) { shots.forEach(s => registerShot(s.id, planShot())); }
