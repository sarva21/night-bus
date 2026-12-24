const SOUND_STORAGE_KEY = 'night_bus_sound_enabled';

/**
 * Audio manager with persistent mute/sound toggle.
 */
export class AudioManager {
  constructor() {
    this.enabled = true;
  }

  init() {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      if (saved !== null) {
        this.enabled = saved === 'true';
      }
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * @returns {boolean} New sound enabled state
   */
  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(this.enabled));
    } catch {
      // Ignore storage errors
    }
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }
}
