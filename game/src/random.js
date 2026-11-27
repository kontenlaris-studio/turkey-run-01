// Small deterministic random helpers. A seeded generator keeps staged screenshot
// scenes and demo runs reproducible: the same seed always builds the same farm.
window.GR = window.GR || {};

// mulberry32: tiny fast seeded PRNG, good enough for obstacle layouts.
GR.makeRng = function (seed) {
  let a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

GR.randRange = function (rng, lo, hi) { return lo + rng() * (hi - lo); };

GR.randPick = function (rng, list) { return list[Math.floor(rng() * list.length) % list.length]; };

GR.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };

GR.lerp = function (a, b, t) { return a + (b - a) * t; };
