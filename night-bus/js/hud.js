/**
 * Minimal, readable gameplay HUD for NIGHT BUS.
 */
export class HUD {
  /**
   * @param {Game} game
   */
  constructor(game) {
    this.game = game;
    this.flashColor = null;
    this.flashAlpha = 0;
  }

  /**
   * Trigger a subtle screen-edge feedback flash.
   * @param {boolean} isSafe
   */
  triggerSelectionFeedback(isSafe) {
    this.flashColor = isSafe ? '110, 225, 175' : '225, 85, 95';
    this.flashAlpha = 0.28;
  }

  update(dt) {
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 0.7);
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (this.game.state !== 'PLAYING') return;

    const { width, height } = ctx.canvas;
    const {
      score,
      danger,
      journeyProgress,
      totalStops,
      safeStopsCount,
      decisionTimer,
      levels,
      entity,
    } = this.game;

    ctx.save();

    // Subtle selection feedback flash
    if (this.flashAlpha > 0 && this.flashColor) {
      ctx.fillStyle = `rgba(${this.flashColor}, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, width, height);
    }

    // Top-left: Level, Stop #, Entity Distance
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 15px system-ui, sans-serif';

    const levelName = levels.getCurrentConfig().name;
    ctx.fillStyle = 'rgba(205, 218, 232, 0.85)';
    ctx.fillText(
      `LEVEL ${levels.currentLevel}: ${levelName}  •  STOP #${Math.min(journeyProgress + 1, totalStops)}`,
      24,
      20
    );

    const entityState = entity ? entity.distanceState : 'HIDDEN';
    ctx.fillStyle =
      entityState === 'CLOSE'
        ? 'rgba(235, 95, 105, 0.9)'
        : entityState === 'NEAR'
          ? 'rgba(230, 175, 95, 0.85)'
          : 'rgba(145, 165, 190, 0.75)';
    ctx.font = '500 13px system-ui, sans-serif';
    ctx.fillText(`ENTITY: ${entityState}`, 24, 44);

    // Top-center: Level 2 Countdown Timer (no time pressure in Level 1)
    if (levels.currentLevel >= 2 && decisionTimer !== null) {
      ctx.textAlign = 'center';
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.fillStyle =
        decisionTimer <= 4
          ? 'rgba(235, 95, 105, 0.95)'
          : 'rgba(218, 228, 240, 0.9)';
      ctx.fillText(`${Math.ceil(decisionTimer)}s`, width / 2, 20);
    }

    // Top-right: Score, Safe Stops, Journey Progress Bar, Danger
    ctx.textAlign = 'right';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(205, 218, 232, 0.88)';
    ctx.fillText(`SCORE: ${score}`, width - 24, 20);

    ctx.font = '500 13px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(123, 224, 184, 0.85)';
    ctx.fillText(`SAFE STOPS: ${safeStopsCount}`, width - 24, 42);

    // Journey progress bar
    const barW = 140;
    const barH = 6;
    const barX = width - 24 - barW;
    const barY = 64;
    const progressRatio = totalStops > 0 ? journeyProgress / totalStops : 0;

    ctx.fillStyle = 'rgba(30, 42, 62, 0.85)';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = 'rgba(140, 185, 230, 0.85)';
    ctx.fillRect(barX, barY, barW * Math.min(1, progressRatio), barH);

    // Danger indicator
    ctx.fillStyle =
      danger >= 70
        ? 'rgba(235, 95, 105, 0.95)'
        : danger >= 35
          ? 'rgba(230, 175, 95, 0.9)'
          : 'rgba(140, 175, 205, 0.8)';
    ctx.fillText(`DANGER: ${danger}%`, width - 24, 78);

    ctx.restore();
  }
}
