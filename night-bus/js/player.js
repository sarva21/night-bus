/**
 * Player character (bus driver / conductor) for NIGHT BUS.
 * Responsible for walking along the roadside and selecting safe stops.
 * No combat mechanics.
 */
export class Player {
  constructor() {
    this.width = 24;
    this.height = 54;

    // Position on the roadside
    this.x = 460;
    this.y = 532;

    // Movement & collision boundaries
    this.speed = 175;
    this.vx = 0;
    this.facing = 1; // 1 = right, -1 = left
    this.minX = 40;
    this.maxX = 1240 - this.width;

    // Animation state: 'IDLE' | 'WALK'
    this.animState = 'IDLE';
    this.animTimer = 0;

    // Interaction range for bus stop selection
    this.interactionRadius = 70;
    this.canInteract = false;
  }

  /**
   * @param {InputManager} input
   * @param {number} dt
   */
  update(dt, input) {
    let moveDir = 0;
    if (input) {
      if (input.isDown('ArrowLeft') || input.isDown('KeyA')) moveDir -= 1;
      if (input.isDown('ArrowRight') || input.isDown('KeyD')) moveDir += 1;
    }

    this.vx = moveDir * this.speed;
    this.x += this.vx * dt;

    // Clamp to collision boundaries
    if (this.x < this.minX) this.x = this.minX;
    if (this.x > this.maxX) this.x = this.maxX;

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.animState = 'WALK';
      this.animTimer += dt * 10;
    } else {
      this.animState = 'IDLE';
      this.animTimer += dt * 2.5;
    }
  }

  /**
   * Check if a target point is within the player's interaction range.
   * @param {number} targetX
   * @param {number} targetY
   * @returns {boolean}
   */
  isInRange(targetX, targetY) {
    const cx = this.x + this.width * 0.5;
    const cy = this.y + this.height * 0.5;
    const dx = targetX - cx;
    const dy = targetY - cy;
    return Math.hypot(dx, dy) <= this.interactionRadius;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const isWalking = this.animState === 'WALK';
    const bob = isWalking
      ? Math.abs(Math.sin(this.animTimer)) * -3
      : Math.sin(this.animTimer) * 1.2;

    const legSwing = isWalking ? Math.sin(this.animTimer) * 7 : 0;
    const armSwing = isWalking ? -Math.sin(this.animTimer) * 6 : 0;

    const px = this.x + this.width * 0.5;
    const py = this.y + bob;

    ctx.save();

    // Ground shadow
    ctx.fillStyle = 'rgba(2, 4, 8, 0.55)';
    ctx.beginPath();
    ctx.ellipse(px, this.y + this.height + 2, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = '#141c28';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(px - 3, py + 34);
    ctx.lineTo(px - 3 + legSwing, py + this.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px + 3, py + 34);
    ctx.lineTo(px + 3 - legSwing, py + this.height);
    ctx.stroke();

    // Coat / torso (distinctive muted teal-slate uniform)
    ctx.fillStyle = '#2b4057';
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 15, 16, 22, 4);
    ctx.fill();

    // Arm
    ctx.strokeStyle = '#36506c';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(px + this.facing * 2, py + 19);
    ctx.lineTo(px + this.facing * 2 + armSwing, py + 33);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#c8b8a6';
    ctx.beginPath();
    ctx.arc(px, py + 8, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Conductor cap
    ctx.fillStyle = '#151f2e';
    ctx.fillRect(px - 7, py + 1, 14, 4);
    ctx.fillRect(px + (this.facing > 0 ? 1 : -9), py + 4, 8, 2);

    // Subtle interaction prompt when near a bus stop interface
    if (this.canInteract) {
      ctx.fillStyle = 'rgba(225, 236, 248, 0.9)';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('[E] Select Stop', px, py - 10);
    }

    ctx.restore();
  }
}
