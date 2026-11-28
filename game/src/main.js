// Turkey Run — boot and the one loop.
//
// The loop reads input every frame, advances the world in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), plays the sounds the world
// queued, and paints what is there. The game moves between four screens:
// title, play, paused and over. ?seed=N fixes the run's pattern, and
// ?shot=start|play|caught|escaped stages one scene for a screenshot instead
// of running the loop.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import {
  ACTION_CONFIRM,
  ACTION_DASH,
  ACTION_DUCK,
  ACTION_JUMP,
  ACTION_MUTE,
  ACTION_PAUSE,
  ACTION_RESTART,
  createInput,
} from './input.js';
import { createAudio } from './audio.js';
import {
  createRenderer,
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a hidden tab is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const sounds = {
  jump: () => audio.jump(),
  pickup: () => audio.pickup(),
  feather: () => audio.feather(),
  hit: () => audio.hit(),
  dash: () => audio.dash(),
  caught: () => audio.caught(),
  escaped: () => audio.escaped(),
  stage: () => audio.pickup(),
};

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function playEvents() {
  for (const event of world.state.events.splice(0)) {
    const play = sounds[event];
    if (play) play();
  }
}

/** Screenshot mode: stage one scene, paint it twice, signal readiness. */
function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world.state.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** The real game loop. */
function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += elapsed;

    // Actions pressed since the last frame, drained once.
    const actions = input.drain();
    if (actions.includes(ACTION_MUTE)) {
      world.state.muted = audio.toggleMute();
    }
    if (actions.includes(ACTION_PAUSE) && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
    } else if (actions.includes(ACTION_PAUSE) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
    }
    if (screen === SCREEN_PAUSED) {
      renderer.draw(world.state, SCREEN_PAUSED, best);
      requestAnimationFrame(frame);
      return;
    }

    while (accumulator >= STEP) {
      accumulator -= STEP;
      const before = world.state.screen;
      world.update(STEP, actions, input.isHeld(ACTION_DUCK));
      actions.length = 0;
      screen = world.state.screen;
      if (before !== screen && screen === SCREEN_OVER) {
        best = Math.max(best, Math.floor(world.state.score));
        saveBest(best);
      }
      if (world.state.screen === SCREEN_TITLE && before === SCREEN_OVER) {
        screen = SCREEN_TITLE;
      }
    }

    playEvents();
    renderer.draw(world.state, screen, best);
    status.textContent =
      screen === SCREEN_PLAY
        ? `Score ${Math.floor(world.state.score)} · ${Math.floor(world.state.distance)} m · ${world.state.lives} lives`
        : '';
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

world.state.best = readBest();
if (shot) runShot(shot);
else runGame();
