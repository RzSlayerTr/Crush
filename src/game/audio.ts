/**
 * Procedural Web Audio synthesizer for Tile & Style.
 * Includes crisp tactile SFX and a gentle, seamless Scandinavian lo-fi ambient looping track.
 * Zero external audio assets — unlocks gracefully on first user gesture.
 */

export interface AmbientChord {
  padFreqs: number[];
  melodyNotes: Array<{ offset: number; freq: number; duration: number }>;
}

export const MUSIC_MAX_GAIN = 0.055;
export const SFX_MAX_GAIN = 1.0;
const MAX_ACTIVE_SFX_VOICES = 32;
const SAME_TONE_DEDUP_SECONDS = 0.018;

/** Clamps a volume percentage strictly to an integer in [0, 100]. */
export function clampPercentVolume(value: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Maps a 0-100 UI percentage to linear Web Audio GainNode gain using a smooth
 * perceptual curve. Returns exact 0 when percentage is 0.
 */
export function volumeToGain(volumePercent: number, maxGain = 1): number {
  const clamped = clampPercentVolume(volumePercent);
  if (clamped <= 0 || maxGain <= 0) return 0;
  const normalized = clamped / 100;
  return Math.pow(normalized, 1.7) * maxGain;
}

// Cozy warm F-major / D-minor acoustic progression (4 bars x 4.4s = 17.6s seamless loop)
const BAR_SECONDS = 4.4;
const AMBIENT_LOOP: AmbientChord[] = [
  {
    // Fmaj7
    padFreqs: [174.61, 220.0, 261.63, 329.63],
    melodyNotes: [
      { offset: 0.6, freq: 523.25, duration: 1.5 },
      { offset: 2.3, freq: 659.25, duration: 1.6 },
      { offset: 3.4, freq: 587.33, duration: 1.2 },
    ],
  },
  {
    // Dm7
    padFreqs: [146.83, 220.0, 261.63, 349.23],
    melodyNotes: [
      { offset: 0.5, freq: 523.25, duration: 1.4 },
      { offset: 1.9, freq: 440.0, duration: 1.7 },
      { offset: 3.2, freq: 523.25, duration: 1.3 },
    ],
  },
  {
    // Bbmaj7
    padFreqs: [116.54, 174.61, 220.0, 293.66],
    melodyNotes: [
      { offset: 0.7, freq: 587.33, duration: 1.5 },
      { offset: 2.1, freq: 523.25, duration: 1.5 },
      { offset: 3.3, freq: 440.0, duration: 1.3 },
    ],
  },
  {
    // C9 / Csus
    padFreqs: [130.81, 196.0, 233.08, 293.66],
    melodyNotes: [
      { offset: 0.6, freq: 440.0, duration: 1.4 },
      { offset: 1.8, freq: 392.0, duration: 1.8 },
      { offset: 3.2, freq: 523.25, duration: 1.4 },
    ],
  },
];

interface MusicVoiceRef {
  osc: OscillatorNode;
  gain: GainNode;
}

interface MusicSession {
  id: number;
  filter: BiquadFilterNode;
  sessionGain: GainNode;
  voices: Set<MusicVoiceRef>;
  cleanupTimer: number | null;
}

interface SfxVoiceRef {
  osc: OscillatorNode;
  gain: GainNode;
  startTime: number;
}

class GameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicEnabled = true;
  private musicVolume = 100;
  private sfxVolume = 100;
  private unlocked = false;

  private musicMasterGain: GainNode | null = null;
  private sfxMasterGain: GainNode | null = null;
  private activeMusicSession: MusicSession | null = null;
  private musicSessionSeq = 0;
  private musicTimer: number | null = null;
  private musicRunning = false;
  private chordIndex = 0;
  private pausedByVisibility = false;

  private activeSfxVoices = new Set<SfxVoiceRef>();
  private recentToneTimes = new Map<string, number>();

  public setMusicVolume(volume: number): void {
    const next = clampPercentVolume(volume);
    if (this.musicVolume === next && this.musicEnabled === (next > 0)) {
      return;
    }
    this.musicVolume = next;
    this.musicEnabled = next > 0;
    this.applyMusicGainSmooth(0.025);
    this.syncMusicState();
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setSfxVolume(volume: number): void {
    const next = clampPercentVolume(volume);
    if (this.sfxVolume === next) return;
    this.sfxVolume = next;
    this.applySfxGainSmooth(0.02);
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setMuted(muted: boolean): void {
    this.muted = Boolean(muted);
    this.applyMusicGainSmooth(0.025);
    this.applySfxGainSmooth(0.02);
    this.syncMusicState();
  }

  public isMuted(): boolean {
    return this.muted || (this.musicVolume === 0 && this.sfxVolume === 0);
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = Boolean(enabled);
    if (!enabled && this.musicVolume > 0) {
      this.musicVolume = 0;
    } else if (enabled && this.musicVolume === 0) {
      this.musicVolume = 100;
    }
    this.applyMusicGainSmooth(0.025);
    this.syncMusicState();
  }

  public isMusicEnabled(): boolean {
    return !this.muted && this.musicEnabled && this.musicVolume > 0;
  }

  public isUnlocked(): boolean {
    return this.unlocked && this.ctx !== null && this.ctx.state === 'running';
  }

  public getContextState(): AudioContextState | 'uninitialized' | 'interrupted' {
    return this.ctx ? (this.ctx.state as AudioContextState | 'interrupted') : 'uninitialized';
  }

  /**
   * Attempts to unlock Web Audio on a user gesture.
   * Only marks unlocked once AudioContext actually enters 'running' so failed
   * or iOS-interrupted attempts can cleanly retry on the next gesture.
   */
  public unlock(): void {
    const ctx = this.getOrCreateContext();
    if (!ctx) return;

    if (ctx.state === 'running') {
      this.unlocked = true;
      this.applyMusicGainSmooth(0.02);
      this.applySfxGainSmooth(0.02);
      this.syncMusicState();
      return;
    }

    if (this.isContextRecoverable(ctx)) {
      void ctx
        .resume()
        .then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            this.unlocked = true;
            this.applyMusicGainSmooth(0.02);
            this.applySfxGainSmooth(0.02);
            this.syncMusicState();
          }
        })
        .catch(() => {
          this.unlocked = false;
        });
    }
  }

  /**
   * Handles browser tab visibility / app backgrounding cleanly.
   */
  public handleVisibilityChange(hidden: boolean): void {
    this.pausedByVisibility = hidden;
    if (hidden) {
      this.stopMusicLoop(true);
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {
          // Ignore suspend failure
        });
      }
      return;
    }

    const shouldHaveAudio = this.getEffectiveMusicVolume() > 0 || this.getEffectiveSfxVolume() > 0;
    if (this.ctx && this.isContextRecoverable(this.ctx) && shouldHaveAudio) {
      void this.ctx
        .resume()
        .then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            this.unlocked = true;
            this.applyMusicGainSmooth(0.025);
            this.applySfxGainSmooth(0.02);
            this.syncMusicState();
          }
        })
        .catch(() => {
          // Some mobile browsers require a fresh gesture after backgrounding
          this.unlocked = false;
        });
    } else {
      this.syncMusicState();
    }
  }

  public startMusic(): void {
    const effectiveMusicVol = this.getEffectiveMusicVolume();
    if (this.musicRunning || effectiveMusicVol <= 0 || this.pausedByVisibility) {
      return;
    }

    const ctx = this.getOrCreateContext();
    if (!ctx) return;

    if (ctx.state !== 'running') {
      if (this.isContextRecoverable(ctx)) {
        void ctx
          .resume()
          .then(() => {
            if (this.ctx && this.ctx.state === 'running') {
              this.unlocked = true;
              this.startMusic();
            }
          })
          .catch(() => {
            this.unlocked = false;
          });
      }
      return;
    }

    this.unlocked = true;
    const masterGain = this.ensureMusicMasterGain(ctx);

    // Replace any lingering session cleanly so bars can never stack on rapid ON/OFF
    if (this.activeMusicSession) {
      this.fadeOutAndDisposeSession(this.activeMusicSession, true);
      this.activeMusicSession = null;
    }

    const now = ctx.currentTime;
    const targetMaster = volumeToGain(effectiveMusicVol, MUSIC_MAX_GAIN);
    this.smoothGainTo(masterGain, targetMaster, now, 0.025);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1050, now);
    filter.Q.setValueAtTime(0.6, now);

    const sessionGain = ctx.createGain();
    sessionGain.gain.setValueAtTime(0.0001, now);
    sessionGain.gain.linearRampToValueAtTime(1.0, now + 0.65);

    filter.connect(sessionGain);
    sessionGain.connect(masterGain);

    const sessionId = ++this.musicSessionSeq;
    const session: MusicSession = {
      id: sessionId,
      filter,
      sessionGain,
      voices: new Set<MusicVoiceRef>(),
      cleanupTimer: null,
    };

    this.activeMusicSession = session;
    this.musicRunning = true;
    this.scheduleNextBar(session, now + 0.06);
  }

  public stopMusic(): void {
    this.stopMusicLoop(false);
  }

  public dispose(): void {
    this.stopMusicLoop(true);

    for (const voice of Array.from(this.activeSfxVoices)) {
      try {
        voice.osc.onended = null;
        voice.osc.stop();
      } catch {
        // Ignore already-stopped oscillator
      }
      try {
        voice.osc.disconnect();
        voice.gain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }
    this.activeSfxVoices.clear();
    this.recentToneTimes.clear();

    if (this.sfxMasterGain) {
      try {
        this.sfxMasterGain.disconnect();
      } catch {
        // Ignore
      }
      this.sfxMasterGain = null;
    }
    if (this.musicMasterGain) {
      try {
        this.musicMasterGain.disconnect();
      } catch {
        // Ignore
      }
      this.musicMasterGain = null;
    }

    if (this.ctx) {
      const ctxToClose = this.ctx;
      this.ctx = null;
      this.unlocked = false;
      void ctxToClose.close().catch(() => {
        // Ignore close errors
      });
    }
  }

  private getEffectiveMusicVolume(): number {
    if (this.muted || !this.musicEnabled) return 0;
    return this.musicVolume;
  }

  private getEffectiveSfxVolume(): number {
    if (this.muted) return 0;
    return this.sfxVolume;
  }

  private isContextRecoverable(ctx: AudioContext): boolean {
    const state = ctx.state as string;
    return state === 'suspended' || state === 'interrupted';
  }

  private ensureMusicMasterGain(ctx: AudioContext): GainNode {
    if (!this.musicMasterGain) {
      const master = ctx.createGain();
      const target = volumeToGain(this.getEffectiveMusicVolume(), MUSIC_MAX_GAIN);
      master.gain.setValueAtTime(target, ctx.currentTime);
      master.connect(ctx.destination);
      this.musicMasterGain = master;
    }
    return this.musicMasterGain;
  }

  private ensureSfxMasterGain(ctx: AudioContext): GainNode {
    if (!this.sfxMasterGain) {
      const master = ctx.createGain();
      const target = volumeToGain(this.getEffectiveSfxVolume(), SFX_MAX_GAIN);
      master.gain.setValueAtTime(target, ctx.currentTime);
      master.connect(ctx.destination);
      this.sfxMasterGain = master;
    }
    return this.sfxMasterGain;
  }

  private smoothGainTo(
    gainNode: GainNode,
    targetGain: number,
    now: number,
    timeConstant: number
  ): void {
    const param = gainNode.gain;
    const cancelHold = (param as unknown as { cancelAndHoldAtTime?: (t: number) => void })
      .cancelAndHoldAtTime;
    if (typeof cancelHold === 'function') {
      try {
        cancelHold.call(param, now);
      } catch {
        param.cancelScheduledValues(now);
        param.setValueAtTime(param.value, now);
      }
    } else {
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
    }
    param.setTargetAtTime(Math.max(0, targetGain), now, timeConstant);
  }

  private applyMusicGainSmooth(timeConstant: number): void {
    if (!this.ctx || !this.musicMasterGain) return;
    const target = volumeToGain(this.getEffectiveMusicVolume(), MUSIC_MAX_GAIN);
    this.smoothGainTo(this.musicMasterGain, target, this.ctx.currentTime, timeConstant);
  }

  private applySfxGainSmooth(timeConstant: number): void {
    if (!this.ctx) return;
    const master = this.ensureSfxMasterGain(this.ctx);
    const target = volumeToGain(this.getEffectiveSfxVolume(), SFX_MAX_GAIN);
    this.smoothGainTo(master, target, this.ctx.currentTime, timeConstant);
  }

  private syncMusicState(): void {
    if (
      this.getEffectiveMusicVolume() <= 0 ||
      this.pausedByVisibility ||
      !this.unlocked
    ) {
      this.stopMusicLoop(false);
    } else {
      this.startMusic();
    }
  }

  private stopMusicLoop(immediate: boolean): void {
    this.musicRunning = false;
    this.musicSessionSeq += 1;

    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }

    if (this.activeMusicSession) {
      const session = this.activeMusicSession;
      this.activeMusicSession = null;
      this.fadeOutAndDisposeSession(session, immediate);
    }
  }

  private fadeOutAndDisposeSession(session: MusicSession, immediate: boolean): void {
    if (session.cleanupTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(session.cleanupTimer);
      session.cleanupTimer = null;
    }

    const fadeSec = immediate ? 0.035 : 0.16;
    const ctx = this.ctx;
    if (ctx) {
      const now = ctx.currentTime;
      const stopAt = now + fadeSec + 0.015;
      try {
        session.sessionGain.gain.cancelScheduledValues(now);
        session.sessionGain.gain.setValueAtTime(
          Math.max(0.0001, session.sessionGain.gain.value),
          now
        );
        session.sessionGain.gain.linearRampToValueAtTime(0, now + fadeSec);
      } catch {
        // Ignore ramp errors on closed contexts
      }

      for (const voice of Array.from(session.voices)) {
        try {
          voice.osc.stop(stopAt);
        } catch {
          // Ignore if oscillator has not started or already stopped
        }
      }
    }

    const disconnectSession = () => {
      for (const voice of Array.from(session.voices)) {
        try {
          voice.osc.onended = null;
          voice.osc.disconnect();
          voice.gain.disconnect();
        } catch {
          // Ignore
        }
      }
      session.voices.clear();
      try {
        session.filter.disconnect();
        session.sessionGain.disconnect();
      } catch {
        // Ignore
      }
    };

    if (typeof window !== 'undefined') {
      session.cleanupTimer = window.setTimeout(disconnectSession, Math.ceil((fadeSec + 0.08) * 1000));
    } else {
      disconnectSession();
    }
  }

  private scheduleNextBar(session: MusicSession, startTime: number): void {
    if (
      !this.musicRunning ||
      !this.ctx ||
      this.activeMusicSession !== session ||
      this.musicSessionSeq !== session.id ||
      this.getEffectiveMusicVolume() <= 0 ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const chord = AMBIENT_LOOP[this.chordIndex % AMBIENT_LOOP.length];
    this.chordIndex = (this.chordIndex + 1) % AMBIENT_LOOP.length;
    this.playAmbientBar(this.ctx, session, chord, startTime);

    const nextBarTime = startTime + BAR_SECONDS;
    const msUntilSchedule = Math.max(
      250,
      Math.round((nextBarTime - this.ctx.currentTime - 0.18) * 1000)
    );
    this.musicTimer = window.setTimeout(() => {
      if (
        !this.musicRunning ||
        !this.ctx ||
        this.activeMusicSession !== session ||
        this.musicSessionSeq !== session.id
      ) {
        return;
      }
      const targetStart = Math.max(this.ctx.currentTime + 0.04, nextBarTime);
      this.scheduleNextBar(session, targetStart);
    }, msUntilSchedule);
  }

  private registerMusicVoice(session: MusicSession, osc: OscillatorNode, gain: GainNode): void {
    const ref: MusicVoiceRef = { osc, gain };
    session.voices.add(ref);
    osc.onended = () => {
      session.voices.delete(ref);
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore
      }
    };
  }

  private playAmbientBar(
    ctx: AudioContext,
    session: MusicSession,
    chord: AmbientChord,
    startTime: number
  ): void {
    const dest = session.filter;
    // Warm overlapping pad with smooth attack and release (zero clicks/pops)
    chord.padFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      // Tiny analog warmth detune
      osc.detune.setValueAtTime(idx % 2 === 0 ? -3 : 3, startTime);

      const peak = idx === 0 ? 0.24 : 0.13;
      const fadeIn = 0.85;
      const holdEnd = startTime + BAR_SECONDS - 0.2;
      const fadeOutEnd = startTime + BAR_SECONDS + 0.9;

      voiceGain.gain.setValueAtTime(0.0001, startTime);
      voiceGain.gain.linearRampToValueAtTime(peak, startTime + fadeIn);
      voiceGain.gain.setValueAtTime(peak * 0.88, holdEnd);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, fadeOutEnd);

      osc.connect(voiceGain);
      voiceGain.connect(dest);
      this.registerMusicVoice(session, osc, voiceGain);
      osc.start(startTime);
      osc.stop(fadeOutEnd + 0.05);
    });

    // Gentle acoustic kalimba/felt-piano melody notes
    for (const note of chord.melodyNotes) {
      const nStart = startTime + note.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, nStart);

      gain.gain.setValueAtTime(0.0001, nStart);
      gain.gain.linearRampToValueAtTime(0.11, nStart + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, nStart + note.duration);

      osc.connect(gain);
      gain.connect(dest);
      this.registerMusicVoice(session, osc, gain);
      osc.start(nStart);
      osc.stop(nStart + note.duration + 0.05);
    }
  }

  private handleContextStateChange(): void {
    if (!this.ctx) return;
    if (this.ctx.state === 'running') {
      this.unlocked = true;
      this.applyMusicGainSmooth(0.02);
      this.applySfxGainSmooth(0.02);
      this.syncMusicState();
    } else if (this.isContextRecoverable(this.ctx)) {
      this.unlocked = false;
      this.stopMusicLoop(true);
    }
  }

  private getOrCreateContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        if (typeof this.ctx.addEventListener === 'function') {
          this.ctx.addEventListener('statechange', () => {
            this.handleContextStateChange();
          });
        }
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private ensureSfxContext(): AudioContext | null {
    if (
      this.getEffectiveSfxVolume() <= 0 ||
      this.pausedByVisibility ||
      typeof window === 'undefined'
    ) {
      return null;
    }
    const ctx = this.getOrCreateContext();
    if (!ctx) return null;
    if (this.isContextRecoverable(ctx)) {
      void ctx
        .resume()
        .then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            this.unlocked = true;
            this.applySfxGainSmooth(0.02);
            this.syncMusicState();
          }
        })
        .catch(() => {
          this.unlocked = false;
        });
    }
    return ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;

    // Micro-deduplicate identical phase-locked tones fired in the exact same cascade frame
    const dedupKey = `${Math.round(freq)}:${type}:${Math.round(delay * 1000)}`;
    const lastFired = this.recentToneTimes.get(dedupKey);
    if (lastFired !== undefined && now - lastFired < SAME_TONE_DEDUP_SECONDS) {
      return;
    }
    this.recentToneTimes.set(dedupKey, now);
    if (this.recentToneTimes.size > 64) {
      for (const [k, t] of this.recentToneTimes) {
        if (ctx.currentTime - t > 0.25) {
          this.recentToneTimes.delete(k);
        }
      }
    }

    // Cap extreme polyphony spikes while keeping normal 1-4 voice sounds at full strength
    if (this.activeSfxVoices.size >= MAX_ACTIVE_SFX_VOICES) {
      return;
    }
    let concurrentNearCount = 0;
    for (const v of this.activeSfxVoices) {
      if (Math.abs(v.startTime - now) < 0.04) {
        concurrentNearCount += 1;
      }
    }
    const cascadeScale =
      concurrentNearCount > 4 ? 1 / Math.sqrt(1 + (concurrentNearCount - 4) * 0.45) : 1;
    const adjustedVolume = Math.max(0.001, volume * cascadeScale);

    const sfxMaster = this.ensureSfxMasterGain(ctx);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(adjustedVolume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(sfxMaster);

    const voiceRef: SfxVoiceRef = { osc, gain, startTime: now };
    this.activeSfxVoices.add(voiceRef);
    osc.onended = () => {
      this.activeSfxVoices.delete(voiceRef);
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    };

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSelect(): void {
    this.tone(520, 0.06, 'triangle', 0.07, 0, 680);
  }

  public playSwap(): void {
    this.tone(300, 0.09, 'sine', 0.06, 0, 480);
  }

  public playInvalid(): void {
    this.tone(180, 0.11, 'triangle', 0.1, 0, 125);
    this.tone(145, 0.12, 'triangle', 0.08, 0.08, 110);
  }

  public playMatch(combo = 1): void {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const baseIdx = Math.min(combo - 1, scale.length - 1);
    const freq = scale[baseIdx];
    const jitter = 0.96 + Math.random() * 0.08;
    this.tone(freq * jitter, 0.16, 'sine', 0.11, 0, freq * 1.2 * jitter);
    this.tone(freq * 1.5 * jitter, 0.14, 'triangle', 0.05, 0.03, freq * 1.7 * jitter);
  }

  public playSpecialBlaster(): void {
    this.tone(320, 0.22, 'sawtooth', 0.07, 0, 960);
    this.tone(640, 0.24, 'triangle', 0.09, 0.02, 220);
  }

  public playRainbow(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.tone(n, 0.22, 'sine', 0.08, i * 0.045, n * 1.04);
    });
  }

  public playCrateCrack(): void {
    this.tone(240, 0.09, 'square', 0.05, 0, 140);
    this.tone(440, 0.12, 'triangle', 0.07, 0.04, 620);
  }

  public playCrateOpen(): void {
    const notes = [587.33, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((n, i) => {
      this.tone(n, 0.26, 'sine', 0.1, i * 0.055);
      this.tone(n * 2, 0.18, 'triangle', 0.03, i * 0.055 + 0.01);
    });
  }

  public playChainBreak(): void {
    this.tone(920, 0.11, 'square', 0.05, 0, 340);
    this.tone(1240, 0.12, 'triangle', 0.06, 0.03, 760);
  }

  public playStoneCrack(): void {
    this.tone(150, 0.12, 'sawtooth', 0.08, 0, 75);
    this.tone(280, 0.08, 'square', 0.04, 0.02, 110);
  }

  public playHammer(): void {
    this.tone(190, 0.14, 'square', 0.09, 0, 65);
    this.tone(680, 0.14, 'triangle', 0.08, 0.02, 980);
  }

  public playBooster(): void {
    this.tone(440, 0.11, 'triangle', 0.09, 0, 660);
    this.tone(660, 0.16, 'sine', 0.09, 0.06, 990);
  }

  public playStarEarned(starIndex: number): void {
    const base = [659.25, 783.99, 1046.5][Math.max(0, Math.min(2, starIndex))];
    this.tone(base, 0.24, 'triangle', 0.11, 0, base * 1.03);
    this.tone(base * 1.5, 0.2, 'sine', 0.06, 0.04);
  }

  public playPlaceFurniture(): void {
    this.tone(392, 0.12, 'sine', 0.11, 0, 523.25);
    this.tone(659.25, 0.22, 'triangle', 0.09, 0.07, 783.99);
  }

  public playLevelWin(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, i) => {
      this.tone(n, 0.34, 'triangle', 0.1, i * 0.08);
    });
    this.tone(1318.5, 0.5, 'sine', 0.1, 0.34);
  }

  public playRoomComplete(): void {
    const fanfare = [523.25, 659.25, 783.99, 659.25, 1046.5, 1318.5];
    const delays = [0, 0.09, 0.18, 0.27, 0.36, 0.48];
    fanfare.forEach((n, i) => {
      this.tone(n, 0.45, 'triangle', 0.11, delays[i]);
      this.tone(n / 2, 0.38, 'sine', 0.06, delays[i]);
    });
  }

  public playOutOfMoves(): void {
    this.tone(392, 0.22, 'triangle', 0.09, 0, 349.23);
    this.tone(329.63, 0.25, 'triangle', 0.09, 0.18, 261.63);
    this.tone(220, 0.4, 'sine', 0.08, 0.36, 196);
  }

  public playConveyor(): void {
    this.tone(240, 0.08, 'triangle', 0.05, 0, 320);
    this.tone(320, 0.09, 'sine', 0.04, 0.05, 260);
  }

  public playBombBlast(): void {
    this.tone(130, 0.24, 'sawtooth', 0.11, 0, 52);
    this.tone(260, 0.18, 'triangle', 0.09, 0.02, 88);
    this.tone(540, 0.14, 'sine', 0.06, 0.05, 210);
  }

  public playFrostCrack(): void {
    this.tone(1180, 0.08, 'triangle', 0.07, 0, 1720);
    this.tone(1520, 0.1, 'sine', 0.06, 0.03, 980);
  }

  public playDeliveryCollect(): void {
    this.tone(587.33, 0.14, 'sine', 0.1, 0, 880);
    this.tone(880, 0.2, 'triangle', 0.09, 0.06, 1174.66);
  }

  public playBossFanfare(): void {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      this.tone(n, 0.24, 'triangle', 0.09, i * 0.07, n * 1.02);
    });
  }

  public playMilestoneClaim(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, 0.28, 'sine', 0.09, i * 0.055);
    });
  }

  public playUiToggle(): void {
    this.tone(620, 0.07, 'sine', 0.06, 0, 760);
  }

  public playIvyClear(): void {
    this.tone(520, 0.09, 'triangle', 0.07, 0, 780);
    this.tone(740, 0.11, 'sine', 0.05, 0.03, 980);
  }

  public playIvySpread(): void {
    this.tone(260, 0.14, 'triangle', 0.06, 0, 195);
    this.tone(195, 0.16, 'sine', 0.05, 0.06, 165);
  }
}

export const gameAudio = new GameAudio();
