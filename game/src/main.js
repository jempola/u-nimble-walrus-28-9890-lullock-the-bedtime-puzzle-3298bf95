// Lullock's loop: title, one slow puzzle, the breathing cue, good night.
// Screens: title → play → breath → end. The light follows the puzzle and
// never jumps; the sound follows the light. With ?shot= in the URL the game
// draws one staged frame instead, for screenshots.

import { VIEW, WHEEL, BLOOM_SECONDS, DIM_EASE } from './config.js';
import { mulberry32 } from './random.js';
import { createWheel, updateWheel, nudgeRing, dragRing, releaseRing, wheelAsleep } from './puzzle.js';
import { createBreath, updateBreath } from './breath.js';
import { createScenery, drawGame } from './render.js';
import { LullabyAudio } from './audio.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shotName = params.get('shot');
const rng = mulberry32(seed);

const scenery = createScenery(rng);
const wheel = createWheel(rng);
const audio = new LullabyAudio();

const state = {
  screen: 'title',
  dim: 0,
  selected: 0,
  breath: null,
  time: 0,
  hint: true,
  hintFade: 1,
  started: false,
};

/** Fit the 1280x720 view into the window, crisp on retina screens. */
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * dpr);
  canvas.height = Math.round(VIEW.height * dpr);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function describe() {
  if (state.screen === 'title') return 'Lullock, a bedtime puzzle. Turn the rings so each dream symbol rests under the moonbeam.';
  if (state.screen === 'play') return `Lullock. ${wheel.settledCount} of 3 dreams settled.`;
  if (state.screen === 'breath') return 'Lullock. Breathe in, breathe out.';
  return 'Lullock. Good night.';
}

function draw() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawGame(ctx, {
    screen: state.screen,
    wheel,
    dim: state.dim,
    selected: state.selected,
    breath: state.breath,
    scenery,
    time: state.time,
    hint: state.hint && state.screen === 'play',
    hintFade: state.hintFade,
  });
  statusLine.textContent = describe();
}

// Screenshot mode: one staged frame, no loop, no sound.
if (shotName) {
  const staged = stageShot(shotName, wheel);
  state.screen = staged.screen;
  state.dim = staged.dim;
  state.hint = staged.hint;
  state.hintFade = staged.hintFade;
  state.breath = staged.breath;
  state.time = 12;
  draw();
  document.title = `Lullock — ${shotName}`;
  window.__lullockShotDone = true;
} else {
  attachInput(canvas, {
    begin() {
      if (state.screen === 'title') {
        state.screen = 'play';
        state.started = true;
      } else if (state.screen === 'end') {
        restart();
      }
      audio.ensure();
    },
    backgroundTap() {
      if (state.screen === 'end') restart();
    },
    selectRing(index) {
      state.selected = index;
    },
    nudgeRing(index, places) {
      if (state.screen !== 'play') return;
      nudgeRing(wheel, index, places);
    },
    dragRing(index, delta, dt) {
      if (state.screen !== 'play') return;
      dragRing(wheel, index, delta, dt);
    },
    releaseRing(index) {
      if (state.screen !== 'play') return;
      releaseRing(wheel, index);
    },
    restart() {
      if (state.screen === 'end' || state.screen === 'breath') restart();
    },
    toggleMute() {
      audio.toggleMute();
    },
  });

  // A small handle for local playtesting (and nothing else): the live state,
// so a test driver can watch the screens change without poking at the canvas.
window.__lullock = { state, wheel };

let last = performance.now();
  function frame(now) {
    const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000));
    last = now;
    state.time += dt;
    if (state.screen === 'play') {
      updateWheel(wheel, dt);
      for (const ring of wheel.rings) {
        if (ring.justSettled) {
          audio.chime(wheel.rings.indexOf(ring));
          state.hintFade = Math.max(0, state.hintFade - 0.5);
        }
      }
      if (wheel.settledCount > 0) state.hintFade = Math.max(0, state.hintFade - dt * 0.25);
      if (wheelAsleep(wheel, BLOOM_SECONDS)) {
        state.screen = 'breath';
        state.breath = createBreath();
      }
    } else if (state.screen === 'breath') {
      updateBreath(state.breath, dt);
      if (state.breath.done) state.screen = 'end';
    }
    // The light follows the puzzle and never jumps: in play it tracks the
    // settled rings, and through the breathing cue it finishes into full night.
    const targetDim = state.screen === 'breath' || state.screen === 'end' ? 1 : wheel.settledCount / 3;
    state.dim += (targetDim - state.dim) * Math.min(1, DIM_EASE * dt);
    audio.setDim(state.dim);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function restart() {
  const fresh = createWheel(mulberry32((Math.random() * 1e9) | 0));
  wheel.rings = fresh.rings;
  wheel.settledCount = 0;
  wheel.bloomTimer = 0;
  state.screen = 'play';
  state.dim = 0;
  state.selected = 0;
  state.breath = null;
  state.hint = true;
  state.hintFade = 1;
}
