/**
 * UIManager.js
 * Binds DOM controls (Play, Restart, Level Selection, Logic Blocks) to game callbacks.
 */
class UIManager {
  constructor({ onPlay, onRestart, onNextLevel, onToggleMute, onSelectLevel, onAddBlock, onRemoveBlock, onReorderBlock, onClearProgram }) {
    this.playBtn = document.getElementById("btn-play");
    this.restartBtn = document.getElementById("btn-restart");
    this.nextLevelBtn = document.getElementById("btn-next-level");
    this.muteBtn = document.getElementById("btn-mute");
    this.clearBtn = document.getElementById("btn-clear-program");
    this.programSlotsEl = document.getElementById("program-slots");
    this.levelButtons = Array.from(document.querySelectorAll(".level-btn"));
    this.paletteButtons = Array.from(document.querySelectorAll("#block-palette .code-block"));

    if (this.playBtn && onPlay) {
      this.playBtn.addEventListener("click", onPlay);
    }

    if (this.restartBtn && onRestart) {
      this.restartBtn.addEventListener("click", onRestart);
    }

    if (this.nextLevelBtn && onNextLevel) {
      this.nextLevelBtn.addEventListener("click", onNextLevel);
    }

    if (this.muteBtn && onToggleMute) {
      this.muteBtn.addEventListener("click", onToggleMute);
    }

    if (this.clearBtn && onClearProgram) {
      this.clearBtn.addEventListener("click", onClearProgram);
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

    this.paletteButtons.forEach((btn) => {
      btn.setAttribute("draggable", "true");
      btn.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", JSON.stringify({ source: "palette", type: btn.dataset.type }));
      });
      btn.addEventListener("click", () => {
        if (onAddBlock) {
          onAddBlock(btn.dataset.type);
        }
      });
    });

    if (this.programSlotsEl) {
      this.programSlotsEl.addEventListener("dragover", (e) => {
        e.preventDefault();
      });
      this.programSlotsEl.addEventListener("drop", (e) => {
        e.preventDefault();
        try {
          const payload = JSON.parse(e.dataTransfer.getData("text/plain"));
          if (payload.source === "palette" && onAddBlock) {
            onAddBlock(payload.type);
          }
        } catch (_) {
          // Ignore invalid drag data
        }
      });
    }

    this.onRemoveBlock = onRemoveBlock;
    this.onReorderBlock = onReorderBlock;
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

  setNextLevelVisible(visible) {
    if (this.nextLevelBtn) {
      this.nextLevelBtn.classList.toggle("hidden", !visible);
    }
  }

  setMuteLabel(isMuted) {
    if (this.muteBtn) {
      this.muteBtn.textContent = isMuted ? "Sound: Off" : "Sound: On";
    }
  }

  renderProgram(blocks, activeSourceIndex = -1) {
    if (!this.programSlotsEl) return;

    if (!blocks || blocks.length === 0) {
      this.programSlotsEl.classList.add("is-empty");
      this.programSlotsEl.innerHTML = `<div class="slot-placeholder">Click blocks above to build your program</div>`;
      return;
    }

    this.programSlotsEl.classList.remove("is-empty");
    this.programSlotsEl.innerHTML = "";

    const meta = {
      MOVE: { icon: "▲", label: "Move Forward", cls: "block-move" },
      TURN_LEFT: { icon: "↺", label: "Turn Left", cls: "block-turn" },
      TURN_RIGHT: { icon: "↻", label: "Turn Right", cls: "block-turn" },
      REPEAT_2: { icon: "⟳", label: "Repeat ×2 (Next)", cls: "block-loop" }
    };

    blocks.forEach((type, index) => {
      const info = meta[type] || { icon: "?", label: type, cls: "block-move" };
      const item = document.createElement("div");
      item.className = `program-item ${info.cls}${index === activeSourceIndex ? " executing" : ""}`;
      item.setAttribute("draggable", "true");
      item.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", JSON.stringify({ source: "tray", index }));
      });
      item.addEventListener("dragover", (e) => {
        e.preventDefault();
      });
      item.addEventListener("drop", (e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
          const payload = JSON.parse(e.dataTransfer.getData("text/plain"));
          if (payload.source === "tray" && this.onReorderBlock) {
            this.onReorderBlock(payload.index, index);
          }
        } catch (_) {
          // Ignore invalid drag data
        }
      });

      const labelSpan = document.createElement("span");
      labelSpan.className = "program-item-label";
      labelSpan.innerHTML = `<span>${info.icon}</span><span>${index + 1}. ${info.label}</span>`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "program-item-remove";
      removeBtn.textContent = "×";
      removeBtn.title = "Remove block";
      removeBtn.addEventListener("click", () => {
        if (this.onRemoveBlock) {
          this.onRemoveBlock(index);
        }
      });

      item.appendChild(labelSpan);
      item.appendChild(removeBtn);
      this.programSlotsEl.appendChild(item);
    });
  }
}
