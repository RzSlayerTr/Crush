import { Language } from './types';

declare const __APP_BUILD_ID__: string | undefined;
declare const __APP_BUILD_TIME__: string | undefined;

export const BUILD_ID: string =
  typeof __APP_BUILD_ID__ === 'string' && __APP_BUILD_ID__.length > 0
    ? __APP_BUILD_ID__
    : 'dev-local';

export const BUILD_TIMESTAMP: string =
  typeof __APP_BUILD_TIME__ === 'string' && __APP_BUILD_TIME__.length > 0
    ? __APP_BUILD_TIME__
    : '';

export function formatBuildTimestamp(isoTimestamp: string, lang: Language): string {
  if (!isoTimestamp) return '—';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '—';

  try {
    const formatted = new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'UTC',
    }).format(date);
    return `${formatted} UTC`;
  } catch {
    return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  }
}
