import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
const fromNow = (date) => {
  const minutes = (new Date(date) - Date.now()) / 60_000;
  if (Math.abs(minutes) < 60) return relative.format(Math.round(minutes), 'minute');
  if (Math.abs(minutes) < 36 * 60) return relative.format(Math.round(minutes / 60), 'hour');
  return relative.format(Math.round(minutes / 1440), 'day');
};

export const deadlineCount = ({ deadlines }) => deadlines.length;

function Group({ title, kind, items, onOpen }) {
  if (!items.length) return null;
  return (
    <section>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onOpen(item.id)}>
              <i className={kind} aria-hidden="true" />
              <span><b>{item.title}</b><small>{item.text}</small></span>
              <Icon name="right" size={18} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Only what is urgent: overdue tasks, and tasks due within a day.
export function DeadlineList({ overview, onOpen }) {
  const { deadlines } = overview;
  const line = (t) => ({ id: t._id, title: t.title, text: fromNow(t.dueAt) });
  const late = deadlines.filter((t) => new Date(t.dueAt) < new Date());
  const soon = deadlines.filter((t) => new Date(t.dueAt) >= new Date());
  return (
    <div className="deadline-list">
      {!deadlineCount(overview) && <p className="muted">Nothing urgent. You’re all caught up.</p>}
      <Group title="Overdue" kind="late" items={late.map(line)} onOpen={onOpen} />
      <Group title="Due in the next 24 hours" kind="soon" items={soon.map(line)} onOpen={onOpen} />
    </div>
  );
}

// The same list as a pop-up, behind the bell.
export default function Notifications({ overview, closing, onClose, onOpen }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
    heading.current.focus();
  }, []);

  return (
    <dialog ref={dialog} className={closing ? 'notifications closing' : 'notifications'} aria-labelledby="notifications-title" onClose={onClose}
      onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="notifications-body">
        <div className="preview-head">
          <h2 ref={heading} id="notifications-title" tabIndex={-1}>Urgent tasks</h2>
          <button type="button" className="round close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
        </div>
        <DeadlineList overview={overview} onOpen={onOpen} />
      </div>
    </dialog>
  );
}
