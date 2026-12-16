import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mondayOf, monthGrid } from '../src/dates.js';

test('month grid has full weeks, starting on Sunday', () => {
  const days = monthGrid(new Date(2026, 11, 1)); // December 2026 starts on a Tuesday
  assert.equal(days.length, 35);
  assert.deepEqual(days[0], new Date(2026, 10, 29));
  assert.deepEqual(days.at(-1), new Date(2027, 0, 2));
  assert.equal(monthGrid(new Date(2026, 1, 1)).length, 28);
});

test('a week starts on Monday, also when asked on a Sunday', () => {
  assert.deepEqual(mondayOf(new Date(2026, 11, 16, 15)), new Date(2026, 11, 14));
  assert.deepEqual(mondayOf(new Date(2026, 11, 20)), new Date(2026, 11, 14));
});
