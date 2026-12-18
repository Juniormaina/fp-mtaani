import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLayout } from '../src/layout.js';

for (const [w, h] of [[390, 844], [1280, 720]]) {
  test(`fits ${w}x${h} keeping aspect`, () => {
    const l = computeLayout(w, h);
    assert.ok(l.cssWidth <= w && l.cssHeight <= h);
    assert.ok(l.cssWidth > 0 && l.cssHeight > 0);
    assert.ok(Math.abs(l.cssWidth / l.cssHeight - 360 / 640) < 0.01);
    assert.ok(l.cssWidth === w || l.cssHeight === h || w - l.cssWidth < 2 || h - l.cssHeight < 2);
  });
}
