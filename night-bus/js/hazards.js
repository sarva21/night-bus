/**
 * Moving road barriers for Level 2.
 * Predictable, fair horizontal patrol obstacles that temporarily block stops.
 */
export class HazardsManager {
  constructor() {
    this.active = false;
    this.barriers = [];
    this.time = 0;
  }

  /**
   * Enable or disable moving blockers based on level.
   * @param {boolean} enabled
   */
  setEnabled(enabled) {
    this.active = enabled;
    if (!enabled) {
      this.barriers = [];
      return;
    }

    this.barriers = [
      {
        x: 340,
        y: 528,
        width: 56,
        height: 36,
        minX: 280,
        maxX: 660,
        speed: 95,
        dir: 1,
      },
      {
        x: 960,
        y: 528,
        width: 56,
        height: 36,
        minX: 620,
        maxX: 1020,
        speed: 110,
        dir: -1,
      },
    ];
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    if (!this.active) return;
    this.time += dt;

    for (const b of this.barriers) {
      b.x += b.speed * b.dir * dt;
      if (b.x <= b.minX) {
        b.x = b.minX;
        b.dir = 1;
      } else if (b.x + b.width >= b.maxX) {
        b.x = b.maxX - b.width;
        b.dir = -1;
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.active) return;

    const pulse = 0.6 + Math.sin(this.time * 6) * 0.35;

    for (const b of this.barriers) {
      ctx.save();

      // Barrier legs
      ctx.fillStyle = '#1b2432';
      ctx.fillRect(b.x + 6, b.y + 18, 5, 18);
      ctx.fillRect(b.x + b.width - 11, b.y + 18, 5, 18);

      // Striped road barrier board
      ctx.fillStyle = '#2a3342';
      ctx.strokeStyle = '#d98a3c';
      ctx.lineWidth = 2;
      ctx.fillRect(b.x, b.y, b.width, 18);
      ctx.strokeRect(b.x, b.y, b.width, 18);

      // Hazard warning stripes
      ctx.fillStyle = '#d98a3c';
      for (let sx = 6; sx < b.width - 8; sx += 16) {
        ctx.fillRect(b.x + sx, b.y + 3, 7, 12);
      }

      // Flashing warning beacon on top
      ctx.fillStyle = `rgba(235, 110, 75, ${pulse})`;
      ctx.beginPath();
      ctx.arc(b.x + b.width * 0.5, b.y - 4, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }
}
