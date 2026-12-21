/**
 * Procedural Web Audio synthesizer for Tile & Style.
 * Includes crisp tactile SFX and a gentle, seamless Scandinavian lo-fi ambient looping track.
 * Zero external audio assets — unlocks gracefully on first user gesture.
 */

interface AmbientChord {
  padFreqs: number[];
  melodyNotes: Array<{ offset: number; freq: number; duration: number }>;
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

class GameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicEnabled = true;
  private unlocked = false;
  private musicMasterGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private musicTimer: number | null = null;
  private musicRunning = false;
  private chordIndex = 0;
  private pausedByVisibility = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncMusicState();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.syncMusicState();
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  /**
   * Unlocks Web Audio on first user interaction and starts the cozy ambient loop
   * if sound & music are enabled.
   */
  public unlock(): void {
    this.unlocked = true;
    const ctx = this.getOrCreateContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Ignore browser autoplay rejection until next gesture
      });
    }
    this.syncMusicState();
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
          // Ignore
        });
      }
    } else {
      if (this.ctx && this.ctx.state === 'suspended' && !this.muted) {
        void this.ctx.resume().catch(() => {
          // Ignore
        });
      }
      this.syncMusicState();
    }
  }

  public startMusic(): void {
    if (
      this.musicRunning ||
      !this.unlocked ||
      this.muted ||
      !this.musicEnabled ||
      this.pausedByVisibility
    ) {
      return;
    }
    const ctx = this.getOrCreateContext();
    if (!ctx) return;

    if (!this.musicMasterGain || !this.musicFilter) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1050, ctx.currentTime);
      filter.Q.setValueAtTime(0.6, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);

      filter.connect(master);
      master.connect(ctx.destination);
      this.musicFilter = filter;
      this.musicMasterGain = master;
    }

    const now = ctx.currentTime;
    this.musicMasterGain.gain.cancelScheduledValues(now);
    this.musicMasterGain.gain.setValueAtTime(
      Math.max(0.0001, this.musicMasterGain.gain.value),
      now
    );
    this.musicMasterGain.gain.linearRampToValueAtTime(0.055, now + 0.9);

    this.musicRunning = true;
    this.scheduleNextBar(now + 0.08);
  }

  public stopMusic(): void {
    this.stopMusicLoop(false);
  }

  public dispose(): void {
    this.stopMusicLoop(true);
    if (this.ctx) {
      const ctxToClose = this.ctx;
      this.ctx = null;
      this.musicMasterGain = null;
      this.musicFilter = null;
      void ctxToClose.close().catch(() => {
        // Ignore close errors
      });
    }
  }

  private syncMusicState(): void {
    if (this.muted || !this.musicEnabled || this.pausedByVisibility || !this.unlocked) {
      this.stopMusicLoop(false);
    } else {
      this.startMusic();
    }
  }

  private stopMusicLoop(immediate: boolean): void {
    this.musicRunning = false;
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx && this.musicMasterGain) {
      const now = this.ctx.currentTime;
      this.musicMasterGain.gain.cancelScheduledValues(now);
      this.musicMasterGain.gain.setValueAtTime(
        Math.max(0.0001, this.musicMasterGain.gain.value),
        now
      );
      this.musicMasterGain.gain.exponentialRampToValueAtTime(0.0001, now + (immediate ? 0.05 : 0.45));
    }
  }

  private scheduleNextBar(startTime: number): void {
    if (
      !this.musicRunning ||
      !this.ctx ||
      !this.musicFilter ||
      this.muted ||
      !this.musicEnabled ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const chord = AMBIENT_LOOP[this.chordIndex % AMBIENT_LOOP.length];
    this.chordIndex = (this.chordIndex + 1) % AMBIENT_LOOP.length;
    this.playAmbientBar(this.ctx, this.musicFilter, chord, startTime);

    const nextBarTime = startTime + BAR_SECONDS;
    const msUntilSchedule = Math.max(250, Math.round((nextBarTime - this.ctx.currentTime - 0.18) * 1000));
    this.musicTimer = window.setTimeout(() => {
      if (!this.musicRunning || !this.ctx) return;
      const targetStart = Math.max(this.ctx.currentTime + 0.04, nextBarTime);
      this.scheduleNextBar(targetStart);
    }, msUntilSchedule);
  }

  private playAmbientBar(
    ctx: AudioContext,
    dest: AudioNode,
    chord: AmbientChord,
    startTime: number
  ): void {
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
      osc.start(nStart);
      osc.stop(nStart + note.duration + 0.05);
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
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || this.pausedByVisibility || typeof window === 'undefined') return null;
    const ctx = this.getOrCreateContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Ignore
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
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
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
