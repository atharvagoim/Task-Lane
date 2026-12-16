import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLine } from '../src/answer.js';

test('splits an answer line into text, bold and links', () => {
  assert.deepEqual(parseLine('- **Read** [ER guide](https://a.org/x_(y)) first'), [
    { text: '- ' }, { text: 'Read', bold: true }, { text: ' ' }, { text: 'ER guide', url: 'https://a.org/x_(y)' }, { text: ' first' },
  ]);
});

test('only web links become links', () => {
  assert.deepEqual(parseLine('[x](javascript:alert(1))'), [{ text: '[x](javascript:alert(1))' }]);
});
