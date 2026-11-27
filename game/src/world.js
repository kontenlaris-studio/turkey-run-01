// World simulation: the turkey, the farmer's chase pressure, obstacles, the cook's
// knife ambushes, pickups, particles and floating score popups. Rendering lives in
// render.js; this file only moves things and decides what they mean.
window.GR = window.GR || {};

GR.World = (function () {
  const C = GR.CONFIG;

  function makeTurkey() {
    return {
      x: C.turkeyHomeX, y: C.groundY, vy: 0,
      w: 96, h: 84, airborne: false, ducking: false,
      runPhase: 0, invulnerable: 0, squash: 0,
    };
  }

  function create(seed) {
    const rng = GR.makeRng(seed || 7);
    return {
      rng: rng,
      time: 0,
      distancePx: 0,
      score: 0,
      hearts: C.startHearts,
      gap: C.gapStart,          // px between the farmer's net and the turkey
      turkey: makeTurkey(),
      obstacles: [],            // {kind, x, w, h, passed, hitDone}
      knives: [],               // {x, y, vx, spin}
      corns: [],                // {x, y, taken, bob}
      particles: [],            // {x, y, vx, vy, life, maxLife, size, color, gravity, shape}
      popups: [],               // {x, y, text, life, color}
      cook: null,               // {x, y, throwTimer, state} while an ambush is on
      nextSpawnIn: 340,         // px of scroll until the next obstacle
      nextCornIn: 500,
      nextCookAt: C.firstCookAtMeters,
      shake: 0,
      flash: 0,
      finished: null,           // 'caught' | 'escaped'
      finishTimer: 0,
      nearMissCooldown: 0,
    };
  }

  function meters(world) { return world.distancePx / C.pixelsPerMeter; }

  function speed(world) {
    const t = GR.clamp(meters(world) / C.speedRampMeters, 0, 1);
    return C.baseSpeed + (C.topSpeed - C.baseSpeed) * t;
  }

  function burst(world, x, y, n, colors, power, shape) {
    for (let i = 0; i < n; i++) {
      const a = world.rng() * Math.PI * 2;
      const p = (0.3 + world.rng() * 0.7) * (power || 190);
      world.particles.push({
        x: x, y: y, vx: Math.cos(a) * p, vy: Math.sin(a) * p - 60,
        life: 0, maxLife: 0.45 + world.rng() * 0.5,
        size: 3 + world.rng() * 5, color: GR.randPick(world.rng, colors),
        gravity: 520, shape: shape || 'dot',
      });
    }
  }

  function popup(world, x, y, text, color) {
    world.popups.push({ x: x, y: y, text: text, life: 0, color: color || '#fff3c4' });
  }

  // ---- spawning ------------------------------------------------------------
  const OBSTACLE_KINDS = ['fence', 'fence', 'hay', 'dog', 'oven', 'mud'];

  function spawnObstacle(world) {
    const m = meters(world);
    let kind = GR.randPick(world.rng, OBSTACLE_KINDS);
    if (m < 60 && (kind === 'oven' || kind === 'dog')) kind = 'fence'; // gentle opening
    const dims = {
      fence: { w: 16, h: 74 }, hay: { w: 86, h: 58 }, dog: { w: 74, h: 52 },
      oven: { w: 104, h: 128 }, mud: { w: 150, h: 10 },
    }[kind];
    world.obstacles.push({
      kind: kind, x: C.width + 90, w: dims.w, h: dims.h,
      passed: false, hitDone: false, wobble: world.rng() * 6.28,
    });
    const density = GR.clamp(1 - m / 1600, 0.45, 1);
    // Fairness floor: a jump carries the turkey ~0.86 s of scroll, so two
    // obstacles closer than that cannot both be cleared. Spacing never drops
    // below ~0.95 s of travel, however dense the late game gets.
    const rolled = GR.randRange(world.rng, 430, 780) * density;
    world.nextSpawnIn = Math.max(rolled, speed(world) * 0.95) + speed(world) * 0.18;
  }

  function spawnCorn(world) {
    const arc = world.rng() < 0.45;
    const baseY = arc ? C.groundY - 150 : C.groundY - 44;
    const n = 3 + Math.floor(world.rng() * 3);
    for (let i = 0; i < n; i++) {
      const lift = arc ? Math.sin((i / (n - 1)) * Math.PI) * 46 : 0;
      world.corns.push({ x: C.width + 80 + i * 56, y: baseY - lift, taken: false, bob: world.rng() * 6.28 });
    }
    world.nextCornIn = GR.randRange(world.rng, 700, 1300);
  }

  function spawnCook(world) {
    world.cook = {
      x: C.width + 160, targetX: C.width - 210, y: C.groundY,
      throwTimer: 0.7, throwsLeft: 3 + Math.floor(world.rng() * 2), state: 'enter',
    };
    world.nextCookAt = meters(world) + GR.randRange(world.rng, 300, 420);
  }

  // ---- turkey actions ------------------------------------------------------
  function hurt(world, why) {
    const t = world.turkey;
    if (t.invulnerable > 0 || world.finished) return;
    world.hearts -= 1;
    world.gap = Math.max(C.farmerCatchGap + 6, world.gap - C.stumbleGapLoss);
    t.invulnerable = C.invulnerableSeconds;
    world.shake = Math.max(world.shake, 13);
    world.flash = 0.35;
    burst(world, t.x, t.y - 50, 14, ['#f5f0e6', '#e8dcc3', '#ffffff'], 240, 'feather');
    popup(world, t.x + 10, t.y - 130, why, '#ff9d7a');
    GR.Audio.hurt();
    if (world.hearts <= 0) finish(world, 'caught');
  }

  function finish(world, result) {
    if (world.finished) return;
    world.finished = result;
    world.finishTimer = 0;
    if (result === 'escaped') {
      burst(world, world.turkey.x + 60, world.turkey.y - 120, 42,
        ['#ff5d5d', '#ffd23e', '#4ecdc4', '#a06cd5', '#7bc950'], 330, 'confetti');
      GR.Audio.free();
    } else {
      world.shake = 18;
      GR.Audio.caught();
    }
  }

  // ---- per-frame update ------------------------------------------------------
  function update(world, input, dt) {
    const t = world.turkey;
    world.time += dt;
    if (t.invulnerable > 0) t.invulnerable -= dt;
    if (world.nearMissCooldown > 0) world.nearMissCooldown -= dt;
    world.shake = Math.max(0, world.shake - dt * 34);
    world.flash = Math.max(0, world.flash - dt * 1.4);

    if (world.finished) {
      world.finishTimer += dt;
      stepParticles(world, dt);
      stepPopups(world, dt);
      t.runPhase += dt * 4;
      return;
    }

    const spd = speed(world);
    const scroll = spd * dt;
    world.distancePx += scroll;
    world.score += scroll / C.pixelsPerMeter * C.scorePerMeter;

    // player shuffle
    if (input.leftHeld) t.x -= C.turkeyShuffleSpeed * dt;
    if (input.rightHeld) t.x += C.turkeyShuffleSpeed * dt;
    t.x = GR.clamp(t.x, C.turkeyMinX, C.turkeyMaxX);

    // duck + jump
    t.ducking = !!input.duckHeld && !t.airborne;
    if (input.jumpPressed && !t.airborne) {
      t.vy = -C.jumpVelocity; t.airborne = true; t.squash = -0.25;
      burst(world, t.x - 20, C.groundY, 6, ['#c9a06a', '#b98d5e'], 90, 'dot');
      GR.Audio.jump();
    }
    if (t.airborne) {
      t.vy += C.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= C.groundY) {
        t.y = C.groundY; t.vy = 0; t.airborne = false; t.squash = 0.3;
        burst(world, t.x - 10, C.groundY, 7, ['#b98d5e', '#a97a4c'], 110, 'dot');
      }
    }
    t.squash *= Math.pow(0.0001, dt); // relax toward 0 quickly
    t.runPhase += dt * (spd / 26);

    // farmer pressure: clean running pushes him back, trouble lets him close in
    world.gap += C.farmerDriftBack * dt;
    world.gap = GR.clamp(world.gap, 0, C.gapMax);
    if (world.gap <= C.farmerCatchGap) { finish(world, 'caught'); return; }

    // spawns
    world.nextSpawnIn -= scroll;
    if (world.nextSpawnIn <= 0) spawnObstacle(world);
    world.nextCornIn -= scroll;
    if (world.nextCornIn <= 0) spawnCorn(world);
    if (meters(world) >= world.nextCookAt && !world.cook) spawnCook(world);

    stepObstacles(world, scroll, dt);
    stepCorn(world, scroll, dt);
    stepCook(world, scroll, dt);
    stepParticles(world, dt);
    stepPopups(world, dt);

    if (meters(world) >= C.goalMeters) finish(world, 'escaped');
  }

  function turkeyBox(world) {
    const t = world.turkey;
    const h = t.ducking ? t.h * C.duckHeightScale : t.h;
    return { x: t.x - t.w / 2 + 12, y: t.y - h, w: t.w - 20, h: h };
  }

  function stepObstacles(world, scroll, dt) {
    const t = world.turkey;
    const box = turkeyBox(world);
    let inMud = false;
    for (const ob of world.obstacles) {
      ob.x -= scroll + (ob.kind === 'dog' ? 66 * dt : 0);
      if (ob.kind === 'mud') {
        const overlap = box.x + box.w > ob.x && box.x < ob.x + ob.w && !t.airborne;
        if (overlap) inMud = true;
        continue;
      }
      const obBox = { x: ob.x, y: C.groundY - ob.h, w: ob.w, h: ob.h };
      const hit = box.x + box.w > obBox.x + 4 && box.x < obBox.x + obBox.w - 4 &&
                  box.y + box.h > obBox.y + 6 && box.y < obBox.y + obBox.h;
      if (hit && !ob.hitDone) {
        ob.hitDone = true;
        hurt(world, ob.kind === 'oven' ? 'OW! HOT OVEN!' : ob.kind === 'dog' ? 'THE DOG GOT A NIP!' : 'CRASH!');
      }
      if (!ob.passed && ob.x + ob.w < t.x - t.w / 2) {
        ob.passed = true;
        if (!ob.hitDone) {
          world.score += C.scoreDodge;
          // cleared it by a feather? that is a near miss worth bragging about
          const clearance = (C.groundY - box.y - box.h) - ob.h;
          if (!t.airborne || clearance < 26) {
            if (world.nearMissCooldown <= 0) {
              world.score += C.scoreNearMiss;
              world.gap = GR.clamp(world.gap + C.nearMissGapGain, 0, C.gapMax);
              popup(world, t.x + 30, t.y - 140, 'CLOSE! +25', '#ffe066');
              burst(world, t.x - 30, t.y - 60, 5, ['#f5f0e6'], 130, 'feather');
              GR.Audio.near();
              world.nearMissCooldown = 0.5;
            }
          }
        }
      }
    }
    if (inMud) {
      world.gap = Math.max(C.farmerCatchGap + 2, world.gap - C.mudGapLossPerSecond * dt);
      if (Math.random() < dt * 8) burst(world, t.x - 16, C.groundY - 4, 2, ['#6d4c2f', '#59391f'], 90, 'dot');
    }
    world.obstacles = world.obstacles.filter(function (ob) { return ob.x + ob.w > -80; });
  }

  function stepCorn(world, scroll, dt) {
    const t = world.turkey;
    for (const c of world.corns) {
      c.x -= scroll;
      if (c.taken) continue;
      const dx = c.x - t.x, dy = c.y - (t.y - 44);
      if (dx * dx + dy * dy < 62 * 62) {
        c.taken = true;
        world.score += C.scoreCorn;
        world.gap = GR.clamp(world.gap + C.cornGapGain, 0, C.gapMax);
        burst(world, c.x, c.y, 8, ['#ffd23e', '#ffb703', '#fff3b0'], 150, 'dot');
        popup(world, c.x, c.y - 34, '+50', '#ffd23e');
        GR.Audio.corn();
      }
    }
    world.corns = world.corns.filter(function (c) { return !c.taken && c.x > -60; });
  }

  function stepCook(world, scroll, dt) {
    const cook = world.cook;
    if (!cook) return;
    if (cook.state === 'enter') {
      cook.x -= (scroll + 330 * dt);
      if (cook.x <= cook.targetX) { cook.x = cook.targetX; cook.state = 'throw'; }
    } else if (cook.state === 'throw') {
      cook.x -= scroll * 0.92; // he jogs to keep up while throwing
      cook.throwTimer -= dt;
      if (cook.throwTimer <= 0 && cook.throwsLeft > 0) {
        cook.throwsLeft -= 1;
        cook.throwTimer = GR.randRange(world.rng, 0.85, 1.25);
        const high = world.rng() < 0.5;
        world.knives.push({
          x: cook.x - 30, y: high ? C.groundY - 118 : C.groundY - 52,
          vx: -(speed(world) + 330), spin: world.rng() * 6.28,
        });
        GR.Audio.knife();
      }
      if (cook.throwsLeft <= 0 && world.knives.length === 0) cook.state = 'leave';
      if (cook.x < -140) world.cook = null;
    } else { // leave: falls behind and gives up
      cook.x -= scroll + 160 * dt;
      if (cook.x < -140) world.cook = null;
    }
    // knives vs turkey
    const box = turkeyBox(world);
    for (const k of world.knives) {
      k.x += k.vx * dt;
      k.spin += dt * 14;
      if (k.x > box.x + 6 && k.x < box.x + box.w - 2 && k.y > box.y + 4 && k.y < box.y + box.h) {
        k.x = -9999;
        hurt(world, 'CARVING KNIFE!');
      }
    }
    world.knives = world.knives.filter(function (k) { return k.x > -120; });
  }

  function stepParticles(world, dt) {
    for (const p of world.particles) {
      p.life += dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > C.groundY + 4 && p.gravity > 0) { p.y = C.groundY + 4; p.vy *= -0.3; }
    }
    world.particles = world.particles.filter(function (p) { return p.life < p.maxLife; });
  }

  function stepPopups(world, dt) {
    for (const p of world.popups) { p.life += dt; p.y -= dt * 44; }
    world.popups = world.popups.filter(function (p) { return p.life < 1.05; });
  }

  return { create: create, update: update, meters: meters, speed: speed, finish: finish };
})();
