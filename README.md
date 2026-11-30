# Lullock — a bedtime puzzle

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/jempola/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/jempola/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable web app for [make.fun](https://make.fun)'s
"Lullock: the bedtime puzzle that dims you to sleep" bounty: one slow
rotating puzzle that gradually dims and quiets, then ends on a short
breathing cue. No score, no timer, no fail state, no fast action — a calm
wind down for an adult who plays to switch off.

## How it plays

Three dream rings turn slowly around a sleeping moon. Each ring must rest
with its dream symbol — star, moon, feather — under the moonbeam at the
top. Turn a ring by dragging it, by choosing it with ↑ ↓ and nudging it
with ← →, or by rolling the mouse wheel over it. A ring that settles glows,
chimes softly, and the sky deepens a little while the music quiets a little.
When all three rings are asleep, the moon is full, and a short breathing cue
— four slow breaths, five seconds in, five seconds out — closes the session.
Press R or click to dream again.

## Open it

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No install, no network: every script, sound and glyph is a file
under `game/` or drawn in code.

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` — the page: one canvas, nothing else.
- `game/src/main.js` — the loop: title → play → breath → good night.
- `game/src/puzzle.js` — the dream wheel: rings, settling, the bloom pause.
- `game/src/breath.js` — the closing breathing cue.
- `game/src/render.js` — everything drawn: sky, stars, wheel, moon, breath.
- `game/src/audio.js` — the lullaby pad and settling chimes, made in code.
- `game/src/input.js` — mouse, touch and keyboard, all of it slow.
- `game/src/shots.js` — the four screenshot scenes (`?shot=start|play|dim|breath`).
- `game/src/config.js` — every number and colour the session tunes by.
- `game/src/random.js` — the seeded random source behind the sky.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` and writes
  `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the app: the start, one ring
  settled, the wheel asleep in deep night, and the breathing cue.
