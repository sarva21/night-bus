const SOUND_STORAGE_KEY = 'night_bus_sound_enabled';
const VOLUME_STORAGE_KEY = 'night_bus_volume';

/**
 * Procedural Web Audio API manager for NIGHT BUS.
 * Generates original ambient road noise, rain/wind, bus engine,
 * suspenseful drone, and mechanical/UI SFX with volume & mute controls.
 */
export class AudioManager {
  constructor() {
    this.enabled = true;
    this.volume = 0.7;
    this.ctx = null;
    this.masterGain = null;
    this._ambientStarted = false;
  }

  init() {
    try {
      const savedEnabled = localStorage.getItem(SOUND_STORAGE_KEY);
      if (savedEnabled !== null) this.enabled = savedEnabled === 'true';

      const savedVol = localStorage.getItem(VOLUME_STORAGE_KEY);
      if (savedVol !== null) this.volume = Math.max(0, Math.min(1, parseFloat(savedVol)));
    } catch {
      // Ignore storage errors
    }
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? this.volume : 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  startAmbient() {
    if (this._ambientStarted || !this._ensureContext()) return;
    this._ambientStarted = true;

    // 1. Rain & wind (bandpass-filtered noise)
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 900;
    rainFilter.Q.value = 0.6;

    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0.08;

    rainSource.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(this.masterGain);
    rainSource.start();

    // 2. Low bus engine & road hum
    const engineOsc = this.ctx.createOscillator();
    engineOsc.type = 'triangle';
    engineOsc.frequency.value = 48;

    const engineGain = this.ctx.createGain();
    engineGain.gain.value = 0.06;

    engineOsc.connect(engineGain);
    engineGain.connect(this.masterGain);
    engineOsc.start();

    // 3. Suspenseful low atmospheric drone
    const droneOsc = this.ctx.createOscillator();
    droneOsc.type = 'sine';
    droneOsc.frequency.value = 65;

    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.04;

    droneOsc.connect(droneGain);
    droneGain.connect(this.masterGain);
    droneOsc.start();
  }

  playBrake() {
    if (!this.enabled || !this._ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.25);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  playDoor() {
    if (!this.enabled || !this._ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(95, now + 0.18);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  /**
   * @param {boolean} isSafe
   */
  playStopFeedback(isSafe) {
    if (!this.enabled || !this._ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = isSafe ? 'sine' : 'sawtooth';
    if (isSafe) {
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.1);
    } else {
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.linearRampToValueAtTime(85, now + 0.35);
    }

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.masterGain) {
      this.masterGain.gain.value = this.enabled ? this.volume : 0;
    }
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(this.volume));
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * @returns {boolean} New sound enabled state
   */
  toggle() {
    this.enabled = !this.enabled;
    if (this.masterGain) {
      this.masterGain.gain.value = this.enabled ? this.volume : 0;
    }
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
