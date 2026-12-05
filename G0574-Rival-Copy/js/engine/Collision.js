/**
 * Collision.js
 * Foundation for arena bounds and obstacle collision detection.
 */
class Collision {
  static clampToArena(entity, width, height, margin = 24) {
    entity.x = Math.max(margin, Math.min(width - margin, entity.x));
    entity.y = Math.max(margin, Math.min(height - margin, entity.y));
  }

  static circleRect(cx, cy, radius, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < radius * radius;
  }
}
