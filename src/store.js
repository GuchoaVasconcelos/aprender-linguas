import { newProgress } from './review.js';

const KEY = 'aprender-frances:v1';

export function today() {
  const now = new Date();
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
}

export function load(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { items: {} };
}

export function save(data, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify(data));
  } catch {}
}

export function progressOf(data, id) {
  return data.items[id] ?? newProgress();
}

export function reset(storage = globalThis.localStorage) {
  try {
    storage.removeItem(KEY);
  } catch {}
}
