/**
 * HUD.js
 * Updates the heads-up display (level, score, timer, and status banner).
 */
class HUD {
  constructor() {
    this.levelEl = document.getElementById("hud-level");
    this.scoreEl = document.getElementById("hud-score");
    this.timerEl = document.getElementById("hud-timer");
    this.stateTextEl = document.getElementById("state-text");
  }

  update({ levelId, score, elapsedSeconds, stateText }) {
    if (this.levelEl && levelId !== undefined) {
      this.levelEl.textContent = String(levelId);
    }
    if (this.scoreEl && score !== undefined) {
      this.scoreEl.textContent = String(score);
    }
    if (this.timerEl && elapsedSeconds !== undefined) {
      this.timerEl.textContent = this._formatTime(elapsedSeconds);
    }
    if (this.stateTextEl && stateText !== undefined) {
      this.stateTextEl.textContent = stateText;
    }
  }

  _formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
}
