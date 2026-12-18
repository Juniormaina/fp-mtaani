import test from 'node:test';
import assert from 'node:assert/strict';
import { createInput } from '../src/input.js';

function setup() {
  const target = new EventTarget();
  const input = createInput({ target, getWidth: () => 400 });
  const fire = (type, props = {}) => target.dispatchEvent(Object.assign(new Event(type), props));
  return { input, fire, target };
}

test('ArrowLeft / ArrowRight', () => {
  const { input, fire } = setup();
  fire('keydown', { key: 'ArrowLeft' });
  assert.equal(input.read().dir, -1);
  fire('keyup', { key: 'ArrowLeft' });
  assert.equal(input.read().dir, 0);
  fire('keydown', { key: 'ArrowRight' });
  assert.equal(input.read().dir, 1);
  fire('keydown', { key: 'a' });
  assert.equal(input.read().dir, 0);
});

test('tap halves', () => {
  const { input, fire } = setup();
  fire('pointerdown', { clientX: 50 });
  assert.equal(input.read().dir, -1);
  fire('pointerup');
  assert.deepEqual(input.read(), { dir: 0, targetX: null });
  fire('pointerdown', { clientX: 300 });
  assert.equal(input.read().dir, 1);
  fire('pointercancel');
  assert.equal(input.read().dir, 0);
});

test('drag sets targetX, release clears', () => {
  const { input, fire } = setup();
  fire('pointerdown', { clientX: 100 });
  fire('pointermove', { clientX: 300 });
  assert.equal(input.read().targetX, 0.75);
  fire('pointerup');
  assert.equal(input.read().targetX, null);
  fire('pointermove', { clientX: 10 });
  assert.equal(input.read().targetX, null);
});

test('dispose removes listeners', () => {
  const { input, fire } = setup();
  input.dispose();
  fire('keydown', { key: 'ArrowLeft' });
  assert.equal(input.read().dir, 0);
});
