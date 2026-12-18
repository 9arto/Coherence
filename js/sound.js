/* Cohérence — SONS synthétisés (aucun fichier audio, marche hors ligne).
   iPhone : navigator.audioSession.type = 'playback' fait sonner même interrupteur sur silencieux (iOS 16.4+).
   Le son doit être « débloqué » par un toucher (bouton Commencer) : App.sound.unlock(). */
window.App = window.App || {};
App.sound = {
  ctx: null,
  unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state !== 'running') this.ctx.resume();
      // Un son vide pour finir de débloquer sur iOS.
      const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource();
      s.buffer = b; s.connect(this.ctx.destination); s.start(0);
    } catch (e) {}
  },
  note(freq, at, vol, len, type) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, at);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(c.destination);
    o.start(at); o.stop(at + len + 0.05);
  },
  /* inhale = true : début d'inspiration ; false : début d'expiration. */
  phase(kind, inhale) {
    if (kind === 'off' || !this.ctx) return;
    if (this.ctx.state !== 'running') this.ctx.resume();
    const t = this.ctx.currentTime + 0.02;
    if (kind === 'bell') {
      const f = inhale ? 523.25 : 392.0;
      [1, 2.02, 3.01].forEach((m, i) => this.note(f * m, t, i ? 0.1 / i : 0.32, inhale ? 2.5 : 2.8));
    } else if (kind === 'chime') {
      (inhale ? [587.33, 880.0] : [783.99, 523.25]).forEach((f, i) => this.note(f, t + i * 0.15, 0.22, 1.8, 'triangle'));
    } else {
      this.note(inhale ? 660 : 440, t, 0.2, 0.4);
    }
  },
  finish(kind) {
    if (kind === 'off' || !this.ctx) return;
    const t = this.ctx.currentTime + 0.02;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.note(f, t + i * 0.18, 0.2, 2.5));
  },
  preview(kind) { this.unlock(); this.phase(kind, true); }
};
