import React, { useState } from "react";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import api, { errorText } from "../api";
import { colorOf, dayKey, daysAgo, isDone, level, stats } from "../habits";
import Ring from "./Ring";

function HabitDetail({ habit, logs, onBack, onDeleted }) {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const color = colorOf(habit);
  const { score, streak, best, total } = stats(habit, logs);

  // Days done in each of the last 12 seven-day blocks, oldest first
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const start = (11 - i) * 7;
    let count = 0;
    for (let n = start; n < start + 7; n++) if (isDone(habit, logs[dayKey(daysAgo(n))])) count++;
    return { count, label: daysAgo(start + 6).toLocaleDateString(undefined, { day: "numeric", month: "short" }) };
  });

  const fetchInsight = () => {
    setLoading(true);
    setError("");
    api
      .get(`/habits/${habit.id}/insights`)
      .then((res) => setInsight(res.data))
      .catch((err) => setError(errorText(err, "Couldn't get an insight.")))
      .finally(() => setLoading(false));
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete "${habit.name}" and all its history?`)) return;
    api
      .delete(`/user/habit/${habit.id}`)
      .then(onDeleted)
      .catch((err) => setError(errorText(err, "Couldn't delete the habit.")));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="ghost" aria-label="Back">←</button>
        <h1 className="flex-1 truncate text-xl font-semibold" style={{ color }}>{habit.name}</h1>
        <button onClick={handleDelete} className="ghost text-red-400">Delete</button>
      </div>

      <section className="card flex items-center justify-between text-center">
        <Ring percent={score} color={color} size={56} />
        {[[`${score}%`, "30 days"], [streak, "Streak"], [best, "Best"], [total, "Total"]].map(([n, label]) => (
          <div key={label}>
            <div className="text-xl font-semibold" style={{ color }}>{n}</div>
            <div className="muted">{label}</div>
          </div>
        ))}
      </section>

      <section className="card">
        <h2 className="mb-3 font-medium">Days done per week</h2>
        <div className="flex h-28 items-end gap-1">
          {weeks.map((w) => (
            <div key={w.label} className="flex h-full flex-1 flex-col justify-end" title={`From ${w.label}: ${w.count} of 7`}>
              <span className="muted text-center">{w.count}</span>
              <div className="rounded-t" style={{ height: `${(w.count / 7) * 75}%`, minHeight: 2, background: color }} />
            </div>
          ))}
        </div>
      </section>

      <section className="card overflow-x-auto">
        <h2 className="mb-3 font-medium">Past year</h2>
        <div className="min-w-[600px]" style={{ "--habit": color }}>
          <CalendarHeatmap
            startDate={daysAgo(365)}
            endDate={new Date()}
            values={Object.entries(logs).map(([date, value]) => ({ date, value }))}
            classForValue={(v) => `level-${v ? level(habit, v.value) : 0}`}
            titleForValue={(v) => (v ? `${v.date}: ${v.value}` : "")}
          />
        </div>
      </section>

      <section className="card">
        <button onClick={fetchInsight} disabled={loading} className="primary">
          {loading ? "Thinking…" : "✨ Get AI insight"}
        </button>
        {insight && <p className="mt-3 text-sm text-neutral-300">{insight}</p>}
        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      </section>
    </div>
  );
}

export default HabitDetail;
