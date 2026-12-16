// Deadline reality check: plain arithmetic, no AI, so every warning can be explained.
const MIN_SAMPLES = 3;

export function paceFactor(history) {
  const ratios = history
    .filter((t) => t.estimateMinutes > 0 && t.actualMinutes > 0)
    .map((t) => t.actualMinutes / t.estimateMinutes)
    .sort((a, b) => a - b);
  if (ratios.length < MIN_SAMPLES) return { factor: 1, samples: ratios.length, learned: false };
  const mid = Math.floor(ratios.length / 2);
  const median = ratios.length % 2 ? ratios[mid] : (ratios[mid - 1] + ratios[mid]) / 2;
  return { factor: Math.round(median * 100) / 100, samples: ratios.length, learned: true };
}

/**
 * Walks unfinished tasks in due order. A task is at risk when the predicted work
 * due up to and including it is more than the free time before its deadline.
 */
export function atRisk(pending, factor, dailyHours, now = new Date()) {
  let needed = 0;
  const risks = [];
  const upcoming = pending
    .filter((t) => t.estimateMinutes > 0 && t.dueAt > now)
    .sort((a, b) => a.dueAt - b.dueAt);
  for (const task of upcoming) {
    needed += task.estimateMinutes * factor;
    const available = ((task.dueAt - now) / 86_400_000) * dailyHours * 60;
    if (needed > available) {
      risks.push({
        id: String(task._id),
        title: task.title,
        neededMinutes: Math.round(needed),
        availableMinutes: Math.round(available),
      });
    }
  }
  return risks;
}
