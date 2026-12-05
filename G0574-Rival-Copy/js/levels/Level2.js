/**
 * Level2.js
 * Level 2: Cyber Chicane (shifting geometry with moving barriers).
 */
const Level2 = {
  id: 2,
  name: "Cyber Chicane",
  playerStart: { x: 90, y: 230, angle: 0 },
  rivalStart: { x: 90, y: 290, angle: 0 },
  finish: { x: 700, y: 200, w: 60, h: 120 },
  countdownDuration: 25,
  elapsedTime: 0,
  barriers: [
    { x: 250, y: 120, baseY: 120, w: 40, h: 180, moving: true, amplitude: 75, speed: 2.0, phase: 0 },
    { x: 420, y: 200, baseY: 200, w: 40, h: 180, moving: true, amplitude: 85, speed: 2.4, phase: Math.PI },
    { x: 570, y: 100, w: 40, h: 180, moving: false }
  ],

  reset() {
    this.elapsedTime = 0;
    for (const b of this.barriers) {
      if (b.moving) {
        b.y = b.baseY + Math.sin(b.phase) * b.amplitude;
      }
    }
  },

  update(dt) {
    this.elapsedTime += dt;
    for (const b of this.barriers) {
      if (b.moving) {
        b.y = b.baseY + Math.sin(this.elapsedTime * b.speed + b.phase) * b.amplitude;
      }
    }
  }
};
