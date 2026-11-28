// Turkey Run — keyboard, mouse and touch input.
//
// The game reads actions, not raw keys: jump, duck, dash, pause, confirm and
// restart. A key held down does not repeat an action; every action fires once
// per press, and the loop drains them once per frame.

/** Action names the world understands. */
export const ACTION_JUMP = 'jump';
export const ACTION_DUCK = 'duck';
export const ACTION_DASH = 'dash';
export const ACTION_PAUSE = 'pause';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_RESTART = 'restart';
export const ACTION_MUTE = 'mute';

/** Keys that map to each action. */
const KEY_ACTIONS = {
  ArrowUp: ACTION_JUMP,
  KeyW: ACTION_JUMP,
  Space: ACTION_JUMP,
  ArrowDown: ACTION_DUCK,
  KeyS: ACTION_DUCK,
  ShiftLeft: ACTION_DASH,
  ShiftRight: ACTION_DASH,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  Enter: ACTION_CONFIRM,
  KeyR: ACTION_RESTART,
  KeyM: ACTION_MUTE,
};

/** Create an input reader for one canvas. */
export function createInput(canvas) {
  // Actions pressed since the last drain, in press order.
  const queue = [];
  // Actions currently held down (only duck needs the held state).
  const held = new Set();
  let attached = true;

  function press(action) {
    if (!queue.includes(action)) queue.push(action);
  }

  function onKeyDown(event) {
    const action = KEY_ACTIONS[event.code];
    if (action === undefined) return;
    event.preventDefault();
    if (!event.repeat) {
      press(action);
      held.add(action);
    }
  }

  function onKeyUp(event) {
    const action = KEY_ACTIONS[event.code];
    if (action !== undefined) held.delete(action);
  }

  // A click or tap jumps while playing, and confirms on the title and end
  // screens; the world decides what a confirm means from the screen it is on.
  function onPointerDown(event) {
    event.preventDefault();
    press(ACTION_JUMP);
    press(ACTION_CONFIRM);
    held.add(ACTION_DUCK);
  }

  function onPointerUp() {
    held.delete(ACTION_DUCK);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    /** Take and clear every action pressed since the last drain. */
    drain() {
      return queue.splice(0, queue.length);
    },
    /** True while the named action is held down. */
    isHeld(action) {
      return held.has(action);
    },
    /** Remove the listeners again (used by the screenshot harness). */
    detach() {
      if (!attached) return;
      attached = false;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    },
  };
}
