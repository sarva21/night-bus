/**
 * Heads-up display for NIGHT BUS.
 * Shows current level, journey progress, score, and danger level.
 */
export class HUD {
  /**
   * @param {Game} game
   */
  constructor(game) {
    this.game = game;
  }

  update(dt) {}

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (this.game.state !== 'PLAYING') return;

    const { width } = ctx.canvas;
    const { score, danger, journeyProgress, totalStops } = this.game;

    ctx.save();
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.textBaseline = 'top';

    // Top-right stats
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(205, 218, 232, 0.85)';
    ctx.fillText(`SCORE: ${score}`, width - 24, 20);

    ctx.fillStyle = 'rgba(165, 185, 210, 0.8)';
    ctx.fillText(`STOPS: ${journeyProgress} / ${totalStops}`, width - 24, 44);

    // Danger indicator
    ctx.fillStyle =
      danger >= 70
        ? 'rgba(235, 95, 105, 0.95)'
        : danger >= 35
          ? 'rgba(230, 175, 95, 0.9)'
          : 'rgba(140, 175, 205, 0.8)';
    ctx.fillText(`DANGER: ${danger}%`, width - 24, 68);

    ctx.restore();
  }
}
