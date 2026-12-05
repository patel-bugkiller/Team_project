/**
 * HUD.js
 * Updates the racing HUD (Score, Timer, Rival Status, Route Recorder Status, and State Banner).
 */
class HUD {
  constructor() {
    this.scoreEl = document.getElementById("hud-score");
    this.timerEl = document.getElementById("hud-timer");
    this.rivalEl = document.getElementById("hud-rival");
    this.recorderEl = document.getElementById("hud-recorder");
    this.stateTextEl = document.getElementById("state-text");
  }

  update({ score, elapsedSeconds, countdownRemaining, rivalStatus, recorderStatus, stateText }) {
    if (this.scoreEl && score !== undefined) {
      this.scoreEl.textContent = String(score);
    }
    if (this.timerEl) {
      if (countdownRemaining !== undefined && countdownRemaining !== null) {
        const secs = Math.max(0, Math.ceil(countdownRemaining));
        this.timerEl.textContent = `${secs}s`;
        this.timerEl.classList.toggle("timer-warning", secs <= 5);
      } else if (elapsedSeconds !== undefined) {
        this.timerEl.textContent = this._formatTime(elapsedSeconds);
        this.timerEl.classList.remove("timer-warning");
      }
    }
    if (this.rivalEl && rivalStatus !== undefined) {
      this.rivalEl.textContent = rivalStatus;
    }
    if (this.recorderEl && recorderStatus !== undefined) {
      this.recorderEl.textContent = recorderStatus;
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
