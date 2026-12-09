export function appendBounded<T>(items: T[], additions: T[], limit: number): T[] {
  return [...items, ...additions].slice(-limit);
}

export class CommandHistory {
  private entries: string[] = [];
  private index = 0;
  private draft = '';

  add(command: string) {
    this.entries = appendBounded(this.entries, [command], 50);
    this.resetNavigation();
  }

  move(direction: -1 | 1, current: string) {
    if (this.index === this.entries.length) this.draft = current;
    this.index = Math.max(0, Math.min(this.entries.length, this.index + direction));
    return this.entries[this.index] ?? this.draft;
  }

  resetNavigation() {
    this.index = this.entries.length;
    this.draft = '';
  }

  clear() {
    this.entries = [];
    this.resetNavigation();
  }
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function readStorage(key: string) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}

export function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch { /* Navigation still works without storage. */ }
}
