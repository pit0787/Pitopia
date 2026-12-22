// Effekseer (https://effekseer.github.io, MIT-Lizenz) spielt fertige Leucht-Effekte in unsere Szene.
// Lädt im Hintergrund. Fehlt etwas, laufen die eigenen Animationen einfach allein weiter.
import { renderer, cam, gfx } from './engine.js';
let ctx = null; const fx = {}, wait = []; export const efk = { ready: false, fehler: null };
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function unzip(b) { return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
export async function start() {
  try {
    const D = await import('./effekte.js'); await new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('./effekseer.min.js', import.meta.url); s.onload = ok; s.onerror = no; document.head.append(s); });
    const wasm = await unzip(bytes(D.WASM)), nativ = window.effekseer_native, E = window.effekseer; window.effekseer_native = p => nativ({ ...p, wasmBinary: wasm }); // Programm liegt schon im Speicher
    await new Promise((ok, no) => E.initRuntime(new URL('./effekseer.min.js', import.meta.url).href, ok, no));
    ctx = E.createContext(); ctx.setResourceLoader?.(loader(D)); ctx.init(renderer.getContext(), { instanceMaxCount: 1200, squareMaxCount: 3000 }); ctx.setRestorationOfStatesFlag(false); renderer.resetState();
    await Promise.all(Object.entries(D.EFFEKTE).map(([k, d]) => new Promise(ok => { const t = setTimeout(ok, 8000), e = ctx.loadEffect(bytes(d).buffer, 1, () => { clearTimeout(t); setTimeout(() => { fx[k] = e; ok(); }, 0); }, m => { clearTimeout(t); console.warn('Effekt', k, m); ok(); }); }))); renderer.resetState(); efk.ready = true;
  } catch (e) { efk.fehler = e; console.warn('Effekseer nicht verfügbar', e); }
}
const loader = D => (path, ok, no) => { const n = path.split(/[\\/]/).pop(), d = D.DATEIEN[n]; if (!d) return no?.('fehlt', path); if (/png$/.test(n)) { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no?.('Bild', path); i.src = 'data:image/png;base64,' + d; } else setTimeout(() => ok(bytes(d).buffer), 0); };
// Effekt abspielen: s = Größe, r = Drehung um die Hochachse, c = Farbe [r, g, b], v = Tempo
export function play(k, x, y, z, { s = 1, r = 0, rx = 0, rz = 0, c, v = 1, to } = {}) { if (!efk.ready || !fx[k] || gfx.quality < 0) return null; const h = ctx.play(fx[k], x, y, z); if (!h) return null; h.setScale(s, s, s); h.setRotation(rx, r, rz); h.setSpeed(v); if (c) h.setAllColor(c[0] * 255, c[1] * 255, c[2] * 255, 255); if (to) h.setTargetLocation(...to); return h; }
export const stopAll = () => ctx?.stopAll();
export function step(dt) { if (efk.ready) ctx.update(dt * 60); }
export function draw() { if (!efk.ready) return; ctx.setProjectionMatrix(cam.projectionMatrix.elements); ctx.setCameraMatrix(cam.matrixWorldInverse.elements); ctx.draw(); renderer.resetState(); }
