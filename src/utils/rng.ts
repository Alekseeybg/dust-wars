/**
 * Mulberry32 — seedable 32-bit PRNG.
 *
 * Deterministic: the same seed yields the same sequence. A save file
 * only needs to store the seed plus the number of draws consumed,
 * not the resulting state.
 */
export function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * FNV-1a 32-bit hash. Combines the identifying parts (seed, epoch, city,
 * drug) into one 32-bit value so each drug's price is independent of the
 * others and independent of iteration order.
 *
 * That last property matters: if we seeded the RNG once per city-epoch
 * and drew prices in a loop, adding a new drug to DRUGS would shift
 * every subsequent drug's price. Hashing per (city, epoch, drug) keeps
 * each price self-contained.
 */
export function hashSeed(...parts: (string | number)[]): number {
  let h = 0x811c9dc5;
  for (const part of parts) {
    const s = String(part);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
  }
  return h >>> 0;
}
