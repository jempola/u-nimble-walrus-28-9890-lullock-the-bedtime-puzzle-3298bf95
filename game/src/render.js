// Everything Lullock shows: a dusk sky that deepens into night, a field of
// stars that brightens as the light fades, the dream wheel and its sleeping
// moon, and the closing breathing cue. All art is drawn here, in code: no
// image files, no fonts fetched, nothing over the network.

import { VIEW, WHEEL, SKY, INK, INK_DIM, RING_COLOURS, BEAM_COLOUR, MOON_COLOUR, STEP } from './config.js';
import { topSymbolIndex } from './puzzle.js';
import { breathOpenness, breathLabel, breathCount } from './breath.js';

const TAU = Math.PI * 2;

/** Blend two rgb colours by t (0..1). */
export function lerpColour(a, b, t) {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
}

/** The sky's colours at this dim level, so the moon's shadow matches the sky. */
export function skyColours(dim) {
  return {
    top: lerpColour(SKY.topDusk, SKY.topNight, dim),
    bottom: lerpColour(SKY.bottomDusk, SKY.bottomNight, dim),
  };
}

/** A deterministic sky: stars and drifting motes, fixed by the seed. */
export function createScenery(rng) {
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({
      x: rng() * VIEW.width,
      y: rng() * VIEW.height * 0.85,
      r: 0.6 + rng() * 1.4,
      phase: rng() * TAU,
      speed: 0.4 + rng() * 0.9,
    });
  }
  const motes = [];
  for (let i = 0; i < 26; i += 1) {
    motes.push({
      x: rng() * VIEW.width,
      y: rng() * VIEW.height,
      r: 1.5 + rng() * 2.5,
      phase: rng() * TAU,
      speed: 0.08 + rng() * 0.16,
    });
  }
  return { stars, motes };
}

/** One dream symbol, drawn as a small vector glyph. Readable at a glance, even small. */
export function drawSymbol(ctx, name, x, y, r, colour, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(1.5, r * 0.11);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (name === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(r * 0.45, -r * 0.25, r * 0.82, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (name === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
  } else if (name === 'cloud') {
    ctx.beginPath();
    ctx.arc(-r * 0.45, r * 0.15, r * 0.5, 0, TAU);
    ctx.arc(r * 0.05, -r * 0.25, r * 0.62, 0, TAU);
    ctx.arc(r * 0.55, r * 0.15, r * 0.48, 0, TAU);
    ctx.fill();
  } else if (name === 'feather') {
    ctx.rotate(-0.6);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.42, r * 0.95, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = '#10142a';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.lineTo(0, r * 0.9);
    ctx.stroke();
  } else if (name === 'droplet') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.85, r * 0.1, r * 0.62, r * 0.55);
    ctx.quadraticCurveTo(0, r * 1.05, -r * 0.62, r * 0.55);
    ctx.quadraticCurveTo(-r * 0.85, r * 0.1, 0, -r);
    ctx.closePath();
    ctx.fill();
  } else if (name === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.95, -r * 0.1, 0, r);
    ctx.quadraticCurveTo(-r * 0.95, -r * 0.1, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = '#10142a';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.8);
    ctx.lineTo(0, r * 0.8);
    ctx.stroke();
  } else if (name === 'shell') {
    for (let i = -2; i <= 2; i += 1) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.7);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.9);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, r * 0.7, r * 0.28, Math.PI, 0);
    ctx.fill();
  } else if (name === 'bell') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.75, r * 0.45);
    ctx.quadraticCurveTo(-r * 0.8, -r * 0.85, 0, -r * 0.85);
    ctx.quadraticCurveTo(r * 0.8, -r * 0.85, r * 0.75, r * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, r * 0.72, r * 0.22, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The night sky: a gradient that deepens with dim, stars that wake as it darkens. */
function drawSky(ctx, dim, scenery, time) {
  const sky = skyColours(dim);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(1, sky.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (const star of scenery.stars) {
    const twinkle = 0.6 + 0.4 * Math.sin(time * star.speed + star.phase);
    ctx.globalAlpha = (0.12 + 0.78 * dim) * twinkle;
    ctx.fillStyle = '#f4edd8';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TAU);
    ctx.fill();
  }
  for (const mote of scenery.motes) {
    const drift = Math.sin(time * mote.speed + mote.phase) * 18;
    ctx.globalAlpha = 0.1 + 0.08 * Math.sin(time * mote.speed * 2 + mote.phase);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.arc(mote.x + drift, mote.y, mote.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The soft moonbeam that marks the top of the wheel, where symbols must rest. */
function drawBeam(ctx, dim, time) {
  const breathe = 0.75 + 0.25 * Math.sin(time * 0.5);
  const grad = ctx.createLinearGradient(0, 0, 0, WHEEL.y - WHEEL.radii[0] - 30);
  grad.addColorStop(0, 'rgba(245,233,200,0)');
  grad.addColorStop(1, `rgba(245,233,200,${0.22 * breathe * (0.5 + 0.5 * dim)})`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(WHEEL.x - 26, 0);
  ctx.lineTo(WHEEL.x + 26, 0);
  ctx.lineTo(WHEEL.x + 10, WHEEL.y - WHEEL.radii[0] - 30);
  ctx.lineTo(WHEEL.x - 10, WHEEL.y - WHEEL.radii[0] - 30);
  ctx.closePath();
  ctx.fill();
  // The marker: a small crescent pinned to the top of the wheel.
  ctx.globalAlpha = 0.9;
  drawSymbol(ctx, 'moon', WHEEL.x, WHEEL.y - WHEEL.radii[0] - 52, 13, BEAM_COLOUR);
  ctx.globalAlpha = 1;
}

/** The sleeping moon at the wheel's heart, filling as rings settle. */
function drawMoon(ctx, dim, settledCount) {
  const { x, y } = WHEEL;
  const r = 52;
  const sky = skyColours(dim);
  const phase = settledCount / 3;
  // A soft halo that grows as the moon fills.
  const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * (2.1 + phase));
  halo.addColorStop(0, `rgba(242,232,207,${0.16 + 0.14 * phase})`);
  halo.addColorStop(1, 'rgba(242,232,207,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * (2.1 + phase), 0, TAU);
  ctx.fill();
  ctx.fillStyle = MOON_COLOUR;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  // The shadow that carves the crescent: clipped to the moon itself, so it
  // never shows as a stray dark disc on the rings. It slides away as rings
  // settle, from a thin sliver (phase 0) to no shadow at all (phase 1).
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.clip();
  const shadowOffset = 16 + phase * 95;
  ctx.fillStyle = sky.bottom;
  ctx.beginPath();
  ctx.arc(x + shadowOffset, y - 6, r + 1, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** One ring: its band, its eight symbols turning with it, its settled glow. */
function drawRing(ctx, ring, index, dim, selected, time) {
  const radius = WHEEL.radii[index];
  const colour = RING_COLOURS[index];
  // The settled glow: a soft halo around the whole ring.
  if (ring.glow > 0.02) {
    ctx.save();
    ctx.globalAlpha = ring.glow * 0.35;
    ctx.strokeStyle = colour;
    ctx.lineWidth = WHEEL.width + 26;
    ctx.beginPath();
    ctx.arc(WHEEL.x, WHEEL.y, radius, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  // The band itself.
  ctx.save();
  ctx.globalAlpha = selected === index ? 0.34 : 0.2;
  ctx.strokeStyle = colour;
  ctx.lineWidth = WHEEL.width;
  ctx.beginPath();
  ctx.arc(WHEEL.x, WHEEL.y, radius, 0, TAU);
  ctx.stroke();
  ctx.restore();
  // Tick marks between places, so the turn reads as slow steps.
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  for (let k = 0; k < 8; k += 1) {
    const a = (k * STEP + STEP / 2) ;
    const x1 = WHEEL.x + Math.sin(a) * (radius - WHEEL.width / 2 + 4);
    const y1 = WHEEL.y - Math.cos(a) * (radius - WHEEL.width / 2 + 4);
    const x2 = WHEEL.x + Math.sin(a) * (radius + WHEEL.width / 2 - 4);
    const y2 = WHEEL.y - Math.cos(a) * (radius + WHEEL.width / 2 - 4);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
  // The symbols, turning with the ring. Angle 0 is the top (the moonbeam).
  for (let k = 0; k < 8; k += 1) {
    const a = k * STEP + ring.angle;
    const x = WHEEL.x + Math.sin(a) * radius;
    const y = WHEEL.y - Math.cos(a) * radius;
    const isTarget = ring.symbols[k] === ring.target;
    const isTop = topSymbolIndex(ring) === k;
    const alpha = ring.settled && isTop ? 1 : isTarget ? 0.95 : 0.62;
    const size = ring.settled && isTop ? 24 : 20;
    if (ring.settled && isTop) {
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(time * 1.2);
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.arc(x, y, size + 12, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    drawSymbol(ctx, ring.symbols[k], x, y, size, INK, alpha);
  }
}

/** The dream key: which symbol each ring must settle, and which already have. */
function drawKey(ctx, wheel) {
  const labels = ['outer', 'middle', 'inner'];
  const startX = VIEW.width / 2 - 210;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 3; i += 1) {
    const x = startX + i * 210;
    const y = VIEW.height - 42;
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = RING_COLOURS[i];
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, TAU);
    ctx.fill();
    drawSymbol(ctx, wheel.rings[i].target, x + 26, y, 11, INK, 0.95);
    ctx.fillStyle = wheel.rings[i].settled ? '#cfe8c0' : INK_DIM;
    ctx.font = '16px Georgia, serif';
    ctx.fillText(wheel.rings[i].settled ? `${labels[i]} · asleep` : `${labels[i]} seeks`, x + 46, y);
    ctx.globalAlpha = 1;
  }
}

/** Small centred text, Georgia for the calm voice of the game. */
function centreText(ctx, text, y, size, colour, alpha = 1, halo = false) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.font = `${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (halo) {
    ctx.shadowColor = 'rgba(8,11,28,0.95)';
    ctx.shadowBlur = 14;
  }
  ctx.fillText(text, VIEW.width / 2, y);
  ctx.restore();
}

/** The whole frame: sky, wheel, key, and whichever screen sits on top. */
export function drawGame(ctx, view) {
  const { screen, wheel, dim, selected, breath, scenery, time } = view;
  drawSky(ctx, dim, scenery, time);
  drawBeam(ctx, dim, time);
  const faint = screen === 'title' ? 0.55 : 1;
  ctx.save();
  ctx.globalAlpha = faint;
  for (let i = 0; i < 3; i += 1) drawRing(ctx, wheel.rings[i], i, dim, selected, time);
  drawMoon(ctx, dim, wheel.settledCount);
  ctx.restore();
  drawKey(ctx, wheel);

  if (screen === 'title') {
    centreText(ctx, 'Lullock', 108, 88, INK);
    centreText(ctx, 'a bedtime puzzle', 168, 24, INK_DIM);
    const pulse = 0.65 + 0.35 * Math.sin(time * 1.4);
    centreText(ctx, 'click or press any key to begin', VIEW.height - 92, 19, INK, pulse);
    centreText(ctx, 'turn the rings · settle the dreams · breathe', VIEW.height - 66, 15, INK_DIM, 0.8);
  } else if (screen === 'play') {
    if (view.hint) {
      const fade = view.hintFade ?? 1;
      centreText(ctx, 'drag a ring, or choose one with ↑ ↓ and turn it with ← →', 36, 17, INK_DIM, fade);
    }
    if (wheel.settledCount === 3) {
      centreText(ctx, 'the wheel is asleep…', VIEW.height - 72, 20, INK, 0.9);
    }
  } else if (screen === 'breath') {
    const open = breathOpenness(breath);
    const r = 60 + open * 130;
    const glow = ctx.createRadialGradient(WHEEL.x, WHEEL.y, r * 0.3, WHEEL.x, WHEEL.y, r * 1.6);
    glow.addColorStop(0, 'rgba(242,232,207,0.20)');
    glow.addColorStop(1, 'rgba(242,232,207,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(WHEEL.x, WHEEL.y, r * 1.6, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = 'rgba(242,232,207,0.07)';
    ctx.beginPath();
    ctx.arc(WHEEL.x, WHEEL.y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = MOON_COLOUR;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(WHEEL.x, WHEEL.y, r, 0, TAU);
    ctx.stroke();
    ctx.restore();
    centreText(ctx, breathLabel(breath), 96, 26, INK, 1, true);
    centreText(ctx, breathCount(breath), VIEW.height - 72, 16, INK_DIM);
  } else if (screen === 'end') {
    centreText(ctx, 'Good night.', 108, 64, INK);
    centreText(ctx, 'the wheel is asleep, and so are you — nearly.', 168, 21, INK_DIM);
    const pulse = 0.65 + 0.35 * Math.sin(time * 1.4);
    centreText(ctx, 'press R or click to dream again', VIEW.height - 92, 18, INK, pulse);
  }
}
