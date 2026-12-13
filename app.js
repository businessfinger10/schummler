'use strict';
/* Schummler Web – Nachbau der iPhone-App als installierbare Web-App.
   Alle Daten liegen nur im Browser-Speicher (localStorage) dieses Geräts. */

const APP_VERSION = '1.0.0'; // gleich wie VERSION in sw.js
const KEY = 'schummler-web-v1';
const GUIDE_KEY = 'schummler-guide-seen';

// ---------------------------------------------------------------- Hilfen
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const now = () => Date.now();
const trim = (s) => String(s ?? '').trim();
const pad = (n) => String(n).padStart(2, '0');
const cmp = (a, b) => String(a).localeCompare(String(b), 'de', { sensitivity: 'base' });
const byName = (a, b) => cmp(a.name, b.name);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const ICON = {
  back: '<svg viewBox="0 0 12 20" width="12" height="20"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 20 20" width="21" height="21"><path d="M10 2.5v15M2.5 10h15" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 22 18" width="22" height="18"><path d="M2 3h18M2 9h18M2 15h18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  more: '<svg viewBox="0 0 24 24" width="25" height="25"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="7.5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="16.5" cy="12" r="1.5" fill="currentColor"/></svg>',
  up: '<svg viewBox="0 0 28 28" width="30" height="30"><circle cx="14" cy="14" r="14" fill="currentColor"/><path d="M14 20.5V8M8.5 13.5 14 8l5.5 5.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  circle: '<svg viewBox="0 0 24 24" width="25" height="25"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  checked: '<svg viewBox="0 0 24 24" width="25" height="25"><circle cx="12" cy="12" r="11.5" fill="currentColor"/><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chev: '<svg viewBox="0 0 8 14" width="8" height="14"><path d="m1.5 1.5 5 5.5-5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="currentColor"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 10H6.5a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 10h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  addsq: '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>',
  open: '<svg viewBox="0 0 24 24" width="22" height="22"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 14 16 8M11 8h5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

// SF-Symbol-Namen der iPhone-App → Emoji
const EMO = {
  'person.2.fill': '👥', 'mappin.and.ellipse': '📍', 'note.text': '📝', 'eurosign.circle.fill': '💶', 'lightbulb.fill': '💡',
  airplane: '✈️', checklist: '✅', 'house.fill': '🏠', 'heart.fill': '❤️', 'briefcase.fill': '💼', 'figure.run': '🏃',
  'graduationcap.fill': '🎓', 'gamecontroller.fill': '🎮', 'music.note': '🎵', soccerball: '⚽', 'star.fill': '⭐',
  'party.popper.fill': '🎉', 'person.3.fill': '🧑‍🤝‍🧑', 'cart.fill': '🛒', 'dumbbell.fill': '🏋️', 'car.fill': '🚗',
  'leaf.fill': '🌿', 'cross.case.fill': '🩺', 'fork.knife': '🍴', 'tram.fill': '🚋', 'ladybug.fill': '🐞', sparkles: '✨',
  'flag.fill': '🚩', 'hammer.fill': '🔨', 'bolt.fill': '⚡', 'questionmark.circle.fill': '❓', 'paintbrush.fill': '🖌️',
  'tray.fill': '📥', 'checkmark.seal.fill': '✔️', 'doc.text.fill': '📄', 'tshirt.fill': '👕', 'bag.fill': '🎒',
  'bed.double.fill': '🛏️', 'ticket.fill': '🎟️', link: '🔗', 'gift.fill': '🎁', 'list.bullet': '📋',
  'bubble.left.and.bubble.right.fill': '💬', tray: '📥',
};
const emo = (name) => EMO[name] || '•';

const COLORS = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'gray'];

const TT = {
  note: { label: 'Notizen', def: 'Notizen', add: 'Notiz', icon: 'note.text', color: 'orange', summary: 'Freie Notizen mit Text und Checklisten.' },
  todo: { label: 'To-Do Liste', def: 'To-Do Liste', add: 'Aufgabe', icon: 'checklist', color: 'indigo', summary: 'Aufgaben mit Fälligkeit, Wichtig-Stern und Abhaken.' },
  person: { label: 'Kontaktliste', def: 'Personen', add: 'Person', icon: 'person.2.fill', color: 'blue', summary: 'Personen mit Telefon, Geburtstag und Gruppen. Merk dir, was du wem erzählen willst.' },
  place: { label: 'Ortsliste', def: 'Orte', add: 'Ort', icon: 'mappin.and.ellipse', color: 'green', summary: 'Orte wie Supermarkt oder Baumarkt: was du dort mitnehmen oder erledigen musst.' },
  travel: { label: 'Reiseplaner', def: 'Reisen', add: 'Reise', icon: 'airplane', color: 'teal', summary: 'Packliste, To-dos und Buchungen für jede Reise.' },
  project: { label: 'Projektplaner', def: 'Projekte', add: 'Projekt', icon: 'lightbulb.fill', color: 'pink', summary: 'Sammelt Bugs, Funktionen und Ideen für deine Projekte.' },
  finance: { label: 'Ausgaben-Tracker', def: 'Finanzen', add: 'Tracker', icon: 'eurosign.circle.fill', color: 'purple', summary: 'Zählt Ausgaben oder Rückzahlungen mit, z. B. Fast Food oder Casino.' },
};
const TT_ORDER = ['note', 'todo', 'person', 'place', 'travel', 'project', 'finance'];

const GROUP_PALETTE = ['blue', 'pink', 'orange', 'green', 'purple', 'teal', 'red', 'yellow'];
const GROUP_ICONS = ['person.2.fill', 'house.fill', 'heart.fill', 'briefcase.fill', 'figure.run', 'graduationcap.fill',
  'gamecontroller.fill', 'music.note', 'soccerball', 'star.fill', 'party.popper.fill', 'person.3.fill'];
function groupIconFor(name) {
  const n = name.toLowerCase();
  const words = [
    ['house.fill', ['famil', 'eltern', 'verwandt']], ['heart.fill', ['freund', 'liebe', 'partner']],
    ['briefcase.fill', ['arbeit', 'kolleg', 'büro', 'firma', 'kunde']], ['figure.run', ['sport', 'verein', 'gym', 'fitness']],
    ['soccerball', ['fußball', 'fussball', 'kicker']], ['graduationcap.fill', ['schule', 'uni', 'studi', 'klasse']],
    ['music.note', ['musik', 'band', 'chor']], ['person.3.fill', ['nachbar', 'bekannt']],
  ];
  return (words.find(([, ws]) => ws.some((w) => n.includes(w))) || ['person.2.fill'])[0];
}

const PLACE_ICONS = ['house.fill', 'briefcase.fill', 'cart.fill', 'dumbbell.fill', 'graduationcap.fill', 'car.fill',
  'leaf.fill', 'cross.case.fill', 'heart.fill', 'fork.knife', 'tram.fill', 'mappin.and.ellipse'];
function placeIconFor(name) {
  const n = name.toLowerCase();
  const words = [
    ['briefcase.fill', ['arbeit', 'büro', 'buero', 'firma', 'office']],
    ['cart.fill', ['supermarkt', 'einkauf', 'billa', 'spar', 'hofer', 'lidl', 'markt', 'baumarkt']],
    ['dumbbell.fill', ['gym', 'fitness', 'sport', 'training']], ['graduationcap.fill', ['schule', 'uni', 'kurs']],
    ['car.fill', ['auto', 'garage', 'werkstatt']], ['leaf.fill', ['garten', 'park', 'wald']],
    ['cross.case.fill', ['arzt', 'apotheke', 'spital', 'klinik']], ['heart.fill', ['oma', 'opa', 'freund', 'schatz']],
    ['fork.knife', ['restaurant', 'café', 'cafe', 'bar', 'wirt']],
    ['house.fill', ['eltern', 'haus', 'heim', 'wohnung', 'daheim', 'zuhause', 'mama', 'papa']],
  ];
  return (words.find(([, ws]) => ws.some((w) => n.includes(w))) || ['mappin.and.ellipse'])[0];
}
function placeColorFor(name) {
  const palette = ['green', 'teal', 'blue', 'purple', 'pink', 'orange'];
  let sum = 0;
  for (const ch of name.toLowerCase()) sum += ch.codePointAt(0);
  return palette[sum % palette.length];
}
const placeIcon = (p) => p.icon || placeIconFor(p.name);
const placeColor = (p) => p.color || placeColorFor(p.name);

const CAT_ICONS = ['ladybug.fill', 'sparkles', 'lightbulb.fill', 'star.fill', 'flag.fill', 'hammer.fill',
  'bolt.fill', 'heart.fill', 'questionmark.circle.fill', 'paintbrush.fill', 'tray.fill', 'checkmark.seal.fill'];
const DEFAULT_CATS = [['Bugs', 'ladybug.fill', 'red'], ['Features', 'sparkles', 'blue'], ['Ideen', 'lightbulb.fill', 'orange']];

const PACK = [
  { k: 'documents', label: 'Dokumente & Geld', icon: 'doc.text.fill' },
  { k: 'clothes', label: 'Kleidung', icon: 'tshirt.fill' },
  { k: 'tech', label: 'Technik', icon: 'bolt.fill' },
  { k: 'hygiene', label: 'Hygiene & Medizin', icon: 'cross.case.fill' },
  { k: 'other', label: 'Sonstiges', icon: 'bag.fill' },
];
const packCat = (k) => PACK.find((p) => p.k === k) || PACK[4];
function suggestPack(text) {
  const t = text.toLowerCase();
  const words = [
    ['documents', ['pass', 'ausweis', 'ticket', 'visum', 'führerschein', 'karte', 'bargeld', 'geld', 'versicherung', 'buchung', 'impfpass', 'schein']],
    ['tech', ['kabel', 'lade', 'handy', 'powerbank', 'adapter', 'kamera', 'laptop', 'tablet', 'kopfhörer', 'stecker', 'akku', 'e-reader', 'drohne']],
    ['hygiene', ['zahn', 'deo', 'shampoo', 'seife', 'creme', 'medikament', 'tablette', 'pflaster', 'rasier', 'kontaktlinsen', 'sonnen', 'tampon', 'kamm', 'bürste', 'parfum']],
    ['clothes', ['hose', 'shirt', 'pullover', 'pulli', 'jacke', 'socke', 'unterwäsche', 'schuh', 'kleid', 'mütze', 'schal', 'handschuh', 'bikini', 'badehose', 'badesachen', 'gürtel', 'hemd', 'rock', 'schlaf', 'mantel']],
  ];
  const hit = words.find(([, ws]) => ws.some((w) => t.includes(w)));
  return hit ? hit[0] : null;
}

const BOOK = [
  { k: 'flight', label: 'Flug / Bahn', icon: 'airplane', color: 'blue' },
  { k: 'stay', label: 'Unterkunft', icon: 'bed.double.fill', color: 'purple' },
  { k: 'car', label: 'Mietwagen', icon: 'car.fill', color: 'orange' },
  { k: 'ticket', label: 'Ticket / Aktivität', icon: 'ticket.fill', color: 'pink' },
  { k: 'other', label: 'Sonstiges', icon: 'link', color: 'gray' },
];
const bookKind = (k) => BOOK.find((b) => b.k === k) || BOOK[4];

const TASK_SUGGESTIONS = ['Reisepass prüfen / erneuern', 'Visum beantragen', 'Reiseversicherung abschließen',
  'Unterkunft buchen', 'Online einchecken', 'Geld wechseln', 'Wetter prüfen',
  'Post / Haustier / Pflanzen organisieren', 'Fahrt zum Flughafen planen'];

const BUILTIN_TEMPLATES = [
  ['Basis (immer dabei)', [['Reisepass / Personalausweis', 'documents'], ['Tickets / Buchungsbestätigungen', 'documents'],
    ['Kreditkarte & Bargeld', 'documents'], ['Krankenversicherungskarte', 'documents'], ['Unterwäsche', 'clothes'],
    ['Socken', 'clothes'], ['Schlafsachen', 'clothes'], ['Handy-Ladekabel', 'tech'], ['Powerbank', 'tech'],
    ['Reiseadapter', 'tech'], ['Zahnbürste & Zahnpasta', 'hygiene'], ['Deo', 'hygiene'], ['Medikamente', 'hygiene']]],
  ['Strandurlaub', [['Badesachen', 'clothes'], ['Flip-Flops', 'clothes'], ['Sonnenhut', 'clothes'],
    ['Sonnencreme', 'hygiene'], ['Sonnenbrille', 'other'], ['Strandtuch', 'other']]],
  ['Winter / Skifahren', [['Warme Jacke', 'clothes'], ['Handschuhe', 'clothes'], ['Mütze & Schal', 'clothes'],
    ['Thermounterwäsche', 'clothes'], ['Lippenpflege', 'hygiene'], ['Skibrille', 'other']]],
  ['Städtetrip', [['Bequeme Schuhe', 'clothes'], ['Regenjacke', 'clothes'], ['Tagesrucksack', 'other'], ['Reiseführer / Offline-Karte', 'other']]],
  ['Geschäftsreise', [['Laptop & Ladegerät', 'tech'], ['Business-Kleidung', 'clothes'], ['Visitenkarten', 'documents'], ['Unterlagen & Präsentation', 'documents']]],
];
function seedTemplates(onlyMissing) {
  let order = Math.max(-1, ...S.templates.map((t) => t.order)) + 1;
  for (const [name, items] of BUILTIN_TEMPLATES) {
    if (onlyMissing && S.templates.some((t) => t.name === name)) continue;
    S.templates.push({ id: uid(), name, order: order++, createdAt: now(), items: items.map(([text, cat]) => ({ id: uid(), text, cat })) });
  }
}

// ---------------------------------------------------------------- Datum & Geld
const today = () => dayStr(new Date());
function dayStr(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function parseDay(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(s, n) { const d = parseDay(s); d.setDate(d.getDate() + n); return dayStr(d); }
function daysBetween(a, b) { return Math.round((parseDay(b) - parseDay(a)) / 86400000); }
const fmtDayLong = new Intl.DateTimeFormat('de-AT', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtDayShort = new Intl.DateTimeFormat('de-AT', { day: 'numeric', month: 'short' });
function fmtDay(s, year = true) { return s ? (year ? fmtDayLong : fmtDayShort).format(parseDay(s)) : ''; }
function fmtDateTime(ms) {
  return new Intl.DateTimeFormat('de-AT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(ms));
}
function fmtDateLong(ms) { return new Intl.DateTimeFormat('de-AT', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms)); }
const rtf = new Intl.RelativeTimeFormat('de', { numeric: 'auto', style: 'short' });
function fmtRel(ms) {
  const s = Math.round((ms - now()) / 1000);
  const a = Math.abs(s);
  if (a < 45) return 'gerade eben';
  if (a < 3600) return rtf.format(Math.round(s / 60), 'minute');
  if (a < 86400) return rtf.format(Math.round(s / 3600), 'hour');
  const d = daysBetween(today(), dayStr(new Date(ms)));
  if (Math.abs(d) < 7) return rtf.format(d, 'day');
  if (Math.abs(d) < 30) return rtf.format(Math.round(d / 7), 'week');
  if (Math.abs(d) < 365) return rtf.format(Math.round(d / 30), 'month');
  return rtf.format(Math.round(d / 365), 'year');
}
const moneyFmt = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
function fmtMoney(c, signed = false) {
  const s = moneyFmt.format(Math.abs(c) / 100);
  if (signed && c !== 0) return (c > 0 ? '+' : '−') + s;
  return (c < 0 ? '−' : '') + s;
}
function parseMoney(text) {
  let s = String(text).replace(/€/g, '').replace(/\s/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const v = Number(s);
  if (!s || !isFinite(v) || v < 0) return null;
  return Math.round(v * 100);
}

// ---------------------------------------------------------------- Daten
function emptyState() {
  return {
    v: 1, topics: [], quick: [], people: [], groups: [], plists: [], pnotes: [], places: [], pitems: [], notes: [],
    trackers: [], entries: [], projects: [], cats: [], pritems: [], trips: [], pack: [], ttasks: [], bookings: [],
    templates: [], todos: [], settings: { theme: 'dark', archiveDays: 90, peopleByGroup: true },
  };
}
function normalize(raw) {
  const base = emptyState();
  const s = { ...base, ...raw, settings: { ...base.settings, ...(raw.settings || {}) } };
  for (const k of Object.keys(base)) if (Array.isArray(base[k]) && !Array.isArray(s[k])) s[k] = [];
  return s;
}
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.v) return normalize(raw);
  } catch (e) { /* neu anlegen */ }
  const s = emptyState();
  s.topics.push({ id: uid(), name: 'Notizen', type: 'note', createdAt: now() });
  return s;
}
let S = load();

let saveWarned = false;
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
    if (!saveWarned) { saveWarned = true; alert('Speichern fehlgeschlagen: Der Speicher ist voll. Entferne z. B. Fotos oder mach ein Backup.'); }
  }
}
function commit() { save(); render(); }

const get = (col, id) => S[col].find((x) => x.id === id);
const rm = (col, pred) => { S[col] = S[col].filter((x) => !pred(x)); };

function purgeArchive() {
  const days = S.settings.archiveDays;
  if (!days) return;
  const limit = now() - days * 86400000;
  rm('quick', (q) => q.done && (q.doneAt || q.createdAt) < limit);
}

// Löschen mit allem, was dazugehört
function delPerson(id) { rm('people', (x) => x.id === id); rm('pnotes', (x) => x.personId === id); rm('plists', (x) => x.personId === id); }
function delGroup(id) { rm('groups', (x) => x.id === id); S.people.forEach((p) => { p.groupIds = (p.groupIds || []).filter((g) => g !== id); }); }
function delPList(id) { rm('plists', (x) => x.id === id); S.pnotes.forEach((n) => { if (n.listId === id) n.listId = null; }); }
function delPlace(id) { rm('places', (x) => x.id === id); rm('pitems', (x) => x.placeId === id); }
function delTracker(id) { rm('trackers', (x) => x.id === id); rm('entries', (x) => x.trackerId === id); }
function delProject(id) { rm('projects', (x) => x.id === id); rm('cats', (x) => x.projectId === id); rm('pritems', (x) => x.projectId === id); }
function delCat(id) { rm('cats', (x) => x.id === id); S.pritems.forEach((i) => { if (i.catId === id) i.catId = null; }); }
function delTrip(id) { rm('trips', (x) => x.id === id); rm('pack', (x) => x.tripId === id); rm('ttasks', (x) => x.tripId === id); rm('bookings', (x) => x.tripId === id); }
function clearTopic(t) {
  S.people.filter((x) => x.topicId === t).forEach((x) => delPerson(x.id));
  rm('groups', (x) => x.topicId === t);
  S.places.filter((x) => x.topicId === t).forEach((x) => delPlace(x.id));
  rm('notes', (x) => x.topicId === t);
  S.trackers.filter((x) => x.topicId === t).forEach((x) => delTracker(x.id));
  S.projects.filter((x) => x.topicId === t).forEach((x) => delProject(x.id));
  S.trips.filter((x) => x.topicId === t).forEach((x) => delTrip(x.id));
  rm('todos', (x) => x.topicId === t);
}
function delTopic(id) { clearTopic(id); rm('topics', (x) => x.id === id); }

// Modell-Helfer
const noteLines = (n) => n.blocks.map((b) => trim(b.text)).filter(Boolean);
const noteBlank = (n) => !trim(n.title) && n.blocks.every((b) => !trim(b.text));
const noteListTitle = (n) => trim(n.title) || noteLines(n)[0] || 'Neue Notiz';
const notePreview = (n) => (trim(n.title) ? noteLines(n)[0] : noteLines(n)[1]) || '';
const trackerEntries = (t) => S.entries.filter((e) => e.trackerId === t.id);
const sumCents = (list) => list.reduce((a, e) => a + e.cents, 0);
const yearOf = (day) => Number(day.slice(0, 4));
function trackerInfo(t) {
  const es = trackerEntries(t);
  const sum = sumCents(es);
  const owed = t.startCents + sum;
  const repaid = -sumCents(es.filter((e) => e.cents < 0));
  const borrowed = t.startCents + sumCents(es.filter((e) => e.cents > 0));
  const yearSum = sumCents(es.filter((e) => yearOf(e.date) === new Date().getFullYear()));
  return { es, owed, repaid, borrowed, yearSum };
}
const sortedCats = (pid) => S.cats.filter((c) => c.projectId === pid).sort((a, b) => a.order - b.order || cmp(a.name, b.name));
const openCount = (pid, catId) => S.pritems.filter((i) => i.projectId === pid && !i.done && (i.catId || null) === catId).length;
function projectSummary(p) {
  const parts = sortedCats(p.id).map((c) => [c.name, openCount(p.id, c.id)]).filter(([, n]) => n > 0).map(([n, c]) => `${n} ${c}`);
  const loose = openCount(p.id, null);
  if (loose) parts.push(`Ohne Reiter ${loose}`);
  return parts.length ? parts.join(' · ') : 'Nichts offen';
}
const sortedGroups = (topicId) => S.groups.filter((g) => g.topicId === topicId).sort((a, b) => a.order - b.order || cmp(a.name, b.name));
const inGroup = (p, gid) => (p.groupIds || []).includes(gid);
const members = (g) => S.people.filter((p) => inGroup(p, g.id)).sort(byName);
const personLists = (pid) => S.plists.filter((l) => l.personId === pid).sort((a, b) => a.order - b.order || cmp(a.name, b.name));
const isGifts = (l) => l.name.toLowerCase().includes('geschenk');
function personMatches(p, q) {
  q = trim(q).toLowerCase();
  if (!q) return true;
  return [p.name, ...(p.details || []).map((d) => d.value)].some((f) => String(f).toLowerCase().includes(q));
}
function letterFor(name) {
  const f = trim(name).charAt(0).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  return /^[A-Z]$/.test(f) ? f : '#';
}
const letterSort = (a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b));
function tripStatus(t) {
  if (!t.start) return null;
  const td = today();
  if (td < t.start) { const n = daysBetween(td, t.start); return n === 1 ? 'morgen' : `in ${n} Tagen`; }
  const last = t.end || t.start;
  return td <= last ? (td === t.start && !t.end ? 'heute' : 'läuft gerade') : 'vorbei';
}
function tripRange(t) {
  if (!t.start) return null;
  if (!t.end || t.end === t.start) return fmtDay(t.start);
  return `${fmtDay(t.start, false)} – ${fmtDay(t.end)}`;
}
const byDue = (a, b, k = 'due') => {
  if (a[k] && b[k]) return a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0;
  if (a[k]) return -1;
  if (b[k]) return 1;
  return 0;
};

// ---------------------------------------------------------------- UI-Zustand
const UI = {
  justDone: new Set(), search: '', groupSearch: '', personEdit: null, tripTab: 'pack', tripId: null,
  projFilter: 'all', projChosen: null, projId: null, trackerYear: new Date().getFullYear(), trackerId: null,
  sheets: [], dlg: null, focus: null, lastBlock: null, guide: false, toast: null,
};
const topSheet = () => UI.sheets[UI.sheets.length - 1];

// ---------------------------------------------------------------- Bausteine
const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false)
  .map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
function grp(body, { h = '', f = '', hc = false, cls = '' } = {}) {
  return `<section class="grp ${cls}">${h ? `<div class="grp-h${hc ? ' c' : ''}">${h}</div>` : ''}<div class="list">${body}</div>${f ? `<div class="grp-f">${f}</div>` : ''}</section>`;
}
function capture({ ph, submit, id = '', x = '', multiline = false, long = '', icon = '', pre = '' }) {
  return `<form class="cap" data-submit="${submit}"${attrs({ id, x })}>${pre}${icon ? `<span class="cap-i">${icon}</span>` : ''}` +
    `<textarea rows="1" class="cap-in grow" placeholder="${esc(ph)}" ${multiline ? 'data-ml="1" enterkeyhint="enter"' : 'enterkeyhint="done"'}></textarea>` +
    `<button type="submit" class="cap-send"${long ? ` data-long="${long}"` : ''} aria-label="Abschicken">${ICON.up}</button></form>`;
}
// Wischbare Zeile: nach rechts = löschen, nach links = Funktion
function sw(o, inner, cls = '') {
  return `<div class="sw ${cls}"${attrs({ id: o.id, del: o.del, fn: o.fn, x: o.x })}${o.fnc ? ` style="--fnc:var(--c-${o.fnc})"` : ''}>` +
    `<div class="sw-bg"><div class="sw-dl"><span>Löschen</span></div><div class="sw-fl"><span>${esc(o.fnl || '')}</span></div></div>` +
    `<div class="sw-fg">${inner}</div></div>`;
}
const ck = (on, color) => `<span class="ck${on ? ' on' : ''}"${color ? ` style="--ckc:var(--c-${color})"` : ''}>${on ? ICON.checked : ICON.circle}</span>`;
const icoEl = (icon, color, solid = false, sm = false) => `<span class="ico${solid ? ' solid' : ''}${sm ? ' sm' : ''}" style="--c:var(--c-${color})">${emo(icon)}</span>`;
function avatar(p, size = 36) {
  const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px`;
  if (p.photo) return `<img class="avatar" src="${p.photo}" alt="" style="${st}">`;
  return `<span class="avatar" style="${st}">${esc(trim(p.name).charAt(0).toUpperCase() || '?')}</span>`;
}
function seg(options, current, a, extra = {}) {
  return `<div class="seg">${options.map(([v, label]) => `<button class="${String(v) === String(current) ? 'on' : ''}" data-a="${a}"${attrs({ v, ...extra })}>${esc(label)}</button>`).join('')}</div>`;
}
const tgl = (label, checked, ch, extra = {}) => `<label class="tgl"><span>${esc(label)}</span><input type="checkbox" data-ch="${ch}"${attrs(extra)}${checked ? ' checked' : ''}></label>`;
const colorGrid = (cur, a, extra = {}) => `<div class="grid g5">${COLORS.map((c) => `<button class="cdot" style="--c:var(--c-${c})" data-a="${a}"${attrs({ v: c, ...extra })}>${c === cur ? '✓' : ''}</button>`).join('')}</div>`;
const iconGrid = (icons, cur, color, a, extra = {}) => `<div class="grid g6">${icons.map((i) => `<button class="idot${i === cur ? ' on' : ''}" style="--c:var(--c-${color})" data-a="${a}"${attrs({ v: i, ...extra })}>${emo(i)}</button>`).join('')}</div>`;
const nl2br = (s) => esc(s).replace(/\n/g, '<br>');
const navBtn = (label, a, extra = {}, bold = false) => `<button class="nb${bold ? ' b' : ''}" data-a="${a}"${attrs(extra)}>${label}</button>`;

// ---------------------------------------------------------------- Navigation
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  return { r: parts[0] || 'home', id: parts[1], sub: parts[2] };
}
const scrollPos = {};
let currentHash = location.hash;
function go(path) {
  history.pushState({ d: (history.state?.d || 0) + 1 }, '', '#/' + path);
  onRoute();
}
function back() {
  if ((history.state?.d || 0) > 0) history.back();
  else { history.replaceState({ d: 0 }, '', '#/'); onRoute(); }
}
function onRoute() {
  scrollPos[currentHash] = window.scrollY;
  const prev = currentHash;
  currentHash = location.hash;
  leaving(prev);
  UI.justDone = new Set();
  UI.search = '';
  UI.sheets = [];
  UI.dlg = null;
  const rt = route();
  if (rt.r !== 'person' || UI.personEdit !== rt.id) UI.personEdit = null;
  if (rt.r === 'trip' && UI.tripId !== rt.id) { UI.tripId = rt.id; UI.tripTab = 'pack'; }
  if (rt.r === 'project' && UI.projId !== rt.id) { UI.projId = rt.id; UI.projFilter = 'all'; UI.projChosen = null; }
  if (rt.r === 'tracker' && UI.trackerId !== rt.id) { UI.trackerId = rt.id; UI.trackerYear = new Date().getFullYear(); }
  render();
  window.scrollTo(0, scrollPos[currentHash] || 0);
}
// Beim Verlassen: leere Notizen verwerfen
function leaving(hash) {
  const m = /^#\/note\/([^/]+)/.exec(hash || '');
  if (m) {
    const n = get('notes', m[1]);
    if (n && noteBlank(n)) { rm('notes', (x) => x.id === n.id); save(); }
  }
}
window.addEventListener('popstate', onRoute);

// ---------------------------------------------------------------- Ansichten
const VIEWS = {};

VIEWS.home = () => {
  const qs = S.quick.filter((q) => !q.done).sort((a, b) => b.createdAt - a.createdAt);
  const topics = [...S.topics].sort((a, b) => cmp(a.name, b.name) || a.createdAt - b.createdAt);
  const date = new Intl.DateTimeFormat('de-AT', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const banner = isStandalone() ? '' : `<button class="install-banner" data-a="guide"><span style="font-size:26px">📲</span><span>Als App auf den Home-Bildschirm<small>So installierst du Schummler auf deinem ${/Android/.test(navigator.userAgent) ? 'Handy' : 'iPhone'}</small></span></button>`;
  const body = `
    <div class="brand"><img class="brand-logo" src="icons/icon-180.png" alt=""><div><div class="brand-name">Schummler</div><div class="brand-date">${esc(date)}</div></div></div>
    ${banner}
    <div class="card capture-big">${capture({ ph: 'Schnellnotiz …', submit: 'addQuick', multiline: true, long: 'addQuickMove', icon: '✎' })}</div>
    <div class="qn-list">${qs.map((q) => sw({ id: q.id, del: 'delQuick', fn: 'moveQuick', fnl: 'Zuordnen', fnc: 'blue' },
      `<div class="qn" data-a="moveQuick" data-id="${q.id}"><div class="qn-t">${esc(q.text)}</div><div class="qn-s">${fmtRel(q.createdAt)}</div></div>`)).join('')}</div>
    <div class="h2">Themen</div>
    <div class="tiles">${topics.map(tile).join('')}</div>`;
  return {
    body,
    left: navBtn(ICON.menu, 'homeMenu'),
    right: navBtn(ICON.plus, 'newTopic'),
  };
};

function tile(t) {
  const m = TT[t.type] || TT.note;
  const n = (col) => S[col].filter((x) => x.topicId === t.id).length;
  let sub;
  switch (t.type) {
    case 'person': sub = plural(n('people'), 'Person', 'Personen'); break;
    case 'place': sub = plural(n('places'), 'Ort', 'Orte'); break;
    case 'note': sub = plural(n('notes'), 'Notiz', 'Notizen'); break;
    case 'finance': sub = `${n('trackers')} Tracker`; break;
    case 'project': sub = plural(n('projects'), 'Projekt', 'Projekte'); break;
    case 'travel': sub = plural(n('trips'), 'Reise', 'Reisen'); break;
    case 'todo': { const o = S.todos.filter((x) => x.topicId === t.id && !x.done).length; sub = o ? `${o} offen` : 'Alles erledigt'; break; }
    default: sub = '';
  }
  return `<button class="tile" style="--c:var(--c-${m.color})" data-a="go" data-to="topic/${t.id}"><span class="tile-i">${emo(m.icon)}</span><span><span class="tile-n" style="display:block">${esc(t.name)}</span><span class="tile-s">${esc(sub)}</span></span></button>`;
}

VIEWS.archive = () => {
  const qs = S.quick.filter((q) => q.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const body = qs.length
    ? grp(qs.map((q) => sw({ id: q.id, del: 'delQuick' }, `<div class="row"><div class="grow"><div class="t">${esc(q.text)}</div><div class="s">${fmtDateLong(q.doneAt || q.createdAt)}</div></div></div>`)).join(''),
      { f: 'Erledigte Schnellnotizen bleiben hier, so lange du in den Einstellungen unter „Archiv“ gewählt hast. Nach rechts wischen löscht sofort.' })
    : grp('<div class="row empty">Noch nichts archiviert.</div>');
  return { title: 'Alle Notizen', large: true, body };
};

// ---------- Thema
VIEWS.topic = (rt) => {
  const t = get('topics', rt.id);
  if (!t) return null;
  let body = '';
  switch (t.type) {
    case 'todo': body = todoBody(t); break;
    case 'person': body = peopleBody(t); break;
    case 'place': body = placesBody(t); break;
    case 'note': body = notesBody(t); break;
    case 'finance': body = financeBody(t); break;
    case 'project': body = projectsBody(t); break;
    case 'travel': body = travelBody(t); break;
  }
  if (!UI.search) body += grp(`<button class="row danger" data-a="delTopic" data-id="${t.id}">Thema löschen</button>`);
  return { title: t.name, large: true, right: navBtn(ICON.plus, 'addInTopic', { id: t.id }), body };
};

function todoBody(t) {
  const td = today();
  const all = S.todos.filter((x) => x.topicId === t.id);
  const visible = all.filter((x) => !x.done || UI.justDone.has(x.id)).sort((a, b) => {
    if (!!a.starred !== !!b.starred) return a.starred ? -1 : 1;
    return byDue(a, b) || b.createdAt - a.createdAt;
  });
  const overdue = visible.filter((x) => x.due && x.due < td);
  const todays = visible.filter((x) => x.due === td);
  const later = visible.filter((x) => x.due && x.due > td);
  const undated = visible.filter((x) => !x.due);
  const done = all.filter((x) => x.done && !UI.justDone.has(x.id)).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const row = (x) => sw({ id: x.id, del: 'delTodo', fn: 'starTodo', fnl: x.starred ? 'Nicht wichtig' : 'Wichtig', fnc: 'yellow' },
    `<div class="row" style="align-items:flex-start"><button data-a="toggleTodo" data-id="${x.id}">${ck(x.done, 'indigo')}</button>` +
    `<div class="grow tap" data-a="editTodo" data-id="${x.id}" style="cursor:pointer;padding-top:2px"><div class="t${x.done ? ' done-t' : ''}">${esc(x.text)}</div>` +
    `${x.note ? `<div class="s" style="-webkit-line-clamp:2;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden">${esc(x.note)}</div>` : ''}` +
    `${x.due ? `<div class="s${!x.done && x.due < td ? ' red' : ''}" style="font-weight:500">${fmtDay(x.due)}</div>` : ''}</div>` +
    `${x.starred && !x.done ? `<span class="star">${ICON.star}</span>` : ''}</div>`);
  const section = (title, icon, color, items) => items.length ? grp(items.map(row).join(''), { h: `<span style="color:var(--c-${color})">${icon} ${title}</span>`, hc: true }) : '';
  let html = grp(`<div class="cap-wrap">${capture({ ph: 'Was ist zu tun?', submit: 'addTodo', id: t.id })}</div>`,
    { f: 'Antippen öffnet Details wie Fälligkeit und Notiz. Nach links wischen = wichtig, nach rechts = löschen.' });
  if (!visible.length) html += grp('<div class="row muted">✔️ Nichts zu tun.</div>');
  html += section('Überfällig', '❗', 'red', overdue) + section('Heute', '☀️', 'orange', todays) +
    section('Demnächst', '📅', 'indigo', later) + section('Ohne Datum', '📥', 'gray', undated);
  if (done.length) html += `<section class="grp"><details class="list"><summary>Erledigt (${done.length})</summary>${done.map(row).join('')}</details></section>`;
  return html;
}

function personRow(p) {
  return `<button class="row" data-a="go" data-to="person/${p.id}">${avatar(p)}<span class="grow t">${esc(p.name)}</span><span class="chev">${ICON.chev}</span></button>`;
}
function lettered(people) {
  const by = {};
  people.forEach((p) => { (by[letterFor(p.name)] ||= []).push(p); });
  return Object.keys(by).sort(letterSort).map((l) => `<div class="letter">${l}</div>${grp(by[l].map(personRow).join(''))}`).join('');
}
function peopleBody(t) {
  const people = S.people.filter((p) => p.topicId === t.id).sort(byName);
  const search = `<div class="grp"><div class="list"><input class="field" type="search" placeholder="🔍 Personen suchen" value="${esc(UI.search)}" data-in="search" data-keep="search" autocomplete="off"></div></div>`;
  if (trim(UI.search)) {
    const hits = people.filter((p) => personMatches(p, UI.search));
    return search + grp(hits.length ? hits.map(personRow).join('') : '<div class="row empty">Keine Person gefunden.</div>',
      { h: hits.length === 1 ? '1 Treffer' : `${hits.length} Treffer` });
  }
  const byGroup = S.settings.peopleByGroup;
  let html = search + seg([[1, 'Gruppen'], [0, 'Alle']], byGroup ? 1 : 0, 'peopleView');
  if (byGroup) {
    const groups = sortedGroups(t.id);
    html += grp(groups.map((g) => sw({ id: g.id, del: 'delGroup', fn: 'editGroup', fnl: 'Bearbeiten', fnc: 'gray' },
      `<button class="row" data-a="go" data-to="group/${g.id}">${icoEl(g.icon, g.color, true)}<span class="grow">${esc(g.name)}</span><span class="v">${members(g).length}</span><span class="chev">${ICON.chev}</span></button>`)).join('') +
      `<button class="row link" data-a="newGroup" data-id="${t.id}">＋ Neue Gruppe</button>`,
    { h: 'Gruppen', f: groups.length ? '' : 'Lege Gruppen wie Familie, Freunde oder Arbeit an. Eine Person kann in mehreren Gruppen sein.' });
    html += lettered(people.filter((p) => !(p.groupIds || []).length));
  } else if (!people.length) {
    html += grp('<div class="row empty">Noch niemand.</div>');
  } else {
    html += lettered(people);
  }
  return html;
}

function placeCard(p) {
  const open = S.pitems.filter((i) => i.placeId === p.id && !i.done);
  const take = open.filter((i) => i.kind === 'mitnehmen').length;
  const todo = open.length - take;
  const info = !open.length ? '✔️ Alles erledigt' : [take ? `🎒 ${take} mitnehmen` : '', todo ? `✅ ${todo} erledigen` : ''].filter(Boolean).join('  ');
  return `<button class="pcard" style="--c:var(--c-${placeColor(p)})" data-a="go" data-to="place/${p.id}"><span class="hero-i">${emo(placeIcon(p))}</span><span class="grow" style="flex:1;min-width:0"><b>${esc(p.name)}</b><small>${info}</small></span><span style="opacity:.7">${ICON.chev}</span></button>`;
}
function placesBody(t) {
  const places = S.places.filter((p) => p.topicId === t.id).sort(byName);
  if (!places.length) return grp('<div class="empty-big"><div class="e">📍</div><b>Noch kein Ort</b>Elternhaus, Arbeit oder wo du sonst oft etwas zu tun hast.</div>');
  return `<div class="pcards">${places.map((p) => sw({ id: p.id, del: 'delPlace' }, placeCard(p))).join('')}</div>`;
}

function notesBody(t) {
  const notes = S.notes.filter((n) => n.topicId === t.id).sort((a, b) => b.updatedAt - a.updatedAt);
  if (!notes.length) return grp('<div class="row empty">Noch keine Notizen.</div>');
  return grp(notes.map((n) => sw({ id: n.id, del: 'delNote' },
    `<button class="row" data-a="go" data-to="note/${n.id}"><span class="grow"><div class="t" style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(noteListTitle(n))}</div><div class="s" style="font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${fmtRel(n.updatedAt)}  ${esc(notePreview(n))}</div></span><span class="chev">${ICON.chev}</span></button>`)).join(''));
}

function financeBody(t) {
  const list = S.trackers.filter((x) => x.topicId === t.id).sort(byName);
  if (!list.length) return grp('<div class="row empty">Noch kein Tracker. Z. B. Casino, Alkohol, Fast Food oder eine Rückzahlung.</div>');
  return grp(list.map((x) => {
    const i = trackerInfo(x);
    const debt = x.kind === 'debt';
    const head = debt ? fmtMoney(Math.max(i.owed, 0)) : fmtMoney(i.yearSum, true);
    const cls = debt ? (i.owed <= 0 ? 'pos' : '') : (i.yearSum > 0 ? 'pos' : i.yearSum < 0 ? 'neg' : '');
    return sw({ id: x.id, del: 'delTracker' }, `<button class="row" data-a="go" data-to="tracker/${x.id}"><span class="grow"><div class="t">${esc(x.name)}</div><div class="s">${debt ? 'Noch offen' : 'Dieses Jahr'}</div></span><span class="num ${cls}">${head}</span><span class="chev">${ICON.chev}</span></button>`);
  }).join(''));
}

function projectsBody(t) {
  const list = S.projects.filter((x) => x.topicId === t.id).sort(byName);
  if (!list.length) return grp('<div class="row empty">Noch kein Projekt. Halte hier Bugs, Funktionen und Ideen fest.</div>');
  return grp(list.map((p) => sw({ id: p.id, del: 'delProject' },
    `<button class="row" data-a="go" data-to="project/${p.id}"><span class="grow"><div class="t">${esc(p.name)}</div><div class="s">${esc(projectSummary(p))}</div></span><span class="chev">${ICON.chev}</span></button>`)).join(''));
}

function tripRow(trip) {
  const packs = S.pack.filter((x) => x.tripId === trip.id);
  const sub = [tripRange(trip), packs.length ? `${packs.filter((x) => x.packed).length}/${packs.length} gepackt` : null].filter(Boolean).join(' · ');
  const st = tripStatus(trip);
  return sw({ id: trip.id, del: 'delTrip' }, `<button class="row" data-a="go" data-to="trip/${trip.id}">${icoEl('airplane', 'teal')}<span class="grow"><div class="t">${esc(trip.name)}</div>${sub ? `<div class="s">${esc(sub)}</div>` : ''}</span>${st && st !== 'vorbei' ? `<span class="teal" style="font-size:13px;font-weight:600">${st}</span>` : ''}<span class="chev">${ICON.chev}</span></button>`);
}
function travelBody(t) {
  const trips = S.trips.filter((x) => x.topicId === t.id);
  if (!trips.length) return grp('<div class="row empty">Noch keine Reise. Lege eine an und plane Packliste, To-dos und Buchungen.</div>');
  const past = (x) => tripStatus(x) === 'vorbei';
  const upcoming = trips.filter((x) => !past(x)).sort((a, b) => (a.start || '9999') < (b.start || '9999') ? -1 : 1);
  const old = trips.filter(past).sort((a, b) => (a.start < b.start ? 1 : -1));
  return (upcoming.length ? grp(upcoming.map(tripRow).join(''), { h: 'Bevorstehend' }) : '') +
    (old.length ? grp(old.map(tripRow).join(''), { h: 'Vergangen' }) : '');
}

// ---------- Person
VIEWS.person = (rt) => {
  const p = get('people', rt.id);
  if (!p) return null;
  if (rt.sub === 'done') return personDone(p);
  const editing = UI.personEdit === p.id;
  return {
    title: p.name || 'Person',
    right: navBtn(editing ? 'Fertig' : 'Bearbeiten', editing ? 'personFinish' : 'personEdit', { id: p.id }, editing),
    body: editing ? personEditor(p) : personReader(p),
  };
};
function personReader(p) {
  const groups = sortedGroups(p.topicId).filter((g) => inGroup(p, g.id));
  let html = `<div class="ph">${avatar(p, 112)}<h2>${esc(p.name || 'Person')}</h2>${groups.length ? `<div class="pills">${groups.map((g) => `<span class="pill" style="--c:var(--c-${g.color})">${emo(g.icon)} ${esc(g.name)}</span>`).join('')}</div>` : ''}</div>`;
  const filled = (p.details || []).filter((d) => trim(d.value));
  if (filled.length) {
    html += grp(filled.map((d) => {
      const v = trim(d.value);
      const href = d.kind === 'phone' ? `tel:${v.replace(/[^\d+]/g, '')}` : d.kind === 'email' ? `mailto:${v}` : null;
      const inner = `<span class="grow"><div class="s" style="margin:0 0 2px">${esc(d.label)}</div><div class="t"${href ? ' style="color:var(--tint)"' : ''}>${esc(v)}</div></span>`;
      return href ? `<a class="row" href="${esc(href)}">${inner}</a>` : `<div class="row">${inner}</div>`;
    }).join(''));
  }
  html += personNoteSection(p, null);
  personLists(p.id).forEach((l) => { html += personNoteSection(p, l); });
  const doneCount = S.pnotes.filter((n) => n.personId === p.id && n.done).length;
  html += grp(`<button class="row link" data-a="newPList" data-id="${p.id}">＋ Neuer Abschnitt</button>` +
    (doneCount ? `<button class="row" data-a="go" data-to="person/${p.id}/done"><span class="grow">Erledigt (${doneCount})</span><span class="chev">${ICON.chev}</span></button>` : ''));
  return html;
}
function personNoteSection(p, list) {
  const lid = list ? list.id : null;
  const notes = S.pnotes.filter((n) => n.personId === p.id && !n.done && (n.listId || null) === lid).sort((a, b) => b.createdAt - a.createdAt);
  const gifts = list && isGifts(list);
  const doneLabel = !list ? 'Erzählt' : gifts ? 'Verschenkt' : 'Erledigt';
  const head = list
    ? `${gifts ? '🎁' : '📋'} ${esc(list.name)}<span class="sp"></span><button class="nb" style="height:auto;padding:0" data-a="plistMenu" data-id="${list.id}">${ICON.more}</button>`
    : '💬 Erzählen';
  return grp(capture({ ph: !list ? 'Was will ich erzählen?' : gifts ? 'Geschenkidee …' : 'Neu …', submit: 'addPNote', id: p.id, x: lid || '' }) +
    notes.map((n) => sw({ id: n.id, del: 'delPNote', fn: 'donePNote', fnl: doneLabel, fnc: 'green' },
      `<div class="row"><span class="grow"><div class="t">${esc(n.text)}</div><div class="s">${fmtRel(n.createdAt)}</div></span></div>`)).join(''),
  { h: head, hc: true });
}
function personEditor(p) {
  const det = p.details || [];
  const groups = sortedGroups(p.topicId);
  const phoneLabels = ['Mobil', 'Privat', 'Arbeit', 'Sonstige'];
  const mailLabels = ['Privat', 'Arbeit', 'Sonstige'];
  const detRow = (d, labels) => {
    const labelEl = labels
      ? `<select class="sel" data-ch="detLabel" data-id="${p.id}" data-x="${d.id}">${[...new Set([...labels, d.label])].map((l) => `<option${l === d.label ? ' selected' : ''}>${esc(l)}</option>`).join('')}<option value="__other">Andere …</option></select>`
      : `<span class="lab">${esc(d.label)}</span>`;
    const type = d.kind === 'phone' ? 'tel' : d.kind === 'email' ? 'email' : 'text';
    const input = d.kind === 'address'
      ? `<textarea class="tarea grow" rows="1" style="padding-left:0" data-in="detVal" data-id="${p.id}" data-x="${d.id}">${esc(d.value)}</textarea>`
      : `<input class="field" type="${type}" value="${esc(d.value)}" data-in="detVal" data-id="${p.id}" data-x="${d.id}"${d.kind === 'birthday' ? ' placeholder="z. B. 12. März"' : ''}${type !== 'text' ? ' autocapitalize="off" autocorrect="off"' : ''}>`;
    return sw({ id: d.id, del: 'delDetail', x: p.id }, `<div class="frow">${labelEl}${input}<button class="xbtn" data-a="delDetail" data-id="${d.id}" data-x="${p.id}" aria-label="Entfernen">✕</button></div>`);
  };
  const rows = (kind, labels) => det.filter((d) => d.kind === kind).map((d) => detRow(d, labels)).join('');
  const single = (kind, label, add) => grp(det.some((d) => d.kind === kind) ? rows(kind, null) : `<button class="row link" data-a="addDetail" data-id="${p.id}" data-x="${kind}" data-v="${label}">＋ ${add}</button>`);
  let html = `<div class="ph">${avatar(p, 112)}<div><button class="lnk" data-a="pickPhoto" data-id="${p.id}">${p.photo ? 'Foto ändern' : 'Foto hinzufügen'}</button></div>${p.photo ? `<div><button class="lnk red" data-a="delPhoto" data-id="${p.id}">Foto entfernen</button></div>` : ''}</div>`;
  html += grp(`<input class="field" placeholder="Name" value="${esc(p.name)}" data-in="personName" data-id="${p.id}">`);
  if (groups.length) {
    html += grp(groups.map((g) => `<button class="row" data-a="togglePersonGroup" data-id="${p.id}" data-x="${g.id}">${icoEl(g.icon, g.color, true, true)}<span class="grow">${esc(g.name)}</span>${ck(inGroup(p, g.id), g.color)}</button>`).join(''),
      { h: 'Gruppen', f: 'Antippen, um die Person einer Gruppe zuzuordnen oder sie daraus zu entfernen.' });
  }
  html += grp(rows('phone', phoneLabels) + `<button class="row link" data-a="addPhone" data-id="${p.id}">＋ Telefon hinzufügen</button>`);
  html += grp(rows('email', mailLabels) + `<button class="row link" data-a="addDetail" data-id="${p.id}" data-x="email" data-v="Privat">＋ E-Mail hinzufügen</button>`);
  html += single('birthday', 'Geburtstag', 'Geburtstag hinzufügen');
  html += single('address', 'Adresse', 'Adresse hinzufügen');
  html += grp(rows('custom', null) + `<button class="row link" data-a="addCustom" data-id="${p.id}">＋ Weiteres hinzufügen</button>`);
  html += grp(`<button class="row danger" data-a="delPerson" data-id="${p.id}">Person löschen</button>`);
  return html;
}
function personDone(p) {
  const lists = Object.fromEntries(S.plists.map((l) => [l.id, l.name]));
  const notes = S.pnotes.filter((n) => n.personId === p.id && n.done).sort((a, b) => (b.doneAt || b.createdAt) - (a.doneAt || a.createdAt));
  return {
    title: 'Erledigt',
    body: grp(notes.length ? notes.map((n) => sw({ id: n.id, del: 'delPNote', fn: 'undonePNote', fnl: 'Wieder offen', fnc: 'blue' },
      `<div class="row"><span class="grow"><div class="t">${esc(n.text)}</div><div class="s">${esc(lists[n.listId] || 'Erzählen')} · ${fmtRel(n.doneAt || n.createdAt)}</div></span></div>`)).join('')
      : '<div class="row empty">Noch nichts erledigt.</div>'),
  };
}

// ---------- Gruppe
VIEWS.group = (rt) => {
  const g = get('groups', rt.id);
  if (!g) return null;
  const ms = members(g);
  const notes = S.pnotes.filter((n) => !n.listId && ms.some((m) => m.id === n.personId));
  const by = {};
  notes.forEach((n) => { (by[n.shareId || n.id] ||= []).push(n); });
  const items = Object.entries(by)
    .filter(([k, ns]) => ns.some((n) => !n.done) || UI.justDone.has(k))
    .map(([k, ns]) => {
      const sorted = ns.sort((a, b) => cmp(get('people', a.personId)?.name, get('people', b.personId)?.name));
      return { k, ns: sorted, text: sorted[0].text, at: Math.max(...ns.map((n) => n.createdAt)), all: ns.every((n) => n.done) };
    })
    .sort((a, b) => b.at - a.at);
  let html = `<div class="hero" style="--c:var(--c-${g.color})"><div class="hero-i">${emo(g.icon)}</div><h2>${esc(g.name)}</h2><p>${esc(ms.length ? ms.map((m) => m.name).join(', ') : 'Noch niemand')}</p></div>`;
  html += grp((ms.length ? capture({ ph: 'Was will ich allen erzählen?', submit: 'addGroupNote', id: g.id }) : '<div class="row empty">Erst Personen zuordnen</div>') +
    (items.length ? '' : '<div class="row empty">Nichts offen.</div>') +
    items.map((it) => sw({ id: it.k, del: 'delGroupItem', x: g.id },
      `<div class="row" style="align-items:flex-start"><button data-a="toggleGroupItem" data-id="${it.k}" data-x="${g.id}">${ck(it.all, g.color)}</button><div class="grow" style="padding-top:2px"><div class="t${it.all ? ' done-t' : ''}">${esc(it.text)}</div><div class="pills">${it.ns.map((n) => `<button class="pill${n.done ? ' on' : ''}" style="--c:var(--c-${g.color})" data-a="toggleGroupChip" data-id="${n.id}" data-x="${it.k}">${n.done ? '✓' : '○'} ${esc(get('people', n.personId)?.name || '?')}</button>`).join('')}</div></div></div>`)).join(''),
  { h: '💬 Erzählen', hc: true, f: 'Tippe auf einen Namen, wenn du es nur dieser Person erzählt hast. Der Kreis hakt es für alle ab.' });
  html += grp(ms.map((p) => sw({ id: p.id, fn: 'leaveGroup', fnl: 'Aus Gruppe', fnc: 'orange', x: g.id }, personRow(p))).join('') +
    `<button class="row link" data-a="groupMembers" data-id="${g.id}">＋ Personen hinzufügen</button>`, { h: 'Mitglieder' });
  return { title: g.name, right: navBtn('🎨', 'editGroup', { id: g.id }), body: html };
};

// ---------- Ort
VIEWS.place = (rt) => {
  const p = get('places', rt.id);
  if (!p) return null;
  const items = S.pitems.filter((i) => i.placeId === p.id);
  if (rt.sub === 'done') {
    const done = items.filter((i) => i.done).sort((a, b) => b.createdAt - a.createdAt);
    return {
      title: 'Erledigt',
      body: grp(done.length ? done.map((i) => sw({ id: i.id, del: 'delPItem' }, `<button class="row" data-a="togglePItem" data-id="${i.id}">${ck(true, 'green')}<span class="grow"><div class="t done-t">${esc(i.text)}</div><div class="s">${i.kind === 'mitnehmen' ? 'Mitnehmen' : 'Erledigen'}</div></span></button>`)).join('') : '<div class="row empty">Noch nichts erledigt.</div>'),
    };
  }
  const open = items.filter((i) => !i.done);
  const color = placeColor(p);
  let html = `<div class="hero" style="--c:var(--c-${color})"><div class="hero-i">${emo(placeIcon(p))}</div><h2>${esc(p.name || 'Ort')}</h2><div class="badges"><span class="badge">🎒 ${open.filter((i) => i.kind === 'mitnehmen').length} mitnehmen</span><span class="badge">✅ ${open.filter((i) => i.kind === 'erledigen').length} erledigen</span></div></div>`;
  const section = (title, kind, ph, empty, icon) => {
    const list = items.filter((i) => i.kind === kind && (!i.done || UI.justDone.has(i.id))).sort((a, b) => (a.done !== b.done ? (a.done ? 1 : -1) : b.createdAt - a.createdAt));
    return grp(capture({ ph, submit: 'addPItem', id: p.id, x: kind }) + (list.length ? '' : `<div class="row empty">${empty}</div>`) +
      list.map((i) => sw({ id: i.id, del: 'delPItem' }, `<button class="row" data-a="togglePItem" data-id="${i.id}">${ck(i.done, color)}<span class="grow t${i.done ? ' done-t' : ''}">${esc(i.text)}</span></button>`)).join(''),
    { h: `${icon} ${title}`, hc: true });
  };
  html += section('Mitnehmen', 'mitnehmen', 'Was von hier mitnehmen?', 'Nichts zum Mitnehmen notiert.', '🎒');
  html += section('Erledigen', 'erledigen', 'Was ist hier zu tun?', 'Keine Aufgaben für diesen Ort.', '✅');
  const dc = items.filter((i) => i.done).length;
  if (dc) html += grp(`<button class="row" data-a="go" data-to="place/${p.id}/done"><span class="grow">Erledigt (${dc})</span><span class="chev">${ICON.chev}</span></button>`);
  html += grp(`<button class="row danger" data-a="delPlaceAsk" data-id="${p.id}">Ort löschen</button>`);
  return { title: p.name || 'Ort', right: navBtn('🎨', 'placeStyle', { id: p.id }), body: html };
};

// ---------- Notiz
VIEWS.note = (rt) => {
  const n = get('notes', rt.id);
  if (!n) return null;
  const blocks = n.blocks.map((b, i) => `<div class="blk${b.kind === 'check' && b.done ? ' done' : ''}">${b.kind === 'check' ? `<button class="keepfocus" data-a="blockCheck" data-id="${n.id}" data-x="${b.id}">${ck(b.done, 'orange')}</button>` : ''}` +
    `<textarea class="tarea grow" rows="1" data-blk="${b.id}" data-in="blockText" data-id="${n.id}" data-x="${b.id}"${i === 0 && noteBlank(n) ? ' placeholder="Notiz"' : ''}>${esc(b.text)}</textarea></div>`).join('');
  const body = `<div class="note-ed"><div class="note-date">${fmtDateTime(n.updatedAt)}</div>` +
    `<textarea class="tarea grow note-title" rows="1" placeholder="Überschrift" data-in="noteTitle" data-id="${n.id}" data-ntitle="1">${esc(n.title)}</textarea>${blocks}` +
    `<div style="height:40vh" data-a="noteTail" data-id="${n.id}"></div></div>`;
  return {
    title: 'Notiz',
    right: `<button class="nb keepfocus" data-a="noteChecklist" data-id="${n.id}" aria-label="Checkliste" style="font-size:20px">☑︎</button>${navBtn(ICON.more, 'noteMenu', { id: n.id })}`,
    body,
  };
};

// ---------- Tracker
VIEWS.tracker = (rt) => {
  const t = get('trackers', rt.id);
  if (!t) return null;
  const info = trackerInfo(t);
  const debt = t.kind === 'debt';
  const year = UI.trackerYear;
  let html = '';
  if (debt) {
    const pct = info.borrowed > 0 ? Math.min(info.repaid, info.borrowed) / info.borrowed * 100 : 0;
    html += grp(`<div style="padding:16px"><div class="cen">${info.owed <= 0 ? 'Abbezahlt' : 'Noch offen'}</div><div class="big${info.owed <= 0 ? ' pos' : ''}">${fmtMoney(Math.max(info.owed, 0))}</div>` +
      (info.borrowed > 0 ? `<div class="bar" style="margin-top:12px"><i style="width:${pct}%"></i></div><div class="prog"><div class="lr"><span>Zurück: ${fmtMoney(info.repaid)}</span><span>Gesamt: ${fmtMoney(info.borrowed)}</span></div></div>` : '') + '</div>');
  } else {
    const cur = new Date().getFullYear();
    const years = [...new Set([cur, ...info.es.map((e) => yearOf(e.date))])].sort((a, b) => b - a);
    const inYear = info.es.filter((e) => year === 'all' || yearOf(e.date) === year);
    const income = sumCents(inYear.filter((e) => e.cents > 0));
    const spent = -sumCents(inYear.filter((e) => e.cents < 0));
    const net = income - spent;
    let chart = '';
    if (year !== 'all' && inYear.length) {
      const months = Array.from({ length: 12 }, (_, m) => sumCents(inYear.filter((e) => Number(e.date.slice(5, 7)) === m + 1)));
      const max = Math.max(1, ...months.map(Math.abs));
      chart = `<div class="chart">${months.map((c, m) => `<div><i style="height:${Math.round(Math.abs(c) / max * 100)}%;background:var(--c-${c >= 0 ? 'green' : 'red'})"></i><span>${'JFMAMJJASOND'[m]}</span></div>`).join('')}</div>`;
    }
    html += `<div class="list" style="margin-bottom:22px">${seg([...years.map((y) => [y, String(y)]), ['all', 'Gesamt']], year, 'trackerYear')}` +
      `<div style="padding:4px 16px 12px"><div class="cen">Bilanz</div><div class="big ${net > 0 ? 'pos' : net < 0 ? 'neg' : ''}">${fmtMoney(net, true)}</div></div>` +
      `<div class="stats" style="box-shadow:inset 0 .5px 0 var(--sep)"><div><small>Einnahmen</small><span class="num pos">${fmtMoney(income)}</span></div><div><small>Ausgaben</small><span class="num neg">${fmtMoney(spent)}</span></div></div>${chart}<div style="height:10px"></div></div>`;
  }
  const visible = info.es.filter((e) => debt || year === 'all' || yearOf(e.date) === year).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  html += grp(visible.length ? visible.map((e) => {
    const good = debt ? e.cents < 0 : e.cents >= 0;
    const fallback = debt ? (e.cents < 0 ? 'Zurückgezahlt' : 'Weitere Entnahme') : (e.cents < 0 ? 'Ausgabe' : 'Einnahme');
    return sw({ id: e.id, del: 'delEntry' }, `<button class="row" data-a="editEntry" data-id="${e.id}"><span class="grow"><div class="t">${esc(e.note || fallback)}</div><div class="s">${fmtDay(e.date)}</div></span><span class="num ${good ? 'pos' : 'neg'}">${fmtMoney(debt ? Math.abs(e.cents) : e.cents, !debt)}</span></button>`);
  }).join('') : '<div class="row empty">Noch keine Buchungen.</div>', { h: 'Buchungen' });
  return { title: t.name, right: navBtn(ICON.more, 'trackerMenu', { id: t.id }) + navBtn(ICON.plus, 'newEntry', { id: t.id }), body: html };
};

// ---------- Projekt
VIEWS.project = (rt) => {
  const p = get('projects', rt.id);
  if (!p) return null;
  const cats = sortedCats(p.id);
  if (UI.projFilter !== 'all' && UI.projFilter !== 'loose' && !cats.some((c) => c.id === UI.projFilter)) UI.projFilter = 'all';
  const items = S.pritems.filter((i) => i.projectId === p.id);
  const matches = (i) => UI.projFilter === 'all' || (UI.projFilter === 'loose' ? !i.catId : i.catId === UI.projFilter);
  const open = items.filter((i) => !i.done && matches(i)).sort((a, b) => (!!a.starred !== !!b.starred ? (a.starred ? -1 : 1) : b.createdAt - a.createdAt));
  const done = items.filter((i) => i.done && matches(i)).sort((a, b) => (b.doneAt || b.createdAt) - (a.doneAt || a.createdAt));
  const chosen = cats.find((c) => c.id === UI.projChosen) || cats.find((c) => c.id === UI.projFilter) || cats[0] || null;
  const chip = (label, n, color, on, v) => `<button class="chip${on ? ' on' : ''}" style="--c:var(--c-${color})" data-a="projFilter" data-v="${v}">${esc(n > 0 ? `${label} ${n}` : label)}</button>`;
  const totalOpen = items.filter((i) => !i.done).length;
  let html = `<div class="chips">${chip('Alle', totalOpen, 'blue', UI.projFilter === 'all', 'all')}${cats.map((c) => chip(c.name, openCount(p.id, c.id), c.color, UI.projFilter === c.id, c.id)).join('')}` +
    `${openCount(p.id, null) ? chip('Ohne Reiter', openCount(p.id, null), 'gray', UI.projFilter === 'loose', 'loose') : ''}<button class="chip" data-a="newCat" data-id="${p.id}">＋</button></div>`;
  const picker = `<button type="button" class="pickbtn" data-a="pickCat" data-id="${p.id}">${icoEl(chosen ? chosen.icon : 'tray', chosen ? chosen.color : 'gray', false, true)}</button>`;
  html += grp(capture({ ph: `Neu: ${chosen ? chosen.name : 'Eintrag'} …`, submit: 'addPrItem', id: p.id, x: chosen ? chosen.id : '', pre: picker }),
    { f: 'Links den Reiter wählen, dann einfach tippen. Reiter bearbeitest du im Menü ⋯ unter „Reiter verwalten“.' });
  const row = (i) => {
    const c = i.catId ? get('cats', i.catId) : null;
    const color = i.done ? 'gray' : (c ? c.color : 'gray');
    return sw({ id: i.id, del: 'delPrItem', fn: 'donePrItem', fnl: i.done ? 'Wieder öffnen' : 'Erledigt', fnc: i.done ? 'gray' : 'green' },
      `<button class="row" style="align-items:flex-start" data-a="editPrItem" data-id="${i.id}">${icoEl(c ? c.icon : 'tray', color, false, true)}<span class="grow"><div class="t${i.done ? ' done-t' : ''}" style="-webkit-line-clamp:4;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden">${esc(i.text)}</div><div class="s">${esc(c ? c.name : 'Ohne Reiter')} · ${fmtRel(i.createdAt)}</div></span>${i.starred && !i.done ? `<span class="star">${ICON.star}</span>` : ''}</button>`);
  };
  const ft = UI.projFilter === 'all' ? 'Offen' : UI.projFilter === 'loose' ? 'Offen · Ohne Reiter' : `Offen · ${get('cats', UI.projFilter)?.name || ''}`;
  html += grp(open.length ? open.map(row).join('') : '<div class="row empty">Nichts offen.</div>', { h: esc(ft) });
  if (done.length) html += grp(done.map(row).join(''), { h: `Erledigt (${done.length})` });
  return { title: p.name, right: navBtn(ICON.more, 'projectMenu', { id: p.id }), body: html };
};

// ---------- Reise
VIEWS.trip = (rt) => {
  const t = get('trips', rt.id);
  if (!t) return null;
  const packs = S.pack.filter((x) => x.tripId === t.id);
  const tasks = S.ttasks.filter((x) => x.tripId === t.id);
  const st = tripStatus(t);
  const prog = (label, d, n, color) => `<div class="prog"><div class="lr"><span>${label}</span><b>${n ? `${d} von ${n}` : '–'}</b></div><div class="bar" style="--c:var(--c-${color})"><i style="width:${n ? d / n * 100 : 0}%"></i></div></div>`;
  let html = grp(`<div style="padding:14px 16px"><div style="display:flex;align-items:flex-start;gap:10px"><div style="flex:1;min-width:0"><div style="font-size:22px;font-weight:700;overflow-wrap:anywhere">${esc(t.name)}</div><div class="s" style="color:var(--sub);font-size:15px">${esc(tripRange(t) || 'Noch kein Datum')}</div></div>${st ? `<span class="status">${st}</span>` : ''}</div>` +
    prog('Gepackt', packs.filter((x) => x.packed).length, packs.length, 'teal') + prog('Erledigt', tasks.filter((x) => x.done).length, tasks.length, 'orange') + '</div>');
  html += seg([['pack', 'Packliste'], ['todo', 'To-do'], ['booking', 'Buchungen'], ['notes', 'Notizen']], UI.tripTab, 'tripTab');
  if (UI.tripTab === 'pack') {
    html += grp(capture({ ph: 'Was muss mit?', submit: 'addPack', id: t.id, icon: '🎒' }),
      { f: 'Eintrag schreiben, auf den Pfeil tippen und die Kategorie bestätigen. Antippen eines Eintrags hakt ihn ab.' });
    for (const c of PACK) {
      const list = packs.filter((x) => x.cat === c.k).sort((a, b) => (a.packed !== b.packed ? (a.packed ? 1 : -1) : a.createdAt - b.createdAt));
      if (list.length) html += grp(list.map((x) => sw({ id: x.id, del: 'delPack' }, `<button class="row" data-a="togglePack" data-id="${x.id}">${ck(x.packed, 'teal')}<span class="grow t${x.packed ? ' done-t' : ''}">${esc(x.text)}</span></button>`)).join(''), { h: `${emo(c.icon)} ${c.label}`, hc: true });
    }
    html += grp(`<button class="row link" data-a="templates" data-id="${t.id}">✨ Vorlage hinzufügen oder bearbeiten</button>` +
      (packs.some((x) => x.packed) ? `<button class="row link" data-a="unpackAll" data-id="${t.id}">↺ Alles abwählen</button>` : ''),
    { f: 'Vorlagen ergänzen nur, was noch fehlt. Du kannst sie dort auch bearbeiten und eigene anlegen.' });
  } else if (UI.tripTab === 'todo') {
    const td = today();
    const open = tasks.filter((x) => !x.done).sort((a, b) => byDue(a, b) || a.createdAt - b.createdAt);
    const done = tasks.filter((x) => x.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    const row = (x) => sw({ id: x.id, del: 'delTTask' }, `<div class="row"><button data-a="toggleTTask" data-id="${x.id}">${ck(x.done, 'green')}</button><div class="grow" data-a="editTTask" data-id="${x.id}" style="cursor:pointer"><div class="t${x.done ? ' done-t' : ''}">${esc(x.text)}</div>${x.due ? `<div class="s${!x.done && x.due < td ? ' red' : ''}">📅 ${fmtDay(x.due)}</div>` : ''}</div></div>`);
    html += grp(capture({ ph: 'Was ist noch zu erledigen?', submit: 'addTTask', id: t.id, pre: `<button type="button" class="pickbtn" data-a="taskSuggest" data-id="${t.id}">${icoEl('lightbulb.fill', 'orange', false, true)}</button>` }),
      { f: 'Die Glühbirne bietet typische Aufgaben an. Antippen eines Eintrags legt eine Frist fest.' });
    html += grp(open.length ? open.map(row).join('') : '<div class="row empty">Nichts mehr zu tun.</div>', { h: 'Offen' });
    if (done.length) html += `<section class="grp"><details class="list"><summary>Erledigt (${done.length})</summary>${done.map(row).join('')}</details></section>`;
  } else if (UI.tripTab === 'booking') {
    const list = S.bookings.filter((x) => x.tripId === t.id).sort((a, b) => byDue(a, b, 'date') || cmp(a.time || '', b.time || '') || a.createdAt - b.createdAt);
    html += grp((list.length ? '' : '<div class="row empty">Noch keine Buchungen. Speichere Flüge, Unterkünfte und Tickets mit Link und Buchungsnummer.</div>') +
      list.map((b) => {
        const k = bookKind(b.kind);
        const sub = [b.date ? fmtDay(b.date) + (b.time ? `, ${b.time}` : '') : '', b.code ? `Nr. ${b.code}` : ''].filter(Boolean).join(' · ') || k.label;
        const url = bookingUrl(b);
        return sw({ id: b.id, del: 'delBooking' }, `<div class="row"><div class="grow" style="display:flex;align-items:center;gap:12px;cursor:pointer" data-a="editBooking" data-id="${b.id}">${icoEl(k.icon, k.color)}<span class="grow"><div class="t">${esc(b.title)}</div><div class="s">${esc(sub)}</div></span></div>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="Link öffnen">${ICON.open}</a>` : ''}</div>`);
      }).join('') + `<button class="row link" data-a="newBooking" data-id="${t.id}">＋ Buchung hinzufügen</button>`);
  } else {
    html += grp(`<textarea class="tarea grow" style="min-height:240px" placeholder="Notizen zur Reise: Adressen, Restaurants, Ideen …" data-in="tripNotes" data-id="${t.id}">${esc(t.notes || '')}</textarea>`);
  }
  return { title: t.name, right: navBtn(ICON.more, 'tripMenu', { id: t.id }), body: html };
};
function bookingUrl(b) {
  const u = trim(b.url);
  if (!u) return null;
  const full = u.includes('://') ? u : 'https://' + u;
  return /^https?:\/\//i.test(full) ? full : null;
}

// ---------- Einstellungen
VIEWS.settings = () => {
  const st = S.settings;
  let html = grp(seg([['dark', 'Dunkel'], ['light', 'Hell'], ['auto', 'Automatisch']], st.theme, 'setTheme'), { h: 'Darstellung' });
  html += grp(`<div class="frow"><span class="lab" style="width:auto;flex:1;color:var(--text);font-size:17px">Erledigte Schnellnotizen</span><select class="sel" style="width:auto;text-align:right;padding-right:16px" data-ch="archiveDays">${[[30, '30 Tage'], [90, '90 Tage'], [365, '1 Jahr'], [0, 'Nie löschen']].map(([v, l]) => `<option value="${v}"${v === st.archiveDays ? ' selected' : ''}>${l}</option>`).join('')}</select></div>`,
    { h: 'Archiv', f: 'So lange bleiben archivierte Schnellnotizen unter „Alle Notizen“, danach werden sie gelöscht.' });
  html += grp('<button class="row link" data-a="exportBackup">Backup exportieren</button><button class="row link" data-a="importBackup">Backup einspielen …</button>',
    { h: 'Backup', f: 'Deine Daten liegen nur auf diesem Gerät, in dieser App. Sichere sie ab und zu als Datei (z. B. in iCloud Drive). Beim Einspielen werden die aktuellen Daten ersetzt.' });
  html += grp('<button class="row danger" data-a="wipe">Alle Einträge löschen</button>',
    { h: 'Daten', f: 'Löscht alle Personen, Orte, Notizen, Tracker, Projekte, Reisen und Aufgaben. Die Themen selbst und deine Schnellnotizen bleiben.' });
  html += grp(`<button class="row link" data-a="guide">📲 Auf dem iPhone installieren</button><div class="row"><span class="grow">Version</span><span class="v">${APP_VERSION}${isStandalone() ? ' · installiert' : ''}</span></div>`, { h: 'App' });
  return { title: 'Einstellungen', large: true, body: html };
};

// ---------------------------------------------------------------- Sheets (Bottom-Sheets)
const SHEETS = {};
function openSheet(k, params = {}) { UI.sheets.push({ k, ...params, d: params.d || {} }); render(); }
function closeSheet() {
  const s = UI.sheets.pop();
  if (s && SHEETS[s.k]?.onClose) SHEETS[s.k].onClose(s);
  commit();
}

SHEETS.newTopic = {
  view: (s) => ({
    title: 'Neues Thema', left: ['Abbrechen', 'closeSheet'], right: ['Anlegen', 'createTopic'],
    body: grp(`<input class="field" placeholder="${esc(TT[s.d.type || 'note'].def)}" value="${esc(s.d.name || '')}" data-in="d" data-f="name">`, { h: 'Name' }) +
      grp(TT_ORDER.map((k) => `<button class="row" style="align-items:flex-start" data-a="d" data-f="type" data-v="${k}" data-render="1"><span class="ico solid" style="--c:var(--c-${TT[k].color});border-radius:9px">${emo(TT[k].icon)}</span><span class="grow"><div class="t" style="font-weight:600">${TT[k].label}</div><div class="s">${TT[k].summary}</div></span>${ck((s.d.type || 'note') === k, 'blue')}</button>`).join(''), { h: 'Art' }),
  }),
};

SHEETS.move = {
  view: (s) => {
    const q = get('quick', s.id);
    if (!q) return null;
    const topics = S.topics.filter((t) => {
      switch (t.type) {
        case 'person': return S.people.some((x) => x.topicId === t.id);
        case 'place': return S.places.some((x) => x.topicId === t.id);
        case 'project': return S.projects.some((x) => x.topicId === t.id);
        case 'travel': return S.trips.some((x) => x.topicId === t.id);
        case 'note': case 'todo': return true;
        default: return false;
      }
    }).sort(byName);
    let html = grp(`<div class="row"><span class="t" style="-webkit-line-clamp:3;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden">${esc(q.text)}</span></div>`);
    for (const t of topics) {
      let rows = '';
      const b = (a, id, label, icon) => `<button class="row" data-a="${a}" data-id="${id}">${icon}<span class="grow">${esc(label)}</span></button>`;
      if (t.type === 'person') rows = S.people.filter((x) => x.topicId === t.id).sort(byName).map((p) => `<button class="row" data-a="moveToPerson" data-id="${p.id}">${avatar(p, 30)}<span class="grow">${esc(p.name)}</span></button>`).join('');
      if (t.type === 'place') rows = S.places.filter((x) => x.topicId === t.id).sort(byName).map((p) => b('moveToPlace', p.id, p.name, emo(placeIcon(p)))).join('');
      if (t.type === 'project') rows = S.projects.filter((x) => x.topicId === t.id).sort(byName).map((p) => b('moveToProject', p.id, p.name, '💡')).join('');
      if (t.type === 'travel') rows = S.trips.filter((x) => x.topicId === t.id).sort(byName).map((p) => b('moveToTrip', p.id, p.name, '✈️')).join('');
      if (t.type === 'note') rows = b('moveToNewNote', t.id, 'Neue Notiz', '➕') + S.notes.filter((x) => x.topicId === t.id).sort((a, c) => c.updatedAt - a.updatedAt).map((n) => b('moveToNote', n.id, noteListTitle(n), '📝')).join('');
      if (t.type === 'todo') rows = b('moveToTodo', t.id, 'Als Aufgabe hinzufügen', '✅');
      html += grp(rows, { h: esc(t.name) });
    }
    html += grp('<button class="row" data-a="archiveQuick">🗄️ Nur archivieren</button>');
    return { title: 'Zuordnen', left: ['Abbrechen', 'closeSheet'], body: html };
  },
};

SHEETS.todo = {
  view: (s) => {
    const d = s.d;
    return {
      title: s.id ? 'Aufgabe' : 'Neue Aufgabe', left: ['Abbrechen', 'closeSheet'], right: ['Sichern', 'saveTodo'],
      body: grp(`<textarea class="tarea grow" rows="1" placeholder="Was ist zu tun?" data-in="d" data-f="text" data-autofocus="${s.id ? '' : '1'}">${esc(d.text)}</textarea><textarea class="tarea grow" rows="1" placeholder="Notiz (optional)" data-in="d" data-f="note">${esc(d.note)}</textarea>`) +
        grp(tgl('Fälligkeit', d.hasDue, 'dck', { f: 'hasDue' }) +
          (d.hasDue ? `<div class="frow"><span class="lab" style="flex:1;color:var(--text);font-size:17px">Bis</span><input type="date" class="field" style="width:auto" value="${esc(d.due)}" data-ch="d" data-f="due"></div><div class="qbtns"><button data-a="todoQuick" data-v="0">Heute</button><button data-a="todoQuick" data-v="1">Morgen</button><button data-a="todoQuick" data-v="7">In 1 Woche</button></div>` : '') +
          tgl('Wichtig', d.starred, 'dck', { f: 'starred' }) + (s.id ? tgl('Erledigt', d.done, 'dck', { f: 'done' }) : '')) +
        (s.id ? grp(`<button class="row danger" data-a="delTodoSheet" data-id="${s.id}">Aufgabe löschen</button>`) : ''),
    };
  },
};

SHEETS.group = {
  view: (s) => {
    const d = s.d;
    return {
      title: s.id ? 'Gruppe bearbeiten' : 'Neue Gruppe', left: ['Abbrechen', 'closeSheet'], right: ['Sichern', 'saveGroup'],
      body: grp(`<div class="frow" style="padding-left:16px;gap:14px"><span id="gs-prev" class="ico solid" style="--c:var(--c-${d.color});width:44px;height:44px;font-size:22px">${emo(d.icon)}</span><input class="field" style="padding-left:0" placeholder="z. B. Familie, Freunde, Arbeit" value="${esc(d.name)}" data-in="groupName" data-autofocus="${s.id ? '' : '1'}"></div>`) +
        grp(colorGrid(d.color, 'd', { f: 'color', render: 1 }), { h: 'Farbe' }) +
        grp(iconGrid(GROUP_ICONS, d.icon, d.color, 'groupIcon'), { h: 'Symbol' }) +
        (s.id ? grp(`<button class="row danger" data-a="delGroup" data-id="${s.id}">Gruppe löschen</button>`, { f: 'Die Personen bleiben erhalten und stehen danach unter „Ohne Gruppe“.' }) : ''),
    };
  },
};

SHEETS.members = {
  view: (s) => {
    const g = get('groups', s.id);
    if (!g) return null;
    const people = S.people.filter((p) => p.topicId === g.topicId && personMatches(p, UI.groupSearch)).sort(byName);
    return {
      title: `Mitglieder: ${g.name}`, right: ['Fertig', 'closeSheet'],
      body: grp(`<input class="field" type="search" placeholder="🔍 Personen suchen" value="${esc(UI.groupSearch)}" data-in="groupSearch" data-keep="groupSearch" autocomplete="off">`) +
        grp(people.length ? people.map((p) => {
          const others = sortedGroups(g.topicId).filter((o) => o.id !== g.id && inGroup(p, o.id));
          return `<button class="row" data-a="togglePersonGroup" data-id="${p.id}" data-x="${g.id}">${avatar(p, 32)}<span class="grow"><div class="t">${esc(p.name)}</div>${others.length ? `<div class="s">Auch in ${esc(others.map((o) => o.name).join(', '))}</div>` : ''}</span>${ck(inGroup(p, g.id), g.color)}</button>`;
        }).join('') : `<div class="row empty">${UI.groupSearch ? 'Keine Person gefunden.' : 'Noch keine Personen angelegt.'}</div>`),
    };
  },
};

SHEETS.placeStyle = {
  view: (s) => {
    const p = get('places', s.id);
    if (!p) return null;
    return {
      title: 'Ort anpassen', right: ['Fertig', 'closeSheet'],
      body: grp(`<input class="field" value="${esc(p.name)}" placeholder="Name" data-in="placeName" data-id="${p.id}">`, { h: 'Name' }) +
        grp(colorGrid(placeColor(p), 'placeColor', { id: p.id }), { h: 'Farbe' }) +
        grp(iconGrid(PLACE_ICONS, placeIcon(p), placeColor(p), 'placeIcon', { id: p.id }), { h: 'Symbol' }),
    };
  },
  onClose: (s) => { const p = get('places', s.id); if (p && !trim(p.name)) p.name = 'Ort'; },
};

SHEETS.newTracker = {
  view: (s) => {
    const d = s.d;
    const debt = d.kind === 'debt';
    return {
      title: 'Neuer Tracker', left: ['Abbrechen', 'closeSheet'], right: ['Anlegen', 'createTracker'],
      body: grp(`<input class="field" placeholder="${debt ? 'z. B. Trade Republic' : 'z. B. Casino, Alkohol, Fast Food'}" value="${esc(d.name)}" data-in="d" data-f="name" data-autofocus="1">`) +
        seg([['ledger', 'Verlauf'], ['debt', 'Rückzahlung']], d.kind, 'd', { f: 'kind', render: 1 }) +
        `<div class="grp-f" style="margin:-6px 16px 18px">${debt ? 'Ein offener Betrag, den du in Teilbeträgen zurückzahlst.' : 'Einnahmen und Ausgaben festhalten, mit Summe pro Jahr.'}</div>` +
        (debt ? grp(`<input class="field" inputmode="decimal" placeholder="0,00 €" value="${esc(d.amount)}" data-in="d" data-f="amount">`, { h: 'Offener Betrag' }) : ''),
    };
  },
};

SHEETS.entry = {
  view: (s) => {
    const t = get('trackers', s.tracker);
    if (!t) return null;
    const d = s.d;
    const opts = t.kind === 'debt' ? ['Zurückgezahlt', 'Weitere Entnahme'] : ['Ausgabe', 'Einnahme'];
    return {
      title: s.id ? 'Buchung' : 'Neue Buchung', left: ['Abbrechen', 'closeSheet'], right: ['Sichern', 'saveEntry'],
      body: seg([[1, opts[0]], [0, opts[1]]], d.out ? 1 : 0, 'entryOut') +
        grp(`<input class="field" inputmode="decimal" placeholder="Betrag in €" value="${esc(d.amount)}" data-in="d" data-f="amount" data-autofocus="${s.id ? '' : '1'}"><input class="field" placeholder="Notiz (optional)" value="${esc(d.note)}" data-in="d" data-f="note"><div class="frow"><span class="lab" style="flex:1;color:var(--text);font-size:17px">Datum</span><input type="date" class="field" style="width:auto" value="${esc(d.date)}" data-ch="d" data-f="date"></div>`) +
        (s.id ? grp(`<button class="row danger" data-a="delEntrySheet" data-id="${s.id}">Buchung löschen</button>`) : ''),
    };
  },
};

SHEETS.prItem = {
  view: (s) => {
    const i = get('pritems', s.id);
    if (!i) return null;
    const cats = sortedCats(i.projectId);
    return {
      title: get('cats', i.catId)?.name || 'Eintrag', right: ['Fertig', 'closeSheet'],
      body: grp(`<textarea class="tarea grow" rows="3" placeholder="Beschreibung" data-in="prText" data-id="${i.id}">${esc(i.text)}</textarea>`) +
        grp(`<div class="frow"><span class="lab" style="flex:1;color:var(--text);font-size:17px">Reiter</span><select class="sel" style="width:auto;text-align:right;padding-right:16px" data-ch="prCat" data-id="${i.id}"><option value="">Ohne Reiter</option>${cats.map((c) => `<option value="${c.id}"${c.id === i.catId ? ' selected' : ''}>${emo(c.icon)} ${esc(c.name)}</option>`).join('')}</select></div>` +
          tgl('Wichtig', i.starred, 'prFlag', { id: i.id, f: 'starred' }) + tgl('Erledigt', i.done, 'prFlag', { id: i.id, f: 'done' })) +
        grp(`<div class="row muted" style="font-size:13px">Angelegt: ${fmtDateTime(i.createdAt)}</div>`) +
        grp(`<button class="row danger" data-a="delPrItemSheet" data-id="${i.id}">Eintrag löschen</button>`),
    };
  },
  onClose: (s) => { const i = get('pritems', s.id); if (i && !trim(i.text)) rm('pritems', (x) => x.id === i.id); },
};

SHEETS.cat = {
  view: (s) => {
    const d = s.d;
    return {
      title: s.id ? 'Reiter bearbeiten' : 'Neuer Reiter', left: ['Abbrechen', 'closeSheet'], right: ['Sichern', 'saveCat'],
      body: grp(`<div class="frow" style="gap:12px">${icoEl(d.icon, d.color)}<input class="field" style="padding-left:0" placeholder="Name des Reiters" value="${esc(d.name)}" data-in="d" data-f="name" data-autofocus="${s.id ? '' : '1'}"></div>`) +
        grp(colorGrid(d.color, 'd', { f: 'color', render: 1 }), { h: 'Farbe' }) +
        grp(iconGrid(CAT_ICONS, d.icon, d.color, 'd', { f: 'icon', render: 1 }), { h: 'Symbol' }) +
        (s.id ? grp(`<button class="row danger" data-a="delCatAsk" data-id="${s.id}">Reiter löschen</button>`, { f: 'Die Einträge bleiben erhalten und stehen dann unter „Ohne Reiter“.' }) : ''),
    };
  },
};

SHEETS.cats = {
  view: (s) => {
    const cats = sortedCats(s.id);
    return {
      title: 'Reiter', right: ['Fertig', 'closeSheet'],
      body: grp(cats.map((c, i) => sw({ id: c.id, del: 'delCat' }, `<div class="row">${icoEl(c.icon, c.color, false, true)}<span class="grow tap" style="cursor:pointer" data-a="editCat" data-id="${c.id}">${esc(c.name)}</span><span class="v">${S.pritems.filter((x) => x.catId === c.id).length}</span><button class="nb" style="height:32px;padding:0 6px" data-a="moveCat" data-id="${c.id}" data-v="-1"${i === 0 ? ' disabled style="opacity:.3"' : ''}>▲</button><button class="nb" style="height:32px;padding:0 6px" data-a="moveCat" data-id="${c.id}" data-v="1"${i === cats.length - 1 ? ' disabled style="opacity:.3"' : ''}>▼</button></div>`)).join('') +
        `<button class="row link" data-a="newCat" data-id="${s.id}">＋ Neuer Reiter</button>`,
      { f: 'Pfeile ändern die Reihenfolge, nach rechts wischen löscht einen Reiter. Seine Einträge bleiben erhalten.' }),
    };
  },
};

SHEETS.tripEdit = {
  view: (s) => {
    const t = get('trips', s.id);
    if (!t) return null;
    return {
      title: 'Reisedaten', right: ['Fertig', 'closeSheet'],
      body: grp(`<input class="field" placeholder="z. B. Lissabon" value="${esc(t.name)}" data-in="tripName" data-id="${t.id}" data-autofocus="${s.fresh ? '1' : ''}">`, { h: 'Reiseziel' }) +
        grp(tgl('Reisedaten festlegen', !!t.start, 'tripDates', { id: t.id }) +
          (t.start ? `<div class="frow"><span class="lab" style="flex:1;color:var(--text);font-size:17px">Hinreise</span><input type="date" class="field" style="width:auto" value="${t.start}" data-ch="tripStart" data-id="${t.id}"></div><div class="frow"><span class="lab" style="flex:1;color:var(--text);font-size:17px">Rückreise</span><input type="date" class="field" style="width:auto" min="${t.start}" value="${t.end || t.start}" data-ch="tripEnd" data-id="${t.id}"></div>` : ''),
        { f: 'Mit Datum zeigt die Reise einen Countdown an.' }),
    };
  },
  onClose: (s) => { const t = get('trips', s.id); if (t && !trim(t.name)) t.name = 'Neue Reise'; },
};

SHEETS.ttask = {
  view: (s) => {
    const x = get('ttasks', s.id);
    if (!x) return null;
    return {
      title: 'Aufgabe', right: ['Fertig', 'closeSheet'],
      body: grp(`<textarea class="tarea grow" rows="1" placeholder="Aufgabe" data-in="ttText" data-id="${x.id}">${esc(x.text)}</textarea>`) +
        grp(tgl('Frist festlegen', !!x.due, 'ttDue', { id: x.id }) +
          (x.due ? `<div class="frow"><span class="lab" style="flex:1;color:var(--text);font-size:17px">Bis</span><input type="date" class="field" style="width:auto" value="${x.due}" data-ch="ttDate" data-id="${x.id}"></div>` : '')),
    };
  },
  onClose: (s) => { const x = get('ttasks', s.id); if (x && !trim(x.text)) rm('ttasks', (y) => y.id === x.id); },
};

SHEETS.booking = {
  view: (s) => {
    const d = s.d;
    return {
      title: s.id ? 'Buchung' : 'Neue Buchung', left: ['Abbrechen', 'closeSheet'], right: ['Sichern', 'saveBooking'],
      body: grp(`<div class="frow"><span class="lab" style="flex:1;color:var(--text);font-size:17px">Art</span><select class="sel" style="width:auto;text-align:right;padding-right:16px" data-ch="d" data-f="kind">${BOOK.map((b) => `<option value="${b.k}"${b.k === d.kind ? ' selected' : ''}>${emo(b.icon)} ${b.label}</option>`).join('')}</select></div><input class="field" placeholder="Titel, z. B. Hinflug LH 1234" value="${esc(d.title)}" data-in="d" data-f="title" data-autofocus="${s.id ? '' : '1'}">`) +
        grp(`<input class="field" type="url" inputmode="url" autocapitalize="off" autocorrect="off" placeholder="Link zur Buchung" value="${esc(d.url)}" data-in="d" data-f="url"><input class="field" autocapitalize="characters" autocorrect="off" placeholder="Buchungsnummer" value="${esc(d.code)}" data-in="d" data-f="code">`,
          { f: 'Den Link kannst du aus der Buchungsmail kopieren. Das Symbol rechts in der Liste öffnet ihn später mit einem Tipp.' }) +
        grp(tgl('Datum', d.hasDate, 'dck', { f: 'hasDate' }) +
          (d.hasDate ? `<div class="frow"><span class="lab" style="flex:1;color:var(--text);font-size:17px">Am</span><input type="date" class="field" style="width:auto" value="${esc(d.date)}" data-ch="d" data-f="date"></div>` + tgl('Uhrzeit', d.hasTime, 'dck', { f: 'hasTime' }) +
            (d.hasTime ? `<div class="frow"><span class="lab" style="flex:1;color:var(--text);font-size:17px">Uhrzeit</span><input type="time" class="field" style="width:auto" value="${esc(d.time)}" data-ch="d" data-f="time"></div>` : '') : '') +
          `<textarea class="tarea grow" rows="1" placeholder="Notiz (optional)" data-in="d" data-f="note">${esc(d.note)}</textarea>`) +
        (s.id && trim(d.code) ? grp(`<button class="row link" data-a="copyCode">Buchungsnummer kopieren</button>`) : '') +
        (s.id ? grp(`<button class="row danger" data-a="delBookingSheet" data-id="${s.id}">Buchung löschen</button>`) : ''),
    };
  },
};

SHEETS.packCat = {
  view: (s) => {
    const sug = suggestPack(s.text);
    const others = PACK.filter((c) => c.k !== sug);
    return {
      title: 'Kategorie', left: ['Abbrechen', 'closeSheet'],
      body: `<div class="cen" style="margin:4px 0 2px">Kategorie für</div><div style="text-align:center;font-weight:600;font-size:18px;margin-bottom:16px;overflow-wrap:anywhere">„${esc(s.text)}“</div>` +
        (sug ? `<button class="btn-big" style="background:linear-gradient(135deg,var(--c-teal),#008c99);text-align:left;display:flex;align-items:center;gap:12px;margin-bottom:14px" data-a="pickPack" data-v="${sug}"><span style="font-size:24px">${emo(packCat(sug).icon)}</span><span style="flex:1">${packCat(sug).label}<small style="display:block;font-weight:500;opacity:.85;font-size:13px">✨ Vorschlag</small></span><span style="font-size:22px">➜</span></button>` : '') +
        grp(others.map((c) => `<button class="row" data-a="pickPack" data-v="${c.k}"><span style="width:24px;text-align:center">${emo(c.icon)}</span><span class="grow">${c.label}</span></button>`).join('')),
    };
  },
};

SHEETS.templates = {
  view: (s) => {
    const trip = get('trips', s.id);
    if (!trip) return null;
    const list = [...S.templates].sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
    const packs = S.pack.filter((x) => x.tripId === trip.id);
    return {
      title: 'Vorlagen', right: ['Fertig', 'closeSheet'],
      body: grp((list.length ? '' : '<div class="row empty">Noch keine Vorlagen.</div>') + list.map((t) => sw({ id: t.id, del: 'delTemplate' },
        `<div class="row"><div class="grow" style="display:flex;align-items:center;gap:12px;cursor:pointer" data-a="applyTemplate" data-id="${t.id}">${icoEl('sparkles', 'teal', false, true)}<span class="grow"><div class="t">${esc(t.name)}</div><div class="s">${plural(t.items.length, 'Eintrag', 'Einträge')}</div></span></div><button class="nb" data-a="editTemplate" data-id="${t.id}" aria-label="Vorlage bearbeiten">✏️</button></div>`)).join(''),
      { h: 'Tippen = zur Packliste hinzufügen' }) +
        grp('<button class="row link" data-a="newTemplate">＋ Neue Vorlage</button>' +
          (packs.length ? '<button class="row link" data-a="templateFromTrip">⤓ Aktuelle Packliste als Vorlage speichern</button>' : '') +
          '<button class="row link" data-a="restoreTemplates">↺ Standardvorlagen wiederherstellen</button>',
        { f: 'Beim Hinzufügen kommen nur Einträge dazu, die in der Packliste noch fehlen.' }),
    };
  },
};

SHEETS.template = {
  view: (s) => {
    const t = get('templates', s.id);
    if (!t) return null;
    return {
      title: 'Vorlage', right: ['Fertig', 'closeSheet'],
      body: grp(`<input class="field" placeholder="Name der Vorlage" value="${esc(t.name)}" data-in="tplName" data-id="${t.id}">`, { h: 'Name' }) +
        grp(t.items.map((it, i) => sw({ id: it.id, del: 'delTplItem', x: t.id }, `<div class="frow" style="gap:6px"><select class="sel" style="width:52px;font-size:20px" data-ch="tplCat" data-id="${t.id}" data-x="${it.id}" aria-label="Kategorie">${PACK.map((c) => `<option value="${c.k}"${c.k === it.cat ? ' selected' : ''}>${emo(c.icon)} ${c.label}</option>`).join('')}</select><input class="field" style="padding-left:0" placeholder="Eintrag" value="${esc(it.text)}" data-in="tplText" data-id="${t.id}" data-x="${it.id}" data-tpl="${i}"><button class="xbtn" data-a="delTplItem" data-id="${it.id}" data-x="${t.id}">✕</button></div>`)).join('') +
          `<button class="row link" data-a="addTplItem" data-id="${t.id}">＋ Eintrag hinzufügen</button>`,
        { h: `Einträge (${t.items.length})`, f: 'Nach rechts wischen oder ✕ löscht einen Eintrag. Das Symbol links wechselt die Kategorie.' }) +
        grp(`<button class="row danger" data-a="delTemplateAsk" data-id="${t.id}">Vorlage löschen</button>`),
    };
  },
  onClose: (s) => {
    const t = get('templates', s.id);
    if (!t) return;
    t.items = t.items.filter((i) => trim(i.text));
    if (!trim(t.name)) t.name = 'Vorlage';
  },
};

SHEETS.guide = {
  view: () => {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /Android/.test(ua);
    const otherIOSBrowser = ios && /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    let steps;
    if (android) {
      steps = [
        'Öffne diese Seite in <b>Chrome</b>.',
        'Tippe oben rechts auf das Menü <span class="kbd">⋮</span>.',
        'Wähle <span class="kbd">App installieren</span> oder <span class="kbd">Zum Startbildschirm hinzufügen</span>.',
        'Bestätige mit <span class="kbd">Installieren</span>. Schummler liegt jetzt auf deinem Startbildschirm.',
      ];
    } else {
      steps = [
        `Öffne diese Seite in <b>Safari</b>${otherIOSBrowser ? ' <small>(du bist gerade in einem anderen Browser: Adresse kopieren und in Safari einfügen)</small>' : ''}.`,
        `Tippe auf <span class="kbd">${ICON.share} Teilen</span>. <small>Bei neuerem iOS steckt „Teilen“ hinter dem Knopf <span class="kbd">${ICON.dots}</span> unten rechts neben der Adresse.</small>`,
        `Scrolle nach unten und tippe auf <span class="kbd">${ICON.addsq} Zum Home-Bildschirm</span>. <small>Falls du es nicht siehst: zuerst auf „Mehr“ tippen.</small>`,
        'Lass <span class="kbd">Als Web-App öffnen</span> eingeschaltet und tippe oben rechts auf <span class="kbd">Hinzufügen</span>.',
        'Fertig! Ab jetzt startest du Schummler mit dem Symbol auf deinem Home-Bildschirm, im Vollbild und auch ohne Internet.',
      ];
    }
    return {
      title: '', right: ['Schließen', 'closeGuide'],
      body: `<div class="guide"><div class="guide-top"><img src="icons/icon-180.png" alt=""><h2>Schummler aufs ${android ? 'Handy' : 'iPhone'} holen</h2><p>Einmal installieren, dann funktioniert es wie eine normale App.</p></div>` +
        `<div class="list">${steps.map((t, i) => `<div class="step"><span class="step-n">${i + 1}</span><p>${t}</p></div>`).join('')}</div>` +
        `<div class="note-box">🔒 <b>Deine Daten bleiben nur auf deinem Handy.</b> Niemand sonst sieht sie, auch nicht der, der dir den Link geschickt hat. Wichtig: ${android ? 'Browser und installierte App' : 'Safari und die installierte App'} speichern getrennt. Leg also erst los, nachdem du Schummler vom Home-Bildschirm geöffnet hast.</div>` +
        `<button class="btn-big" data-a="closeGuide">Verstanden</button>${ios || android ? '' : '<div class="grp-f" style="text-align:center;margin-top:12px">Du bist gerade am Computer. Öffne diese Adresse auf deinem iPhone in Safari.</div>'}</div>`,
    };
  },
};

// ---------------------------------------------------------------- Dialoge
function dlg(o) { UI.dlg = o; renderOverlay(); setTimeout(() => $('#dlg-in')?.focus(), 30); }
function menu(title, items, msg = '') { dlg({ type: 'as', title, msg, items }); }
function confirmDel(title, msg, label, run) { menu(title, [{ label, red: true, run }], msg); }
function promptText(title, { ph = '', value = '', ok = 'Hinzufügen', msg = '' } = {}, run) {
  dlg({ type: 'alert', title, msg, input: { ph, value }, items: [{ label: 'Abbrechen', cancel: true }, { label: ok, bold: true, run: () => { const v = trim($('#dlg-in').value); if (v) run(v); } }] });
}
function info(title, msg) { dlg({ type: 'alert', title, msg, items: [{ label: 'OK', bold: true }] }); }
function toast(text) {
  UI.toast = text;
  renderOverlay();
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { UI.toast = null; renderOverlay(); }, 2200);
}

// ---------------------------------------------------------------- Rendern
const $app = $('#app');
const $ov = $('#overlay');
let renderCount = 0;
function render() {
  renderCount++;
  const rt = route();
  let v = null;
  try { v = (VIEWS[rt.r] || VIEWS.home)(rt); } catch (err) { console.error(err); }
  if (!v) {
    // Eintrag gibt es nicht (mehr): kurz warten (vielleicht läuft gerade „Zurück“), sonst zur Startseite
    clearTimeout(render.t);
    render.t = setTimeout(() => {
      const r = route();
      let ok = null;
      try { ok = (VIEWS[r.r] || VIEWS.home)(r); } catch (e) { /* */ }
      if (!ok) { history.replaceState({ d: 0 }, '', '#/'); currentHash = location.hash; render(); }
    }, 120);
    $app.innerHTML = '';
    renderOverlay();
    return;
  }
  const keep = captureFocus();
  const isHome = !VIEWS[rt.r] || rt.r === 'home';
  const left = v.left ?? (isHome ? '' : `<button class="nb" data-a="back">${ICON.back}<span>Zurück</span></button>`);
  $app.innerHTML = `<header class="nav"><div class="nav-bar"><div class="nav-l">${left}</div><div class="nav-t">${v.large ? '' : esc(v.title || '')}</div><div class="nav-r">${v.right || ''}</div></div></header>` +
    `<main class="page">${v.large ? `<h1 class="lg-t">${esc(v.title)}</h1>` : ''}${v.body}</main>`;
  document.title = v.title ? `${v.title} – Schummler` : 'Schummler';
  renderOverlay();
  afterRender(keep);
}
function renderOverlay() {
  const keep = captureFocus();
  let html = '';
  const s = topSheet();
  const guide = UI.guide ? { k: 'guide', d: {} } : null;
  const sheet = guide || s;
  const sig = sheet ? `${sheet.k}|${sheet.id || ''}|${UI.sheets.length}` : '';
  const anim = sig !== renderOverlay.sig;
  renderOverlay.sig = sig;
  const dAnim = UI.dlg !== renderOverlay.dlg;
  renderOverlay.dlg = UI.dlg;
  const prevScroll = $ov.querySelector('.sheet-body')?.scrollTop || 0;
  if (sheet) {
    const v = SHEETS[sheet.k].view(sheet);
    if (v) {
      const btn = (b, side) => (b ? `<button class="nb${side === 'r' ? ' b' : ''}" data-a="${b[1]}">${esc(b[0])}</button>` : '');
      html += `<div class="dim${anim ? ' anim' : ''}" data-a="${guide ? 'closeGuide' : 'closeSheet'}"></div><div class="sheet${anim ? ' anim' : ''}" role="dialog"><div class="sheet-nav"><div class="nav-l">${btn(v.left, 'l')}</div><div class="nav-t">${esc(v.title)}</div><div class="nav-r">${btn(v.right, 'r')}</div></div><div class="sheet-body">${v.body}</div></div>`;
    } else if (!guide) {
      UI.sheets.pop();
    }
  }
  const d = UI.dlg;
  if (d) {
    if (d.type === 'as') {
      html += `<div class="as-wrap${dAnim ? ' anim' : ''}" data-a="dlgCancel"><div class="as"><div class="as-g">${d.title || d.msg ? `<div class="hd">${esc(d.title)}${d.msg ? `<p>${esc(d.msg)}</p>` : ''}</div>` : ''}${d.items.map((it, i) => `<button class="${it.red ? 'red' : ''}" data-a="dlgBtn" data-i="${i}">${esc(it.label)}</button>`).join('')}</div><div class="as-g"><button class="b" data-a="dlgCancel">Abbrechen</button></div></div></div>`;
    } else {
      html += `<div class="dlg-wrap${dAnim ? ' anim' : ''}"><div class="dlg"><div class="dlg-h"><b>${esc(d.title)}</b>${d.msg ? `<p>${esc(d.msg)}</p>` : ''}${d.input ? `<input id="dlg-in" placeholder="${esc(d.input.ph)}" value="${esc(d.input.value)}" autocomplete="off">` : ''}</div><div class="dlg-b${d.items.length > 2 ? ' v' : ''}">${d.items.map((it, i) => `<button class="${it.bold ? 'pri' : ''}${it.red ? ' red' : ''}" data-a="dlgBtn" data-i="${i}">${esc(it.label)}</button>`).join('')}</div></div></div>`;
    }
  }
  if (UI.toast) html += `<div class="toast">${esc(UI.toast)}</div>`;
  $ov.innerHTML = html;
  if (!anim) { const b = $ov.querySelector('.sheet-body'); if (b) b.scrollTop = prevScroll; }
  document.body.classList.toggle('locked', !!sheet);
  if (sheet && keep) restoreFocus(keep);
  growAll($ov);
}
function captureFocus() {
  const el = document.activeElement;
  if (!el || !el.dataset || !el.dataset.keep) return null;
  return { keep: el.dataset.keep, pos: el.selectionStart };
}
function restoreFocus(k) {
  const el = document.querySelector(`[data-keep="${k.keep}"]`);
  if (el) { el.focus(); try { el.setSelectionRange(k.pos, k.pos); } catch (e) { /* */ } }
}
function afterRender(keep) {
  growAll(document);
  if (keep) restoreFocus(keep);
  if (UI.focus) {
    const f = UI.focus;
    UI.focus = null;
    const el = document.querySelector(f.sel);
    if (el) {
      el.focus({ preventScroll: false });
      if (f.pos !== undefined) { try { el.setSelectionRange(f.pos, f.pos); } catch (e) { /* */ } }
    }
  }
  const auto = $ov.querySelector('[data-autofocus="1"]');
  if (auto && !auto.dataset.done) { auto.dataset.done = 1; setTimeout(() => auto.focus(), 60); }
}
function grow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
function growAll(root) { root.querySelectorAll('textarea.grow').forEach(grow); }

// ---------------------------------------------------------------- Aktionen
const A = {};
const SUB = {};
const IN = {};
const CH = {};

A.go = (d) => go(d.to);
A.back = () => back();
A.closeSheet = () => closeSheet();
A.guide = () => { UI.guide = true; renderOverlay(); };
A.closeGuide = () => { UI.guide = false; localStorage.setItem(GUIDE_KEY, '1'); renderOverlay(); };
A.dlgCancel = (d, el, e) => { if (e.target.closest('.as-g') && !el.classList.contains('b')) return; UI.dlg = null; renderOverlay(); };
A.dlgBtn = (d) => {
  const it = UI.dlg?.items[Number(d.i)];
  UI.dlg = null;
  const before = renderCount;
  if (it?.run) it.run();
  if (renderCount === before) render();
};
// Allgemeiner Entwurf in Sheets
A.d = (d) => { topSheet().d[d.f] = d.v; renderOverlay(); };
IN.d = (v, d) => { topSheet().d[d.f] = v; };
CH.d = (v, d) => { topSheet().d[d.f] = v; renderOverlay(); };
CH.dck = (v, d, el) => { topSheet().d[d.f] = el.checked; renderOverlay(); };

// Startseite
A.homeMenu = () => menu('', [
  { label: 'Alle Notizen', run: () => go('archive') },
  { label: 'Einstellungen', run: () => go('settings') },
  ...(isStandalone() ? [] : [{ label: 'Auf dem iPhone installieren', run: () => { UI.guide = true; } }]),
]);
SUB.addQuick = (text) => { S.quick.push({ id: uid(), text, createdAt: now(), done: false }); commit(); };
A.addQuickMove = (text) => {
  const q = { id: uid(), text, createdAt: now(), done: false };
  S.quick.push(q);
  save();
  openSheet('move', { id: q.id });
};
A.delQuick = (d) => { rm('quick', (q) => q.id === d.id); commit(); };
A.moveQuick = (d) => openSheet('move', { id: d.id });
A.newTopic = () => openSheet('newTopic', { d: { type: 'note', name: '' } });
A.createTopic = () => {
  const d = topSheet().d;
  const type = d.type || 'note';
  S.topics.push({ id: uid(), name: trim(d.name) || TT[type].def, type, createdAt: now() });
  UI.sheets = [];
  commit();
};

// Zuordnen
function moveFinish() { const s = topSheet(); rm('quick', (q) => q.id === s.id); UI.sheets = []; commit(); toast('Zugeordnet'); }
const moveText = () => get('quick', topSheet().id)?.text || '';
function moveLines() {
  const lines = moveText().split(/\r?\n/);
  while (lines.length && !trim(lines[0])) lines.shift();
  while (lines.length && !trim(lines[lines.length - 1])) lines.pop();
  return lines;
}
A.archiveQuick = () => { const q = get('quick', topSheet().id); if (q) { q.done = true; q.doneAt = now(); } UI.sheets = []; commit(); toast('Archiviert'); };
A.moveToTodo = (d) => { S.todos.push({ id: uid(), topicId: d.id, text: moveText(), note: '', done: false, starred: false, createdAt: now() }); moveFinish(); };
A.moveToNewNote = (d) => {
  const lines = moveLines();
  const rest = lines.slice(1).map((text) => ({ id: uid(), kind: 'text', text, done: false }));
  S.notes.push({ id: uid(), topicId: d.id, title: lines[0] || '', blocks: rest.length ? rest : [{ id: uid(), kind: 'text', text: '', done: false }], createdAt: now(), updatedAt: now() });
  moveFinish();
};
A.moveToNote = (d) => {
  const n = get('notes', d.id);
  let blocks = n.blocks;
  if (blocks.length === 1 && !blocks[0].text) blocks = [];
  n.blocks = [...blocks, ...moveLines().map((text) => ({ id: uid(), kind: 'text', text, done: false }))];
  n.updatedAt = now();
  moveFinish();
};
A.moveToPerson = (d) => {
  const p = get('people', d.id);
  const lists = personLists(p.id);
  const add = (listId) => { S.pnotes.push({ id: uid(), personId: p.id, listId, text: moveText(), createdAt: now(), done: false, shareId: '' }); moveFinish(); };
  if (!lists.length) return add(null);
  menu(p.name, [{ label: 'Erzählen', run: () => add(null) }, ...lists.map((l) => ({ label: l.name, run: () => add(l.id) }))]);
};
A.moveToPlace = (d) => {
  const p = get('places', d.id);
  const add = (kind) => { S.pitems.push({ id: uid(), placeId: p.id, kind, text: moveText(), done: false, createdAt: now() }); moveFinish(); };
  menu(p.name, [{ label: 'Mitnehmen', run: () => add('mitnehmen') }, { label: 'Erledigen', run: () => add('erledigen') }]);
};
A.moveToProject = (d) => {
  const p = get('projects', d.id);
  const add = (catId) => { S.pritems.push({ id: uid(), projectId: p.id, catId, text: moveText(), done: false, starred: false, createdAt: now() }); moveFinish(); };
  const cats = sortedCats(p.id);
  menu(p.name, cats.length ? cats.map((c) => ({ label: c.name, run: () => add(c.id) })) : [{ label: 'Hinzufügen', run: () => add(null) }]);
};
A.moveToTrip = (d) => {
  const t = get('trips', d.id);
  menu(t.name, [
    { label: 'Zur Packliste', run: () => { S.pack.push({ id: uid(), tripId: t.id, text: moveText(), cat: 'other', packed: false, createdAt: now() }); moveFinish(); } },
    { label: 'Als To-do', run: () => { S.ttasks.push({ id: uid(), tripId: t.id, text: moveText(), done: false, createdAt: now() }); moveFinish(); } },
  ]);
};

// Thema
A.delTopic = (d) => {
  const t = get('topics', d.id);
  confirmDel('Thema löschen?', `${t.name} und alles darin werden gelöscht.`, 'Löschen', () => { delTopic(t.id); save(); back(); });
};
A.addInTopic = (d) => {
  const t = get('topics', d.id);
  if (t.type === 'note') {
    const n = { id: uid(), topicId: t.id, title: '', blocks: [{ id: uid(), kind: 'text', text: '', done: false }], createdAt: now(), updatedAt: now() };
    S.notes.push(n);
    save();
    UI.focus = { sel: '[data-ntitle]' };
    return go(`note/${n.id}`);
  }
  if (t.type === 'finance') return openSheet('newTracker', { topic: t.id, d: { kind: 'ledger', name: '', amount: '' } });
  if (t.type === 'todo') return openSheet('todo', { topic: t.id, d: { text: '', note: '', hasDue: false, due: today(), starred: false, done: false } });
  promptText(`${TT[t.type].add} hinzufügen`, { ph: t.type === 'place' ? 'z. B. Elternhaus' : 'Name' }, (name) => {
    const id = uid();
    if (t.type === 'person') {
      S.people.push({ id, topicId: t.id, name, details: [], groupIds: [], createdAt: now() });
      S.plists.push({ id: uid(), personId: id, name: 'Geschenke', order: 0, createdAt: now() });
      UI.personEdit = id;
      save();
      return go(`person/${id}`);
    }
    if (t.type === 'place') { S.places.push({ id, topicId: t.id, name, icon: '', color: '', createdAt: now() }); save(); return go(`place/${id}`); }
    if (t.type === 'project') {
      S.projects.push({ id, topicId: t.id, name, createdAt: now() });
      DEFAULT_CATS.forEach(([n, icon, color], order) => S.cats.push({ id: uid(), projectId: id, name: n, icon, color, order }));
      save();
      return go(`project/${id}`);
    }
    if (t.type === 'travel') {
      S.trips.push({ id, topicId: t.id, name, notes: '', createdAt: now() });
      save();
      go(`trip/${id}`);
      openSheet('tripEdit', { id, fresh: true });
    }
  });
};

// To-dos
SUB.addTodo = (text, d) => { S.todos.push({ id: uid(), topicId: d.id, text, note: '', done: false, starred: false, createdAt: now() }); UI.refocus = { submit: 'addTodo', id: d.id }; commit(); };
A.toggleTodo = (d) => {
  const x = get('todos', d.id);
  x.done = !x.done;
  x.doneAt = x.done ? now() : null;
  if (x.done) UI.justDone.add(x.id); else UI.justDone.delete(x.id);
  commit();
};
A.starTodo = (d) => { const x = get('todos', d.id); x.starred = !x.starred; commit(); };
A.delTodo = (d) => { rm('todos', (x) => x.id === d.id); commit(); };
A.editTodo = (d) => {
  const x = get('todos', d.id);
  openSheet('todo', { id: x.id, topic: x.topicId, d: { text: x.text, note: x.note || '', hasDue: !!x.due, due: x.due || today(), starred: !!x.starred, done: !!x.done } });
};
A.todoQuick = (d) => { topSheet().d.due = addDays(today(), Number(d.v)); renderOverlay(); };
A.saveTodo = () => {
  const s = topSheet();
  const d = s.d;
  if (!trim(d.text)) return;
  let x = s.id ? get('todos', s.id) : null;
  if (!x) { x = { id: uid(), topicId: s.topic, createdAt: now(), done: false }; S.todos.push(x); }
  x.text = trim(d.text);
  x.note = trim(d.note);
  x.due = d.hasDue ? d.due || today() : null;
  x.starred = !!d.starred;
  if (s.id && !!x.done !== !!d.done) { x.done = !!d.done; x.doneAt = x.done ? now() : null; }
  UI.sheets.pop();
  commit();
};
A.delTodoSheet = (d) => { rm('todos', (x) => x.id === d.id); UI.sheets.pop(); commit(); };

// Personen
IN.search = (v) => { UI.search = v; render(); };
A.peopleView = (d) => { S.settings.peopleByGroup = d.v === '1'; commit(); };
A.newGroup = (d) => {
  const n = S.groups.filter((g) => g.topicId === d.id).length;
  openSheet('group', { topic: d.id, d: { name: '', icon: 'person.2.fill', color: GROUP_PALETTE[n % GROUP_PALETTE.length], touched: false } });
};
A.editGroup = (d) => {
  const g = get('groups', d.id);
  openSheet('group', { id: g.id, topic: g.topicId, d: { name: g.name, icon: g.icon, color: g.color, touched: true } });
};
IN.groupName = (v) => {
  const d = topSheet().d;
  d.name = v;
  if (!d.touched) { d.icon = groupIconFor(v); const el = $('#gs-prev'); if (el) el.textContent = emo(d.icon); }
};
A.groupIcon = (d) => { const s = topSheet(); s.d.icon = d.v; s.d.touched = true; renderOverlay(); };
A.saveGroup = () => {
  const s = topSheet();
  const name = trim(s.d.name);
  if (!name) return;
  let g = s.id ? get('groups', s.id) : null;
  if (!g) {
    const order = Math.max(-1, ...S.groups.filter((x) => x.topicId === s.topic).map((x) => x.order)) + 1;
    g = { id: uid(), topicId: s.topic, order, createdAt: now() };
    S.groups.push(g);
  }
  Object.assign(g, { name, icon: s.d.icon, color: s.d.color });
  UI.sheets.pop();
  commit();
};
A.delGroup = (d) => {
  const g = get('groups', d.id);
  confirmDel(`Gruppe „${g.name}“ löschen?`, 'Die Personen bleiben erhalten und stehen danach unter „Ohne Gruppe“.', 'Löschen', () => {
    delGroup(g.id);
    UI.sheets = UI.sheets.filter((s) => s.id !== g.id);
    save();
    if (route().r === 'group') back();
  });
};
A.groupMembers = (d) => { UI.groupSearch = ''; openSheet('members', { id: d.id }); };
IN.groupSearch = (v) => { UI.groupSearch = v; renderOverlay(); };
A.togglePersonGroup = (d) => {
  const p = get('people', d.id);
  p.groupIds = inGroup(p, d.x) ? p.groupIds.filter((g) => g !== d.x) : [...(p.groupIds || []), d.x];
  commit();
};
A.leaveGroup = (d) => { const p = get('people', d.id); p.groupIds = (p.groupIds || []).filter((g) => g !== d.x); commit(); };
SUB.addGroupNote = (text, d) => {
  const share = uid();
  members(get('groups', d.id)).forEach((p) => S.pnotes.push({ id: uid(), personId: p.id, listId: null, text, createdAt: now(), done: false, shareId: share }));
  UI.refocus = { submit: 'addGroupNote', id: d.id };
  commit();
};
const groupItemNotes = (key) => S.pnotes.filter((n) => (n.shareId || n.id) === key && !n.listId);
A.toggleGroupItem = (d) => {
  const ns = groupItemNotes(d.id);
  const finish = !ns.every((n) => n.done);
  ns.forEach((n) => { if (n.done !== finish) { n.done = finish; n.doneAt = finish ? now() : null; } });
  if (finish) UI.justDone.add(d.id); else UI.justDone.delete(d.id);
  commit();
};
A.toggleGroupChip = (d) => {
  const n = get('pnotes', d.id);
  n.done = !n.done;
  n.doneAt = n.done ? now() : null;
  if (groupItemNotes(d.x).every((x) => x.done)) UI.justDone.add(d.x);
  commit();
};
A.delGroupItem = (d) => { const ids = new Set(groupItemNotes(d.id).map((n) => n.id)); rm('pnotes', (n) => ids.has(n.id)); commit(); };

A.personEdit = (d) => { UI.personEdit = d.id; render(); window.scrollTo(0, 0); };
A.personFinish = (d) => {
  const p = get('people', d.id);
  p.name = trim(p.name) || 'Person';
  p.details = (p.details || []).filter((x) => trim(x.value));
  UI.personEdit = null;
  commit();
  window.scrollTo(0, 0);
};
IN.personName = (v, d) => { get('people', d.id).name = v; $('.nav-t').textContent = v || 'Person'; };
IN.detVal = (v, d) => { const det = get('people', d.id).details.find((x) => x.id === d.x); if (det) det.value = v; };
CH.detLabel = (v, d, el) => {
  const det = get('people', d.id).details.find((x) => x.id === d.x);
  if (v === '__other') {
    el.value = det.label;
    promptText('Bezeichnung', { ph: 'z. B. Zuhause', ok: 'Sichern' }, (label) => { det.label = label; save(); });
  } else { det.label = v; save(); }
};
function addDetail(pid, kind, label) {
  const p = get('people', pid);
  const det = { id: uid(), kind, label, value: '' };
  (p.details ||= []).push(det);
  UI.focus = { sel: `[data-in="detVal"][data-x="${det.id}"]` };
  commit();
}
A.addDetail = (d) => addDetail(d.id, d.x, d.v);
A.addPhone = (d) => menu('Telefon hinzufügen', [...['Mobil', 'Privat', 'Arbeit', 'Sonstige'].map((l) => ({ label: l, run: () => addDetail(d.id, 'phone', l) })),
  { label: 'Andere …', run: () => setTimeout(() => promptText('Bezeichnung', { ph: 'z. B. Zuhause' }, (l) => addDetail(d.id, 'phone', l))) }]);
A.addCustom = (d) => promptText('Weiteres', { ph: 'z. B. Instagram' }, (l) => addDetail(d.id, 'custom', l));
A.delDetail = (d) => { const p = get('people', d.x); p.details = p.details.filter((x) => x.id !== d.id); commit(); };
A.delPerson = (d) => {
  const p = get('people', d.id);
  confirmDel('Person löschen?', p.name, 'Löschen', () => { delPerson(p.id); save(); back(); });
};
A.pickPhoto = (d) => { const f = $('#file-photo'); f.dataset.id = d.id; f.value = ''; f.click(); };
A.delPhoto = (d) => { delete get('people', d.id).photo; commit(); };
$('#file-photo').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  const p = get('people', e.target.dataset.id);
  if (!file || !p) return;
  try {
    p.photo = await squarePhoto(file, 320);
    commit();
  } catch (err) { info('Foto', 'Das Foto konnte nicht geladen werden.'); }
});
function squarePhoto(file, size) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const c = document.createElement('canvas');
      c.width = c.height = size;
      c.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = reject;
    img.src = url;
  });
}
SUB.addPNote = (text, d) => {
  S.pnotes.push({ id: uid(), personId: d.id, listId: d.x || null, text, createdAt: now(), done: false, shareId: '' });
  UI.refocus = { submit: 'addPNote', id: d.id, x: d.x || '' };
  commit();
};
A.donePNote = (d) => { const n = get('pnotes', d.id); n.done = true; n.doneAt = now(); commit(); };
A.undonePNote = (d) => { const n = get('pnotes', d.id); n.done = false; n.doneAt = null; commit(); };
A.delPNote = (d) => { rm('pnotes', (n) => n.id === d.id); commit(); };
A.newPList = (d) => promptText('Neuer Abschnitt', { ph: 'z. B. Wünsche, Ideen' }, (name) => {
  const order = Math.max(-1, ...personLists(d.id).map((l) => l.order)) + 1;
  S.plists.push({ id: uid(), personId: d.id, name, order, createdAt: now() });
  commit();
});
A.plistMenu = (d) => {
  const l = get('plists', d.id);
  menu(l.name, [
    { label: 'Umbenennen', run: () => setTimeout(() => promptText('Abschnitt umbenennen', { ph: l.name, value: l.name, ok: 'Sichern' }, (v) => { l.name = v; commit(); })) },
    { label: 'Abschnitt löschen', red: true, run: () => { delPList(l.id); save(); } },
  ]);
};

// Orte
SUB.addPItem = (text, d) => { S.pitems.push({ id: uid(), placeId: d.id, kind: d.x, text, done: false, createdAt: now() }); UI.refocus = { submit: 'addPItem', id: d.id, x: d.x }; commit(); };
A.togglePItem = (d) => {
  const i = get('pitems', d.id);
  i.done = !i.done;
  if (i.done) UI.justDone.add(i.id); else UI.justDone.delete(i.id);
  commit();
};
A.delPItem = (d) => { rm('pitems', (x) => x.id === d.id); commit(); };
A.delPlace = (d) => { delPlace(d.id); commit(); };
A.delPlaceAsk = (d) => {
  const p = get('places', d.id);
  confirmDel('Ort löschen?', p.name, 'Löschen', () => { delPlace(p.id); save(); back(); });
};
A.placeStyle = (d) => openSheet('placeStyle', { id: d.id });
IN.placeName = (v, d) => { get('places', d.id).name = v; };
A.placeColor = (d) => { get('places', d.id).color = d.v; commit(); };
A.placeIcon = (d) => { get('places', d.id).icon = d.v; commit(); };

// Notizen
A.delNote = (d) => { rm('notes', (x) => x.id === d.id); commit(); };
const touchNote = (n) => { n.updatedAt = now(); const el = $('.note-date'); if (el) el.textContent = fmtDateTime(n.updatedAt); };
IN.noteTitle = (v, d, el) => {
  const n = get('notes', d.id);
  if (v.includes('\n')) { el.value = v.replace(/\n/g, ''); v = el.value; }
  n.title = v;
  touchNote(n);
};
IN.blockText = (v, d) => {
  const n = get('notes', d.id);
  const i = n.blocks.findIndex((b) => b.id === d.x);
  if (i < 0) return;
  if (v.includes('\n')) {
    // Eingefügter Text mit Zeilenumbrüchen → mehrere Blöcke
    const parts = v.split(/\r?\n/);
    const b = n.blocks[i];
    b.text = parts[0];
    const created = parts.slice(1).map((text) => ({ id: uid(), kind: b.kind, text, done: false }));
    n.blocks.splice(i + 1, 0, ...created);
    touchNote(n);
    UI.focus = { sel: `[data-blk="${created[created.length - 1].id}"]`, pos: created[created.length - 1].text.length };
    commit();
    return;
  }
  n.blocks[i].text = v;
  touchNote(n);
};
function noteKey(e) {
  const t = e.target;
  if (t.dataset.ntitle && e.key === 'Enter') {
    e.preventDefault();
    const n = get('notes', t.dataset.id);
    const first = n.blocks[0];
    if (first) { const el = $(`[data-blk="${first.id}"]`); el.focus(); el.setSelectionRange(0, 0); }
    return;
  }
  if (!t.dataset.blk) return;
  const n = get('notes', t.dataset.id);
  const i = n.blocks.findIndex((b) => b.id === t.dataset.blk);
  const b = n.blocks[i];
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    const pos = t.selectionStart;
    if (b.kind === 'check' && !trim(t.value)) {
      b.kind = 'text'; b.text = ''; b.done = false;
      UI.focus = { sel: `[data-blk="${b.id}"]`, pos: 0 };
    } else {
      b.text = t.value.slice(0, pos);
      const nb = { id: uid(), kind: b.kind, text: t.value.slice(t.selectionEnd), done: false };
      n.blocks.splice(i + 1, 0, nb);
      UI.focus = { sel: `[data-blk="${nb.id}"]`, pos: 0 };
    }
    touchNote(n);
    commit();
  } else if (e.key === 'Backspace' && t.selectionStart === 0 && t.selectionEnd === 0) {
    if (b.kind === 'check') {
      e.preventDefault();
      b.kind = 'text'; b.done = false;
      UI.focus = { sel: `[data-blk="${b.id}"]`, pos: 0 };
      commit();
    } else if (i > 0) {
      e.preventDefault();
      const prev = n.blocks[i - 1];
      const pos = prev.text.length;
      prev.text += b.text;
      n.blocks.splice(i, 1);
      UI.focus = { sel: `[data-blk="${prev.id}"]`, pos };
      touchNote(n);
      commit();
    }
  }
}
A.blockCheck = (d) => {
  const n = get('notes', d.id);
  const b = n.blocks.find((x) => x.id === d.x);
  b.done = !b.done;
  touchNote(n);
  commit();
};
document.addEventListener('focusin', (e) => { if (e.target.dataset?.blk) UI.lastBlock = e.target.dataset.blk; });
A.noteChecklist = (d) => {
  const n = get('notes', d.id);
  const focused = document.activeElement?.dataset?.blk || UI.lastBlock;
  const b = n.blocks.find((x) => x.id === focused);
  if (b) {
    b.kind = b.kind === 'check' ? 'text' : 'check';
    b.done = false;
    UI.focus = { sel: `[data-blk="${b.id}"]`, pos: document.activeElement?.dataset?.blk === b.id ? document.activeElement.selectionStart : b.text.length };
  } else if (n.blocks.length === 1 && n.blocks[0].kind === 'text' && !trim(n.blocks[0].text)) {
    n.blocks[0].kind = 'check';
    UI.focus = { sel: `[data-blk="${n.blocks[0].id}"]`, pos: 0 };
  } else {
    const nb = { id: uid(), kind: 'check', text: '', done: false };
    n.blocks.push(nb);
    UI.focus = { sel: `[data-blk="${nb.id}"]`, pos: 0 };
  }
  touchNote(n);
  commit();
};
A.noteTail = (d) => {
  const n = get('notes', d.id);
  const last = n.blocks[n.blocks.length - 1];
  const el = last && $(`[data-blk="${last.id}"]`);
  if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
};
A.noteMenu = (d) => menu('', [{ label: 'Checkliste', run: () => A.noteChecklist(d) }, {
  label: 'Notiz löschen', red: true, run: () => setTimeout(() => confirmDel('Notiz löschen?', '', 'Löschen', () => { rm('notes', (x) => x.id === d.id); save(); back(); })),
}]);

// Finanzen
A.createTracker = () => {
  const s = topSheet();
  const name = trim(s.d.name);
  if (!name) return;
  const start = s.d.kind === 'debt' ? parseMoney(s.d.amount) || 0 : 0;
  S.trackers.push({ id: uid(), topicId: s.topic, name, kind: s.d.kind, startCents: start, createdAt: now() });
  UI.sheets.pop();
  commit();
};
A.delTracker = (d) => { delTracker(d.id); commit(); };
A.trackerYear = (d) => { UI.trackerYear = d.v === 'all' ? 'all' : Number(d.v); render(); };
A.trackerMenu = (d) => {
  const t = get('trackers', d.id);
  menu(t.name, [
    { label: 'Umbenennen', run: () => setTimeout(() => promptText('Umbenennen', { ph: t.name, value: t.name, ok: 'Sichern' }, (v) => { t.name = v; commit(); })) },
    { label: 'Tracker löschen', red: true, run: () => setTimeout(() => confirmDel('Tracker löschen?', `${t.name} und alle Buchungen werden gelöscht.`, 'Löschen', () => { delTracker(t.id); save(); back(); })) },
  ]);
};
A.newEntry = (d) => openSheet('entry', { tracker: d.id, d: { out: true, amount: '', note: '', date: today() } });
A.editEntry = (d) => {
  const e = get('entries', d.id);
  openSheet('entry', { id: e.id, tracker: e.trackerId, d: { out: e.cents < 0, amount: (Math.abs(e.cents) / 100).toFixed(2).replace('.', ','), note: e.note, date: e.date } });
};
A.entryOut = (d) => { topSheet().d.out = d.v === '1'; renderOverlay(); };
A.saveEntry = () => {
  const s = topSheet();
  const v = parseMoney(s.d.amount);
  if (!v) { toast('Bitte einen Betrag eingeben'); return; }
  let e = s.id ? get('entries', s.id) : null;
  if (!e) { e = { id: uid(), trackerId: s.tracker }; S.entries.push(e); }
  Object.assign(e, { cents: s.d.out ? -v : v, note: trim(s.d.note), date: s.d.date || today() });
  UI.sheets.pop();
  commit();
};
A.delEntry = (d) => { rm('entries', (x) => x.id === d.id); commit(); };
A.delEntrySheet = (d) => { rm('entries', (x) => x.id === d.id); UI.sheets.pop(); commit(); };

// Projekte
A.delProject = (d) => { delProject(d.id); commit(); };
A.projFilter = (d) => { UI.projFilter = d.v; UI.projChosen = null; render(); };
A.pickCat = (d) => menu('Reiter für neue Einträge', sortedCats(d.id).map((c) => ({ label: `${emo(c.icon)} ${c.name}`, run: () => { UI.projChosen = c.id; } })));
SUB.addPrItem = (text, d) => { S.pritems.push({ id: uid(), projectId: d.id, catId: d.x || null, text, done: false, starred: false, createdAt: now() }); UI.refocus = { submit: 'addPrItem', id: d.id }; commit(); };
A.donePrItem = (d) => { const i = get('pritems', d.id); i.done = !i.done; i.doneAt = i.done ? now() : null; commit(); };
A.delPrItem = (d) => { rm('pritems', (x) => x.id === d.id); commit(); };
A.editPrItem = (d) => openSheet('prItem', { id: d.id });
IN.prText = (v, d) => { get('pritems', d.id).text = v; };
CH.prCat = (v, d) => { get('pritems', d.id).catId = v || null; commit(); };
CH.prFlag = (v, d, el) => { const i = get('pritems', d.id); i[d.f] = el.checked; if (d.f === 'done') i.doneAt = el.checked ? now() : null; commit(); };
A.delPrItemSheet = (d) => { rm('pritems', (x) => x.id === d.id); UI.sheets.pop(); commit(); };
A.projectMenu = (d) => {
  const p = get('projects', d.id);
  menu(p.name, [
    { label: 'Reiter verwalten', run: () => openSheet('cats', { id: p.id }) },
    { label: 'Projekt umbenennen', run: () => setTimeout(() => promptText('Umbenennen', { ph: p.name, value: p.name, ok: 'Sichern' }, (v) => { p.name = v; commit(); })) },
    { label: 'Projekt löschen', red: true, run: () => setTimeout(() => confirmDel('Projekt löschen?', `${p.name} und alle Einträge werden gelöscht.`, 'Löschen', () => { delProject(p.id); save(); back(); })) },
  ]);
};
A.newCat = (d) => openSheet('cat', { project: d.id, d: { name: '', icon: 'tray.fill', color: 'blue' } });
A.editCat = (d) => { const c = get('cats', d.id); openSheet('cat', { id: c.id, project: c.projectId, d: { name: c.name, icon: c.icon, color: c.color } }); };
A.saveCat = () => {
  const s = topSheet();
  const name = trim(s.d.name);
  if (!name) return;
  let c = s.id ? get('cats', s.id) : null;
  if (!c) {
    c = { id: uid(), projectId: s.project, order: Math.max(-1, ...sortedCats(s.project).map((x) => x.order)) + 1 };
    S.cats.push(c);
  }
  Object.assign(c, { name, icon: s.d.icon, color: s.d.color });
  UI.sheets.pop();
  commit();
};
A.delCat = (d) => { delCat(d.id); commit(); };
A.delCatAsk = (d) => confirmDel('Reiter löschen?', 'Die Einträge bleiben erhalten und stehen dann unter „Ohne Reiter“.', 'Löschen', () => { delCat(d.id); UI.sheets.pop(); save(); });
A.moveCat = (d) => {
  const c = get('cats', d.id);
  const list = sortedCats(c.projectId);
  const i = list.indexOf(c);
  const j = i + Number(d.v);
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  list.forEach((x, k) => { x.order = k; });
  commit();
};

// Reisen
A.delTrip = (d) => { delTrip(d.id); commit(); };
A.tripTab = (d) => { UI.tripTab = d.v; render(); };
A.tripMenu = (d) => {
  const t = get('trips', d.id);
  menu(t.name, [
    { label: 'Reisedaten ändern', run: () => openSheet('tripEdit', { id: t.id }) },
    { label: 'Reise löschen', red: true, run: () => setTimeout(() => confirmDel('Reise löschen?', `${t.name} mit Packliste, To-dos und Buchungen wird gelöscht.`, 'Löschen', () => { delTrip(t.id); save(); back(); })) },
  ]);
};
IN.tripName = (v, d) => { get('trips', d.id).name = v; };
IN.tripNotes = (v, d) => { get('trips', d.id).notes = v; };
CH.tripDates = (v, d, el) => {
  const t = get('trips', d.id);
  if (el.checked) { t.start = t.start || today(); t.end = t.end || t.start; } else { t.start = null; t.end = null; }
  commit();
};
CH.tripStart = (v, d) => { const t = get('trips', d.id); if (!v) return; t.start = v; if (t.end && t.end < v) t.end = v; commit(); };
CH.tripEnd = (v, d) => { const t = get('trips', d.id); if (!v) return; t.end = v < t.start ? t.start : v; commit(); };
SUB.addPack = (text, d) => openSheet('packCat', { trip: d.id, text });
A.pickPack = (d) => {
  const s = topSheet();
  S.pack.push({ id: uid(), tripId: s.trip, text: s.text, cat: d.v, packed: false, createdAt: now() });
  UI.sheets.pop();
  UI.refocus = { submit: 'addPack', id: s.trip };
  commit();
};
A.togglePack = (d) => { const x = get('pack', d.id); x.packed = !x.packed; commit(); };
A.delPack = (d) => { rm('pack', (x) => x.id === d.id); commit(); };
A.unpackAll = (d) => { S.pack.filter((x) => x.tripId === d.id).forEach((x) => { x.packed = false; }); commit(); };
SUB.addTTask = (text, d) => { S.ttasks.push({ id: uid(), tripId: d.id, text, done: false, createdAt: now() }); UI.refocus = { submit: 'addTTask', id: d.id }; commit(); };
A.taskSuggest = (d) => menu('Typische Aufgaben', TASK_SUGGESTIONS.map((t) => ({ label: t, run: () => { S.ttasks.push({ id: uid(), tripId: d.id, text: t, done: false, createdAt: now() }); save(); } })));
A.toggleTTask = (d) => { const x = get('ttasks', d.id); x.done = !x.done; x.doneAt = x.done ? now() : null; commit(); };
A.delTTask = (d) => { rm('ttasks', (x) => x.id === d.id); commit(); };
A.editTTask = (d) => openSheet('ttask', { id: d.id });
IN.ttText = (v, d) => { get('ttasks', d.id).text = v; };
CH.ttDue = (v, d, el) => { const x = get('ttasks', d.id); x.due = el.checked ? (x.due || today()) : null; commit(); };
CH.ttDate = (v, d) => { if (v) { get('ttasks', d.id).due = v; commit(); } };
A.newBooking = (d) => openSheet('booking', { trip: d.id, d: { kind: 'flight', title: '', url: '', code: '', hasDate: false, date: today(), hasTime: false, time: '12:00', note: '' } });
A.editBooking = (d) => {
  const b = get('bookings', d.id);
  openSheet('booking', { id: b.id, trip: b.tripId, d: { kind: b.kind, title: b.title, url: b.url, code: b.code, hasDate: !!b.date, date: b.date || today(), hasTime: !!b.time, time: b.time || '12:00', note: b.note } });
};
A.saveBooking = () => {
  const s = topSheet();
  const d = s.d;
  if (!trim(d.title)) { toast('Bitte einen Titel eingeben'); return; }
  let b = s.id ? get('bookings', s.id) : null;
  if (!b) { b = { id: uid(), tripId: s.trip, createdAt: now() }; S.bookings.push(b); }
  Object.assign(b, { kind: d.kind, title: trim(d.title), url: trim(d.url), code: trim(d.code), note: d.note, date: d.hasDate ? d.date || today() : null, time: d.hasDate && d.hasTime ? d.time : null });
  UI.sheets.pop();
  commit();
};
A.copyCode = async () => {
  try { await navigator.clipboard.writeText(trim(topSheet().d.code)); toast('Buchungsnummer kopiert'); } catch (e) { toast('Kopieren nicht möglich'); }
};
A.delBooking = (d) => { rm('bookings', (x) => x.id === d.id); commit(); };
A.delBookingSheet = (d) => { rm('bookings', (x) => x.id === d.id); UI.sheets.pop(); commit(); };

// Packlisten-Vorlagen
A.templates = (d) => openSheet('templates', { id: d.id });
A.applyTemplate = (d) => {
  const tripId = topSheet().id;
  const t = get('templates', d.id);
  const existing = new Set(S.pack.filter((x) => x.tripId === tripId).map((x) => x.text.toLowerCase()));
  let added = 0;
  t.items.forEach((it) => {
    if (trim(it.text) && !existing.has(it.text.toLowerCase())) {
      S.pack.push({ id: uid(), tripId, text: it.text, cat: it.cat, packed: false, createdAt: now() + added });
      existing.add(it.text.toLowerCase());
      added++;
    }
  });
  save();
  dlg({
    type: 'alert', title: 'Hinzugefügt',
    msg: added ? `${plural(added, 'Eintrag', 'Einträge')} aus „${t.name}“ zur Packliste hinzugefügt.` : `Alles aus „${t.name}“ steht schon in der Packliste.`,
    items: [{ label: 'OK', bold: true, run: () => { UI.sheets.pop(); } }],
  });
};
function newTemplate(items, name) {
  const t = { id: uid(), name, order: Math.max(-1, ...S.templates.map((x) => x.order)) + 1, createdAt: now(), items };
  S.templates.push(t);
  save();
  openSheet('template', { id: t.id });
}
A.newTemplate = () => newTemplate([], 'Neue Vorlage');
A.templateFromTrip = () => {
  const trip = get('trips', topSheet().id);
  newTemplate(S.pack.filter((x) => x.tripId === trip.id).sort((a, b) => a.createdAt - b.createdAt).map((x) => ({ id: uid(), text: x.text, cat: x.cat })), `${trip.name} – Packliste`);
};
A.restoreTemplates = () => { const before = S.templates.length; seedTemplates(true); commit(); toast(S.templates.length > before ? 'Standardvorlagen wiederhergestellt' : 'Alle Standardvorlagen sind schon da'); };
A.editTemplate = (d) => openSheet('template', { id: d.id });
A.delTemplate = (d) => { rm('templates', (x) => x.id === d.id); commit(); };
A.delTemplateAsk = (d) => {
  const t = get('templates', d.id);
  confirmDel('Vorlage löschen?', `„${t.name}“ wird gelöscht. Bereits angelegte Packlisten bleiben unverändert.`, 'Löschen', () => { rm('templates', (x) => x.id === t.id); UI.sheets.pop(); save(); });
};
IN.tplName = (v, d) => { get('templates', d.id).name = v; };
IN.tplText = (v, d) => { const it = get('templates', d.id).items.find((x) => x.id === d.x); if (it) it.text = v; };
CH.tplCat = (v, d) => { const it = get('templates', d.id).items.find((x) => x.id === d.x); if (it) it.cat = v; save(); };
A.addTplItem = (d) => {
  const it = { id: uid(), text: '', cat: 'other' };
  get('templates', d.id).items.push(it);
  UI.focus = { sel: `[data-in="tplText"][data-x="${it.id}"]` };
  commit();
};
A.delTplItem = (d) => { const t = get('templates', d.x); t.items = t.items.filter((x) => x.id !== d.id); commit(); };

// Einstellungen
A.setTheme = (d) => { S.settings.theme = d.v; applyTheme(); commit(); };
CH.archiveDays = (v) => { S.settings.archiveDays = Number(v); purgeArchive(); commit(); };
A.wipe = () => confirmDel('Alle Einträge löschen?', 'Das lässt sich nicht rückgängig machen. Mach vorher ein Backup, wenn du die Daten behalten willst.', 'Alles löschen', () => {
  S.topics.forEach((t) => clearTopic(t.id));
  save();
  setTimeout(() => info('Erledigt', 'Alle Einträge wurden gelöscht. Die Themen sind noch da.'));
});
A.exportBackup = async () => {
  const json = JSON.stringify({ app: 'schummler-web', version: APP_VERSION, exportedAt: new Date().toISOString(), data: S });
  const name = `Schummler-Backup-${today()}.json`;
  const blob = new Blob([json], { type: 'application/json' });
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Schummler-Backup' });
      return;
    }
  } catch (e) {
    if (e.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
};
A.importBackup = () => { const f = $('#file-backup'); f.value = ''; f.click(); };
$('#file-backup').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (parsed.app !== 'schummler-web' || !parsed.data || !parsed.data.v) throw new Error('kein Backup');
    const when = parsed.exportedAt ? fmtDateTime(Date.parse(parsed.exportedAt)) : 'unbekannt';
    confirmDel('Backup einspielen?', `Backup vom ${when}. Alle aktuellen Daten werden dabei ersetzt.`, 'Aktuelle Daten ersetzen', () => {
      S = normalize(parsed.data);
      applyTheme();
      save();
      setTimeout(() => info('Backup', 'Backup wurde eingespielt.'));
    });
  } catch (err) {
    info('Backup', 'Die Datei ist kein gültiges Schummler-Backup.');
  }
});
function applyTheme() {
  document.documentElement.dataset.theme = S.settings.theme;
  const dark = S.settings.theme === 'dark' || (S.settings.theme === 'auto' && !window.matchMedia('(prefers-color-scheme: light)').matches);
  $('meta[name="theme-color"]').setAttribute('content', dark ? '#000000' : '#f2f2f7');
}

// ---------------------------------------------------------------- Ereignisse
let longFired = false;
let swBlock = false;
document.addEventListener('click', (e) => {
  if (swBlock) { e.preventDefault(); e.stopPropagation(); swBlock = false; return; }
  if (longFired && e.target.closest('[data-long]')) { e.preventDefault(); longFired = false; return; }
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  if (el.tagName === 'A') return;
  const fn = A[el.dataset.a];
  if (!fn) return;
  e.preventDefault();
  fn(el.dataset, el, e);
}, true);
// Checklisten-Knopf soll den Fokus im Textfeld lassen
document.addEventListener('mousedown', (e) => { if (e.target.closest('.keepfocus')) e.preventDefault(); });
document.addEventListener('pointerdown', (e) => { if (e.target.closest('.keepfocus')) e.preventDefault(); });

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const ta = f.querySelector('textarea, input');
  const v = trim(ta.value);
  if (!v || !SUB[f.dataset.submit]) return;
  ta.value = '';
  grow(ta);
  SUB[f.dataset.submit](v, f.dataset);
  if (UI.refocus) {
    const r = UI.refocus;
    UI.refocus = null;
    const sel = `form[data-submit="${r.submit}"]${r.id ? `[data-id="${r.id}"]` : ''}${r.x ? `[data-x="${r.x}"]` : ''} textarea`;
    document.querySelector(sel)?.focus();
  }
});
document.addEventListener('keydown', (e) => {
  const t = e.target;
  if (t.classList?.contains('cap-in') && e.key === 'Enter' && !e.shiftKey && !t.dataset.ml && !e.isComposing) {
    e.preventDefault();
    if (t.form.requestSubmit) t.form.requestSubmit(); else t.form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    return;
  }
  if (t.id === 'dlg-in' && e.key === 'Enter') {
    e.preventDefault();
    const items = UI.dlg?.items || [];
    const i = items.findIndex((it) => it.bold);
    if (i >= 0) A.dlgBtn({ i });
    return;
  }
  if (e.key === 'Escape') {
    if (UI.dlg) { UI.dlg = null; renderOverlay(); } else if (UI.guide) A.closeGuide(); else if (topSheet()) closeSheet();
    return;
  }
  if (t.dataset && (t.dataset.blk || t.dataset.ntitle)) noteKey(e);
  if (t.dataset?.tpl !== undefined && e.key === 'Enter') { e.preventDefault(); A.addTplItem({ id: t.dataset.id }); }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.tagName === 'TEXTAREA' && t.classList.contains('grow')) grow(t);
  const el = t.closest('[data-in]');
  if (el && IN[el.dataset.in]) { IN[el.dataset.in](el.value, el.dataset, el); save(); }
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-ch]');
  if (el && CH[el.dataset.ch]) { CH[el.dataset.ch](el.value, el.dataset, el); save(); }
});

// Langes Drücken auf den Senden-Pfeil (Schnellnotiz direkt zuordnen)
let longTimer = null;
document.addEventListener('pointerdown', (e) => {
  const btn = e.target.closest('[data-long]');
  if (!btn) return;
  longFired = false;
  clearTimeout(longTimer);
  longTimer = setTimeout(() => {
    const ta = btn.form.querySelector('textarea');
    const v = trim(ta.value);
    if (!v) return;
    longFired = true;
    ta.value = '';
    grow(ta);
    ta.blur();
    if (navigator.vibrate) navigator.vibrate(15);
    A[btn.dataset.long](v);
  }, 450);
});
['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => document.addEventListener(ev, () => clearTimeout(longTimer)));

// Wischen: rechts = löschen, links = Funktion
let swS = null;
document.addEventListener('pointerdown', (e) => {
  const fg = e.target.closest('.sw-fg');
  if (!fg || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.target.closest('input, textarea, select, .keepfocus')) return;
  const el = fg.parentElement;
  swS = { fg, el, x: e.clientX, y: e.clientY, dx: 0, active: false, pid: e.pointerId, w: el.offsetWidth };
});
document.addEventListener('pointermove', (e) => {
  if (!swS || e.pointerId !== swS.pid) return;
  const dx = e.clientX - swS.x;
  const dy = e.clientY - swS.y;
  if (!swS.active) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { swS = null; return; }
    if (Math.abs(dx) < 10) return;
    if ((dx > 0 && !swS.el.dataset.del) || (dx < 0 && !swS.el.dataset.fn)) { swS = null; return; }
    swS.active = true;
    swS.el.classList.remove('snap');
    try { swS.fg.setPointerCapture(e.pointerId); } catch (err) { /* */ }
  }
  let d = dx;
  if (d > 0 && !swS.el.dataset.del) d = 0;
  if (d < 0 && !swS.el.dataset.fn) d = 0;
  swS.dx = d;
  const th = Math.min(110, swS.w * 0.32);
  swS.fg.style.transform = `translateX(${d}px)`;
  swS.el.classList.toggle('sw-r', d > 0);
  swS.el.classList.toggle('sw-l', d < 0);
  swS.el.classList.toggle('sw-go', Math.abs(d) > th);
});
function swEnd(e) {
  if (!swS || e.pointerId !== swS.pid) return;
  const s = swS;
  swS = null;
  if (!s.active) return;
  swBlock = true;
  setTimeout(() => { swBlock = false; }, 300);
  const th = Math.min(110, s.w * 0.32);
  s.el.classList.add('snap');
  if (Math.abs(s.dx) > th) {
    const right = s.dx > 0;
    s.fg.style.transform = `translateX(${right ? s.w : -s.w}px)`;
    const name = right ? s.el.dataset.del : s.el.dataset.fn;
    setTimeout(() => {
      s.fg.style.transform = '';
      s.el.classList.remove('sw-r', 'sw-l', 'sw-go');
      if (A[name]) A[name]({ id: s.el.dataset.id, x: s.el.dataset.x }, s.el, e);
    }, right ? 180 : 140);
  } else {
    s.fg.style.transform = '';
    setTimeout(() => s.el.classList.remove('sw-r', 'sw-l', 'sw-go'), 220);
  }
}
document.addEventListener('pointerup', swEnd);
document.addEventListener('pointercancel', swEnd);

// Speicher beim Verlassen sichern, Archiv aufräumen
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else { purgeArchive(); render(); } });
window.matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', applyTheme);

// ---------------------------------------------------------------- Start
if (!S.templates.length && !S.templatesSeeded) { seedTemplates(false); S.templatesSeeded = true; }
purgeArchive();
applyTheme();
if (!history.state) history.replaceState({ d: 0 }, '', location.hash || '#/');
currentHash = location.hash;
render();
if (!isStandalone() && !localStorage.getItem(GUIDE_KEY)) { UI.guide = true; renderOverlay(); }
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline-Fähigkeit optional */ });
}
if (navigator.storage?.persist) navigator.storage.persist().catch(() => { /* */ });
