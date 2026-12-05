/**
 * Sound.js
 * Lightweight Web Audio API synthesizer for educational puzzle sound effects (zero external assets).
 */
class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _playTone(freq, duration, type = "sine", volume = 0.08, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playClick() {
    this._playTone(520, 0.06, "triangle", 0.06);
  }

  playStep() {
    this._playTone(340, 0.08, "sine", 0.07);
  }

  playTurn() {
    this._playTone(440, 0.07, "triangle", 0.06);
  }

  playError() {
    this._playTone(180, 0.18, "sawtooth", 0.07);
  }

  playWin() {
    this._playTone(523.25, 0.12, "triangle", 0.08, 0);
    this._playTone(659.25, 0.12, "triangle", 0.08, 0.1);
    this._playTone(783.99, 0.22, "triangle", 0.09, 0.2);
  }
}
