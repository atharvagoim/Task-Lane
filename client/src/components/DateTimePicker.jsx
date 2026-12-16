import { useEffect, useRef, useState } from 'react';
import { toLocalInput } from '../api.js';
import { addDays, monthGrid, sameDay } from '../dates.js';
import Icon from './Icon.jsx';

const TWELVE_HOUR = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 ?? false;
const pad = (n) => String(n).padStart(2, '0');
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const monthOf = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

// One scrolling list of the time. Arrow keys move through it.
function Column({ label, options, value, onChange }) {
  const list = useRef(null);
  const index = options.findIndex((o) => o.value === value);
  useEffect(() => {
    const picked = list.current.children[index];
    // Scrolls only the list, never the form around it.
    if (picked) list.current.scrollTop = picked.offsetTop - (list.current.clientHeight - picked.offsetHeight) / 2;
  }, [index]);

  const onKeyDown = (event) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    onChange(options[(index + step + options.length) % options.length].value);
  };
  return (
    <div ref={list} className="time-list" role="listbox" tabIndex={0} aria-label={label} onKeyDown={onKeyDown}
      aria-activedescendant={index >= 0 ? `${label}-${value}` : undefined}>
      {options.map((o) => (
        <div key={o.value} id={`${label}-${o.value}`} role="option" aria-selected={o.value === value} onClick={() => onChange(o.value)}>{o.text}</div>
      ))}
    </div>
  );
}

// A date and time field that opens inside the form. The value goes into the form as "2026-12-18T18:00".
export default function DateTimePicker({ name, label, defaultValue }) {
  const [date, setDate] = useState(() => (defaultValue ? new Date(defaultValue) : null));
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => monthOf(date ?? new Date()));
  const grid = useRef(null);
  const panel = useRef(null);
  const moved = useRef(false);

  useEffect(() => {
    if (open) panel.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [open]);
  // After an arrow key, the focus follows to the new day.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector('[aria-pressed="true"]')?.focus();
  }, [date]);

  // The first pick starts at 6 in the evening, or at the next full hour when that has passed.
  const start = () => {
    const now = new Date();
    const evening = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18);
    return evening > now ? evening : new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1);
  };
  const base = date ?? start();
  const pickDay = (day) => {
    setDate(new Date(day.getFullYear(), day.getMonth(), day.getDate(), base.getHours(), base.getMinutes()));
    setMonth(monthOf(day));
  };
  const pickTime = (hours, minutes) => setDate(new Date(base.getFullYear(), base.getMonth(), base.getDate(), hours, minutes));

  const hours = base.getHours();
  const afternoon = hours >= 12;
  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (!step) return;
    event.preventDefault();
    moved.current = true;
    pickDay(addDays(base, step));
  };
  const days = monthGrid(month);
  const tabDay = days.find((d) => sameDay(d, base)) ?? days.find((d) => d.getDate() === 1);
  const move = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <div className="field">
      <span id={`${name}-label`}>{label}</span>
      <input type="hidden" name={name} value={date ? toLocalInput(date) : ''} />
      <button type="button" className="date-field" aria-expanded={open} aria-describedby={`${name}-label`} onClick={() => setOpen(!open)}>
        {date ? date.toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : <span className="muted">Choose a date and time</span>}
        <Icon name="calendar" />
      </button>
      {open && (
        <div ref={panel} className="picker">
          <div className="picker-head">
            <strong aria-live="polite">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</strong>
            <button type="button" className="icon" aria-label="Previous month" onClick={() => move(-1)}><Icon name="left" /></button>
            <button type="button" className="icon" aria-label="Next month" onClick={() => move(1)}><Icon name="right" /></button>
          </div>
          <div ref={grid} className="picker-days" onKeyDown={onKeyDown}>
            {days.slice(0, 7).map((d) => <small key={d.getDay()}>{d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2)}</small>)}
            {days.map((day) => (
              <button key={day.getTime()} type="button" aria-pressed={Boolean(date) && sameDay(day, date)} tabIndex={day === tabDay ? 0 : -1}
                className={[day.getMonth() !== month.getMonth() && 'outside', sameDay(day, new Date()) && 'today'].filter(Boolean).join(' ')}
                aria-label={day.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })} onClick={() => pickDay(day)}>
                {day.getDate()}
              </button>
            ))}
          </div>
          <div className="picker-time">
            {TWELVE_HOUR ? (
              <Column label="Hour" value={hours % 12 || 12} options={range(1, 12).map((h) => ({ value: h, text: pad(h) }))}
                onChange={(h) => pickTime((h % 12) + (afternoon ? 12 : 0), base.getMinutes())} />
            ) : (
              <Column label="Hour" value={hours} options={range(0, 23).map((h) => ({ value: h, text: pad(h) }))} onChange={(h) => pickTime(h, base.getMinutes())} />
            )}
            <Column label="Minute" value={base.getMinutes()} options={range(0, 59).map((m) => ({ value: m, text: pad(m) }))} onChange={(m) => pickTime(hours, m)} />
            {TWELVE_HOUR && (
              <Column label="AM or PM" value={afternoon ? 'PM' : 'AM'} options={['AM', 'PM'].map((p) => ({ value: p, text: p }))}
                onChange={(p) => pickTime((hours % 12) + (p === 'PM' ? 12 : 0), base.getMinutes())} />
            )}
          </div>
          <div className="picker-foot">
            <button type="button" className="link" onClick={() => setDate(null)}>Clear</button>
            <button type="button" className="link" onClick={() => pickDay(new Date())}>Today</button>
            <button type="button" className="dark" onClick={() => { if (!date) setDate(base); setOpen(false); }}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
