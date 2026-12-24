import { Game } from './game.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const game = new Game(canvas, ctx);

let lastTime = 0;

/**
 * Main animation loop using requestAnimationFrame with delta time.
 * @param {number} timestamp
 */
function gameLoop(timestamp) {
  if (!lastTime) {
    lastTime = timestamp;
  }

  // Delta time in seconds, clamped to prevent large jumps on tab switch
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
  lastTime = timestamp;

  game.update(dt);
  game.render();

  requestAnimationFrame(gameLoop);
}

game.init();
requestAnimationFrame(gameLoop);
