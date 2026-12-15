const PREFIX = 'squishy.';

export function readStorage(key: string, fallback: string): string {
  try {
    return localStorage.getItem(PREFIX + key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: string | number): void {
  try {
    localStorage.setItem(PREFIX + key, String(value));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export function readIntStorage(key: string, fallback: number, max: number): number {
  const num = Number(readStorage(key, String(fallback)));
  return Number.isInteger(num) && num >= 0 && num <= max ? num : fallback;
}
