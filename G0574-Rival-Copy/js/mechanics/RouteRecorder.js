/**
 * RouteRecorder.js
 * Records the player's movement path ({ x, y, angle, time }) during Round 1.
 */
class RouteRecorder {
  constructor(sampleInterval = 0.03) {
    this.sampleInterval = sampleInterval;
    this.isRecording = false;
    this.samples = [];
    this.elapsed = 0;
    this.accumulator = 0;
  }

  start() {
    this.isRecording = true;
    this.samples = [];
    this.elapsed = 0;
    this.accumulator = 0;
  }

  record(dt, car) {
    if (!this.isRecording) return;
    this.elapsed += dt;
    this.accumulator += dt;

    if (this.samples.length === 0 || this.accumulator >= this.sampleInterval) {
      this.accumulator = 0;
      this.samples.push({
        x: car.x,
        y: car.y,
        angle: car.angle,
        time: this.elapsed
      });
    }
  }

  stop() {
    this.isRecording = false;
  }

  clear() {
    this.isRecording = false;
    this.samples = [];
    this.elapsed = 0;
    this.accumulator = 0;
  }

  getRoute() {
    return this.samples;
  }
}
