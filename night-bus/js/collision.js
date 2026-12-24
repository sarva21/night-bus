/**
 * Centralized collision and boundary system for NIGHT BUS.
 */
export class CollisionSystem {
  constructor() {}

  /**
   * Run all boundary, obstacle, stop, and entity collision checks.
   * @param {Player} player
   * @param {Bus} bus
   * @param {StopsManager} stopsManager
   * @param {HazardsManager} hazardsManager
   * @param {ShadowEntity} entity
   */
  check(player, bus, stopsManager, hazardsManager, entity) {
    // 1. Player boundaries
    if (player) {
      if (player.x < player.minX) player.x = player.minX;
      if (player.x > player.maxX) player.x = player.maxX;
    }

    // 2. Bus boundaries
    if (bus) {
      if (bus.x < 0) bus.x = 0;
      if (bus.x + bus.width > 1280) bus.x = 1280 - bus.width;
    }

    // 3. Entity position boundaries (always on-screen and behind the bus)
    if (entity && bus) {
      const maxEntityX = Math.max(24, bus.x - 36);
      if (entity.x < 24) entity.x = 24;
      if (entity.x > maxEntityX) entity.x = maxEntityX;
    }

    const barriers = hazardsManager?.active ? hazardsManager.barriers : [];

    // 4. Moving blockers & stop availability
    if (stopsManager) {
      for (const stop of stopsManager.stops) {
        let isBlocked = false;
        const stopLeft = stop.x - 36;
        const stopRight = stop.x + 36;

        for (const b of barriers) {
          if (b.x < stopRight && b.x + b.width > stopLeft) {
            isBlocked = true;
            break;
          }
        }
        stop.blocked = isBlocked;
        if (stop.blocked) {
          stop.canInteract = false;
        }
      }
    }

    // 5. Player vs moving barriers (AABB pushback)
    if (player && barriers.length > 0) {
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
}
