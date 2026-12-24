/**
 * Collision detection system for moving barriers, stops, and player.
 */
export class CollisionSystem {
  constructor() {}

  /**
   * Update stop obstruction states and gently keep player clear of barriers.
   * @param {Player} player
   * @param {StopsManager} stopsManager
   * @param {HazardsManager} hazardsManager
   */
  check(player, stopsManager, hazardsManager) {
    if (!stopsManager) return;

    const barriers = hazardsManager?.active ? hazardsManager.barriers : [];

    // Update each stop's blocked state based on barrier overlap
    for (const stop of stopsManager.stops) {
      let isBlocked = false;
      for (const b of barriers) {
        const stopLeft = stop.x - 36;
        const stopRight = stop.x + 36;
        if (b.x < stopRight && b.x + b.width > stopLeft) {
          isBlocked = true;
          break;
        }
      }
      stop.blocked = isBlocked;
    }

    // Gentle player-barrier collision pushback
    if (!player || barriers.length === 0) return;
    for (const b of barriers) {
      const overlapX =
        player.x < b.x + b.width && player.x + player.width > b.x;
      if (overlapX) {
        const playerCenter = player.x + player.width * 0.5;
        const barrierCenter = b.x + b.width * 0.5;
        if (playerCenter < barrierCenter) {
          player.x = Math.max(player.minX, b.x - player.width);
        } else {
          player.x = Math.min(player.maxX, b.x + b.width);
        }
      }
    }
  }
}
