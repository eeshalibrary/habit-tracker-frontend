import React, { useCallback, useEffect, useState } from "react";
import api, { errorText } from "../api";
import { colorOf, dayKey, daysAgo, isDone, stats } from "../habits";
import AddHabitForm from "./AddHabitForm";
import HabitDetail from "./HabitDetail";
import Ring from "./Ring";
import ValueForm from "./ValueForm";

// 4 day columns on phones, 7 on wider screens
const DAYS = [0, 1, 2, 3, 4, 5, 6];
const column = (n) => `w-11 shrink-0 text-center ${n > 3 ? "hidden sm:block" : ""}`;

function Dashboard({ username, onLogout }) {
  const [habits, setHabits] = useState(null);
  const [logs, setLogs] = useState({}); // { habitId: { "YYYY-MM-DD": value } }
  const [selected, setSelected] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/user/habit/${encodeURIComponent(username)}`);
      const entries = await Promise.all(
        data.map(async (habit) => {
          const res = await api.get(`/user/habit/logs/${habit.id}`, {
            params: { startDate: dayKey(daysAgo(365)), endDate: dayKey(new Date()) },
          });
          return [habit.id, Object.fromEntries(res.data.map((l) => [l.logDate, l.value]))];
        })
      );
      setLogs(Object.fromEntries(entries));
      setHabits(data);
      setError("");
    } catch (err) {
      setError(errorText(err, "Couldn't load your habits."));
    }
  }, [username]);

  useEffect(() => {
    load();
  }, [load]);

  const setLog = (habitId, date, value) =>
    setLogs((all) => ({ ...all, [habitId]: { ...all[habitId], [date]: value } }));

  // Show the tick straight away, and undo it if the server rejects it
  const save = (habit, date, value) => {
    const previous = logs[habit.id]?.[date];
    setLog(habit.id, date, value);
    setError("");
    api.post("/user/habit/logs", { habitId: habit.id, value, date }).catch((err) => {
      setLog(habit.id, date, previous);
      setError(errorText(err, "Couldn't save that entry."));
    });
  };

  const tap = (habit, date) => {
    const value = logs[habit.id]?.[date];
    if (habit.trackingType === "NUMERICAL") setEditing({ habit, date, value });
    else save(habit, date, isDone(habit, value) ? "false" : "true");
  };

  const habit = habits?.find((h) => h.id === selected);

  return (
    <div className="mx-auto max-w-2xl p-3 sm:p-6">
      {error && (
        <p role="alert" className="mb-3 rounded bg-red-950 p-3 text-sm text-red-300">
          {error} <button onClick={load} className="underline">Reload</button>
        </p>
      )}

      {habit ? (
        <HabitDetail
          habit={habit}
          logs={logs[habit.id] || {}}
          onBack={() => setSelected(null)}
          onDeleted={() => {
            setSelected(null);
            load();
          }}
        />
      ) : (
        <>
          <header className="mb-4 flex items-center gap-2">
            <h1 className="flex-1 text-xl font-semibold">Habits</h1>
            <button onClick={onLogout} className="ghost">Log out ({username})</button>
            <button onClick={() => setAdding(true)} className="primary" aria-label="Add habit">+</button>
          </header>

          {!habits && !error && <p className="muted">Loading… the server can take a minute to wake up.</p>}
          {habits?.length === 0 && <p className="muted">No habits yet. Tap + to add your first one.</p>}

          {habits?.length > 0 && (
            <>
              <div className="muted flex px-2 pb-1">
                <span className="flex-1" />
                {DAYS.map((n) => (
                  <span key={n} className={column(n)}>
                    {daysAgo(n).toLocaleDateString(undefined, { weekday: "short" })}
                    <br />
                    {daysAgo(n).getDate()}
                  </span>
                ))}
              </div>
              <ul className="space-y-1">
                {habits.map((h) => (
                  <li key={h.id} className="flex items-center rounded bg-neutral-800 px-2">
                    <button onClick={() => setSelected(h.id)} className="flex min-w-0 flex-1 items-center gap-2 py-3 text-left">
                      <Ring percent={stats(h, logs[h.id] || {}).score} color={colorOf(h)} />
                      <span className="truncate" style={{ color: colorOf(h) }}>{h.name}</span>
                    </button>
                    {DAYS.map((n) => {
                      const date = dayKey(daysAgo(n));
                      const value = logs[h.id]?.[date];
                      const done = isDone(h, value);
                      const mark = h.trackingType === "NUMERICAL" ? value ?? "·" : done ? "✓" : value ? "✕" : "·";
                      return (
                        <button
                          key={n}
                          onClick={() => tap(h, date)}
                          aria-label={`${h.name} ${date}: ${value ?? "not logged"}`}
                          className={`${column(n)} self-stretch font-bold hover:bg-neutral-700`}
                          style={{ color: done ? colorOf(h) : "#737373" }}
                        >
                          {mark}
                        </button>
                      );
                    })}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      {adding && (
        <AddHabitForm
          username={username}
          onClose={() => setAdding(false)}
          onHabitAdded={() => {
            setAdding(false);
            load();
          }}
        />
      )}
      {editing && (
        <ValueForm
          habit={editing.habit}
          date={editing.date}
          initial={editing.value}
          onClose={() => setEditing(null)}
          onSave={(value) => save(editing.habit, editing.date, value)}
        />
      )}
    </div>
  );
}

export default Dashboard;
