// Offline quick add: reads "DBMS revision friday 6pm high" without any AI.
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export function parseQuickAdd(text, now = new Date()) {
  let title = ` ${text} `;
  const take = (regex) => {
    const match = title.match(regex);
    if (match) title = title.replace(regex, ' ');
    return match;
  };

  const priority = take(/\s(high|medium|low)(?: priority)?(?=\s)/i)?.[1].toLowerCase() ?? 'medium';
  const due = new Date(now);
  let dated = false;

  const relative = take(/\s(today|tomorrow)(?=\s)/i);
  const weekday = !relative && take(new RegExp(`\\s(?:on |next )?(${DAYS.join('|')})(?=\\s)`, 'i'));
  if (relative) {
    if (relative[1].toLowerCase() === 'tomorrow') due.setDate(due.getDate() + 1);
    dated = true;
  } else if (weekday) {
    const ahead = (DAYS.indexOf(weekday[1].toLowerCase()) - due.getDay() + 7) % 7 || 7;
    due.setDate(due.getDate() + ahead);
    dated = true;
  }

  const time = take(/\s(?:at )?(1[0-2]|0?[1-9])(?::([0-5]\d))?\s?(am|pm)(?=\s)/i);
  if (time) {
    const hour = (Number(time[1]) % 12) + (time[3].toLowerCase() === 'pm' ? 12 : 0);
    due.setHours(hour, Number(time[2] || 0), 0, 0);
    if (!dated && due <= now) due.setDate(due.getDate() + 1);
  } else {
    due.setHours(23, 59, 0, 0);
  }

  return { title: title.replace(/\s+/g, ' ').trim(), priority, dueAt: due };
}
