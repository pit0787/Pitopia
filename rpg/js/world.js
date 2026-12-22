// Erkunden: Figur bewegen, Begleiter laufen hinterher, Gegner streifen sichtbar umher.
import { THREE, cam, gfx, view, sprite, blob, memo, toStage, project, disposeScene, Particles, fade, PXU, plane } from './engine.js';
import * as P from './pixel.js';
import * as Wege from './wege.js';
import * as D from './data.js';
import { BUILD } from './maps.js';
import { ui, el, btn, flow, team, bar, portrait } from './ui.js';
import { sfx, music } from './audio.js';

export const W = { ctx: null, hero: null, on: false, camLock: null };
let S, hooks, acts; export const init = (s, h, a) => { S = s; hooks = h; acts = a; };
const parts = new Particles(P.fxAtlas(), 700); export { parts };

/* ---------- Steuerung ---------- */
const keys = new Set(), stick = { id: null, x: 0, y: 0, dx: 0, dy: 0, n: el('div', 'stick', el('i')) };
const hud = el('div', 'hud'), actB = btn('', () => doAct(), 'act'), whoB = el('div', 'who glass'), questB = el('div', 'quest'); hud.append(btn('Menü', () => hooks.menu(), 'menub'), whoB, questB, actB); hud.style.display = 'none'; ui.append(hud);
export function hudShow(v) { hud.style.display = v ? '' : 'none'; if (!v) stop(); }
export function hudUpdate() { const c = S.chars.hero, m = D.maxOf(c); if (!S.flags.wake) { whoB.style.display = 'none'; } else { whoB.style.display = ''; const b = el('div', '', `Level ${c.lv}`, bar(c.hp, m.hp), bar(c.mp, m.mp, 'mp')); b.style.width = '6.5em'; whoB.replaceChildren(portrait(D.look(c, S)), b); } questB.textContent = hooks.goal?.() || ''; }
function stop() { stick.id = null; stick.dx = stick.dy = 0; stick.n.remove(); keys.clear(); }
const KEY = { ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd', ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r' };
addEventListener('keydown', e => { if (!W.on || flow.busy) return; if (KEY[e.key]) { keys.add(KEY[e.key]); e.preventDefault(); } if ([' ', 'Enter', 'e'].includes(e.key) && !e.repeat) { e.preventDefault(); doAct(); } if (e.key === 'm' || e.key === 'Escape') hooks.menu(); });
addEventListener('keyup', e => keys.delete(KEY[e.key])); addEventListener('blur', () => keys.clear());
hud.style.pointerEvents = 'none';
const gl = document.getElementById('gl'); gl.addEventListener('pointerdown', e => { if (!W.on || flow.busy || stick.id !== null) return; const [x, y] = toStage(e.clientX, e.clientY); stick.id = e.pointerId; stick.t = performance.now(); stick.far = 0; stick.x = x; stick.y = y; stick.n.style.left = x + 'px'; stick.n.style.top = y + 'px'; hud.append(stick.n); try { gl.setPointerCapture(e.pointerId); } catch { } }); document.getElementById('ui').style.pointerEvents = 'none';
gl.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const [x, y] = toStage(e.clientX, e.clientY), R = 44; let dx = x - stick.x, dy = y - stick.y; const l = Math.hypot(dx, dy); if (l > 9) { stick.far = 1; ziel = null; } if (l > R) { dx *= R / l; dy *= R / l; } stick.dx = dx / R; stick.dy = dy / R; stick.n.firstChild.style.transform = `translate(${dx}px,${dy}px)`; });
for (const t of ['pointerup', 'pointercancel']) gl.addEventListener(t, e => { if (e.pointerId === stick.id) { if (t === 'pointerup' && !stick.far && performance.now() - stick.t < 350) tippe(stick.x, stick.y); stick.id = null; stick.dx = stick.dy = 0; stick.n.firstChild.style.transform = ''; stick.n.remove(); } });
/* Antippen: Boden = hinlaufen, Person oder Gegenstand = hinlaufen und ansprechen */
let ziel = null; const marke = new THREE.Mesh(new THREE.RingGeometry(.24, .36, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, depthWrite: false }));
export function tippe(x, y) {
  const c = W.ctx; if (!c || !W.on || flow.busy) return; let act = null, bd = 46; for (const a of c.acts) { if (a.off) continue; for (const h of [.4, 1.2]) { const [px, py] = project(new THREE.Vector3(a.x, h, a.z)), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; act = a; } } }
  if (act && act === near) return doAct(); const o = new THREE.Vector3(x / view.w * 2 - 1, 1 - y / view.h * 2, .5).unproject(cam).sub(cam.position), k = -cam.position.y / o.y, p = act ? { x: act.x, z: act.z } : { x: cam.position.x + o.x * k, z: cam.position.z + o.z * k }; if (!(k > 0)) return;
  gehe(p, act);
}
export function gehe(p, act) {
  const c = W.ctx, pfad = Wege.weg(W.hero.position, p); if (!pfad) return; const e = pfad[pfad.length - 1]; if (!act && Math.hypot(e.x - p.x, e.z - p.z) > 2) return; ziel = { pfad, i: 1, act, halt: 0 }; marke.position.set(act ? act.x : e.x, .04, act ? act.z : e.z); c.scene.add(marke); marke.t = 0;
}
function laufe(dt) { // nächste Richtung auf dem Weg
  const z = ziel, p = W.hero.position; if (z.act && near === z.act && Math.hypot(z.act.x - p.x, z.act.z - p.z) < z.act.r * .8) { ziel = null; doAct(); return [0, 0]; } let q = z.pfad[z.i]; while (q && Math.hypot(q.x - p.x, q.z - p.z) < .14) q = z.pfad[++z.i]; if (z.lx !== undefined && Math.hypot(z.lx - p.x, z.lz - p.z) < dt) z.halt += dt; z.lx = p.x; z.lz = p.z;
  if (!q || z.halt > .5) { ziel = null; if (z.act && near === z.act) doAct(); return [0, 0]; } const l = Math.hypot(q.x - p.x, q.z - p.z); return [(q.x - p.x) / l, (q.z - p.z) / l];
}
let near = null; function doAct() { if (near && !flow.busy && W.on) { const a = near; stop(); a.fn(a); } }

/* ---------- Figuren ---------- */
export function walker(look) { let m; if (look === 'dog' || look === 'cat') { const c = document.createElement('canvas'); c.width = 80; c.height = 30; for (const f of [0, 1]) P.pet(look, f).canvas(c, f * 40, 0); m = sprite(c, { w: 40, h: 30, cols: 2 }); m.pet = 1; } else m = sprite(P.walkSheet(look), { w: 48, h: 48, cols: 4, rows: 3 }); m.material.emissive.set(0xffffff); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = .2; const g = new THREE.Group(); g.add(m, blob(m.pet ? .7 : .55)); g.m = m; g.dir = 'd'; g.t = Math.random() * 9; g.look = look; return g; }
export function face(g, dir, f = 0) { g.dir = dir; if (g.m.pet) { g.m.frame(f % 2); if (dir === 'l') g.m.scale.x = -1; if (dir === 'r') g.m.scale.x = 1; return; } g.m.frame(f, dir === 'd' ? 0 : dir === 'u' ? 1 : 2); g.m.scale.x = dir === 'l' ? -1 : 1; }
export const dirTo = (dx, dz) => Math.abs(dx) > Math.abs(dz) * 1.1 ? (dx > 0 ? 'r' : 'l') : dz > 0 ? 'd' : 'u';

export function heroLook() { return S.flags.wake || S.flags.beyond ? D.look(S.chars.hero, S) : D.HEROLOOK[S.gender]; }
export function refreshTeam() { // nach Umziehen oder Teamwechsel neu zeichnen
  const c = W.ctx; if (!c || !W.hero) return; const p = W.hero.position.clone(), d = W.hero.dir; c.scene.remove(W.hero); W.hero = walker(heroLook()); W.hero.position.copy(p); face(W.hero, d); c.scene.add(W.hero); for (const f of W.fol || []) c.scene.remove(f); W.fol = c.inside && c.id !== 'gasthaus' && c.id !== 'schmiede' && c.id !== 'laden' ? [] : S.party.map(id => { const g = walker(D.look(S.chars[id], S)); g.position.copy(p); c.scene.add(g); return g; }); W.trail = []; if (c.id === 'gasthaus') W.fol.forEach(f => f.visible = false); hudUpdate();
}

let snow; function snowField() { const n = 420, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { a[i * 3] = Math.random() * 40; a[i * 3 + 1] = Math.random() * 14; a[i * 3 + 2] = Math.random() * 30; s[i] = .5 + Math.random(); } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1)); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: new THREE.Vector3() }, px: { value: 1 } }, vertexShader: 'attribute float s; uniform float t,px; uniform vec3 o; void main(){ vec3 p=position; p.x+=sin(t*.7*s+position.z)*1.2+t*.9; p.y-=t*1.5*s; p.z+=t*.25; p.x=mod(p.x-o.x,40.)+o.x-20.; p.y=mod(p.y,14.); p.z=mod(p.z-o.z,30.)+o.z-17.; vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=(.05+.07*s)*px/-q.z; }', fragmentShader: 'void main(){ gl_FragColor=vec4(.95,.97,1.,.85); }' }); const p = new THREE.Points(g, m); p.frustumCulled = false; return p; }

export async function load(id, x, z, dir = 'd', { quiet } = {}) {
  W.on = false; if (W.ctx) { W.ctx.scene.remove(parts.group); if (snow) W.ctx.scene.remove(snow); disposeScene(W.ctx.scene); } parts.clear();
  const c = W.ctx = BUILD[id](S, acts); S.map = id; S.x = x; S.z = z; S.dir = dir; c.scene.add(parts.group); c.trees = true;
  const s = c.sun; s.castShadow = true; s.shadow.mapSize.set(gfx.quality > 1 ? 2048 : 1024, gfx.quality > 1 ? 2048 : 1024); const q = s.shadow.camera; q.left = -17; q.right = 17; q.top = 15; q.bottom = -15; q.near = 1; q.far = 50; s.shadow.bias = -.0012; s.shadow.normalBias = .03; c.sunOff = s.position.clone().normalize().multiplyScalar(24);
  if (c.snow) { snow ||= snowField(); c.scene.add(snow); }
  for (const n of c.npcs) { const g = walker(n.look); g.position.set(n.x, 0, n.z); const d0 = n.dir === 's' ? (n.flip ? 'l' : 'r') : n.dir; face(g, d0); g.home = d0; n.g = g; c.scene.add(g); }
  c.foes = c.foes.filter((_, i) => !(S.gone?.[id] || []).includes(i)).map(([k, fx, fz], i) => spawnFoe(c, k, fx, fz, i));
  if (c.boss) { const b = foeMesh('frostwolf'); b.position.set(c.boss.x, 0, c.boss.z); b.m.scale.x = 1; c.scene.add(b); c.boss.g = b; }
  W.hero = walker(heroLook()); W.hero.position.set(x, 0, z); face(W.hero, dir); c.scene.add(W.hero); W.fol = []; W.trail = []; refreshTeam(); W.camLock = null; W.safe = 1.2; camera(1); music(c.music); near = null; ziel = null; marke.removeFromParent(); actB.style.display = 'none'; Wege.baue(c);
  if (!quiet) { hudShow(true); placeName(c.title); W.on = true; } return c;
}
export function placeName(t) { hud.querySelector('.place')?.remove(); hud.append(el('div', 'place', t)); }
const sheets = {}; function foeMesh(k) { const m = P.MON[k], s = sprite(sheets[k] ||= P.monSheet(k), { w: m.w, h: m.h, cols: 3 }), g = new THREE.Group(); s.material.emissive.set(0xffffff); s.material.emissiveMap = s.material.map; s.material.emissiveIntensity = .18; s.position.y = m.fly || 0; g.add(s, blob(m.w * PXU * .38)); g.m = s; return g; }
function spawnFoe(c, k, x, z, i) { const g = foeMesh(k); let n = 0; while (c.solid(x, z, .5) && n++ < 40) { x += (Math.random() - .5) * 2; z += (Math.random() - .5) * 2; } g.position.set(x, 0, z); c.scene.add(g); return { k, g, hx: x, hz: z, t: Math.random() * 3, vx: 0, vz: 0, i, calm: 0 }; }

function camera(k) { const c = W.ctx, q = c.cam; let t; if (W.camLock) return; const x = Math.max(q.minX, Math.min(q.maxX, W.hero.position.x)), z = Math.max(q.minZ, Math.min(q.maxZ, W.hero.position.z)); W.cx = W.cx === undefined || k === 1 ? x : W.cx + (x - W.cx) * k; W.cz = W.cz === undefined || k === 1 ? z : W.cz + (z - W.cz) * k; aim(W.cx, 1, W.cz, q.dist); }
export const PITCH = .6; export function aim(x, y, z, dist, pitch = PITCH) { cam.position.set(x, y + Math.sin(pitch) * dist, z + Math.cos(pitch) * dist); cam.lookAt(x, y, z); gfx.focus = dist; }

let stepT = 0;
export function update(dt) {
  const c = W.ctx; if (!c) return; const H = W.hero, free = W.on && !flow.busy; let mx = 0, mz = 0;
  if (free) { mx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + stick.dx; mz = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0) + stick.dy; if (mx || mz) ziel = null; else if (ziel) [mx, mz] = laufe(dt); } else ziel = null; if (marke.parent) { marke.t += dt; marke.scale.setScalar(1 + Math.sin(marke.t * 8) * .15); if (!ziel) marke.removeFromParent(); }
  const l = Math.hypot(mx, mz); if (l > .18) { const sp = (c.inside ? 4 : 5.4) * Math.min(1, l) * dt, dx = mx / l * sp, dz = mz / l * sp, p = H.position; if (!c.solid(p.x + dx, p.z)) p.x += dx; if (!c.solid(p.x, p.z + dz)) p.z += dz; H.t += dt * 8 * Math.min(1, l + .2); face(H, dirTo(mx, mz), (H.t | 0) % 4); stepT += dt; if (stepT > .3) { stepT = 0; sfx('step'); if (c.snow) for (let i = 0; i < 3; i++) parts.emit({ x: p.x + (Math.random() - .5) * .5, y: .1, z: p.z, vx: (Math.random() - .5), vy: .8 + Math.random() * .6, g: 4, life: .4, s0: .14, s1: .05, f: 0, c0: 0xffffff, add: 0 }); }
    const T = W.trail, last = T[0]; if (!last || Math.hypot(last.x - p.x, last.z - p.z) > .12) { T.unshift({ x: p.x, z: p.z, d: H.dir }); if (T.length > 60) T.pop(); } W.fol.forEach((f, i) => { const q = T[(i + 1) * 9]; if (!q) return; f.t += dt * 8; const mvd = Math.hypot(q.x - f.position.x, q.z - f.position.z) > .02; f.position.x += (q.x - f.position.x) * Math.min(1, dt * 12); f.position.z += (q.z - f.position.z) * Math.min(1, dt * 12); face(f, q.d, mvd ? (f.t | 0) % 4 : 0); });
  } else if (free) { face(H, H.dir, 0); W.fol.forEach(f => face(f, f.dir, 0)); }
  S.x = H.position.x; S.z = H.position.z; S.dir = H.dir;
  // Leute schauen dich an
  for (const n of c.npcs) { const dx = H.position.x - n.g.position.x, dz = H.position.z - n.g.position.z, d = Math.hypot(dx, dz); if (n.g.m.pet) { n.g.t += dt * 3; face(n.g, d < 2.4 ? (dx > 0 ? 'r' : 'l') : '', (n.g.t | 0) % 2); } else face(n.g, d < 2.6 ? dirTo(dx, dz) : n.g.home); }
  if (c.fire) { c.fire.scale.y = (c.fire.scale.x) * (1 + Math.sin(performance.now() / 90) * .08); if (Math.random() < dt * 9) parts.emit({ x: c.fire.position.x + (Math.random() - .5) * .7, y: c.fire.position.y + .8, z: c.fire.position.z + .1, vy: 1 + Math.random(), vx: (Math.random() - .5) * .5, life: .9, s0: .14, s1: .03, c0: 0xffd070, c1: 0xff4a1c }); }
  if (c.smoke) for (const [x, y, z] of c.smoke) if (Math.random() < dt * 2.4) parts.emit({ x, y, z, vx: .35, vy: .8, life: 3, s0: .4, s1: 1.4, f: 4, c0: 0xc8d0e4, c1: 0x8090b0, a0: .4, add: 0 });
  for (const f of c.anim) f(dt);
  // Gegner
  W.safe = Math.max(0, W.safe - dt); for (const f of c.foes) { const p = f.g.position, dx = H.position.x - p.x, dz = H.position.z - p.z, d = Math.hypot(dx, dz), F = P.MON[f.k]; f.t -= dt; f.calm = Math.max(0, f.calm - dt); const bold = D.FOES[f.k].lv >= S.chars.hero.lv - 4; let sp = 0;
    if (free && d < 5.2 && !f.calm && bold && !(W.safe > 0)) { if (!f.see) { f.see = 1; f.bang = .7; sfx('no'); } f.vx = dx / d; f.vz = dz / d; if ((f.pt = (f.pt || 0) - dt) <= 0) { f.pt = .3; f.weg = Wege.weg(p, H.position); f.wi = 1; } const q = f.weg?.[f.wi]; if (q && f.wi < f.weg.length - 1) { const l = Math.hypot(q.x - p.x, q.z - p.z); if (l < .15) f.wi++; else { f.vx = (q.x - p.x) / l; f.vz = (q.z - p.z) / l; } } sp = { hase: 2.9, ratte: 3.2, kaefer: 1.8, kraehe: 4.2, kobold: 3.2, wolf: 4.4 }[f.k]; } else { if (d > 8) f.see = 0; if (f.t < 0) { f.t = 1.2 + Math.random() * 2.4; const hx = f.hx - p.x, hz = f.hz - p.z, a = Math.hypot(hx, hz) > 3 ? Math.atan2(hz, hx) : Math.random() * 6.28; const go = Math.random() < .65; f.vx = go ? Math.cos(a) : 0; f.vz = go ? Math.sin(a) : 0; } sp = Math.hypot(f.vx, f.vz) ? 1.1 : 0; }
    if (free && sp) { const nx = p.x + f.vx * sp * dt, nz = p.z + f.vz * sp * dt; if (!c.solid(nx, p.z, .34)) p.x = nx; if (!c.solid(p.x, nz, .34)) p.z = nz; } if (Math.abs(f.vx) > .1) f.g.m.scale.x = f.vx > 0 ? 1 : -1; f.at = (f.at || 0) + dt * (sp > 2 ? 9 : 4); f.g.m.frame((f.at | 0) % 2); if (f.k === 'hase' || F.fly) f.g.m.position.y = (F.fly || 0) + Math.abs(Math.sin(f.at * (F.fly ? .7 : 1.5))) * (sp ? .35 : F.fly ? .15 : 0);
    if (f.bang > 0) { f.bang -= dt; if (!f.b) { f.b = sprite(memo('bang', () => { const q = new P.Px(8, 16); q.rect(3, 1, 3, 8, '#ff5a3c', 3).rect(3, 11, 3, 3, '#ff5a3c', 3); return q.outline().canvas(); }), { lit: false, shadow: false }); f.b.position.y = F.h * PXU + (F.fly || 0) + .3; f.g.add(f.b); } f.b.visible = f.bang > 0; }
    if (free && d < .95 && !f.calm && !(W.safe > 0)) { hooks.fight(f); return; } }
  if (c.boss?.g) { const b = c.boss.g; b.t = (b.t || 0) + dt * 2; b.m.frame((b.t | 0) % 2); b.m.scale.x = H.position.x > b.position.x ? 1 : -1; if (free && Math.hypot(H.position.x - b.position.x, H.position.z - b.position.z) < 4.6) { stop(); hooks.boss(); return; } }
  if (free) { for (const e of c.exits) { const p = H.position; if (p.x > e.x && p.x < e.x + e.w && p.z > e.z && p.z < e.z + e.d) { if (e.need && !S.flags[e.need]) { p.z -= .3; hooks.blocked(e); return; } go(e.to, e.tx, e.tz, e.dir); return; } }
    let best = null, bd = 9; for (const a of c.acts) { if (a.off) continue; const d = Math.hypot(a.x - H.position.x, a.z - H.position.z); if (d < a.r && d < bd) { bd = d; best = a; } } if (best !== near) { near = best; actB.style.display = best ? '' : 'none'; if (best) actB.textContent = best.label; } }
  if (!W.camLock) camera(Math.min(1, dt * 6)); const L = W.camLock || { x: W.cx, z: W.cz }; const s = c.sun; s.target.position.set(Math.round(W.cx * 2) / 2, 0, Math.round(W.cz * 2) / 2); s.position.copy(s.target.position).add(c.sunOff);
  if (c.snow && snow) { snow.material.uniforms.t.value += dt; snow.material.uniforms.o.value.set(W.cx, 0, W.cz); snow.material.uniforms.px.value = gl.height / (2 * Math.tan(cam.fov * Math.PI / 360)); }
  parts.update(dt);
}
export function dropAct(a) { a.off = true; near = null; actB.style.display = 'none'; }
export async function go(to, x, z, dir) { if (W.busy) return; W.busy = true; flow.busy++; stop(); sfx('door'); await fade(1, .28, 0x05070d); await load(to, x, z, dir === 'l' || dir === 'r' || dir === 'u' ? dir : 'd'); hooks.moved?.(); flow.busy--; W.busy = false; await fade(0, .35); }
