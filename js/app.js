/* Cohérence — écrans, séance guidée, démarrage.
   Boutons : data-act="<action>" (+ data-v) → App.actions[...] (jamais onclick : la CSP le bloque).
   Pas de style="…" dans le HTML : les tailles calculées sont posées en JS après coup (el.style). */
window.App = window.App || {};
App.VERSION = '1.1.1';
App.actions = App.actions || {};

(() => {
  const D = App.data, db = App.db, I = App.icon;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (sec) => { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const seg = (act, items, cur) => '<div class="segmented" role="group">' + items.map(([v, l]) =>
    '<button type="button" data-act="' + act + '" data-v="' + esc(v) + '" class="' + (String(v) === String(cur) ? 'active' : '') + '" aria-pressed="' + (String(v) === String(cur)) + '">' + esc(l) + '</button>').join('') + '</div>';
  const orb = (cls, id) => '<div class="orb-wrap ' + (cls || '') + '"' + (id ? ' id="' + id + '"' : '') + ' aria-hidden="true"><div class="orb-h1"></div><div class="orb-h2"></div><div class="orb-core"></div></div>';
  const greet = () => { const h = new Date().getHours(); return h < 5 ? 'Bonsoir' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir'; };

  function toast(msg) {
    const old = $('.toast'); if (old) old.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  App.toast = toast;

  /* ---------------- Écrans ---------------- */
  App.TABS = [['respirer', 'Respirer', 'wind'], ['suivi', 'Suivi', 'chart'], ['reglages', 'Réglages', 'sliders']];
  let tab = 'respirer';

  const screens = {
    respirer() {
      const s = db.state.settings, st = D.stats(db.state), R = D.RYTHMES[s.rythme];
      const dots = Array.from({ length: D.GOAL }, (_, i) => '<i class="' + (i < st.today ? 'on' : '') + '"></i>').join('');
      return '<div class="top"><span class="eyebrow">Cohérence cardiaque</span><span class="progress-pill" aria-label="' + st.today + ' séances sur ' + D.GOAL + ' aujourd\'hui"><span class="dots">' + dots + '</span>' + Math.min(st.today, 99) + '/' + D.GOAL + '</span></div>'
        + '<h1 class="title">' + greet() + '</h1><p class="lead">Prenez ' + s.duree + ' minutes pour respirer.</p>'
        + '<div class="hero">' + orb('idle') + '</div>'
        + '<button type="button" class="pill" data-act="settings.open" aria-label="Régler la séance">'
        + '<span>' + s.duree + ' min<small>Durée</small></span><span>' + R.label + '<small>Rythme</small></span><span>' + D.SONS[s.son] + '<small>Son</small></span></button>'
        + '<button type="button" class="btn-cta btn-block mt-14" data-act="session.start">Commencer</button>'
        + (standalone() ? '' : '<div class="install">' + I('download') + '<div><b>Installer sur l\'iPhone.</b> Dans Safari : Partager, puis « Sur l\'écran d\'accueil ». Plein écran, et ça marche sans réseau.</div></div>');
    },

    suivi() {
      const st = D.stats(db.state);
      const max = Math.max(5, ...st.week.map((w) => w.min));
      const bars = st.week.map((w) => '<div class="bar' + (w.today ? ' today' : '') + '"><i class="' + (w.min ? '' : 'zero') + '" data-h="' + Math.round(78 * w.min / max) + '"></i><span>' + w.label + '</span></div>').join('');
      // Anneau du jour : 3 arcs séparés
      const C = 2 * Math.PI * 32, gap = 7, len = C / D.GOAL - gap;
      const ring = '<svg class="today-ring" viewBox="0 0 76 76" aria-hidden="true">' + Array.from({ length: D.GOAL }, (_, i) =>
        '<circle class="seg' + (i < st.today ? ' on' : '') + '" cx="38" cy="38" r="32" stroke-dasharray="' + len.toFixed(1) + ' ' + (C - len).toFixed(1) + '" stroke-dashoffset="' + (-(i * C / D.GOAL + gap / 2)).toFixed(1) + '"/>').join('') + '</svg>';
      const list = db.state.sessions.slice(-12).reverse().map((x) => {
        const ok = D.complete(x);
        return '<li><div><div class="what">' + Math.max(1, Math.round(x.dur / 60)) + ' min · ' + D.RYTHMES[x.r].label + '</div><div class="when">' + when(x.d) + '</div></div>'
          + '<span class="st' + (ok ? ' ok' : '') + '">' + (ok ? I('check') : 'Partielle') + '</span></li>';
      }).join('');
      const left = Math.max(0, st.goal - st.today);
      return '<div class="top"><span class="eyebrow">Vos séances</span></div><h1 class="title">Suivi</h1>'
        + '<div class="card today-card mt-20">' + ring + '<div><div class="today-big">' + st.today + ' sur ' + st.goal + '</div><div class="muted">'
        + (left ? 'Encore ' + left + ' séance' + (left > 1 ? 's' : '') + ' aujourd\'hui' : 'Objectif du jour atteint') + '</div></div></div>'
        + '<div class="card stats"><div class="stat"><b>' + st.streak + '</b><span>jour' + (st.streak > 1 ? 's' : '') + ' d\'affilée</span></div>'
        + '<div class="stat"><b>' + st.weekMin + '</b><span>min · 7 jours</span></div>'
        + '<div class="stat"><b>' + (st.calmPct === null ? '–' : st.calmPct + '%') + '</b><span>plus calme</span></div></div>'
        + '<div class="card"><div class="card-h"><h2>7 derniers jours</h2><span>minutes</span></div><div class="bars" role="img" aria-label="Minutes par jour sur 7 jours">' + bars + '</div></div>'
        + '<div class="card"><div class="card-h"><h2>Historique</h2><span>' + st.total + ' séance' + (st.total > 1 ? 's' : '') + '</span></div>'
        + (list ? '<ul class="hist">' + list + '</ul>' : '<p class="empty">Votre première séance apparaîtra ici.</p>') + '</div>';
    },

    reglages() {
      const s = db.state.settings;
      const times = ['Matin', 'Midi', 'Soir'].map((l, i) => '<div><label for="rp' + i + '">' + l + '</label><input type="time" id="rp' + i + '" data-rappel="' + i + '" value="' + esc(s.rappels[i]) + '"></div>').join('');
      return '<div class="top"><span class="eyebrow">Préférences</span></div><h1 class="title">Réglages</h1>'
        + '<div class="label">Apparence</div>' + seg('theme', Object.keys(App.theme.LABELS).map((k) => [k, App.theme.LABELS[k]]), App.theme.get())
        + '<div class="label">Rappels quotidiens</div><div class="group"><div class="inner"><div class="times">' + times + '</div>'
        + '<button type="button" class="btn-soft btn-block mt-14" data-act="rappels">' + I('calendar') + 'Ajouter à mon agenda</button></div></div>'
        + '<p class="foot">Une appli installée depuis Safari ne peut pas programmer ses propres notifications : les rappels passent par votre agenda.</p>'
        + '<div class="label">Sauvegarde</div><div class="group">'
        + '<button type="button" class="row-btn" data-act="export">' + I('share') + '<span>Exporter mes séances</span>' + I('chevron').replace('class="ico"', 'class="ico chev"') + '</button>'
        + '<button type="button" class="row-btn" data-act="import">' + I('upload') + '<span>Importer une sauvegarde</span>' + I('chevron').replace('class="ico"', 'class="ico chev"') + '</button></div>'
        + '<input type="file" id="importFile" class="hidden" accept="application/json,.json">'
        + '<p class="foot">Vos séances restent sur ce téléphone. L\'import ajoute ce qui manque, sans rien effacer.</p>'
        + '<div class="label">À savoir</div><div class="group"><div class="inner info">'
        + '<p>Respirer lentement, <b>vers 6 fois par minute</b>, augmente la variabilité du rythme cardiaque pendant l\'exercice et baisse le stress ressenti. Les synthèses d\'études (Zaccaro 2018, Lehrer 2020, Fincham 2023) trouvent un effet réel mais modeste.</p>'
        + '<p>La règle « 365 » (3 fois par jour, 6 respirations par minute, 5 minutes) est une routine pratique. Ses effets durables souvent annoncés sont peu démontrés.</p>'
        + '<h3>Bien faire</h3><ul><li>Assis, dos droit, épaules relâchées.</li><li>Par le nez, le ventre gonfle à l\'inspiration.</li><li>Sans forcer : si la tête tourne, respirez normalement.</li></ul>'
        + '<p class="small">Ne remplace pas un traitement. Palpitations inhabituelles, douleur dans la poitrine ou anxiété qui gêne le quotidien : parlez-en à un médecin.</p></div></div>'
        + '<div class="version">Cohérence · ' + App.VERSION + '</div>';
    }
  };

  function when(iso) {
    const d = new Date(iso), k = D.dayKey(d), now = new Date();
    const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    if (k === D.dayKey(now)) return 'Aujourd\'hui, ' + hm;
    if (k === D.dayKey(y)) return 'Hier, ' + hm;
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + hm;
  }

  function render() {
    $('#main').innerHTML = screens[tab]();
    document.querySelectorAll('[data-h]').forEach((el) => { el.style.height = el.dataset.h + '%'; });
    $('#tabbar').innerHTML = App.TABS.map(([k, l, ic]) => '<button type="button" data-act="tab" data-v="' + k + '" class="' + (k === tab ? 'active' : '') + '"' + (k === tab ? ' aria-current="page"' : '') + '>' + I(ic) + l + '</button>').join('');
  }
  App.render = render;

  /* ---------------- Séance guidée ----------------
     Tout part de l'horloge (Date.now) : rien ne dérive, et si on quitte l'appli la séance continue ;
     au retour l'écran se recale tout seul. Les sons sont programmés d'avance (voir sound.js). */
  const S = { on: false };
  let wake = null;
  const elapsed = () => ((S.pausedAt || Date.now()) - S.t0 - S.pausedMs) / 1000;

  async function wakeOn() {
    try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { wake = null; }
  }
  function wakeOff() { try { if (wake) wake.release(); } catch (e) {} wake = null; }

  function schedule() {
    App.sound.cancel();
    if (!S.on || S.pausedAt || S.son === 'off' || !App.sound.ctx) return;
    const e = elapsed(), base = App.sound.now() - e;
    for (let k = 0; k < S.cycles * 2; k++) {
      const t = Math.floor(k / 2) * S.cycle + (k % 2 ? S.inS : 0);
      if (t >= e - 0.05) App.sound.phase(S.son, k % 2 === 0, base + t);
    }
    App.sound.finish(S.son, base + S.end);
  }

  function setOrb(core) {
    const E = S.el;
    E.core.style.transform = 'scale(' + core.toFixed(4) + ')';
    E.h1.style.transform = 'scale(' + (core * 1.9).toFixed(4) + ')';
    E.h2.style.transform = 'scale(' + (core * 1.55).toFixed(4) + ')';
  }

  function startSession() {
    const s = db.state.settings, R = D.RYTHMES[s.rythme];
    App.sound.unlock();
    const cycle = R.in + R.out, cycles = Math.max(1, Math.round(s.duree * 60 / cycle));
    Object.assign(S, { on: true, inS: R.in, outS: R.out, cycle, cycles, end: cycles * cycle, son: s.son, r: s.rythme, t0: Date.now() + 3000, pausedAt: null, pausedMs: 0, lastKey: null, startedAt: new Date(Date.now() + 3000) });
    const C = 2 * Math.PI * 49;
    const el = document.createElement('div');
    el.className = 'session'; el.id = 'session'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Séance en cours');
    el.innerHTML = '<div class="s-top"><div class="s-time" id="sTime">' + fmt(S.end) + '</div><div class="s-sub" id="sSub">' + cycles + ' respirations · ' + R.label + '</div></div>'
      + '<div class="s-mid"><div class="s-stage"><svg class="prog" viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="49"/>'
      + '<circle class="fg" id="sProg" cx="50" cy="50" r="49" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '"/></svg>' + orb('', 'sOrb') + '</div>'
      + '<div class="s-phase" id="sLabel" aria-live="polite">Préparez-vous</div><div class="s-count" id="sCount">3</div></div>'
      + '<div class="s-actions"><button type="button" class="round" data-act="session.pause" id="sPause" aria-label="Pause">' + I('pause') + '</button>'
      + '<button type="button" class="round" data-act="session.stop" aria-label="Arrêter">' + I('x') + '</button></div>';
    document.body.appendChild(el);
    document.body.classList.add('in-session');
    const w = $('#sOrb');
    S.C = C; S.el = { time: $('#sTime'), sub: $('#sSub'), prog: $('#sProg'), wrap: w, core: w.querySelector('.orb-core'), h1: w.querySelector('.orb-h1'), h2: w.querySelector('.orb-h2'), label: $('#sLabel'), count: $('#sCount'), pause: $('#sPause') };
    setOrb(1);
    schedule();
    wakeOn();
    loop();
  }

  function loop() {
    if (!S.on || S.pausedAt) return;
    const e = elapsed(), E = S.el;
    if (e < 0) {
      E.count.textContent = Math.ceil(-e);
    } else if (e >= S.end) {
      return finish(true);
    } else {
      const pos = e % S.cycle, inh = pos < S.inS, key = Math.floor(e / S.cycle) * 2 + (inh ? 0 : 1);
      if (key !== S.lastKey) {
        S.lastKey = key;
        E.wrap.classList.toggle('out', !inh);
        E.label.textContent = inh ? 'Inspirez' : 'Expirez';
      }
      const p = inh ? pos / S.inS : (pos - S.inS) / S.outS;
      const ease = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, p));
      setOrb(1 + (inh ? ease : 1 - ease));
      E.count.textContent = Math.ceil(inh ? S.inS - pos : S.cycle - pos);
      E.time.textContent = fmt(S.end - e);
      E.sub.textContent = 'Respiration ' + Math.min(S.cycles, Math.floor(e / S.cycle) + 1) + ' sur ' + S.cycles;
      E.prog.setAttribute('stroke-dashoffset', (S.C * (1 - e / S.end)).toFixed(2));
    }
    S.raf = requestAnimationFrame(loop);
  }

  function pauseSession() {
    if (!S.on) return;
    if (S.pausedAt) { // reprendre
      S.pausedMs += Date.now() - S.pausedAt; S.pausedAt = null;
      App.sound.unlock();
      S.el.pause.innerHTML = I('pause'); S.el.pause.setAttribute('aria-label', 'Pause');
      S.lastKey = null;
      schedule();
      wakeOn();
      loop();
    } else {
      S.pausedAt = Date.now();
      cancelAnimationFrame(S.raf);
      App.sound.cancel();
      S.el.pause.innerHTML = I('play'); S.el.pause.setAttribute('aria-label', 'Reprendre');
      S.el.label.textContent = 'En pause';
      S.el.count.textContent = '';
    }
  }

  function finish(full) {
    if (!S.on) return;
    const e = elapsed();
    const done = full ? S.end : Math.max(0, Math.floor(e));
    S.on = false;
    cancelAnimationFrame(S.raf);
    wakeOff();
    // Fin normale : la cloche de fin est déjà programmée. Retour tardif dans l'appli : on la rejoue maintenant.
    if (!full || e - S.end > 1.5) App.sound.cancel();
    if (full && e - S.end > 1.5) App.sound.finish(S.son);
    const el = $('#session'); if (el) el.remove();
    document.body.classList.remove('in-session');
    if (done >= 60) {
      db.addSession({ d: S.startedAt.toISOString(), dur: done, plan: S.end, r: S.r, f: null });
      openDone(full, done);
    }
    render();
  }

  /* ---------------- Fenêtres du bas ---------------- */
  function openSheet(html) {
    const bd = $('#sheetBackdrop'); bd.querySelector('.sheet-panel').innerHTML = '<div class="grabber"></div>' + html; bd.classList.add('open');
  }
  function closeSheet() { $('#sheetBackdrop').classList.remove('open'); }

  function settingsSheet() {
    const s = db.state.settings, R = D.RYTHMES[s.rythme];
    return '<h2 class="sheet-title">Votre séance</h2>'
      + '<div class="label">Durée</div>' + seg('set.duree', D.DUREES.map((d) => [d, d + ' min']), s.duree)
      + '<div class="label">Rythme · inspirer, expirer (secondes)</div>' + seg('set.rythme', Object.keys(D.RYTHMES).map((k) => [k, D.RYTHMES[k].label]), s.rythme)
      + '<p class="hint">' + esc(R.hint) + '</p>'
      + '<div class="label">Son</div>' + seg('set.son', Object.keys(D.SONS).map((k) => [k, D.SONS[k]]), s.son)
      + '<button type="button" class="btn-cta btn-block mt-28" data-act="sheet.close">OK</button>';
  }

  function openDone(full, sec) {
    const n = Math.round(sec / S.cycle);
    openSheet('<div class="center"><div class="done-orb">' + orb('idle') + '</div><h2 class="sheet-title">' + (full ? 'Séance terminée' : 'Séance enregistrée') + '</h2>'
      + '<p class="muted mt-8">' + fmt(sec) + ' · ' + n + ' respiration' + (n > 1 ? 's' : '') + '</p></div>'
      + '<div class="label center">Comment vous sentez-vous ?</div>'
      + '<div class="feel"><button type="button" data-act="feel" data-v="mieux">Plus calme</button><button type="button" data-act="feel" data-v="pareil">Pareil</button><button type="button" data-act="feel" data-v="moins">Moins bien</button></div>'
      + '<button type="button" class="btn-cta btn-block" data-act="sheet.close">Terminer</button>');
  }

  /* ---------------- Fichiers (agenda, sauvegarde) ---------------- */
  async function shareFile(name, type, text) {
    const file = new File([text], name, { type });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  /* ---------------- Actions ---------------- */
  const refreshSheet = () => { $('#sheetBackdrop .sheet-panel').innerHTML = '<div class="grabber"></div>' + settingsSheet(); render(); };
  Object.assign(App.actions, {
    tab: (v) => { tab = v; render(); window.scrollTo(0, 0); },
    'settings.open': () => openSheet(settingsSheet()),
    'set.duree': (v) => { db.state.settings.duree = +v; db.save(); refreshSheet(); },
    'set.rythme': (v) => { db.state.settings.rythme = v; db.save(); refreshSheet(); },
    'set.son': (v) => { db.state.settings.son = v; db.save(); refreshSheet(); App.sound.preview(v); },
    theme: (v) => { App.theme.set(v); render(); },
    'session.start': startSession,
    'session.pause': pauseSession,
    'session.stop': () => finish(false),
    feel: (v, btn) => {
      const last = db.state.sessions[db.state.sessions.length - 1];
      if (last) { last.f = v; db.save(); }
      btn.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    },
    'sheet.close': () => { closeSheet(); render(); },
    rappels: () => shareFile('rappels-coherence.ics', 'text/calendar', D.ics(db.state.settings.rappels)),
    export: () => shareFile('coherence-sauvegarde-' + D.dayKey(new Date()) + '.json', 'application/json', db.exportJson()),
    import: () => $('#importFile').click()
  });

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-act]');
    if (!b) { if (ev.target.id === 'sheetBackdrop') { closeSheet(); render(); } return; }
    const fn = App.actions[b.dataset.act];
    if (fn) fn(b.dataset.v, b);
  });
  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.dataset.rappel !== undefined && /^\d{2}:\d{2}$/.test(t.value)) { db.state.settings.rappels[+t.dataset.rappel] = t.value; db.save(); }
    if (t.id === 'importFile' && t.files[0]) {
      t.files[0].text().then((txt) => { const n = db.importJson(txt); toast(n ? n + ' séance' + (n > 1 ? 's' : '') + ' ajoutée' + (n > 1 ? 's' : '') : 'Rien de nouveau dans ce fichier'); render(); })
        .catch(() => toast('Fichier illisible'));
      t.value = '';
    }
  });
  // Retour dans l'appli pendant une séance : on garde l'écran allumé et on recale les sons sur l'horloge.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !S.on) return;
    wakeOn();
    if (S.pausedAt || !App.sound.ctx) return;
    App.sound.ctx.resume().catch(() => {}).then(() => { if (S.on && !S.pausedAt && elapsed() < S.end) schedule(); });
  });

  db.load();
  render();
  if (App.update) App.update.init();
})();
