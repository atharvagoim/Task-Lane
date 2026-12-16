import { test } from 'node:test';
import assert from 'node:assert/strict';
import { donutSegments, pointOnRing } from '../src/donut.js';

test('donut segments follow the counts and skip zeros', () => {
  const segments = donutSegments([{ count: 1 }, { count: 0 }, { count: 3 }]);
  assert.deepEqual(segments.map((s) => [s.start, s.size]), [[0, 25], [25, 75]]);
  assert.deepEqual(donutSegments([{ count: 0 }]), []);
});

test('a quarter of the way round is on the right', () => {
  const { x, y } = pointOnRing(25, 40);
  assert.ok(Math.abs(x - 40) < 1e-9 && Math.abs(y) < 1e-9);
});
