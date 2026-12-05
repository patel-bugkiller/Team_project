/**
 * UIManager.js
 * Binds DOM controls (Play, Restart, Level Selection) to game callbacks.
 */
class UIManager {
  constructor({ onPlay, onRestart, onSelectLevel }) {
    this.playBtn = document.getElementById("btn-play");
    this.restartBtn = document.getElementById("btn-restart");
    this.levelButtons = Array.from(document.querySelectorAll(".level-btn"));

    if (this.playBtn && onPlay) {
      this.playBtn.addEventListener("click", onPlay);
    }

    if (this.restartBtn && onRestart) {
      this.restartBtn.addEventListener("click", onRestart);
    }

    this.levelButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const levelId = Number(btn.dataset.level);
        this.setActiveLevel(levelId);
        if (onSelectLevel) {
          onSelectLevel(levelId);
        }
      });
    });
  }

  setActiveLevel(levelId) {
    this.levelButtons.forEach((btn) => {
      const isMatch = Number(btn.dataset.level) === Number(levelId);
      btn.classList.toggle("active", isMatch);
    });
  }

  setPlayButtonLabel(label) {
    if (this.playBtn) {
      this.playBtn.textContent = label;
    }
  }
}
