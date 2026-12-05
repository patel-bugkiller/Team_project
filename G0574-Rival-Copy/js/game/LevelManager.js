/**
 * LevelManager.js
 * Manages available racing tracks and active level selection.
 */
class LevelManager {
  constructor(levels = [Level1, Level2, Level3]) {
    this.levels = levels;
    this.currentIndex = 0;
  }

  getCurrentLevel() {
    return this.levels[this.currentIndex] || null;
  }

  selectLevel(levelId) {
    const index = this.levels.findIndex((lvl) => lvl.id === Number(levelId));
    if (index === -1) return false;
    this.currentIndex = index;
    return true;
  }
}
