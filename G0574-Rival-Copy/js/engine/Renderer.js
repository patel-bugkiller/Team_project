/**
 * Renderer.js
 * Renders the dark neon racing arena, grid, track boundaries, barriers, and vehicles.
 */
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  clear() {
    this.ctx.fillStyle = "#040711";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  render(level, playerCar, rivalCar, replayRoute = null) {
    this.clear();
    this._drawRacingGrid();

    if (level) {
      this._drawTrackBoundaries(level);
      this._drawBarriers(level.barriers || []);
      this._drawFinishZone(level.finish);
    }

    if (replayRoute && replayRoute.length > 1) {
      this._drawReplayTrail(replayRoute);
    }

    if (rivalCar) {
      rivalCar.draw(this.ctx);
    }

    if (playerCar) {
      playerCar.draw(this.ctx);
    }
  }

  _drawRacingGrid() {
    const ctx = this.ctx;
    const step = 40;
    ctx.strokeStyle = "rgba(0, 240, 255, 0.06)";
    ctx.lineWidth = 1;

    for (let x = 0; x <= this.canvas.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.canvas.height);
      ctx.stroke();
    }

    for (let y = 0; y <= this.canvas.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.canvas.width, y);
      ctx.stroke();
    }
  }

  _drawTrackBoundaries(level) {
    const ctx = this.ctx;
    const pad = 16;
    ctx.save();
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 3;
    ctx.shadowColor = "rgba(0, 240, 255, 0.55)";
    ctx.shadowBlur = 10;
    ctx.strokeRect(pad, pad, this.canvas.width - pad * 2, this.canvas.height - pad * 2);
    ctx.restore();
  }

  _drawBarriers(barriers) {
    const ctx = this.ctx;
    for (const b of barriers) {
      ctx.save();
      ctx.fillStyle = b.moving ? "#1e1638" : "#121b36";
      ctx.strokeStyle = b.moving ? "#f59e0b" : "#ff2a85";
      ctx.lineWidth = 2;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      if (b.moving) {
        ctx.fillStyle = "rgba(245, 158, 11, 0.35)";
        ctx.fillRect(b.x + 6, b.y + b.h / 2 - 3, b.w - 12, 6);
      }
      ctx.restore();
    }
  }

  _drawFinishZone(finish) {
    if (!finish) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = "rgba(34, 197, 94, 0.16)";
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2;
    ctx.fillRect(finish.x, finish.y, finish.w, finish.h);
    ctx.strokeRect(finish.x, finish.y, finish.w, finish.h);
    ctx.restore();
  }

  _drawReplayTrail(route) {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 42, 133, 0.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(route[0].x, route[0].y);
    for (let i = 1; i < route.length; i++) {
      ctx.lineTo(route[i].x, route[i].y);
    }
    ctx.stroke();
    ctx.restore();
  }
}
