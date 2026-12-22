// Wegfindung mit Recast Navigation (https://github.com/isaac-mason/recast-navigation-js, MIT).
// Aus den begehbaren Feldern einer Karte entsteht ein Wegenetz. Monster und das Antippen des Bodens nutzen es.
let core, gen, laden, netz, frage, fuer; export const wege = { ready: false };
export const start = () => laden ||= (async () => { try { [core, gen] = await Promise.all([import('./recast/core.js'), import('./recast/generators.js')]); await core.init(); wege.ready = true; if (fuer) baue(fuer); } catch (e) { console.warn('Wegfindung nicht verfügbar', e); } })();
export function baue(c) { // c = Karte mit solid(x, z, r)
  fuer = c; frage?.destroy(); netz?.destroy(); frage = netz = null; if (!wege.ready) return; const s = .2, P = [], I = [];
  for (let j = 0; j * s < c.h; j++) { const z = j * s; let a = -1; for (let i = 0; i * s <= c.w + s; i++) { const frei = i * s < c.w && !c.solid((i + .5) * s, z + s / 2, .36); if (frei && a < 0) a = i; if (!frei && a >= 0) { const n = P.length / 3; P.push(a * s, 0, z, i * s, 0, z, i * s, 0, z + s, a * s, 0, z + s); I.push(n, n + 2, n + 1, n, n + 3, n + 2); a = -1; } } }
  if (!I.length) return; const r = gen.generateSoloNavMesh(P, I, { cs: s, ch: .2, walkableRadius: 0, walkableHeight: 5, walkableClimb: 1, maxSimplificationError: .8, minRegionArea: 4 }); if (r.success) { netz = r.navMesh; frage = new core.NavMeshQuery(netz); }
}
// Liste von Wegpunkten [{x, z}], oder null wenn das Netz (noch) fehlt
export function weg(a, b) { if (!frage) return null; const r = frage.computePath({ x: a.x, y: 0, z: a.z }, { x: b.x, y: 0, z: b.z }, { halfExtents: { x: 2, y: 2, z: 2 } }); return r.success && r.path.length ? r.path.map(p => ({ x: p.x, z: p.z })) : null; }
