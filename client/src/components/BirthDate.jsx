import { useState } from 'react';

const pad = (n) => String(n).padStart(2, '0');
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const MONTHS = range(0, 11).map((m) => new Date(2000, m, 1).toLocaleDateString(undefined, { month: 'long' }));
const YEAR = new Date().getFullYear();

// Optional. Three menus, because a calendar is slow for dates many years back.
// The form gets "1999-04-23", or nothing. Once one part is picked, the others are needed too.
export default function BirthDate({ defaultValue = '' }) {
  const [[year, month, day], setParts] = useState(() => (defaultValue ? defaultValue.split('-').map(Number) : ['', '', '']));
  const some = Boolean(year || month || day);
  const all = Boolean(year && month && day);
  const daysIn = (y, m) => (m ? new Date(y || 2000, m, 0).getDate() : 31);

  const set = (part) => (event) => {
    const next = { year, month, day, [part]: Number(event.target.value) || '' };
    // 31 becomes 30 or 28 when the new month is shorter.
    if (next.day > daysIn(next.year, next.month)) next.day = daysIn(next.year, next.month);
    setParts([next.year, next.month, next.day]);
  };

  return (
    <div className="field" role="group" aria-labelledby="birth-label">
      <span id="birth-label">Birth date <small className="muted">(optional)</small></span>
      <input type="hidden" name="birthDate" value={all ? `${year}-${pad(month)}-${pad(day)}` : ''} />
      <div className="birth">
        <select aria-label="Day" value={day} onChange={set('day')} required={some} autoComplete="bday-day">
          <option value="">Day</option>
          {range(1, daysIn(year, month)).map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select aria-label="Month" value={month} onChange={set('month')} required={some} autoComplete="bday-month">
          <option value="">Month</option>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
        <select aria-label="Year" value={year} onChange={set('year')} required={some} autoComplete="bday-year">
          <option value="">Year</option>
          {range(0, 120).map((n) => <option key={n} value={YEAR - n}>{YEAR - n}</option>)}
        </select>
      </div>
    </div>
  );
}
