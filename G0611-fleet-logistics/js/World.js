/**
 * World renders the ocean environment, navigation grid, islands, and route previews.
 */
class World {
  constructor() {
    this.gridSize = 64;
    this.islands = [];
    this.blockers = [];
  }

  /**
   * Update moving patrol blockers smoothly using delta time.
   * @param {number} dt
   */
  updateBlockers(dt) {
    for (const b of this.blockers) {
      b.phase += b.speed * dt;
      const t = (Math.sin(b.phase) + 1) * 0.5;
      b.nx = b.ax + (b.bx - b.ax) * t;
      b.ny = b.ay + (b.by - b.ay) * t;
    }
  }

  /**
   * Draw the full ocean scene for the current frame.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {number} timeSec
   * @param {object|null} hoveredIsland
   */
  render(ctx, width, height, timeSec, hoveredIsland = null) {
    this.drawOceanBackground(ctx, width, height);
    this.drawNavigationGrid(ctx, width, height);
    this.drawIslands(ctx, width, height, timeSec, hoveredIsland);
    this.drawBlockers(ctx, width, height);
  }

  drawBlockers(ctx, width, height) {
    const scale = Math.min(width, height);
    for (const b of this.blockers) {
      const cx = b.nx * width;
      const cy = b.ny * height;
      const r = b.nr * scale;

      ctx.save();
      // Visible collision boundary
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(239, 68, 68, 0.14)";
      ctx.fill();
      ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Patrol blocker core
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(6, r * 0.32), 0, Math.PI * 2);
      ctx.fillStyle = "#ef4444";
      ctx.fill();
      ctx.restore();
    }
  }

  /**
   * Draw a proposed navigation route and fuel cost badge.
   */
  drawRoutePreview(ctx, width, height, ship, island, fuelCost, isValid) {
    const sx = ship.nx * width;
    const sy = ship.ny * height;
    const ix = island.nx * width;
    const iy = island.ny * height;
    const color = isValid ? "#34d399" : "#ef4444";

    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([8, 6]);
    ctx.moveTo(sx, sy);
    ctx.lineTo(ix, iy);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // Fuel cost label at midpoint
    const mx = (sx + ix) * 0.5;
    const my = (sy + iy) * 0.5;
    const label = `FUEL: ${fuelCost}%${isValid ? "" : " (LOW)"}`;

    ctx.font = 'bold 11px "Consolas", monospace';
    const textWidth = ctx.measureText(label).width;
    ctx.fillStyle = "rgba(6, 19, 32, 0.9)";
    ctx.fillRect(mx - textWidth * 0.5 - 8, my - 12, textWidth + 16, 22);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(mx - textWidth * 0.5 - 8, my - 12, textWidth + 16, 22);

    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, mx, my - 1);
    ctx.restore();
  }

  drawOceanBackground(ctx, width, height) {
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.08,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.75
    );
    grad.addColorStop(0, "#0e2f4f");
    grad.addColorStop(0.6, "#091f36");
    grad.addColorStop(1, "#051220");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  drawNavigationGrid(ctx, width, height) {
    const step = this.gridSize;
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.1)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
    ctx.font = '10px "Consolas", monospace';
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    let col = 1;
    for (let x = step; x < width - 20; x += step * 2) {
      ctx.fillText(`X${col}`, x + 4, 6);
      col += 2;
    }

    let row = 1;
    for (let y = step; y < height - 20; y += step * 2) {
      ctx.fillText(`Y${row}`, 6, y + 4);
      row += 2;
    }

    ctx.restore();
  }

  drawIslands(ctx, width, height, timeSec, hoveredIsland = null) {
    for (const island of this.islands) {
      const cx = island.nx * width;
      const cy = island.ny * height;
      const r = island.radius;
      const pulse = Math.sin(timeSec * 1.5 + cx * 0.01) * 2;
      const isHovered = hoveredIsland === island;

      ctx.save();

      // Shallow water ring
      ctx.beginPath();
      ctx.arc(cx, cy, r + 14 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = isHovered
        ? "rgba(56, 189, 248, 0.2)"
        : "rgba(56, 189, 248, 0.09)";
      ctx.fill();
      ctx.strokeStyle = isHovered
        ? "rgba(56, 189, 248, 0.85)"
        : "rgba(56, 189, 248, 0.25)";
      ctx.lineWidth = isHovered ? 2 : 1;
      ctx.stroke();

      // Shoreline
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
      ctx.fillStyle = "#c2b280";
      ctx.fill();

      // Island terrain
      ctx.beginPath();
      ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
      ctx.fillStyle = "#2d5a3f";
      ctx.fill();

      // Tactical label
      ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
      ctx.font = 'bold 11px "Consolas", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(island.name, cx, cy + r + 18);

      ctx.restore();
    }
  }
}
