import { useEffect, useRef, useState } from 'react';
import { startDictation } from '../dictation.js';
import { useTypedPlaceholder } from '../motion.js';

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const MAX = 500;
// Short enough to fit on a phone. The offline reader understands them too.
const HINTS = ['Describe a task to add', 'Call mum Sunday 11am', 'Finish report Friday 6pm', 'Buy milk tomorrow 9am', 'Pay rent today high'];

const MIC_ERRORS = {
  'not-allowed': 'Microphone access is blocked. Allow it in your browser settings and try again.',
  'service-not-allowed': 'Speech recognition is blocked in this browser.',
  'no-speech': 'No speech was heard. Please try again.',
  'audio-capture': 'No microphone was found.',
  network: 'Speech recognition needs an internet connection.',
};

// With an empty box, Add opens the blank form. With text it uses AI when that is set up. If AI is off or fails, the offline parser fills in the form instead.
export default function QuickAdd({ value, onChange, aiEnabled, onAi, onOffline, onManual }) {
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const dictation = useRef(null);
  const input = useRef(null);

  useEffect(() => () => dictation.current?.cancel(), []);
  useTypedPlaceholder(input, HINTS, !value && !listening);

  const endDictation = () => {
    dictation.current = null;
    setListening(false);
  };
  const toggleMic = () => {
    if (listening) return dictation.current.stop();
    const before = value.trim();
    setError('');
    try {
      dictation.current = startDictation({
        Recognition,
        lang: navigator.language || 'en-US',
        // Android repeats words in continuous mode. There it listens phrase by phrase instead.
        continuous: !/android/i.test(navigator.userAgent),
        onText: (spoken) => onChange([before, spoken].filter(Boolean).join(' ').slice(0, MAX)),
        // Dictation never submits by itself, so the user can correct the text first.
        onEnd: (problem) => {
          endDictation();
          if (problem) setError(MIC_ERRORS[problem] ?? 'Speech recognition failed. Please try again.');
          input.current?.focus();
        },
      });
      setListening(true);
    } catch {
      setError('Could not start the microphone. Please try again.');
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    // Adding while the microphone is on uses what was said so far.
    if (dictation.current) {
      dictation.current.cancel();
      endDictation();
    }
    if (!value.trim()) return onManual();
    if (!aiEnabled) return onOffline();
    setBusy(true);
    try {
      await onAi();
    } catch {
      onOffline();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="quick" onSubmit={submit}>
      <div className="row">
        <input ref={input} className="grow" aria-label="Quick add" value={value} maxLength={MAX} readOnly={listening || busy}
          placeholder={listening ? 'Listening…' : HINTS[0]}
          onChange={(e) => onChange(e.target.value)} />
        {Recognition && (
          <button type="button" className={listening ? 'mic listening' : 'mic'} onClick={toggleMic} disabled={busy}
            aria-label={listening ? 'Stop dictation' : 'Dictate a task'} title={listening ? 'Stop dictation' : 'Dictate a task (uses your browser’s speech service)'}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
          </button>
        )}
        <button className="primary" disabled={busy} title={value.trim() ? undefined : 'Fill in a task yourself'}>{busy ? 'Adding…' : 'Add'}</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
