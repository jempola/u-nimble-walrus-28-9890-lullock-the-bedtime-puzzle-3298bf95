// The dream wheel: three slow rings around a sleeping moon. Each ring carries
// eight gentle symbols; the player turns a ring until its dream symbol rests
// under the moonbeam at the top. A ring that settles glows and chimes; all
// three settled, the wheel is asleep and the breathing cue begins.
// No score, no timer, no fail state: turning a settled ring away just
// un-settles it, and the light eases back. Pure logic, no DOM: node can run it.

import { RING_COUNT, SLOTS, STEP, SYMBOLS, TARGETS, MAX_TURN_SPEED, SNAP_EASE } from './config.js';
import { intRange } from './random.js';

const TAU = Math.PI * 2;

/** Wrap an angle into [0, TAU). */
export function wrapAngle(angle) {
  return ((angle % TAU) + TAU) % TAU;
}

/** The nearest whole step (multiple of STEP) to an angle. */
export function snapAngle(angle) {
  return Math.round(angle / STEP) * STEP;
}

/** Make a fresh wheel. Each ring starts a few places away from settled, never on it. */
export function createWheel(rng) {
  const rings = [];
  for (let i = 0; i < RING_COUNT; i += 1) {
    const target = TARGETS[i];
    const targetIndex = SYMBOLS.indexOf(target);
    // Start 2 to 5 steps away from the settled place, in either direction.
    let away = intRange(rng, 2, 6);
    if (rng() < 0.5) away = -away;
    const angle = wrapAngle(-targetIndex * STEP + away * STEP);
    rings.push({
      symbols: SYMBOLS.slice(),
      target,
      targetIndex,
      angle,
      goalAngle: angle,
      settled: false,
      glow: 0,
    });
  }
  return { rings, settledCount: 0, bloomTimer: 0 };
}

/** The symbol index resting under the moonbeam (top) for a ring right now. */
export function topSymbolIndex(ring) {
  const turned = wrapAngle(ring.angle);
  return Math.round(wrapAngle(-turned) / STEP) % SLOTS;
}

/** True when the ring's dream symbol is under the moonbeam and the ring is still. */
export function ringIsSettled(ring) {
  return topSymbolIndex(ring) === ring.targetIndex && Math.abs(wrapAngle(ring.goalAngle - ring.angle)) < 0.001;
}

/** Nudge a ring by whole places. The turn itself is animated by update(). */
export function nudgeRing(wheel, index, places) {
  const ring = wheel.rings[index];
  ring.goalAngle = wrapAngle(ring.goalAngle + places * STEP);
  ring.settled = false;
}

/** Drag a ring by a raw angle delta, capped so a flick can never spin it. */
export function dragRing(wheel, index, delta, dt) {
  const ring = wheel.rings[index];
  const capped = Math.max(-MAX_TURN_SPEED * dt, Math.min(MAX_TURN_SPEED * dt, delta));
  ring.angle = wrapAngle(ring.angle + capped);
  ring.goalAngle = ring.angle;
  ring.settled = false;
}

/** Let a released ring ease onto its nearest place. */
export function releaseRing(wheel, index) {
  const ring = wheel.rings[index];
  ring.goalAngle = wrapAngle(snapAngle(ring.angle));
}

/** Ease every ring toward its goal and refresh which rings have settled. */
export function updateWheel(wheel, dt) {
  for (const ring of wheel.rings) {
    const diff = wrapAngle(ring.goalAngle - ring.angle);
    const signed = diff > Math.PI ? diff - TAU : diff;
    ring.angle = wrapAngle(ring.angle + signed * Math.min(1, SNAP_EASE * dt));
    // Close enough that the eye cannot tell: land exactly, so the ring can settle.
    if (Math.abs(signed) < 0.01) ring.angle = ring.goalAngle;
    const wasSettled = ring.settled;
    ring.settled = ringIsSettled(ring);
    // A ring that just settled flashes its glow up; one turned away fades it out.
    ring.glow = Math.max(0, Math.min(1, ring.glow + (ring.settled ? dt * 1.4 : -dt * 0.8)));
    if (ring.settled && !wasSettled) ring.justSettled = true;
    else ring.justSettled = false;
  }
  const settled = wheel.rings.filter((ring) => ring.settled).length;
  wheel.settledCount = settled;
  if (settled === RING_COUNT) wheel.bloomTimer += dt;
  else wheel.bloomTimer = 0;
}

/** True once every ring is settled and the bloom pause has run out. */
export function wheelAsleep(wheel, bloomSeconds) {
  return wheel.settledCount === RING_COUNT && wheel.bloomTimer >= bloomSeconds;
}

/** Which ring, if any, sits under a point at this distance from the wheel centre. */
export function ringAtRadius(distance, radii, width) {
  for (let i = 0; i < radii.length; i += 1) {
    if (Math.abs(distance - radii[i]) <= width / 2 + 14) return i;
  }
  return -1;
}
