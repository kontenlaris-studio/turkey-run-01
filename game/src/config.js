// GOBBLE RUN! — tuning constants. Everything the game balances on lives here so the
// feel of the chase can be adjusted in one place.
window.GR = window.GR || {};

GR.CONFIG = {
  width: 1280,
  height: 720,
  groundY: 596,              // top of the dirt track the cast runs on
  goalMeters: 1200,          // distance to the Wild Woods gate = freedom
  pixelsPerMeter: 48,        // scroll pixels that make one HUD metre (~100 s run)

  turkeyHomeX: 330,          // resting screen x of the turkey
  turkeyMinX: 210,
  turkeyMaxX: 470,
  turkeyShuffleSpeed: 260,   // px/s the player can shuffle with the arrow keys
  gravity: 2350,             // px/s^2
  jumpVelocity: 1010,        // px/s upward on jump
  duckHeightScale: 0.58,     // body squash while ducking

  baseSpeed: 395,            // starting scroll speed, px/s
  topSpeed: 760,             // scroll speed near the woods
  speedRampMeters: 1050,     // metres over which speed climbs to topSpeed

  startHearts: 3,
  invulnerableSeconds: 1.15, // grace window after a stumble
  stumbleGapLoss: 105,       // px of farmer gap lost on a hit
  mudGapLossPerSecond: 120, // px/s of gap lost while slogging through mud
  cornGapGain: 34,           // px of gap bought back per corn cob
  nearMissGapGain: 10,
  farmerDriftBack: 7.5,      // px/s the farmer naturally falls behind while you run clean
  farmerCatchGap: 52,        // gap at which his net lands on the turkey

  gapStart: 300,
  gapMax: 560,

  scorePerMeter: 1,
  scoreCorn: 50,
  scoreNearMiss: 25,
  scoreDodge: 10,

  firstCookAtMeters: 330,    // the cook starts ambushing from this distance
  secondCookAtMeters: 760,
};
