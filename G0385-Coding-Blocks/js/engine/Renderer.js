/**
 * Renderer.js
 * Handles all 2D HTML5 Canvas drawing for the arena, tiles, goal, obstacles, and robot.
 */
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  clear() {
    this.ctx.fillStyle = "#0b1220";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  render(level, robot, elapsedTime) {
    this.clear();
    if (!level) return;

    const layout = this._computeGridLayout(level.cols, level.rows);
    this._drawGrid(level, layout);
    this._drawObstacles(level.obstacles, layout);
    this._drawGoal(level.goal, layout, elapsedTime);

    if (robot) {
      robot.draw(this.ctx, layout);
    }
  }

  _computeGridLayout(cols, rows) {
    const padding = 28;
    const availW = this.canvas.width - padding * 2;
    const availH = this.canvas.height - padding * 2;
    const tileSize = Math.floor(Math.min(availW / cols, availH / rows));
    const gridW = tileSize * cols;
    const gridH = tileSize * rows;
    const offsetX = Math.floor((this.canvas.width - gridW) / 2);
    const offsetY = Math.floor((this.canvas.height - gridH) / 2);

    return { tileSize, offsetX, offsetY, gridW, gridH };
  }

  _drawGrid(level, { tileSize, offsetX, offsetY, gridW, gridH }) {
    const ctx = this.ctx;

    // Arena backdrop
    ctx.fillStyle = "#111c33";
    ctx.fillRect(offsetX - 6, offsetY - 6, gridW + 12, gridH + 12);

    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const x = offsetX + c * tileSize;
        const y = offsetY + r * tileSize;
        const isEven = (r + c) % 2 === 0;
        ctx.fillStyle = isEven ? "#172542" : "#1b2b4b";
        ctx.fillRect(x, y, tileSize, tileSize);

        ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, tileSize, tileSize);
      }
    }
  }

  _drawObstacles(obstacles, { tileSize, offsetX, offsetY }) {
    const ctx = this.ctx;
    const margin = Math.max(4, Math.floor(tileSize * 0.1));

    for (const obs of obstacles) {
      const x = offsetX + obs.col * tileSize + margin;
      const y = offsetY + obs.row * tileSize + margin;
      const size = tileSize - margin * 2;

      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.roundRect(x, y, size, size, 8);
      ctx.fill();

      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  _drawGoal(goal, { tileSize, offsetX, offsetY }, elapsedTime) {
    if (!goal) return;
    const ctx = this.ctx;
    const cx = offsetX + goal.col * tileSize + tileSize / 2;
    const cy = offsetY + goal.row * tileSize + tileSize / 2;
    const pulse = 0.85 + Math.sin(elapsedTime * 4) * 0.12;
    const radius = (tileSize * 0.32) * pulse;

    ctx.save();
    ctx.fillStyle = "rgba(34, 197, 94, 0.22)";
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#dcfce7";
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
