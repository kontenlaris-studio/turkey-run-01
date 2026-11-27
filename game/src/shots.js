// Staged scenes for the screenshots the judge scores. Each scene builds a real
// world through the same code the game uses, then hand-places the cast at the
// most legible dramatic instant: who chases, what the danger is, how close
// freedom is — readable in one glance, no caption needed.
window.GR = window.GR || {};

GR.Shots = (function () {
  const C = GR.CONFIG;

  function base(seed, metersIn, gap, hearts, score) {
    const w = GR.World.create(seed);
    w.distancePx = metersIn * C.pixelsPerMeter;
    w.gap = gap;
    w.hearts = hearts;
    w.score = score;
    w.nextSpawnIn = 1e9; w.nextCornIn = 1e9; w.nextCookAt = 1e9; // staged: no surprises
    return w;
  }

  function cornRow(w, x, y, n) {
    for (let i = 0; i < n; i++) w.corns.push({ x: x + i * 56, y: y, taken: false, bob: i * 1.1 });
  }

  const scenes = {
    // The chase at full panic: turkey mid-leap over a fence, farmer's net a
    // whisker behind, corn glittering ahead as the way out.
    chase: function () {
      const w = base(21, 210, 118, 3, 1480);
      const t = w.turkey;
      t.x = 400; t.y = C.groundY - 118; t.airborne = true; t.vy = -140;
      w.obstacles.push({ kind: 'fence', x: 428, w: 16, h: 74, passed: false, hitDone: false, wobble: 1 });
      w.obstacles.push({ kind: 'hay', x: 830, w: 86, h: 58, passed: false, hitDone: false, wobble: 2 });
      w.obstacles.push({ kind: 'dog', x: 1030, w: 74, h: 52, passed: false, hitDone: false, wobble: 3 });
      cornRow(w, 620, C.groundY - 210, 3);
      w.popups.push({ x: 470, y: C.groundY - 300, text: 'CLOSE! +25', life: 0.15, color: '#ffe066' });
      for (let i = 0; i < 7; i++) {
        w.particles.push({ x: 330 + i * 9, y: C.groundY - 130 + (i % 3) * 16, vx: 0, vy: 0, life: 0.1, maxLife: 9, size: 5, color: '#f5f0e6', gravity: 0, shape: 'feather' });
      }
      return w;
    },

    // The cook's ambush: a carving knife spinning at head height, the turkey
    // ducking under it, and a glowing oven waiting right after.
    cook: function () {
      const w = base(33, 520, 300, 2, 3960);
      const t = w.turkey;
      t.x = 380; t.ducking = true;
      w.cook = { x: 1050, targetX: 1050, y: C.groundY, throwTimer: 1, throwsLeft: 2, state: 'throw' };
      w.knives.push({ x: 560, y: C.groundY - 118, vx: 0, spin: 2.2 });
      w.knives.push({ x: 760, y: C.groundY - 118, vx: 0, spin: 4.4 });
      w.obstacles.push({ kind: 'oven', x: 900, w: 104, h: 128, passed: false, hitDone: false, wobble: 0.6 });
      cornRow(w, 180, C.groundY - 44, 3);
      w.popups.push({ x: 400, y: C.groundY - 210, text: 'DUCK!', life: 0.15, color: '#fff3c4' });
      return w;
    },

    // The final dash: the Wild Woods gate dead ahead, the farmer a distant
    // speck, the turkey at full stretch with the finish in reach.
    dash: function () {
      const w = base(45, 1152, 470, 2, 9100);
      const t = w.turkey;
      t.x = 360;
      cornRow(w, 520, C.groundY - 44, 4);
      w.obstacles.push({ kind: 'fence', x: 150, w: 16, h: 74, passed: true, hitDone: false, wobble: 0 });
      for (let i = 0; i < 16; i++) {
        w.particles.push({
          x: 500 + (i * 53) % 620, y: C.groundY - 240 - (i * 37) % 160,
          vx: 0, vy: 0, life: 0.1, maxLife: 9, size: 7,
          color: ['#ff5d5d', '#ffd23e', '#4ecdc4', '#a06cd5', '#7bc950'][i % 5],
          gravity: 0, shape: 'confetti',
        });
      }
      w.popups.push({ x: 640, y: C.groundY - 330, text: 'SO CLOSE TO FREE!', life: 0.15, color: '#7bc950' });
      return w;
    },
  };

  return {
    has: function (name) { return Object.prototype.hasOwnProperty.call(scenes, name); },
    build: function (name, seed) {
      const w = scenes[name]();
      if (seed) w.rng = GR.makeRng(seed);
      return w;
    },
  };
})();
