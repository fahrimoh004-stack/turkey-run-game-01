// Turkey Run — the world: turkey, farmer, obstacles, stages and scoring.
//
// The turkey runs to the right and the world scrolls left underneath it.
// The farmer trails behind: every stumble lets him close the gap, every clean
// stretch lets the turkey pull away, and when the gap closes the run is over.
// The run crosses three stages — Farmyard, Barn, Kitchen — and ends at the
// forest gate, 1500 metres out, where the turkey escapes for good.

import {
  CAUGHT_GAP,
  CORN_POINTS,
  ESCAPE_DISTANCE,
  FEATHER_POINTS,
  GROUND_HEIGHT,
  LIVES,
  METRES_PER_PIXEL,
  OBSTACLES,
  STAGES,
  START_GAP,
  TURKEY_X,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';

/** Event names the loop listens for, to play sounds and flash feedback. */
export const EVENT_JUMP = 'jump';
export const EVENT_PICKUP = 'pickup';
export const EVENT_FEATHER = 'feather';
export const EVENT_HIT = 'hit';
export const EVENT_DASH = 'dash';
export const EVENT_CAUGHT = 'caught';
export const EVENT_ESCAPED = 'escaped';
export const EVENT_STAGE = 'stage';

/** Ground line, in pixels from the top of the canvas. */
export const GROUND_Y = VIEW_HEIGHT - GROUND_HEIGHT;

/** The turkey's body, in pixels. */
const TURKEY_WIDTH = 64;
const TURKEY_HEIGHT = 56;
const DUCK_HEIGHT = 34;

/** How hard the turkey jumps, and how fast it falls back down. */
const JUMP_SPEED = 1150;
const GRAVITY = 2300;

/** Base scroll speed, in pixels per second, and how much it grows per metre. */
const BASE_SPEED = 300;
const SPEED_PER_METRE = 0.09;
const MAX_SPEED = 620;

/** How far the farmer closes the gap on a stumble, in pixels. */
const STUMBLE_CLOSE = 120;
/** How far the turkey pulls away per second of clean running. */
const RECOVER_RATE = 26;

/** A dash bursts forward for this long, and needs this long to recharge. */
const DASH_TIME = 0.55;
const DASH_COOLDOWN = 2.5;

/** Seconds of mercy after a hit, during which the turkey cannot be hit again. */
const MERCY_TIME = 1.4;

/** Minimum and maximum gap, in pixels, between spawned obstacle groups. */
const SPAWN_MIN = 340;
const SPAWN_MAX = 560;

/** Create a fresh world from a seeded generator. */
export function createWorld(random) {
  const state = {
    screen: 'title',
    score: 0,
    distance: 0,
    lives: LIVES,
    speed: BASE_SPEED,
    gap: START_GAP,
    stageIndex: 0,
    time: 0,
    turkey: {
      y: GROUND_Y - TURKEY_HEIGHT,
      vy: 0,
      ducking: false,
      dashing: 0,
      dashCooldown: 0,
      mercy: 0,
      flap: 0,
    },
    obstacles: [],
    pickups: [],
    clouds: [],
    decor: [],
    spawnIn: 420,
    events: [],
    flash: 0,
    best: 0,
    muted: false,
    cause: '',
  };

  // A few clouds and fence posts so the title screen is not an empty field.
  for (let i = 0; i < 6; i += 1) {
    state.clouds.push({ x: random.int(0, VIEW_WIDTH), y: random.int(40, 180), s: random.int(50, 110) });
  }
  for (let i = 0; i < 10; i += 1) {
    state.decor.push({ x: i * 150 + 40, kind: random.pick(['fence', 'pumpkin', 'tree']) });
  }

  function stageFor(distance) {
    let index = 0;
    STAGES.forEach((stage, i) => {
      if (distance >= stage.from) index = i;
    });
    return index;
  }

  function emit(event) {
    state.events.push(event);
  }

  /** Pick the next obstacle group for the current stage and distance. */
  function spawnGroup() {
    const x = VIEW_WIDTH + 80;
    const roll = random.next();
    const kitchen = state.stageIndex >= 2;
    if (roll < 0.22) {
      spawnObstacle('bale', x);
      if (random.next() < 0.4) spawnObstacle('bale', x + 130);
    } else if (roll < 0.42) {
      spawnObstacle('fence', x);
      if (random.next() < 0.35) spawnPickup(x + 90, GROUND_Y - 120);
    } else if (roll < 0.58) {
      spawnObstacle('knife', x);
      if (kitchen && random.next() < 0.5) spawnObstacle('knife', x + 170);
    } else if (roll < 0.74) {
      spawnObstacle('oven', x);
      spawnPickup(x + 40, GROUND_Y - 190);
    } else if (roll < 0.88) {
      spawnObstacle('puddle', x);
      spawnPickup(x + 60, GROUND_Y - 110);
    } else {
      // A corn trail: a breather with something to grab.
      for (let i = 0; i < 4; i += 1) spawnPickup(x + i * 60, GROUND_Y - 100);
    }
    if (random.next() < 0.12) spawnPickup(x + random.int(0, 200), GROUND_Y - 170, 'feather');
    state.spawnIn = random.int(SPAWN_MIN, SPAWN_MAX);
  }

  function spawnObstacle(kind, x) {
    const spec = OBSTACLES[kind];
    state.obstacles.push({ kind, x, w: spec.width, h: spec.height, passed: false });
  }

  function spawnPickup(x, y, kind = 'corn') {
    state.pickups.push({ x, y, kind, taken: false, bob: random.next() * Math.PI * 2 });
  }

  /** The turkey's collision box right now (shorter while ducking). */
  function turkeyBox() {
    const height = state.turkey.ducking ? DUCK_HEIGHT : TURKEY_HEIGHT;
    return {
      x: TURKEY_X,
      y: state.turkey.y + (TURKEY_HEIGHT - height),
      w: TURKEY_WIDTH,
      h: height,
    };
  }

  /** Does the turkey overlap this obstacle? Knives only hurt a standing bird.
   *  Hitboxes are inset a little on both sides, so a jump that looks clear
   *  is clear: a narrow escape should feel fair, not cheap. */
  function hitsObstacle(ob) {
    const t = turkeyBox();
    const top = GROUND_Y - ob.h;
    const left = ob.x + 16;
    const right = ob.x + ob.w - 16;
    if (ob.kind === 'knife') {
      // A knife flies at head height: ducking under it is safe.
      if (state.turkey.ducking) return false;
      return t.x + t.w - 12 > left && t.x + 12 < right && t.y < top + ob.h && t.y + t.h > top + 8;
    }
    return t.x + t.w - 12 > left && t.x + 12 < right && t.y + t.h > top + 6;
  }

  function stumble() {
    state.lives -= 1;
    state.gap -= STUMBLE_CLOSE;
    state.turkey.mercy = MERCY_TIME;
    state.flash = 0.35;
    emit(EVENT_HIT);
    if (state.lives <= 0 || state.gap <= CAUGHT_GAP) {
      state.screen = 'over';
      state.cause = 'caught';
      emit(EVENT_CAUGHT);
    }
  }

  /** Advance the world by dt seconds. Returns nothing; events queue up. */
  function update(dt, actions, duckHeld) {
    state.time += dt;
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);

    if (state.screen === 'title') {
      for (const cloud of state.clouds) {
        cloud.x -= 12 * dt;
        if (cloud.x < -140) cloud.x = VIEW_WIDTH + 60;
      }
      if (actions.includes('confirm') || actions.includes('jump')) {
        state.screen = 'play';
        state.turkey.y = GROUND_Y - TURKEY_HEIGHT;
      }
      return;
    }

    if (state.screen === 'over') {
      if (actions.includes('restart') || actions.includes('confirm') || actions.includes('jump')) {
        reset();
      }
      return;
    }

    if (state.screen !== 'play') return;

    const turkey = state.turkey;
    const onGround = turkey.y >= GROUND_Y - TURKEY_HEIGHT;

    // Jump, duck and dash.
    if (actions.includes('jump') && onGround) {
      turkey.vy = -JUMP_SPEED;
      turkey.ducking = false;
      emit(EVENT_JUMP);
    }
    turkey.ducking = duckHeld && onGround;
    if (actions.includes('dash') && turkey.dashCooldown <= 0 && turkey.dashing <= 0) {
      turkey.dashing = DASH_TIME;
      turkey.dashCooldown = DASH_COOLDOWN;
      emit(EVENT_DASH);
    }
    if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;

    // Gravity and landing.
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y - TURKEY_HEIGHT) {
      turkey.y = GROUND_Y - TURKEY_HEIGHT;
      turkey.vy = 0;
    }
    if (!onGround && turkey.vy < 0) turkey.flap += dt;

    // Speed grows with distance; a dash doubles it briefly.
    const target = Math.min(MAX_SPEED, BASE_SPEED + state.distance * SPEED_PER_METRE);
    state.speed = turkey.dashing > 0 ? target * 1.9 : target;
    if (turkey.dashing > 0) turkey.dashing -= dt;

    const dx = state.speed * dt;
    state.distance += dx * METRES_PER_PIXEL;
    state.score += dx * METRES_PER_PIXEL * 1;

    // The farmer: stumbles pull him closer, clean running pulls away.
    if (turkey.mercy > 0) {
      turkey.mercy -= dt;
    } else {
      state.gap = Math.min(START_GAP + 120, state.gap + RECOVER_RATE * dt);
    }
    if (state.gap <= CAUGHT_GAP) {
      state.screen = 'over';
      state.cause = 'caught';
      emit(EVENT_CAUGHT);
      return;
    }

    // Stages: the scenery and the danger change as the run goes on.
    const nextStage = stageFor(state.distance);
    if (nextStage !== state.stageIndex) {
      state.stageIndex = nextStage;
      emit(EVENT_STAGE);
    }

    // Spawn and scroll obstacles and pickups.
    state.spawnIn -= dx;
    if (state.spawnIn <= 0) spawnGroup();
    for (const ob of state.obstacles) ob.x -= dx;
    for (const pk of state.pickups) {
      pk.x -= dx;
      pk.bob += dt * 4;
    }
    for (const cloud of state.clouds) {
      cloud.x -= dx * 0.25;
      if (cloud.x < -140) {
        cloud.x = VIEW_WIDTH + 60;
        cloud.y = random.int(40, 180);
      }
    }
    for (const d of state.decor) {
      d.x -= dx;
      if (d.x < -80) {
        d.x = VIEW_WIDTH + random.int(20, 120);
        d.kind = random.pick(['fence', 'pumpkin', 'tree']);
      }
    }
    state.obstacles = state.obstacles.filter((ob) => ob.x + ob.w > -40);
    state.pickups = state.pickups.filter((pk) => pk.x > -40);

    // Collisions: an obstacle costs a life, a pickup pays.
    if (turkey.mercy <= 0) {
      for (const ob of state.obstacles) {
        if (!ob.passed && hitsObstacle(ob)) {
          ob.passed = true;
          stumble();
          if (state.screen !== 'play') return;
          break;
        }
      }
    }
    const box = turkeyBox();
    for (const pk of state.pickups) {
      if (!pk.taken && Math.abs(pk.x - (box.x + box.w / 2)) < 44 && Math.abs(pk.y - (box.y + box.h / 2)) < 48) {
        pk.taken = true;
        if (pk.kind === 'feather') {
          state.score += FEATHER_POINTS;
          if (state.lives < LIVES) state.lives += 1;
          emit(EVENT_FEATHER);
        } else {
          state.score += CORN_POINTS;
          emit(EVENT_PICKUP);
        }
      }
    }
    state.pickups = state.pickups.filter((pk) => !pk.taken);

    // The forest gate: far enough, and the turkey is free.
    if (state.distance >= ESCAPE_DISTANCE) {
      state.screen = 'over';
      state.cause = 'escaped';
      state.score += 500;
      emit(EVENT_ESCAPED);
    }
  }

  /** Back to the title screen with a fresh run. */
  function reset() {
    const best = Math.max(state.best, Math.floor(state.score));
    const muted = state.muted;
    const fresh = createWorld(random).state;
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh);
    state.best = best;
    state.muted = muted;
    state.screen = 'title';
  }

  return {
    state,
    update,
    reset,
    stage() {
      return STAGES[state.stageIndex];
    },
    /** True while the turkey is on the title screen. */
    get onTitle() {
      return state.screen === 'title';
    },
  };
}
