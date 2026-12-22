import { beforeEach, afterEach } from 'node:test';
import { createPinia, disposePinia, setActivePinia } from 'pinia';

export const saved = new Map();
globalThis.localStorage = {
  getItem: (key) => saved.get(key) ?? null,
  setItem: (key, value) => saved.set(key, value),
  removeItem: (key) => saved.delete(key),
};
globalThis.window = new EventTarget();

let pinia;
beforeEach(() => {
  saved.clear();
  pinia = createPinia();
  setActivePinia(pinia);
});
afterEach(() => disposePinia(pinia));
