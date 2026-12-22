// Alle Orte: Haus (3 Etagen), Hütte, Schneewald, Dorf, Gasthaus, Schmiede, Laden, Wolfspass, Wolfsklamm.
import { THREE, T, sprite, blob, glow, box, plane, memo, PXU } from './engine.js';
import * as P from './pixel.js';
const { Px, TEX, rng, mix } = P;
const face = (w, h, fn) => { const p = new Px(w, h); fn(p); return p; };
const noise2 = (x, y, s = 1) => Math.sin(x * .7 * s + Math.sin(y * .9 * s) * 1.7) * .5 + Math.sin(y * .6 * s + Math.sin(x * .5 * s + 2) * 1.9) * .5;

class Ctx {
  constructor(id, w, h, o = {}) { Object.assign(this, { id, w, h, scene: new THREE.Scene(), rects: [], grid: null, acts: [], exits: [], npcs: [], foes: [], anim: [], ...o }); }
  add(m, x = 0, z = 0, y) { m.position.x += x; m.position.z += z; if (y !== undefined) m.position.y = y; this.scene.add(m); return m; }
  block(x, z, w, d) { this.rects.push([x, z, x + w, z + d]); }
  solid(x, z, r = .32) { if (this.grid) { for (const [i, j] of [[-r, -r], [r, -r], [-r, r * .6], [r, r * .6]]) { const a = Math.floor(x + i), b = Math.floor(z + j); if (a < 0 || b < 0 || a >= this.w || b >= this.h || this.grid[b * this.w + a]) return true; } } for (const q of this.rects) if (x + r > q[0] && x - r < q[2] && z + r * .6 > q[1] && z - r * .8 < q[3]) return true; return false; }
  act(x, z, label, fn, r = 1.3) { const a = { x, z, r, label, fn }; this.acts.push(a); return a; }
  exit(x, z, w, d, to, tx, tz, dir = 'd', o = {}) { this.exits.push({ x, z, w, d, to, tx, tz, dir, ...o }); }
  npc(id, look, x, z, dir, label, fn, o = {}) { const n = { id, look, x, z, dir, ...o }; this.npcs.push(n); if (fn) n.act = this.act(x, z, label, fn, o.r || 1.7); if (!o.ghost) this.block(x - .35, z - .2, .7, .45); return n; }
  prop(id, x, z, { s = 1, solid = .4, lit = true } = {}) { const m = sprite(memo('prop' + id, () => P.prop(id)), { lit }); m.scale.setScalar(s); this.add(m, x, z); if (solid) { this.block(x - solid, z - .25, solid * 2, .5); const b = blob(solid * 1.7 * s); this.add(b, x, z); } return m; }
  light(x, y, z, color, int, dist) { const l = new THREE.PointLight(color, int, dist, 1.6); l.position.set(x, y, z); this.scene.add(l); return l; }
  halo(x, y, z, color, size, op) { const g = glow(color, size, op); g.position.set(x, y, z); this.scene.add(g); return g; }
}

/* ---------- Innenräume ---------- */
function interior(id, w, d, o = {}) {
  const c = new Ctx(id, w, d, { inside: true, music: 'home', cam: { dist: 17, minX: Math.min(w / 2, 6), maxX: Math.max(w / 2, w - 6), minZ: d * .45, maxZ: d * .62 }, ...o });
  c.scene.background = new THREE.Color(o.bg || 0x080a12); c.scene.add(new THREE.HemisphereLight(o.sky || 0xfff0dc, o.gnd || 0x8a7a90, o.amb ?? 1.5));
  const sun = new THREE.DirectionalLight(o.sun || 0xfff0d8, o.sunI ?? 1.7); sun.position.set(-5, 10, 8); c.sun = sun; c.scene.add(sun, sun.target); return c;
}
function room(c, x, z, w, d, floor, wall, h = 3.4) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: T(floor, [w / 2, d / 2]) })); f.receiveShadow = true; c.add(f, x + w / 2, z + d / 2);
  c.add(box(w, h, .3, wall, { top: 0x2a2430 }), x + w / 2, z - .15);
}
function wallV(c, x, z, d, wall, h = 3.4) { const b = box(.25, h, d, wall, { top: 0x2a2430 }); c.add(b, x, z + d / 2); c.block(x - .2, z, .4, d); }
function bounds(c) { c.block(-2, -2, c.w + 4, 2.25); c.block(-2, -2, 2.05, c.h + 4); c.block(c.w - .05, -2, 2, c.h + 4); c.block(-2, c.h - .1, c.w + 4, 2); }
function furn(c, x, z, w, h, d, front, top, o = {}) { const b = box(w, h, d, front, { rep: !!o.rep, top: top ?? 0x8a6040, em: o.em }); if (o.y) b.position.y += o.y; c.add(b, x + w / 2, z + d / 2); if (!o.free) c.block(x, z, w, d); return b; }
const wood = (w, h, c = '#a0743f') => face(w, h, p => { p.rect(0, 0, w, h, c, 2); for (let y = 0; y < h; y += 5) p.rect(0, y, w, 1, c, 3); p.rect(0, h - 1, w, 1, c, 0); });
const shelfFace = (seed = 1) => face(32, 40, p => { const r = rng(seed); p.rect(0, 0, 32, 40, '#7a5232', 1); for (let s = 0; s < 4; s++) { p.rect(1, 9 + s * 10, 30, 1, '#a0743f', 3); let x = 2; while (x < 29) { const w = 2 + (r() * 2 | 0), h = 5 + (r() * 3 | 0); if (r() < .85) p.rect(x, 9 + s * 10 - h, w, h, ['#c84a3c', '#3c78c8', '#4a9a5a', '#e0b04a', '#8a5ab0', '#d8d4c8'][r() * 6 | 0], 2 + (r() * 2 | 0)); x += w; } } });
const bedTop = c => face(24, 40, p => { p.rect(0, 0, 24, 40, '#e8ecf4', 3); p.ell(12, 7, 9, 5, '#ffffff', .3); p.rect(0, 14, 24, 26, c, 2); p.rect(0, 14, 24, 3, c, 4); for (let y = 20; y < 40; y += 6) p.rect(0, y, 24, 1, c, 3); });
function rug(c, x, z, w, d, col) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: T(TEX.carpet(col)) })); m.receiveShadow = true; c.add(m, x + w / 2, z + d / 2, .015); }
function pic(c, x, y, z, w, h, px, { basic, k = 1 } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new (basic ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ map: T(px), transparent: true })); if (basic) m.material.color.setScalar(k); c.add(m, x, z, y); return m; }
const windowPx = night => face(28, 26, p => { p.rect(0, 0, 28, 26, '#f0ead8', 2); p.rect(2, 2, 24, 22, night ? '#2a3a6a' : '#8cc8f0', 2); p.rect(2, 14, 24, 10, night ? '#2a3a6a' : '#a4d8f4', 3); if (!night) { p.ell(9, 8, 4, 2, '#ffffff'); p.ell(20, 11, 4, 2, '#ffffff'); } p.rect(13, 2, 2, 22, '#f0ead8', 2).rect(2, 12, 24, 1, '#f0ead8', 2); });
function stairs(c, x, z, up) { for (let i = 0; i < 6; i++) { const h = up ? .35 * (i + 1) : .12; const b = box(1.8, h, .42, TEX.planks('#a87a4c')); c.add(b, x, z - i * .42); if (!up) { b.material.forEach(m => m.color.setScalar(1 - i * .16)); } } }
const door = c => face(24, 40, p => { p.rect(0, 0, 24, 40, c, 2); p.rect(3, 4, 18, 14, c, 1).rect(4, 5, 16, 12, c, 3).rect(3, 21, 18, 15, c, 1).rect(4, 22, 16, 13, c, 3); p.ell(20, 21, 1.5, 1.5, '#ffe08a', .5); });

export const PCX = 3.5; // Computer und Spiegel stehen an derselben Stelle im Bild
export const BUILD = {
  og(S, act) { // Obergeschoss
    const c = interior('og', 18, 7, { title: 'Dein Zimmer' });
    room(c, 0, 0, 7.6, 7, TEX.planks('#b08050'), TEX.wallpaper(S.gender === 'w' ? '#8a78b8' : '#5a88b8')); room(c, 7.6, 0, 4.2, 7, TEX.planks('#a07048'), TEX.wallpaper('#c8b088')); room(c, 11.8, 0, 6.2, 7, TEX.planks('#b88a60'), TEX.wallpaper('#d890a8', '#e4a8bc'));
    bounds(c); wallV(c, 0, 0, 7, TEX.plaster()); wallV(c, 18, 0, 7, TEX.plaster()); wallV(c, 7.6, 0, 4.6, TEX.plaster()); wallV(c, 11.8, 0, 4.6, TEX.plaster());
    rug(c, 2.4, 3.2, 3, 2.2, S.gender === 'w' ? '#4a9a8a' : '#a84848');
    // Schreibtisch mit Computer
    furn(c, PCX - 1.5, .1, 3, 1, 1.1, wood(48, 16), 0xa87a4c); c.block(PCX - 1.5, 0, 3, 1.3);
    furn(c, PCX - .72, .35, 1.44, 1.05, .3, face(24, 18, p => { p.rect(0, 0, 24, 18, '#3a3e4c', 2); }), 0x3a3e4c, { y: 1.12, free: 1 }); furn(c, PCX - .15, .4, .3, .2, .25, 0x2a2e3a, 0x2a2e3a, { y: 1, free: 1 });
    c.screen = pic(c, PCX, 1.65, .66, 1.26, .86, face(20, 14, p => p.rect(0, 0, 20, 14, '#1a2234', 2)), { basic: 1 }); furn(c, PCX - .55, .8, 1.1, .06, .32, 0xd0d4dc, 0xd8dce4, { y: 1, free: 1 }); furn(c, PCX + .95, .25, .4, .8, .7, face(8, 14, p => { p.rect(0, 0, 8, 14, '#3a3e4c', 2); p.rect(2, 2, 4, 1, '#8a94a8', 3); p.dot(3, 5, '#5aff8a'); }), 0x3a3e4c, { y: 1, free: 1 });
    c.add(box(.8, .55, .7, 0x5a6a9a), PCX, 2.05); c.act(PCX, 1.9, 'Computer', act.computer, 1.5);
    furn(c, .3, .4, 1.7, .55, 2.9, 0x8a5c38, bedTop(S.gender === 'w' ? '#8a5ab0' : '#3c78c8')); furn(c, .3, .15, 1.7, 1.1, .22, wood(28, 18, '#8a5c38'), 0x8a5c38); c.act(1.2, 3.5, 'Bett', act.bed, 1.1);
    furn(c, 5.7, .1, 1.6, 2.4, .6, shelfFace(4), 0x7a5232); c.act(6.5, 1.2, 'Regal', act.shelf); pic(c, 1.2, 2.3, .02, 1.5, 1.4, windowPx()); pic(c, PCX, 2.75, .02, 1.1, .7, face(22, 14, p => { p.rect(0, 0, 22, 14, '#2a2a4a', 2); p.poly([[4, 12], [11, 2], [18, 12]], '#8fe0ff', 4, 2); p.poly([[9, 12], [11, 5], [13, 12]], '#ffffff', 4, 3); }));
    // Flur
    stairs(c, 9.7, 2.5, false); c.block(8.5, 0, .35, 2.6); c.block(10.55, 0, .35, 2.6); c.exit(8.8, 0, 1.8, 1.5, 'eg', 9.7, 3.4, 'd'); c.prop('pflanze', 11.2, 1); pic(c, 9.7, 2.6, .02, 1.6, 1.1, face(26, 18, p => { p.rect(0, 0, 26, 18, '#c9a24a', 2); p.rect(2, 2, 22, 14, '#8cc8f0', 3); for (const [x, y, hr, t] of [[5, 7, '#8a5030', '#5a9a8a'], [10, 9, '#7a4a2c', '#3c78c8'], [15, 9, '#e0a84a', '#e07898'], [20, 7, '#d8d8dc', '#8a6a4a']]) { p.rect(x - 1, y + 3, 4, 13 - y, t, 2); p.rect(x - 1, y - 1, 4, 4, hr, 2); p.rect(x, y, 2, 3, '#f0c19a', 3); } }));
    // Zimmer der Schwester
    furn(c, 15.9, .4, 1.7, .55, 2.9, 0xe8d8e0, bedTop('#e07898')); furn(c, 12.2, .1, 1.5, 2.2, .6, shelfFace(9), 0x7a5232); furn(c, 14, .1, 1.5, .95, .9, wood(24, 15, '#e8d8d0'), 0xf0e4dc); pic(c, 14.8, 2.3, .02, 1.5, 1.4, windowPx()); rug(c, 13.2, 3, 3, 2, '#d0689a');
    c.npc('lena', { skin: '#f4c8a4', hair: '#e0a84a', style: 'braids', small: 1, top: '#e07898', pants: '#6a78b8', shoes: '#ffffff', skirt: '#e07898' }, 14.6, 4, 'd', 'Lena', act.lena);
    return c;
  },
  eg(S, act) { // Erdgeschoss
    const c = interior('eg', 20, 8, { title: 'Erdgeschoss' });
    room(c, 0, 0, 7.6, 8, TEX.tiles(), TEX.wallpaper('#e0c878', '#e8d490')); room(c, 7.6, 0, 4.2, 8, TEX.planks('#a07048'), TEX.wallpaper('#c8b088')); room(c, 11.8, 0, 8.2, 8, TEX.planks('#b08050'), TEX.wallpaper('#88a888'));
    bounds(c); wallV(c, 0, 0, 8, TEX.plaster()); wallV(c, 20, 0, 8, TEX.plaster()); wallV(c, 7.6, 0, 4.4, TEX.plaster()); wallV(c, 11.8, 0, 4.4, TEX.plaster());
    const kitchen = face(80, 20, p => { p.rect(0, 0, 80, 20, '#e8e4dc', 2); for (let x = 0; x < 80; x += 16) { p.rect(x + 1, 3, 14, 15, '#e8e4dc', 3); p.rect(x + 11, 6, 2, 4, '#8a8a98', 2); } p.rect(33, 3, 14, 15, '#5a5e6c', 2).rect(35, 7, 10, 8, '#ff9a4a', 1); });
    furn(c, 1.7, .1, 5, 1.15, 1, kitchen, 0xb8b0a4); furn(c, .3, .1, 1.3, 2.6, 1, face(20, 40, p => { p.rect(0, 0, 20, 40, '#d8e0e8', 3); p.rect(0, 14, 20, 1, '#d8e0e8', 1); p.rect(16, 5, 2, 7, '#8a94a4', 2).rect(16, 17, 2, 9, '#8a94a4', 2); p.rect(4, 19, 5, 5, '#ffe14a', 3).rect(8, 26, 4, 4, '#ff8aa0', 3); }), 0xd8e0e8); c.act(.95, 1.5, 'Kühlschrank', act.fridge, 1.2);
    const pot = c.prop('topf', 4.2, .8, { solid: 0, s: .7 }); pot.position.y = 1.15; pic(c, 5.4, 2.3, .02, 1.5, 1.4, windowPx());
    furn(c, 2.2, 4, 2.8, .95, 1.5, wood(44, 15), 0xb88a58); for (const [x, col] of [[2.7, '#e06a4a'], [3.6, '#f0e8d8'], [4.4, '#4a9a5a']]) c.add(box(.35, .1, .35, parseInt(col.slice(1), 16)), x, 4.7, 1); 
    c.npc('mama', { skin: '#f0c19a', hair: '#8a5030', style: 'bun', top: '#5a9a8a', skirt: '#4a6a8a', long: 1, apron: '#f4ecd8', shoes: '#7a4a3a' }, 3.2, 1.9, 'd', 'Mama', act.mama);
    stairs(c, 9.7, 2.5, true); c.block(8.5, 0, .35, 2.7); c.block(10.55, 0, .35, 2.7); c.exit(8.8, 0, 1.8, 2, 'og', 9.7, 3.3, 'd');
    furn(c, 7.72, 6.2, .2, .1, 1.4, 0x5a4030, 0x5a4030, { free: 1 }); c.act(9.7, 7.2, 'Haustür', act.frontdoor, 1.1); rug(c, 8.8, 6.6, 1.8, 1.2, '#7a5a48');
    // Kellertreppe im Wohnzimmer hinten rechts
    furn(c, 17.8, .02, 1.8, 2.7, .12, door('#8a5c38'), 0x5a4030, { free: 1 }); c.act(18.7, .9, 'Keller', act.toCellar, 1.1);
    // Fernseher
    furn(c, 13.4, .1, 2.9, .8, .8, wood(46, 13, '#6a4a34'), 0x7a5640); furn(c, 13.6, .3, 2.5, 1.5, .2, 0x20222c, 0x20222c, { y: .85, free: 1 }); c.tv = pic(c, 14.85, 1.62, .52, 2.3, 1.3, face(36, 20, p => p.rect(0, 0, 36, 20, '#1a2030', 2)), { basic: 1, k: 1.25 }); c.act(14.85, 1.4, 'Fernseher', act.tv, 1.5);
    const sofa = face(48, 18, p => { p.rect(0, 0, 48, 18, '#7a5a9a', 2); p.rect(0, 0, 48, 4, '#7a5a9a', 3).rect(23, 4, 1, 14, '#7a5a9a', 1); }); furn(c, 13.3, 4.4, 3, .5, 1.1, sofa, 0x8a6aaa); furn(c, 13.3, 5.3, 3, 1.05, .3, sofa, 0x7a5a9a); rug(c, 13, 2.1, 3.7, 2.2, '#4a6a9a'); furn(c, 16.6, .1, 1, 2.2, .6, shelfFace(3), 0x7a5232); pic(c, 12.7, 2.3, .02, 1.3, 1.2, windowPx()); c.prop('pflanze', 19.4, 3.4);
    c.npc('opa', { skin: '#ecc0a0', hair: '#d8d8dc', beard: '#e4e4e8', top: '#8a6a4a', pants: '#5a5a68', shoes: '#4a3a34' }, 18.3, 4.6, 's', 'Opa', act.opa, { flip: 1 });
    c.npc('bello', 'dog', 15.6, 3.3, 's', 'Bello', act.dog, { r: 1.3 });
    return c;
  },
  kg(S, act) { // Keller
    const c = interior('kg', 12, 7, { title: 'Keller', amb: .75, sunI: .5, sky: 0x9aa8d0, gnd: 0x404058 }); room(c, 0, 0, 12, 7, TEX.stone('#6a6e7c'), TEX.stone('#7c8090')); bounds(c); wallV(c, 0, 0, 7, TEX.stone()); wallV(c, 12, 0, 7, TEX.stone());
    furn(c, 1.6, .02, 1.8, 2.7, .12, door('#8a5c38'), 0x5a4030, { free: 1 }); c.act(2.5, .9, 'Nach oben', act.fromCellar, 1.1);
    furn(c, 4.2, .1, 1.5, 1.5, 1.2, face(24, 24, p => { p.rect(0, 0, 24, 24, '#e4e8ec', 3); p.rect(0, 0, 24, 5, '#e4e8ec', 2); p.ell(12, 14, 7, 7, '#8a94a4'); p.ell(12, 14, 5, 5, '#5a9ad0', -.3); p.dot(4, 2, '#ff5a4a').dot(7, 2, '#5aff8a'); }), 0xe4e8ec); c.act(4.95, 1.8, 'Waschmaschine', act.washer, 1.2);
    furn(c, 9.9, .1, 1.7, 2.4, .6, shelfFace(17), 0x7a5232); c.prop('kiste', 6.4, .8); c.prop('kiste', 11.2, 2.4); c.prop('fass', 1, 4.8);
    const m = sprite(face(34, 54, p => { p.poly([[4, 53], [4, 14], [9, 5], [17, 1], [25, 5], [30, 14], [30, 53]], '#c8c0b0', 3, 1); for (const x of [9, 15, 22, 27]) p.cap(x, 14, x + 1, 51, .7, .7, '#8a8478'); p.outline(); }).canvas()); c.add(m, 8.2, .6); c.block(7.4, 0, 1.6, .8); c.act(8.2, 1.4, 'Verhängter Spiegel', act.oldmirror, 1.2);
    c.npc('minka', 'cat', 6.9, 3.6, 's', 'Minka', act.cat, { r: 1.3 }); c.light(6, 3.2, 3, 0xffd8a0, 14, 9); c.halo(6, 3.2, 3, 0xffd8a0, 1.6, .7); return c;
  },
  huette(S, act) {
    const c = interior('huette', 12, 7, { title: 'Deine Hütte', music: S.flags.wake ? 'field' : 'mirror', amb: 1.35, sunI: 1.3, sky: 0xc8d0f0, gnd: 0x705a50, sun: 0xffe4c0 });
    room(c, 0, 0, 12, 7, TEX.planks('#7a5638'), TEX.logs(), 3.2); bounds(c); wallV(c, 0, 0, 7, TEX.logs(), 3.2); wallV(c, 12, 0, 7, TEX.logs(), 3.2);
    c.mirrorAt = [PCX, 1.75, .62]; if (!S.flags.wake) { const f = sprite(memo('mframe', () => mirrorFrame().canvas())); f.scale.setScalar(.74); c.add(f, PCX, .6); c.mirrorFrame = f; } else { const f = sprite(memo('mframe2', () => mirrorFrame().canvas())); f.scale.setScalar(.74); c.add(f, PCX, .6); c.act(PCX, 1.6, 'Leerer Rahmen', act.frame, 1.3); }
    c.block(PCX - 1.2, 0, 2.4, 1.1); rug(c, 2.4, 3, 2.4, 1.8, '#8a5a40');
    furn(c, .3, .4, 1.7, .45, 2.8, 0x6a4a34, bedTop('#8a7a5a')); c.act(1.2, 3.4, 'Strohbett', act.hutbed, 1.1); furn(c, 6, .5, 1.9, .95, 1.1, wood(30, 15, '#7a5638'), 0x8a6040); const pt = c.prop('topf', 6.6, 1.1, { solid: 0, s: .6 }); pt.position.y = .95;
    const st = furn(c, 9, .05, 2, 1.7, .9, TEX.stone(), 0x7c8294, { rep: 1 }); c.fire = c.prop('feuer', 10, 1.15, { lit: false, solid: 0, s: .8 }); c.light(10, 1.3, 2, 0xff9a4a, 26, 10); c.halo(10, .9, 1.3, 0xff8a3c, 3.4, .5); furn(c, 9.4, .05, 1.2, 1.5, .7, TEX.stone('#6c7488'), 0x6c7488, { y: 1.7, free: 1, rep: 1 });
    c.chest = [8.4, 1.1]; if (S.flags.hutchest) c.prop('truheauf', 8.35, 1.2); else { const t = c.prop('truhe', 8.35, 1.2); c.act(8.35, 1.6, 'Truhe', () => act.chest('hutchest', t), 1.1); }
    pic(c, 5.5, 2.1, .02, 1, 1, face(18, 18, p => { p.rect(0, 0, 18, 18, '#5a3c28', 2); p.rect(2, 2, 14, 14, '#bcd4f0', 3); p.rect(8, 2, 2, 14, '#5a3c28', 2).rect(2, 8, 14, 2, '#5a3c28', 2); })); c.prop('fass', 11.4, 3.2);
    furn(c, 4.9, 6.86, 2.2, .08, .14, 0xfff0c0, 0xfff0c0, { free: 1 }); c.exit(5, 6.3, 2, 1, 'wald', 9, 12.6, 'd', { need: 'wake' }); c.door = [6, 6.4]; return c;
  },
  gasthaus(S, act) {
    const c = interior('gasthaus', 18, 8, { title: 'Gasthaus „Zum warmen Ofen“', music: 'inn', amb: .95, sunI: .9, sky: 0xffdcb0, gnd: 0x705048, sun: 0xffd8a0 });
    room(c, 0, 0, 18, 8, TEX.planks('#8a5c3c'), TEX.plaster()); bounds(c); wallV(c, 0, 0, 8, TEX.logs()); wallV(c, 18, 0, 8, TEX.logs());
    for (let x = 0; x <= 18; x += 3) c.add(box(.3, 3.4, .1, 0x5a3c28), x, .08);
    furn(c, 1.4, 1.6, 4.2, 1.15, .8, TEX.planks('#7a4c30'), 0xa87448, { rep: 1 }); c.npc('wirtin', { skin: '#ecb890', hair: '#a84a30', style: 'bun', top: '#d8d0bc', skirt: '#7a2c3c', long: 1, apron: '#f0e8d4', belt: '#4a3028' }, 3.4, 1.05, 'd', 'Wirtin Marta', act.wirtin, { r: 2.4 }); furn(c, 1.4, .05, 4.2, 2.4, .5, shelfFace(22), 0x5a3c28);
    furn(c, 8, .05, 2.6, 2.9, .9, TEX.stone(), 0x7c8294, { rep: 1 }); c.fire = c.prop('feuer', 9.3, 1.1, { lit: false, solid: 0 }); c.light(9.3, 1.5, 2.2, 0xff9a4a, 34, 13); c.halo(9.3, 1, 1.3, 0xff8a3c, 4, .5);
    for (const [x, z] of [[8.2, 4.2], [12.6, 2], [13.4, 5.2], [2.6, 5]]) { furn(c, x, z, 2, .9, 1.2, wood(32, 14, '#7a4c30'), 0xa87448); c.halo(x + 1, 1.25, z + .5, 0xffc060, .9, .7); c.add(box(.12, .3, .12, 0xfff0d0), x + 1, z + .5, 1.05); }
    act.companions(c, { hedda: [7.4, 5, 'd'], benno: [11.6, 5.9, 'd'], falk: [16.4, 3, 'd'], runa: [12, 2.9, 'd'] });
    c.npc('gast', { skin: '#e4b48c', hair: '#6a4a38', beard: '#6a4a38', top: '#5a7048', pants: '#4a4038' }, 15.6, 5.9, 'd', 'Holzfäller', act.gast);
    c.exit(8, 7.3, 2.4, 1, 'dorf', 12, 12.4, 'd'); furn(c, 8, 7.86, 2.4, .08, .14, 0xfff0c0, 0xfff0c0, { free: 1 }); return c;
  },
  schmiede(S, act) {
    const c = interior('schmiede', 12, 7, { title: 'Schmiede', music: 'village', amb: .8, sunI: .8, sky: 0xffc8a0, gnd: 0x604848 }); room(c, 0, 0, 12, 7, TEX.stone('#7c7480'), TEX.stone('#8a8490')); bounds(c); wallV(c, 0, 0, 7, TEX.stone()); wallV(c, 12, 0, 7, TEX.stone());
    furn(c, 7.6, .05, 3, 1.3, 1.3, TEX.stone('#6c6470'), 0x3a2a2a, { rep: 1 }); c.fire = c.prop('feuer', 9.1, .9, { lit: false, solid: 0, s: 1.1 }); c.fire.position.y = 1.1; c.light(9.1, 2.2, 2.2, 0xff7a2c, 38, 12); c.halo(9.1, 2, 1.2, 0xff6a1c, 4.4, .55); c.prop('amboss', 5.6, 2.9, { solid: .8 }); c.prop('fass', 1, 1); c.prop('holz', 11, 2.6);
    pic(c, 3.2, 2.1, .02, 3.4, 1.6, face(56, 26, p => { p.rect(0, 2, 56, 2, '#5a3c28', 2); [['axe', 8], ['sword', 20], ['hammer', 32], ['dagger', 44]].forEach(([t, x]) => P.weapon(p, { type: t }, x, 8, Math.PI)); p.outline(); }));
    c.npc('schmied', { skin: '#c88a60', hair: '#3a2c28', beard: '#3a2c28', top: '#6a4a3c', apron: '#8a6040', pants: '#3c3a48', gloves: '#4a3428' }, 5.4, 1.9, 'd', 'Schmied Gerold', act.schmied, { r: 2.4 }); c.exit(5, 6.3, 2, 1, 'dorf', 25, 11.2, 'd'); furn(c, 5, 6.86, 2, .08, .14, 0xfff0c0, 0xfff0c0, { free: 1 }); return c;
  },
  laden(S, act) {
    const c = interior('laden', 11, 7, { title: 'Tränke und Allerlei', music: 'village', amb: 1.2, sunI: 1 }); room(c, 0, 0, 11, 7, TEX.planks('#8a6040'), TEX.wallpaper('#7a6a9a', '#8a7aac')); bounds(c); wallV(c, 0, 0, 7, TEX.logs()); wallV(c, 11, 0, 7, TEX.logs());
    const bottles = face(48, 40, p => { p.rect(0, 0, 48, 40, '#6a4830', 1); for (let s = 0; s < 3; s++) { p.rect(0, 12 + s * 13, 48, 1, '#a0743f', 3); for (let i = 0; i < 6; i++) { const c = ['#e0483c', '#4a8ae0', '#5ac85a', '#e0b03c', '#b05ae0', '#5ad8d8'][(i * 5 + s * 2) % 6]; p.ell(5 + i * 7.6, 9 + s * 13, 2.6, 2.8, c, .3); p.rect(4 + i * 7.6, 4 + s * 13, 2, 3, '#e8e4d8', 3); } } });
    furn(c, 1, .05, 3, 2.5, .5, bottles, 0x6a4830); furn(c, 7, .05, 3, 2.5, .5, bottles, 0x6a4830); furn(c, 3.4, 2, 4.2, 1.1, .8, TEX.planks('#7a4c30'), 0xa87448, { rep: 1 }); c.prop('kiste', 1, 3.6); c.prop('kiste', 10, 3.4); c.prop('fass', 1.1, 5); c.light(5.5, 3, 3, 0xffd8a0, 16, 9);
    c.npc('haendler', { skin: '#dca880', hair: '#5a5a68', style: 'short', hat: 'wizard', hatCol: '#4a5a9a', top: '#7a4a9a', skirt: '#7a4a9a', long: 1, belt: '#e8b04a' }, 5.5, 1.4, 'd', 'Händler Ossian', act.haendler, { r: 2.4 }); c.exit(4.5, 6.3, 2, 1, 'dorf', 34, 13.2, 'd'); furn(c, 4.5, 6.86, 2, .08, .14, 0xfff0c0, 0xfff0c0, { free: 1 }); return c;
  },
  wald(S, act) {
    const c = outdoor('wald', 70, 42, { title: 'Schneewald', music: 'field', seed: 11, paths: [[[9, 13], [13, 17], [22, 18], [30, 13], [38, 12], [45, 18], [52, 23], [61, 21], [72, 21]]], clear: [[9, 14, 5], [22, 19, 4.5], [30, 13, 4], [24, 29, 6], [38, 12, 4.5], [45, 18, 4], [50, 31, 5.5], [58, 11, 4.5], [61, 21, 4.5], [36, 27, 3.5]], trails: [[[22, 19], [24, 29], [36, 27], [50, 31], [52, 23]], [[52, 22], [58, 11]]], ponds: [[24, 30, 4, 2.6]] });
    house(c, 6, 6.4, 6, 4.6, { wall: 'log', doorX: 3, h: 2.7 }); c.exit(8.2, 11, 1.6, .75, 'huette', 6, 5.6, 'u'); c.prop('holz', 13.2, 10.8); c.prop('stumpf', 5.2, 13.5); c.prop('schild', 14.5, 15.4); c.act(14.5, 16, 'Schild', act.sign1, 1.3); c.prop('laterne', 11.9, 12); c.halo(11.9, 2.1, 12.05, 0xffc060, 2.2, .6); c.light(11.6, 2, 13, 0xffb050, 10, 7);
    if (!S.flags.w1) { const t = c.prop('truhe', 21, 26.6); c.act(21, 27.1, 'Truhe', () => act.chest('w1', t), 1.2); } else c.prop('truheauf', 21, 26.6); if (!S.flags.w2) { const t = c.prop('truhe', 52.6, 29.2); c.act(52.6, 29.7, 'Truhe', () => act.chest('w2', t), 1.2); } else c.prop('truheauf', 52.6, 29.2);
    if (!S.flags.staff) { const s = c.prop('staffitem', 58.4, 9, { solid: .3 }); const g = c.halo(58.4, 1.8, 9.1, 0xff7a2c, 2.6, .7); c.act(58.4, 9.4, 'Etwas glüht im Schnee', () => act.staff(s, g), 1.4); }
    c.exit(68.6, 18, 1.4, 6, 'dorf', 2.4, 17, 'r');
    c.foes = [['hase', 18, 17], ['hase', 24, 20], ['hase', 30, 12.5], ['ratte', 23, 28], ['ratte', 36, 27], ['hase', 39, 13], ['kaefer', 46, 18.5], ['ratte', 53, 23], ['kaefer', 49, 31], ['kraehe', 57, 13], ['kraehe', 61, 21]]; return c;
  },
  dorf(S, act) {
    const c = outdoor('dorf', 48, 34, { title: 'Dorf Tannenruh', music: 'village', evening: 1, seed: 5, dens: .9, paths: [[[-2, 17], [10, 17], [20, 18], [30, 17], [40, 20], [50, 20]], [[12, 12], [13, 17]], [[25, 11], [24, 17]], [[34, 13], [33, 17]], [[20, 18], [21, 28]]], clear: [[8, 17, 7], [20, 17, 10], [32, 17, 8], [41, 20, 5.5], [21, 26, 5], [12, 14, 5], [26, 13, 5], [34, 14, 5]], rough: .3 });
    house(c, 7.6, 5, 8.6, 6, { wall: 'fach', doorX: 4.4, sign: 'krug', h: 3.6 }); c.exit(11.2, 11, 1.6, .75, 'gasthaus', 9.2, 6.4, 'u'); house(c, 21.8, 4.8, 6.4, 5, { wall: 'stein', doorX: 3.2, sign: 'amboss', h: 2.9 }); c.exit(24.2, 9.8, 1.6, .75, 'schmiede', 6, 5.4, 'u'); house(c, 31, 7, 6, 4.8, { wall: 'fach', doorX: 3, sign: 'trank', h: 3 }); c.exit(33.2, 11.8, 1.6, .75, 'laden', 5.5, 5.4, 'u'); house(c, 38.8, 9.4, 6, 5, { wall: 'log', doorX: 3, h: 2.8 }); house(c, 13.6, 23.2, 5, 4, { wall: 'fach', doorX: 2.5, h: 2.6 }); house(c, 24, 23, 5.4, 4, { wall: 'log', doorX: 2.7, h: 2.6 });
    c.prop('brunnen', 20.5, 15, { solid: 1.1 }); c.act(20.5, 15.8, 'Brunnen', act.well, 1.7);
    for (const [x, z, l] of [[17.2, 12.6, 1], [29.6, 13, 1], [9, 19.6, 1], [37.6, 18, 0], [22.8, 21, 0], [6, 12.6, 0]]) { c.prop('laterne', x, z, { solid: .25 }); c.halo(x, 2.1, z + .05, 0xffc060, 2.6, .65); if (l) c.light(x, 2.2, z + 1, 0xffb050, 14, 9); } c.light(21, 2, 20, 0xffb050, 10, 9);
    c.prop('amboss', 29.2, 10.6, { solid: .7 }); c.prop('fass', 17, 11.2); c.prop('fass', 16.6, 12); c.prop('kiste', 37.6, 12.6); c.prop('kiste', 38.2, 13.4); c.prop('holz', 45.4, 15.6); c.prop('holz', 19.4, 27.4); c.prop('schild', 43.6, 17.6); c.act(43.6, 18.2, 'Schild', act.sign2, 1.3);
    c.npc('kind', { skin: '#f0c49c', hair: '#c88a3c', small: 1, top: '#b8443c', pants: '#4a5a4a', hat: 'coif', hatCol: '#3c6a9a' }, 18, 19.6, 'd', 'Kind', act.kind); c.npc('alte', { skin: '#e8c0a0', hair: '#e4e4ea', style: 'bun', top: '#6a5a7a', skirt: '#6a5a7a', long: 1, hat: 'coif', hatCol: '#8a4a5a' }, 28, 18.6, 'd', 'Alte Frau', act.alte); c.npc('wache', { skin: '#d8a078', hair: '#4a3a30', hat: 'helm', hatCol: '#8c97ab', top: '#7a2c3c', belt: '#3a2a24', pants: '#4a4a58', cape: '#7a2c3c' }, 42.6, 22.4, 's', 'Torwache', act.wache, { flip: 1 });
    c.npc('hund', 'dog', 23.4, 19.8, 's', 'Hund', act.dorfhund, { r: 1.3 }); c.exit(0, 14, 1.2, 7, 'wald', 66.6, 21, 'l'); c.exit(46.8, 17, 1.4, 7, 'pass', 2.6, 19, 'r'); return c;
  },
  pass(S, act) {
    const c = outdoor('pass', 72, 40, { title: 'Wolfspass', music: 'field', dusk: 1, seed: 23, cliffs: 1, paths: [[[-2, 19], [9, 19], [17, 24], [27, 23], [34, 15], [44, 13], [52, 19], [60, 18], [66, 12], [66, 4]]], clear: [[7, 19, 4], [18, 24, 5], [28, 23, 4], [35, 14, 4.5], [25, 9, 4.5], [44, 13, 4.5], [52, 20, 5], [46, 30, 5.5], [61, 28, 4], [60, 17, 4.5], [66, 10, 4]], trails: [[[33, 15], [25, 9]], [[52, 20], [46, 30], [61, 28], [60, 18]]], ponds: [[46, 31, 3.6, 2.2]] });
    [['k1', 22.6, 7.4], ['k2', 43, 28.6], ['k3', 62.6, 26.4]].forEach(([f, x, z]) => { if (S.flags[f]) return; const m = sprite(memo('herb', () => P.bush(4, true))); c.add(m, x, z); const g = c.halo(x, 1, z + .1, 0x8ff4ff, 2.2, .55); c.act(x, z + .3, 'Frostkraut', () => act.herb(f, m, g), 1.3); });
    if (!S.flags.p1) { const t = c.prop('truhe', 27.4, 7); c.act(27.4, 7.5, 'Truhe', () => act.chest('p1', t), 1.2); } else c.prop('truheauf', 27.4, 7); if (!S.flags.p2) { const t = c.prop('truhe', 49.6, 28.4); c.act(49.6, 28.9, 'Truhe', () => act.chest('p2', t), 1.2); } else c.prop('truheauf', 49.6, 28.4);
    c.prop('schild', 63.2, 14.4); c.act(63.2, 15, 'Schild', act.sign3, 1.3); c.exit(0, 15, 1.2, 8, 'dorf', 44.6, 20, 'l'); c.exit(63, 0, 6, 3, 'klamm', 14, 19, 'u');
    c.foes = [['kaefer', 17, 24], ['kraehe', 27, 23], ['kobold', 34, 15], ['kobold', 25, 10], ['wolf', 44, 13], ['kobold', 52, 20], ['wolf', 47, 28], ['wolf', 60, 27], ['kobold', 60, 17], ['wolf', 66, 11]]; return c;
  },
  klamm(S, act) {
    const c = outdoor('klamm', 28, 24, { title: 'Wolfsklamm', music: 'mirror', night: 1, seed: 31, cliffs: 1, paths: [[[14, 26], [14, 10]]], clear: [[14, 11, 7.5], [14, 19, 3.6]], ponds: [[14, 11, 5.5, 3.6]] }); c.exit(10, 22.2, 8, 2, 'pass', 66, 5, 'd');
    if (!S.flags.boss) { c.boss = { x: 14, z: 8.4 }; } else c.act(14, 9, 'Spuren im Eis', act.afterboss, 2);
    for (const [x, z] of [[8, 7], [20, 7.4], [7.6, 14], [20.6, 14]]) { const m = sprite(memo('crystal', () => face(28, 46, p => { p.poly([[4, 45], [7, 18], [11, 12], [14, 45]], '#7fdcff', 4, 1); p.poly([[10, 45], [13, 8], [17, 0], [21, 10], [20, 45]], '#a4ecff', 4, 1); p.poly([[19, 45], [22, 22], [25, 20], [26, 45]], '#5ab8e8', 4, 1); p.outline(); }).canvas())); c.add(m, x, z); c.block(x - .8, z - .3, 1.6, .6); c.halo(x, 1.4, z + .1, 0x6ad8ff, 3.4, .4); } c.light(14, 4, 11, 0x7fd8ff, 14, 13); return c;
  },
};

export function mirrorFrame() { return face(48, 66, p => { p.cap(12, 62, 36, 62, 2.4, 2.4, '#6a4a34'); p.cap(14, 50, 11, 62, 2, 2.4, '#6a4a34'); p.cap(34, 50, 37, 62, 2, 2.4, '#6a4a34'); p.ell(24, 29, 19, 27, '#b08a4a'); p.ell(24, 29, 17, 25, '#8a6634', -.4); p.ell(24, 29, 14.5, 22.5, '#0c1020', -1); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; p.ell(24 + Math.cos(a) * 17, 29 + Math.sin(a) * 25, 1.5, 1.5, '#bdeaff', .4); } p.poly([[20, 3], [24, -3], [28, 3], [24, 7]], '#7fdcff', 4, 2); p.outline(); }); }
// Bild im Spiegel: das Kind vor dem Computer
export function mirrorImage(look, still = true) { const p = new Px(30, 46), h = P.human({ ...look, wr: null, wl: null }, 'd', 0, 'sit'); for (let y = 0; y < 46; y++) for (let x = 0; x < 30; x++) { const u = (x + .5 - 15) / 14.5, v = (y + .5 - 23) / 22.5; if (u * u + v * v > 1) continue; const wall = y < 26 ? [70, 96, 140] : [84, 70, 82]; let c = mix(wall, [30, 40, 70], Math.min(1, Math.abs(u) * .7 + .1)); if (x > 19 && y < 20 && y > 8) c = (x % 4 && y % 6) ? [150 - x * 2, 90 + (x * 13 % 60), 80 + (y * 9 % 80)] : [70, 48, 40]; p.set(x, y, c); const sx = x + 9, sy = y + 5; const i = (sy * 48 + sx) * 4; if (h.d[i + 3] && y < 36) { const k = 1 - Math.abs(y - 20) / 60; p.set(x, y, mix([h.d[i], h.d[i + 1], h.d[i + 2]], [130, 200, 255], .28 * k)); } if (y >= 34 && Math.abs(x - 15) < 10) p.set(x, y, y === 34 ? [150, 210, 255] : [40, 44, 58]); } return p.canvas(); }

/* ---------- Draußen ---------- */
function outdoor(id, w, h, o) {
  const c = new Ctx(id, w, h, { ...o, cam: { dist: 21, minX: 9, maxX: w - 9, minZ: 6, maxZ: h - 5 } }), r = rng(o.seed), G = c.grid = new Uint8Array(w * h).fill(1), way = new Uint8Array(w * h);
  const carve = (x, z, rad, k = 0) => { for (let j = Math.floor(z - rad - 2); j <= z + rad + 2; j++) for (let i = Math.floor(x - rad - 2); i <= x + rad + 2; i++) { if (i < 0 || j < 0 || i >= w || j >= h) continue; const d = Math.hypot(i + .5 - x, (j + .5 - z) * 1.12) + noise2(i, j) * (o.rough ?? .8); if (d < rad) { G[j * w + i] = 0; if (k && d < k) way[j * w + i] = 1; } } };
  const line = (p, rad, k) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [q, s] = p[i + 1], n = Math.ceil(Math.hypot(q - a, s - b)); for (let t = 0; t <= n; t++) carve(a + (q - a) * t / n, b + (s - b) * t / n, rad, k); } };
  for (const [x, z, q] of o.clear) carve(x, z, q); for (const p of o.paths) line(p, 2.5, 1.15); for (const p of o.trails || []) line(p, 1.9, 0);
  const mood = o.night ? { bg: 0x101a38, hemi: [0x6a88d8, 0x202848, 1.15], sun: [0x9ab8ff, 1.5], fog: [26, 60] } : o.evening ? { bg: 0x3a4678, hemi: [0x92a4e0, 0x584868, 1.25], sun: [0xffa878, 1.35], fog: [30, 70] } : o.dusk ? { bg: 0x7a78a8, hemi: [0xb0b8f0, 0x685878, 1.3], sun: [0xffb888, 1.9], fog: [28, 66] } : { bg: 0xa8c0e0, hemi: [0xc8dcff, 0x8088a8, 1.45], sun: [0xffe8c4, 2.1], fog: [30, 72] };
  c.scene.background = new THREE.Color(mood.bg); c.scene.fog = new THREE.Fog(mood.bg, ...mood.fog); c.scene.add(new THREE.HemisphereLight(...mood.hemi)); const sun = c.sun = new THREE.DirectionalLight(...mood.sun); sun.position.set(-7, 12, 7); c.scene.add(sun, sun.target); c.snow = true;
  // Boden als ein großes Bild malen (16 Pixel pro Feld)
  const pad = 14, gw = (w + pad * 2) * 16, gh = (h + pad * 2) * 16, cvs = document.createElement('canvas'); cvs.width = gw / 1; cvs.height = gh; const g = cvs.getContext('2d'); g.fillStyle = '#e6eefb'; g.fillRect(0, 0, gw, gh);
  const img = g.createImageData(w * 16, h * 16), D = img.data, pond = (x, z) => { let m = 9; for (const [a, b, q, s] of o.ponds || []) m = Math.min(m, Math.hypot((x - a) / q, (z - b) / s)); return m; }, rr = rng(o.seed + 1);
  for (let y = 0; y < h * 16; y++) for (let x = 0; x < w * 16; x++) {
    const u = x / 16, v = y / 16, n = noise2(u, v, .7), j = rr(), fx = u + Math.sin(v * 5.1 + n) * .16 + (j - .5) * .14, fz = v + Math.sin(u * 4.7 - n) * .16 + (j - .5) * .14, i = Math.floor(fz) * w + Math.floor(fx); let cl = [232 + n * 9 + j * 8, 239 + n * 7 + j * 6, 251]; if (j > .996) cl = [255, 255, 255];
    const blockd = !(fx >= 0 && fz >= 0 && fx < w && fz < h) || G[i]; if (blockd) cl = mix(cl, [176, 192, 224], .42); else if (way[i]) { const t = noise2(u * 2.2, v * 2.2) * .5 + j * .5; cl = t < -.12 ? [206, 212, 226] : mix([128, 106, 94], [194, 174, 156], t * .5 + .1 + P.grau('erde', x, y) * .75); if (j < .04) cl = [122, 104, 96]; }
    const pd = pond(u, v) + n * .07; if (pd < 1) { cl = pd > .93 ? [250, 253, 255] : mix([124, 176, 222], [178, 216, 242], .5 + n * .4 + (Math.abs(Math.sin(u * 1.3 + v * 2.1 + n * 2)) > .985 ? .6 : 0)); if ((x + y * 2) % 61 < 2 && n > .2) cl = [230, 246, 255]; }
    const k = (y * w * 16 + x) * 4; D[k] = cl[0]; D[k + 1] = cl[1]; D[k + 2] = cl[2]; D[k + 3] = 255;
  } g.putImageData(img, pad * 16, pad * 16);
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(w + pad * 2, h + pad * 2).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: T(cvs) })); gm.material.map.generateMipmaps = true; gm.material.map.minFilter = THREE.LinearMipmapLinearFilter; gm.receiveShadow = true; c.add(gm, w / 2, h / 2);
  // Bäume: nah vor dem Weg nur niedriges Gebüsch, damit nichts die Figur verdeckt
  const inst = {}; const put = (k, x, z, s) => (inst[k] ||= []).push([x, z, s]);
  for (let j = -9; j < h + 7; j++) for (let i = -9; i < w + 9; i++) {
    const inb = i >= 0 && j >= 0 && i < w && j < h; if (inb && !G[j * w + i]) { if (r() < .035 && !way[j * w + i] && pond(i, j) > 1.15) put('grass' + (r() * 3 | 0), i + r(), j + r(), .8 + r() * .5); continue; }
    let north = 20; for (let k = 1; k < 14; k++) { const q = j - k; if (q < 0) break; if (q < h && [i - 1, i, i + 1].some(a => a >= 0 && a < w && !G[q * w + a])) { north = k; break; } }
    const x = i + .2 + r() * .6, z = j + .3 + r() * .5, q = r(); let edge = false; if (inb) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = i + a, n = j + b; if (m >= 0 && n >= 0 && m < w && n < h && !G[n * w + m]) edge = true; }
    if (o.cliffs && north > 5 && noise2(i * .5, j * .5) > -.1) { if ((i + j) % 1 === 0) put('cliff', i + .5, j + .5, north > 9 ? 2 : 1); continue; }
    const max = Math.min(1.15, north * .11); if (north < 3) { if (edge || q < .4) put(q < .45 ? 'bush' + (r() * 2 | 0) : q < .75 ? 'rock' + (r() * 2 | 0) : 'grass' + (r() * 3 | 0), x, z, .75 + r() * .4); }
    else if (q < (edge ? .75 : .42) * (o.dens ?? 1)) put(r() < .1 && max > .6 ? 'bare' + (r() * 2 | 0) : 'pine' + (r() * 3 | 0), x, z, Math.max(.28, max * (.72 + r() * .32)));
  }
  const mt = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3();
  for (const k in inst) { const L = inst[k]; if (k === 'cliff') { const n = L.reduce((a, b) => a + b[2], 0), t = T(memo('rockface', () => TEX.rockface()), [.5, .5]), side = new THREE.MeshLambertMaterial({ map: t }), top = new THREE.MeshLambertMaterial({ map: T(memo('snowt', () => TEX.snow()), [.5, .5]) }); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1.6, 1).translate(0, .8, 0), [side, side, top, top, side, side], n); let q = 0; for (const [x, z, s] of L) for (let y = 0; y < s; y++) im.setMatrixAt(q++, mt.compose(V.set(x, y * 1.6 - ((x * 7 + z * 3) % 3) * .2, z), Q, Sc.set(1, 1, 1))); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; c.scene.add(im); continue; }
    const kind = k.slice(0, -1), sd = +k.slice(-1), cv = memo(k, () => ({ pine: s => P.pine(s + 3), bare: s => P.bare(s + 5), bush: s => P.bush(s + 2), rock: s => P.rock(s + 1), grass: s => P.grass(s + 1) })[kind](sd)); const im = new THREE.InstancedMesh(plane(cv.width, cv.height).clone(), new THREE.MeshLambertMaterial({ map: T(cv), alphaTest: .5, side: THREE.DoubleSide }), L.length); L.forEach(([x, z, s], i) => im.setMatrixAt(i, mt.compose(V.set(x, 0, z), Q, Sc.set((i % 2 ? 1 : -1) * s, s, s)))); im.castShadow = kind !== 'grass'; im.frustumCulled = false; c.scene.add(im); }
  return c;
}
function house(c, x, z, w, d, { wall = 'fach', doorX = w / 2, h = 3, sign } = {}) {
  const W = Math.round(w * 16), H = Math.round(h * 16), r = rng(x * 7 + z), base = { fach: TEX.plaster(), log: TEX.logs(), stein: TEX.stone('#8a8896') }[wall];
  const paint = front => face(W, H, p => { for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const k = ((y % 32) * 32 + i % 32) * 4; p.set(i, y, base.d.subarray(k, k + 3)); }
    if (wall === 'fach') { const B = '#5a3c2c'; p.rect(0, 0, W, 4, B, 2).rect(0, H - 4, W, 4, B, 1).rect(0, H >> 1, W, 3, B, 2); for (let i = 0; i <= W; i += 24) p.rect(Math.min(i, W - 4), 0, 4, H, B, 2); p.cap(4, H - 6, 22, (H >> 1) + 4, 1.4, 1.4, B); p.cap(W - 6, H - 6, W - 24, (H >> 1) + 4, 1.4, 1.4, B); }
    p.rect(0, H - 5, W, 5, '#6c7488', 1); for (let i = 0; i < W; i += 1) if (r() < .8) p.rect(i, H - 2 - (r() * 2 | 0), 1, 4, '#ffffff', 3);
    if (front) { const dx = Math.round(doorX * 16) - 11; p.rect(dx - 2, H - 38, 26, 38, '#3c281e', 1); p.rect(dx, H - 36, 22, 36, '#8a5a34', 2); for (let i = 0; i < 22; i += 5) p.rect(dx + i, H - 36, 1, 36, '#8a5a34', 1); p.rect(dx, H - 28, 22, 2, '#4a4a58', 2).rect(dx, H - 10, 22, 2, '#4a4a58', 2); p.ell(dx + 18, H - 18, 1.6, 1.6, '#e8c06a', .4); } });
  const F = paint(true), Sd = paint(false), b = box(w, h, d, F, { rep: false, top: 0x5a4a48 }); const sideM = new THREE.MeshLambertMaterial({ map: T(Sd) }); b.material[0] = b.material[1] = sideM; c.add(b, x + w / 2, z + d / 2); c.block(x - .1, z - .3, w + .2, d + .15); c.clearRect?.(x, z, w, d);
  // Dach
  const a = .72, o = .55, half = d / 2 + o, L = half / Math.cos(a), rh = half * Math.tan(a), sr = memo('snowroof', () => TEX.snowroof());
  for (const s of [1, -1]) { const m = box(w + o * 2, .28, L, 0xe8f0ff, { top: sr }); m.material[2] = new THREE.MeshLambertMaterial({ map: T(sr, [(w + o * 2) / 4, 1]) }); if (s < 0) { m.material[2].map.repeat.y = -1; m.material[2].map.offset.y = 1; } m.position.set(0, 0, 0); m.rotation.x = s * a; c.add(m, x + w / 2, z + d / 2 + s * half / 2, h + rh / 2 - o * Math.tan(a) + .16); }
  const tri = new THREE.BufferGeometry(), gy = (d / 2) * Math.tan(a); tri.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -d / 2, 0, 0, d / 2, 0, gy, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2)); tri.computeVertexNormals(); for (const q of [x, x + w]) { const m = new THREE.Mesh(tri, new THREE.MeshLambertMaterial({ map: T(base, [2, 1]), side: THREE.DoubleSide })); c.add(m, q, z + d / 2, h); }
  const ch = box(.8, 1.7, .8, TEX.stone('#7c7480'), { top: 0xf0f4ff }); c.add(ch, x + w * .78, z + d * .35, h + rh * .75); (c.smoke ||= []).push([x + w * .78, h + rh * .75 + 1.1, z + d * .35]);
  // leuchtende Fenster
  const wp = memo('winlit', () => face(20, 18, p => { p.rect(0, 0, 20, 18, '#4a3020', 1); p.rect(2, 2, 16, 13, '#ffc45a', 3); p.rect(2, 9, 16, 6, '#ffb040', 2); p.rect(9, 2, 2, 13, '#4a3020', 1).rect(2, 8, 16, 1, '#4a3020', 1); p.rect(0, 15, 20, 3, '#ffffff', 3); })); const wins = [doorX - 2.1, doorX + 2.1].filter(q => q > .8 && q < w - .8); for (const q of wins) { pic(c, x + q, h * .5, z + d + .03, 1.25, 1.12, wp, { basic: 1, k: c.evening ? 1.55 : 1 }); c.halo(x + q, h * .5, z + d + .2, 0xffb050, 2.6, c.evening ? .45 : .16);  }
  if (sign) { const sp = face(22, 20, p => { p.cap(2, 2, 20, 2, 1, 1, '#4a4a58'); p.rect(4, 4, 15, 14, '#a87c4c', 2).rect(4, 4, 15, 1, '#a87c4c', 4); if (sign === 'krug') { p.rect(8, 8, 6, 8, '#e8c06a', 3); p.rect(14, 10, 2, 4, '#e8c06a', 2); p.rect(8, 7, 6, 2, '#ffffff', 4); } if (sign === 'amboss') p.poly([[6, 8], [17, 8], [14, 11], [13, 15], [9, 15], [8, 11]], '#4a4e5c', 3, 1); if (sign === 'trank') { p.ell(11.5, 13, 3.4, 3.2, '#e0483c', .3); p.rect(10, 6, 3, 4, '#e8e4d8', 3); } p.outline(); }); pic(c, x + doorX, h - .1, z + d + .5, 1.4, 1.25, sp); }
}
