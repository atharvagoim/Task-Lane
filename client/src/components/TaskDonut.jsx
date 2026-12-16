import { useId } from 'react';
import { donutSegments, pointOnRing } from '../donut.js';
import { useCount } from '../motion.js';

const RADIUS = 42;
const WIDTH = 17;
const OUTER = RADIUS + WIDTH / 2;
const INNER = RADIUS - WIDTH / 2;
// Half the ring's thickness, as a percentage of the way round.
const CAP = (WIDTH / 2 / (2 * Math.PI * RADIUS)) * 100;
const ICONS = {
  completed: 'M5 12.5l4.5 4.5L19 7.5',
  pending: 'M12 6.5V12l3.5 2.5M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18',
};

// A full ring has no dashes, because a thin line would show where its two ends meet.
const Arc = ({ start, size, ...props }) => (
  <circle r={RADIUS} pathLength="100" strokeWidth={WIDTH} strokeDasharray={size < 100 ? `${size} 100` : undefined} transform={`rotate(${-90 + start * 3.6})`} {...props} />
);
const ring = (r) => `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`;

// Completed and pending together make up every task; overdue tasks are pending. Only shown when there are tasks.
// Clicking a section filters the list. The buttons above the list do the same for keyboards.
export default function TaskDonut({ counts, onPick }) {
  const clip = useId();
  const total = counts.pending + counts.completed;
  const done = useCount(counts.completed);
  const segments = donutSegments([
    { status: 'completed', label: 'Completed', count: counts.completed },
    { status: 'pending', label: 'Pending', count: counts.pending },
  ]);
  const summary = `Progress: ${segments.map((s) => `${s.count} of ${total} ${s.label.toLowerCase()}`).join(', ')}`;

  return (
    <svg className="donut" viewBox="-52 -52 104 104" role="img" aria-label={summary}>
      <clipPath id={clip}><path d={ring(OUTER) + ring(INNER)} clipRule="evenodd" /></clipPath>
      {/* The ring draws itself once, from the top. */}
      <mask id={`${clip}-draw`} maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120">
        <circle className="draw" r={RADIUS} pathLength="100" strokeWidth={WIDTH + 4} transform="rotate(-90)" />
      </mask>
      <g className="ring"><g mask={`url(#${clip}-draw)`}><g clipPath={`url(#${clip})`}>
        {segments.map((s) => <Arc key={s.status} start={s.start} size={s.size} className={s.status} />)}
        {segments.map((s) => {
          const end = pointOnRing(s.start + s.size, RADIUS);
          const tail = Math.min(s.size, CAP * 2.5);
          return (
            <g key={s.status} className="segment" data-status={s.status} onClick={() => onPick(s.status)}>
              <title>{`${s.label}: ${s.count}/${total} (${Math.round(s.size)}%)`}</title>
              <Arc start={s.start + CAP} size={Math.max(s.size - CAP, 0)} className="hit" />
              {/* The rounded end sits on top of the next segment, with a soft shadow. */}
              {segments.length > 1 && <circle cx={end.x} cy={end.y} r={WIDTH / 2} className={`cap ${s.status}`} />}
              {segments.length > 1 && <Arc start={s.start + s.size - tail} size={tail} className={s.status} />}
              <path d={ICONS[s.status]} className="glyph" transform={`translate(${end.x - 4.5} ${end.y - 4.5}) scale(0.375)`} />
            </g>
          );
        })}
      </g></g></g>
      <text y="1" className="donut-count">{done}/{total}</text>
      <text y="13" className="donut-label">done</text>
    </svg>
  );
}
