/* Cohérence — DONNÉES (tout reste sur le téléphone, clé localStorage « coherence_data »).
   Changer la forme des données = augmenter SCHEMA + conversion sans perte dans normalize() + test.
   Aucune fonction ici ne touche à l'écran : testable seule (tests/base_test.js). */
(function (g) {
  const App = g.App = g.App || {};
  const KEY = 'coherence_data';

  const RYTHMES = {
    '5-5': { in: 5, out: 5, label: '5 · 5', hint: 'Classique : 6 respirations par minute.' },
    '4-6': { in: 4, out: 6, label: '4 · 6', hint: 'Expiration plus longue : souvent plus apaisant. 6 par minute.' },
    '4-4': { in: 4, out: 4, label: '4 · 4', hint: 'Plus facile pour débuter : 7,5 par minute.' }
  };
  const DUREES = [3, 5, 10];
  const SONS = { bell: 'Cloche', chime: 'Carillon', bip: 'Bip', off: 'Muet' };
  const GOAL = 3; // méthode « 365 » : 3 fois par jour

  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  function defaults() {
    return { schema: 1, settings: { duree: 5, rythme: '5-5', son: 'bell', rappels: ['08:00', '12:00', '18:00'] }, sessions: [] };
  }

  /* Accepte n'importe quoi (ancienne version, fichier importé, rien) et rend des données propres, sans rien perdre d'utile. */
  function normalize(raw) {
    const d = defaults();
    if (!raw || typeof raw !== 'object') return d;
    const s = raw.settings || {};
    if (DUREES.includes(+s.duree)) d.settings.duree = +s.duree;
    if (RYTHMES[s.rythme]) d.settings.rythme = s.rythme;
    if (SONS[s.son]) d.settings.son = s.son;
    if (Array.isArray(s.rappels) && s.rappels.length === 3 && s.rappels.every((t) => /^\d{2}:\d{2}$/.test(t))) d.settings.rappels = s.rappels.slice();
    if (Array.isArray(raw.sessions)) {
      d.sessions = raw.sessions
        .filter((x) => x && !isNaN(new Date(x.d)) && +x.dur > 0)
        .map((x) => ({ d: new Date(x.d).toISOString(), dur: Math.round(+x.dur), plan: Math.round(+x.plan || +x.dur), r: RYTHMES[x.r] ? x.r : '5-5', f: ['mieux', 'pareil', 'moins'].includes(x.f) ? x.f : null }))
        .sort((a, b) => a.d < b.d ? -1 : 1);
    }
    return d;
  }

  const complete = (s) => s.dur >= s.plan * 0.9;

  function stats(data, now) {
    now = now ? new Date(now) : new Date();
    const today = dayKey(now);
    const byDay = {};
    data.sessions.forEach((s) => {
      const k = dayKey(s.d);
      byDay[k] = byDay[k] || { n: 0, sec: 0 };
      if (complete(s)) byDay[k].n++;
      byDay[k].sec += s.dur;
    });
    // Série : jours d'affilée avec au moins 1 séance complète, jusqu'à aujourd'hui (ou hier si pas encore faite aujourd'hui).
    let streak = 0;
    const c = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!(byDay[today] && byDay[today].n)) c.setDate(c.getDate() - 1);
    while (byDay[dayKey(c)] && byDay[dayKey(c)].n) { streak++; c.setDate(c.getDate() - 1); }
    // 7 derniers jours
    const L = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const x = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const k = dayKey(x);
      week.push({ key: k, label: L[x.getDay()], min: Math.round(((byDay[k] && byDay[k].sec) || 0) / 60), n: (byDay[k] && byDay[k].n) || 0, today: k === today });
    }
    const felt = data.sessions.filter((s) => s.f);
    return {
      today: (byDay[today] && byDay[today].n) || 0,
      goal: GOAL,
      streak,
      week,
      weekMin: week.reduce((a, w) => a + w.min, 0),
      total: data.sessions.filter(complete).length,
      calmPct: felt.length ? Math.round(100 * felt.filter((s) => s.f === 'mieux').length / felt.length) : null,
      feltCount: felt.length
    };
  }

  /* Rappels quotidiens pour l'agenda (fichier .ics) : 3 événements répétés chaque jour, avec alerte. */
  function ics(times, now) {
    now = now ? new Date(now) : new Date();
    const d = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate());
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const ev = times.map((t, i) => [
      'BEGIN:VEVENT', 'UID:coherence-' + d + '-' + i + '@9arto.github.io', 'DTSTAMP:' + stamp,
      'DTSTART:' + d + 'T' + t.replace(':', '') + '00', 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
      'SUMMARY:Cohérence cardiaque (5 min)', 'DESCRIPTION:https://9arto.github.io/coherence-cardiaque/',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Cohérence cardiaque', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'
    ].join('\r\n'));
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Coherence//FR', 'CALSCALE:GREGORIAN'].concat(ev, ['END:VCALENDAR']).join('\r\n') + '\r\n';
  }

  App.data = { RYTHMES, DUREES, SONS, GOAL, KEY, dayKey, defaults, normalize, complete, stats, ics };

  App.db = {
    state: null,
    load() {
      let raw = null;
      try { raw = JSON.parse(g.localStorage.getItem(KEY) || 'null'); } catch (e) { raw = null; }
      this.state = normalize(raw);
      return this.state;
    },
    save() { try { g.localStorage.setItem(KEY, JSON.stringify(this.state)); return true; } catch (e) { return false; } },
    addSession(s) { this.state.sessions.push(s); this.save(); },
    exportJson() { return JSON.stringify(Object.assign({ app: 'coherence', exported: new Date().toISOString() }, this.state), null, 1); },
    /* Import = fusion : on ajoute les séances qui manquent, on ne supprime rien. */
    importJson(txt) {
      const inc = normalize(JSON.parse(txt));
      const seen = new Set(this.state.sessions.map((s) => s.d));
      let added = 0;
      inc.sessions.forEach((s) => { if (!seen.has(s.d)) { this.state.sessions.push(s); added++; } });
      this.state.sessions.sort((a, b) => a.d < b.d ? -1 : 1);
      this.save();
      return added;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
