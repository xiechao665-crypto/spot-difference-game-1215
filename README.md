[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xiechao665-crypto/spot-difference-game-1215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xiechao665-crypto/spot-difference-game-1215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

# Twin Lanterns — Spot the Difference

An entry for the [make.fun](https://make.fun) bounty
[Best Spot the Difference Game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Six hand-drawn procedural scenes — Harbor Dawn, Garden Tea, Mountain Cabin,
Night Market, Library Cat and Snow Village — each shown twice side by side,
with 7–8 quiet changes between the original and the changed picture. Click a
difference on either panel to ring it on both before the clock runs out.

## Play

- Wrong clicks cost 5 seconds and points; consecutive finds build a streak bonus.
- Three pulsing hints per level, a time bonus for finishing fast, and a
  three-star rating per scene.
- Keyboard: `H` hint, `P` pause, `R` restart, `1`–`6` choose a level.
- Fully offline: plain static files under `game/`, no network requests, no
  external assets. Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts          # http://localhost:8080
```

## Layout

- `game/index.html` — page and HUD
- `game/src/scenes.js` — the six procedural scene painters and their differences
- `game/src/logic.js` — pure, testable game rules (hit testing, scoring, hints, clock)
- `game/src/main.js` — rendering, markers, input, sound, screenshot staging
- `tests/logic.test.mjs` — automated checks: `node tests/logic.test.mjs`
- `main.ts` — hand-in program that copies `game/` + `screenshots/` and writes `dossier.json`

MIT licensed; see `LICENSE`.
