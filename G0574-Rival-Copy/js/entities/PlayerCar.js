/**
 * PlayerCar.js
 * Represents the player-controlled neon racing vehicle.
 */
class PlayerCar {
  constructor(x = 120, y = 260, angle = 0) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = 0;
    this.maxSpeed = 260;
    this.accel = 320;
    this.friction = 180;
    this.turnSpeed = 3.2;
    this.radius = 14;
  }

  reset(x, y, angle = 0) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = 0;
  }

  update(dt, input) {
    if (input.isAccelerating()) {
      this.speed = Math.min(this.maxSpeed, this.speed + this.accel * dt);
    } else if (input.isBraking()) {
      this.speed = Math.max(-this.maxSpeed * 0.5, this.speed - this.accel * dt);
    } else {
      if (this.speed > 0) {
        this.speed = Math.max(0, this.speed - this.friction * dt);
      } else if (this.speed < 0) {
        this.speed = Math.min(0, this.speed + this.friction * dt);
      }
    }

    if (Math.abs(this.speed) > 5) {
      const dir = this.speed >= 0 ? 1 : -1;
      if (input.isTurningLeft()) {
        this.angle -= this.turnSpeed * dt * dir;
      }
      if (input.isTurningRight()) {
        this.angle += this.turnSpeed * dt * dir;
      }
    }

    this.x += Math.cos(this.angle) * this.speed * dt;
    this.y += Math.sin(this.angle) * this.speed * dt;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.shadowColor = "rgba(0, 240, 255, 0.7)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#00f0ff";
    ctx.beginPath();
    ctx.roundRect(-16, -10, 32, 20, 5);
    ctx.fill();

    // Windshield
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#04121f";
    ctx.fillRect(2, -7, 8, 14);

    ctx.restore();
  }
}
