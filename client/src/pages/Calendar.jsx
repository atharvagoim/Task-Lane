import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { addDays, monthGrid, sameDay } from '../dates.js';
import Icon from '../components/Icon.jsx';

const monthOf = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

export default function Calendar() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(() => addDays(new Date(), 0));
  const [month, setMonth] = useState(() => monthOf(selected));
  const [tasks, setTasks] = useState([]);
  const [direction, setDirection] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    const days = monthGrid(month);
    api(`/tasks/calendar?from=${days[0].toISOString()}&to=${addDays(days.at(-1), 1).toISOString()}`)
      .then((d) => { if (current) { setTasks(d.tasks); setError(''); } })
      .catch((e) => { if (current) setError(e.message); });
    return () => { current = false; };
  }, [month]);

  const move = (n) => {
    const next = new Date(month.getFullYear(), month.getMonth() + n, 1);
    setMonth(next);
    setSelected(next);
    setDirection(n > 0 ? 'from-right' : 'from-left');
  };
  const pick = (day) => {
    setSelected(day);
    if (day.getMonth() === month.getMonth()) return;
    setMonth(monthOf(day));
    setDirection(day > month ? 'from-right' : 'from-left');
  };
  const on = (day) => tasks.filter((t) => sameDay(t.dueAt, day));
  const days = monthGrid(month);
  const due = on(selected);
  const done = due.filter((t) => t.completed).length;
  const newTask = () => navigate('/', { state: { create: true, dueAt: new Date(selected).setHours(18, 0, 0, 0) } });

  return (
    <main>
      <header>
        <div><h1>Track your tasks</h1><p className="muted">Pick a day to see what is due</p></div>
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="calendar-page">
        <section className="panel lime">
          <div className="panel-head">
            <h2 aria-live="polite">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
            <div className="row">
              <button className="round" aria-label="Previous month" onClick={() => move(-1)}><Icon name="left" /></button>
              <button className="round" aria-label="Next month" onClick={() => move(1)}><Icon name="right" /></button>
            </div>
          </div>
          <div key={month.getTime()} className={`month ${direction}`}>
            {days.slice(0, 7).map((d) => <span key={d.getDay()} className="weekday">{d.toLocaleDateString(undefined, { weekday: 'short' })}</span>)}
            {days.map((day) => {
              const count = on(day).length;
              const classes = ['date', day.getMonth() !== month.getMonth() && 'outside', sameDay(day, new Date()) && 'today'].filter(Boolean).join(' ');
              return (
                <button key={day.getTime()} className={classes} aria-pressed={sameDay(day, selected)} onClick={() => pick(day)}
                  aria-label={`${sameDay(day, new Date()) ? 'Today, ' : ''}${day.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}, ${count} ${count === 1 ? 'task' : 'tasks'}`}>
                  {day.getDate()}
                  <span className="date-count">{count > 0 && `${count} ${count === 1 ? 'task' : 'tasks'}`}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>{selected.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
              <p className="muted">{due.length ? `${done} of ${due.length} done` : 'Nothing due. Enjoy the free time!'}</p>
            </div>
            <button className="round accent" aria-label="New task on this day" onClick={newTask}><Icon name="plus" /></button>
          </div>
          {due.length > 0 && <div className="progress"><span style={{ width: `${(done / due.length) * 100}%` }} /></div>}
          <ul className="agenda" key={selected.getTime()}>
            {due.map((t) => (
              <li key={t._id}>
                <button className={t.completed ? 'done' : ''} onClick={() => navigate('/', { state: { open: t._id } })}>
                  <time>{new Date(t.dueAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</time>
                  <b>{t.title}</b>
                  <span className={`badge ${t.priority}`}>{t.priority[0].toUpperCase() + t.priority.slice(1)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
