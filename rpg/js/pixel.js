// Pixel-Malwerkzeug: Alle Figuren, Monster und Gegenstände werden hier per Code gezeichnet.
import { FLAECHEN } from './oberflaechen.js';
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function toHsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = l > .5 ? d / (2 - M - m) : d / (M + m); const h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; }
function toRgb([h, s, l]) { const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); }
const cache = {};
// Fünf Farbstufen: Schatten wandern ins Blaue, Lichter ins Warme.
export function ramp(c) {
  if (Array.isArray(c)) return c;
  if (cache[c]) return cache[c];
  const [h, s0, l] = toHsl(hex(c)), s = s0, sd = l > .6 ? s0 * (1 - (l - .6) * 1.5) : s0; // helle Farben: Schatten entsättigen
  const toward = (h, t, a) => { const d = ((t - h + 540) % 360) - 180; return (h + d * a + 360) % 360; };
  return cache[c] = [
    toRgb([toward(h, 250, .22), Math.min(1, sd * .95), l * (l > .7 ? .52 : .42)]),
    toRgb([toward(h, 250, .12), sd, l * (l > .7 ? .76 : .68)]),
    toRgb([h, s, l]),
    toRgb([toward(h, 50, .07), s, l + (1 - l) * .22]),
    toRgb([toward(h, 50, .12), s * .95, l + (1 - l) * .48])];
}
const L = [-.5, -.68, .54];

export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 255) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  shade(R, l, x, y, b = 0) { const v = l * 3.1 + 1.25 + b + (((x + y) & 1) ? .16 : -.16); return R[Math.max(0, Math.min(4, Math.round(v)))]; }
  ell(cx, cy, rx, ry, c, b = 0) {
    const R = ramp(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry, q = u * u + v * v; if (q > 1) continue;
      this.set(x, y, this.shade(R, u * L[0] + v * L[1] + Math.sqrt(1 - q) * L[2], x, y, b));
    } return this;
  }
  cap(x1, y1, x2, y2, r1, r2, c, b = 0) {
    const R = ramp(c), dx = x2 - x1, dy = y2 - y1, q = dx * dx + dy * dy || 1e-6, m = Math.max(r1, r2);
    for (let y = Math.floor(Math.min(y1, y2) - m); y <= Math.max(y1, y2) + m; y++) for (let x = Math.floor(Math.min(x1, x2) - m); x <= Math.max(x1, x2) + m; x++) {
      const px = x + .5, py = y + .5, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / q)), r = r1 + (r2 - r1) * t;
      const u = (px - x1 - dx * t) / r, v = (py - y1 - dy * t) / r, k = u * u + v * v; if (k > 1) continue;
      this.set(x, y, this.shade(R, u * L[0] + v * L[1] + Math.sqrt(1 - k) * L[2], x, y, b));
    } return this;
  }
  poly(p, c, s = 2, s2 = s) { // s oben, s2 unten
    const R = ramp(c), ys = p.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let y = Math.floor(y0); y <= y1; y++) {
      const X = []; for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length], yy = y + .5; if ((ay <= yy) !== (by <= yy)) X.push(ax + (yy - ay) / (by - ay) * (bx - ax)); }
      X.sort((a, b) => a - b);
      for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.round(X[i]); x < Math.round(X[i + 1]); x++) {
        const t = s + (s2 - s) * (y - y0) / Math.max(1, y1 - y0) + (((x + y) & 1) ? .2 : -.2);
        this.set(x, y, R[Math.max(0, Math.min(4, Math.round(t)))]);
      }
    } return this;
  }
  rect(x, y, w, h, c, s = 2) { const R = ramp(c)[s]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, R); return this; }
  dot(x, y, c) { this.set(x, y, typeof c === 'string' ? hex(c) : c); return this; }
  dots(s, x, y, pal) { s.split('/').forEach((r, j) => [...r].forEach((k, i) => { if (pal[k]) this.dot(x + i, y + j, pal[k]); })); return this; }
  erase(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[((y | 0) * this.w + (x | 0)) * 4 + 3] = 0; }
  outline(k = .3) {
    const s = new Uint8ClampedArray(this.d), at = (x, y) => x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : s[(y * this.w + x) * 4 + 3];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!at(x, y)) for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (at(x + i, y + j) > 200) {
      const q = ((y + j) * this.w + x + i) * 4; this.set(x, y, [s[q] * k, s[q + 1] * k, s[q + 2] * k + 12]); break;
    } return this;
  }
  snow(depth = 2, chance = 1, r = Math.random) { // Schnee auf allen Oberkanten
    const s = new Uint8ClampedArray(this.d), at = (x, y) => y >= 0 && s[(y * this.w + x) * 4 + 3];
    for (let x = 0; x < this.w; x++) for (let y = 0; y < this.h; y++) if (at(x, y) && !at(x, y - 1) && r() < chance) for (let k = 0; k < depth; k++) if (at(x, y + k)) this.set(x, y + k, k === depth - 1 ? [176, 200, 232] : [240, 246, 255]);
    return this;
  }
  canvas(c, ox = 0, oy = 0) { if (!c) { c = document.createElement('canvas'); c.width = this.w; c.height = this.h; } const t = document.createElement('canvas'); t.width = this.w; t.height = this.h; t.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); c.getContext('2d').drawImage(t, ox, oy); return c; }
}

/* ---------- Waffen ---------- */
export function weapon(p, w, x, y, a) { // a = Winkel (0 = nach oben, + = im Uhrzeigersinn)
  if (!w) return;
  const s = Math.sin(a), c = -Math.cos(a), P = (d, o = 0) => [x + s * d - c * o, y + c * d + s * o];
  const st = (d0, d1, r, col) => p.cap(...P(d0), ...P(d1), r, r, col), m = w.col || '#9aa4b4', wd = w.wood || '#7a5232';
  const pl = (pts, col, a1 = 3, a2 = 2) => p.poly(pts.map(q => P(...q)), col, a1, a2);
  switch (w.type) {
    case 'axe': st(-4, 10, .9, wd); pl([[6, 0], [5, 5], [12, 5.5], [11, 0]], m, 4, 2); break;
    case 'hammer': st(-6, 14, 1.1, wd); pl([[11, -5], [11, 5], [18, 5], [18, -5]], m, 3, 1); break;
    case 'sword': st(-3, 1, .9, wd); st(1.5, 1.5, 2, '#c9a24a'); pl([[2, -1.4], [2, 1.4], [14, 1.2], [16, 0], [14, -1.2]], m, 4, 3); break;
    case 'dagger': st(-2, 1, .9, wd); pl([[1, -1.3], [1, 1.3], [7, 1], [9, 0], [7, -1]], m, 4, 3); break;
    case 'bow': for (let i = -9; i < 9; i++) { const f = o => 3.5 - o * o * .06; p.cap(...P(i, f(i)), ...P(i + 1, f(i + 1)), .9, .9, wd); p.dot(...P(i, -1.4), '#e8e2d0'); } break;
    case 'staff': st(-9, 13, .9, wd); p.ell(...P(15), 2.8, 2.8, w.gem || '#ff8a3c', .5); break;
    case 'wand': st(-2, 7, .8, wd); p.ell(...P(8.5), 1.8, 1.8, w.gem || '#7fd4ff', .5); break;
    case 'shield': p.ell(x, y, 5.6, 6.8, wd); p.ell(x, y, 4, 5.1, w.col || '#8a6a44'); p.ell(x, y, 1.6, 1.6, '#c9cfda', .4); break;
    case 'club': st(-2, 5, .8, wd); p.cap(...P(4), ...P(12), 1.4, 2.6, w.col || '#a9dcf5'); break;
  }
}

/* ---------- Menschen ---------- 48x48, Füße bei y=46, Mitte x=24 */
export function human(o, dir, f = 0, pose = '') {
  const p = new Px(48, 48), sk = o.skin || '#f0c19a', X = 24, sit = pose === 'sit';
  const sw = [0, 1, 0, -1][f], bob = f % 2 ? 0 : 1, top = 13 - (o.small ? -5 : 0) + (f % 2 ? 1 : 0) + (sit ? 4 : 0);
  const hy = top + 5, by = top + 12, ly = by + 10, sh = o.small ? 3 : 0;
  const T = o.top || '#4a78c8', Pn = o.pants || '#3d4a72', Sh = o.shoes || '#5a4030', A = o.arms || T, G = o.gloves || sk;
  const side = dir === 's', up = dir === 'u';
  const leg = (x, d, b) => { const lift = d > 0 ? 1 : 0, dx = side ? d * 3.4 : 0; if (sit) { p.cap(x, ly - 2, x, ly + 3, 2.2, 2, Pn, b); return; } p.cap(x, ly - 2, x + dx, 42 - lift - 1, 2.5, 2, Pn, b); p.cap(x + dx, 43.6 - lift, x + dx + (side ? 1.6 : 0), 43.8 - lift, 2.2, 2, Sh, b); };
  const hand = {};
  const arm = (x, d, b, id) => {
    let ex = x + (side ? d * 4 : d * .4 + (x < X ? -1 : 1)), ey = by + 8 - Math.abs(d);
    if (pose === 'raise' && id === 'r') { ex = x - 4; ey = by - 5; }
    if (pose === 'hit' && id === 'r') { ex = x + 8; ey = by + 3; }
    if (pose === 'cast') { ex = x + 6; ey = by - (id === 'r' ? 4 : 1); }
    if (pose === 'ready') { ex = x + (id === 'r' ? 4 : 5); ey = by + 5; }
    if (pose === 'guard') { ex = x + 5; ey = by + 2; }
    if (pose === 'aim') { ex = x + (id === 'r' ? 9 : 1); ey = by + 1; }
    if (sit) { ey = by + 5; }
    const mx = (x + ex) / 2 - (side ? 1 : 0), my = (by + 1 + ey) / 2 + .5;
    p.cap(x, by + 1.5, mx, my, 2.2, 2, A, b); p.cap(mx, my, ex, ey, 1.9, 1.7, A, b); p.ell(ex, ey + .8, 1.9, 1.9, G, b + .2); hand[id] = [ex, ey + .6];
  };
  const skirt = b => { if (o.skirt) p.poly(side ? [[X - 4, ly - 4], [X + 4, ly - 4], [X + 6, ly + (o.long ? 8 : 5)], [X - 6, ly + (o.long ? 8 : 5)]] : [[X - 5, ly - 4], [X + 5, ly - 4], [X + 7, ly + (o.long ? 8 : 5)], [X - 7, ly + (o.long ? 8 : 5)]], o.skirt, 3, 1); };
  const cape = () => { if (o.cape) p.poly(side ? [[X - 5, by - 1], [X, by - 1], [X - 2, 41], [X - 10 - sw, 41]] : [[X - 6, by - 1], [X + 6, by - 1], [X + 8, 41], [X - 8, 41]], o.cape, up ? 3 : 1, up ? 1 : 0); };
  const wr = (h, w, ang) => w && hand[h] && weapon(p, w, hand[h][0], hand[h][1], ang);
  const angR = { raise: -.5, hit: 1.75, ready: .55, cast: .2, guard: .3, aim: 0 }[pose] ?? .3;
  // --- Aufbau
  if (!up) cape();
  if (!up && o.hair && o.long2) { p.cap(X - (side ? 4 : 0), hy + 1, X - (side ? 5 : 0), by + 7, side ? 4 : 7, side ? 3 : 6, o.hair, -.6); }
  if (side) { arm(X - 1, -sw, -.8, 'l'); if (o.wl) wr('l', o.wl, o.wl.type === 'shield' ? 0 : angR + .2); leg(X - .5, -sw, -.8); leg(X + .5, sw, 0); }
  else { leg(X - 3, sw, 0); leg(X + 3, -sw, 0); }
  // Rumpf
  if (side) p.cap(X, by + 1.5, X, ly - 3, 4.4, 4.2, T); else { p.cap(X - 1.5, by + 1.5, X - 1, ly - 3, 4.8, 4.4, T); p.cap(X + 1.5, by + 1.5, X + 1, ly - 3, 4.8, 4.4, T, -.3); }
  if (o.belt) p.rect(X - (side ? 4 : 6), ly - 4, side ? 8 : 12, 2, o.belt, 2);
  if (o.stripe) p.rect(X - (side ? 4 : 6), by + 3, side ? 8 : 12, 2, o.stripe, 3);
  if (o.apron && !up) p.poly([[X - 3 + (side ? 2 : 0), by + 2], [X + 3 + (side ? 1 : 0), by + 2], [X + 5, ly + 5], [X - 4 + (side ? 3 : 0), ly + 5]], o.apron, 3, 2);
  skirt();
  if (o.fur) p.cap(X - (side ? 2 : 5), by, X + (side ? 2 : 5), by, 2.4, 2.4, o.fur, .3);
  if (side) { arm(X, sw, .1, 'r'); wr('r', o.wr, angR); if (pose === 'ready' || pose === 'guard') if (o.wl?.type === 'shield') weapon(p, o.wl, hand.r[0] + 3, by + 5, 0); }
  else { const q = up ? -1 : 1; arm(X - 6, -sw * q, 0, 'r'); arm(X + 6, sw * q, -.4, 'l'); }
  if (up) cape();
  // Kopf
  p.ell(X + (side ? .5 : 0), hy, 6.4, 6.6, sk);
  if (side) p.ell(X + 6.4, hy + 1.8, 1.1, 1, sk, .3);
  const eye = o.eye || '#2a2438';
  if (!up) {
    if (pose === 'sleep') { p.rect(X - 4, hy + 2, 3, 1, '#5a3a3a', 1); p.rect(X + 1, hy + 2, 3, 1, '#5a3a3a', 1); }
    else if (side) { p.rect(X + 3, hy, 2, 3, eye, 2); p.dot(X + 3, hy, '#ffffff'); p.dot(X + 2, hy + 4, '#e08a7a'); }
    else { for (const s of [-4, 2]) { p.rect(X + s, hy, 2, 3, eye, 2); p.dot(X + s, hy, '#ffffff'); } p.dot(X - 5, hy + 4, '#e79a86').dot(X + 4, hy + 4, '#e79a86').dot(X - 1, hy + 5, '#b0604c').dot(X, hy + 5, '#b0604c'); }
    if (o.beard) { if (side) p.ell(X + 3, hy + 5, 3.6, 3.4, o.beard); else { p.ell(X, hy + 6, 5, 3.6, o.beard); p.dot(X - 1, hy + 4, '#8a4a3c').dot(X, hy + 4, '#8a4a3c'); } }
    if (o.scar) { p.dot(X + 3, hy - 1, '#b04a40').dot(X + 4, hy + 3, '#b04a40'); }
  }
  // Haare
  if (o.hair) {
    const H = o.hair, st = o.style || 'short';
    if (up) { p.ell(X, hy - .4, 7.2, 7.2, H); if (o.long2) p.cap(X, hy + 2, X, by + 7, 6.6, 5.4, H); }
    else {
      const cut = side ? (x, y) => y < hy - 1.5 - (x > X + 2 ? 1 : 0) || x < X - 1 - (y - hy) * .15 : (x, y) => y < hy - 1.6 - Math.abs(((x * 7) % 5) - 2) * .4 || Math.abs(x - X + .5) > 5.2 && y < hy + 3;
      const q = new Px(48, 48); q.ell(X - (side ? .4 : 0), hy - .8, 7.3, 7.2, H);
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.has(x, y) && cut(x, y)) p.set(x, y, q.d.subarray((y * 48 + x) * 4, (y * 48 + x) * 4 + 3));
    }
    if (st === 'spiky') for (const [a, b] of side ? [[-6, -3], [-3, -7], [1, -8], [5, -6]] : [[-6, -5], [-2, -8], [2, -8], [6, -5]]) p.poly([[X + a - 2.5, hy + b + 5], [X + a * 1.25, hy + b - 1.5], [X + a + 2.5, hy + b + 4]], H, 4, 2);
    if (st === 'pony') { if (side) p.cap(X - 7, hy - 2, X - 9 + sw * .5, hy + 8, 2.6, 1.6, H); else if (up) p.cap(X, hy - 1, X + sw * .6, hy + 11, 2.8, 1.6, H, .6); else p.cap(X + 7, hy, X + 8, hy + 8, 2, 1.4, H, -.5); if (o.bow) p.ell(X + (side ? -6.5 : up ? 0 : 7), hy - 3, 2, 1.6, o.bow, .4); }
    if (st === 'bun') p.ell(X - (side ? 5 : 0), hy - 7, 3.4, 3, H, .3);
    if (st === 'braids' && !up) for (const s of side ? [-3] : [-6, 6]) p.cap(X + s, hy + 4, X + s, by + 6, 1.9, 1.3, H);
  }
  if (o.hat === 'coif') { const q = new Px(48, 48); q.ell(X, hy - .8, 7.6, 7.4, o.hatCol || '#e2d8c2'); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.has(x, y) && (up || (side ? (x < X || y < hy - 3) : (y < hy - 3.2 || Math.abs(x - X + .5) > 5.6)))) p.set(x, y, q.d.subarray((y * 48 + x) * 4, (y * 48 + x) * 4 + 3)); }
  if (o.hat === 'helm') { const q = new Px(48, 48), c = o.hatCol || '#9aa4b4'; q.ell(X, hy - 1.2, 7.8, 7.6, c); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.has(x, y) && (y < hy - 1.5 || up || (side && x < X - 1))) p.set(x, y, q.d.subarray((y * 48 + x) * 4, (y * 48 + x) * 4 + 3)); p.rect(X - 7, hy - 3, 14, 1, c, 0); if (o.ears) for (const s of side ? [-3] : [-5, 5]) p.poly([[X + s - 2.5, hy - 5], [X + s, hy - 12], [X + s + 2.5, hy - 5]], c, 3, 1); }
  if (o.hat === 'hood') { const q = new Px(48, 48), c = o.hatCol; q.ell(X - (side ? 1 : 0), hy - .5, 8.2, 8.2, c); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.has(x, y) && (up || (side ? (x < X + 1 || y < hy - 4) : (y < hy - 4 || Math.abs(x - X + .5) > 5.6)))) p.set(x, y, q.d.subarray((y * 48 + x) * 4, (y * 48 + x) * 4 + 3)); }
  if (o.hat === 'wizard') { p.poly([[X - 11, hy - 3], [X + 11, hy - 3], [X + 7, hy - 6], [X - 7, hy - 6]], o.hatCol, 3, 2); p.poly([[X - 6, hy - 5], [X + 6, hy - 5], [X + 1, hy - 13], [X - 6, hy - 16]], o.hatCol, 3, 1); p.rect(X - 6, hy - 6, 12, 1, '#e8b04a', 3); }
  return p.outline();
}
// Bogen für die Spielwelt: 3 Richtungen x 4 Schritte
export function walkSheet(o) { const c = document.createElement('canvas'); c.width = 192; c.height = 144; ['d', 'u', 's'].forEach((d, r) => { for (let f = 0; f < 4; f++) human({ ...o, wr: null, wl: null }, d, f).canvas(c, f * 48, r * 48); }); return c; }
export const POSES = ['ready', 'raise', 'hit', 'cast', 'guard', 'aim'];
export function battleSheet(o) { const c = document.createElement('canvas'); c.width = 48 * 7; c.height = 48; POSES.forEach((q, i) => human(o, 's', 0, q).canvas(c, i * 48, 0)); human(o, 's', 1, 'ready').canvas(c, 288, 0); return c; }

/* ---------- Monster ---------- schauen nach rechts, f = 0/1 Bild, 2 = Angriff */
const EY = { w: '#ffffff', r: '#ff2b2b', d: '#5a0a18', y: '#ffe14a', k: '#181420', c: '#8ff4ff' };
function wolfBody(p, k, x, y, f, c, belly, o = {}) {
  const q = v => v * k, X = v => x + q(v), Y = v => y + q(v), at = f === 2 ? 3 : 0, b = f === 1 ? .6 : 0;
  p.cap(X(-14), Y(-15 + b), X(-23), Y(-20 + b * 3), q(2.6), q(3.6), c, -.3); p.cap(X(-23), Y(-20 + b * 3), X(-27), Y(-15 + b * 3), q(3.4), q(1), c);
  for (const [lx, d] of [[-10, -.8], [7, -.8]]) { p.cap(X(lx + 2), Y(-11), X(lx + 3 + at), Y(-2), q(2.8), q(1.6), c, d); p.cap(X(lx + 3 + at), Y(-1.4), X(lx + 5 + at), Y(-1.4), q(1.6), q(1.4), c, d); }
  p.cap(X(-10), Y(-14 + b), X(8), Y(-15 + b), q(6.2), q(7.4), c); p.cap(X(-6), Y(-10 + b), X(7), Y(-9.6 + b), q(3), q(3.6), belly, -.2);
  for (const lx of [-13, 5]) { p.cap(X(lx), Y(-11), X(lx - 1 + at), Y(-6), q(3.4), q(2), c); p.cap(X(lx - 1 + at), Y(-6), X(lx + 1 + at), Y(-1.5), q(1.9), q(1.6), c, .2); p.cap(X(lx + 1 + at), Y(-1.4), X(lx + 3.6 + at), Y(-1.4), q(1.7), q(1.4), belly, .1); }
  const hx = 15 + at, hy = -21 + b;
  p.cap(X(8), Y(-17 + b), X(hx - 1), Y(hy), q(6), q(5), c);
  if (o.mane) for (let i = 0; i < 9; i++) { const t = i / 8, mx = 12 - t * 17, my = -24 + t * 3 + b; p.poly([[X(mx - 2.4), Y(my + 4)], [X(mx - 5 - (i % 2) * 2), Y(my - 8 + t * 4 - (i % 2) * 3)], [X(mx + 2.4), Y(my + 3)]], o.mane, 4, 2); }
  p.ell(X(hx), Y(hy), q(5.4), q(5), c, .1);
  p.cap(X(hx + 3), Y(hy + 1), X(hx + 9.5), Y(hy + 2.2), q(3), q(1.9), belly, .1); p.ell(X(hx + 11), Y(hy + 1), q(1.3), q(1.1), '#20202c');
  if (f === 2) { p.cap(X(hx + 3), Y(hy + 5), X(hx + 8), Y(hy + 7), q(1.8), q(1.2), belly, -.6); p.poly([[X(hx + 4), Y(hy + 3)], [X(hx + 10), Y(hy + 3.5)], [X(hx + 7), Y(hy + 6)]], '#a02c3c', 2, 1); for (const t of [5, 8]) p.poly([[X(hx + t), Y(hy + 3)], [X(hx + t + 1.6), Y(hy + 3)], [X(hx + t + .8), Y(hy + 6)]], '#ffffff', 3, 3); }
  for (const e of [-2.5, 1.5]) p.poly([[X(hx + e - 2), Y(hy - 3)], [X(hx + e - .8), Y(hy - 10)], [X(hx + e + 2), Y(hy - 3)]], c, 3, e < 0 ? 0 : 2);
  const ex = Math.round(X(hx + 2.4)), ey = Math.round(Y(hy - 1)), n = Math.max(2, Math.round(q(1.5)));
  p.rect(ex, ey, n, Math.max(1, n - 1), o.eye || '#ffd23c', 3); p.dot(ex + n - 1, ey, '#181420');
}
export const MON = {
  hase: { w: 36, h: 36, draw(p, f) { const b = f === 1 ? 1 : 0, c = '#dfe8f4', j = f === 2 ? 3 : 0; p.ell(8, 25 + b, 3, 3, '#ffffff', .5); p.ell(15, 25 + b, 8.5, 7.5 - b * .4, c); p.cap(10, 31, 14, 33, 2.8, 2, c, -.1); p.cap(20 + j, 29, 21 + j, 33, 2, 1.8, c); p.cap(21, 13 + b, 17, 3 + b, 2.2, 1.6, c, -.5); p.cap(25, 13 + b, 25, 2 + b, 2.2, 1.6, c); p.cap(25, 12 + b, 25, 5 + b, 1, .7, '#e8a0ac'); p.ell(24 + j, 18 + b, 6.4, 5.8, c, .2); p.rect(26 + j, 16 + b, 3, 3, '#ff2b2b', 2); p.dot(26 + j, 16 + b, '#ffd0d0'); p.dot(30 + j, 19 + b, '#d86a7a').dot(29 + j, 22 + b, '#ffffff').dot(29 + j, 23 + b, '#ffffff'); } },
  ratte: { w: 48, h: 34, draw(p, f) { const b = f === 1 ? 1 : 0, c = '#7c7468', j = f === 2 ? 3 : 0; p.cap(10, 24, 3, 18 + b * 2, 1.6, 1.1, '#c98a8a'); p.cap(3, 18 + b * 2, 1.5, 9 + b, 1.1, .8, '#c98a8a'); for (const x of [13, 25]) p.cap(x + 2, 27, x + 3, 31, 2, 1.3, c, -.8); p.cap(15, 21 + b, 26, 22 + b, 8.4, 7, c); for (const [x, y, r] of [[12, 15, 3], [18, 13, 3.6], [24, 16, 2.4]]) p.ell(x, y + b, r, r * .9, '#9a5cc0', .4); p.dot(17, 12 + b, '#f0c8ff'); for (const x of [12, 24]) p.cap(x, 28, x + 2 + j, 31.4, 2.2, 1.5, '#c98a8a'); p.ell(29, 14 + b, 3.4, 3.4, '#c98a8a', -.3); p.cap(30 + j, 20 + b, 39 + j, 24 + b, 6, 2.2, c, .1); p.ell(41 + j, 24 + b, 1.4, 1.2, '#f0a0a0'); p.rect(37 + j, 26 + b, 2, 4, '#fff6d8', 3); p.rect(32 + j, 17 + b, 3, 3, '#b8ff3c', 3); p.dot(34 + j, 18 + b, '#181420'); p.dot(29 + j, 18 + b, '#b8ff3c'); } },
  kaefer: { w: 44, h: 34, draw(p, f) { const b = f === 1 ? 1 : 0, j = f === 2 ? 3 : 0; for (let i = 0; i < 3; i++) { const x = 12 + i * 8; p.cap(x, 25, x - 2 + (b ? 1 : 0), 31, 1.4, 1, '#2f4a78'); } p.cap(33 + j, 24, 40 + j, 19, 1.2, 1, '#2f4a78'); p.cap(40 + j, 19, 42 + j, 23, 1.2, .8, '#2f4a78'); p.ell(32 + j * .6, 22 + b, 5.6, 5, '#3c5c92'); p.ell(19, 20 + b, 14, 10, '#5a9fd8'); p.poly([[19, 10 + b], [20, 10 + b], [21, 29 + b], [20, 29 + b]], '#2f5a90', 1, 0); for (const [x, y, h] of [[10, 14, 8], [16, 11, 11], [23, 11, 9], [28, 15, 6]]) p.poly([[x - 2.4, y + 3 + b], [x - 1, y - h + 3 + b], [x + 2.4, y + 3 + b]], '#c4f0ff', 4, 2); p.rect(34 + j * .6, 20 + b, 2, 2, '#ffe14a', 3); p.rect(31 + j * .6, 20 + b, 2, 2, '#ffe14a', 3); } },
  kraehe: { w: 48, h: 44, fly: 1.1, draw(p, f) { const c = '#3a3a58', u = f === 1; p.poly([[14, 22], [2, 26], [4, 21], [1, 19], [14, 17]], c, 2, 0); if (u) p.poly([[20, 19], [30, 19], [26, 38], [21, 34], [18, 37], [15, 30]], c, 1, 0); else p.poly([[20, 21], [28, 21], [16, 2], [14, 7], [9, 5], [11, 11], [6, 11]], c, 1, 0); p.cap(16, 21, 26, 21, 5, 6, c); p.ell(32, 17, 5.4, 5, c, .1); p.poly([[36, 15], [45, 18], [36, 20]], '#d8a03c', 3, 1); p.rect(33, 15, 2, 2, '#ff3c3c', 3); if (u) p.poly([[17, 21], [27, 21], [22, 42], [18, 37], [14, 39], [12, 31]], c, 3, 1); else p.poly([[17, 22], [27, 22], [22, 1], [18, 6], [13, 3], [13, 10], [8, 9]], c, 3, 1); p.cap(22, 26, 21, 30, .8, .8, '#d8a03c'); p.cap(26, 26, 26, 30, .8, .8, '#d8a03c'); } },
  kobold: { w: 44, h: 44, draw(p, f) { const b = f === 1 ? 1 : 0, c = '#7fb8dc', h = f === 2; p.cap(18, 32, 16, 40, 2.6, 2.2, '#4a5a80'); p.cap(24, 32, 25, 40, 2.6, 2.2, '#4a5a80'); p.cap(16, 41, 18, 41, 2, 1.8, c); p.cap(25, 41, 27, 41, 2, 1.8, c); p.cap(21, 26 + b, 21, 31, 5.6, 5.4, '#7a5a48'); p.cap(17, 24 + b, 13, 30 + b, 2, 1.7, c, -.4); const hx = h ? 33 : 29, hy = h ? 26 : 30 + b; weapon(p, { type: 'club' }, hx, hy, h ? 1.5 : .5); p.cap(25, 24 + b, hx, hy, 2.1, 1.8, c); p.poly([[13, 14 + b], [2, 9 + b], [13, 20 + b]], c, 3, 1); p.poly([[29, 14 + b], [38, 8 + b], [29, 20 + b]], c, 3, 1); p.ell(21, 16 + b, 8.6, 7.6, c); for (const [x, t] of [[15, 5], [20, 7], [25, 5]]) p.poly([[x - 2, 11 + b], [x, 10 - t + b], [x + 3, 11 + b]], '#e4faff', 4, 3); p.rect(20, 14 + b, 3, 3, '#ffe14a', 3); p.rect(26, 14 + b, 3, 3, '#ffe14a', 3); p.dot(22, 15 + b, '#181420').dot(28, 15 + b, '#181420'); p.rect(20, 20 + b, 8, 1, '#28405c', 1); p.dot(21, 21 + b, '#ffffff').dot(26, 21 + b, '#ffffff'); } },
  wolf: { w: 64, h: 40, draw(p, f) { wolfBody(p, .98, 30, 38, f, '#8c97ab', '#d5dce8'); } },
  frostwolf: { w: 136, h: 92, draw(p, f) { wolfBody(p, 2.25, 64, 88, f, '#a9bdd6', '#eef6ff', { mane: '#8fe0ff', eye: '#4af0ff' }); } },
};
export function monSheet(id) { const m = MON[id], c = document.createElement('canvas'); c.width = m.w * 3; c.height = m.h; for (let f = 0; f < 3; f++) { const p = new Px(m.w, m.h); m.draw(p, f); if (id === 'frostwolf') { p.cap(86, 48, 80, 62, .8, .8, '#7a4a5a'); p.cap(90, 50, 85, 62, .8, .8, '#7a4a5a'); } p.outline(.25).canvas(c, f * m.w, 0); } return c; }

/* ---------- Tiere im Haus ---------- */
export function pet(kind, f) { const p = new Px(40, 30), b = f % 2; if (kind === 'dog') { const c = '#c98a4a'; p.cap(9, 17, 4, 10 + b * 2, 1.8, 1.2, c); for (const x of [12, 24]) p.cap(x + 1, 20, x + 2, 27, 2, 1.6, c, -.8); p.cap(12, 18, 25, 18, 5, 5.4, c); p.cap(14, 21, 24, 21, 2.4, 2.8, '#f4e6d0'); for (const x of [10, 22]) p.cap(x, 21, x, 27, 2.2, 1.8, c); p.ell(28, 12 + b, 5.6, 5.4, c); p.cap(31, 14 + b, 34, 15 + b, 2.6, 1.8, '#f4e6d0'); p.ell(35, 14 + b, 1.2, 1, '#2a2230'); p.cap(25, 9 + b, 23, 15 + b, 2, 1.8, '#8a5a30'); p.rect(30, 10 + b, 2, 2, '#2a2230', 2); p.rect(23, 17, 5, 2, '#d8443c', 2); } else { const c = '#5a5a6e'; p.cap(9, 22, 4, 14 + b, 1.6, 1.2, c); p.cap(12, 23, 24, 23, 4.6, 4.4, c); p.ell(27, 18, 5, 4.6, c, .1); p.poly([[23, 15], [24, 9], [28, 14]], c, 3, 2); p.poly([[28, 14], [31, 9], [32, 16]], c, 3, 2); p.rect(26, 19, 2, 1, '#9cf06a', 3); p.rect(30, 19, 2, 1, '#9cf06a', 3); p.cap(24, 27, 28, 27, 1.8, 1.6, '#f0f0f4'); } return p.outline(); }

/* ---------- Natur ---------- */
export function pine(seed, h = 104) {
  const r = rng(seed), w = 64, p = new Px(w, h), G = ramp('#3a7269'), S = [[150, 178, 218], [196, 216, 240], [240, 247, 255]];
  p.cap(32, h - 14, 32, h - 2, 3.4, 4, '#5a4034');
  const tiers = Math.round(h / 17); 
  for (let i = tiers - 1; i >= 0; i--) {
    const y0 = 3 + i * (h - 26) / tiers, H = (h - 26) / tiers * 1.65, W = 6 + (i + 1) * 23 / tiers;
    for (let y = 0; y < H; y++) { const t = y / H, half = W * Math.pow(t, .8) + (t > .75 ? Math.sin((y + i * 3) * 1.9) * 2 : 0) + r() * 2;
      for (let x = -half; x < half; x++) { const u = x / W, jag = t > .82 && ((Math.floor(x + 40 + i * 2) % 5) < (t - .82) * 26); if (jag) continue; const l = 2.4 - u * 1.5 - t * 1.4 + (r() - .5) * .7; const cl = Math.sin((x + i * 9 + seed * 5) * .55) + Math.sin((x - y * 1.3 + i * 4) * .33 + seed); const sn = t < .4 - Math.abs(u) * .12 + cl * .06 || (t > .42 && t < .72 && cl > .75 + Math.max(0, u) * 1.2); p.set(32 + x, y0 + y, sn ? S[u > .32 ? 0 : u > .02 ? 1 : 2] : G[Math.max(0, Math.min(4, Math.round(l)))]); } }
  } return p.outline(.35).canvas();
}
export function bare(seed) { const r = rng(seed), p = new Px(64, 80); const go = (x, y, a, l, w) => { const nx = x + Math.sin(a) * l, ny = y - Math.cos(a) * l; p.cap(x, y, nx, ny, w, w * .72, '#6a5248', w < 1.3 ? .3 : 0); if (w > .75) { const n = w > 2 ? 3 : 2; for (let i = 0; i < n; i++) go(nx, ny, a + (i - (n - 1) / 2) * (.6 + r() * .4) + (r() - .5) * .3, l * (.68 + r() * .16), w * .64); } }; go(32, 77, 0, 20, 3.8); p.snow(2, .8, r); return p.outline(.35).canvas(); }
export function rock(seed) { const r = rng(seed), p = new Px(36, 28); p.ell(18, 18, 14, 9.5, '#7c869c'); p.ell(11 + r() * 3, 16, 8, 7, '#8a94aa', .2); p.ell(25, 19, 8, 7, '#6c768e', -.2); for (let i = 0; i < 5; i++) { const x = 8 + r() * 20, y = 15 + r() * 7; p.cap(x, y, x + 3, y + 3, .6, .6, '#525c74'); } p.snow(4, .95, r); return p.outline().canvas(); }
export function bush(seed, herb) { const r = rng(seed), p = new Px(28, 26); if (herb) { for (let i = 0; i < 7; i++) { const a = (i - 3) * .32; p.cap(14, 23, 14 + Math.sin(a) * 14, 23 - Math.cos(a) * 13, 1.2, .8, '#5fd0b8', .3); } for (const [x, y] of [[14, 7], [8, 9], [20, 9]]) { p.ell(x, y, 3, 3, '#bdf4ff', .6); p.dot(x, y, '#ffffff'); } } else { for (let i = 0; i < 6; i++) p.ell(5 + r() * 18, 14 + r() * 6, 5, 4.6, '#4a6a5c', r() - .5); p.snow(3, .8, r); for (let i = 0; i < 5; i++) p.ell(6 + r() * 16, 15 + r() * 6, 1.2, 1.2, '#d8404c'); } return p.outline().canvas(); }
export function grass(seed) { const r = rng(seed), p = new Px(20, 16); for (let i = 0; i < 9; i++) { const x = 3 + r() * 14; p.cap(x, 15, x + (r() - .5) * 8, 4 + r() * 6, .7, .5, r() < .5 ? '#a89868' : '#c4b480'); } return p.canvas(); }

/* ---------- Kleinkram: Gegenstände in der Welt ---------- */
export const PROP = {
  schild: [28, 32, p => { p.cap(14, 14, 14, 30, 1.6, 1.8, '#6a4a34'); p.poly([[3, 6], [22, 6], [26, 11], [22, 16], [3, 16]], '#a87c4c', 3, 2); p.rect(6, 9, 12, 1, '#5a3c28', 1).rect(6, 12, 9, 1, '#5a3c28', 1); p.snow(2); }],
  laterne: [20, 44, p => { p.cap(10, 14, 10, 42, 1.4, 1.8, '#3c3c4c'); p.rect(5, 5, 10, 11, '#ffcf6a', 3); p.rect(8, 7, 4, 7, '#fff4c8', 4); p.rect(5, 5, 1, 11, '#3c3c4c', 1).rect(14, 5, 1, 11, '#3c3c4c', 1); p.poly([[3, 6], [10, 0], [17, 6]], '#4a4a5e', 3, 1); p.rect(4, 15, 12, 2, '#3c3c4c', 1); }],
  fass: [24, 28, p => { p.cap(12, 9, 12, 21, 8, 8, '#8a5c38'); p.rect(4, 10, 16, 2, '#5c6478', 2).rect(4, 20, 16, 2, '#5c6478', 2); p.ell(12, 6, 7.5, 3, '#a87448', .4); }],
  kiste: [26, 26, p => { p.rect(2, 7, 22, 18, '#a0743f', 2).rect(2, 2, 22, 6, '#a0743f', 3); p.rect(2, 7, 22, 2, '#a0743f', 1).rect(2, 23, 22, 2, '#a0743f', 1).rect(2, 7, 2, 18, '#a0743f', 1).rect(22, 7, 2, 18, '#a0743f', 1); }],
  truhe: [28, 26, p => { p.rect(2, 11, 24, 13, '#8a5530', 2); p.ell(14, 11, 12, 7, '#a0683c', .3); p.rect(2, 11, 24, 2, '#c9a24a', 2).rect(5, 5, 2, 19, '#c9a24a', 2).rect(21, 5, 2, 19, '#c9a24a', 2); p.rect(12, 10, 4, 5, '#ffe08a', 3).rect(13, 12, 2, 2, '#4a3010', 1); }],
  truheauf: [28, 28, p => { p.rect(2, 4, 24, 8, '#6a4024', 1); p.rect(4, 9, 20, 5, '#2a1a14', 1); p.rect(2, 13, 24, 12, '#8a5530', 2).rect(2, 13, 24, 2, '#c9a24a', 2).rect(5, 13, 2, 12, '#c9a24a', 2).rect(21, 13, 2, 12, '#c9a24a', 2); }],
  stumpf: [26, 20, p => { p.cap(13, 9, 13, 15, 9, 10, '#6a4c38'); p.ell(13, 7, 9, 4, '#c8a070', .4); p.ell(13, 7, 5, 2, '#a88050'); p.snow(2, .5); }],
  brunnen: [44, 48, p => { p.cap(8, 8, 8, 32, 1.8, 1.8, '#6a4a34'); p.cap(36, 8, 36, 32, 1.8, 1.8, '#6a4a34'); p.poly([[2, 13], [22, 2], [42, 13]], '#7c5a44', 3, 1); p.cap(22, 13, 22, 27, .7, .7, '#c8b890'); p.ell(22, 38, 18, 9, '#7c869c'); p.ell(22, 33, 17, 6, '#8e98ae', .3); p.ell(22, 33, 13, 4, '#28405c', -.6); p.snow(3); }],
  staffitem: [20, 40, p => weapon(p, { type: 'staff', gem: '#ff7a2c' }, 10, 24, .15)],
  amboss: [34, 28, p => { p.cap(17, 19, 17, 25, 6, 8, '#6a4c38'); p.poly([[2, 5], [28, 5], [32, 8], [24, 12], [22, 17], [11, 17], [10, 12]], '#6c768e', 4, 1); }],
  feuer: [28, 30, p => { p.cap(6, 26, 22, 24, 2.4, 2.4, '#5a3c2c'); p.cap(6, 24, 22, 26, 2.4, 2.4, '#6a4a34'); p.poly([[7, 25], [5, 15], [10, 17], [13, 3], [18, 13], [21, 10], [22, 25]], '#ff8a2c', 4, 2); p.poly([[10, 25], [10, 18], [14, 10], [18, 18], [18, 25]], '#ffe27a', 4, 3); }],
  topf: [22, 24, p => { p.cap(11, 13, 11, 16, 8, 8, '#4a4a5e'); p.ell(11, 8, 8, 3, '#c87a3c', .4); }],
  pflanze: [22, 34, p => { p.poly([[5, 22], [17, 22], [15, 33], [7, 33]], '#c06a44', 3, 1); for (let i = 0; i < 8; i++) { const a = (i - 3.5) * .35; p.cap(11, 22, 11 + Math.sin(a) * 11, 21 - Math.cos(a) * 15, 1.6, .9, '#4a9a5a', i % 2 ? .4 : -.3); } }],
  holz: [36, 24, p => { for (const [x, y] of [[8, 18], [18, 18], [28, 18], [13, 11], [23, 11], [18, 5]]) { p.ell(x, y, 5, 5, '#6a4c38'); p.ell(x, y, 3.4, 3.4, '#c8a070', .3); p.ell(x, y, 1.2, 1.2, '#8a6440'); } p.snow(2, .8); }],
};
export function prop(id) { const [w, h, d] = PROP[id], p = new Px(w, h); d(p); return p.outline().canvas(); }

/* ---------- Flächen ---------- */
export function tex(w, h, fn, seed = 1) { const p = new Px(w, h), r = rng(seed); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.set(x, y, fn(x, y, r)); return p; }
const pick = (c, i) => ramp(c)[Math.max(0, Math.min(4, i | 0))];
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// Fläche aus Material Maker einfärben. 64 px breit, deshalb k = 2 (doppelt so groß wie die 32er-Texturen)
export const grau = (n, x, y) => parseInt(FLAECHEN[n][(y & 63) * 64 + (x & 63)], 16) / 15; // Helligkeit einer Fläche an einer Stelle
const flaeche = (n, c, a = .4, b = 4) => { const d = FLAECHEN[n], A = ramp(c), t = tex(64, 64, (x, y) => { const v = a + parseInt(d[y * 64 + x], 16) / 15 * (b - a) + ((x + y) & 1) * .16, i = Math.max(0, Math.min(3, Math.floor(v))); return mix(A[i], A[i + 1], Math.round((v - i) * 3) / 3); }); t.k = 2; return t; };
export const TEX = {
  planks: (c = '#8a6040') => flaeche('holz', c, .6, 3.4),
  logs: () => tex(32, 32, (x, y, r) => { const v = (y % 8) / 8; return pick('#7a563c', 3.4 - v * 3.4 + (r() - .5)); }),
  stone: (c = '#8a92a4') => flaeche('mauer', c, .5, 3.6),
  rockface: () => flaeche('fels', '#6c7690', .5, 4),
  snow: () => tex(32, 32, (x, y, r) => mix([222, 232, 248], [250, 252, 255], r() * .6 + (Math.sin(x * .39) + Math.sin(y * .39)) * .15 + .3)),
  roof: (c = '#7a4a44') => tex(32, 32, (x, y, r) => { const e = y % 8 === 7 || (x + ((y >> 3) % 2) * 4) % 8 === 0; return e ? pick(c, 1) : pick(c, 2.3 + r() * .9); }),
  snowroof: () => { const s = rng(5), edge = Array.from({ length: 64 }, (_, i) => 41 + Math.sin(i / 64 * 6.283 * 3) * 1.6 + Math.sin(i / 64 * 6.283 * 7) * 1.2); return tex(64, 48, (x, y, r) => { const e = edge[x]; if (y < e - 2) return mix([214, 227, 247], [252, 254, 255], r() * .5 + .4 - y / 200); if (y < e) return [168, 192, 226]; const k = y % 8 === 7 || (x + ((y >> 3) % 2) * 4) % 8 === 0; return pick('#7a4a44', k ? 1 : 2.3 + r() * .8); }, 3); },
  wallpaper: (c, s) => tex(32, 32, (x, y, r) => y > 28 ? pick('#f0ead8', y === 29 ? 1 : 3) : (x >> 3) % 2 ? pick(c, 2.6) : pick(s || c, 3.1)),
  plaster: () => tex(32, 32, (x, y, r) => mix([206, 190, 162], [232, 220, 196], r() * .5 + .3)),
  carpet: c => tex(48, 32, (x, y) => { const b = Math.min(x, y, 47 - x, 31 - y); return b < 1 ? pick(c, 1) : b === 3 ? pick('#f0d890', 3) : (x + y) % 8 === 0 || (x - y + 64) % 8 === 0 ? pick(c, 3) : pick(c, 2); }),
  tiles: (a = '#d8dce4', b = '#b8c4d4') => tex(32, 32, (x, y) => x % 16 === 0 || y % 16 === 0 ? pick(a, 1.6) : ((x >> 4) + (y >> 4)) % 2 ? pick(a, 3) : pick(b, 3)),
};

/* ---------- Partikel-Bildchen: 8x2 Felder à 16px ---------- */
export function fxAtlas() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32; const W = '#ffffff';
  const f = [
    p => p.ell(8, 8, 6, 6, [[200, 200, 200], [225, 225, 225], [245, 245, 245], [255, 255, 255], [255, 255, 255]]),
    p => { p.rect(7, 1, 2, 14, W, 4).rect(1, 7, 14, 2, W, 4).rect(5, 5, 6, 6, W, 4); },
    p => { p.poly([[8, 0], [13, 8], [12, 13], [8, 16], [4, 13], [3, 8]], [[150, 150, 150], [180, 180, 180], [210, 210, 210], [235, 235, 235], [255, 255, 255]], 2, 4); },
    p => p.poly([[8, 0], [11, 8], [8, 16], [5, 8]], [[150, 150, 150], [180, 180, 180], [210, 210, 210], [235, 235, 235], [255, 255, 255]], 4, 1),
    p => { p.ell(6, 9, 5, 5, '#c8c8c8'); p.ell(10, 7, 5, 5, '#d8d8d8'); p.ell(9, 11, 4, 4, '#c0c0c0'); },
    p => { p.cap(4, 12, 11, 4, 1, 3, '#d8d8d8'); p.cap(3, 13, 12, 3, .5, .5, '#909090'); },
    p => { for (let i = 0; i < 16; i++) p.rect(i, 8 + Math.round(Math.sin(i * .8) * 2), 1, i > 3 && i < 13 ? 2 : 1, W, 4); },
    p => { p.rect(6, 2, 4, 12, W, 3).rect(2, 6, 12, 4, W, 3); },
    p => { p.poly([[8, 1], [12, 9], [8, 15], [4, 9]], W, 4, 2); p.ell(8, 10, 4, 4, '#e0e0e0', .3); },
    p => { p.ell(8, 8, 6, 5, '#b0b0b0'); p.ell(6, 7, 4, 4, '#c0c0c0', .3); },
    p => { for (let a = 0; a < 40; a++) p.rect(Math.round(7.5 + Math.cos(a / 40 * 6.283) * 6), Math.round(7.5 + Math.sin(a / 40 * 6.283) * 6), 1, 1, W, 4); },
    p => { for (let k = 0; k < 6; k++) { const a = k * 1.047; for (let d = 0; d < 7; d++) { p.dot(8 + Math.cos(a) * d, 8 + Math.sin(a) * d, W); if (d === 4) { p.dot(8 + Math.cos(a + .35) * 6, 8 + Math.sin(a + .35) * 6, W); p.dot(8 + Math.cos(a - .35) * 6, 8 + Math.sin(a - .35) * 6, W); } } } },
    p => { p.ell(8, 6, 5.5, 5, '#e0e0e0', .5); p.rect(5, 10, 6, 4, '#e0e0e0', 3); p.rect(5, 5, 2, 3, '#000000', 0).rect(9, 5, 2, 3, '#000000', 0).rect(7, 11, 1, 3, '#000000', 0).rect(9, 11, 1, 3, '#000000', 0); },
    p => { for (let i = 0; i < 14; i++) { const h = Math.sin(i / 13 * 3.14) * 4; p.rect(1 + i, 8 - h, 1, h * 1.2 + 1, W, 4); } },
    p => p.rect(4, 4, 8, 8, W, 4),
    p => { p.poly([[9, 0], [3, 9], [7, 9], [5, 16], [13, 6], [9, 6], [12, 0]], W, 4, 3); },
  ];
  f.forEach((d, i) => { const p = new Px(16, 16); d(p); p.canvas(c, (i % 8) * 16, (i >> 3) * 16); });
  return c;
}
