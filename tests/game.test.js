import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, restart, SPEED_CAP, WORLD_H } from '../src/game.js';

const none = { dir: 0, targetX: null };
const run = (g, sec, intent = none) => { for (let i = 0; i < Math.round(sec * 60) && g.state === 'running'; i++) step(g, 1 / 60, intent); };

test('seeded spawn is above the top, deterministic', () => {
  const a = createGame({ seed: 42 }), b = createGame({ seed: 42 });
  while (a.asteroids.length === 0) { step(a, 1 / 60, none); step(b, 1 / 60, none); }
  assert.ok(a.asteroids[0].y + a.asteroids[0].r <= 0);
  assert.deepEqual(a.asteroids, b.asteroids);
});

test('asteroid on ship gives over', () => {
  const g = createGame({ seed: 1 });
  g.asteroids.push({ x: g.ship.x, y: g.ship.y, r: 10, vy: 0, rot: 0, spin: 0 });
  step(g, 1 / 60, none);
  assert.equal(g.state, 'over');
});

test('a miss stays running', () => {
  const g = createGame({ seed: 1 });
  g.spawnTimer = 99;
  g.asteroids.push({ x: 10, y: g.ship.y, r: 10, vy: 0, rot: 0, spin: 0 });
  step(g, 1 / 60, none);
  assert.equal(g.state, 'running');
});

test('5 seconds gives score 5', () => {
  const g = createGame({ seed: 1 });
  g.spawnTimer = 1e9;
  run(g, 5);
  assert.equal(g.score, 5);
});

test('speed ramps and is capped', () => {
  const g = createGame({ seed: 1 });
  const s0 = g.speed;
  g.spawnTimer = 1e9;
  run(g, 30);
  assert.ok(g.speed > s0);
  for (let i = 0; i < 2400; i++) step(g, 0.25, none);
  assert.ok(g.time >= 600 && g.speed <= SPEED_CAP);
});

test('ship is clamped', () => {
  const g = createGame({ seed: 1 });
  g.spawnTimer = 1e9;
  run(g, 5, { dir: -1, targetX: null });
  assert.equal(g.ship.x, g.ship.r);
  run(g, 5, { dir: 1, targetX: null });
  assert.equal(g.ship.x, 360 - g.ship.r);
});

test('score frozen after over; restart resets', () => {
  const g = createGame({ seed: 3 });
  run(g, 3);
  g.asteroids.push({ x: g.ship.x, y: g.ship.y, r: 10, vy: 0, rot: 0, spin: 0 });
  step(g, 1 / 60, none);
  assert.equal(g.state, 'over');
  const sc = g.score, t = g.time;
  step(g, 1, none);
  assert.equal(g.score, sc);
  assert.equal(g.time, t);
  g.ship.x = 20;
  restart(g);
  assert.equal(g.state, 'running');
  assert.equal(g.score, 0);
  assert.equal(g.speed, createGame({ seed: 3 }).speed);
  assert.equal(g.asteroids.length, 0);
  assert.equal(g.ship.x, 180);
  assert.ok(g.ship.y < WORLD_H);
});
