import { InputManager } from './input.js';
import { AudioManager } from './audio.js';
import { HUD } from './hud.js';
import { EffectsManager } from './effects.js';
import { Environment } from './environment.js';
import { ShadowEntity } from './entity.js';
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
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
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

    // Journey & validation state
    this.score = 0;
    this.danger = 0;
    this.journeyProgress = 0;
    this.safeStopsCount = 0;
    this.totalStops = 3;
    this.decisionTimer = null;
    this._nextDecisionTimer = 0;

    // Subsystems
    this.input = new InputManager();
    this.audio = new AudioManager();
    this.hud = new HUD(this);
    this.environment = new Environment(this.width, this.height);
    this.effects = new EffectsManager();
    this.levels = new LevelManager();
    this.player = new Player();
    this.bus = new Bus();
    this.stops = new StopsManager();
    this.entity = new ShadowEntity();
    this.hazards = new HazardsManager();
    this.collision = new CollisionSystem();
  }

  /**
   * Initialize subsystems and transition to initial menu state.
   */
  init() {
    this.input.init();
    this.audio.init();
    this._bindMenuEvents();
    this._syncMenuUI();
    this.setState(GAME_STATES.MENU);
  }

  _bindMenuEvents() {
    this.menuOverlay = document.getElementById('menuOverlay');
    this.mainMenuPanel = document.getElementById('mainMenuPanel');
    this.levelSelectPanel = document.getElementById('levelSelectPanel');
    this.instructionsPanel = document.getElementById('instructionsPanel');

    this.btnStartGame = document.getElementById('btnStartGame');
    this.btnLevelSelect = document.getElementById('btnLevelSelect');
    this.btnInstructions = document.getElementById('btnInstructions');
    this.btnSoundToggle = document.getElementById('btnSoundToggle');
    this.volumeSlider = document.getElementById('volumeSlider');

    this.btnLevel1 = document.getElementById('btnLevel1');
    this.btnLevel2 = document.getElementById('btnLevel2');
    this.level2Status = document.getElementById('level2Status');
    this.btnLevelBack = document.getElementById('btnLevelBack');
    this.btnInstructionsBack = document.getElementById('btnInstructionsBack');

    this.levelCompleteOverlay = document.getElementById('levelCompleteOverlay');
    this.levelCompleteStats = document.getElementById('levelCompleteStats');
    this.btnNextLevel = document.getElementById('btnNextLevel');
    this.btnReplayLevel = document.getElementById('btnReplayLevel');

    this.gameOverOverlay = document.getElementById('gameOverOverlay');
    this.gameOverStats = document.getElementById('gameOverStats');
    this.btnRetryLevel = document.getElementById('btnRetryLevel');
    this.btnGameOverMenu = document.getElementById('btnGameOverMenu');

    this.pauseOverlay = document.getElementById('pauseOverlay');
    this.btnResume = document.getElementById('btnResume');
    this.btnPauseRestart = document.getElementById('btnPauseRestart');
    this.btnPauseMenu = document.getElementById('btnPauseMenu');

    this.btnNextLevel?.addEventListener('click', () => {
      if (this.levels.currentLevel < 2) {
        this.startLevel(2);
      } else {
        this.setState(GAME_STATES.MENU);
      }
    });
    this.btnReplayLevel?.addEventListener('click', () => this.restartLevel());
    this.btnRetryLevel?.addEventListener('click', () => this.restartLevel());
    this.btnGameOverMenu?.addEventListener('click', () => this.setState(GAME_STATES.MENU));
    this.btnResume?.addEventListener('click', () => this.setState(GAME_STATES.PLAYING));
    this.btnPauseRestart?.addEventListener('click', () => this.restartLevel());
    this.btnPauseMenu?.addEventListener('click', () => this.setState(GAME_STATES.MENU));

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.state === GAME_STATES.PLAYING) {
          this.setState(GAME_STATES.PAUSED);
        } else if (this.state === GAME_STATES.PAUSED) {
          this.setState(GAME_STATES.PLAYING);
        }
      }
    });

    this.btnStartGame?.addEventListener('click', () => this.startLevel(1));

    this.btnLevelSelect?.addEventListener('click', () => {
      this._syncLevelButtons();
      this._showMenuPanel(this.levelSelectPanel);
    });

    this.btnInstructions?.addEventListener('click', () => {
      this._showMenuPanel(this.instructionsPanel);
    });

    this.btnSoundToggle?.addEventListener('click', () => {
      this.audio.startAmbient();
      this.audio.toggle();
      this._syncSoundButton();
    });

    if (this.volumeSlider) {
      this.volumeSlider.value = String(Math.round(this.audio.volume * 100));
      this.volumeSlider.addEventListener('input', (e) => {
        this.audio.startAmbient();
        this.audio.setVolume(Number(e.target.value) / 100);
      });
    }

    this.btnLevel1?.addEventListener('click', () => this.startLevel(1));
    this.btnLevel2?.addEventListener('click', () => this.startLevel(2));

    this.btnLevelBack?.addEventListener('click', () => {
      this._showMenuPanel(this.mainMenuPanel);
    });

    this.btnInstructionsBack?.addEventListener('click', () => {
      this._showMenuPanel(this.mainMenuPanel);
    });
  }

  _showMenuPanel(targetPanel) {
    this.mainMenuPanel?.classList.toggle('hidden', targetPanel !== this.mainMenuPanel);
    this.levelSelectPanel?.classList.toggle('hidden', targetPanel !== this.levelSelectPanel);
    this.instructionsPanel?.classList.toggle('hidden', targetPanel !== this.instructionsPanel);
  }

  _syncMenuUI() {
    this._syncSoundButton();
    this._syncLevelButtons();
  }

  _syncSoundButton() {
    if (this.btnSoundToggle) {
      this.btnSoundToggle.textContent = `Sound: ${this.audio.isEnabled() ? 'ON' : 'OFF'}`;
    }
  }

  _syncLevelButtons() {
    const level2Unlocked = this.levels.isUnlocked(2);
    if (this.btnLevel2) {
      this.btnLevel2.disabled = !level2Unlocked;
    }
    if (this.level2Status) {
      this.level2Status.textContent = level2Unlocked ? 'UNLOCKED' : 'LOCKED';
    }
  }

  _renderLevel1Tutorial(ctx) {
    if (this.levels.currentLevel !== 1) return;

    const tips = [
      '1. Identify Stops: Look for the lit roadside bus stop signs ahead.',
      '2. Navigate: Use [A]/[D] or [Left]/[Right] to walk between stops.',
      '3. Select: Stand near a stop and press [E] or [Enter] to choose it.',
      '4. Safe Clues: Safe stops have a steady lantern; unsafe stops flicker.',
      '5. Complete Journey: Select 3 safe stops to finish Level 1.',
    ];

    const tipIndex = Math.min(this.journeyProgress, tips.length - 1);

    ctx.save();
    ctx.fillStyle = 'rgba(8, 13, 24, 0.72)';
    ctx.strokeStyle = 'rgba(118, 142, 174, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(300, 648, 680, 48, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(218, 228, 240, 0.9)';
    ctx.font = '500 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tips[tipIndex], 640, 672);
    ctx.restore();
  }

  _handleBusInput() {
    if (this.input.isDown('ArrowRight') || this.input.isDown('KeyD')) {
      this.bus.resume(this.bus.maxSpeed);
    } else if (
      this.input.isDown('ArrowLeft') ||
      this.input.isDown('KeyA') ||
      this.input.isDown('Space')
    ) {
      this.bus.stop();
    }

    if (
      (this.input.isDown('KeyE') || this.input.isDown('Enter')) &&
      !this._interactKeyHeld
    ) {
      const result = this.stops.selectNearest(this.player);
      if (result) {
        this.validateStopSelection(result);
      } else {
        this.bus.toggleDoor();
      }
      this._interactKeyHeld = true;
    } else if (!this.input.isDown('KeyE') && !this.input.isDown('Enter')) {
      this._interactKeyHeld = false;
    }
  }

  /**
   * Validate the player's stop selection, update score/journey/danger,
   * notify the shadow entity, and schedule the next decision point.
   * @param {{ selected: boolean, isSafe: boolean }} result
   */
  validateStopSelection(result) {
    this.audio.playStopFeedback(result.isSafe);
    this.entity.onStopSelected(result.isSafe);
    this.hud.triggerSelectionFeedback(result.isSafe);

    if (result.isSafe) {
      this.score += 100;
      this.journeyProgress += 1;
      this.safeStopsCount += 1;
      this.stops.feedbackMessage = 'SAFE STOP — +100 SCORE';
      this.stops.feedbackColor = '#7be0b8';
    } else {
      this.score = Math.max(0, this.score - 50);
      this.danger = Math.min(100, this.danger + 35);
      this.stops.feedbackMessage = 'UNSAFE STOP — DANGER +35%';
      this.stops.feedbackColor = '#e06c75';
    }
    this.stops.feedbackTimer = 2.0;

    if (this.danger >= 100) {
      this.setState(GAME_STATES.GAME_OVER);
      return;
    }

    this._nextDecisionTimer = 1.8;
  }

  _resetDecisionTimer() {
    this.decisionTimer = this.levels.getCurrentConfig().timeLimit;
  }

  /**
   * Instant restart of the current level.
   */
  restartLevel() {
    this.startLevel(this.levels.currentLevel);
  }

  /**
   * Launch a specific level if unlocked.
   * @param {number} levelNumber
   */
  startLevel(levelNumber) {
    if (!this.levels.startLevel(levelNumber)) {
      return;
    }
    this.audio.startAmbient();
    const config = this.levels.getCurrentConfig();
    this.score = 0;
    this.danger = 0;
    this.journeyProgress = 0;
    this.safeStopsCount = 0;
    this.totalStops = config.totalStops;
    this._nextDecisionTimer = 0;
    this.player.x = 460;
    this.bus.x = 220;
    this.entity.x = 60;
    this.entity.presenceLevel = 0;
    this.hazards.setEnabled(levelNumber >= 2);
    this.stops.setupDecisionPoint(0);
    this._resetDecisionTimer();
    this.setState(GAME_STATES.PLAYING);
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

    if (this.menuOverlay) {
      const showMenu = nextState === GAME_STATES.MENU;
      this.menuOverlay.classList.toggle('hidden', !showMenu);
      if (showMenu) {
        this._syncMenuUI();
        this._showMenuPanel(this.mainMenuPanel);
      }
    }

    if (this.levelCompleteOverlay) {
      const showComplete = nextState === GAME_STATES.LEVEL_COMPLETE;
      this.levelCompleteOverlay.classList.toggle('hidden', !showComplete);
      if (showComplete && this.levelCompleteStats) {
        this.levelCompleteStats.textContent = `Final Score: ${this.score}  |  Safe Stops: ${this.safeStopsCount} / ${this.totalStops}`;
      }
    }

    if (this.gameOverOverlay) {
      const showOver = nextState === GAME_STATES.GAME_OVER;
      this.gameOverOverlay.classList.toggle('hidden', !showOver);
      if (showOver && this.gameOverStats) {
        this.gameOverStats.textContent = `Final Score: ${this.score}  |  Safe Stops: ${this.safeStopsCount} / ${this.totalStops}`;
      }
    }

    if (this.pauseOverlay) {
      this.pauseOverlay.classList.toggle('hidden', nextState !== GAME_STATES.PAUSED);
    }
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
        this.environment.update(dt);
        this.effects.update(dt);
        break;
      case GAME_STATES.PAUSED:
      case GAME_STATES.LEVEL_COMPLETE:
      case GAME_STATES.GAME_OVER:
        // Stop updating gameplay behind pause and result screens
        break;
      case GAME_STATES.PLAYING:
        this.environment.update(dt);
        this.levels.update(dt);
        this._handleBusInput();
        this.bus.update(dt);
        this.player.update(dt, this.input);
        this.hazards.update(dt);
        this.collision.check(this.player, this.bus, this.stops, this.hazards, this.entity);
        this.stops.update(dt, this.player);
        this.entity.update(dt, this.bus, {
          danger: this.danger,
          journeyProgress: this.journeyProgress,
          totalStops: this.totalStops,
          level: this.levels.currentLevel,
        });
        const tension = Math.min(
          1,
          this.danger / 100 + (this.entity.distanceState === 'CLOSE' ? 0.3 : 0)
        );
        this.effects.update(dt, tension);
        this.hud.update(dt);

        // Level 2 countdown timer during active stop decision
        if (
          this.levels.currentLevel >= 2 &&
          !this.stops.decisionResolved &&
          this.decisionTimer !== null
        ) {
          this.decisionTimer = Math.max(0, this.decisionTimer - dt);
          if (this.decisionTimer <= 0) {
            this.stops.decisionResolved = true;
            this.validateStopSelection({ selected: true, isSafe: false });
          }
        }

        if (this._nextDecisionTimer > 0) {
          this._nextDecisionTimer -= dt;
          if (this._nextDecisionTimer <= 0) {
            if (this.journeyProgress >= this.totalStops) {
              this.levels.completeLevel(this.levels.currentLevel);
              this.setState(GAME_STATES.LEVEL_COMPLETE);
            } else {
              this.stops.setupDecisionPoint(this.journeyProgress);
              this._resetDecisionTimer();
            }
          }
        }
        break;
    }

    this.input.update();
  }

  /**
   * Render the current frame.
   */
  render() {
    const { ctx, width, height } = this;

    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, width, height);

    this.environment.render(ctx);
    if (this.state === GAME_STATES.PLAYING) {
      this.entity.render(ctx);
      this.stops.render(ctx);
      this.hazards.render(ctx);
      this.bus.render(ctx);
      this.player.render(ctx);
    }
    this.effects.render(ctx);
    this.hud.render(ctx);

    if (this.state === GAME_STATES.PLAYING) {
      this._renderLevel1Tutorial(ctx);
      ctx.save();
      ctx.fillStyle = 'rgba(205, 218, 232, 0.75)';
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`LEVEL ${this.levels.currentLevel}`, 24, 20);
      ctx.restore();
    }
  }
}
