// Pure game logic: no DOM access, no Math.random.
export const WORLD_W = 360;
export const WORLD_H = 640;
export const SHIP_SPEED = 320;
export const BASE_SPEED = 120;
export const SPEED_RAMP = 4; // units/s per second
export const SPEED_CAP = 420;
export const MAX_DT = 0.25;
const STEP = 1 / 60;

export function rand(state) {
  // mulberry32
  state.rng = (state.rng + 0x6d2b79f5) >>> 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function speedAt(time) {
  return Math.min(SPEED_CAP, BASE_SPEED + SPEED_RAMP * time);
}

export function spawnInterval(time) {
  return Math.max(0.25, 1.0 - 0.015 * time);
}

function fresh(state, seed) {
  state.state = 'running';
  state.score = 0;
  state.level = 1;
  state.speed = speedAt(0);
  state.time = 0;
  state.ship = { x: WORLD_W / 2, y: WORLD_H - 70, r: 14 };
  state.asteroids = [];
  state.spawnTimer = 0.5;
  state.rng = seed >>> 0;
  state.seed = seed >>> 0;
  return state;
}

export function createGame({ seed = 1 } = {}) {
  return fresh({ width: WORLD_W, height: WORLD_H }, seed);
}

export function restart(state) {
  return fresh(state, state.seed);
}

function sub(state, dt, intent) {
  state.time += dt;
  state.score = Math.floor(state.time + 1e-6);
  state.speed = speedAt(state.time);
  state.level = 1 + Math.floor(state.time / 10);

  const s = state.ship;
  const tx = intent && intent.targetX;
  if (tx != null) {
    const target = tx * WORLD_W;
    const d = target - s.x;
    const m = SHIP_SPEED * dt;
    s.x += Math.abs(d) <= m ? d : Math.sign(d) * m;
  } else if (intent && intent.dir) {
    s.x += Math.sign(intent.dir) * SHIP_SPEED * dt;
  }
  s.x = Math.min(WORLD_W - s.r, Math.max(s.r, s.x));

  for (const a of state.asteroids) {
    a.y += a.vy * dt;
    a.rot += a.spin * dt;
  }
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    state.spawnTimer += spawnInterval(state.time);
    const r = 10 + rand(state) * 16;
    state.asteroids.push({
      x: r + rand(state) * (WORLD_W - 2 * r),
      y: -r - 1,
      r,
      vy: state.speed * (0.8 + rand(state) * 0.4),
      rot: 0,
      spin: (rand(state) - 0.5) * 4,
    });
  }

  state.asteroids = state.asteroids.filter((a) => a.y - a.r <= WORLD_H);

  for (const a of state.asteroids) {
    const dx = a.x - s.x, dy = a.y - s.y, rr = a.r + s.r;
    if (dx * dx + dy * dy < rr * rr) {
      state.state = 'over';
      return;
    }
  }
}

export function step(state, dt, intent = { dir: 0, targetX: null }) {
  if (state.state !== 'running') return state;
  let left = Math.min(Math.max(dt, 0), MAX_DT);
  while (left > 1e-9 && state.state === 'running') {
    const d = Math.min(STEP, left);
    sub(state, d, intent);
    left -= d;
  }
  return state;
}
