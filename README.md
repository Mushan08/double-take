# Double Take — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mushan08/double-take/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mushan08/double-take/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game with eight hand-drawn SVG scenes (Quay at Sunrise,
Pine Camp, Morning Market, Reef Tank, Snowy Village, Desert Oasis, Autumn
Orchard, City Rooftops) — 72 differences in all. Each scene hides 9
differences across three difficulty ranks — Easy plays 5, Medium 7, Hard
all 9. Differences mix color swaps, vanished props, count changes, size
changes and small shifts, so the hunt stays fresh scene after scene.

Features: click-to-mark on either panel, streak bonus scoring, a 3-second
penalty for wrong clicks, 3 hints per round, a zoom lens, Blink compare
(the right picture flickers against the original so changes pulse), a
keyboard ring (arrows + Enter, H hint, Z zoom, B blink), synthesized
WebAudio sounds, a draining timer bar that pulses under pressure, a live
list naming everything found so far, an overall progress tracker and
per-scene best scores and stars kept between visits, and a star-rated
finish card with accuracy, time used, best streak and everything you
spotted.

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
