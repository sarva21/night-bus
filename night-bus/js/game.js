import { InputManager } from './input.js';
import { AudioManager } from './audio.js';
import { HUD } from './hud.js';
import { EffectsManager } from './effects.js';
import { LevelManager } from './levels.js';
import { Player } from './player.js';
import { Bus } from './bus.js';
import { StopsManager } from './stops.js';
import { HazardsManager } from './hazards.js';
import { CollisionSystem } from './collision.js';

export const GAME_STATES = Object.freeze({
  BOOT: 'BOOT',
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
});

/**
 * Centralized game state manager and subsystem coordinator.
 */
export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {CanvasRenderingContext2D} ctx
   */
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.width = canvas.width;
    this.height = canvas.height;

    this.state = GAME_STATES.BOOT;
    this.elapsedTime = 0;

    // Subsystems
    this.input = new InputManager();
    this.audio = new AudioManager();
    this.hud = new HUD(this);
    this.effects = new EffectsManager();
    this.levels = new LevelManager();
    this.player = new Player();
    this.bus = new Bus();
    this.stops = new StopsManager();
    this.hazards = new HazardsManager();
    this.collision = new CollisionSystem();
  }

  /**
   * Initialize subsystems and transition to initial menu state.
   */
  init() {
    this.input.init();
    this.audio.init();
    this.setState(GAME_STATES.MENU);
  }

  /**
   * Transition to a new game state.
   * @param {string} nextState
   */
  setState(nextState) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
      throw new Error(`Invalid game state: ${nextState}`);
    }
    this.state = nextState;
  }

  /**
   * Update active subsystems based on current game state.
   * @param {number} dt - Delta time in seconds.
   */
  update(dt) {
    this.elapsedTime += dt;

    switch (this.state) {
      case GAME_STATES.BOOT:
      case GAME_STATES.MENU:
      case GAME_STATES.PAUSED:
      case GAME_STATES.GAME_OVER:
        this.effects.update(dt);
        break;
      case GAME_STATES.PLAYING:
        this.levels.update(dt);
        this.bus.update(dt);
        this.player.update(dt);
        this.stops.update(dt);
        this.hazards.update(dt);
        this.collision.check();
        this.effects.update(dt);
        this.hud.update(dt);
        break;
    }

    this.input.update();
  }

  /**
   * Render the current frame.
   */
  render() {
    const { ctx, width, height } = this;

    ctx.fillStyle = '#0d1224';
    ctx.fillRect(0, 0, width, height);

    // Placeholder title / state display (no gameplay implemented yet)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#f5c451';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('NIGHT BUS', width / 2, height / 2 - 32);

    ctx.fillStyle = '#9aa8c7';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(
      `State: ${this.state}  |  Canvas: ${width}x${height}`,
      width / 2,
      height / 2 + 28
    );
    ctx.restore();

    this.effects.render(ctx);
    this.hud.render(ctx);
  }
}
