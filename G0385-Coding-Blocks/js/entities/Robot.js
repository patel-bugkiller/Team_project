/**
 * Robot.js
 * Represents the player-controlled robot entity on the grid.
 */
class Robot {
  constructor(col = 0, row = 0, direction = "RIGHT") {
    this.startCol = col;
    this.startRow = row;
    this.startDirection = direction;

    this.col = col;
    this.row = row;
    this.direction = direction;
    this.visualCol = col;
    this.visualRow = row;
    this.visualAngle = this._getAngleRadians(direction);
    this.bobPhase = 0;
  }

  reset(col, row, direction = "RIGHT") {
    this.startCol = col;
    this.startRow = row;
    this.startDirection = direction;
    this.col = col;
    this.row = row;
    this.direction = direction;
    this.visualCol = col;
    this.visualRow = row;
    this.visualAngle = this._getAngleRadians(direction);
  }

  update(dt) {
    this.bobPhase += dt * 3;
    const lerpSpeed = Math.min(1, dt * 12);
    this.visualCol += (this.col - this.visualCol) * lerpSpeed;
    this.visualRow += (this.row - this.visualRow) * lerpSpeed;

    const targetAngle = this._getAngleRadians(this.direction);
    let diff = targetAngle - this.visualAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.visualAngle += diff * lerpSpeed;
  }

  getNextPosition() {
    switch (this.direction) {
      case "UP":
        return { col: this.col, row: this.row - 1 };
      case "DOWN":
        return { col: this.col, row: this.row + 1 };
      case "LEFT":
        return { col: this.col - 1, row: this.row };
      case "RIGHT":
      default:
        return { col: this.col + 1, row: this.row };
    }
  }

  moveForward() {
    const next = this.getNextPosition();
    this.col = next.col;
    this.row = next.row;
  }

  turnLeft() {
    const order = ["UP", "LEFT", "DOWN", "RIGHT"];
    const idx = order.indexOf(this.direction);
    this.direction = order[(idx + 1) % order.length];
  }

  turnRight() {
    const order = ["UP", "RIGHT", "DOWN", "LEFT"];
    const idx = order.indexOf(this.direction);
    this.direction = order[(idx + 1) % order.length];
  }

  _getAngleRadians(dir = this.direction) {
    switch (dir) {
      case "UP":
        return -Math.PI / 2;
      case "DOWN":
        return Math.PI / 2;
      case "LEFT":
        return Math.PI;
      case "RIGHT":
      default:
        return 0;
    }
  }

  draw(ctx, { tileSize, offsetX, offsetY }) {
    const cx = offsetX + this.visualCol * tileSize + tileSize / 2;
    const cy = offsetY + this.visualRow * tileSize + tileSize / 2 + Math.sin(this.bobPhase) * 2;
    const size = tileSize * 0.62;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.visualAngle);

    // Robot chassis
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.roundRect(-size / 2, -size / 2, size, size, 10);
    ctx.fill();

    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Visor / eyes facing forward (+X)
    ctx.fillStyle = "#082f49";
    ctx.beginPath();
    ctx.roundRect(size * 0.06, -size * 0.28, size * 0.32, size * 0.56, 5);
    ctx.fill();

    // Glowing eye dots
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(size * 0.24, -size * 0.12, size * 0.06, 0, Math.PI * 2);
    ctx.arc(size * 0.24, size * 0.12, size * 0.06, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
