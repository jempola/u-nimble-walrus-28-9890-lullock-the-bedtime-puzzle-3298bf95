// The closing breathing cue: four slow breaths, five seconds in, five seconds
// out, then quiet. Pure state, no DOM: node can run it.

import { BREATHS, BREATH_IN_SECONDS, BREATH_OUT_SECONDS } from './config.js';

/** A fresh cue: breath 1 of 4, breathing in. */
export function createBreath() {
  return { breath: 1, phase: 'in', t: 0, done: false };
}

/** Advance the cue by dt seconds. */
export function updateBreath(cue, dt) {
  if (cue.done) return;
  cue.t += dt;
  const span = cue.phase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  if (cue.t >= span) {
    cue.t = 0;
    if (cue.phase === 'in') {
      cue.phase = 'out';
    } else if (cue.breath >= BREATHS) {
      cue.done = true;
    } else {
      cue.breath += 1;
      cue.phase = 'in';
    }
  }
}

/** 0..1: how open the breathing circle is right now (eased, never a snap). */
export function breathOpenness(cue) {
  const span = cue.phase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  const raw = Math.max(0, Math.min(1, cue.t / span));
  const eased = raw * raw * (3 - 2 * raw);
  return cue.phase === 'in' ? 0.25 + 0.75 * eased : 1 - 0.75 * eased;
}

/** The words under the circle, paced to the breath. */
export function breathLabel(cue) {
  if (cue.done) return 'good night';
  return cue.phase === 'in' ? 'breathe in…' : 'breathe out…';
}

/** "Breath 2 of 4", for the small dots under the cue. */
export function breathCount(cue) {
  return `breath ${Math.min(cue.breath, BREATHS)} of ${BREATHS}`;
}
