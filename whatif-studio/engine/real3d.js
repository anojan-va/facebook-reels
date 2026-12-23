// engine/real3d.js — photoreal kit for Three.js shots: HDRI image-based lighting (PMREM), grounded HDRI sky,
// full PBR texture sets (albedo sRGB + normal + ARM linear), procedural roughness/grime, tone mapping,
// tight soft shadows and a post stack (GTAO ambient occlusion -> bloom -> output/tone map -> SMAA).
// Assets: CC0 Poly Haven files fetched by tools/ph_fetch.py into /assets3d (not committed).
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GroundedSkybox } from 'three/addons/objects/GroundedSkybox.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };

const TL = new THREE.TextureLoader(), GL = new GLTFLoader();
export const loadHDR = async (url) => { const t = await new RGBELoader().loadAsync(url); t.mapping = THREE.EquirectangularReflectionMapping; return t; };
export async function loadGLTF(url) { const g = await GL.loadAsync(url); g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; }

// PBR set from a Poly Haven texture folder: diff (sRGB), nor_gl, arm (R=AO, G=roughness, B=metal) — all data maps linear.
const _sets = {};
export async function loadSet(dir) {
  if (_sets[dir]) return _sets[dir];
  const ld = async (f, srgb) => { try { const t = await TL.loadAsync(`${dir}/${f}.jpg`); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; } catch { return null; } };
  const [map, normalMap, arm] = await Promise.all([ld('diff', true), ld('nor_gl', false), ld('arm', false)]);
  return (_sets[dir] = { map, normalMap, arm });
}
// material from a set; rep = metres per tile (UVs are in metres) or [u,v] repeat
export function pbr(set, o = {}) {
  const { rep = [1, 1], tint, normal = 1, rough = 1, metal = 0, env = 1, physical = false, ...rest } = o;
  const R = Array.isArray(rep) ? rep : [1 / rep, 1 / rep];
  const cl = (t) => { if (!t) return null; const c = t.clone(); c.repeat.set(R[0], R[1]); c.needsUpdate = true; return c; };
  const arm = cl(set.arm);
  const M = new (physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({
    map: cl(set.map), normalMap: cl(set.normalMap), normalScale: new THREE.Vector2(normal, normal),
    aoMap: arm, aoMapIntensity: 1, roughnessMap: arm, roughness: rough, metalnessMap: metal ? arm : null, metalness: metal,
    color: tint ? new THREE.Color(tint) : new THREE.Color(1, 1, 1), envMapIntensity: env, ...rest });
  if (o.antiTile) antiTile(M);
  return M;
}
// break visible texture repetition: blend two rotated/scaled samples of the albedo with a low-frequency noise mask
export function antiTile(M) {
  M.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec2 uvA = vMapUv; vec2 uvB = mat2(0.8, -0.6, 0.6, 0.8) * vMapUv * 0.43 + vec2(0.37, 0.71);
        vec2 q = vMapUv * 0.23; vec2 i0 = floor(q), f0 = fract(q); f0 = f0 * f0 * (3.0 - 2.0 * f0);
        float h00 = fract(sin(dot(i0, vec2(127.1, 311.7))) * 43758.5), h10 = fract(sin(dot(i0 + vec2(1, 0), vec2(127.1, 311.7))) * 43758.5);
        float h01 = fract(sin(dot(i0 + vec2(0, 1), vec2(127.1, 311.7))) * 43758.5), h11 = fract(sin(dot(i0 + vec2(1, 1), vec2(127.1, 311.7))) * 43758.5);
        float nz = mix(mix(h00, h10, f0.x), mix(h01, h11, f0.x), f0.y);
        vec4 tA = texture2D(map, uvA), tB = texture2D(map, uvB);
        vec4 sampledDiffuseColor = mix(tA, tB, smoothstep(0.3, 0.7, nz));
        sampledDiffuseColor.rgb *= 0.86 + 0.28 * nz;
        diffuseColor *= sampledDiffuseColor;
      #endif`);
  };
  M.customProgramCacheKey = () => 'antitile';
}
// seeded value-noise canvas -> grayscale texture (roughness / grime / bump breakup)
export function rngf(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function noiseCanvas(size = 256, o = {}) {
  const { seed = 1, octaves = 5, lo = 0, hi = 1, contrast = 1, scale = 4 } = o; const r = rngf(seed);
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), img = g.createImageData(size, size);
  const grids = []; for (let k = 0; k < octaves; k++) { const n = scale * 2 ** k; const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); grids.push([n, a]); }
  const sm = x => x * x * (3 - 2 * x);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0, w = 0, amp = 1;
    for (const [n, a] of grids) { const fx = x / size * n, fy = y / size * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = sm(fx - x0), ty = sm(fy - y0);
      const g2 = (i, j) => a[((j % n + n) % n) * n + ((i % n + n) % n)];
      v += amp * ((g2(x0, y0) * (1 - tx) + g2(x0 + 1, y0) * tx) * (1 - ty) + (g2(x0, y0 + 1) * (1 - tx) + g2(x0 + 1, y0 + 1) * tx) * ty); w += amp; amp *= 0.55; }
    v = (v / w - 0.5) * contrast + 0.5; v = lo + (hi - lo) * Math.min(1, Math.max(0, v)); const p = (y * size + x) * 4;
    img.data[p] = img.data[p + 1] = img.data[p + 2] = v * 255; img.data[p + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
export function canvasTexture(c, o = {}) { const t = new THREE.CanvasTexture(c); t.colorSpace = o.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (o.rep) t.repeat.set(...o.rep); t.anisotropy = 8; return t; }
export const noiseTex = (o = {}) => canvasTexture(noiseCanvas(o.size || 256, o), o);
// tangent-space normal map from a height canvas (for water ripples, hammered metal...)
export function normalFromHeight(c, strength = 2) {
  const s = c.width, src = c.getContext('2d').getImageData(0, 0, s, s).data, out = document.createElement('canvas'); out.width = out.height = s;
  const g = out.getContext('2d'), img = g.createImageData(s, s); const h = (x, y) => src[(((y + s) % s) * s + ((x + s) % s)) * 4] / 255;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const dx = (h(x + 1, y) - h(x - 1, y)) * strength, dy = (h(x, y + 1) - h(x, y - 1)) * strength; const n = new THREE.Vector3(-dx, -dy, 1).normalize(); const p = (y * s + x) * 4;
    img.data[p] = (n.x * 0.5 + 0.5) * 255; img.data[p + 1] = (n.y * 0.5 + 0.5) * 255; img.data[p + 2] = (n.z * 0.5 + 0.5) * 255; img.data[p + 3] = 255; }
  g.putImageData(img, 0, 0); return canvasTexture(out);
}

// renderer + scene + post stack. o: { hdr (equirect DataTexture), envIntensity, exposure, tone:'agx'|'aces', sky:{height,radius}, ao, bloom }
export function realStage(R, W, H, o = {}) {
  R.toneMapping = o.tone === 'aces' ? THREE.ACESFilmicToneMapping : THREE.AgXToneMapping; R.toneMappingExposure = o.exposure ?? 1.0;
  R.outputColorSpace = THREE.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const pm = new THREE.PMREMGenerator(R); pm.compileEquirectangularShader();
  const envs = {}; for (const [k, t] of Object.entries(o.hdrs || {})) envs[k] = pm.fromEquirectangular(t).texture;
  const scene = new THREE.Scene(); scene.environment = envs[o.env || Object.keys(envs)[0]]; scene.environmentIntensity = o.envIntensity ?? 1;
  const camera = new THREE.PerspectiveCamera(o.fov || 40, W / H, 0.05, 600);
  let sky = null; if (o.skyHdr) { sky = new GroundedSkybox(o.skyHdr, o.sky?.height ?? 2, o.sky?.radius ?? 120, 96); sky.position.y = (o.sky?.height ?? 2) - 0.01; sky.material.depthWrite = false; sky.renderOrder = -10; sky.userData.noAO = true; scene.add(sky); }
  const sun = new THREE.DirectionalLight(0xfff1dc, o.sunIntensity ?? 3); sun.castShadow = true; sun.shadow.mapSize.set(o.shadowRes || 2048, o.shadowRes || 2048);
  sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const sunDir = new THREE.Vector3(...(o.sunDir || [0.6, 0.5, 0.6])).normalize();
  // tight shadow frustum around a focus point (per shot) -> crisp contact shadows
  const focusShadow = (c, size = 8) => { const p = new THREE.Vector3(...c); sun.position.copy(p).addScaledVector(sunDir, 40); sun.target.position.copy(p); sun.target.updateMatrixWorld();
    Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 90 }); sun.shadow.camera.updateProjectionMatrix(); };
  focusShadow([0, 0, 0], 10);
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: o.msaa ?? 0 });
  const composer = new EffectComposer(R, rt); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  let gtao = null;
  if (o.ao !== false) { gtao = new GTAOPass(scene, camera, W, H); gtao.output = GTAOPass.OUTPUT.Default; gtao.blendIntensity = o.aoIntensity ?? 1.0;
    gtao.updateGtaoMaterial({ radius: o.aoRadius ?? 0.6, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: o.aoSamples ?? 12 });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: 12 }); composer.addPass(gtao);
    // keep the HDRI sky, rain and see-through water out of the AO depth/normal pass (they would black out or smear)
    const ov = gtao.overrideVisibility.bind(gtao); gtao.overrideVisibility = () => { ov(); scene.traverse(x => { if (x.userData.noAO || (x.material && !Array.isArray(x.material) && x.material.transparent)) x.visible = false; }); }; }
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), o.bloom ?? 0.22, 0.45, o.bloomThreshold ?? 1.6); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  if (o.smaa !== false) composer.addPass(new SMAAPass(W, H));
  return { scene, camera, composer, sun, sunDir, envs, sky, gtao, bloom, focusShadow, render: () => composer.render(), dispose: () => {} };
}

export const box = (w, h, d, m, r = 0.01, seg = 2) => { const g = r > 0 ? new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d); const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; return me; };
// UVs in metres for any geometry (box-projected by dominant normal) so tiled PBR sets keep real-world scale
export function metreUV(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal; const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); } uv[i * 2] = u; uv[i * 2 + 1] = v; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
export function project(camera, v, W, H) { const p = new THREE.Vector3(...v).project(camera); return { x: (p.x * 0.5 + 0.5) * W, y: (0.5 - p.y * 0.5) * H, front: p.z < 1 && p.z > -1 }; }
