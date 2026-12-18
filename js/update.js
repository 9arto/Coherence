/* Cohérence — mise à jour de l'appli (même principe que En soi et Kinetiks).
   Une nouvelle version se télécharge en arrière-plan, puis un bandeau « Nouvelle version · Installer »
   propose de l'installer. Jamais de rechargement forcé pendant une séance. */
window.App = window.App || {};
App.update = {
  reg: null,
  init() {
    if (!('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    const hadController = !!sw.controller;
    let reloaded = false;
    sw.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    sw.register('sw.js').then((reg) => {
      this.reg = reg;
      if (reg.waiting && sw.controller) this.show();
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', () => { if (w.state === 'installed' && sw.controller) this.show(); });
      });
      const check = () => reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      setInterval(check, 30 * 60 * 1000);
    }).catch(() => {});
  },
  show() {
    if (document.getElementById('updateBar')) return;
    const bar = document.createElement('div');
    bar.id = 'updateBar';
    bar.className = 'update-bar';
    bar.setAttribute('role', 'status');
    bar.innerHTML = App.icon('download')
      + '<div class="update-txt"><b>Nouvelle version</b></div>'
      + '<button type="button" class="btn-primary update-btn" data-act="update.apply">Installer</button>'
      + '<button type="button" class="btn-icon" aria-label="Plus tard" data-act="update.later">' + App.icon('x') + '</button>';
    document.body.appendChild(bar);
    document.body.classList.add('has-update');
    requestAnimationFrame(() => bar.classList.add('show'));
  },
  apply() {
    const btn = document.querySelector('#updateBar .update-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Installation…'; }
    const w = this.reg && this.reg.waiting;
    if (w) w.postMessage('SKIP_WAITING');
    else location.reload();
    setTimeout(() => location.reload(), 4000);
  },
  later() {
    const bar = document.getElementById('updateBar');
    if (bar) bar.remove();
    document.body.classList.remove('has-update');
  }
};
App.actions = App.actions || {};
App.actions['update.apply'] = () => App.update.apply();
App.actions['update.later'] = () => App.update.later();
