const STORAGE_KEY = 'night_bus_unlocked_levels';

/**
 * Level progression and unlock manager.
 */
export class LevelManager {
  constructor() {
    this.currentLevel = 1;
    this.unlockedLevels = this._loadUnlocked();
  }

  _loadUnlocked() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return new Set(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
    return new Set([1]);
  }

  _saveUnlocked() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.unlockedLevels]));
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * @param {number} levelNumber
   * @returns {boolean}
   */
  isUnlocked(levelNumber) {
    return this.unlockedLevels.has(levelNumber);
  }

  /**
   * @param {number} levelNumber
   */
  startLevel(levelNumber) {
    if (!this.isUnlocked(levelNumber)) {
      return false;
    }
    this.currentLevel = levelNumber;
    return true;
  }

  /**
   * Mark a level as completed and unlock the next level.
   * @param {number} levelNumber
   */
  completeLevel(levelNumber) {
    if (levelNumber === 1) {
      this.unlockedLevels.add(2);
      this._saveUnlocked();
    }
  }

  update(dt) {}
}
