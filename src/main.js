import { createGame, step, restart, WORLD_W, WORLD_H } from './game.js';
import { createInput } from './input.js';
import { computeLayout } from './layout.js';
import { createRenderer } from './render.js';

export function getQaSnapshot(game) {
  return { score: game.score, level: game.level, state: game.state, speed: game.speed };
}

function init() {
  const canvas = document.getElementById('game');
  const overlay = document.getElementById('gameover');
  const finalScore = document.getElementById('final-score');
  const button = document.getElementById('play-again');
  const ctx = canvas.getContext('2d');
  const game = createGame({ seed: (Date.now() & 0xffff) + 1 });
  const renderer = createRenderer(ctx, {});
  let layout = computeLayout(window.innerWidth, window.innerHeight, WORLD_W, WORLD_H);
  let dpr = 1;
  const input = createInput({ target: window, getWidth: () => canvas.clientWidth || layout.cssWidth });

  function resize() {
    layout = computeLayout(window.innerWidth, window.innerHeight, WORLD_W, WORLD_H);
    dpr = window.devicePixelRatio || 1;
    canvas.style.width = layout.cssWidth + 'px';
    canvas.style.height = layout.cssHeight + 'px';
    canvas.width = Math.round(layout.cssWidth * dpr);
    canvas.height = Math.round(layout.cssHeight * dpr);
  }
  function showOver() {
    finalScore.textContent = String(game.score);
    overlay.hidden = false;
    button.focus();
  }
  function doRestart() {
    restart(game);
    overlay.hidden = true;
    canvas.focus();
  }
  window.__pwr_qa = () => getQaSnapshot(game);
  window.addEventListener('resize', resize);
  button.addEventListener('click', doRestart);
  window.addEventListener('keydown', (e) => {
    if (game.state === 'over' && (e.key === 'Enter' || e.key === ' ' || e.code === 'Space')) {
      e.preventDefault();
      doRestart();
    } else if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  });
  resize();
  let last = null;
  function frame(now) {
    const dt = last == null ? 0 : Math.min((now - last) / 1000, 0.05);
    last = now;
    const wasRunning = game.state === 'running';
    step(game, dt, input.read());
    if (wasRunning && game.state === 'over') showOver();
    renderer.draw(game, now / 1000, layout, dpr);
    requestAnimationFrame(frame);
  }
  renderer.draw(game, 0, layout, dpr);
  requestAnimationFrame(frame);
}

if (typeof document !== 'undefined') init();
