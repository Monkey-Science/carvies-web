// Lightweight Web Audio engine for Carvies web demo (1 take per voice/meal variation).

const VICTORY_CLIPS = [
  'assets/sounds/yum_01.m4a',
  'assets/sounds/yippee_01.m4a',
  'assets/sounds/yay_01.m4a',
  'assets/sounds/woohoo_01.m4a',
  'assets/sounds/mmm_01.m4a',
];

const DEFEAT_CLIPS = [
  'assets/sounds/aaah_0.m4a',
  'assets/sounds/hmmm_0.m4a',
  'assets/sounds/ohhh_0.m4a',
];

const MEAL_CLIPS = {
  eat: { url: 'assets/sounds/eat_0.m4a', lastBite: 1.56 },
  nibble: { url: 'assets/sounds/eat_nibble_0.m4a', lastBite: 1.80 },
  gourmet: { url: 'assets/sounds/eat_gourmet_0.m4a', lastBite: 0.82 },
};

const VOICE_OFFSETS_SEC = [0, 0.03, 0.047, 0.065];
const VOICE_PITCHES = [1.0, 1.045, 0.96, 1.08];

// Bitflags matching Carvies-game/src/game/input.rs
export const SOUND_ATTEMPT_LOST = 1 << 1;
export const SOUND_SERVE_FLY = 1 << 2;
export const SOUND_EAT_FIRST = 1 << 3;
export const SOUND_EAT_NIBBLE_FIRST = 1 << 7;
export const SOUND_EAT_GOURMET_FIRST = 1 << 11;

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();
    this.loading = false;
    this.activeNodes = new Set();
    this.lastVictoryIdx = -1;
    this.lastDefeatIdx = -1;
    this.victoryEndTime = 0;
    this.victoryPlayedForAttempt = false;
    this.nextMealSeatTime = 0;
    this.muted = this._loadMuted();
  }

  _loadMuted() {
    try {
      return window.localStorage.getItem('carvies_web_muted') === '1';
    } catch {
      return false;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    try {
      window.localStorage.setItem('carvies_web_muted', this.muted ? '1' : '0');
    } catch {
      // Ignore storage errors (private mode, etc.)
    }
    if (this.muted) {
      this.stopAll();
    }
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.loading) {
      this.loading = true;
      this._preloadAll();
    }
  }

  _preloadAll() {
    const urls = [
      ...VICTORY_CLIPS,
      ...DEFEAT_CLIPS,
      MEAL_CLIPS.eat.url,
      MEAL_CLIPS.nibble.url,
      MEAL_CLIPS.gourmet.url,
    ];
    for (const url of urls) {
      this._loadBuffer(url);
    }
  }

  async _loadBuffer(url) {
    if (!this.ctx || this.buffers.has(url)) return;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      const buf = await this.ctx.decodeAudioData(arr);
      this.buffers.set(url, buf);
    } catch {
      // Audio is optional; fail silently.
    }
  }

  resetAttempt() {
    this.stopAll();
    this.victoryPlayedForAttempt = false;
    this.victoryEndTime = 0;
    this.nextMealSeatTime = 0;
  }

  stopAll() {
    for (const node of this.activeNodes) {
      try {
        node.stop();
      } catch {
        // Already ended
      }
    }
    this.activeNodes.clear();
  }

  handleEvents(mask, targetParts, nowSecs, onSyncMeal) {
    if (!mask) return;
    const count = Math.max(1, Math.min(4, targetParts || 2));

    if (mask & SOUND_ATTEMPT_LOST) {
      this._playDefeat(count);
    }
    if (mask & SOUND_SERVE_FLY) {
      this._playVictory(count);
    }

    for (let seat = 0; seat < 4; seat++) {
      let clip = null;
      if (mask & (SOUND_EAT_FIRST << seat)) {
        clip = MEAL_CLIPS.eat;
      } else if (mask & (SOUND_EAT_NIBBLE_FIRST << seat)) {
        clip = MEAL_CLIPS.nibble;
      } else if (mask & (SOUND_EAT_GOURMET_FIRST << seat)) {
        clip = MEAL_CLIPS.gourmet;
      }
      if (clip) {
        this._playMeal(seat, clip, nowSecs, onSyncMeal);
      }
    }
  }

  ensureVictoryOnWin(targetParts) {
    if (!this.victoryPlayedForAttempt) {
      this._playVictory(Math.max(1, Math.min(4, targetParts || 2)));
    }
  }

  _pickNonRepeating(list, lastIdx) {
    if (list.length <= 1) return 0;
    let idx = Math.floor(Math.random() * list.length);
    if (idx === lastIdx) {
      idx = (idx + 1) % list.length;
    }
    return idx;
  }

  _playVictory(count) {
    this.victoryPlayedForAttempt = true;
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;

    const idx = this._pickNonRepeating(VICTORY_CLIPS, this.lastVictoryIdx);
    this.lastVictoryIdx = idx;
    const buf = this.buffers.get(VICTORY_CLIPS[idx]);
    if (!buf) return;

    const base = this.ctx.currentTime + 0.01;
    const gainValue = 0.85 / Math.sqrt(count);
    let latestEnd = base;

    for (let i = 0; i < count; i++) {
      const start = base + VOICE_OFFSETS_SEC[i];
      const rate = VOICE_PITCHES[i];
      this._schedule(buf, start, gainValue, rate);
      latestEnd = Math.max(latestEnd, start + buf.duration / rate);
    }
    this.victoryEndTime = latestEnd;
    this.nextMealSeatTime = 0;
  }

  _playDefeat(count) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;

    const idx = this._pickNonRepeating(DEFEAT_CLIPS, this.lastDefeatIdx);
    this.lastDefeatIdx = idx;
    const buf = this.buffers.get(DEFEAT_CLIPS[idx]);
    if (!buf) return;

    const base = this.ctx.currentTime + 0.01;
    const gainValue = 0.85 / Math.sqrt(count);
    for (let i = 0; i < count; i++) {
      this._schedule(buf, base + VOICE_OFFSETS_SEC[i], gainValue, 1.0);
    }
  }

  _playMeal(seat, clip, nowSecs, onSyncMeal) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const buf = this.buffers.get(clip.url);
    if (!buf) return;

    const nowAudio = this.ctx.currentTime;
    const minAfterVictory = this.victoryEndTime > 0 ? this.victoryEndTime + 0.1 : nowAudio;
    const start = Math.max(nowAudio + 0.01, minAfterVictory, this.nextMealSeatTime);
    this.nextMealSeatTime = start + 0.04;

    this._schedule(buf, start, 0.65, 1.0);
    if (typeof onSyncMeal === 'function') {
      const delay = Math.max(0, start - nowAudio);
      onSyncMeal(seat, delay, clip.lastBite, nowSecs);
    }
  }

  _schedule(buffer, startTime, gainValue, playbackRate) {
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = playbackRate;

    const gain = this.ctx.createGain();
    gain.gain.value = gainValue;

    src.connect(gain);
    gain.connect(this.ctx.destination);

    this.activeNodes.add(src);
    src.onended = () => {
      this.activeNodes.delete(src);
    };
    src.start(startTime);
  }
}
