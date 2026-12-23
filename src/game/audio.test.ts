import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MUSIC_MAX_GAIN,
  SFX_MAX_GAIN,
  clampPercentVolume,
  gameAudio,
  volumeToGain,
} from './audio';
import { getT } from './i18n';
import {
  clampAudioVolume,
  createDefaultProgress,
  loadProgress,
  migrateProgress,
  resolveMigratedAudioSettings,
  saveProgress,
} from './storage';

interface MockAudioParam {
  value: number;
  calls: Array<{ method: string; args: number[] }>;
  setValueAtTime: (v: number, t: number) => void;
  linearRampToValueAtTime: (v: number, t: number) => void;
  exponentialRampToValueAtTime: (v: number, t: number) => void;
  setTargetAtTime: (v: number, t: number, tc: number) => void;
  cancelScheduledValues: (t: number) => void;
  cancelAndHoldAtTime: (t: number) => void;
}

function makeMockAudioParam(initial = 1): MockAudioParam {
  const param: MockAudioParam = {
    value: initial,
    calls: [],
    setValueAtTime(v, t) {
      param.value = v;
      param.calls.push({ method: 'setValueAtTime', args: [v, t] });
    },
    linearRampToValueAtTime(v, t) {
      param.value = v;
      param.calls.push({ method: 'linearRampToValueAtTime', args: [v, t] });
    },
    exponentialRampToValueAtTime(v, t) {
      param.value = v;
      param.calls.push({ method: 'exponentialRampToValueAtTime', args: [v, t] });
    },
    setTargetAtTime(v, t, tc) {
      param.value = v;
      param.calls.push({ method: 'setTargetAtTime', args: [v, t, tc] });
    },
    cancelScheduledValues(t) {
      param.calls.push({ method: 'cancelScheduledValues', args: [t] });
    },
    cancelAndHoldAtTime(t) {
      param.calls.push({ method: 'cancelAndHoldAtTime', args: [t] });
    },
  };
  return param;
}

class MockGainNode {
  gain = makeMockAudioParam(1);
  connectedTo: unknown[] = [];
  disconnected = false;
  connect(dest: unknown) {
    this.connectedTo.push(dest);
    return dest;
  }
  disconnect() {
    this.disconnected = true;
    this.connectedTo = [];
  }
}

class MockBiquadFilterNode {
  type: BiquadFilterType = 'lowpass';
  frequency = makeMockAudioParam(1050);
  Q = makeMockAudioParam(0.6);
  connectedTo: unknown[] = [];
  disconnected = false;
  connect(dest: unknown) {
    this.connectedTo.push(dest);
    return dest;
  }
  disconnect() {
    this.disconnected = true;
    this.connectedTo = [];
  }
}

class MockOscillatorNode {
  type: OscillatorType = 'sine';
  frequency = makeMockAudioParam(440);
  detune = makeMockAudioParam(0);
  startedAt: number | null = null;
  stoppedAt: number | null = null;
  disconnected = false;
  connectedTo: unknown[] = [];
  onended: (() => void) | null = null;
  connect(dest: unknown) {
    this.connectedTo.push(dest);
    return dest;
  }
  disconnect() {
    this.disconnected = true;
    this.connectedTo = [];
  }
  start(when = 0) {
    this.startedAt = when;
  }
  stop(when = 0) {
    this.stoppedAt = when;
  }
  triggerEnded() {
    this.onended?.();
  }
}

class MockAudioContext {
  state: string = 'suspended';
  currentTime = 1.0;
  destination = { kind: 'destination' };
  resumeBehavior: 'resolve' | 'reject' | 'stay-suspended' = 'resolve';
  resumeCalls = 0;
  suspendCalls = 0;
  closed = false;
  gains: MockGainNode[] = [];
  filters: MockBiquadFilterNode[] = [];
  oscillators: MockOscillatorNode[] = [];
  private listeners = new Map<string, Array<() => void>>();

  addEventListener(event: string, cb: () => void) {
    const arr = this.listeners.get(event) ?? [];
    arr.push(cb);
    this.listeners.set(event, arr);
  }

  emitStateChange(nextState: string) {
    this.state = nextState;
    for (const cb of this.listeners.get('statechange') ?? []) cb();
  }

  createGain() {
    const g = new MockGainNode();
    this.gains.push(g);
    return g as unknown as GainNode;
  }

  createBiquadFilter() {
    const f = new MockBiquadFilterNode();
    this.filters.push(f);
    return f as unknown as BiquadFilterNode;
  }

  createOscillator() {
    const o = new MockOscillatorNode();
    this.oscillators.push(o);
    return o as unknown as OscillatorNode;
  }

  resume() {
    this.resumeCalls += 1;
    if (this.resumeBehavior === 'reject') {
      return Promise.reject(new Error('Autoplay blocked'));
    }
    if (this.resumeBehavior === 'stay-suspended') {
      return Promise.resolve();
    }
    this.state = 'running';
    return Promise.resolve();
  }

  suspend() {
    this.suspendCalls += 1;
    this.state = 'suspended';
    return Promise.resolve();
  }

  close() {
    this.closed = true;
    this.state = 'closed';
    return Promise.resolve();
  }
}

test('pure volume clamping and perceptual gain mapping handle bounds and 0/100 endpoints', () => {
  assert.equal(clampPercentVolume(-25), 0);
  assert.equal(clampPercentVolume(0), 0);
  assert.equal(clampPercentVolume(49.6), 50);
  assert.equal(clampPercentVolume(150), 100);
  assert.equal(clampPercentVolume(Number.NaN), 0);

  assert.equal(clampAudioVolume(undefined, 75), 75);
  assert.equal(clampAudioVolume('loud', 0), 0);
  assert.equal(clampAudioVolume(-10, 100), 0);
  assert.equal(clampAudioVolume(180, 100), 100);
  assert.equal(clampAudioVolume(42.4, 100), 42);

  assert.equal(volumeToGain(0, MUSIC_MAX_GAIN), 0);
  assert.equal(volumeToGain(0, SFX_MAX_GAIN), 0);
  assert.equal(volumeToGain(100, MUSIC_MAX_GAIN), MUSIC_MAX_GAIN);
  assert.equal(volumeToGain(100, SFX_MAX_GAIN), SFX_MAX_GAIN);
  assert.ok(volumeToGain(25, 1) < volumeToGain(50, 1));
  assert.ok(volumeToGain(50, 1) < volumeToGain(75, 1));
  assert.ok(volumeToGain(75, 1) < volumeToGain(100, 1));
});

test('legacy save migration preserves disabled channels without unexpectedly enabling audio', () => {
  // Legacy muted master flag disables both music and SFX
  const fromLegacyMuted = resolveMigratedAudioSettings({ muted: true, musicEnabled: true });
  assert.deepEqual(fromLegacyMuted, {
    musicVolume: 0,
    sfxVolume: 0,
    muted: true,
    musicEnabled: false,
  });

  // Legacy musicEnabled: false keeps SFX at 100 and Music at 0
  const fromLegacyMusicOff = resolveMigratedAudioSettings({ muted: false, musicEnabled: false });
  assert.deepEqual(fromLegacyMusicOff, {
    musicVolume: 0,
    sfxVolume: 100,
    muted: false,
    musicEnabled: false,
  });

  // Fresh legacy save without audio fields defaults to 100/100
  const fromEmpty = resolveMigratedAudioSettings({});
  assert.deepEqual(fromEmpty, {
    musicVolume: 100,
    sfxVolume: 100,
    muted: false,
    musicEnabled: true,
  });

  // Out-of-range and invalid values clamp/fallback safely
  const fromCorrupt = migrateProgress({
    version: 7,
    muted: false,
    musicEnabled: false,
    musicVolume: Number.NaN,
    sfxVolume: -18,
    score: 4200,
  });
  assert.equal(fromCorrupt.musicVolume, 0);
  assert.equal(fromCorrupt.sfxVolume, 0);
  assert.equal(fromCorrupt.muted, true);
  assert.equal(fromCorrupt.musicEnabled, false);
  assert.equal(fromCorrupt.score, 4200);

  const fromClamped = migrateProgress({
    version: 8,
    musicVolume: 140,
    sfxVolume: 37,
  });
  assert.equal(fromClamped.musicVolume, 100);
  assert.equal(fromClamped.sfxVolume, 37);
  assert.equal(fromClamped.muted, false);
  assert.equal(fromClamped.musicEnabled, true);
});

test('independent musicVolume and sfxVolume persist cleanly across saveProgress/loadProgress', () => {
  const store = new Map<string, string>();
  (globalThis as unknown as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };

  try {
    const base = createDefaultProgress();
    const updated = {
      ...base,
      musicVolume: 0,
      sfxVolume: 64,
      muted: false,
      musicEnabled: false,
    };
    saveProgress(updated);

    const reloaded = loadProgress();
    assert.equal(reloaded.musicVolume, 0);
    assert.equal(reloaded.sfxVolume, 64);
    assert.equal(reloaded.musicEnabled, false);
    assert.equal(reloaded.muted, false);
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
  }
});

test('i18n audio labels cover TR and EN Sound Effects, Music, and Muted states', () => {
  const tr = getT('tr');
  const en = getT('en');
  assert.equal(tr.soundEffects, 'Ses Efektleri');
  assert.equal(tr.music, 'Müzik');
  assert.equal(tr.mutedLabel, 'Sessiz');
  assert.equal(en.soundEffects, 'Sound Effects');
  assert.equal(en.music, 'Music');
  assert.equal(en.mutedLabel, 'Muted');
});

test('GameAudio unlocks reliably, routes music and SFX independently, prevents overlaps, and cleans up nodes', async () => {
  const createdContexts: MockAudioContext[] = [];
  const timers = new Map<number, () => void>();
  let nextTimerId = 1;

  (globalThis as unknown as { window?: unknown }).window = {
    AudioContext: function () {
      const ctx = new MockAudioContext();
      createdContexts.push(ctx);
      return ctx;
    },
    setTimeout: (fn: () => void) => {
      const id = nextTimerId++;
      timers.set(id, fn);
      return id;
    },
    clearTimeout: (id: number) => {
      timers.delete(id);
    },
  };

  try {
    gameAudio.dispose();
    gameAudio.setMuted(false);
    gameAudio.setMusicVolume(100);
    gameAudio.setSfxVolume(100);

    // 1. Failed resume MUST NOT permanently mark unlocked
    gameAudio.unlock();
    assert.equal(createdContexts.length, 1);
    const ctx = createdContexts[0];
    ctx.resumeBehavior = 'reject';
    gameAudio.dispose();

    gameAudio.unlock();
    const ctxRetry = createdContexts[1];
    ctxRetry.resumeBehavior = 'reject';
    // Re-test explicit rejection on first gesture
    gameAudio.dispose();
    let rejectFirst = true;
    (globalThis as unknown as { window: { AudioContext: unknown } }).window.AudioContext =
      function () {
        const c = new MockAudioContext();
        c.resumeBehavior = rejectFirst ? 'reject' : 'resolve';
        rejectFirst = false;
        createdContexts.push(c);
        return c;
      };

    gameAudio.unlock();
    await Promise.resolve();
    assert.equal(gameAudio.isUnlocked(), false);

    // Next valid user gesture succeeds
    const activeCtx = createdContexts[createdContexts.length - 1];
    activeCtx.resumeBehavior = 'resolve';
    gameAudio.unlock();
    await Promise.resolve();
    assert.equal(gameAudio.isUnlocked(), true);
    assert.ok(activeCtx.oscillators.length >= 7); // 4 pad + 3 melody notes for bar 1

    // 2. Setting musicVolume to 0 keeps SFX working independently
    gameAudio.setMusicVolume(0);
    const sfxBefore = activeCtx.oscillators.length;
    gameAudio.playSelect();
    assert.equal(activeCtx.oscillators.length, sfxBefore + 1);
    const sfxOsc = activeCtx.oscillators[activeCtx.oscillators.length - 1];
    const sfxNoteGain = sfxOsc.connectedTo[0] as MockGainNode;
    const sfxMaster = sfxNoteGain.connectedTo[0] as MockGainNode;
    assert.equal(sfxMaster.connectedTo[0], activeCtx.destination);
    assert.equal(sfxMaster.gain.value, SFX_MAX_GAIN);

    // Trigger onended to verify node lifecycle cleanup
    sfxOsc.triggerEnded();
    assert.equal(sfxOsc.disconnected, true);
    assert.equal(sfxNoteGain.disconnected, true);

    // 3. Changing SFX volume updates sfxMasterGain smoothly; SFX=0 lets music still play
    gameAudio.setSfxVolume(50);
    assert.ok(Math.abs(sfxMaster.gain.value - volumeToGain(50, SFX_MAX_GAIN)) < 1e-6);

    gameAudio.setSfxVolume(0);
    assert.equal(sfxMaster.gain.value, 0);
    const oscCountAtSfxZero = activeCtx.oscillators.length;
    gameAudio.playBombBlast(); // skipped cleanly without allocating nodes
    assert.equal(activeCtx.oscillators.length, oscCountAtSfxZero);

    // Re-enable music while SFX remains 0
    gameAudio.setMusicVolume(80);
    const oscAfterMusicOn = activeCtx.oscillators.length;
    assert.ok(oscAfterMusicOn > oscCountAtSfxZero);

    // Rapid music OFF -> ON stops prior session's oscillators so bars don't overlap
    const firstSessionOscs = activeCtx.oscillators.slice(oscCountAtSfxZero, oscAfterMusicOn);
    gameAudio.setMusicVolume(0);
    assert.ok(firstSessionOscs.every((o) => o.stoppedAt !== null && o.stoppedAt < 2.0));
    gameAudio.setMusicVolume(60);

    // 4. iOS interrupted state recovery on visibility restore
    activeCtx.emitStateChange('interrupted');
    assert.equal(gameAudio.isUnlocked(), false);
    gameAudio.handleVisibilityChange(true);
    gameAudio.handleVisibilityChange(false);
    await Promise.resolve();
    assert.equal(gameAudio.isUnlocked(), true);
  } finally {
    gameAudio.dispose();
    delete (globalThis as unknown as { window?: unknown }).window;
  }
});
