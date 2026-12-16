import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startDictation } from '../src/dictation.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Behaves like the browser's recogniser, controlled by the test.
function setUp(options = {}) {
  const log = { texts: [], ends: [], starts: 0 };
  let rec;
  class Recognition {
    constructor() { rec = this; }
    start() { assert.ok(!this.on, 'started twice'); this.on = true; log.starts += 1; }
    stop() { this.end(); }
    abort() { this.end(); }
    end() { if (this.on) { this.on = false; this.onend?.(); } }
    say(...words) { this.onresult({ results: words.map((w) => [{ transcript: w }]) }); }
  }
  const dictation = startDictation({
    Recognition, lang: 'en-US', onText: (t) => log.texts.push(t), onEnd: (e) => log.ends.push(e), ...options,
  });
  return { log, rec: () => rec, dictation };
}

test('keeps listening after a pause and joins what was said', async () => {
  const { log, rec, dictation } = setUp();
  rec().say('finish the report');
  await wait(520);
  rec().end(); // the browser stops by itself
  await wait(200);
  assert.equal(rec().on, true);
  assert.deepEqual(log.ends, []);
  rec().say('by friday', ' evening');
  assert.equal(log.texts.at(-1), 'finish the report by friday evening');
  dictation.stop();
  assert.deepEqual(log.ends, [null]);
  await wait(200);
  assert.equal(log.starts, 2); // it does not start again after being stopped
});

test('can be stopped between two pieces', async () => {
  const { log, rec, dictation } = setUp();
  rec().say('hello');
  rec().end();
  dictation.stop();
  await wait(200);
  assert.deepEqual(log.ends, [null]);
  assert.equal(log.starts, 1);
});

test('gives up after a long silence', async () => {
  const quiet = setUp({ silence: 60 });
  await wait(90);
  assert.deepEqual(quiet.log.ends, ['no-speech']);
  const spoke = setUp({ silence: 60 });
  spoke.rec().say('hello');
  await wait(90);
  assert.deepEqual(spoke.log.ends, [null]);
});

test('a blocked microphone is reported once, without trying again', async () => {
  const { log, rec } = setUp();
  rec().onerror({ error: 'not-allowed' });
  rec().end();
  await wait(200);
  assert.deepEqual(log.ends, ['not-allowed']);
  assert.equal(log.starts, 1);
});
