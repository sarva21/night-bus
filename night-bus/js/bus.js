/**
 * Main NIGHT BUS entity (2D side view).
 * Central gameplay object with movement, speed, stop, and door animations.
 */
export class Bus {
  constructor() {
    this.width = 270;
    this.height = 96;

    // Default road position (centered-left on 1280x720 canvas)
    this.x = 220;
    this.y = 485;

    // Speed & stop state
    this.speed = 0;
    this.targetSpeed = 160;
    this.maxSpeed = 260;
    this.acceleration = 140;
    this.deceleration = 220;
    this.isStopped = false;
    this.isBraking = false;

    // Animation timers
    this.wheelAngle = 0;
    this.bobTimer = 0;

    // Door state: 'CLOSED' | 'OPENING' | 'OPEN' | 'CLOSING'
    this.doorState = 'CLOSED';
    this.doorOpenAmount = 0; // 0 = closed, 1 = open
    this.doorSpeed = 2.4;
  }

  /**
   * @param {number} speed
   */
  setTargetSpeed(speed) {
    this.targetSpeed = Math.max(0, Math.min(this.maxSpeed, speed));
    if (this.targetSpeed > 0 && this.doorState === 'CLOSED') {
      this.isStopped = false;
    }
  }

  stop() {
    this.isStopped = true;
    this.targetSpeed = 0;
  }

  resume(speed = 160) {
    if (this.doorState !== 'CLOSED') {
      this.closeDoor();
    }
    this.isStopped = false;
    this.targetSpeed = Math.max(0, Math.min(this.maxSpeed, speed));
  }

  openDoor() {
    if (this.speed > 5) return; // Safety: only open when nearly stopped
    this.doorState = 'OPENING';
  }

  closeDoor() {
    this.doorState = 'CLOSING';
  }

  toggleDoor() {
    if (this.doorState === 'OPEN' || this.doorState === 'OPENING') {
      this.closeDoor();
    } else {
      this.openDoor();
    }
  }

  /**
   * @param {number} dt - Delta time in seconds
   */
  update(dt) {
    const prevSpeed = this.speed;

    // Smoothly approach targetSpeed
    if (this.speed < this.targetSpeed) {
      this.speed = Math.min(this.targetSpeed, this.speed + this.acceleration * dt);
    } else if (this.speed > this.targetSpeed) {
      this.speed = Math.max(this.targetSpeed, this.speed - this.deceleration * dt);
    }

    this.isBraking = this.speed < prevSpeed - 0.1 || this.speed < 2;
    this.isStopped = this.speed < 1 && this.targetSpeed === 0;

    // Wheel rotation proportional to speed
    const wheelRadius = 20;
    this.wheelAngle += (this.speed / wheelRadius) * dt;

    // Suspension bobbing when moving, subtle engine idle when stopped
    this.bobTimer += dt * (this.speed > 5 ? 8 : 14);

    // Door open/close animation
    if (this.doorState === 'OPENING') {
      this.doorOpenAmount = Math.min(1, this.doorOpenAmount + this.doorSpeed * dt);
      if (this.doorOpenAmount >= 1) this.doorState = 'OPEN';
    } else if (this.doorState === 'CLOSING') {
      this.doorOpenAmount = Math.max(0, this.doorOpenAmount - this.doorSpeed * dt);
      if (this.doorOpenAmount <= 0) this.doorState = 'CLOSED';
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const bobY =
      this.speed > 5
        ? Math.sin(this.bobTimer) * 1.4
        : Math.sin(this.bobTimer) * 0.35;

    const bx = this.x;
    const by = this.y + bobY;
    const bw = this.width;
    const bh = this.height;

    ctx.save();

    // Ground shadow beneath bus
    ctx.fillStyle = 'rgba(2, 4, 8, 0.65)';
    ctx.beginPath();
    ctx.ellipse(bx + bw * 0.5, this.y + bh + 12, bw * 0.52, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Headlight beam (drawn before body so it projects forward)
    this._renderHeadlightBeam(ctx, bx + bw, by + bh - 26);

    // Bus main body
    this._renderBody(ctx, bx, by, bw, bh);

    // Windows & interior lighting
    this._renderWindowsAndInterior(ctx, bx, by, bw, bh);

    // Passenger door (animated)
    this._renderDoor(ctx, bx, by, bw, bh);

    // Headlights & brake lights
    this._renderLights(ctx, bx, by, bw, bh);

    // Wheels
    this._renderWheel(ctx, bx + 56, this.y + bh + 2, 20);
    this._renderWheel(ctx, bx + bw - 56, this.y + bh + 2, 20);

    ctx.restore();
  }

  _renderHeadlightBeam(ctx, originX, originY) {
    const beamGrad = ctx.createRadialGradient(
      originX,
      originY,
      6,
      originX + 260,
      originY + 24,
      320
    );
    beamGrad.addColorStop(0, 'rgba(235, 240, 215, 0.42)');
    beamGrad.addColorStop(0.35, 'rgba(185, 205, 210, 0.16)');
    beamGrad.addColorStop(1, 'rgba(16, 22, 32, 0)');

    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(originX, originY - 8);
    ctx.lineTo(originX + 340, originY - 58);
    ctx.lineTo(originX + 340, originY + 86);
    ctx.lineTo(originX, originY + 10);
    ctx.closePath();
    ctx.fill();
  }

  _renderBody(ctx, bx, by, bw, bh) {
    // Upper & lower body gradient (weathered midnight slate-blue)
    const bodyGrad = ctx.createLinearGradient(0, by, 0, by + bh);
    bodyGrad.addColorStop(0, '#233044');
    bodyGrad.addColorStop(0.58, '#1a2434');
    bodyGrad.addColorStop(1, '#111824');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, [12, 18, 6, 6]);
    ctx.fill();

    // Roofline trim
    ctx.fillStyle = '#2d3c52';
    ctx.fillRect(bx + 12, by + 2, bw - 30, 5);

    // Side metallic stripe
    ctx.fillStyle = '#4c607a';
    ctx.fillRect(bx + 4, by + bh * 0.56, bw - 10, 4);

    // Front & rear bumpers
    ctx.fillStyle = '#0c111a';
    ctx.fillRect(bx - 5, by + bh - 14, 10, 11);
    ctx.fillRect(bx + bw - 5, by + bh - 14, 10, 11);

    // Destination sign above windshield
    ctx.fillStyle = '#0a0f17';
    ctx.fillRect(bx + bw - 48, by + 10, 36, 11);
    ctx.fillStyle = 'rgba(235, 195, 110, 0.78)';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('00', bx + bw - 30, by + 18);
  }

  _renderWindowsAndInterior(ctx, bx, by, bw, bh) {
    const winY = by + 16;
    const winH = 30;
    const winCount = 5;
    const startX = bx + 16;
    const winW = 30;
    const gap = 8;

    // Subtle interior light flicker
    const flicker = 0.88 + Math.sin(this.bobTimer * 0.7) * 0.06;

    for (let i = 0; i < winCount; i++) {
      const wx = startX + i * (winW + gap);

      // Warm eerie interior glow
      const glow = ctx.createLinearGradient(0, winY, 0, winY + winH);
      glow.addColorStop(0, `rgba(210, 185, 130, ${0.42 * flicker})`);
      glow.addColorStop(1, `rgba(95, 115, 135, ${0.32 * flicker})`);
      ctx.fillStyle = glow;
      ctx.fillRect(wx, winY, winW, winH);

      // Window frame
      ctx.strokeStyle = '#0d131d';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, winY, winW, winH);
    }

    // Driver windshield
    ctx.fillStyle = `rgba(140, 170, 195, ${0.32 * flicker})`;
    ctx.beginPath();
    ctx.moveTo(bx + bw - 34, winY);
    ctx.lineTo(bx + bw - 6, winY + 4);
    ctx.lineTo(bx + bw - 4, winY + winH);
    ctx.lineTo(bx + bw - 34, winY + winH);
    ctx.closePath();
    ctx.fill();
  }

  _renderDoor(ctx, bx, by, bw, bh) {
    const doorX = bx + bw - 66;
    const doorY = by + 18;
    const doorW = 26;
    const doorH = bh - 24;

    // Dark interior doorway behind the door
    ctx.fillStyle = '#090e16';
    ctx.fillRect(doorX, doorY, doorW, doorH);

    // Animated folding/sliding door panels
    const slide = this.doorOpenAmount * (doorW * 0.45);
    const panelW = doorW * 0.5 - slide * 0.3;

    ctx.fillStyle = '#1c2838';
    ctx.strokeStyle = '#0b1018';
    ctx.lineWidth = 1.5;

    // Left panel
    ctx.fillRect(doorX, doorY, panelW, doorH);
    ctx.strokeRect(doorX, doorY, panelW, doorH);

    // Right panel
    ctx.fillRect(doorX + doorW - panelW, doorY, panelW, doorH);
    ctx.strokeRect(doorX + doorW - panelW, doorY, panelW, doorH);
  }

  _renderLights(ctx, bx, by, bw, bh) {
    // Front headlight
    ctx.fillStyle = '#eef4dc';
    ctx.beginPath();
    ctx.arc(bx + bw - 2, by + bh - 26, 5, 0, Math.PI * 2);
    ctx.fill();

    // Rear brake lights (brighten when braking or stopped)
    const brakeAlpha = this.isBraking ? 0.95 : 0.38;
    ctx.fillStyle = `rgba(220, 45, 55, ${brakeAlpha})`;
    ctx.fillRect(bx - 1, by + bh - 30, 5, 11);

    if (this.isBraking) {
      const brakeGlow = ctx.createRadialGradient(
        bx,
        by + bh - 24,
        2,
        bx,
        by + bh - 24,
        28
      );
      brakeGlow.addColorStop(0, 'rgba(220, 45, 55, 0.45)');
      brakeGlow.addColorStop(1, 'rgba(220, 45, 55, 0)');
      ctx.fillStyle = brakeGlow;
      ctx.beginPath();
      ctx.arc(bx, by + bh - 24, 28, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _renderWheel(ctx, cx, cy, radius) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.wheelAngle);

    // Tire
    ctx.fillStyle = '#090c12';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Rim
    ctx.fillStyle = '#3a485c';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.52, 0, Math.PI * 2);
    ctx.fill();

    // Spokes so rotation is clearly visible
    ctx.strokeStyle = '#18202c';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -radius * 0.45, Math.sin(a) * -radius * 0.45);
      ctx.lineTo(Math.cos(a) * radius * 0.45, Math.sin(a) * radius * 0.45);
      ctx.stroke();
    }

    ctx.restore();
  }
}
