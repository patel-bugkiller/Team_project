/**
 * main.js
 * Entry point: initializes G0574: Rival Copy once the DOM is ready.
 */
window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    console.error("Game canvas element (#game-canvas) not found.");
    return;
  }

  const game = new Game(canvas);
  game.start();
});
