/**
 * Collision.js
 * Grid-based collision and bounds checking helpers.
 */
class Collision {
  static isWithinBounds(col, row, cols, rows) {
    return col >= 0 && col < cols && row >= 0 && row < rows;
  }

  static isObstacle(col, row, obstacles) {
    return obstacles.some((obs) => obs.col === col && obs.row === row);
  }

  static isGoal(col, row, goal) {
    return goal && col === goal.col && row === goal.row;
  }
}
