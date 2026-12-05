/**
 * Ship renders a placeholder naval vessel sprite on the Canvas
 * and tracks its assignment/movement state.
 */
class Ship {
  /**
   * @param {object} config
   * @param {string} config.id
   * @param {number} config.nx Normalized X position (0..1)
   * @param {number} config.ny Normalized Y position (0..1)
   * @param {number} config.heading Radians
   * @param {string} config.color Accent hull color
   */
  constructor({ id, nx, ny, heading = 0, color = "#38bdf8" }) {
    this.id = id;
    this.nx = nx;
    this.ny = ny;
    this.heading = heading;
    this.color = color;
    this.state = "AVAILABLE"; // AVAILABLE | EN_ROUTE | DELIVERED
    this.targetIsland = null;
    this.speed = 0.14; // normalized units per second
  }

  /**
   * Assign this ship to sail to a target island.
   * @param {object} island
   */
  assignTo(island) {
    this.targetIsland = island;
    this.state = "EN_ROUTE";
    this.heading = Math.atan2(island.ny - this.ny, island.nx - this.nx);
  }

  /**
   * Advance ship movement when EN_ROUTE.
   * @param {number} dt Delta time in seconds
   * @returns {boolean} True if the ship just arrived this frame
   */
  update(dt) {
    if (this.state !== "EN_ROUTE" || !this.targetIsland) return false;

    const dx = this.targetIsland.nx - this.nx;
    const dy = this.targetIsland.ny - this.ny;
    const dist = Math.hypot(dx, dy);
    const step = this.speed * dt;

    if (dist <= step || dist < 0.01) {
      this.nx = this.targetIsland.nx;
      this.ny = this.targetIsland.ny;
      this.state = "DELIVERED";
      this.targetIsland = null;
      return true;
    }

    this.heading = Math.atan2(dy, dx);
    this.nx += (dx / dist) * step;
    this.ny += (dy / dist) * step;
    return false;
  }

  /**
   * Draw the ship sprite at its current normalized position.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {number} timeSec
   * @param {boolean} isSelected
   */
  render(ctx, width, height, timeSec, isSelected = false) {
    const x = this.nx * width;
    const y = this.ny * height;
    const bob =
      this.state === "DELIVERED" ? 0 : Math.sin(timeSec * 2 + x * 0.02) * 1.5;

    ctx.save();
    ctx.translate(x, y + bob);

    // Selection ring
    if (isSelected) {
      ctx.beginPath();
      ctx.arc(0, 0, 26 + Math.sin(timeSec * 5) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.rotate(this.heading);

    // Subtle wake trail behind stern
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(-34, -8);
    ctx.moveTo(-18, 4);
    ctx.lineTo(-34, 8);
    ctx.strokeStyle = "rgba(186, 230, 253, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Hull
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(6, -9);
    ctx.lineTo(-16, -8);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-16, 8);
    ctx.lineTo(6, 9);
    ctx.closePath();
    ctx.fillStyle = this.state === "DELIVERED" ? "#334155" : "#1e293b";
    ctx.fill();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1.75;
    ctx.stroke();

    // Bridge / superstructure
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-7, -4, 10, 8);

    // Bow indicator
    ctx.beginPath();
    ctx.arc(11, 0, 2, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();

    ctx.restore();
  }
}
