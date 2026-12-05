/**
 * RouteReplay.js
 * Replays a recorded route on the RivalCar with smooth time-based interpolation.
 */
class RouteReplay {
  constructor() {
    this.isReplaying = false;
    this.route = [];
    this.elapsed = 0;
    this.cursor = 0;
    this.finished = false;
  }

  load(route) {
    this.route = route || [];
    this.elapsed = 0;
    this.cursor = 0;
    this.finished = false;
  }

  start() {
    this.isReplaying = this.route.length > 0;
    this.elapsed = 0;
    this.cursor = 0;
    this.finished = false;
  }

  update(dt, rivalCar) {
    if (!this.isReplaying || this.route.length === 0) return;

    this.elapsed += dt;

    while (
      this.cursor < this.route.length - 1 &&
      this.route[this.cursor + 1].time <= this.elapsed
    ) {
      this.cursor++;
    }

    if (this.cursor >= this.route.length - 1) {
      const last = this.route[this.route.length - 1];
      rivalCar.x = last.x;
      rivalCar.y = last.y;
      rivalCar.angle = last.angle;
      this.isReplaying = false;
      this.finished = true;
      return;
    }

    const curr = this.route[this.cursor];
    const next = this.route[this.cursor + 1];
    const span = Math.max(0.0001, next.time - curr.time);
    const t = Math.max(0, Math.min(1, (this.elapsed - curr.time) / span));

    rivalCar.x = curr.x + (next.x - curr.x) * t;
    rivalCar.y = curr.y + (next.y - curr.y) * t;
    rivalCar.angle = curr.angle + (next.angle - curr.angle) * t;
  }

  stop() {
    this.isReplaying = false;
  }
}
