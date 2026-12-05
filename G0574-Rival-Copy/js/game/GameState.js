/**
 * GameState.js
 * Defines all valid game states for G0574: Rival Copy.
 */
const GameStates = Object.freeze({
  READY: "READY",
  RUNNING: "RUNNING",
  RECORDING: "RECORDING",
  REPLAYING: "REPLAYING",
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
