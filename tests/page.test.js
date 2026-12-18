import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { getQaSnapshot } from '../src/main.js';
import { createGame, step, restart } from '../src/game.js';
import { createInput } from '../src/input.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('page basics', () => {
  assert.match(html, /<meta name="viewport"[^>]*width=device-width/);
  assert.match(html, /touch-action:\s*none/);
  assert.match(html, /Play again/);
  const m = html.match(/#play-again\s*\{[^}]*min-height:\s*(\d+)px/);
  assert.ok(m && Number(m[1]) >= 44);
});

test('no URLs outside the project', () => {
  const walk = (d) => readdirSync(d).flatMap((f) => {
    if (f === 'node_modules' || f === '.git') return [];
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
  const root = new URL('..', import.meta.url).pathname;
  for (const f of walk(root).filter((p) => /\.(html|js|css|json)$/.test(p) && !p.endsWith('page.test.js'))) {
    const txt = readFileSync(f, 'utf8').replace(/http:\/\/www\.w3\.org\/\d+\/\w+/g, '');
    assert.doesNotMatch(txt, /https?:\/\//, f);
  }
});

test('__pwr_qa shape', () => {
  const src = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(src, /window\.__pwr_qa\s*=\s*\(\)\s*=>/);
  const snap = getQaSnapshot(createGame({ seed: 1 }));
  assert.deepEqual(Object.keys(snap).sort(), ['level', 'score', 'speed', 'state']);
  assert.equal(snap.state, 'running');
});

test('hold left until hit, then restart', () => {
  const handlers = {};
  const target = { addEventListener: (t, h) => { handlers[t] = h; }, removeEventListener() {} };
  const input = createInput({ target, getWidth: () => 360 });
  handlers.keydown({ key: 'ArrowLeft' });
  const g = createGame({ seed: 3 });
  for (let i = 0; i < 60 * 600 && g.state === 'running'; i++) step(g, 1 / 60, input.read());
  assert.equal(g.state, 'over');
  restart(g);
  assert.equal(g.state, 'running');
  assert.equal(g.score, 0);
});
