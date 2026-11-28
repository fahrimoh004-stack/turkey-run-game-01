# Turkey Run: Escape Thanksgiving

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/fahrimoh004-stack/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/fahrimoh004-stack/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original 2D escape game built for the make.fun "Make the best
turkey escape game" bounty. You are a turkey on the run from becoming
Thanksgiving dinner: the farmer chases you with his pitchfork while you jump
hay bales, fences and ovens, duck under flying carving knives, grab corn and
golden feathers, and dash for the forest gate 1500 metres away.

The run crosses three stages that grow harder — the sunny Farmyard, the
dusky Barn, and the night-time Kitchen — with a HUD showing score, distance,
lives and the stage. Every stumble lets the farmer close the gap; three
stumbles and he catches you. Reach the forest and Thanksgiving is cancelled.

## Play it

Serve `game/` with any static server and open `game/index.html` in a desktop
browser — no network requests, no build step:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Controls: ↑ / W / Space jump, ↓ / S duck, Shift dash, P pause, R restart,
M mute. Click or tap also jumps. A seeded run is repeatable with
`?seed=N`, and `?shot=start|play|caught|escaped` stages one scene for a
screenshot.

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=htq958hk&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
