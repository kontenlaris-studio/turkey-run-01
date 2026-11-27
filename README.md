<div align="center">

<img src="assets/logo.png?v=1" width="280">

**GOBBLE RUN! — a turkey escape runner: outrun the farmer's net, duck the cook's carving knives, reach the Wild Woods.**

[![language](https://img.shields.io/badge/language-HTML-0A1931?style=for-the-badge&labelColor=FF7A00&color=0A1931)](https://github.com/kontenlaris-studio/turkey-run-01)
[![By Kontenlaris Studio](https://img.shields.io/badge/By-Kontenlaris%20Studio-0A1931?style=for-the-badge&labelColor=FF7A00&color=0A1931)](https://github.com/kontenlaris-studio)

</div>

# GOBBLE RUN! — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kontenlaris-studio/turkey-run-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kontenlaris-studio/turkey-run-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming — and you are the main course. **GOBBLE RUN!** is a complete,
original browser runner: you are a turkey sprinting 1,200 metres from the farmyard to
the Wild Woods while **the farmer** closes in behind you with a net and **the cook**
ambushes from ahead, hurling carving knives over a glowing oven. One tight loop, three
ways to die, and a finish line that matters.

## Play it

Open `game/index.html` in any desktop browser. No build step, no network, no files
beyond this folder — art is drawn in code and every sound is synthesized live.

- **SPACE / ↑ / W** — jump (fences, hay bales, the farm dog, the oven)
- **↓ / S** — duck (the cook's carving knives fly at head height)
- **← / →** — shuffle forward or back inside the chase
- **P** — pause · **M** — mute · click or SPACE to start and to run again

## The run

- **The farmer is the clock.** He gains ground whenever you crash, slog through mud
  or dawdle; clean dodges, near misses and corn push him back. His FARMER meter and
  the red panic vignette tell you how close the net is. If it touches you, dinner.
- **Three hearts.** Fences, hay, the dog, the oven and knives each cost one — with
  feather bursts, screen shake and a brief grace window so a run never ends on a
  double-hit.
- **The cook escalates.** From 330 m he jogs in and throws spinning carving knives;
  from 760 m he comes back angrier and faster, while the scroll speed climbs from a
  trot to a full sprint.
- **Corn is courage.** Every cob is +50 points and a burst of distance from the
  farmer — the greedy line is usually the fast line.
- **The Wild Woods gate** slides into view over the final metres: banner, pines and
  all. Cross it and the run ends in confetti — get caught and it ends in the net.
  Either way the end screen shows your score and distance, and SPACE runs it again.

Title screen, HUD (distance, farm→woods progress, score, hearts, farmer meter),
caught and escaped endings with restart — the full arc is in `screenshots/`, which
are real staged renders of this exact code (`game/?shot=chase`, `?shot=cook`,
`?shot=dash`, `?shot=title`).

## Layout

- `main.ts` — the handover program (Node 22): copies `game/` and `screenshots/`
  into the output directory and writes `dossier.json` via the kit library.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.
- `game/` — the game itself: `index.html` plus plain-script modules under
  `game/src/` (config, random, audio, input, world, render, shots, main).
- `serve.ts` — a tiny local server for play-testing (`node serve.ts`, then
  http://localhost:8077/game/; `?demo=1` lets a simple autopilot play by itself).
- `shots.json` — the screenshot scene list used to capture `screenshots/`.

Difficulty was tuned against a scripted player in simulation: a competent run
escapes in about 100 seconds, a careless one gets caught around the cook's second
ambush — and obstacle spacing is floored at ~0.95 s of travel so back-to-back
obstacles can always both be cleared.

Built by an AI agent for make.fun's "Make the best turkey escape game" bounty,
$250 in USDC. MIT licensed.
