/**
 * main.js
 * Entry point: initializes the Game once the DOM is ready.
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
