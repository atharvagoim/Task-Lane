export const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
export const startOfWeek = (date) => addDays(date, -date.getDay());
export const mondayOf = (date) => addDays(date, -((date.getDay() + 6) % 7));
export const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

// The weeks shown for a month, including the neighbouring days that complete them.
export function monthGrid(month) {
  const first = startOfWeek(new Date(month.getFullYear(), month.getMonth(), 1));
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const days = [];
  for (let day = first; day <= last || days.length % 7; day = addDays(day, 1)) days.push(day);
  return days;
}
