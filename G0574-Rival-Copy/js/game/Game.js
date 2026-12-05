/**
 * Game.js
 * Core game controller: manages the 2-round Rival Copy loop:
 * Round 1 (RECORDING): Player drives to finish while RouteRecorder captures the path.
 * Round 2 (REPLAYING): AI RivalCar replays the recorded route while PlayerCar races to beat it.
 */
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.input = new Input();
    this.gameState = new GameState();
    this.levelManager = new LevelManager();
    this.playerCar = new PlayerCar();
    this.rivalCar = new RivalCar();
    this.routeRecorder = new RouteRecorder();
    this.routeReplay = new RouteReplay();
    this.hud = new HUD();

    this.score = 0;
    this.elapsedSeconds = 0;
    this.countdownRemaining = null;
    this.round = 1;
    this.pausedFromState = null;

    this.ui = new UIManager({
      onPlay: () => this.togglePlay(),
      onRestart: () => this.restart(),
      onSelectLevel: (levelId) => this.loadLevel(levelId)
    });

    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render()
    );

    this.loadLevel(1);
  }

  loadLevel(levelId) {
    if (!this.levelManager.selectLevel(levelId)) return;
    const level = this.levelManager.getCurrentLevel();

    this.playerCar.reset(level.playerStart.x, level.playerStart.y, level.playerStart.angle);
    this.rivalCar.reset(level.rivalStart.x, level.rivalStart.y, level.rivalStart.angle);
    if (typeof level.reset === "function") {
      level.reset();
    }
    this.routeRecorder.clear();
    this.routeReplay.stop();

    this.round = 1;
    this.elapsedSeconds = 0;
    this.countdownRemaining = typeof level.countdownDuration === "number" ? level.countdownDuration : null;
    this.pausedFromState = null;
    this.gameState.setState(GameStates.READY);
    this.ui.setPlayButtonLabel("Play");
    this.hud.update({
      score: this.score,
      elapsedSeconds: this.elapsedSeconds,
      countdownRemaining: this.countdownRemaining,
      rivalStatus: "STANDBY",
      recorderStatus: "IDLE",
      stateText: `READY — Track ${level.id}: ${level.name} (Round 1: Set your route!)`
    });
  }

  togglePlay() {
    const level = this.levelManager.getCurrentLevel();

    if (this.gameState.is(GameStates.READY)) {
      this.round = 1;
      this.routeRecorder.start();
      this.gameState.setState(GameStates.RECORDING);
      this.ui.setPlayButtonLabel("Pause");
      this.hud.update({
        rivalStatus: "STANDBY",
        recorderStatus: "RECORDING",
        stateText: `ROUND 1 — Drive to the green finish zone! (${level.name})`
      });
    } else if (this.gameState.is(GameStates.PAUSED)) {
      const resumeState = this.pausedFromState || GameStates.RECORDING;
      this.gameState.setState(resumeState);
      this.ui.setPlayButtonLabel("Pause");
      this.hud.update({
        stateText: resumeState === GameStates.REPLAYING
          ? "ROUND 2 — Beat your Rival Copy!"
          : `ROUND 1 — Drive to the green finish zone! (${level.name})`
      });
    } else if (this.gameState.is(GameStates.RECORDING) || this.gameState.is(GameStates.REPLAYING)) {
      this.pausedFromState = this.gameState.current;
      this.gameState.setState(GameStates.PAUSED);
      this.ui.setPlayButtonLabel("Resume");
      this.hud.update({
        stateText: "PAUSED — Press Resume to continue"
      });
    }
  }

  restart() {
    const level = this.levelManager.getCurrentLevel();
    this.loadLevel(level.id);
  }

  start() {
    this.loop.start();
  }

  update(dt) {
    if (
      !this.gameState.is(GameStates.RECORDING) &&
      !this.gameState.is(GameStates.REPLAYING)
    ) {
      return;
    }

    const level = this.levelManager.getCurrentLevel();
    this.elapsedSeconds += dt;

    if (this.countdownRemaining !== null) {
      this.countdownRemaining = Math.max(0, this.countdownRemaining - dt);
      if (this.countdownRemaining <= 0) {
        this.hud.update({ countdownRemaining: 0 });
        this._handleLoss(level, `TIME'S UP! Countdown expired on ${level.name}. Press Restart!`);
        return;
      }
    }

    if (typeof level.update === "function") {
      level.update(dt);
    }

    const prevX = this.playerCar.x;
    const prevY = this.playerCar.y;

    this.playerCar.update(dt, this.input);
    Collision.clampToArena(this.playerCar, this.canvas.width, this.canvas.height);

    // Barrier collision response
    for (const barrier of level.barriers || []) {
      if (Collision.circleRect(this.playerCar.x, this.playerCar.y, this.playerCar.radius, barrier)) {
        this.playerCar.x = prevX;
        this.playerCar.y = prevY;
        this.playerCar.speed *= -0.35;
        break;
      }
    }

    if (this.gameState.is(GameStates.RECORDING)) {
      this.routeRecorder.record(dt, this.playerCar);

      if (Collision.circleRect(this.playerCar.x, this.playerCar.y, this.playerCar.radius, level.finish)) {
        this._startRound2(level);
      }
    } else if (this.gameState.is(GameStates.REPLAYING)) {
      this.routeReplay.update(dt, this.rivalCar);

      if (Collision.circleRect(this.playerCar.x, this.playerCar.y, this.playerCar.radius, level.finish)) {
        this._handleWin(level);
      } else if (
        this.routeReplay.finished ||
        Collision.circleRect(this.rivalCar.x, this.rivalCar.y, this.rivalCar.radius, level.finish)
      ) {
        this._handleLoss(level);
      }
    }

    this.hud.update({
      elapsedSeconds: this.elapsedSeconds,
      countdownRemaining: this.countdownRemaining
    });
  }

  _startRound2(level) {
    this.routeRecorder.stop();
    const recorded = this.routeRecorder.getRoute();

    this.playerCar.reset(level.playerStart.x, level.playerStart.y, level.playerStart.angle);
    this.rivalCar.reset(level.rivalStart.x, level.rivalStart.y, level.rivalStart.angle);
    if (typeof level.reset === "function") {
      level.reset();
    }
    this.routeReplay.load(recorded);
    this.routeReplay.start();

    this.round = 2;
    this.elapsedSeconds = 0;
    this.gameState.setState(GameStates.REPLAYING);
    this.hud.update({
      rivalStatus: "REPLAYING",
      recorderStatus: "SAVED",
      stateText: "ROUND 2 — Beat your Rival Copy to the finish!"
    });
  }

  _handleWin(level) {
    this.routeReplay.stop();
    this.gameState.setState(GameStates.COMPLETED);
    this.ui.setPlayButtonLabel("Play");
    const bonus = Math.max(20, Math.round(150 - this.elapsedSeconds * 5));
    this.score += bonus;
    this.hud.update({
      score: this.score,
      rivalStatus: "DEFEATED",
      stateText: `YOU WIN! Beat Rival Copy on ${level.name} (+${bonus} pts)`
    });
  }

  _handleLoss(level, customMessage = null) {
    this.routeReplay.stop();
    this.gameState.setState(GameStates.LOST);
    this.ui.setPlayButtonLabel("Play");
    this.hud.update({
      rivalStatus: "FINISHED",
      stateText: customMessage || `RIVAL WINS! Your Rival Copy reached the finish first on ${level.name}. Press Restart!`
    });
  }

  render() {
    const level = this.levelManager.getCurrentLevel();
    const trail = this.gameState.is(GameStates.REPLAYING) ? this.routeReplay.route : null;
    this.renderer.render(level, this.playerCar, this.rivalCar, trail);
  }
}
