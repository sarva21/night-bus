/**
 * Mysterious shadow-like entity that follows the NIGHT BUS.
 * Never a combat opponent; exists to build suspense and influence decisions.
 */
export class ShadowEntity {
  constructor() {
    this.x = 60;
    this.y = 492;
    this.targetX = 60;

    // Distance states: 'FAR' | 'NEAR' | 'CLOSE' | 'HIDDEN'
    this.distanceState = 'FAR';
    this.distanceToBus = 160;

    // Visibility & fade for disappearance/reappearance
    this.alpha = 0;
    this.targetAlpha = 0.65;
    this.isVisible = true;
    this.phaseTimer = 4.0;
    this.animTimer = 0;
  }

  /**
   * React to player stop selection (e.g., unsafe stop draws it closer).
   * @param {boolean} isSafe
   */
  onStopSelected(isSafe) {
    if (!isSafe) {
      this.isVisible = true;
      this.targetAlpha = 0.88;
      this.phaseTimer = 6.0;
    } else {
      this.targetAlpha = 0.45;
    }
  }

  /**
   * @param {number} dt
   * @param {Bus} bus
   */
  update(dt, bus) {
    this.animTimer += dt;
    this.phaseTimer -= dt;

    // Periodically disappear into the fog and reappear
    if (this.phaseTimer <= 0) {
      this.isVisible = !this.isVisible;
      this.targetAlpha = this.isVisible ? 0.65 : 0;
      this.phaseTimer = this.isVisible ? 6 + Math.random() * 4 : 3 + Math.random() * 3;
    }

    // Smooth fade
    const fadeSpeed = 1.2;
    if (this.alpha < this.targetAlpha) {
      this.alpha = Math.min(this.targetAlpha, this.alpha + fadeSpeed * dt);
    } else if (this.alpha > this.targetAlpha) {
      this.alpha = Math.max(this.targetAlpha, this.alpha - fadeSpeed * dt);
    }

    // Follow behind the bus
    if (bus) {
      const desiredOffset = this.isVisible ? 130 : 210;
      this.targetX = Math.max(36, bus.x - desiredOffset);
      this.x += (this.targetX - this.x) * Math.min(1, dt * 1.4);
      this.distanceToBus = Math.abs(bus.x - this.x);

      if (this.alpha < 0.08) {
        this.distanceState = 'HIDDEN';
      } else if (this.distanceToBus < 110) {
        this.distanceState = 'CLOSE';
      } else if (this.distanceToBus < 180) {
        this.distanceState = 'NEAR';
      } else {
        this.distanceState = 'FAR';
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (this.alpha <= 0.02) return;

    const sway = Math.sin(this.animTimer * 1.6) * 3;
    const stretch = Math.sin(this.animTimer * 2.1) * 2;
    const ex = this.x + sway;
    const ey = this.y;

    ctx.save();
    ctx.globalAlpha = this.alpha;

    // Environmental mist aura around the entity
    const aura = ctx.createRadialGradient(ex, ey + 28, 6, ex, ey + 28, 56);
    aura.addColorStop(0, 'rgba(6, 10, 18, 0.75)');
    aura.addColorStop(1, 'rgba(6, 10, 18, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(ex, ey + 28, 56, 0, Math.PI * 2);
    ctx.fill();

    // Tall, elongated shadow silhouette
    ctx.fillStyle = '#05070d';
    ctx.beginPath();
    ctx.moveTo(ex - 14, ey + 64);
    ctx.quadraticCurveTo(ex - 12, ey + 20, ex - 6, ey - 10 - stretch);
    ctx.quadraticCurveTo(ex, ey - 22 - stretch, ex + 6, ey - 10 - stretch);
    ctx.quadraticCurveTo(ex + 12, ey + 20, ex + 14, ey + 64);
    ctx.closePath();
    ctx.fill();

    // Faint, unsettling pale-blue eyes
    ctx.fillStyle = 'rgba(185, 210, 235, 0.55)';
    ctx.beginPath();
    ctx.arc(ex - 3, ey - 8 - stretch, 1.4, 0, Math.PI * 2);
    ctx.arc(ex + 3, ey - 8 - stretch, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
