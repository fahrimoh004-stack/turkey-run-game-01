// Turkey Run — screenshot staging.
//
// ?shot=start|play|caught|escaped (with &seed=N) paints one chosen scene and
// sets window.__shotReady, so the screenshot harness can capture the title
// screen, a run in play, and both end screens without playing the game by
// hand. Every scene is a render of the real game code, with the world set up
// the way a real run would reach it.

import { ESCAPE_DISTANCE } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Build a world state that looks like the named scene, then paint it. */
export function stageShot(name, world) {
  const state = world.state;
  if (name === 'start') {
    state.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE, best: state.best };
  }
  if (name === 'play') {
    // A mid-run moment in the kitchen stage: ovens, a knife, corn and the
    // farmer closing in, so the shot shows the game at its most complete.
    state.screen = SCREEN_PLAY;
    state.distance = 1050;
    state.stageIndex = 2;
    state.score = 2840;
    state.lives = 2;
    state.gap = 150;
    state.turkey.y = 560;
    state.turkey.flap = 0.4;
    state.obstacles = [
      { kind: 'oven', x: 640, w: 96, h: 118, passed: false },
      { kind: 'knife', x: 820, w: 84, h: 30, passed: false },
      { kind: 'bale', x: 1020, w: 72, h: 64, passed: false },
    ];
    state.pickups = [
      { kind: 'corn', x: 560, y: 480, taken: false, bob: 0.6 },
      { kind: 'corn', x: 730, y: 470, taken: false, bob: 1.4 },
      { kind: 'feather', x: 930, y: 420, taken: false, bob: 2.2 },
    ];
    return { screen: SCREEN_PLAY, best: state.best };
  }
  if (name === 'caught') {
    state.screen = SCREEN_OVER;
    state.cause = 'caught';
    state.distance = 612;
    state.score = 1530;
    state.lives = 0;
    state.gap = 46;
    return { screen: SCREEN_OVER, best: state.best };
  }
  // escaped
  state.screen = SCREEN_OVER;
  state.cause = 'escaped';
  state.distance = ESCAPE_DISTANCE;
  state.score = 4210;
  state.lives = 2;
  state.gap = 260;
  return { screen: SCREEN_OVER, best: state.best };
}
