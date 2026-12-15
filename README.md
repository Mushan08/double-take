# Double Take — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mushan08/double-take/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mushan08/double-take/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game with four hand-drawn SVG scenes (Quay at Sunrise,
Pine Camp, Morning Market, Reef Tank). Each scene hides 9 differences across
three difficulty ranks — Easy plays 5, Medium 7, Hard all 9.

Features: click-to-mark on either panel, streak bonus scoring, a 3-second
penalty for wrong clicks, 3 hints per round, a zoom lens, a keyboard ring
(arrows + Enter), synthesized WebAudio sounds, a draining timer bar and a
star-rated finish card that names everything you spotted.

## Difficulties

- Easy — 5 differences, 150 seconds
- Medium — 7 differences, 120 seconds
- Hard — 9 differences, 100 seconds

Wrong clicks cost 3 seconds; hints cost 50 points; leftover time converts
to score at 2 points per second. Three stars need at most one miss and no
hints (or a fast finish with at most two misses).

## Play

Serve the `game/` folder with any static file server and open `index.html`,
or open `game/index.html` directly in a desktop browser. No network needed.

## Structure

- `game/js/scene-data.js` — scenes, spots and difficulty table
- `game/js/picture.js` — SVG panel, marker and cursor rendering
- `game/js/session.js` — scoring, hints, penalties and stars (pure logic)
- `game/js/clock.js` — countdown clock and time formatting
- `game/js/tones.js` — synthesized WebAudio sounds
- `game/js/pointer.js` — click coordinates and the keyboard ring
- `game/js/hud.js` — counters, timer bar, cards and finish screen
- `game/js/app.js` — wiring: panels, controls, zoom lens, test hook
- `main.ts` — hand-in program that writes `dossier.json`
