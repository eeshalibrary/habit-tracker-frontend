export const COLORS = ["#4fc3f7", "#81c784", "#ffb74d", "#e57373", "#ba68c8", "#fff176", "#4db6ac", "#f06292"];

export const colorOf = (habit) => habit.color || COLORS[habit.id % COLORS.length];

// Local calendar date as YYYY-MM-DD (toISOString would give the UTC date)
export const dayKey = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");

export const daysAgo = (n, from = new Date()) =>
  new Date(from.getFullYear(), from.getMonth(), from.getDate() - n);

// Yes/no habits are done on "true"; number habits are done on any logged value
export const isDone = (habit, value) =>
  value !== undefined && (habit.trackingType !== "BOOLEAN" || value.toLowerCase() === "true");

// 0 = not done, 1-4 = shade, higher numbers in the habit's range are stronger
export const level = (habit, value) => {
  if (!isDone(habit, value)) return 0;
  if (habit.trackingType === "BOOLEAN" || !(habit.high > habit.low)) return 4;
  return 1 + Math.round((3 * (Number(value) - habit.low)) / (habit.high - habit.low));
};

export function stats(habit, logs, today = new Date()) {
  const done = (n) => isDone(habit, logs[dayKey(daysAgo(n, today))]);
  const first = Object.keys(logs).sort()[0];

  // Days since the first entry (up to a year), so new habits aren't penalised
  let tracked = 1;
  while (tracked < 365 && first && dayKey(daysAgo(tracked, today)) >= first) tracked++;

  // Today not being ticked yet doesn't break the streak
  let streak = 0;
  for (let n = done(0) ? 0 : 1; done(n); n++) streak++;

  let best = 0;
  let run = 0;
  let total = 0;
  for (let n = 0; n < tracked; n++) {
    run = done(n) ? run + 1 : 0;
    best = Math.max(best, run);
    if (done(n)) total++;
  }

  const window = Math.min(tracked, 30);
  let recent = 0;
  for (let n = 0; n < window; n++) if (done(n)) recent++;

  return { streak, best, total, score: Math.round((100 * recent) / window) };
}
