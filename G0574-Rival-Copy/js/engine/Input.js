/**
 * Input.js
 * Tracks keyboard input state for WASD and Arrow keys.
 */
class Input {
  constructor() {
    this.keys = new Set();

    this._onKeyDown = (e) => {
      this.keys.add(e.code);
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
  }

  isAccelerating() {
    return this.keys.has("KeyW") || this.keys.has("ArrowUp");
  }

  isBraking() {
    return this.keys.has("KeyS") || this.keys.has("ArrowDown");
  }

  isTurningLeft() {
    return this.keys.has("KeyA") || this.keys.has("ArrowLeft");
  }

  isTurningRight() {
    return this.keys.has("KeyD") || this.keys.has("ArrowRight");
  }

  destroy() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
  }
}
