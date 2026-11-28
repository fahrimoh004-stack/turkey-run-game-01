// Turkey Run — the renderer: everything the player sees.
//
// Canvas 2D, drawn with plain shapes: an autumn farm that darkens into the
// kitchen as the run goes on, a plump turkey with a fanned tail, the farmer
// closing in from behind with his pitchfork, and a HUD that always shows
// score, distance, lives and the stage. Title, pause and end screens are
// painted by the same code the game loop uses, so a screenshot of any screen
// is a render of the real game.

import { GROUND_HEIGHT, STAGES, TURKEY_X, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { GROUND_Y } from './world.js';

/** Screen names the loop passes in. */
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** Create a renderer for one canvas. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;

  function sky(stage) {
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, stage.sky[0]);
    grad.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
  }

  function sunOrMoon(stageIndex) {
    if (stageIndex >= 2) {
      // Kitchen night: a pale moon.
      ctx.fillStyle = '#f4ead5';
      ctx.beginPath();
      ctx.arc(1120, 90, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9cba8';
      ctx.beginPath();
      ctx.arc(1106, 80, 9, 0, Math.PI * 2);
      ctx.arc(1132, 102, 7, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1120, 90, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffdf6b';
    ctx.lineWidth = 6;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(1120 + Math.cos(a) * 56, 90 + Math.sin(a) * 56);
      ctx.lineTo(1120 + Math.cos(a) * 72, 90 + Math.sin(a) * 72);
      ctx.stroke();
    }
  }

  function clouds(list) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const c of list) {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.s, c.s * 0.38, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + c.s * 0.5, c.y + 6, c.s * 0.6, c.s * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function ground(stage) {
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, GROUND_HEIGHT);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 8);
    // Grass tufts or kitchen tiles, depending on the stage.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 30; x < VIEW_WIDTH; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 30);
      ctx.lineTo(x + 8, GROUND_Y + 18);
      ctx.moveTo(x + 16, GROUND_Y + 30);
      ctx.lineTo(x + 8, GROUND_Y + 18);
      ctx.stroke();
    }
  }

  function decorItem(d) {
    const y = GROUND_Y;
    if (d.kind === 'fence') {
      ctx.strokeStyle = '#7a4a21';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(d.x - 26, y - 34);
      ctx.lineTo(d.x + 26, y - 34);
      ctx.moveTo(d.x - 26, y - 16);
      ctx.lineTo(d.x + 26, y - 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(d.x - 20, y);
      ctx.lineTo(d.x - 20, y - 44);
      ctx.moveTo(d.x + 20, y);
      ctx.lineTo(d.x + 20, y - 44);
      ctx.stroke();
    } else if (d.kind === 'pumpkin') {
      ctx.fillStyle = '#e8722a';
      ctx.beginPath();
      ctx.ellipse(d.x, y - 16, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85c1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(d.x, y - 30);
      ctx.lineTo(d.x + 4, y - 40);
      ctx.stroke();
    } else {
      // A bare autumn tree.
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(d.x, y);
      ctx.lineTo(d.x, y - 70);
      ctx.moveTo(d.x, y - 46);
      ctx.lineTo(d.x - 22, y - 78);
      ctx.moveTo(d.x, y - 56);
      ctx.lineTo(d.x + 20, y - 86);
      ctx.stroke();
      ctx.fillStyle = '#d97b2f';
      ctx.beginPath();
      ctx.arc(d.x - 22, y - 80, 10, 0, Math.PI * 2);
      ctx.arc(d.x + 20, y - 88, 10, 0, Math.PI * 2);
      ctx.arc(d.x, y - 96, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** The turkey, drawn facing right, with a fanned tail and flapping wings. */
  function turkey(x, y, opts) {
    const { ducking, flap, mercy, time } = opts;
    const h = ducking ? 34 : 56;
    const blink = mercy > 0 && Math.floor(time * 12) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    // Tail feathers, fanned.
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(x + 8, y + h - 18);
      ctx.rotate(i * 0.42);
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c98a3f';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(x + 8, y + h - 18);
      ctx.rotate(i * 0.42);
      ctx.beginPath();
      ctx.ellipse(0, -30, 4, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#a06830';
    ctx.beginPath();
    ctx.ellipse(x + 32, y + h - 20, 32, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, mid-flap.
    const wingLift = ducking ? 0 : Math.sin(flap * 18) * 8;
    ctx.fillStyle = '#7d4f22';
    ctx.beginPath();
    ctx.ellipse(x + 28, y + h - 22 - wingLift, 20, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Head and neck.
    ctx.fillStyle = '#a06830';
    ctx.beginPath();
    ctx.ellipse(x + 56, y + 12, 13, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Beak and wattle.
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(x + 66, y + 8);
    ctx.lineTo(x + 80, y + 13);
    ctx.lineTo(x + 66, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d43d2a';
    ctx.beginPath();
    ctx.ellipse(x + 62, y + 26, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(x + 59, y + 8, 3, 0, Math.PI * 2);
    ctx.fill();
    // Legs, running.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 4;
    const run = Math.sin(time * 16) * 10;
    ctx.beginPath();
    ctx.moveTo(x + 22, y + h - 4);
    ctx.lineTo(x + 22 + run, GROUND_Y + 2);
    ctx.moveTo(x + 42, y + h - 4);
    ctx.lineTo(x + 42 - run, GROUND_Y + 2);
    ctx.stroke();
    ctx.restore();
  }

  /** The farmer, pitchfork in hand, running after the turkey. */
  function farmer(x, y, time) {
    const run = Math.sin(time * 14) * 9;
    // Legs.
    ctx.strokeStyle = '#3b4a6b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 62);
    ctx.lineTo(x + 18 + run, y + 92);
    ctx.moveTo(x + 34, y + 62);
    ctx.lineTo(x + 34 - run, y + 92);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = '#d94f30';
    ctx.fillRect(x + 8, y + 26, 36, 38);
    ctx.fillStyle = '#3b4a6b';
    ctx.fillRect(x + 8, y + 48, 36, 18);
    // Head and straw hat.
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath();
    ctx.arc(x + 26, y + 14, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.ellipse(x + 26, y + 6, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 14, y - 8, 24, 12);
    // Angry eyes and moustache.
    ctx.fillStyle = '#1c1c1c';
    ctx.fillRect(x + 30, y + 10, 5, 3);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(x + 28, y + 20, 12, 4);
    // Pitchfork, held high.
    ctx.strokeStyle = '#8a6b3f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 46, y + 30);
    ctx.lineTo(x + 58, y - 26);
    ctx.stroke();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 58, y - 26);
    ctx.lineTo(x + 50, y - 44);
    ctx.moveTo(x + 58, y - 26);
    ctx.lineTo(x + 58, y - 46);
    ctx.moveTo(x + 58, y - 26);
    ctx.lineTo(x + 66, y - 44);
    ctx.stroke();
  }

  function obstacle(ob) {
    const top = GROUND_Y - ob.h;
    if (ob.kind === 'bale') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(ob.x + ob.w / 2, GROUND_Y - 26, 34, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(ob.x, GROUND_Y - 30, ob.w, 30);
      ctx.strokeStyle = '#a87c2a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ob.x + ob.w / 2, GROUND_Y - 26, 22, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ob.x + 8, GROUND_Y - 28);
      ctx.lineTo(ob.x + ob.w - 8, GROUND_Y - 28);
      ctx.stroke();
    } else if (ob.kind === 'fence') {
      ctx.strokeStyle = '#7a4a21';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(ob.x, top + 8);
      ctx.lineTo(ob.x + ob.w, top + 8);
      ctx.moveTo(ob.x, top + 30);
      ctx.lineTo(ob.x + ob.w, top + 30);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ob.x + 5, GROUND_Y);
      ctx.lineTo(ob.x + 5, top);
      ctx.moveTo(ob.x + ob.w - 5, GROUND_Y);
      ctx.lineTo(ob.x + ob.w - 5, top);
      ctx.stroke();
    } else if (ob.kind === 'oven') {
      ctx.fillStyle = '#4a4a52';
      ctx.fillRect(ob.x, top, ob.w, ob.h);
      ctx.fillStyle = '#2c2c33';
      ctx.fillRect(ob.x + 10, top + 12, ob.w - 20, 44);
      // Fire glowing inside the oven door.
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, top + 34, 26, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23d';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, top + 38, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6b6b75';
      ctx.fillRect(ob.x + 14, top + 66, ob.w - 28, 8);
      ctx.fillStyle = '#c9c9c9';
      ctx.beginPath();
      ctx.arc(ob.x + ob.w / 2, top + 66, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === 'knife') {
      // A carving knife flying at head height, blade first.
      ctx.fillStyle = '#dfe6ee';
      ctx.beginPath();
      ctx.moveTo(ob.x, top + 15);
      ctx.lineTo(ob.x + 58, top + 2);
      ctx.lineTo(ob.x + 62, top + 15);
      ctx.lineTo(ob.x + 58, top + 28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(ob.x + 62, top + 8, 22, 14);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ob.x + 10, top + 22);
      ctx.lineTo(ob.x + 84, top + 22);
      ctx.stroke();
    } else {
      // Mud puddle: slows the turkey, drawn as a brown splash.
      ctx.fillStyle = '#6b4a2f';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - 4, ob.w / 2, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a6238';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2 - 20, GROUND_Y - 5, 22, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function pickup(pk, time) {
    const bob = Math.sin(pk.bob) * 5;
    if (pk.kind === 'feather') {
      ctx.save();
      ctx.translate(pk.x, pk.y + bob);
      ctx.rotate(-0.5);
      ctx.fillStyle = '#ffd23d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.ellipse(0, -4, 4, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#ffcf3d';
    ctx.beginPath();
    ctx.ellipse(pk.x, pk.y + bob, 12, 20, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(pk.x + i * 6, pk.y + bob, 3, 16, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3f7d2c';
    ctx.beginPath();
    ctx.ellipse(pk.x + 6, pk.y + bob - 22, 10, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(state, stage) {
    ctx.fillStyle = 'rgba(20, 12, 4, 0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, 56);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 20, 36);
    ctx.fillText(`DIST ${Math.floor(state.distance)} m`, 250, 36);
    ctx.fillText(stage.name.toUpperCase(), 520, 36);
    // Lives as hearts.
    ctx.textAlign = 'right';
    let hearts = '';
    for (let i = 0; i < state.lives; i += 1) hearts += '♥ ';
    ctx.fillStyle = '#ff5b5b';
    ctx.font = '28px sans-serif';
    ctx.fillText(hearts || '—', VIEW_WIDTH - 20, 38);
    // Dash recharge bar.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(VIEW_WIDTH - 220, 48, 200, 5);
    const dashReady = 1 - Math.max(0, state.turkey.dashCooldown) / 2.5;
    ctx.fillStyle = '#7ddbff';
    ctx.fillRect(VIEW_WIDTH - 220, 48, 200 * dashReady, 5);
  }

  function banner(title, sub, accent) {
    ctx.fillStyle = 'rgba(20, 10, 2, 0.62)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText(title, VIEW_WIDTH / 2, 300);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    const lines = sub.split('\n');
    lines.forEach((line, i) => ctx.fillText(line, VIEW_WIDTH / 2, 360 + i * 40));
  }

  /** Paint one frame of the given state on the given screen. */
  function draw(state, screen, best) {
    const stage = STAGES[state.stageIndex] ?? STAGES[0];
    sky(stage);
    sunOrMoon(state.stageIndex);
    clouds(state.clouds);
    for (const d of state.decor) decorItem(d);
    ground(stage);

    for (const pk of state.pickups) pickup(pk, state.time);
    for (const ob of state.obstacles) obstacle(ob);

    // The farmer trails the turkey by the gap; he only shows once close.
    const farmerX = TURKEY_X - state.gap;
    if (screen !== SCREEN_TITLE && farmerX > -90) {
      farmer(Math.max(farmerX, -30), GROUND_Y - 96, state.time);
      if (state.gap < 130) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HE\'S RIGHT BEHIND YOU!', VIEW_WIDTH / 2, 96);
      }
    }

    turkey(TURKEY_X, state.turkey.y, {
      ducking: state.turkey.ducking,
      flap: state.turkey.flap,
      mercy: state.turkey.mercy,
      time: state.time,
    });

    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 40, 40, ${state.flash})`;
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    }

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) hud(state, stage);

    if (screen === SCREEN_TITLE) {
      banner(
        'TURKEY RUN',
        'Escape Thanksgiving! The farmer is after you —\njump the bales and ovens, duck the carving knives,\ngrab the corn and reach the forest 1500 m away.\n\n↑ / SPACE jump · ↓ duck · SHIFT dash · P pause\nPress ENTER or click to run!',
        '#ffd23d',
      );
    } else if (screen === SCREEN_PAUSED) {
      banner('PAUSED', 'Press P to keep running', '#fff');
    } else if (screen === SCREEN_OVER && state.cause === 'escaped') {
      banner(
        'ESCAPED!',
        `You made it to the forest — Thanksgiving is cancelled!\nScore ${Math.floor(state.score)} · Best ${Math.max(best, Math.floor(state.score))}\nPress R or ENTER to run again`,
        '#7ddb6b',
      );
    } else if (screen === SCREEN_OVER) {
      banner(
        'CAUGHT!',
        `The farmer got you ${Math.floor(state.distance)} m from the farm.\nScore ${Math.floor(state.score)} · Best ${Math.max(best, Math.floor(state.score))}\nPress R or ENTER to try again`,
        '#ff6b5b',
      );
    }
  }

  return { draw };
}
