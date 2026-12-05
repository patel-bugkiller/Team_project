/**
 * GameLoop.js
 * Manages the requestAnimationFrame loop and delta-time calculation.
 */
class GameLoop {
  constructor(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.lastTimestamp = 0;
    this.rafId = null;
    this.running = false;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();

    const tick = (timestamp) => {
      if (!this.running) return;
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
      this.lastTimestamp = timestamp;

      this.updateFn(dt);
      this.renderFn();

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
