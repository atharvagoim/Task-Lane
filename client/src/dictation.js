// Listens until told to stop. Browsers end speech recognition by themselves after a pause,
// so this starts it again and joins the pieces together.
const SILENCE = 20_000; // gives up after this long without a word
const RESTART = 150;
const MAX_FAILS = 5;
const FATAL = ['not-allowed', 'service-not-allowed', 'audio-capture', 'network', 'language-not-supported'];

// onText gets everything said so far. onEnd gets an error code, or null when all went well.
export function startDictation({ Recognition, lang, continuous = true, onText, onEnd, silence = SILENCE }) {
  const rec = new Recognition();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = continuous;

  let wanted = true;
  let saved = ''; // text from earlier pieces
  let current = ''; // text of the piece being spoken
  let problem = null;
  let startedAt = 0;
  let fails = 0;
  let quiet;
  let again;
  const all = () => [saved, current].filter(Boolean).join(' ');

  const finish = () => {
    clearTimeout(quiet);
    clearTimeout(again);
    onEnd(problem ?? (all() || !wanted ? null : 'no-speech'));
  };
  const listenForSilence = () => {
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      if (!all()) problem = 'no-speech';
      stop();
    }, silence);
  };
  const start = () => {
    startedAt = Date.now();
    rec.start();
  };
  function stop() {
    if (!wanted) return;
    wanted = false;
    clearTimeout(quiet);
    // Between two pieces nothing is running, so no end event would follow.
    if (again) finish();
    else rec.stop();
  }

  rec.onresult = (event) => {
    current = Array.from(event.results, (r) => r[0].transcript.trim()).filter(Boolean).join(' ');
    fails = 0;
    if (wanted) listenForSilence();
    onText(all());
  };
  rec.onerror = (event) => {
    if (FATAL.includes(event.error)) {
      problem = event.error;
      wanted = false;
    }
  };
  rec.onend = () => {
    saved = all();
    current = '';
    if (!wanted) return finish();
    // Ending at once, again and again, means it cannot really listen.
    fails = Date.now() - startedAt < 500 ? fails + 1 : 0;
    if (fails >= MAX_FAILS) {
      problem = 'unavailable';
      return finish();
    }
    again = setTimeout(() => {
      again = undefined;
      try {
        start();
      } catch {
        problem = 'unavailable';
        finish();
      }
    }, RESTART);
  };

  start();
  listenForSilence();

  return {
    stop,
    // Stops at once and reports nothing more.
    cancel() {
      wanted = false;
      clearTimeout(quiet);
      clearTimeout(again);
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      rec.abort();
    },
  };
}
