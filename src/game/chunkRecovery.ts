export const CHUNK_RELOAD_STORAGE_KEY = 'tile_and_style_chunk_reload_at';
export const CHUNK_RELOAD_COOLDOWN_MS = 30_000;

export interface MinimalSessionStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function safeGetSessionStorage(): MinimalSessionStorage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage ?? null;
  } catch {
    return null;
  }
}

export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false;
  const message =
    typeof error === 'string'
      ? error
      : typeof (error as { message?: unknown }).message === 'string'
        ? (error as { message: string }).message
        : '';
  const name =
    typeof (error as { name?: unknown }).name === 'string'
      ? (error as { name: string }).name
      : '';

  const combined = `${name} ${message}`.toLowerCase();
  return (
    combined.includes('chunkloaderror') ||
    combined.includes('failed to fetch dynamically imported module') ||
    combined.includes('importing a module script failed') ||
    combined.includes('error loading dynamically imported module') ||
    combined.includes('unable to preload css') ||
    combined.includes('loading chunk')
  );
}

export function canTriggerChunkReload(
  storage: Pick<MinimalSessionStorage, 'getItem'> | null | undefined,
  nowMs: number,
  cooldownMs = CHUNK_RELOAD_COOLDOWN_MS
): boolean {
  if (!storage) return false;
  try {
    const raw = storage.getItem(CHUNK_RELOAD_STORAGE_KEY);
    if (!raw) return true;
    const prev = Number(raw);
    if (!Number.isFinite(prev) || prev > nowMs) return true;
    return nowMs - prev >= cooldownMs;
  } catch {
    return false;
  }
}

export function recordChunkReloadAttempt(
  storage: Pick<MinimalSessionStorage, 'setItem'> | null | undefined,
  nowMs: number
): void {
  if (!storage) return;
  try {
    storage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(Math.round(nowMs)));
  } catch {
    // Ignore restricted storage errors
  }
}

export function shouldAutoReloadOnChunkError(params: {
  isGameplayActive: boolean;
  error: unknown;
  storage: Pick<MinimalSessionStorage, 'getItem'> | null | undefined;
  nowMs: number;
}): boolean {
  if (params.isGameplayActive) return false;
  if (!isChunkLoadError(params.error)) return false;
  return canTriggerChunkReload(params.storage, params.nowMs);
}
