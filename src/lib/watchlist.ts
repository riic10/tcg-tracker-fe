import { useMemo, useSyncExternalStore } from 'react';

const KEY = 'watchlist';
const listeners = new Set<() => void>();
let memory = '';

export function useWatchlist() {
  const saved = useSyncExternalStore(subscribe, read);
  const ids = useMemo(() => parse(saved), [saved]);
  return { ids, toggle, remove };
}

export function parse(saved: string): number[] {
  try {
    const value: unknown = JSON.parse(saved);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id) => Number.isSafeInteger(id) && id > 0))];
  } catch {
    return [];
  }
}

function toggle(id: number) {
  const ids = parse(read());
  write(ids.includes(id) ? ids.filter((other) => other !== id) : [id, ...ids]);
}

function remove(unwanted: number[]) {
  write(parse(read()).filter((id) => !unwanted.includes(id)));
}

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return memory;
  }
}

function write(ids: number[]) {
  const value = JSON.stringify(ids);
  try {
    localStorage.setItem(KEY, value);
  } catch {
    memory = value;
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}
