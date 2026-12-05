/**
 * Game.js
 * Core game controller: manages the requestAnimationFrame loop, delta-time updates,
 * level loading, state transitions, program execution, and coordination between Engine, Entities, and UI.
 */
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.input = new Input(canvas);
    this.sound = new Sound();
    this.gameState = new GameState();
    this.levelManager = new LevelManager();
    this.robot = new Robot();
    this.hud = new HUD();

    this.score = 0;
    this.bestScore = Number(localStorage.getItem("coding_blocks_best_score") || 0);
    this.elapsedSeconds = 0;
    this.animTime = 0;
    this.lastTimestamp = 0;
    this.rafId = null;

    this.program = [];
    this.compiledSteps = [];
    this.stepIndex = 0;
    this.stepTimer = 0;
    this.stepInterval = 0.45;

    this.ui = new UIManager({
      onPlay: () => this.togglePlay(),
      onRestart: () => this.restart(),
      onNextLevel: () => this.nextLevel(),
      onToggleMute: () => this.toggleMute(),
      onSelectLevel: (levelId) => this.loadLevel(levelId),
      onAddBlock: (type) => this.addBlock(type),
      onRemoveBlock: (index) => this.removeBlock(index),
      onReorderBlock: (fromIndex, toIndex) => this.reorderBlock(fromIndex, toIndex),
      onClearProgram: () => this.clearProgram()
    });

    this.loadLevel(1);
  }

  loadLevel(levelId) {
    if (!this.levelManager.selectLevel(levelId)) return;
    const level = this.levelManager.getCurrentLevel();
    this.robot.reset(level.start.col, level.start.row, level.start.direction);
    this.elapsedSeconds = 0;
    this.stepIndex = 0;
    this.stepTimer = 0;
    this.gameState.setState(GameStates.READY);
    this.ui.setPlayButtonLabel("Play");
    this.ui.setNextLevelVisible(false);
    this.ui.setActiveLevel(level.id);
    this.ui.renderProgram(this.program, -1);
    this.hud.update({
      levelId: level.id,
      score: this.score,
      elapsedSeconds: this.elapsedSeconds,
      stateText: `Level ${level.id}: ${level.name} — Arrange blocks and press Play`
    });
  }

  addBlock(type) {
    if (this.gameState.is(GameStates.RUNNING)) return;
    this.program.push(type);
    this.sound.playClick();
    this.ui.renderProgram(this.program, -1);
  }

  removeBlock(index) {
    if (this.gameState.is(GameStates.RUNNING)) return;
    this.program.splice(index, 1);
    this.ui.renderProgram(this.program, -1);
  }

  reorderBlock(fromIndex, toIndex) {
    if (this.gameState.is(GameStates.RUNNING)) return;
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const [moved] = this.program.splice(fromIndex, 1);
    this.program.splice(toIndex, 0, moved);
    this.ui.renderProgram(this.program, -1);
  }

  clearProgram() {
    if (this.gameState.is(GameStates.RUNNING)) return;
    this.program = [];
    this.ui.renderProgram(this.program, -1);
  }

  _compileProgram() {
    const steps = [];
    for (let i = 0; i < this.program.length; i++) {
      const type = this.program[i];
      if (type === "REPEAT_2") {
        const nextType = this.program[i + 1];
        if (nextType && nextType !== "REPEAT_2") {
          steps.push({ type: nextType, sourceIndex: i + 1 });
          steps.push({ type: nextType, sourceIndex: i + 1 });
          i++;
        }
      } else {
        steps.push({ type, sourceIndex: i });
      }
    }
    return steps;
  }

  togglePlay() {
    const level = this.levelManager.getCurrentLevel();

    if (this.gameState.is(GameStates.READY)) {
      if (this.program.length === 0) {
        this.hud.update({
          stateText: "Add at least one logic block before pressing Play!"
        });
        return;
      }
      this.compiledSteps = this._compileProgram();
      this.stepIndex = 0;
      this.stepTimer = 0;
      this.gameState.setState(GameStates.RUNNING);
      this.ui.setPlayButtonLabel("Pause");
      this.hud.update({
        stateText: `Running Level ${level.id}: ${level.name}...`
      });
    } else if (this.gameState.is(GameStates.PAUSED)) {
      this.gameState.setState(GameStates.RUNNING);
      this.ui.setPlayButtonLabel("Pause");
      this.hud.update({
        stateText: `Running Level ${level.id}: ${level.name}...`
      });
    } else if (this.gameState.is(GameStates.RUNNING)) {
      this.gameState.setState(GameStates.PAUSED);
      this.ui.setPlayButtonLabel("Resume");
      this.hud.update({
        stateText: "Paused — Press Resume to continue"
      });
    }
  }

  restart() {
    const level = this.levelManager.getCurrentLevel();
    this.loadLevel(level.id);
  }

  nextLevel() {
    const current = this.levelManager.getCurrentLevel();
    const nextId = current.id + 1;
    if (this.levelManager.selectLevel(nextId)) {
      this.program = [];
      this.loadLevel(nextId);
    }
  }

  toggleMute() {
    this.sound.muted = !this.sound.muted;
    this.ui.setMuteLabel(this.sound.muted);
  }

  start() {
    this.lastTimestamp = performance.now();
    const loop = (timestamp) => {
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  update(dt) {
    this.animTime += dt;
    this.robot.update(dt);

    if (this.gameState.is(GameStates.RUNNING)) {
      this.elapsedSeconds += dt;
      this.stepTimer += dt;

      if (this.stepTimer >= this.stepInterval) {
        this.stepTimer -= this.stepInterval;
        this._executeNextStep();
      }

      this.hud.update({
        elapsedSeconds: this.elapsedSeconds
      });
    }
  }

  _executeNextStep() {
    const level = this.levelManager.getCurrentLevel();

    if (this.stepIndex >= this.compiledSteps.length) {
      this.sound.playError();
      this.gameState.setState(GameStates.LOST);
      this.ui.setPlayButtonLabel("Play");
      this.ui.renderProgram(this.program, -1);
      this.hud.update({
        stateText: "Program finished — goal not reached. Press Restart and try again!"
      });
      return;
    }

    const step = this.compiledSteps[this.stepIndex];
    this.ui.renderProgram(this.program, step.sourceIndex);

    if (step.type === "MOVE") {
      const next = this.robot.getNextPosition();
      const inBounds = Collision.isWithinBounds(next.col, next.row, level.cols, level.rows);
      const hitObstacle = Collision.isObstacle(next.col, next.row, level.obstacles);

      if (!inBounds || hitObstacle) {
        this.sound.playError();
        this.gameState.setState(GameStates.LOST);
        this.ui.setPlayButtonLabel("Play");
        this.ui.renderProgram(this.program, -1);
        this.hud.update({
          stateText: hitObstacle
            ? "Blocked by an obstacle! Press Restart and adjust your blocks."
            : "Hit the arena wall! Press Restart and adjust your blocks."
        });
        return;
      }

      this.robot.moveForward();
      this.sound.playStep();
    } else if (step.type === "TURN_LEFT") {
      this.robot.turnLeft();
      this.sound.playTurn();
    } else if (step.type === "TURN_RIGHT") {
      this.robot.turnRight();
      this.sound.playTurn();
    }

    this.stepIndex++;

    if (Collision.isGoal(this.robot.col, this.robot.row, level.goal)) {
      this.sound.playWin();
      this.gameState.setState(GameStates.COMPLETED);
      this.ui.setPlayButtonLabel("Play");
      this.ui.renderProgram(this.program, -1);
      const bonus = Math.max(0, 50 - this.program.length * 5);
      this.score += 100 + bonus;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        localStorage.setItem("coding_blocks_best_score", String(this.bestScore));
      }
      const hasNext = level.id < this.levelManager.levels.length;
      this.ui.setNextLevelVisible(hasNext);
      this.hud.update({
        score: this.score,
        stateText: hasNext
          ? `Level ${level.id} Complete! (+${100 + bonus} pts) — Click Next Level`
          : `All Levels Complete! Score: ${this.score} pts (Best: ${this.bestScore})`
      });
    }
  }

  render() {
    const level = this.levelManager.getCurrentLevel();
    this.renderer.render(level, this.robot, this.animTime);
  }
}
