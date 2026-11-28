// Turkey Run: Escape Thanksgiving — tuning numbers and shared constants.
//
// One job only: every number the game balances on lives here, so the world
// and the renderer can agree on sizes, speeds and distances without magic
// literals scattered through the code.

/** Canvas size in CSS pixels; the game scales to the window from this. */
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

/** Height of the ground strip the turkey runs on. */
export const GROUND_HEIGHT = 96;

/** Fixed simulation step, in seconds; the loop runs several per slow frame. */
export const STEP = 1 / 60;

/** The turkey's x position on screen; the world scrolls past it. */
export const TURKEY_X = 300;

/** How far the turkey starts ahead of the farmer, in pixels. */
export const START_GAP = 260;

/** The farmer catches the turkey once the gap shrinks to this many pixels. */
export const CAUGHT_GAP = 46;

/** Lives the turkey starts with. */
export const LIVES = 3;

/** Distance, in metres, the turkey must cover to reach the forest and escape. */
export const ESCAPE_DISTANCE = 1500;

/** Points for one ear of corn, and for a golden feather. */
export const CORN_POINTS = 25;
export const FEATHER_POINTS = 100;

/** Metres the turkey covers per pixel of scrolling. */
export const METRES_PER_PIXEL = 0.02;

/** Key for the best score kept in localStorage. */
export const BEST_KEY = 'turkey-run-best';

/** The three stages of the run: where each begins, in metres, and its name. */
export const STAGES = [
  { from: 0, name: 'Farmyard', sky: ['#ffd98a', '#ffb347'], ground: '#8a5a2b' },
  { from: 450, name: 'The Barn', sky: ['#ff9a5c', '#c65d7b'], ground: '#6b4423' },
  { from: 950, name: 'The Kitchen', sky: ['#5b4a8a', '#2b2350'], ground: '#3a2f4d' },
];

/** Obstacle kinds, with the height they occupy above the ground in pixels. */
export const OBSTACLES = {
  bale: { height: 64, width: 72, jump: true },
  fence: { height: 56, width: 26, jump: true },
  oven: { height: 100, width: 96, jump: true },
  knife: { height: 30, width: 84, duck: true },
  puddle: { height: 10, width: 120, jump: false },
};
