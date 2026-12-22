// Start, Speichern und die Verbindung zwischen Erkunden, Geschichte und Kampf.
import { THREE, project, extra, renderer, resize, render, stepTime, gfx, cam, clock, view, fade } from './engine.js';
import * as D from './data.js';
import * as P from './pixel.js';
import { ui, el, btn, h, flow, setState, menu, choose, say, toast, team } from './ui.js';
import * as World from './world.js';
import * as Story from './story.js';
import { battle, setB, B, update as battleUpdate, dbg } from './battle.js';
import * as Wege from './wege.js';
import * as EFK from './effekseer.js';
import { unlock, music, sfx, vol, setVol } from './audio.js';
const { W } = World, KEY = 'mirror-rpg-save-1', OPT = 'mirror-rpg-opt';
let S = null; const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };

/* ---------- Speichern: auf dem Gerät und, wenn möglich, im eigenen Claude-Konto ---------- */
let cloud = null; const cloudReady = (async () => { try { if (!window.claude?.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; cloud = db.collection('data/users/' + id).doc('save1'); } catch { cloud = null; } })();
let writing = false, again = false; async function push(d) { if (!cloud) return; if (writing) { again = true; return; } writing = true; try { await cloud.set({ json: JSON.stringify(d), at: d.at }); } catch { } writing = false; if (again) { again = false; push(S); } }
function save() { if (!S || !S.flags.wake && !S.flags.beyond && !S.map) return; S.at = Date.now(); store.set(KEY, S); push(S); }
async function loadSave() { const a = store.get(KEY); let b = null; await Promise.race([(async () => { await cloudReady; if (!cloud) return; try { const s = await cloud.get(); if (s.exists) b = JSON.parse(s.data().json); } catch { } })(), new Promise(r => setTimeout(r, 2500))]); return b && (!a || b.at > a.at) ? b : a; }
const opts = store.get(OPT) || {}; gfx.quality = opts.q ?? 1; vol.mus = opts.mus ?? .7; vol.sfx = opts.sfx ?? .8; const saveOpts = () => store.set(OPT, { q: gfx.quality, mus: vol.mus, sfx: vol.sfx });

/* ---------- Verknüpfungen ---------- */
const hooks = {
  save, quests: () => Story.quests(), goal: () => Story.goal(), opts: saveOpts, q: () => gfx.quality, quality(q) { gfx.quality = q; saveOpts(); resize(); }, full() { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()?.catch(() => { }); } catch { } },
  menu() { if (!W.on || flow.busy) return; sfx('tap'); if (!S.flags.wake) menu('opt', { ...hooks }); else menu(null, { ...hooks, close: () => { World.refreshTeam(); save(); } }); },
  moved() { save(); World.hudUpdate(); }, async blocked() { await say(null, null, 'Noch nicht.'); },
  async restart() { const a = await choose([['Doch nicht', 0], ['Wirklich neu anfangen', 1]]); if (a) { World.hudShow(false); W.on = false; music(null); await fade(1, .4, 0x05070d); pickHero(); } },
  async battle(list, o = {}) { World.hudShow(false); W.on = false; flow.busy++; sfx('boom'); await transition(); const bg = o.bg || { wald: 'wald', dorf: 'dorf', pass: 'pass', klamm: 'klamm' }[S.map] || 'wald'; const r = await battle(list, { ...o, bg, hooks }); flow.busy--; if (r === 'lose') await defeat(o); else if (!o.boss) { music(W.ctx.music); World.hudShow(true); World.hudUpdate(); W.on = true; W.safe = 2.2; for (const c of team()) if (c.hp <= 0) c.hp = 1; save(); await fade(0, .35); } else for (const c of team()) if (c.hp <= 0) c.hp = 1; return r; },
  async fight(f) { const g = group(f.k), r = await hooks.battle([g]); if (r === 'win') { W.ctx.scene.remove(f.g); W.ctx.foes = W.ctx.foes.filter(x => x !== f); (S.gone ||= {})[S.map] = [...(S.gone[S.map] || []), f.i0 ?? f.i]; save(); } else if (r === 'flee') f.calm = 5; },
  boss: () => Story.boss(),
};
function group(k) { // Stärke der Gruppe richtet sich nach Teamgröße
  const n = team().length, r = Math.random(), more = { hase: ['hase'], ratte: ['ratte', 'hase'], kaefer: ['kaefer', 'ratte'], kraehe: ['kraehe', 'kaefer'], kobold: ['kobold', 'kaefer', 'kraehe'], wolf: ['wolf', 'kobold'] }[k]; let c = n === 1 ? (S.chars.hero.lv < 2 ? 1 : r < .5 ? 1 : 2) : n === 2 ? 2 : 2 + (r < .5 ? 1 : 0) + (n === 4 && r < .3 ? 1 : 0); if (n === 1 && (k !== 'hase' && k !== 'ratte')) c = 1; return [k, ...Array.from({ length: c - 1 }, () => more[Math.random() * more.length | 0])]; }
async function transition() { const t0 = performance.now(); gfx.fadeCol.set(0xffffff); for (let i = 0; i < 2; i++) { gfx.fade = .7; await fade(0, .12); } const { tween } = await import('./engine.js'); await tween(.45, v => { gfx.warp = v * .5; gfx.fade = v * v; gfx.fadeCol.set(0x05070d); }); gfx.warp = 0; gfx.fade = 1; }
async function defeat(o) { for (const k in S.chars) { const c = S.chars[k], m = D.maxOf(c); c.hp = Math.ceil(m.hp * .6); c.mp = Math.ceil(m.mp * .6); c.gift = 0; } S.gold = Math.floor(S.gold * .85); S.gone = {}; const inn = S.flags.inn; await World.load(inn ? 'gasthaus' : 'huette', inn ? 9.2 : 6, inn ? 5.8 : 4, 'd'); save(); await fade(0, .6); }

/* ---------- Anfang ---------- */
function connect(s) { S = s; S.gone ||= {}; setState(S); setB(S); World.init(S, hooks, Story.acts); Story.setStory(S, hooks); if (window.__t) window.__t.S = S; }
function fresh(g) { const hero = D.newChar('hero', 1); hero.equip = { kopf: g === 'w' ? 'tuch0' : 'haube0', koerper: 'kittel0', arme: 'wickel0', haende: 'hand0', beine: g === 'w' ? 'strumpf0' : 'hose0', schuhe: 'schuh0', rechts: 'axt0' }; hero.pts = 3; hero.sp = 1; const m = D.maxOf(hero); hero.hp = m.hp; hero.mp = m.mp; return { v: 1, gender: g, flags: {}, party: [], chars: { hero }, inv: {}, gold: 20, map: 'og', gone: {} }; }
function pickHero() { document.querySelectorAll('.pick,.startb').forEach(e => e.remove()); gfx.fade = 1; const start = g => { unlock(); sfx('ok'); w.remove(); begin(g); }; const card = (g, t) => { const c = document.createElement('canvas'); c.className = 'px'; c.width = c.height = 48; c.getContext('2d').drawImage(P.human(D.HEROLOOK[g], 'd', 0).canvas(), 0, 0); return btn(el('div', '', c, t), () => start(g)); }; const w = el('div', 'full pick', el('div', '', h('h1', 'Wer bist du?'), el('div', 'two', card('m', 'Junge'), card('w', 'Mädchen')))); ui.append(w); }
async function begin(g) { flow.busy = 0; connect(fresh(g)); await World.load('og', 2.6, 2.4, 'd', { quiet: true }); flow.busy++; W.hero.visible = false; const bed = Story.sleeper(D.HEROLOOK[g]); W.ctx.scene.add(bed); await fade(0, 1.6); await new Promise(r => setTimeout(r, clock.speed > 1 ? 20 : 900)); await say(null, null, 'Samstagmorgen. Draußen ist es still.'); await say('Du', D.HEROLOOK[g], 'Hm … was für ein Traum. Irgendwas mit einem Spiegel.'); W.ctx.scene.remove(bed); W.hero.visible = true; World.face(W.hero, 'd'); flow.busy--; World.hudShow(true); World.placeName('Kapitel 1: Zuhause'); W.on = true; toast(matchMedia('(pointer: coarse)').matches ? 'Wischen zum Laufen, oder einfach antippen' : 'Pfeiltasten und Leertaste, oder einfach anklicken'); save(); }
async function resume(s) { flow.busy = 0; connect(s); if (s.flags.beyond && !s.flags.wake) s.flags.beyond = 0, s.map = 'og', s.x = 3.5, s.z = 3; await World.load(s.map, s.x, s.z, s.dir); World.hudUpdate(); await fade(0, .6); }
async function boot() {
  resize(); gfx.fade = 1; const old = await loadSave(); document.getElementById('boot').remove(); if (!old || old.v !== 1) return pickHero();
  const known = old.flags.wake, w = el('div', 'full crt title startb'), box = el('div', '', known ? el('h1', '', D.TITLE, el('small', '', D.SUBTITLE)) : h('h1', 'Willkommen zurück'), el('div', 'list')); box.style.position = 'relative'; if (known) { const c = Story.titleArt(); c.className = 'px bg'; w.append(c); } w.append(box); w.querySelector('.list').append(btn('Weiterspielen', () => { unlock(); w.remove(); resume(old); }, 'hot'), btn('Neues Spiel', async () => { unlock(); if (await choose([['Doch nicht', 0], ['Alten Stand überschreiben', 1]])) { w.remove(); pickHero(); } })); ui.append(w); if (known) { music('title'); w.addEventListener('pointerdown', unlock, { once: true }); }
}
addEventListener('pointerdown', unlock); addEventListener('keydown', unlock); addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
addEventListener('pagehide', () => { if (W.on && !B.on) save(); });

/* ---------- Bildschleife ---------- */
let last = 0, slow = 0, seen = 0; function frame(now) { requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; if (window.__t?.manual) return; tick(Math.min(.05, raw)); if (raw < .5 && !document.hidden && (W.ctx || B.scene)) { seen++; slow = slow * .97 + raw * .03; if (seen > 240 && slow > .036 && gfx.quality > 0 && opts.q === undefined) { gfx.quality--; resize(); seen = 0; } } }
export function tick(raw, draw = true) { const dt = stepTime(raw); if (B.scene) { battleUpdate(dt); draw && render(B.scene); } else if (W.ctx) { World.update(dt); draw && render(W.ctx.scene); } }
if (location.hostname === 'localhost') window.__t = { proj: (x, y, z) => project(new THREE.Vector3(x, y, z)), Wege, EFK, dbg, battle, S, W, B, flow, clock, gfx, cam, tick, D, World, Story, hooks, begin, connect, fresh, save, view }; // nur für Tests am Entwicklungsrechner
extra.draw = () => B.scene && EFK.draw(); boot(); requestAnimationFrame(frame); setTimeout(Wege.start, 400); setTimeout(EFK.start, 1500);
