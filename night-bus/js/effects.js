/**
 * Visual effects manager: drifting fog layers and subtle vignette.
 */
export class EffectsManager {
  constructor() {
    this.time = 0;
    this.tension = 0; // 0..1 atmospheric tension
    this.fogLayers = [
      { yRatio: 0.48, height: 150, speed: 12, alpha: 0.08, offset: 0 },
      { yRatio: 0.56, height: 190, speed: -18, alpha: 0.11, offset: 240 },
      { yRatio: 0.66, height: 220, speed: 9, alpha: 0.07, offset: 520 },
    ];
  }

  /**
   * @param {number} dt
   * @param {number} [tension] - 0..1 atmospheric tension from danger/entity proximity
   */
  update(dt, tension = 0) {
    this.time += dt;
    this.tension += (tension - this.tension) * Math.min(1, dt * 2);
    for (const layer of this.fogLayers) {
      layer.offset = (layer.offset + layer.speed * dt) % 1280;
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const { width, height } = ctx.canvas;

    // Subtle drifting fog bands
    for (const layer of this.fogLayers) {
      const y = height * layer.yRatio;
      const grad = ctx.createLinearGradient(0, y, 0, y + layer.height);
      grad.addColorStop(0, 'rgba(130, 148, 172, 0)');
      grad.addColorStop(0.5, `rgba(130, 148, 172, ${layer.alpha})`);
      grad.addColorStop(1, 'rgba(130, 148, 172, 0)');

      ctx.fillStyle = grad;
      ctx.fillRect(0, y, width, layer.height);

      // Soft drifting mist patches
      ctx.fillStyle = `rgba(155, 174, 198, ${layer.alpha * 0.55})`;
      for (let i = -1; i <= 2; i++) {
        const x = ((layer.offset + i * 520) % (width + 520)) - 260;
        ctx.beginPath();
        ctx.ellipse(
          x + 220,
          y + layer.height * 0.55,
          260,
          layer.height * 0.32,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    // Subtle dark vignette to keep focus on the road & gameplay area
    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      width * 0.28,
      width * 0.5,
      height * 0.5,
      width * 0.72
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, `rgba(3, 5, 10, ${0.52 + this.tension * 0.25})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);

    if (this.tension > 0.25) {
      ctx.fillStyle = `rgba(110, 20, 30, ${(this.tension - 0.25) * 0.14})`;
      ctx.fillRect(0, 0, width, height);
    }
  }
}
