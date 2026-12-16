import { useRef, useState } from 'react';
import { api } from '../api.js';
import DateTimePicker from './DateTimePicker.jsx';
import Icon from './Icon.jsx';

export default function TaskEditor({ task, aiEnabled, onSave, onDelete, onCancel }) {
  const [description, setDescription] = useState(task.description ?? '');
  const [previous, setPrevious] = useState(null); // the text before AI replaced it
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState('');
  const form = useRef(null);

  // Writes a description from the title, or improves the one that is there.
  const write = async () => {
    const name = form.current.elements.title.value.trim();
    if (!name) {
      form.current.elements.title.focus();
      return setError('Write a title first, so AI knows what the task is about');
    }
    setWriting(true);
    setError('');
    try {
      const result = await api('/ai/describe', { method: 'POST', body: { title: name, description } });
      setPrevious(description);
      setDescription(result.description);
    } catch (e) {
      setError(e.message);
    } finally {
      setWriting(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    if (!data.dueAt) return setError('Choose a due date and time');
    const number = (v) => (v ? Number(v) : null);
    try {
      await onSave({
        title: data.title,
        description,
        priority: data.priority,
        dueAt: new Date(data.dueAt).toISOString(),
        // Set by AI quick add and kept as it is when editing. Used for deadline warnings.
        ...(!task._id && { estimateMinutes: task.estimateMinutes ?? null }),
        ...(task._id && { actualMinutes: number(data.actualMinutes) }),
      });
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <form ref={form} className="editor" onSubmit={submit}>
      <h2>{task._id ? 'Edit task' : 'New task'}</h2>
      {task.postponeCount >= 3 && <Rescue count={task.postponeCount} onDrop={onDelete} />}
      <label>Title<input name="title" defaultValue={task.title} required maxLength={150} /></label>
      <div className="field">
        <div className="field-head">
          <label htmlFor="description">Description</label>
          {previous !== null && !writing && <button type="button" className="link" onClick={() => { setDescription(previous); setPrevious(null); }}>Undo</button>}
          {aiEnabled && (
            <button type="button" className="accent with-icon" disabled={writing} onClick={write}>
              <Icon name="spark" size={16} />{writing ? 'Writing…' : description.trim() ? 'Improve' : 'Generate'}
            </button>
          )}
        </div>
        <textarea id="description" className={writing ? 'writing' : ''} rows="4" value={description} maxLength={2000} readOnly={writing}
          onChange={(e) => { setDescription(e.target.value); setPrevious(null); }} />
      </div>
      <label>
        Priority
        <select name="priority" defaultValue={task.priority ?? 'medium'}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>
      <DateTimePicker name="dueAt" label="Due date and time" defaultValue={task.dueAt} />
      {task._id && <label>Actual minutes spent<input name="actualMinutes" type="number" min="1" max="100000" defaultValue={task.actualMinutes ?? ''} /></label>}

      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button className="primary">{task._id ? 'Save changes' : 'Create task'}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
      {task._id && <button type="button" className="danger" onClick={onDelete}>Delete task</button>}
    </form>
  );
}

const REASONS = {
  big: 'Start with just ten minutes on the smallest part of it.',
  unclear: 'Rewrite the title as a single action, for example "Write the login test".',
  unimportant: 'It is fine to drop it, or set the priority to Low.',
};

function Rescue({ count, onDrop }) {
  const [reason, setReason] = useState(null);
  return (
    <div className="notice">
      <strong>Postponed {count} times. What is in the way?</strong>
      <div className="row">
        <button type="button" onClick={() => setReason('big')}>Too big</button>
        <button type="button" onClick={() => setReason('unclear')}>Unclear</button>
        <button type="button" onClick={() => setReason('unimportant')}>Not important</button>
      </div>
      {reason && <p>{REASONS[reason]}</p>}
      {reason === 'unimportant' && <button type="button" className="danger" onClick={onDrop}>Drop task</button>}
    </div>
  );
}
