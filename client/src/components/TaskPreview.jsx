import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

const PRIORITY = { high: 'High', medium: 'Medium', low: 'Low' };

// A read-only look at one task. Changes are made in the editor, behind the Edit button.
export default function TaskPreview({ task, closing, onClose, onEdit, onToggle, onDelete, onAsk }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);

  const due = new Date(task.dueAt);
  const status = task.completed ? 'Completed' : due < new Date() ? 'Overdue' : 'Upcoming';

  return (
    <dialog ref={dialog} className={closing ? 'preview closing' : 'preview'} aria-labelledby="preview-title"
      onClose={onClose} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="preview-head">
        <h2 id="preview-title">{task.title}</h2>
        <button type="button" className="round close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
      </div>
      <div className="row">
        <span className={`badge ${task.priority}`}>{PRIORITY[task.priority]} priority</span>
        <span className={`badge status ${status.toLowerCase()}`}>{status}</span>
      </div>
      <p className="with-icon">
        <Icon name="calendar" />
        {due.toLocaleString(undefined, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}
      </p>
      {task.description && <p className="preview-text">{task.description}</p>}
      <label className="check preview-done">
        <input type="checkbox" checked={task.completed} onChange={onToggle} />
        Mark as done
      </label>
      <div className="row">
        <button type="button" className="dark with-icon" onClick={onEdit}><Icon name="edit" size={18} />Edit</button>
        {onAsk && <button type="button" className="accent with-icon" onClick={onAsk}><Icon name="spark" size={18} />Ask AI</button>}
        <button type="button" className="icon danger" title="Delete" aria-label="Delete task" onClick={onDelete}><Icon name="trash" /></button>
      </div>
    </dialog>
  );
}
