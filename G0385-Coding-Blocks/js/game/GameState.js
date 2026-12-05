/**
 * GameState.js
 * Defines valid game states and manages transitions.
 */
const GameStates = Object.freeze({
  READY: "READY",
  RUNNING: "RUNNING",
  PAUSED: "PAUSED",
  COMPLETED: "COMPLETED",
  LOST: "LOST"
});

class GameState {
  constructor() {
    this.current = GameStates.READY;
  }

  setState(nextState) {
    if (!Object.values(GameStates).includes(nextState)) {
      throw new Error(`Invalid game state: ${nextState}`);
    }
    this.current = nextState;
  }

  is(state) {
    return this.current === state;
  }
}
