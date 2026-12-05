/**
 * UI manages the HUD readouts, temporary status feedback, and Main Menu overlay.
 */
class UI {
  constructor() {
    this.hudEl = document.getElementById("game-hud");
    this.menuEl = document.getElementById("main-menu");
    this.startBtn = document.getElementById("start-mission-btn");

    this.levelEl = document.getElementById("hud-level");
    this.fleetEl = document.getElementById("hud-fleet");
    this.fuelEl = document.getElementById("hud-fuel");
    this.deliveriesEl = document.getElementById("hud-deliveries");
    this.timerItemEl = document.getElementById("hud-timer-item");
    this.timerEl = document.getElementById("hud-timer");
    this.statusEl = document.getElementById("hud-status");
    this.scoreEl = document.getElementById("hud-score");

    this.hintEl = document.getElementById("training-hint");
    this.modalEl = document.getElementById("mission-modal");
    this.modalKickerEl = document.getElementById("modal-kicker");
    this.modalTitleEl = document.getElementById("modal-title");
    this.modalBodyEl = document.getElementById("modal-body");
    this.modalActionsEl = document.getElementById("modal-actions");

    this.feedbackTimer = null;
  }

  bindStartMission(handler) {
    if (this.startBtn) {
      this.startBtn.addEventListener("click", handler);
    }
  }

  showGameScreen() {
    if (this.menuEl) this.menuEl.classList.add("hidden");
    if (this.hudEl) this.hudEl.classList.remove("hidden");
  }

  showMainMenu() {
    this.hideModal();
    this.showTrainingHint(false);
    if (this.menuEl) this.menuEl.classList.remove("hidden");
    if (this.hudEl) this.hudEl.classList.add("hidden");
  }

  setTrainingHint(text) {
    if (this.hintEl) this.hintEl.textContent = text;
  }

  showTrainingHint(visible) {
    if (this.hintEl) this.hintEl.classList.toggle("hidden", !visible);
  }

  hideModal() {
    if (this.modalEl) this.modalEl.classList.add("hidden");
  }

  showModal({ kicker, title, body, buttons }) {
    if (!this.modalEl) return;
    if (this.modalKickerEl) this.modalKickerEl.textContent = kicker;
    if (this.modalTitleEl) this.modalTitleEl.textContent = title;
    if (this.modalBodyEl) this.modalBodyEl.textContent = body;

    if (this.modalActionsEl) {
      this.modalActionsEl.innerHTML = "";
      for (const btn of buttons) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = btn.primary ? "btn-primary" : "btn-secondary";
        el.textContent = btn.label;
        el.addEventListener("click", btn.onClick);
        this.modalActionsEl.appendChild(el);
      }
    }

    this.modalEl.classList.remove("hidden");
  }

  showBriefing(levelConfig, onBegin) {
    this.showModal({
      kicker: "MISSION BRIEFING",
      title: levelConfig.title,
      body: levelConfig.briefing,
      buttons: [{ label: "BEGIN MISSION", primary: true, onClick: onBegin }],
    });
  }

  showVictory(level, score, timeRemaining, onReplay, onMenu, onNextLevel = null) {
    this.showTrainingHint(false);
    const timeText =
      timeRemaining !== null ? ` Time Remaining: ${timeRemaining.toFixed(1)}s.` : "";
    const buttons = [];
    if (onNextLevel) {
      buttons.push({ label: "NEXT LEVEL", primary: true, onClick: onNextLevel });
    }
    buttons.push({ label: "REPLAY MISSION", primary: !onNextLevel, onClick: onReplay });
    buttons.push({ label: "MAIN MENU", primary: false, onClick: onMenu });

    this.showModal({
      kicker: "MISSION ACCOMPLISHED",
      title: `LEVEL ${String(level).padStart(2, "0")} COMPLETE`,
      body: `All required supply deliveries completed. Final Score: ${score}.${timeText}`,
      buttons,
    });
  }

  showFailure(reason, onRestart, onMenu) {
    this.showTrainingHint(false);
    this.showModal({
      kicker: "MISSION FAILED",
      title: "INSUFFICIENT FUEL",
      body: reason,
      buttons: [
        { label: "RESTART MISSION", primary: true, onClick: onRestart },
        { label: "MAIN MENU", primary: false, onClick: onMenu },
      ],
    });
  }

  updateHUD({
    level,
    fleetCount,
    fuelPercent,
    deliveriesCompleted,
    requiredDeliveries,
    timeRemaining,
    status,
    score,
  }) {
    if (this.levelEl) this.levelEl.textContent = String(level).padStart(2, "0");
    if (this.fleetEl) this.fleetEl.textContent = `${fleetCount} SHIPS`;
    if (this.fuelEl) this.fuelEl.textContent = `${fuelPercent}%`;
    if (this.deliveriesEl) {
      this.deliveriesEl.textContent = `${deliveriesCompleted} / ${requiredDeliveries}`;
    }
    if (this.timerItemEl && this.timerEl) {
      if (timeRemaining !== null && timeRemaining !== undefined) {
        this.timerItemEl.classList.remove("hidden");
        this.timerEl.textContent = `${timeRemaining.toFixed(1)}s`;
      } else {
        this.timerItemEl.classList.add("hidden");
      }
    }
    if (this.scoreEl) this.scoreEl.textContent = String(score).padStart(4, "0");

    if (this.statusEl) {
      this.statusEl.textContent = status;
      this.statusEl.classList.toggle("status-active", status === "ACTIVE");
      this.statusEl.classList.toggle("status-standby", status !== "ACTIVE");
    }
  }

  showTemporaryStatus(message, baseStatus = "ACTIVE", durationMs = 1600) {
    if (!this.statusEl) return;
    if (this.feedbackTimer) clearTimeout(this.feedbackTimer);

    this.statusEl.textContent = message;
    this.statusEl.classList.remove("status-active");
    this.statusEl.classList.add("status-standby");

    this.feedbackTimer = setTimeout(() => {
      if (this.statusEl) {
        this.statusEl.textContent = baseStatus;
        this.statusEl.classList.toggle("status-active", baseStatus === "ACTIVE");
        this.statusEl.classList.toggle("status-standby", baseStatus !== "ACTIVE");
      }
    }, durationMs);
  }
}
