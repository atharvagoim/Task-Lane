import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { parseLine } from '../answer.js';
import { useLinger } from '../motion.js';
import Confirm from './Confirm.jsx';
import Icon from './Icon.jsx';

const IDEAS = [
  { icon: 'bulb', label: 'Explain this task', question: 'Explain what this task involves' },
  { icon: 'globe', label: 'Find useful resources', question: 'Find useful resources for this task' },
  { icon: 'flag', label: 'How should I start?', question: 'How should I start?' },
];

const WebLink = ({ url, children }) => <a href={url} target="_blank" rel="noopener noreferrer">{children}</a>;

function Answer({ text }) {
  return (
    <div className="answer">
      {text.split('\n').map((line, i) => (
        <p key={i}>
          {parseLine(line.replace(/^#+\s*/, '')).map((part, j) => {
            if (part.url) return <WebLink key={j} url={part.url}>{part.text}</WebLink>;
            return part.bold ? <b key={j}>{part.text}</b> : part.text;
          })}
        </p>
      ))}
    </div>
  );
}

// A chat about one task. It is saved with the task, so it continues where it stopped.
export default function AskAi({ task, closing, onClose }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const bottom = useRef(null);
  const [turns, setTurns] = useState(null); // null while the earlier chat is loading
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [clearing, setClearing] = useState(false);
  const confirming = useLinger(clearing);

  useEffect(() => {
    dialog.current.showModal();
    heading.current.focus(); // not the input, which would open the keyboard on phones
  }, []);
  useEffect(() => {
    api(`/ai/chat/${task._id}`).then((d) => setTurns(d.turns)).catch((e) => { setTurns([]); setError(e.message); });
  }, [task._id]);
  useEffect(() => { if (turns?.length || busy) bottom.current.scrollIntoView({ block: 'nearest' }); }, [turns, busy]);

  const ask = async (text) => {
    setQuestion(text);
    setBusy(true);
    setError('');
    try {
      const reply = await api('/ai/ask', {
        method: 'POST',
        body: {
          taskId: task._id,
          question: text,
          tzOffset: new Date().getTimezoneOffset(),
        },
      });
      setTurns((before) => [...before, { question: text, ...reply }]);
      setQuestion('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const startOver = async () => {
    setClearing(false);
    try {
      await api(`/ai/chat/${task._id}`, { method: 'DELETE' });
      setTurns([]);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
    <dialog ref={dialog} className={closing ? 'ask closing' : 'ask'} onClose={onClose} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="preview-head">
        <h2 ref={heading} tabIndex={-1}><small>Ask AI about</small> {task.title}</h2>
        <button type="button" className="round close" aria-label="Close" title="Close" onClick={onClose}><Icon name="close" /></button>
      </div>
      {turns?.length === 0 && !busy && (
        <div className="ideas">
          {IDEAS.map((idea) => (
            <button key={idea.label} type="button" onClick={() => ask(idea.question)}>
              <span className={`idea-icon ${idea.icon}`}><Icon name={idea.icon} size={22} /></span>
              {idea.label}
              <Icon name="right" size={18} />
            </button>
          ))}
        </div>
      )}
      <div className="chat" aria-live="polite">
        {turns?.map((turn, i) => (
          <section key={i}>
            <p className="question">{turn.question}</p>
            <Answer text={turn.answer} />
            {turn.sources.length > 0 && (
              <div>
                <strong>Found on the web</strong>
                <ul>{turn.sources.map((s) => <li key={s.url}><WebLink url={s.url}>{s.title}</WebLink> <small className="muted">{new URL(s.url).hostname}</small></li>)}</ul>
              </div>
            )}
          </section>
        ))}
        {busy && (
          <section>
            <p className="question">{question}</p>
            <p className="answer typing">
              <i /><i /><i /><span className="muted">Finding the best answer</span>
            </p>
          </section>
        )}
        <div ref={bottom} />
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      <form onSubmit={(e) => { e.preventDefault(); if (question.trim() && turns && !busy) ask(question.trim()); }}>
        <div className="composer">
          <input aria-label="Your question" placeholder="Ask anything…" value={busy ? '' : question} maxLength={500} readOnly={busy} onChange={(e) => setQuestion(e.target.value)} />
          <button className="primary round" aria-label="Send" title="Send" disabled={busy || !turns || !question.trim()}><Icon name="send" /></button>
        </div>
        <div className="ask-foot">
          <small className="muted">AI can be wrong, so check important facts.</small>
          {turns?.length > 0 && <button type="button" className="link" disabled={busy} onClick={() => setClearing(true)}>New chat</button>}
        </div>
      </form>
    </dialog>
    {confirming && (
      <Confirm title="Start a new chat?" text="The earlier messages for this task will be deleted." action="New chat"
        closing={!clearing} onConfirm={startOver} onCancel={() => setClearing(false)} />
    )}
    </>
  );
}
