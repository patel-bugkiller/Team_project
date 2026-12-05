/**
 * RivalCar.js
 * Represents the AI rival vehicle that will replay the player's recorded route.
 */
class RivalCar {
  constructor(x = 120, y = 310, angle = 0) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.radius = 14;
    this.active = false;
  }

  reset(x, y, angle = 0) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.active = false;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.shadowColor = "rgba(255, 42, 133, 0.7)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#ff2a85";
    ctx.beginPath();
    ctx.roundRect(-16, -10, 32, 20, 5);
    ctx.fill();

    // Windshield
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#1f0412";
    ctx.fillRect(2, -7, 8, 14);

    ctx.restore();
  }
}
