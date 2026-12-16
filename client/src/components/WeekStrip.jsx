import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { addDays, mondayOf, sameDay } from '../dates.js';

const WEEKS_BACK = 8;
const WEEKS_AHEAD = 26;
const START = WEEKS_BACK * 7; // this week's Monday

// Filters the list to one day. The days slide sideways: swipe on touch screens, or drag with a mouse.
// Picking a day turns the filter on. Picking it again, or using the switch, turns it off.
export default function WeekStrip({ selected, onPick }) {
  const strip = useRef(null);
  const drag = useRef(null);
  const touching = useRef(false);
  const resting = useRef(START); // the day the strip last settled on
  const settle = useRef(null);
  const movedAt = useRef(-Infinity); // when the user last moved the strip
  const [first, setFirst] = useState(START); // the leftmost visible day
  const days = useMemo(() => {
    const monday = addDays(mondayOf(new Date()), -START);
    return Array.from({ length: (WEEKS_BACK + WEEKS_AHEAD) * 7 }, (_, i) => addDays(monday, i));
  }, []);
  const today = days.findIndex((day) => sameDay(day, new Date()));

  // The black circle glides to the picked day, and fades out where it was when the filter is cleared.
  const picked = selected ? days.findIndex((day) => sameDay(day, selected)) : -1;
  const [lastPicked, setLastPicked] = useState(picked >= 0 ? picked : today);
  if (picked >= 0 && picked !== lastPicked) setLastPicked(picked);
  // Tab reaches one day only, and the arrow keys move between days.
  const [tabStop, setTabStop] = useState(today);

  const dayWidth = () => strip.current.clientWidth / 7;
  const slideTo = (wanted, behavior = 'smooth') => {
    const index = Math.min(Math.max(wanted, 0), days.length - 7);
    resting.current = index;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    strip.current.scrollTo({ left: index * dayWidth(), behavior: still ? 'instant' : behavior });
  };

  // Keeps the same day in place when the width changes, for example when a phone is turned.
  useLayoutEffect(() => {
    slideTo(START, 'instant');
    const observer = new ResizeObserver(() => slideTo(resting.current, 'instant'));
    observer.observe(strip.current);
    return () => {
      observer.disconnect();
      clearTimeout(settle.current);
    };
  }, []);

  const userMoves = () => { movedAt.current = performance.now(); };

  // Once sliding stops, lines up with the nearest day. If the user did not move it, it goes back instead:
  // browsers can shift the position when the window is squeezed, for example while printing. CSS snapping is not used because
  // browsers snap back to the old day whenever the strip is redrawn.
  const onScroll = () => {
    setFirst(Math.max(0, Math.round(strip.current.scrollLeft / dayWidth())));
    // A swipe keeps gliding after the finger is lifted, and still counts as the user's.
    if (performance.now() - movedAt.current < 400) userMoves();
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      if (!strip.current || drag.current?.moved || touching.current) return;
      const byUser = performance.now() - movedAt.current < 600;
      const nearest = byUser ? Math.round(strip.current.scrollLeft / dayWidth()) : resting.current;
      if (Math.abs(strip.current.scrollLeft - nearest * dayWidth()) > 1.5) slideTo(nearest, byUser ? 'smooth' : 'instant');
      else resting.current = nearest;
    }, 130);
  };
  const touch = (active) => () => {
    touching.current = active;
    if (!active) onScroll();
  };

  // Mouse dragging. Touch screens slide natively.
  useEffect(() => {
    const move = (event) => {
      const d = drag.current;
      if (!d) return;
      const distance = event.clientX - d.x;
      if (!d.moved && Math.abs(distance) < 6) return;
      d.moved = true;
      strip.current.classList.add('dragging');
      d.speed = (event.clientX - d.lastX) / Math.max(event.timeStamp - d.lastTime, 1);
      d.lastX = event.clientX;
      d.lastTime = event.timeStamp;
      strip.current.scrollLeft = d.scroll - distance;
    };
    const up = (event) => {
      const d = drag.current;
      drag.current = null;
      if (!d?.moved) return;
      // Carries on a little in the direction of the drag, then settles on a day.
      const speed = event.timeStamp - d.lastTime > 80 ? 0 : d.speed;
      slideTo(Math.round((strip.current.scrollLeft - speed * 220) / dayWidth()));
      strip.current.classList.remove('dragging');
      // The click that follows a drag must not pick a day.
      const cancel = (e) => { e.stopPropagation(); e.preventDefault(); };
      window.addEventListener('click', cancel, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', cancel, { capture: true }), 0);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);

  const startDrag = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag.current = { x: event.clientX, lastX: event.clientX, lastTime: event.timeStamp, scroll: strip.current.scrollLeft, speed: 0, moved: false };
  };

  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    const next = tabStop + step;
    if (!step || !days[next]) return;
    event.preventDefault();
    setTabStop(next);
    strip.current.querySelectorAll('button')[next].focus();
  };

  const buttons = useMemo(() => days.map((day, i) => (
    <button key={i} className={i === today ? 'today' : ''} aria-pressed={i === picked} tabIndex={i === tabStop ? 0 : -1}
      aria-label={day.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
      onClick={() => { setTabStop(i); onPick(i === picked ? null : day); }}>
      <span>{day.toLocaleDateString(undefined, { weekday: 'short' })}</span>
      <b>{day.getDate()}</b>
    </button>
  )), [days, today, picked, tabStop, onPick]);

  // Turning the filter on uses the last picked day, or today at first, and brings it into view.
  const toggle = () => {
    if (picked >= 0) return onPick(null);
    onPick(days[lastPicked]);
    setTabStop(lastPicked);
    if (lastPicked < first || lastPicked > first + 6) slideTo(lastPicked - 3);
  };

  const todayHidden = today < first || today > first + 6;
  return (
    <section className="week-strip" aria-label="Filter by due date">
      <div className="week-head">
        <h2>{days[Math.min(first + 3, days.length - 1)].toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
        <div className="row">
          {todayHidden && <button className="link" onClick={() => slideTo(START)}>Today</button>}
          <button type="button" role="switch" aria-checked={picked >= 0} className="switch" onClick={toggle}>By date<i aria-hidden="true" /></button>
        </div>
      </div>
      <div ref={strip} className="week-days" onPointerDown={startDrag} onKeyDown={onKeyDown}
        onScroll={onScroll} onWheel={userMoves} onTouchMove={userMoves} onFocus={userMoves} onTouchStart={touch(true)} onTouchEnd={touch(false)} onTouchCancel={touch(false)}>
        <i className="week-dot" aria-hidden="true" data-on={picked >= 0} style={{ '--day': lastPicked }} />
        {buttons}
      </div>
    </section>
  );
}
