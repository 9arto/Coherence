/* Cohérence — écrans, séance guidée, démarrage.
   Boutons : data-act="<action>" (+ data-v) → App.actions[...] (jamais onclick : la CSP le bloque).
   Pas de style="…" dans le HTML : les tailles calculées sont posées en JS après coup (el.style). */
window.App = window.App || {};
App.VERSION = '1.0.0';
App.actions = App.actions || {};

(() => {
  const D = App.data, db = App.db, I = App.icon;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (sec) => { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const seg = (act, items, cur) => '<div class="segmented" role="group">' + items.map(([v, l]) =>
    '<button type="button" data-act="' + act + '" data-v="' + esc(v) + '" class="' + (String(v) === String(cur) ? 'active' : '') + '" aria-pressed="' + (String(v) === String(cur)) + '">' + esc(l) + '</button>').join('') + '</div>';
  const head = (k, t) => '<header class="screen-head"><div class="kicker">' + k + '</div><h1 class="title">' + t + '</h1></header>';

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
      return head('Cohérence cardiaque', 'Respirer')
        + '<div class="card today"><div><div class="today-t">Aujourd\'hui</div><div class="today-v">' + Math.min(st.today, 99) + ' / ' + D.GOAL + ' séances</div></div><div class="dots" aria-hidden="true">' + dots + '</div></div>'
        + '<div class="stage" aria-hidden="true"><div class="ring"></div><div class="orb idle"></div><div class="stage-label"><b>' + s.duree + ' min</b><span>' + R.label + '</span></div></div>'
        + '<div class="sec-t">Durée</div>' + seg('set.duree', D.DUREES.map((d) => [d, d + ' min']), s.duree)
        + '<div class="sec-t">Rythme (inspirer · expirer, en secondes)</div>' + seg('set.rythme', Object.keys(D.RYTHMES).map((k) => [k, D.RYTHMES[k].label]), s.rythme)
        + '<p class="hint">' + esc(R.hint) + '</p>'
        + '<div class="sec-t">Son</div>' + seg('set.son', Object.keys(D.SONS).map((k) => [k, D.SONS[k]]), s.son)
        + '<button type="button" class="btn-primary btn-block mt-20" data-act="session.start">' + I('play') + 'Commencer</button>'
        + (standalone() ? '' : '<div class="card install mt-20">' + I('download') + '<div><b>Installer sur l\'iPhone</b><p class="muted small mt-8">Dans Safari : Partager, puis « Sur l\'écran d\'accueil ». L\'appli s\'ouvre alors en plein écran et marche sans réseau.</p></div></div>');
    },

    suivi() {
      const st = D.stats(db.state);
      const max = Math.max(5, ...st.week.map((w) => w.min));
      const bars = st.week.map((w) => '<div class="bar' + (w.today ? ' today' : '') + '"><i class="' + (w.min ? '' : 'zero') + '" data-h="' + Math.round(80 * w.min / max) + '"></i><span>' + w.label + '</span></div>').join('');
      const list = db.state.sessions.slice(-15).reverse().map((x) => {
        const R = D.RYTHMES[x.r];
        return '<li><div><div>' + Math.max(1, Math.round(x.dur / 60)) + ' min · ' + R.label + '</div><div class="when">' + when(x.d) + '</div></div><span class="tag' + (D.complete(x) ? ' ok' : '') + '">' + (D.complete(x) ? 'Complète' : 'Partielle') + '</span></li>';
      }).join('');
      return head('Vos séances', 'Suivi')
        + '<div class="kpis"><div class="card kpi"><b>' + st.today + '/' + st.goal + '</b><span>aujourd\'hui</span></div>'
        + '<div class="card kpi"><b>' + st.streak + '</b><span>' + (st.streak > 1 ? 'jours d\'affilée' : 'jour d\'affilée') + '</span></div>'
        + '<div class="card kpi"><b>' + st.weekMin + '</b><span>min en 7 jours</span></div></div>'
        + '<div class="card"><div class="h2">7 derniers jours</div><div class="bars" aria-label="Minutes par jour">' + bars + '</div>'
        + '<div class="goal-line">Repère : 3 séances de 5 min par jour, soit 15 min.</div></div>'
        + (st.calmPct !== null ? '<div class="card"><div class="h2">Après la séance</div><p class="muted">Plus calme ' + st.calmPct + ' % des fois (' + st.feltCount + ' réponse' + (st.feltCount > 1 ? 's' : '') + ').</p></div>' : '')
        + '<div class="card"><div class="h2">Dernières séances</div>' + (list ? '<ul class="hist">' + list + '</ul>' : '<p class="empty">Aucune séance pour l\'instant.</p>') + '</div>';
    },

    reglages() {
      const s = db.state.settings;
      const times = ['Matin', 'Midi', 'Soir'].map((l, i) => '<div><label for="rp' + i + '">' + l + '</label><input type="time" id="rp' + i + '" data-rappel="' + i + '" value="' + esc(s.rappels[i]) + '"></div>').join('');
      return head('Préférences', 'Réglages')
        + '<div class="card"><div class="h2">Apparence</div>' + seg('theme', Object.keys(App.theme.LABELS).map((k) => [k, App.theme.LABELS[k]]), App.theme.get()) + '</div>'
        + '<div class="card"><div class="h2">Rappels</div><p class="muted">Une appli installée depuis Safari ne peut pas programmer ses propres notifications. Le plus fiable : 3 rappels quotidiens dans votre agenda.</p>'
        + '<div class="times mt-14">' + times + '</div>'
        + '<button type="button" class="btn-secondary btn-block mt-14" data-act="rappels">' + I('calendar') + 'Ajouter à mon agenda</button></div>'
        + '<div class="card"><div class="h2">Sauvegarde</div><p class="muted">Vos séances restent sur ce téléphone. Exportez-les de temps en temps (Fichiers, iCloud).</p>'
        + '<div class="btn-row mt-14"><button type="button" class="btn-secondary" data-act="export">' + I('share') + 'Exporter</button>'
        + '<button type="button" class="btn-secondary" data-act="import">' + I('upload') + 'Importer</button></div>'
        + '<input type="file" id="importFile" class="hidden" accept="application/json,.json"></div>'
        + '<div class="card info"><div class="h2">À savoir</div>'
        + '<p>Respirer lentement, vers 6 fois par minute, augmente la variabilité du rythme cardiaque pendant l\'exercice et baisse le stress ressenti. Les synthèses d\'études (Zaccaro 2018, Lehrer 2020, Fincham 2023) trouvent un effet réel mais modeste.</p>'
        + '<p>La règle « 365 » (3 fois par jour, 6 respirations par minute, 5 minutes) est une routine pratique. Ses effets durables souvent annoncés (stress plus bas pendant des heures) sont peu démontrés.</p>'
        + '<h3>Bien faire</h3><ul><li>Assis, dos droit, épaules relâchées.</li><li>Par le nez, le ventre gonfle à l\'inspiration.</li><li>Sans forcer : si la tête tourne, reprenez une respiration normale.</li></ul>'
        + '<p class="muted small">Ne remplace pas un traitement. Palpitations inhabituelles, douleur dans la poitrine ou anxiété qui gêne le quotidien : parlez-en à un médecin.</p></div>'
        + '<div class="version">Cohérence · version ' + App.VERSION + '</div>';
    }
  };

  function when(iso) {
    const d = new Date(iso), k = D.dayKey(d), now = new Date();
    const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    if (k === D.dayKey(now)) return 'Aujourd\'hui, ' + hm;
    if (k === D.dayKey(y)) return 'Hier, ' + hm;
    return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + hm;
  }

  function render() {
    $('#main').innerHTML = screens[tab]();
    document.querySelectorAll('[data-h]').forEach((el) => { el.style.height = el.dataset.h + '%'; });
    $('#tabbar').innerHTML = App.TABS.map(([k, l, ic]) => '<button type="button" data-act="tab" data-v="' + k + '" class="' + (k === tab ? 'active' : '') + '"' + (k === tab ? ' aria-current="page"' : '') + '>' + I(ic) + l + '</button>').join('');
  }
  App.render = render;

  /* ---------------- Séance guidée ----------------
     Tout est calculé à partir de l'horloge (pas d'intervalles qui dérivent) :
     la bulle, le temps et les sons restent justes même si le téléphone ralentit. */
  const S = { on: false };
  let wake = null;
  const now = () => performance.now();
  const elapsed = () => ((S.pausedAt || now()) - S.t0 - S.pausedMs) / 1000;

  async function wakeOn() {
    try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { wake = null; }
  }
  function wakeOff() { try { if (wake) wake.release(); } catch (e) {} wake = null; }

  function startSession() {
    const s = db.state.settings, R = D.RYTHMES[s.rythme];
    App.sound.unlock();
    const cycle = R.in + R.out, cycles = Math.max(1, Math.round(s.duree * 60 / cycle));
    Object.assign(S, { on: true, inS: R.in, outS: R.out, cycle, cycles, end: cycles * cycle, son: s.son, r: s.rythme, t0: now() + 3000, pausedAt: null, pausedMs: 0, lastKey: null, startedAt: new Date() });
    const C = 2 * Math.PI * 48;
    const el = document.createElement('div');
    el.className = 'session'; el.id = 'session'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Séance en cours');
    el.innerHTML = '<div class="s-top"><div class="s-time" id="sTime">' + fmt(S.end) + '</div><div class="s-sub" id="sSub">' + cycles + ' respirations · ' + R.label + '</div></div>'
      + '<div class="s-stage"><svg class="prog" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38BDF8"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient></defs>'
      + '<circle class="bg" cx="50" cy="50" r="48"/><circle class="fg" id="sProg" cx="50" cy="50" r="48" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '"/></svg>'
      + '<div class="orb" id="sOrb"></div><div class="stage-label" aria-live="polite"><b id="sLabel">Prêt</b><span id="sCount">3</span></div></div>'
      + '<div class="s-hint" id="sHint">Installez-vous, dos droit.</div>'
      + '<div class="s-actions btn-row"><button type="button" class="btn-secondary" data-act="session.pause" id="sPause">' + I('pause') + 'Pause</button>'
      + '<button type="button" class="btn-secondary" data-act="session.stop">' + I('stop') + 'Arrêter</button></div>';
    document.body.appendChild(el);
    document.body.classList.add('in-session');
    S.C = C; S.el = { time: $('#sTime'), sub: $('#sSub'), prog: $('#sProg'), orb: $('#sOrb'), label: $('#sLabel'), count: $('#sCount'), hint: $('#sHint'), pause: $('#sPause') };
    wakeOn();
    loop();
  }

  function loop() {
    if (!S.on || S.pausedAt) return;
    const e = elapsed(), E = S.el;
    if (e < 0) {
      E.count.textContent = Math.ceil(-e);
      E.orb.style.transform = 'scale(1)';
    } else if (e >= S.end) {
      return finish(true);
    } else {
      const pos = e % S.cycle, inh = pos < S.inS, key = Math.floor(e / S.cycle) * 2 + (inh ? 0 : 1);
      if (key !== S.lastKey) {
        S.lastKey = key;
        App.sound.phase(S.son, inh);
        E.orb.classList.toggle('out', !inh);
        E.label.textContent = inh ? 'Inspirez' : 'Expirez';
        E.hint.textContent = inh ? 'Par le nez, le ventre gonfle.' : 'Doucement, sans forcer.';
        if (key === 0 && wake === null && 'wakeLock' in navigator) wakeOn();
      }
      const p = inh ? pos / S.inS : (pos - S.inS) / S.outS;
      const ease = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, p));
      const scale = 1 + 1.3 * (inh ? ease : 1 - ease);
      E.orb.style.transform = 'scale(' + scale.toFixed(4) + ')';
      E.count.textContent = Math.ceil(inh ? S.inS - pos : S.cycle - pos);
      E.time.textContent = fmt(S.end - e);
      E.sub.textContent = 'Respiration ' + Math.min(S.cycles, Math.floor(e / S.cycle) + 1) + ' / ' + S.cycles;
      E.prog.setAttribute('stroke-dashoffset', (S.C * (1 - e / S.end)).toFixed(2));
    }
    S.raf = requestAnimationFrame(loop);
  }

  function pauseSession() {
    if (!S.on) return;
    if (S.pausedAt) { // reprendre
      S.pausedMs += now() - S.pausedAt; S.pausedAt = null;
      App.sound.unlock();
      S.el.pause.innerHTML = I('pause') + 'Pause';
      S.lastKey = null; // relance le son de la phase en cours
      wakeOn();
      loop();
    } else {
      S.pausedAt = now();
      cancelAnimationFrame(S.raf);
      S.el.pause.innerHTML = I('play') + 'Reprendre';
      S.el.label.textContent = 'Pause';
      S.el.hint.textContent = 'Reprenez quand vous voulez.';
    }
  }

  function finish(full) {
    if (!S.on) return;
    const done = full ? S.end : Math.max(0, Math.floor(elapsed()));
    S.on = false;
    cancelAnimationFrame(S.raf);
    wakeOff();
    const el = $('#session'); if (el) el.remove();
    document.body.classList.remove('in-session');
    if (full) App.sound.finish(S.son);
    if (done >= 60) {
      db.addSession({ d: S.startedAt.toISOString(), dur: done, plan: S.end, r: S.r, f: null });
      openDone(full, done);
    }
    render();
  }

  /* ---------------- Fenêtre du bas ---------------- */
  function openSheet(html) {
    const bd = $('#sheetBackdrop'); bd.querySelector('.sheet-panel').innerHTML = html; bd.classList.add('open');
  }
  function closeSheet() { $('#sheetBackdrop').classList.remove('open'); }

  function openDone(full, sec) {
    const n = Math.round(sec / S.cycle);
    openSheet('<div class="center"><div class="done-ico">' + I('check') + '</div><h2 class="h2">' + (full ? 'Séance terminée' : 'Séance enregistrée') + '</h2>'
      + '<p class="muted">' + fmt(sec) + ' · ' + n + ' respiration' + (n > 1 ? 's' : '') + '</p></div>'
      + '<div class="sec-t center">Comment vous sentez-vous ?</div>'
      + '<div class="feel"><button type="button" data-act="feel" data-v="mieux">Plus calme</button><button type="button" data-act="feel" data-v="pareil">Pareil</button><button type="button" data-act="feel" data-v="moins">Moins bien</button></div>'
      + '<button type="button" class="btn-primary btn-block" data-act="sheet.close">Terminer</button>');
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
  Object.assign(App.actions, {
    tab: (v) => { tab = v; render(); window.scrollTo(0, 0); },
    'set.duree': (v) => { db.state.settings.duree = +v; db.save(); render(); },
    'set.rythme': (v) => { db.state.settings.rythme = v; db.save(); render(); },
    'set.son': (v) => { db.state.settings.son = v; db.save(); render(); App.sound.preview(v); },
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
  // Appli quittée pendant une séance : pause automatique (rien ne tourne « dans le vide »).
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && S.on && !S.pausedAt) pauseSession();
    if (document.visibilityState === 'visible' && S.on) wakeOn();
  });

  db.load();
  render();
  if (App.update) App.update.init();
})();
