// One place for every number and colour Lullock tunes by, so the feel of the
// session (slow turns, a long dim, slow breaths) is a decision, not an accident.

// The canvas the game draws in, whatever window it sits in.
export const VIEW = { width: 1280, height: 720 };
export const WHEEL = { x: 640, y: 360, radii: [248, 184, 120], width: 56 };

// The puzzle: three rings, eight places each, one dream symbol to settle per ring.
export const RING_COUNT = 3;
export const SLOTS = 8;
export const STEP = (Math.PI * 2) / SLOTS;
export const SYMBOLS = ['moon', 'star', 'cloud', 'feather', 'droplet', 'leaf', 'shell', 'bell'];
// The symbol each ring must rest under the moonbeam, outer ring first.
export const TARGETS = ['star', 'moon', 'feather'];
// How fast a ring may turn, radians a second: slow on purpose, never a spin.
export const MAX_TURN_SPEED = 0.9;
// How quickly a nudged ring eases onto its next place (per second).
export const SNAP_EASE = 3.2;
// How quickly the light follows the puzzle (per second): a slow fade, never a jump.
export const DIM_EASE = 0.45;
// Seconds of stillness after the last ring settles before the breathing cue.
export const BLOOM_SECONDS = 2.2;

// The breathing cue: four slow breaths, five seconds in, five seconds out.
export const BREATHS = 4;
export const BREATH_IN_SECONDS = 5;
export const BREATH_OUT_SECONDS = 5;

// Colours, from dusk (dim 0) to deep night (dim 1). Low contrast on purpose:
// nothing bright enough to wake a tired eye, and readable all the way down.
export const SKY = {
  topDusk: [52, 62, 105],
  bottomDusk: [88, 74, 112],
  topNight: [10, 14, 36],
  bottomNight: [20, 27, 54],
};
export const INK = '#ece5d3';
export const INK_DIM = '#b9b2a0';
export const RING_COLOURS = ['#93a9d6', '#c2a3d4', '#d6c49a'];
export const BEAM_COLOUR = '#f5e9c8';
export const MOON_COLOUR = '#f2e8cf';
