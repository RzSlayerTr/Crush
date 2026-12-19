/**
 * Procedural Web Audio synthesizer for Tile & Style.
 * Zero external audio assets — unlocks gracefully on first user gesture.
 */

class GameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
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

  public playUiToggle(): void {
    this.tone(620, 0.07, 'sine', 0.06, 0, 760);
  }
}

export const gameAudio = new GameAudio();
