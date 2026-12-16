import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, toLocalInput } from '../api.js';
import { addDays } from '../dates.js';
import { celebrate, leave, useCount, useHighlight, useLinger, useListMotion } from '../motion.js';
import { parseQuickAdd } from '../quickAdd.js';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';
import Sheet from '../components/Sheet.jsx';
import TaskDonut from '../components/TaskDonut.jsx';
import TaskEditor from '../components/TaskEditor.jsx';
import Confirm from '../components/Confirm.jsx';
import Notifications, { DeadlineList, deadlineCount } from '../components/Notifications.jsx';
import TaskPreview from '../components/TaskPreview.jsx';
import WeekStrip from '../components/WeekStrip.jsx';
import QuickAdd from '../components/QuickAdd.jsx';
import AskAi from '../components/AskAi.jsx';

const STATUSES = ['all', 'pending', 'completed', 'overdue', 'upcoming'];
const title = (s) => s[0].toUpperCase() + s.slice(1);

// The due time, with a line running down the card. AM or PM is only shown where clocks use it.
function DueTime({ date }) {
  const due = new Date(date);
  const parts = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).formatToParts(due);
  const period = parts.find((p) => p.type === 'dayPeriod')?.value;
  const clock = parts.filter((p) => p.type !== 'dayPeriod').map((p) => p.value).join('').trim();
  return (
    <time className="when" dateTime={due.toISOString()} title={due.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })}>
      <b>{clock}</b>
      {period && <small>{period}</small>}
      <i aria-hidden="true" />
    </time>
  );
}

const Percent = ({ value }) => <b>{useCount(value)}%</b>;

export default function Tasks({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ status: 'all', priority: '', q: '', from: '', to: '', page: 1 });
  const [list, setList] = useState({ tasks: [], total: 0, pages: 1 });
  const [overview, setOverview] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [alerts, setAlerts] = useState(false);
  const [editing, setEditing] = useState(null);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [asking, setAsking] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [quick, setQuick] = useState('');
  const [fresh, setFresh] = useState(null); // the task that was just added
  const [error, setError] = useState('');
  const latest = useRef(0);
  const listRef = useRef(null);
  const tasksRef = useListMotion(list);
  const chipsRef = useHighlight(filters.status);
  // These stay for a moment after closing, so the panels can animate out.
  const preview = useLinger(viewing);
  const alertsOpen = useLinger(alerts);
  const alertCount = overview ? deadlineCount(overview) : 0;
  const sheet = useLinger(editing);
  const askTask = useLinger(asking);
  const deleteTask = useLinger(deleting);

  const load = useCallback(async () => {
    const id = ++latest.current;
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v !== ''));
    try {
      const [tasks, summary] = await Promise.all([api(`/tasks?${params}`), api('/tasks/overview')]);
      if (id !== latest.current) return; // a newer search has started
      // Deleting the last task on a page steps back one page.
      if (filters.page > tasks.pages) return setFilters((f) => ({ ...f, page: tasks.pages }));
      setList(tasks);
      setOverview(summary);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api('/ai/status').then((d) => setAiEnabled(d.enabled)).catch(() => {}); }, []);

  // The navigation bar and calendar ask this page to open a task or start a new one.
  useEffect(() => {
    const ask = location.state;
    if (!ask) return;
    navigate('/', { replace: true, state: null });
    if (ask.open) api(`/tasks/${ask.open}`).then((d) => setViewing(d.task)).catch((e) => setError(e.message));
    else if (ask.create) setEditing({ key: Date.now(), dueAt: ask.dueAt });
  }, [location.state, navigate]);

  const openTask = (id) => api(`/tasks/${id}`).then((d) => setViewing(d.task)).catch((e) => setError(e.message));
  const filter = (change) => setFilters((f) => ({ ...f, page: 1, ...change }));
  const act = async (fn) => {
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const toggle = (task, box) => {
    if (!task.completed) celebrate(box);
    return act(() => api(`/tasks/${task._id}`, { method: 'PATCH', body: { completed: !task.completed } }));
  };

  const save = async (data) => {
    const path = editing._id ? `/tasks/${editing._id}` : '/tasks';
    const { task } = await api(path, { method: editing._id ? 'PATCH' : 'POST', body: data });
    if (!editing._id) setFresh(task._id);
    if (editing.fromQuick) setQuick('');
    setEditing(null);
    await load();
  };

  const remove = (task) => {
    setDeleting(null);
    setViewing(null);
    setEditing(null);
    act(async () => {
      await api(`/tasks/${task._id}`, { method: 'DELETE' });
      await leave(tasksRef.current.querySelector(`[data-id="${task._id}"]`));
    });
  };

  // Quick add only fills the form, so the user always checks it before saving.
  const quickAdd = () => {
    if (!quick.trim()) return;
    const draft = parseQuickAdd(quick);
    setEditing({ ...draft, title: draft.title.slice(0, 150), fromQuick: true, key: Date.now() });
  };

  const pickDay = (day) => filter(day ? { from: day.toISOString(), to: addDays(day, 1).toISOString() } : { from: '', to: '' });

  // The chart counts every task, so it also clears the day filter.
  const showList = (status) => {
    filter({ status, from: '', to: '' });
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    listRef.current.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  };

  const localNow = () => `${toLocalInput(new Date())} (${new Date().toLocaleDateString('en-US', { weekday: 'long' })})`;

  // Sends only the note the user just wrote, never saved tasks.
  const aiQuickAdd = async () => {
    const { result: r } = await api('/ai/quick-add', { method: 'POST', body: { text: quick, localNow: localNow() } });
    setEditing({
      title: r.title,
      description: r.description,
      priority: r.priority,
      dueAt: new Date(r.dueLocal),
      estimateMinutes: r.estimateMinutes,
      fromQuick: true,
      key: Date.now(),
    });
  };

  return (
    <>
      <main>
        <header>
          <div className="hello">
            <Link to="/profile" className="avatar-link" aria-label="Open profile" title="Profile"><Avatar user={user} /></Link>
            <h1><small>Hello</small> {user.name.trim().split(/\s+/)[0]}!</h1>
          </div>
          <div className="header-icons">
            <button className="settings-link" title="Urgent tasks" aria-label={`Urgent tasks: ${alertCount}`} aria-haspopup="dialog" onClick={() => setAlerts(true)} disabled={!overview}>
              <Icon name="bell" size={22} />
              {alertCount > 0 && <span className="count-badge" aria-hidden="true">{alertCount > 9 ? '9+' : alertCount}</span>}
            </button>
            <Link to="/profile" className="settings-link" aria-label="Settings" title="Settings"><Icon name="settings" size={22} /></Link>
          </div>
        </header>

        {/* On laptops this becomes a column on the right. On phones it simply comes first. */}
        <div className="board">
        <aside className="board-side">
        {overview && overview.counts.pending + overview.counts.completed > 0 && (
          <section className="donut-card">
            <h2>Progress</h2>
            <TaskDonut counts={overview.counts} onPick={showList} />
            <div className="stats">
              {['completed', 'pending'].map((s) => {
                const all = overview.counts.pending + overview.counts.completed;
                return (
                  <button key={s} onClick={() => showList(s)}>
                    <i className={s} aria-hidden="true" />{title(s)}
                    <Percent value={Math.round((overview.counts[s] / all) * 100)} />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {overview && (
          <section className="side-deadlines">
            <h2>Urgent tasks</h2>
            <DeadlineList overview={overview} onOpen={openTask} />
          </section>
        )}
        </aside>
        <div className="board-main">
        <QuickAdd value={quick} onChange={setQuick} aiEnabled={aiEnabled} onAi={aiQuickAdd} onOffline={quickAdd} onManual={() => setEditing({ key: Date.now() })} />

        <WeekStrip selected={filters.from ? new Date(filters.from) : null} onPick={pickDay} />

        <div className="row filters" ref={listRef}>
          <input className="grow" type="search" aria-label="Search tasks" placeholder="Search tasks" value={filters.q} maxLength={100} onChange={(e) => filter({ q: e.target.value })} />
          <select aria-label="Filter by priority" value={filters.priority} onChange={(e) => filter({ priority: e.target.value })}>
            <option value="">Any priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        <div className="row chips" ref={chipsRef}>
          <i className="chip-dot" aria-hidden="true" />
          {STATUSES.map((s) => (
            <button key={s} aria-pressed={filters.status === s} onClick={() => filter({ status: s })}>{title(s)}</button>
          ))}
        </div>

        {error && <p className="error" role="alert">{error}</p>}
        <ul className="tasks" ref={tasksRef}>
          {list.tasks.map((task) => (
            <li key={task._id} data-id={task._id} className={`${task.priority}${task.completed ? ' done' : ''}${task._id === fresh ? ' fresh' : ''}`}>
              <DueTime date={task.dueAt} />
              {/* This button stretches over the whole card, below the tick and Ask AI. */}
              <button className="task" aria-haspopup="dialog" onClick={() => setViewing(task)}><b>{task.title}</b></button>
              <span className="more" aria-hidden="true">more…</span>
              <p className="task-meta">
                <span className={`badge ${task.priority}`}><i aria-hidden="true" />{title(task.priority)}</span>
              </p>
              {aiEnabled && (
                <button className="accent with-icon ask-btn" aria-label={`Ask AI about ${task.title}`} onClick={() => setAsking(task)}><Icon name="spark" size={16} />Ask AI</button>
              )}
              <input type="checkbox" checked={task.completed} onChange={(e) => toggle(task, e.target)} aria-label={`${task.completed ? 'Reopen' : 'Complete'} ${task.title}`} />
            </li>
          ))}
        </ul>
        {!overview && !error && (
          <div className="skeletons" role="status" aria-label="Loading tasks"><i /><i /><i /></div>
        )}
        {overview && !list.tasks.length && !error && <p className="muted empty">{filters.from ? 'Nothing to show for this day.' : 'No tasks here yet.'}</p>}
        {list.pages > 1 && (
          <div className="row">
            <button disabled={filters.page <= 1} onClick={() => filter({ page: filters.page - 1 })}>Previous</button>
            <span>Page {filters.page} of {list.pages}</span>
            <button disabled={filters.page >= list.pages} onClick={() => filter({ page: filters.page + 1 })}>Next</button>
          </div>
        )}
        </div>
        </div>
      </main>

      {alertsOpen && (
        <Notifications overview={overview} closing={!alerts} onClose={() => setAlerts(false)}
          onOpen={(id) => { setAlerts(false); openTask(id); }} />
      )}
      {/* The keys differ per dialog, because both can be on the page for the same task. */}
      {preview && (
        <TaskPreview key={`preview-${preview._id}`} task={preview} closing={!viewing} onClose={() => setViewing(null)}
          onEdit={() => { setViewing(null); setEditing(preview); }}
          onToggle={(e) => act(async () => {
            if (!preview.completed) celebrate(e.target);
            const { task } = await api(`/tasks/${preview._id}`, { method: 'PATCH', body: { completed: !preview.completed } });
            setViewing((open) => (open?._id === task._id ? task : open));
          })}
          onDelete={() => setDeleting(preview)}
          onAsk={aiEnabled ? () => { setViewing(null); setAsking(preview); } : undefined} />
      )}
      {sheet && (
        <Sheet closing={!editing} label={sheet._id ? 'Edit task' : 'New task'} onClose={() => setEditing(null)}>
          <TaskEditor key={sheet._id ? `${sheet._id}-${sheet.key ?? ''}-${sheet.completed}` : sheet.key}
            task={sheet} aiEnabled={aiEnabled} onSave={save} onDelete={() => setDeleting(sheet)} onCancel={() => setEditing(null)} />
        </Sheet>
      )}
      {deleteTask && (
        <Confirm title="Delete this task?" text={`“${deleteTask.title}” and its AI chat will be deleted. This cannot be undone.`} action="Delete"
          closing={!deleting} onConfirm={() => remove(deleteTask)} onCancel={() => setDeleting(null)} />
      )}
      {askTask && <AskAi key={`ask-${askTask._id}`} task={askTask} closing={!asking} onClose={() => setAsking(null)} />}
    </>
  );
}
