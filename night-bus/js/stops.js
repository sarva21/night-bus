/**
 * Roadside Bus Stops Manager for NIGHT BUS.
 * Central gameplay mechanic: safe stop selection.
 */
export class StopsManager {
  constructor() {
    this.stops = [];
    this.decisionIndex = 0;
    this.feedbackMessage = '';
    this.feedbackColor = '#dbe4f0';
    this.feedbackTimer = 0;
    this.decisionResolved = false;

    this.setupDecisionPoint(0);
  }

  /**
   * Create a set of roadside bus stops for the current decision point.
   * Safety states are hidden until selected.
   * @param {number} index
   */
  setupDecisionPoint(index) {
    this.decisionIndex = index;
    this.decisionResolved = false;
    this.feedbackMessage = '';
    this.feedbackTimer = 0;

    // Alternate which stop is unsafe so it's not static
    const unsafeIndex = (index + 1) % 3;

    const definitions = [
      { id: 'stop-a', label: 'STOP A', subtitle: 'Old Mill', x: 340 },
      { id: 'stop-b', label: 'STOP B', subtitle: 'Pine Crossing', x: 640 },
      { id: 'stop-c', label: 'STOP C', subtitle: 'Hollow Creek', x: 960 },
    ];

    this.stops = definitions.map((def, i) => ({
      id: def.id,
      label: def.label,
      subtitle: def.subtitle,
      x: def.x,
      y: 492,
      isSafe: i !== unsafeIndex,
      canInteract: false,
      blocked: false,
      selected: false,
      revealed: false,
      selectionResult: null, // 'SAFE' | 'UNSAFE' | null
    }));
  }

  /**
   * @param {number} dt
   * @param {Player} player
   */
  update(dt, player) {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }

    let anyInRange = false;
    for (const stop of this.stops) {
      if (this.decisionResolved || stop.selected || stop.blocked) {
        stop.canInteract = false;
        continue;
      }
      const inRange = player ? player.isInRange(stop.x, stop.y + 40) : false;
      stop.canInteract = inRange;
      if (inRange) anyInRange = true;
    }

    if (player) {
      player.canInteract = anyInRange;
    }
  }

  /**
   * Attempt to select the stop currently in range of the player.
   * @param {Player} player
   * @returns {{ selected: boolean, isSafe: boolean } | null}
   */
  selectNearest(player) {
    if (this.decisionResolved || !player) return null;

    const target = this.stops.find((s) => s.canInteract && !s.selected && !s.blocked);
    if (!target) return null;

    target.selected = true;
    target.revealed = true;
    target.selectionResult = target.isSafe ? 'SAFE' : 'UNSAFE';
    this.decisionResolved = true;

    if (target.isSafe) {
      this.feedbackMessage = `${target.label} (${target.subtitle}) — SAFE STOP`;
      this.feedbackColor = '#7be0b8';
    } else {
      this.feedbackMessage = `${target.label} (${target.subtitle}) — UNSAFE STOP`;
      this.feedbackColor = '#e06c75';
    }
    this.feedbackTimer = 3.0;

    return { selected: true, isSafe: target.isSafe };
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const stop of this.stops) {
      this._renderStop(ctx, stop);
    }

    // Decision prompt / feedback banner
    ctx.save();
    ctx.textAlign = 'center';
    if (this.feedbackTimer > 0 && this.feedbackMessage) {
      ctx.fillStyle = this.feedbackColor;
      ctx.font = '600 20px system-ui, sans-serif';
      ctx.fillText(this.feedbackMessage, 640, 120);
    } else if (!this.decisionResolved) {
      ctx.fillStyle = 'rgba(205, 218, 232, 0.72)';
      ctx.font = '500 15px system-ui, sans-serif';
      ctx.fillText(
        'Walk to a roadside bus stop and press [E] to select a safe stop',
        640,
        120
      );
    }
    ctx.restore();
  }

  _renderStop(ctx, stop) {
    const { x, y } = stop;
    ctx.save();

    // Stop post
    ctx.fillStyle = '#253244';
    ctx.fillRect(x - 3, y - 58, 6, 98);

    // Stop sign board
    ctx.fillStyle = stop.canInteract ? '#2c3d54' : '#182232';
    ctx.strokeStyle = stop.canInteract ? '#8fb0d8' : '#3a4b63';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - 34, y - 82, 68, 30, 4);
    ctx.fill();
    ctx.stroke();

    // Stop label
    ctx.fillStyle = '#dce6f2';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stop.label, x, y - 64);

    // Lantern / status light (neutral until selected; unsafe stops flicker subtly as a clue)
    const time = performance.now() * 0.001;
    const unsafeFlicker = !stop.isSafe
      ? 0.35 + Math.sin(time * 9.5 + x) * 0.25 + Math.sin(time * 23 + x) * 0.15
      : 0.65;

    let lightColor = `rgba(170, 190, 215, ${unsafeFlicker})`;
    if (stop.revealed) {
      lightColor = stop.isSafe
        ? 'rgba(110, 225, 175, 0.9)'
        : 'rgba(225, 85, 95, 0.9)';
    } else if (stop.canInteract) {
      lightColor = stop.isSafe
        ? 'rgba(215, 230, 250, 0.9)'
        : `rgba(215, 230, 250, ${Math.max(0.25, unsafeFlicker)})`;
    }

    ctx.fillStyle = lightColor;
    ctx.beginPath();
    ctx.arc(x, y - 46, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Subtle subtitle below sign
    ctx.fillStyle = stop.blocked
      ? 'rgba(235, 110, 95, 0.92)'
      : 'rgba(160, 178, 200, 0.75)';
    ctx.font = stop.blocked ? 'bold 11px system-ui, sans-serif' : '11px system-ui, sans-serif';
    ctx.fillText(stop.blocked ? 'BLOCKED' : stop.subtitle, x, y - 34);

    ctx.restore();
  }
}
