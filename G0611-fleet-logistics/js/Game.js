/**
 * Game coordinates the Canvas lifecycle, World, Ships, input, fuel, and UI state.
 */
class Game {
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;

    this.world = new World();
    this.ui = new UI();

    this.currentLevel = LEVELS[0];
    this.FUEL_RATE = this.currentLevel.fuelRate;
    this.DELIVERY_SCORE = this.currentLevel.deliveryScore;

    this.state = {
      mode: "MENU",
      level: this.currentLevel.level,
      fleetCount: this.currentLevel.ships.length,
      fuelPercent: this.currentLevel.startingFuel,
      deliveriesCompleted: 0,
      requiredDeliveries: this.currentLevel.requiredDeliveries,
      timeRemaining: this.currentLevel.timeLimit,
      status: "STANDBY",
      score: 0,
    };

    this.ships = [];
    this.selectedShip = null;
    this.hoveredIsland = null;

    this.width = 0;
    this.height = 0;
    this.lastTimestampMs = null;
    this.rafId = null;
  }

  init() {
    if (!this.canvas || !this.ctx) {
      console.error("Game initialization failed: Canvas 2D context unavailable.");
      return;
    }

    this.loadLevel(0);
    this.resizeCanvas();
    window.addEventListener("resize", () => this.resizeCanvas());
    this.canvas.addEventListener("mousemove", (e) => this.handleMouseMove(e));
    this.canvas.addEventListener("click", (e) => this.handleClick(e));

    this.ui.bindStartMission(() => this.startMission(0));
    this.ui.updateHUD(this.state);
    this.ui.showMainMenu();

    this.startLoop();
  }

  loadLevel(levelIndex) {
    const cfg = LEVELS[levelIndex] || LEVELS[0];
    this.currentLevel = cfg;
    this.FUEL_RATE = cfg.fuelRate;
    this.DELIVERY_SCORE = cfg.deliveryScore;

    this.world.islands = cfg.islands.map((island) => ({ ...island }));
    this.world.blockers = (cfg.blockers || []).map((b) => ({
      ...b,
      nx: b.ax,
      ny: b.ay,
    }));
    this.world.updateBlockers(0);
    this.ships = cfg.ships.map((shipCfg) => new Ship(shipCfg));

    this.selectedShip = null;
    this.hoveredIsland = null;

    this.state.level = cfg.level;
    this.state.fleetCount = this.ships.length;
    this.state.fuelPercent = cfg.startingFuel;
    this.state.deliveriesCompleted = 0;
    this.state.requiredDeliveries = cfg.requiredDeliveries;
    this.state.timeRemaining = cfg.timeLimit;
    this.state.status = "STANDBY";
    this.state.score = 0;
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  startMission(levelIndex = 0) {
    this.loadLevel(levelIndex);
    this.state.mode = "BRIEFING";
    this.state.status = "BRIEFING";
    this.ui.updateHUD(this.state);
    this.ui.showGameScreen();
    this.resizeCanvas();
    this.ui.showBriefing(this.currentLevel, () => this.beginLevel());
  }

  beginLevel() {
    this.ui.hideModal();
    this.state.mode = "ACTIVE";
    this.state.status = "ACTIVE";
    this.ui.updateHUD(this.state);
    if (this.currentLevel.level === 1) {
      this.ui.setTrainingHint("STEP 1: Click an available ship to select it.");
      this.ui.showTrainingHint(true);
    } else {
      this.ui.showTrainingHint(false);
    }
  }

  returnToMenu() {
    this.loadLevel(0);
    this.state.mode = "MENU";
    this.ui.updateHUD(this.state);
    this.ui.showMainMenu();
  }

  getPointerPos(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  findAvailableShipAt(x, y) {
    for (const ship of this.ships) {
      if (ship.state !== "AVAILABLE") continue;
      const sx = ship.nx * this.width;
      const sy = ship.ny * this.height;
      if (Math.hypot(x - sx, y - sy) <= 24) {
        return ship;
      }
    }
    return null;
  }

  findIslandAt(x, y) {
    for (const island of this.world.islands) {
      const ix = island.nx * this.width;
      const iy = island.ny * this.height;
      if (Math.hypot(x - ix, y - iy) <= island.radius + 10) {
        return island;
      }
    }
    return null;
  }

  calculateFuelCost(ship, island) {
    const dist = Math.hypot(island.nx - ship.nx, island.ny - ship.ny);
    return Math.ceil(dist * this.FUEL_RATE);
  }

  handleMouseMove(event) {
    if (this.state.mode !== "ACTIVE") return;
    const { x, y } = this.getPointerPos(event);
    this.hoveredIsland = this.selectedShip ? this.findIslandAt(x, y) : null;
  }

  handleClick(event) {
    if (this.state.mode !== "ACTIVE") return;
    const { x, y } = this.getPointerPos(event);

    const clickedShip = this.findAvailableShipAt(x, y);
    if (clickedShip) {
      this.selectedShip = clickedShip;
      this.hoveredIsland = null;
      this.ui.setTrainingHint(
        "STEP 2: Hover over an island to preview fuel, then click to deploy."
      );
      return;
    }

    if (this.selectedShip) {
      const clickedIsland = this.findIslandAt(x, y);
      if (clickedIsland) {
        const fuelCost = this.calculateFuelCost(this.selectedShip, clickedIsland);
        if (fuelCost <= this.state.fuelPercent) {
          this.state.fuelPercent -= fuelCost;
          this.selectedShip.assignTo(clickedIsland);
          this.state.fleetCount = this.ships.filter((s) => s.state === "AVAILABLE").length;
          this.selectedShip = null;
          this.hoveredIsland = null;
          this.ui.updateHUD(this.state);
          this.ui.showTemporaryStatus("SHIP DEPLOYED", this.state.status);
          this.ui.setTrainingHint(
            `STEP 3: Complete ${this.state.requiredDeliveries} deliveries (${this.state.deliveriesCompleted}/${this.state.requiredDeliveries} done).`
          );
          this.checkMissionOutcome();
        } else {
          this.ui.showTemporaryStatus("INSUFFICIENT FUEL", this.state.status);
        }
        return;
      }

      this.selectedShip = null;
      this.hoveredIsland = null;
      this.ui.setTrainingHint("STEP 1: Click an available ship to select it.");
    }
  }

  startLoop() {
    const tick = (timestampMs) => {
      const dt =
        this.lastTimestampMs === null
          ? 0
          : Math.min(0.1, (timestampMs - this.lastTimestampMs) * 0.001);
      this.lastTimestampMs = timestampMs;

      this.update(dt);
      this.render(timestampMs * 0.001);
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  update(dt) {
    if (this.state.mode !== "ACTIVE") return;

    const prevBlockers = this.world.blockers.map((b) => ({
      nx: b.nx,
      ny: b.ny,
    }));
    this.world.updateBlockers(dt);

    if (this.state.timeRemaining !== null) {
      this.state.timeRemaining = Math.max(0, this.state.timeRemaining - dt);
      this.ui.updateHUD(this.state);
      if (this.state.timeRemaining <= 0) {
        this.state.mode = "FAILED";
        this.state.status = "TIME EXPIRED";
        this.selectedShip = null;
        this.hoveredIsland = null;
        this.ui.updateHUD(this.state);
        this.ui.showFailure(
          "Time expired before all required deliveries were completed.",
          () => this.startMission(this.currentLevel.level - 1),
          () => this.returnToMenu()
        );
        return;
      }
    }

    let anyDelivered = false;
    let anyBlocked = false;
    for (const ship of this.ships) {
      const prevNx = ship.nx;
      const prevNy = ship.ny;
      if (ship.update(dt)) {
        this.state.score += this.DELIVERY_SCORE;
        this.state.deliveriesCompleted += 1;
        anyDelivered = true;
      } else if (
        ship.state === "EN_ROUTE" &&
        this.checkBlockerCollision(ship, prevNx, prevNy, prevBlockers)
      ) {
        ship.state = "DISABLED";
        ship.targetIsland = null;
        anyBlocked = true;
      }
    }

    if (anyDelivered || anyBlocked) {
      this.state.fleetCount = this.ships.filter((s) => s.state === "AVAILABLE").length;
      this.ui.updateHUD(this.state);
      this.ui.showTemporaryStatus(
        anyDelivered ? "DELIVERY COMPLETE" : "SHIP BLOCKED!",
        this.state.status
      );
      this.checkMissionOutcome();
    }
  }

  checkBlockerCollision(ship, prevShipNx, prevShipNy, prevBlockers) {
    for (let i = 0; i < this.world.blockers.length; i++) {
      const b = this.world.blockers[i];
      const prevB = prevBlockers[i] || b;

      // Relative segment from (ship - blocker) at start of frame to end of frame
      const p0x = prevShipNx - prevB.nx;
      const p0y = prevShipNy - prevB.ny;
      const p1x = ship.nx - b.nx;
      const p1y = ship.ny - b.ny;

      const dx = p1x - p0x;
      const dy = p1y - p0y;
      const lenSq = dx * dx + dy * dy;
      const t =
        lenSq === 0 ? 0 : Math.max(0, Math.min(1, -(p0x * dx + p0y * dy) / lenSq));

      const cx = p0x + t * dx;
      const cy = p0y + t * dy;
      if (Math.hypot(cx, cy) < b.nr + 0.02) {
        return true;
      }
    }
    return false;
  }

  checkMissionOutcome() {
    if (this.state.mode !== "ACTIVE") return;

    const levelIndex = this.currentLevel.level - 1;
    const hasNextLevel = levelIndex + 1 < LEVELS.length;

    if (this.state.deliveriesCompleted >= this.state.requiredDeliveries) {
      this.state.mode = "VICTORY";
      this.state.status = "VICTORY";
      this.selectedShip = null;
      this.hoveredIsland = null;
      this.ui.updateHUD(this.state);
      this.ui.showVictory(
        this.currentLevel.level,
        this.state.score,
        this.state.timeRemaining,
        () => this.startMission(levelIndex),
        () => this.returnToMenu(),
        hasNextLevel ? () => this.startMission(levelIndex + 1) : null
      );
      return;
    }

    const anyEnRoute = this.ships.some((s) => s.state === "EN_ROUTE");
    if (anyEnRoute) return;

    const remainingDeliveries =
      this.state.requiredDeliveries - this.state.deliveriesCompleted;
    const availableShips = this.ships.filter((s) => s.state === "AVAILABLE");

    let failureReason = null;
    if (availableShips.length < remainingDeliveries) {
      failureReason = `Only ${availableShips.length} available ship(s) remain for ${remainingDeliveries} required deliveries.`;
    } else {
      const minCosts = availableShips
        .map((ship) =>
          Math.min(
            ...this.world.islands.map((island) =>
              this.calculateFuelCost(ship, island)
            )
          )
        )
        .sort((a, b) => a - b);

      const minCombinedFuel = minCosts
        .slice(0, remainingDeliveries)
        .reduce((sum, cost) => sum + cost, 0);

      if (minCombinedFuel > this.state.fuelPercent) {
        failureReason = `Remaining fuel (${this.state.fuelPercent}%) is below the minimum ${minCombinedFuel}% needed for ${remainingDeliveries} deliveries.`;
      }
    }

    if (failureReason) {
      this.state.mode = "FAILED";
      this.state.status = "FAILED";
      this.selectedShip = null;
      this.hoveredIsland = null;
      this.ui.updateHUD(this.state);
      this.ui.showFailure(
        failureReason,
        () => this.startMission(levelIndex),
        () => this.returnToMenu()
      );
    }
  }

  render(timeSec) {
    this.world.render(this.ctx, this.width, this.height, timeSec, this.hoveredIsland);

    if (this.selectedShip && this.hoveredIsland) {
      const fuelCost = this.calculateFuelCost(this.selectedShip, this.hoveredIsland);
      const isValid = fuelCost <= this.state.fuelPercent;
      this.world.drawRoutePreview(
        this.ctx,
        this.width,
        this.height,
        this.selectedShip,
        this.hoveredIsland,
        fuelCost,
        isValid
      );
    }

    for (const ship of this.ships) {
      ship.render(this.ctx, this.width, this.height, timeSec, ship === this.selectedShip);
    }
  }
}
