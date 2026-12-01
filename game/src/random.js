export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rand() {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export function randRange(rng, a, b) {
  return a + (b - a) * rng();
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
