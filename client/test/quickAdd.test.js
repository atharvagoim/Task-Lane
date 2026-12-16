import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseQuickAdd } from '../src/quickAdd.js';

const now = new Date(2026, 11, 16, 17, 0); // Wednesday

test('reads day, time and priority', () => {
  const task = parseQuickAdd('DBMS revision friday 6pm high', now);
  assert.equal(task.title, 'DBMS revision');
  assert.equal(task.priority, 'high');
  assert.deepEqual(task.dueAt, new Date(2026, 11, 18, 18, 0));
});

test('a time that already passed means tomorrow', () => {
  assert.deepEqual(parseQuickAdd('Call 9am', now).dueAt, new Date(2026, 11, 17, 9, 0));
});

test('plain text is due tonight', () => {
  assert.deepEqual(parseQuickAdd('Read notes', now).dueAt, new Date(2026, 11, 16, 23, 59));
});
