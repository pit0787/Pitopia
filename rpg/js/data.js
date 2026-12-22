// Alle Spielwerte an einem Ort: Gegenstände, Fähigkeiten, Gegner, Begleiter, Rezepte.
export const TITLE = 'MIRROR', SUBTITLE = 'Arbeitstitel'; // <- hier den endgültigen Spielnamen eintragen

export const STATS = { kra: ['Kraft', 'Mehr Schaden mit Äxten, Hämmern und Schwertern'], int: ['Intelligenz', 'Stärkere Zauber, mehr Mana, mehr Schaden mit Stäben'], aus: ['Ausdauer', 'Mehr Leben'], ver: ['Verteidigung', 'Weniger Schaden durch Treffer'], tem: ['Tempo', 'Du bist früher und öfter dran'], ges: ['Geschick', 'Kritische Treffer, Ausweichen, bessere Beute, mehr Schaden mit Dolch und Bogen'] };
export const SLOTS = { kopf: 'Kopf', koerper: 'Oberkörper', arme: 'Arme', haende: 'Hände', beine: 'Beine', schuhe: 'Schuhe', rechts: 'Rechte Hand', links: 'Linke Hand' };

const W = (name, type, scale, tier, atk, x = {}) => ({ name, kind: 'waffe', slot: 'hand', type, scale, tier, atk, ...x });
const A = (name, slot, tier, def, x = {}) => ({ name, kind: 'ruestung', slot, tier, def, ...x });
const M = (name, desc, price) => ({ name, kind: 'material', desc, price });
const C = (name, desc, price, use) => ({ name, kind: 'trank', desc, price, use });
export const ITEMS = {
  // Verbrauch
  heil: C('Heiltrank', 'Stellt 50 Leben wieder her.', 18, { hp: 50, who: 'ally' }),
  heil2: C('Großer Heiltrank', 'Stellt 140 Leben wieder her.', 55, { hp: 140, who: 'ally' }),
  mana: C('Manatrank', 'Stellt 30 Mana wieder her.', 26, { mp: 30, who: 'ally' }),
  gegen: C('Gegengift', 'Heilt eine Vergiftung.', 12, { cure: 1, who: 'ally' }),
  staerke: C('Stärketrank', 'Drei Runden lang ein Drittel mehr Schaden.', 32, { buff: 'atk', who: 'ally' }),
  feuerbombe: C('Feuerbombe', 'Explodiert in Flammen. Trifft alle Gegner.', 34, { bomb: 'feuer', pow: 34, who: 'foes' }),
  eisbombe: C('Eisbombe', 'Zerspringt in Eis. Trifft alle Gegner und macht sie langsam.', 34, { bomb: 'eis', pow: 28, who: 'foes' }),
  blitzstein: C('Wiederbelebungsblitzstein', 'Ein Blitz bringt einen gefallenen Gefährten zurück.', 70, { revive: .5, who: 'dead' }),
  // Beute zum Schmieden
  fell: M('Weißes Fell', 'Weich und warm.', 4), winterfell: M('Dickes Winterfell', 'Hält den kältesten Wind ab.', 9), rotauge: M('Rotes Auge', 'Es glimmt noch.', 30),
  rattenzahn: M('Rattenzahn', 'Länger, als er sein sollte.', 4), druese: M('Mutierte Drüse', 'Sie pulsiert. Besser nicht fragen.', 9), giftbeutel: M('Giftbeutel', 'Prall gefüllt.', 30),
  splitter: M('Panzersplitter', 'Hart wie Eis, leicht wie Horn.', 5), frostpanzer: M('Frostpanzer', 'Ein ganzes Stück Käferrücken.', 11), eiskern: M('Eiskern', 'Schmilzt nie.', 34),
  feder: M('Schwarze Feder', 'Glänzt blau im Licht.', 5), kralle: M('Krähenkralle', 'Scharf gebogen.', 11), sturmfeder: M('Sturmfeder', 'Knistert, wenn man darüberstreicht.', 34),
  zapfen: M('Eiszapfen', 'Spitz und klar.', 6), eisen: M('Koboldeisen', 'Kaltes, bläuliches Metall.', 13), rune: M('Frostrune', 'Ein Zeichen, das im Dunkeln leuchtet.', 38),
  wolfsfell: M('Wolfsfell', 'Riecht nach Wald.', 7), wolfszahn: M('Wolfszahn', 'Noch sehr scharf.', 14), silberfell: M('Silberfell', 'Schimmert wie Mondlicht.', 42),
  eisfang: M('Eisfang', 'Ein Reißzahn des alten Frostwolfs.', 120),
  scherbe: { name: 'Spiegelscherbe des Winters', kind: 'besonders', desc: 'In ihr siehst du dein Zimmer. Der Computer läuft noch.' },
  runenstab: { name: 'Runas Glutstab', kind: 'besonders', desc: 'Der verlorene Stab der Feuermagierin. Er ist warm.' },
  frostkraut: { name: 'Frostkraut', kind: 'besonders', desc: 'Blüht nur unter Schnee.' },
  // Waffen
  axt0: W('Schartige Axt', 'axe', 'kra', 0, 5, { col: '#8a8278', desc: 'Ganz billig. Aber sie schneidet. Meistens.' }),
  axt1: W('Koboldaxt', 'axe', 'kra', 1, 11, { col: '#8fb4cc', price: 90 }), axt2: W('Wolfsaxt', 'axe', 'kra', 2, 19, { col: '#d4e6f4', b: { kra: 2 }, price: 220 }),
  schwert1: W('Eisenschwert', 'sword', 'kra', 1, 10, { b: { tem: 1 }, price: 95 }),
  hammer1: W('Kriegshammer', 'hammer', 'kra', 1, 17, { two: 1, col: '#7c869c', b: { tem: -1 }, price: 130 }), hammer2: W('Frosthammer', 'hammer', 'kra', 2, 29, { two: 1, col: '#9fe0ff', b: { tem: -1, kra: 2 }, elem: 'eis', price: 300 }),
  dolch1: W('Rattenzahndolch', 'dagger', 'ges', 1, 9, { col: '#f0e8d0', b: { ges: 1 }, price: 80 }), dolch2: W('Reißzahndolch', 'dagger', 'ges', 2, 16, { col: '#c4f0ff', b: { ges: 3 }, price: 210 }),
  dolchx: W('Rattenfänger', 'dagger', 'ges', 2, 14, { col: '#9aff6a', gift: .35, b: { ges: 2 }, price: 260, rare: 1 }),
  bogen1: W('Jagdbogen', 'bow', 'ges', 1, 14, { two: 1, price: 110 }), bogen2: W('Krähenbogen', 'bow', 'ges', 2, 24, { two: 1, wood: '#3a3a58', b: { ges: 2, tem: 1 }, price: 290, rare: 1 }),
  zauberstab1: W('Eisstäbchen', 'wand', 'int', 1, 6, { mag: 5, gem: '#7fd4ff', price: 90 }), stab1: W('Eschenstab', 'staff', 'int', 1, 9, { two: 1, mag: 9, gem: '#8fe0a0', price: 120 }),
  stab2: W('Runenstab', 'staff', 'int', 2, 14, { two: 1, mag: 17, gem: '#6af0ff', b: { int: 3 }, price: 300 }), stabx: W('Koboldstab', 'staff', 'int', 2, 13, { two: 1, mag: 14, gem: '#c06aff', b: { int: 1, tem: 2 }, price: 260, rare: 1 }),
  glutstab: W('Glutstab', 'staff', 'int', 1, 9, { two: 1, mag: 11, gem: '#ff7a2c', elem: 'feuer', price: 140 }), lichtstab: W('Kräuterstab', 'staff', 'int', 1, 8, { two: 1, mag: 9, gem: '#fff0a0', price: 110 }),
  schild1: { name: 'Holzschild', kind: 'schild', slot: 'hand', type: 'shield', tier: 1, def: 4, block: .12, price: 60, col: '#8a6a44' }, schild2: { name: 'Käferschild', kind: 'schild', slot: 'hand', type: 'shield', tier: 2, def: 9, block: .2, price: 200, col: '#5a9fd8', wood: '#c4f0ff' },
  // Stufe 0: Bauernkleidung
  haube0: A('Leinenhaube', 'kopf', 0, 0, { look: { hat: 'coif', hatCol: '#e2d8c2' } }), tuch0: A('Kopftuch', 'kopf', 0, 0, { look: { hat: 'coif', hatCol: '#b85c4c' } }),
  kittel0: A('Grober Wollkittel', 'koerper', 0, 1, { look: { top: '#8a7a68', belt: '#4a3424' } }), wickel0: A('Stoffwickel', 'arme', 0, 0, { look: { arms: '#c8b898' } }),
  hand0: A('Fingerlose Wollhandschuhe', 'haende', 0, 0, { look: { gloves: '#a88a6c' } }), hose0: A('Wollbeinlinge', 'beine', 0, 1, { look: { pants: '#6a5a4c' } }), strumpf0: A('Kurze Wollstrümpfe', 'beine', 0, 1, { look: { pants: '#7a5a5c', skirt: '#7c6a5a', long: 1 } }),
  schuh0: A('Geflickte Lederschuhe', 'schuhe', 0, 0, { look: { shoes: '#5a4030' } }),
  // Stufe 1: Fell
  kopf1: A('Fellmütze', 'kopf', 1, 2, { look: { hat: 'coif', hatCol: '#dfe4ee' }, price: 40 }), koerper1: A('Fellweste', 'koerper', 1, 4, { look: { top: '#7a5238', fur: '#e8ecf4', belt: '#3c2a20' }, price: 70 }), arme1: A('Lederschienen', 'arme', 1, 2, { look: { arms: '#8a5c3c' }, price: 40 }), haende1: A('Fellhandschuhe', 'haende', 1, 2, { look: { gloves: '#d8dce6' }, price: 36 }), beine1: A('Gefütterte Hose', 'beine', 1, 3, { look: { pants: '#5c4636' }, price: 55 }), schuhe1: A('Winterstiefel', 'schuhe', 1, 2, { look: { shoes: '#3c2c28' }, b: { tem: 1 }, price: 48 }),
  // Stufe 2: Frost
  kopf2: A('Wolfshelm', 'kopf', 2, 5, { look: { hat: 'helm', hatCol: '#8c97ab', ears: 1 }, b: { kra: 1 }, price: 150 }), koerper2: A('Frostpanzer-Harnisch', 'koerper', 2, 9, { look: { top: '#5a9fd8', fur: '#ffffff', belt: '#2f4a78' }, b: { aus: 2 }, price: 220 }), arme2: A('Käferarmschienen', 'arme', 2, 5, { look: { arms: '#4a86bc' }, price: 140 }), haende2: A('Krallenhandschuhe', 'haende', 2, 4, { look: { gloves: '#3a3a58' }, b: { ges: 2 }, price: 140 }), beine2: A('Runenbeinschutz', 'beine', 2, 6, { look: { pants: '#3c5c92' }, b: { int: 1 }, price: 170 }), schuhe2: A('Silberstiefel', 'schuhe', 2, 4, { look: { shoes: '#c8d4e4' }, b: { tem: 3 }, price: 150 }),
  hasenstiefel: A('Hasensprungstiefel', 'schuhe', 2, 3, { look: { shoes: '#f4f6fc' }, b: { tem: 4 }, price: 180, rare: 1 }),
  // Kleidung der Begleiter
  kettenhemd: A('Altes Kettenhemd', 'koerper', 1, 5, { look: { top: '#8a94a8', belt: '#7a2c3c' }, price: 90 }), robe: A('Glutrobe', 'koerper', 1, 2, { look: { top: '#a83428', skirt: '#a83428', long: 1, belt: '#e8b04a' }, b: { int: 1 }, price: 80 }), wams: A('Jägerwams', 'koerper', 1, 3, { look: { top: '#3f6a48', belt: '#5a3c28' }, b: { ges: 1 }, price: 80 }), kutte: A('Heilerkutte', 'koerper', 1, 2, { look: { top: '#e8e2d0', skirt: '#e8e2d0', long: 1, belt: '#4a9a8a' }, b: { int: 1 }, price: 80 }),
};
export const SHOP = ['heil', 'heil2', 'mana', 'gegen', 'staerke', 'feuerbombe', 'eisbombe', 'blitzstein'];
export const RECIPES = [ // [Ergebnis, Material, Gold]
  ['schild1', { fell: 1, rattenzahn: 1 }, 20], ['dolch1', { rattenzahn: 3, fell: 1 }, 25], ['bogen1', { fell: 2, feder: 2 }, 35], ['zauberstab1', { splitter: 2, rattenzahn: 1 }, 25], ['stab1', { splitter: 2, feder: 2 }, 35], ['axt1', { rattenzahn: 2, splitter: 2 }, 35], ['schwert1', { splitter: 3, fell: 1 }, 35], ['hammer1', { splitter: 4, winterfell: 1 }, 45],
  ['kopf1', { fell: 2 }, 12], ['koerper1', { fell: 3, winterfell: 1 }, 25], ['arme1', { fell: 1, rattenzahn: 2 }, 14], ['haende1', { fell: 2, rattenzahn: 1 }, 12], ['beine1', { fell: 3 }, 18], ['schuhe1', { fell: 2, splitter: 1 }, 18],
  ['axt2', { eisen: 2, wolfszahn: 2, wolfsfell: 2 }, 90], ['hammer2', { eisen: 3, eiskern: 1, zapfen: 3 }, 120], ['dolch2', { wolfszahn: 3, kralle: 1, eisen: 1 }, 85], ['stab2', { rune: 1, zapfen: 3, feder: 2 }, 120], ['schild2', { frostpanzer: 3, eisen: 1 }, 80],
  ['kopf2', { wolfsfell: 3, wolfszahn: 1, eisen: 1 }, 60], ['koerper2', { frostpanzer: 3, eisen: 2, winterfell: 1 }, 95], ['arme2', { frostpanzer: 2, splitter: 3 }, 50], ['haende2', { kralle: 3, wolfsfell: 1 }, 50], ['beine2', { eisen: 2, wolfsfell: 2, zapfen: 2 }, 65], ['schuhe2', { silberfell: 1, wolfsfell: 1 }, 60],
  ['heil2', { heil: 2, druese: 1 }, 10], ['feuerbombe', { druese: 1, rotauge: 1 }, 5], ['eisbombe', { zapfen: 2, splitter: 1 }, 8], ['blitzstein', { sturmfeder: 1, splitter: 1 }, 15],
];

/* ---------- Skillbaum: elf Bäume im Kreis, Nachbarn ergeben eine Kombi ---------- */
// k: schlag (Waffe) | zauber | heil | buff ; z: 1 | alle | selbst | team ; pow = Stärke
const S = (name, mp, k, z, pow, desc, x = {}) => ({ name, mp, k, z, pow, desc, ...x });
export const TREES = [
  ['barbar', 'Barbar', '#e0563c'], ['feuer', 'Feuer', '#ff8a2c'], ['blitz', 'Blitz', '#ffe04a'], ['wind', 'Wind', '#9ff0c8'], ['heilung', 'Heilung', '#5fdc7a'], ['licht', 'Licht', '#fff3b8'], ['dunkel', 'Dunkel', '#9a6ae0'], ['gift', 'Gift', '#a4d83c'], ['eis', 'Eis', '#7fdcff'], ['erde', 'Erde', '#c8965a'], ['tank', 'Tank', '#9fb0c8'],
];
export const SKILLS = {
  wuchtschlag: S('Wuchtschlag', 4, 'schlag', '1', 1.7, 'Ein Hieb mit aller Kraft.', { t: 'barbar' }), kampfschrei: S('Kampfschrei', 6, 'buff', 'team', 0, 'Alle machen drei Runden lang mehr Schaden.', { t: 'barbar', buff: 'atk' }), wirbelhieb: S('Wirbelhieb', 9, 'schlag', 'alle', 1.25, 'Du drehst dich und triffst alle.', { t: 'barbar' }),
  feuerball: S('Feuerball', 4, 'zauber', '1', 15, 'Eine runde Kugel aus Feuer.', { t: 'feuer', e: 'feuer', brand: .25 }), flammenwand: S('Flammenwand', 8, 'zauber', 'alle', 13, 'Eine Wand aus Flammen rollt über das Feld.', { t: 'feuer', e: 'feuer', brand: .3 }), feuerregen: S('Feuerregen', 14, 'zauber', 'alle', 24, 'Feuer prasselt vom Himmel.', { t: 'feuer', e: 'feuer', brand: .35 }),
  blitzschlag: S('Blitzschlag', 5, 'zauber', '1', 18, 'Ein Blitz schlägt von oben ein.', { t: 'blitz', e: 'blitz' }), kettenblitz: S('Kettenblitz', 9, 'zauber', 'alle', 14, 'Der Blitz springt von Gegner zu Gegner.', { t: 'blitz', e: 'blitz' }), donnersturm: S('Donnersturm', 15, 'zauber', 'alle', 25, 'Eine Gewitterwolke entlädt sich.', { t: 'blitz', e: 'blitz', stun: .2 }),
  windklinge: S('Windklinge', 4, 'zauber', '1', 15, 'Eine Sichel aus Luft.', { t: 'wind', e: 'wind' }), rueckenwind: S('Rückenwind', 6, 'buff', 'team', 0, 'Alle werden drei Runden lang schneller.', { t: 'wind', buff: 'tem' }), wirbelsturm: S('Wirbelsturm', 13, 'zauber', 'alle', 22, 'Ein Tornado zieht durch die Gegner.', { t: 'wind', e: 'wind' }),
  heilhand: S('Heilende Hand', 4, 'heil', 'ally', 32, 'Heilt eine Figur.', { t: 'heilung' }), reinigung: S('Reinigung', 5, 'heil', 'ally', 18, 'Entfernt Gift und Flüche und heilt ein wenig.', { t: 'heilung', cure: 1 }), segensregen: S('Segensregen', 13, 'heil', 'team', 38, 'Goldgrüner Regen heilt alle.', { t: 'heilung' }),
  lichtstrahl: S('Lichtstrahl', 4, 'zauber', '1', 15, 'Ein gleißender Strahl.', { t: 'licht', e: 'licht' }), blendung: S('Blendung', 7, 'zauber', 'alle', 6, 'Ein Blitz aus Licht. Gegner setzen oft eine Runde aus.', { t: 'licht', e: 'licht', stun: .55 }), sonnenlanze: S('Sonnenlanze', 14, 'zauber', '1', 42, 'Eine Lanze aus Sonnenlicht fällt vom Himmel.', { t: 'licht', e: 'licht' }),
  schattengriff: S('Schattengriff', 4, 'zauber', '1', 14, 'Hände aus Schatten packen zu. Senkt die Verteidigung.', { t: 'dunkel', e: 'dunkel', deb: 'def' }), lebensraub: S('Lebensraub', 8, 'zauber', '1', 19, 'Stiehlt Leben und gibt es dir.', { t: 'dunkel', e: 'dunkel', drain: .6 }), schwarzesloch: S('Schwarzes Loch', 16, 'zauber', 'alle', 27, 'Es zieht alles in sich hinein.', { t: 'dunkel', e: 'dunkel' }),
  giftpfeil: S('Giftpfeil', 4, 'zauber', '1', 11, 'Vergiftet das Ziel.', { t: 'gift', e: 'gift', gift: .9 }), giftwolke: S('Giftwolke', 8, 'zauber', 'alle', 7, 'Grüner Nebel vergiftet alle.', { t: 'gift', e: 'gift', gift: .75 }), saeureregen: S('Säureregen', 13, 'zauber', 'alle', 19, 'Zerfrisst Panzer: senkt die Verteidigung.', { t: 'gift', e: 'gift', deb: 'def' }),
  eiszapfen: S('Eiszapfen', 4, 'zauber', '1', 15, 'Spitzes Eis schießt auf das Ziel.', { t: 'eis', e: 'eis', slow: .3 }), frostnova: S('Frostnova', 8, 'zauber', 'alle', 12, 'Ein Ring aus Frost. Macht langsam.', { t: 'eis', e: 'eis', slow: .6 }), eissturm: S('Eissturm', 14, 'zauber', 'alle', 24, 'Hagel und Schnee peitschen über das Feld.', { t: 'eis', e: 'eis', slow: .4 }),
  steinwurf: S('Steinwurf', 4, 'zauber', '1', 16, 'Ein Felsbrocken fliegt.', { t: 'erde', e: 'erde' }), steinsaeulen: S('Steinsäulen', 9, 'zauber', '1', 27, 'Säulen brechen aus dem Boden.', { t: 'erde', e: 'erde' }), erdbeben: S('Erdbeben', 14, 'zauber', 'alle', 23, 'Der Boden bebt und reißt auf.', { t: 'erde', e: 'erde', stun: .15 }),
  schildstoss: S('Schildstoß', 4, 'schlag', '1', 1.25, 'Betäubt oft für eine Runde. Mit Schild stärker.', { t: 'tank', stun: .5, shield: 1 }), schutzwall: S('Schutzwall', 7, 'buff', 'team', 0, 'Alle nehmen drei Runden lang weniger Schaden.', { t: 'tank', buff: 'def' }), spott: S('Spott', 5, 'buff', 'selbst', 0, 'Gegner greifen dich an, du hältst mehr aus.', { t: 'tank', buff: 'def', taunt: 1 }),
};
// Kombis: je zwei Fähigkeiten in beiden Nachbarbäumen nötig
export const COMBOS = [
  ['flammenhieb', S('Flammenhieb', 9, 'schlag', '1', 2.3, 'Deine Waffe brennt.', { e: 'feuer', brand: .6 })], ['feuerblitz', S('Feuerblitz', 14, 'zauber', '1', 46, 'Ein Blitz, der in Flammen explodiert.', { e: 'feuer', brand: .5 })], ['gewitterboe', S('Gewitterböe', 15, 'zauber', 'alle', 27, 'Sturm und Blitze zugleich.', { e: 'blitz' })], ['heilenderwind', S('Heilender Wind', 13, 'heil', 'team', 42, 'Eine warme Brise heilt alle und nimmt Gift mit.', { cure: 1 })], ['lichtquell', S('Lichtquell', 16, 'heil', 'team', 62, 'Eine Quelle aus Licht heilt alle stark.')], ['sonnenfinsternis', S('Sonnenfinsternis', 18, 'zauber', 'alle', 33, 'Die Sonne wird schwarz und brennt.', { e: 'dunkel', stun: .25 })], ['schattengift', S('Schattengift', 13, 'zauber', '1', 34, 'Schwarzes Gift frisst sich durch.', { e: 'gift', gift: 1, deb: 'def' })], ['giftfrost', S('Giftfrost', 14, 'zauber', 'alle', 22, 'Grünes Eis: vergiftet und verlangsamt.', { e: 'eis', gift: .7, slow: .7 })], ['gletscherspalte', S('Gletscherspalte', 16, 'zauber', 'alle', 30, 'Der Boden reißt auf, Eis schießt heraus.', { e: 'eis', slow: .5 })], ['steinhaut', S('Steinhaut', 10, 'buff', 'team', 25, 'Haut wie Fels: mehr Schutz und etwas Heilung.', { buff: 'def' })], ['schildwirbel', S('Schildwirbel', 11, 'schlag', 'alle', 1.6, 'Du wirbelst mit allem, was du hast. Betäubt oft.', { stun: .35 })],
].map(([id, s], i) => { SKILLS[id] = s; s.combo = [TREES[i][0], TREES[(i + 1) % 11][0]]; return id; });
export const treeSkills = t => Object.keys(SKILLS).filter(k => SKILLS[k].t === t);
// Fähigkeiten nur für Begleiter
Object.assign(SKILLS, {
  doppelschuss: S('Doppelschuss', 5, 'schlag', '1', 1.75, 'Zwei Pfeile auf einmal.'), pfeilhagel: S('Pfeilhagel', 10, 'schlag', 'alle', 1.15, 'Pfeile regnen herab.'), adlerauge: S('Adlerauge', 7, 'schlag', '1', 2.3, 'Trifft immer kritisch.', { crit: 1 }),
});

/* ---------- Begleiter ---------- */
const kit = (o) => ({ schuhe: 'schuh0', haende: 'hand0', arme: 'wickel0', ...o });
export const HEROES = {
  hero: { name: 'Du', base: { kra: 5, int: 5, aus: 5, ver: 5, tem: 5, ges: 5 } },
  hedda: { name: 'Hedda', role: 'Schildkämpferin', base: { kra: 6, int: 2, aus: 8, ver: 8, tem: 4, ges: 3 }, grow: { kra: 1, aus: 1, ver: 1 }, learn: { 1: 'schildstoss', 4: 'spott', 6: 'schutzwall', 8: 'schildwirbel' }, equip: kit({ koerper: 'kettenhemd', beine: 'beine1', schuhe: 'schuhe1', rechts: 'schwert1', links: 'schild1' }), look: { skin: '#e8b48c', hair: '#d8b050', style: 'braids', pants: '#4a4238' } },
  benno: { name: 'Benno', role: 'Heiler', base: { kra: 3, int: 8, aus: 5, ver: 4, tem: 5, ges: 4 }, grow: { int: 2, aus: .6, ver: .4 }, learn: { 1: 'heilhand', 3: 'reinigung', 4: 'lichtstrahl', 6: 'segensregen', 9: 'lichtquell' }, equip: kit({ koerper: 'kutte', beine: 'hose0', rechts: 'lichtstab' }), look: { skin: '#b98058', hair: '#e8e4dc', beard: '#e8e4dc', pants: '#5a4a3c' } },
  falk: { name: 'Falk', role: 'Bogenschütze', base: { kra: 4, int: 3, aus: 5, ver: 4, tem: 7, ges: 8 }, grow: { ges: 1.7, tem: .6, aus: .7 }, learn: { 1: 'doppelschuss', 4: 'adlerauge', 6: 'pfeilhagel', 8: 'windklinge' }, equip: kit({ kopf: null, koerper: 'wams', beine: 'hose0', rechts: 'bogen1' }), look: { skin: '#d8a078', hair: '#4a3a30', hat: 'hood', hatCol: '#3f6a48', pants: '#5a4a38', cape: '#2f5038' } },
  runa: { name: 'Runa', role: 'Feuermagierin', base: { kra: 2, int: 9, aus: 4, ver: 3, tem: 6, ges: 4 }, grow: { int: 2, tem: .5, aus: .5 }, learn: { 1: 'feuerball', 4: 'flammenwand', 7: 'feuerregen', 9: 'feuerblitz' }, equip: kit({ koerper: 'robe', beine: 'strumpf0', rechts: 'glutstab' }), look: { skin: '#f4d0b4', hair: '#e0482c', long2: 1, hat: 'wizard', hatCol: '#7a2430', eye: '#6a3a10' } },
};
export const HEROLOOK = {
  m: { skin: '#f0c19a', hair: '#7a4a2c', style: 'spiky', top: '#3c78c8', stripe: '#f0f0f0', arms: '#f0c19a', pants: '#3d4a72', shoes: '#d8d8e0' },
  w: { skin: '#f4c8a4', hair: '#c8683c', style: 'pony', bow: '#4ac8b0', top: '#e8b04a', pants: '#4a5a8a', skirt: '#7a4a9a', shoes: '#e8e0e8', eye: '#2c5a4a' },
};

/* ---------- Gegner ---------- drops: normal 60 %, besonders 20 %, selten 5 %, extrem selten 1 % */
export const DROP = [.6, .2, .05, .01];
const F = (name, lv, hp, atk, def, tem, xp, gold, moves, drops, x = {}) => ({ name, lv, hp, atk, def, tem, xp, gold, moves, drops, ...x });
export const FOES = {
  hase: F('Schneehase', 1, 20, 8, 2, 7, 8, 5, [['biss', 1], ['hopser', .5]], ['fell', 'winterfell', 'rotauge', 'hasenstiefel']),
  ratte: F('Mutierte Ratte', 2, 28, 10, 3, 6, 12, 7, [['biss', 1], ['giftbiss', .6]], ['rattenzahn', 'druese', 'giftbeutel', 'dolchx']),
  kaefer: F('Frostkäfer', 3, 34, 11, 6, 3, 18, 9, [['biss', 1], ['frosthauch', .5]], ['splitter', 'frostpanzer', 'eiskern', 'schild2'], { weak: ['feuer', 'erde'], res: ['eis'] }),
  kraehe: F('Krähe', 4, 30, 13, 3, 10, 22, 11, [['schnabel', 1], ['sturzflug', .5]], ['feder', 'kralle', 'sturmfeder', 'bogen2'], { weak: ['blitz', 'eis'], fly: 1 }),
  kobold: F('Eiskobold', 5, 56, 18, 7, 7, 29, 16, [['keule', 1], ['eiswurf', .7]], ['zapfen', 'eisen', 'rune', 'stabx'], { weak: ['feuer'], res: ['eis'] }),
  wolf: F('Junger Wolf', 6, 70, 21, 8, 9, 38, 14, [['biss', 1], ['heulen', .25], ['doppelbiss', .5]], ['wolfsfell', 'wolfszahn', 'silberfell', 'kopf2'], { weak: ['feuer'] }),
  wolfjung: F('Hungriger Wolf', 3, 30, 12, 3, 8, 14, 6, [['biss', 1]], ['wolfsfell', 'wolfszahn', 'silberfell', 'kopf2'], { weak: ['feuer'], spr: 'wolf' }),
  frostwolf: F('Alter Frostwolf', 9, 880, 33, 12, 9, 420, 260, [['prankenhieb', 1], ['eisatem', .7], ['heulen', .2], ['eisfaenge', .5]], ['eisfang', 'silberfell', 'rune', 'stab2'], { weak: ['feuer'], res: ['eis'], boss: 1 }),
};
export const MOVES = { // Angriffe der Gegner
  biss: ['Biss', 1, '1', 'biss'], hopser: ['Hasentritt', 1.2, '1', 'tritt'], giftbiss: ['Giftbiss', .8, '1', 'giftbiss', { gift: .5 }], frosthauch: ['Frosthauch', .8, 'alle', 'frosthauch', { slow: .25, e: 'eis' }], schnabel: ['Schnabelhieb', 1, '1', 'schnabel'], sturzflug: ['Sturzflug', 1.4, '1', 'sturzflug'], keule: ['Eiskeule', 1, '1', 'keule'], eiswurf: ['Eiswurf', 1.05, '1', 'eiswurf', { slow: .4, e: 'eis' }], heulen: ['Heulen', 0, 'buff', 'heulen'], doppelbiss: ['Doppelbiss', 1.3, '1', 'doppelbiss'],
  prankenhieb: ['Prankenhieb', 1.15, '1', 'pranke'], eisatem: ['Eisatem', .72, 'alle', 'eisatem', { slow: .35, e: 'eis' }], eisfaenge: ['Eisfänge', 1.4, '1', 'eisfaenge', { e: 'eis' }],
};
export const REGIONS = ['Winterlandschaft', 'Nadelwald', 'Laubwald und Wiesen', 'Sumpf', 'Höhlen', 'Hochgebirge', 'Schluchten', 'Savanne', 'Dschungel', 'Inseln', 'Großes Meer', 'Wüste', 'Eislandschaft', 'Vulkan'];

/* ---------- Rechenregeln ---------- */
export const xpNeed = l => Math.round(13 * Math.pow(l, 1.7) + 8);
export function newChar(id, lv = 1) { const h = HEROES[id], c = { id, lv, xp: 0, add: {}, pts: 0, sp: 0, skills: [], equip: { ...(h.equip || {}) } }; const m = maxOf(c); c.hp = m.hp; c.mp = m.mp; return c; }
export function stat(c, k) { const h = HEROES[c.id]; let v = h.base[k] + (c.add[k] || 0) + Math.floor((h.grow?.[k] || 0) * (c.lv - 1)); for (const s in c.equip) { const it = ITEMS[c.equip[s]]; if (it?.b?.[k]) v += it.b[k]; } return Math.max(1, v); }
export function armor(c) { let d = 0; for (const s in c.equip) d += ITEMS[c.equip[s]]?.def || 0; return d; }
export function maxOf(c) { return { hp: 28 + stat(c, 'aus') * 6 + c.lv * 5, mp: 8 + stat(c, 'int') * 3 + c.lv * 2 }; }
export const magOf = c => Object.values(c.equip).reduce((a, i) => a + (ITEMS[i]?.mag || 0), 0);
export const block = c => Object.values(c.equip).reduce((a, i) => a + (ITEMS[i]?.block || 0), 0);
// Angriffskraft einer Hand: Waffe plus passender Wert. Ohne Waffe nur ein schwacher Faustschlag.
export function handAtk(c, w) { if (!w) return 2 + stat(c, 'kra') * .25; return w.atk + stat(c, w.scale) * (w.two ? 1.25 : 1); }
export function weapons(c) { return ['rechts', 'links'].map(s => ITEMS[c.equip[s]]).filter(i => i?.kind === 'waffe'); }
export function atkOf(c) { const w = weapons(c); if (!w.length) return handAtk(c, null); return handAtk(c, w[0]) + (w[1] ? handAtk(c, w[1]) * .5 : 0); }
// Zauberstärke wächst mit Intelligenz und dem Stab in der Hand
export const spell = (c, pow) => pow * (.55 + stat(c, 'int') * .07) + magOf(c);
export const reduce = (a, d) => a * a / (a + d * 1.15);
export function skillsOf(c) { const h = HEROES[c.id]; return h.learn ? Object.keys(h.learn).filter(l => c.lv >= l).map(l => h.learn[l]) : c.skills; }
export function canLearn(c, id) { const s = SKILLS[id]; if (c.skills.includes(id)) return false; if (s.combo) return s.combo.every(t => treeSkills(t).filter(k => c.skills.includes(k)).length >= 2); const l = treeSkills(s.t), i = l.indexOf(id); return i === 0 || c.skills.includes(l[i - 1]); }
export function gainXp(c, n) { c.xp += n; let up = 0; while (c.xp >= xpNeed(c.lv)) { c.xp -= xpNeed(c.lv); const a = maxOf(c); c.lv++; up++; if (c.id === 'hero') { c.pts += 3; c.sp++; } const b = maxOf(c); if (c.hp > 0) c.hp = Math.min(b.hp, c.hp + b.hp - a.hp + Math.round(b.hp * .3)); c.mp = Math.min(b.mp, c.mp + b.mp - a.mp + Math.round(b.mp * .3)); } return up; }
export function look(c, S) { // Aussehen richtet sich nach der Ausrüstung
  let o = c.id === 'hero' ? { ...HEROLOOK[S.gender], stripe: null, arms: '#c8b898', skirt: null } : { ...HEROES[c.id].look }; const keep = c.id !== 'hero' && o.hat;
  for (const s of ['schuhe', 'beine', 'arme', 'haende', 'koerper', 'kopf']) { const l = ITEMS[c.equip[s]]?.look; if (l) for (const k in l) if (!(keep && (k === 'hat' || k === 'hatCol' || k === 'ears'))) o[k] = l[k]; }
  if (o.hat === 'coif' || o.hat === 'helm') { if (o.style === 'spiky') o.style = 'short'; }
  o.wr = ITEMS[c.equip.rechts]; o.wl = ITEMS[c.equip.links]; if (!o.wr && o.wl?.kind === 'waffe') { o.wr = o.wl; o.wl = null; } if (o.wr?.type === 'shield') { const t = o.wl; o.wl = o.wr; o.wr = t; } return o;
}
