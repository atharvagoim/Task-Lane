import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paceFactor, atRisk } from '../src/estimate.js';

const done = (estimateMinutes, actualMinutes) => ({ estimateMinutes, actualMinutes });

test('pace is learned from the median after three tasks', () => {
  assert.equal(paceFactor([done(60, 90)]).learned, false);
  assert.equal(paceFactor([done(60, 90), done(60, 90), done(60, 600)]).factor, 1.5);
});

test('flags work that no longer fits before its deadline', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  const task = { _id: 1, title: 'Big', estimateMinutes: 200, dueAt: new Date('2026-01-02T00:00:00Z') };
  assert.equal(atRisk([task], 1, 4, now).length, 0);
  assert.equal(atRisk([task], 1.5, 4, now).length, 1);
});
