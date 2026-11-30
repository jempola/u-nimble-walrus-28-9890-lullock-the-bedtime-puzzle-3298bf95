// Mouse, touch and keyboard, all of it slow: drag a ring to turn it, nudge
// it with the arrow keys, or roll the wheel over it. Nothing here can rush
// the game: a drag is capped to the same gentle turn speed as a key press.

import { WHEEL } from './config.js';
import { ringAtRadius } from './puzzle.js';

const TAU = Math.PI * 2;

/** Wrap an angle difference into (-PI, PI]. */
function wrapDelta(angle) {
  let d = angle % TAU;
  if (d > Math.PI) d -= TAU;
  if (d <= -Math.PI) d += TAU;
  return d;
}

/**
 * Wire the canvas up. `handlers` is what the game does about each gesture:
 * begin, restart, selectRing, nudgeRing, dragRing, releaseRing, toggleMute.
 * Returns a function that removes the listeners.
 */
export function attachInput(canvas, handlers) {
  let drag = null; // { ring, lastAngle, lastTime, moved }
  let selected = 0;

  function pointAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const dx = x - WHEEL.x * (canvas.width / 1280);
    const dy = y - WHEEL.y * (canvas.height / 720);
    return { angle: Math.atan2(dx, -dy), distance: Math.hypot(dx, dy) / (canvas.width / 1280) };
  }

  function onPointerDown(event) {
    event.preventDefault();
    handlers.begin();
    const { angle, distance } = pointAngle(event);
    const ring = ringAtRadius(distance, WHEEL.radii, WHEEL.width);
    if (ring >= 0) {
      selected = ring;
      handlers.selectRing(ring);
      drag = { ring, lastAngle: angle, lastTime: event.timeStamp, moved: 0 };
      canvas.setPointerCapture?.(event.pointerId);
    } else {
      handlers.backgroundTap();
    }
  }

  function onPointerMove(event) {
    if (!drag) return;
    const { angle } = pointAngle(event);
    const dt = Math.max(0.005, Math.min(0.05, (event.timeStamp - drag.lastTime) / 1000));
    const delta = wrapDelta(angle - drag.lastAngle);
    drag.moved += Math.abs(delta);
    drag.lastAngle = angle;
    drag.lastTime = event.timeStamp;
    handlers.dragRing(drag.ring, delta, dt);
  }

  function onPointerUp() {
    if (!drag) return;
    const wasDrag = drag.moved > 0.06;
    const ring = drag.ring;
    drag = null;
    if (wasDrag) handlers.releaseRing(ring);
  }

  function onWheel(event) {
    event.preventDefault();
    handlers.begin();
    handlers.nudgeRing(selected, event.deltaY > 0 ? 1 : -1);
  }

  function onKeyDown(event) {
    if (event.repeat && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      // Held keys still turn one slow step at a time: the key repeat is the pace.
    }
    if (event.key === 'ArrowLeft') {
      handlers.begin();
      handlers.nudgeRing(selected, -1);
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      handlers.begin();
      handlers.nudgeRing(selected, 1);
      event.preventDefault();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      selected = (selected + (event.key === 'ArrowUp' ? 2 : 1)) % 3;
      handlers.selectRing(selected);
      event.preventDefault();
    } else if (event.key === 'Enter' || event.key === ' ') {
      handlers.begin();
      event.preventDefault();
    } else if (event.key === 'r' || event.key === 'R') {
      handlers.restart();
    } else if (event.key === 'm' || event.key === 'M') {
      handlers.toggleMute();
    } else if (event.key.length === 1) {
      handlers.begin();
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);

  return () => {
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', onKeyDown);
  };
}
