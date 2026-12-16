# 🦦 Pondlight Pairs — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Vallneedmoney/spot-difference-pondlight-pairs-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Vallneedmoney/spot-difference-pondlight-pairs-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![License: MIT](https://img.shields.io/badge/license-MIT-2ec4b6.svg)](LICENSE)
[![Status: playable](https://img.shields.io/badge/status-playable%20offline-ffc94d.svg)](game/index.html)

Two twin ponds. One mischievous otter named Miso. Every pond, Miso paddles
through the right-hand twin and quietly changes a few things — a koi loses a
spot, a lotus closes, the frog prince loses his crown. Find every change
before the light goes!

## The game

- **5 ponds, 55 differences** — Dawn Koi Pond (7) → Lotus Court (9) →
  Reed Maze (11) → Moonlit Tidepool (13) → Golden Reservoir (15).
- **A brass magnifier on your cursor** re-renders either pond at 1.8× inside
  the glass — differences are fair at normal size, obvious under the lens.
- **Semantic differences** among lookalikes: creatures vanish, change colour,
  turn around, grow/shrink, drift sideways, gain/lose spots, moss, cattails,
  crowns and rings. Invisible mutations are banned by the seeder.
- **Big remaining counter** with found pips, markers with green ticks on
  **both** ponds, streak scoring (🔥 +40 per streak step), timer bar with
  low-time pulse, wrong clicks −5s and −60 pts.
- **Hints that behave**: limited charges, 12s cooldown, −150 pts, and the
  hint glows a whole region — never the exact spot.
- Star ratings, time bonuses, a "what Miso did" recap, pond progress map,
  WebAudio plips and chimes, pause/restart, keyboard reticle
  (arrows + Enter), `H` hint, `P` pause, `R` restart, `M` mute, `1`–`5`
  jump between unlocked ponds.
- All art is procedural canvas — koi, lotuses, frogs, turtles, dragonflies,
  snails, reeds and ripples. Zero image files, zero libraries, fully offline.

## Run it

Static and fully offline — no network, no build step:

```sh
python3 -m http.server --directory game
# or just open game/index.html
```

`main.ts` (Node ≥ 22.18) copies `game/` + `screenshots/` to `/output` and
writes the make.fun `dossier.json` via the vendored `vendor/makefun-game.ts`.

## Source layout

| File | Job |
| --- | --- |
| `game/src/pond-palettes-and-levels.js` | The five ponds, their water and difficulty |
| `game/src/draw-koi-and-pondlife.js` | Every creature and plant, drawn procedurally |
| `game/src/scene-seeder-and-differences.js` | Seeded twin layout + Miso's semantic changes |
| `game/src/hunt-state-streaks-hints.js` | Score, streaks, timer, hints, level flow |
| `game/src/render-twin-ponds-and-hud.js` | Twin ponds, HUD, counter, markers, overlays |
| `game/src/magnifier-and-markers.js` | The 1.8× brass magnifier + keyboard reticle |
| `game/src/input-clicks-and-keys.js` | Clicks on either pond + keyboard shortcuts |
| `game/src/chime-sounds.js` | WebAudio plips, chimes and ticks |
| `game/src/main-boot-and-shots.js` | Boot, frame loop, screenshot staging, autopilot |

Entry for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).
MIT licensed.
