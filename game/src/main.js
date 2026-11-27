// GOBBLE RUN! — entry point: owns the state machine (title -> run -> caught /
// escaped), the fixed-step loop, screenshot staging (?shot=<scene>) and a simple
// demo driver (?demo=1) that plays the game by itself for testing.
(function () {
  const C = GR.CONFIG;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const shotName = params.get('shot');
  const demoMode = params.get('demo') === '1';
  const seed = parseInt(params.get('seed') || '7', 10) || 7;

  let mode = 'title'; // title | play | end
  let world = GR.World.create(seed);
  let staged = null;

  if (shotName && GR.Shots.has(shotName)) {
    staged = GR.Shots.build(shotName, seed);
    mode = 'shot';
  } else if (shotName === 'title') {
    mode = 'title';
  } else if (shotName === 'over') {
    GR.World.finish(world, 'caught');
    mode = 'end';
  }

  function startRun() {
    world = GR.World.create((Math.random() * 1e9) | 0);
    GR.Input.reset();
    mode = 'play';
  }

  // A very simple autopilot for demo/testing: jump fences, duck knives.
  function demoInput(world) {
    const input = { jumpPressed: false, duckHeld: false, leftHeld: false, rightHeld: false };
    const t = world.turkey;
    for (const ob of world.obstacles) {
      const ahead = ob.x - (t.x + 40);
      if (ob.kind !== 'mud' && ahead > 6 && ahead < 120 && !t.airborne) input.jumpPressed = true;
      if (ob.kind === 'mud' && ahead > 30 && ahead < 90 && !t.airborne) input.jumpPressed = true;
    }
    for (const k of world.knives) {
      if (k.x - t.x > 30 && k.x - t.x < 190 && k.y < C.groundY - 80) input.duckHeld = true;
    }
    return input;
  }

  if (demoMode && mode === 'title') mode = 'play'; // the demo driver skips the title

  let paused = false;
  window.addEventListener('keydown', function (e) {
    if ((e.code === 'KeyP' || e.code === 'Escape') && mode === 'play') paused = !paused;
  });

  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 120;

  function frame(now) {
    let dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;

    while (acc >= STEP) {
      acc -= STEP;
      if (mode === 'title') {
        world.time += STEP;
        world.turkey.runPhase += STEP * 6;
        if (GR.Input.state.confirmPressed) startRun();
      } else if (mode === 'play') {
        if (!paused) {
          const input = demoMode ? demoInput(world) : GR.Input.state;
          GR.World.update(world, input, STEP);
        }
        if (world.finished && world.finishTimer > 0.9) mode = 'end';
      } else if (mode === 'end') {
        world.time += STEP;
        GR.World.update(world, GR.Input.state, STEP);
        if (GR.Input.state.confirmPressed && world.finishTimer > 0.6) startRun();
      } else if (mode === 'shot') {
        staged.time += STEP;
        staged.turkey.runPhase += STEP * 9;
      }
      GR.Input.endFrame();
    }

    if (mode === 'title') {
      GR.Render.drawTitleScreen(ctx, world);
    } else if (mode === 'play') {
      GR.Render.drawScene(ctx, world);
      GR.Render.drawHUD(ctx, world);
    } else if (mode === 'end') {
      GR.Render.drawEndScreen(ctx, world);
      GR.Render.drawHUD(ctx, world);
    } else if (mode === 'shot') {
      GR.Render.drawScene(ctx, staged);
      GR.Render.drawHUD(ctx, staged);
    }
    if (paused && mode === 'play') {
      ctx.fillStyle = 'rgba(43,22,8,.45)';
      ctx.fillRect(0, 0, C.width, C.height);
      ctx.textAlign = 'center';
      ctx.font = '900 54px "Trebuchet MS", sans-serif';
      ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(51,35,26,.9)';
      ctx.strokeText('PAUSED', C.width / 2, C.height / 2);
      ctx.fillStyle = '#fff6dd';
      ctx.fillText('PAUSED', C.width / 2, C.height / 2);
      ctx.font = '700 22px "Trebuchet MS", sans-serif';
      ctx.fillText('Press P to keep running', C.width / 2, C.height / 2 + 40);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Test hook: headless checks read the game's state from here.
  window.__gobble = function () {
    const w = mode === 'shot' ? staged : world;
    return {
      mode: mode,
      meters: Math.floor(GR.World.meters(w)),
      score: Math.floor(w.score),
      hearts: w.hearts,
      gap: Math.round(w.gap),
      finished: w.finished,
      obstacles: w.obstacles.length,
    };
  };
})();
