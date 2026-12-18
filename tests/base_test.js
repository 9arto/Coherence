/* Tests des données (sans navigateur) : node tests/base_test.js */
const assert = require('assert');
const store = {};
globalThis.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
require('../js/store.js');
const D = globalThis.App.data, db = globalThis.App.db;

// Données vides ou abîmées → valeurs par défaut, rien ne plante
assert.deepStrictEqual(D.normalize(null).settings.duree, 5);
assert.strictEqual(D.normalize({ sessions: [{ d: 'x', dur: 3 }, { d: '2026-12-01T08:00:00Z', dur: 300 }] }).sessions.length, 1);

// Statistiques : 3 séances aujourd'hui, série de 2 jours
const now = new Date('2026-12-18T20:00:00');
const mk = (iso, dur) => ({ d: new Date(iso).toISOString(), dur, plan: 300, r: '5-5', f: null });
const data = D.normalize({ sessions: [mk('2026-12-17T08:00:00', 300), mk('2026-12-18T08:00:00', 300), mk('2026-12-18T12:00:00', 290), mk('2026-12-18T18:00:00', 300), mk('2026-12-18T19:00:00', 100)] });
const st = D.stats(data, now);
assert.strictEqual(st.today, 3);
assert.strictEqual(st.streak, 2);
assert.strictEqual(st.week.length, 7);

// Import = fusion sans doublon ni perte
db.load(); db.state = data; const n = db.state.sessions.length;
assert.strictEqual(db.importJson(db.exportJson()), 0);
assert.strictEqual(db.state.sessions.length, n);

// Agenda : 3 rappels quotidiens
const ics = D.ics(['08:00', '12:00', '18:00'], now);
assert.strictEqual((ics.match(/RRULE:FREQ=DAILY/g) || []).length, 3);
console.log('base_test : OK');
