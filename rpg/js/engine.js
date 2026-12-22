// Bildaufbau: 3D-Szene mit Pixelfiguren, Tiefenunschärfe, Leuchten und Schnee.
import * as THREE from './three.module.min.js';
export { THREE };
export const stage = document.getElementById('stage'), cv = document.getElementById('gl');
export const view = { w: 0, h: 0, rot: false };
export const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = true;
export const gfx = { quality: 1, focus: 15, dof: 1, bloom: .9, fade: 0, fadeCol: new THREE.Color(0x05070d), tint: new THREE.Color(1, 1, 1), warp: 0 };

const RT = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
const main = RT({ depthBuffer: true }); main.depthTexture = new THREE.DepthTexture(4, 4); main.depthTexture.type = THREE.UnsignedIntType;
const qa = RT(), qb = RT(), ba = RT(), bb = RT();
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), quadScene = new THREE.Scene(); quadScene.add(quad); quad.frustumCulled = false;
const V = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const blurMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, vertexShader: V, fragmentShader: `
  varying vec2 v; uniform sampler2D t; uniform vec2 d; uniform float th;
  vec3 s(vec2 p){ vec3 c=min(texture2D(t,p).rgb,vec3(4.)); if(th>0.){ float m=max(c.r,max(c.g,c.b)); c*=smoothstep(th,th+.5,m); } return c; }
  void main(){ vec3 c=s(v)*.2; c+=(s(v+d*1.4)+s(v-d*1.4))*.21; c+=(s(v+d*3.3)+s(v-d*3.3))*.13; c+=(s(v+d*5.2)+s(v-d*5.2))*.06; gl_FragColor=vec4(c,1.); }` });
const compMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, z: { value: null }, q: { value: null }, b: { value: null }, near: { value: 1 }, far: { value: 100 }, focus: { value: 15 }, dof: { value: 1 }, bloom: { value: 1 }, fade: { value: 0 }, fc: { value: gfx.fadeCol }, tint: { value: gfx.tint }, warp: { value: 0 } }, vertexShader: V, fragmentShader: `
  varying vec2 v; uniform sampler2D t,z,q,b; uniform float near,far,focus,dof,bloom,fade,warp; uniform vec3 fc,tint;
  void main(){
    vec2 p=v; if(warp>0.){ vec2 k=p-.5; float r=length(k); float a=warp*6.*max(0.,.75-r); p=.5+mat2(cos(a),-sin(a),sin(a),cos(a))*k*(1.-warp*.6); }
    float d=texture2D(z,p).r; float vz=near*far/(far-d*(far-near));
    float c=clamp((abs(vz-focus)-focus*.13)/(focus*.42),0.,1.)*dof;
    vec3 col=mix(texture2D(t,p).rgb,texture2D(q,p).rgb,smoothstep(0.,1.,c));
    col+=texture2D(b,p).rgb*bloom;
    col*=tint; col=mix(col,col*col*(3.-2.*min(col,1.)),.35); col=col/(1.+max(vec3(0.),col-.8)*.55);
    vec2 g=v-.5; col*=1.-dot(g,g)*.55;
    col=mix(col,fc,fade);
    gl_FragColor=vec4(pow(max(col,0.),vec3(1./2.2)),1.);
  }` });

export function resize() {
  const iw = innerWidth, ih = innerHeight, coarse = matchMedia('(pointer: coarse)').matches;
  view.rot = coarse && ih > iw * 1.05;
  let w = view.rot ? ih : iw, h = view.rot ? iw : ih;
  if (!view.rot && w / h < 1.45) h = Math.round(w / 1.6); // schmale Fenster am Computer: Querformat behalten
  view.w = w; view.h = h; view.ox = view.rot ? 0 : (iw - w) / 2; view.oy = view.rot ? 0 : (ih - h) / 2;
  stage.style.cssText = `width:${w}px;height:${h}px;` + (view.rot ? `transform:translateX(${iw}px) rotate(90deg)` : `transform:translate(${view.ox}px,${view.oy}px)`);
  stage.style.setProperty('--u', Math.max(.78, Math.min(1.5, h / 430)));
  const q = Math.min(devicePixelRatio || 1, [900, 760, 480][2 - gfx.quality] ? [480, 760, 1000][gfx.quality] / h : 1);
  const W = Math.max(2, Math.round(w * q)), H = Math.max(2, Math.round(h * q));
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  main.setSize(W, H); main.depthTexture.image.width = W; main.depthTexture.image.height = H;
  qa.setSize(W >> 1, H >> 1); qb.setSize(W >> 1, H >> 1); ba.setSize(W >> 3, H >> 3); bb.setSize(W >> 3, H >> 3);
  if (cam) { cam.aspect = w / h; cam.updateProjectionMatrix(); }
}
export const cam = new THREE.PerspectiveCamera(28, 1.8, 1, 90);
addEventListener('resize', resize);
// Bildschirm-Koordinate -> Bühnen-Koordinate (auch wenn die Bühne gedreht ist)
export const toStage = (x, y) => view.rot ? [y, innerWidth - x] : [x - view.ox, y - view.oy];
export function project(v) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * view.w, (1 - p.y) / 2 * view.h]; }

export const extra = {}; // zusätzliche Zeichner, die direkt in die Szene malen (Effekseer)
function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }
export function render(scene) {
  renderer.setRenderTarget(main); renderer.render(scene, cam); extra.draw?.();
  const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  const B = (src, dst, dx, dy, th) => { blurMat.uniforms.t.value = src.texture; blurMat.uniforms.d.value.set(dx / dst.width, dy / dst.height); blurMat.uniforms.th.value = th; pass(blurMat, dst); };
  B(main, qa, 1, 0, 0); B(qa, qb, 0, 1, 0);
  if (gfx.quality) { B(qb, ba, 1, 0, .78); B(ba, bb, 0, 1, 0); B(bb, ba, 1.6, 0, 0); B(ba, bb, 0, 1.6, 0); }
  const u = compMat.uniforms; u.t.value = main.texture; u.z.value = main.depthTexture; u.q.value = qb.texture; u.b.value = bb.texture; u.near.value = cam.near; u.far.value = cam.far; u.focus.value = gfx.focus; u.dof.value = gfx.dof; u.bloom.value = gfx.quality ? gfx.bloom : 0; u.fade.value = gfx.fade; u.warp.value = gfx.warp;
  pass(compMat, null); renderer.shadowMap.autoUpdate = sh;
}

/* ---------- Texturen und Figuren ---------- */
const tcache = new Map();
export function T(c, rep) { // Pixel-Textur aus Zeichenfläche
  const k = c.k || 1; if (c.canvas) c = c._c ||= c.canvas();
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = rep ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter; t.generateMipmaps = !!rep; t.colorSpace = THREE.SRGBColorSpace;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0] / k, rep[1] / k); } return t;
}
export const memo = (k, f) => { if (!tcache.has(k)) tcache.set(k, f()); return tcache.get(k); };
export const PXU = 1 / 16;
const planes = {}; export const plane = (w, h) => planes[w + ',' + h] ||= new THREE.PlaneGeometry(w * PXU, h * PXU * 1.12).translate(0, h * PXU * 1.12 / 2, 0);
export function sprite(canvas, { w = canvas.width, h = canvas.height, cols = 1, rows = 1, lit = true, shadow = true, foot = 0 } = {}) {
  const map = T(canvas); map.repeat.set(1 / cols, 1 / rows);
  const mat = new (lit ? THREE.MeshLambertMaterial : THREE.MeshBasicMaterial)({ map, alphaTest: .5, side: THREE.DoubleSide });
  const m = new THREE.Mesh(plane(w, h), mat); m.castShadow = shadow; m.userData = { cols, rows, foot };
  m.frame = (c, r = 0) => { map.offset.set(c / cols, 1 - (r + 1) / rows); }; m.frame(0, 0); return m;
}
let blobTex; export function blob(r = .5) { blobTex ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 2, 16, 16, 16); q.addColorStop(0, 'rgba(10,18,40,.55)'); q.addColorStop(1, 'rgba(10,18,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })(); const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 1.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); m.position.y = .02; m.renderOrder = 1; return m; }
let glowTex; export function glow(color, size, op = .6) { glowTex ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, transparent: true, opacity: op, depthWrite: false })); s.scale.setScalar(size); return s; }
export function box(w, h, d, tex, { rep = true, top, em } = {}) { // Kasten mit Pixel-Textur (32px = 2 Einheiten)
  const mk = (t, a, b) => { if (typeof t === 'number') return new THREE.MeshLambertMaterial({ color: t }); return new THREE.MeshLambertMaterial({ map: T(t, rep ? [Math.max(.25, a / 2), Math.max(.25, b / 2)] : [1, 1]), emissive: em || 0 }); };
  const s = mk(tex, w, h), sd = mk(tex, d, h), tp = mk(top ?? tex, w, d);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sd, sd, tp, tp, s, s]); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; return m;
}
export function disposeScene(s) { s.traverse(o => { if (o.geometry && !Object.values(planes).includes(o.geometry)) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m.map && m.map !== blobTex && m.map !== glowTex) m.map.dispose(); m.dispose(); } }); }

/* ---------- Partikel ---------- */
export class Particles {
  constructor(atlas, n = 1400) {
    this.n = n; this.i = 0; this.p = Array.from({ length: n }, () => ({ life: 0 })); this.group = new THREE.Group();
    const map = new THREE.CanvasTexture(atlas); map.magFilter = map.minFilter = THREE.NearestFilter; map.generateMipmaps = false; map.flipY = false;
    this.lay = [THREE.AdditiveBlending, THREE.NormalBlending].map(bl => {
      const g = new THREE.BufferGeometry(), A = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a.array; };
      const o = { pos: A('position', 3), col: A('col', 4), dat: A('dat', 3), g };
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: bl, uniforms: { map: { value: map }, px: { value: 400 } }, vertexShader: `attribute vec4 col; attribute vec3 dat; varying vec4 c; varying vec2 f; varying float r; uniform float px; void main(){ c=col; r=dat.z; f=vec2(mod(dat.y,8.),floor(dat.y/8.)); vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=dat.x*px/-q.z; }`, fragmentShader: `uniform sampler2D map; varying vec4 c; varying vec2 f; varying float r; void main(){ vec2 p=gl_PointCoord-.5; float s=sin(r),k=cos(r); p=vec2(k*p.x+s*p.y,-s*p.x+k*p.y)+.5; if(p.x<0.||p.y<0.||p.x>1.||p.y>1.) discard; vec4 t=texture2D(map,(p+f)/vec2(8.,2.)); if(t.a<.3) discard; gl_FragColor=vec4(pow(t.rgb*c.rgb,vec3(2.2))*${bl === THREE.AdditiveBlending ? '1.5' : '1.'},c.a); }` });
      o.m = m; const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 5; this.group.add(pts); return o;
    });
  }
  // o: x,y,z, vx,vy,vz, g(Schwerkraft), drag, life, s0,s1(Größe), c0,c1(Farben), f(Bild), rot,vr, add, a0
  emit(o) { const q = this.p[this.i = (this.i + 1) % this.n]; Object.assign(q, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, life: 1, s0: .4, s1: 0, c0: 0xffffff, c1: null, f: 0, rot: 0, vr: 0, add: 1, a0: 1, floor: 0, upd: null }, o); q.max = q.life; if (q.c1 === null) q.c1 = q.c0; return q; }
  update(dt) {
    const px = renderer.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)); const cnt = [0, 0];
    for (const q of this.p) { if (q.life <= 0) continue; q.life -= dt; if (q.life <= 0) continue; q.vy -= q.g * dt; const d = Math.exp(-q.drag * dt); q.vx *= d; q.vy *= d; q.vz *= d; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rot += q.vr * dt; if (q.floor && q.y < .05) { q.y = .05; q.vy *= -.35; q.vx *= .6; } q.upd?.(q, dt);
      const L = this.lay[q.add ? 0 : 1], i = cnt[q.add ? 0 : 1]++, t = 1 - q.life / q.max; L.pos[i * 3] = q.x; L.pos[i * 3 + 1] = q.y; L.pos[i * 3 + 2] = q.z; const a = q.c0, b = q.c1; for (let k = 0; k < 3; k++) { const s = 16 - k * 8; L.col[i * 4 + k] = (((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) / 255; } L.col[i * 4 + 3] = q.a0 * Math.min(1, q.life / q.max * 3); L.dat[i * 3] = q.s0 + (q.s1 - q.s0) * t; L.dat[i * 3 + 1] = q.f; L.dat[i * 3 + 2] = q.rot; }
    this.lay.forEach((L, k) => { L.g.setDrawRange(0, cnt[k]); for (const a of ['position', 'col', 'dat']) L.g.attributes[a].needsUpdate = true; L.m.uniforms.px.value = px; });
  }
  clear() { for (const q of this.p) q.life = 0; }
}

/* ---------- Zeit ---------- */
export const clock = { t: 0, speed: 1 }; const tw = new Set(); export const tickers = new Set();
export const ease = { io: t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, out: t => 1 - (1 - t) ** 3, in: t => t * t, lin: t => t };
export function tween(dur, fn, e = ease.io) { return new Promise(res => tw.add({ t: 0, dur, fn: v => fn(e(v)), res })); }
export const wait = s => tween(s, () => { }, ease.lin);
export function stepTime(dt) { dt *= clock.speed; clock.t += dt; for (const q of [...tw]) { q.t += dt; const v = Math.min(1, q.t / q.dur); q.fn(v); if (v >= 1) { tw.delete(q); q.res(); } } for (const f of [...tickers]) f(dt); return dt; }
export const fade = (to, dur = .4, col) => { if (col !== undefined) gfx.fadeCol.set(col); const a = gfx.fade; return tween(dur, v => gfx.fade = a + (to - a) * v, ease.lin); };
