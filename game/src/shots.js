// The four screenshot scenes behind ?shot=start|play|dim|breath. Each one sets
// the real game state to a fixed moment, so the frame is what a short session
// really looks like — the puzzle near its start, one ring settled, the wheel
// asleep in deep night, and the closing breathing cue — and the same seed
// always gives the same frame.

import { wrapAngle } from './puzzle.js';
import { STEP } from './config.js';

/** Set one ring to its settled place, glowing, as if the player just turned it there. */
function settleRing(ring) {
  ring.angle = wrapAngle(-ring.targetIndex * STEP);
  ring.goalAngle = ring.angle;
  ring.settled = true;
  ring.glow = 1;
}

/** Set one ring a fixed number of places away from settled. */
function offsetRing(ring, places) {
  ring.angle = wrapAngle(-ring.targetIndex * STEP + places * STEP);
  ring.goalAngle = ring.angle;
  ring.settled = false;
  ring.glow = 0;
}

/**
 * Stage the named scene on a fresh wheel and return the screen to draw and
 * the dim level to draw it at. Any other name is the start scene.
 */
export function stageShot(name, wheel) {
  if (name === 'play') {
    settleRing(wheel.rings[0]);
    offsetRing(wheel.rings[1], 3);
    offsetRing(wheel.rings[2], -2);
    wheel.settledCount = 1;
    return { screen: 'play', dim: 1 / 3, hint: true, hintFade: 0.9, breath: null };
  }
  if (name === 'dim') {
    for (const ring of wheel.rings) settleRing(ring);
    wheel.settledCount = 3;
    return { screen: 'play', dim: 1, hint: false, hintFade: 0, breath: null };
  }
  if (name === 'breath') {
    for (const ring of wheel.rings) settleRing(ring);
    wheel.settledCount = 3;
    return {
      screen: 'breath',
      dim: 1,
      hint: false,
      hintFade: 0,
      breath: { breath: 2, phase: 'in', t: 3, done: false },
    };
  }
  return { screen: 'title', dim: 0, hint: false, hintFade: 0, breath: null };
}
