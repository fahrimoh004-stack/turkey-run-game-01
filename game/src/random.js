// Turkey Run — a tiny seeded random number generator.
//
// The obstacle pattern is drawn from this generator, so one seed always
// builds the same run: screenshots and play-tests are repeatable, and a
// player who restarts gets a fresh pattern from a fresh seed.

/** Mulberry32: small, fast, and good enough for level generation. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return {
    /** Next float in [0, 1). */
    next() {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** Next integer in [min, max]. */
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    /** Pick one element of an array, uniformly. */
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
  };
}
