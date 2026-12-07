import { dayKey, isDone, level, stats } from "./habits";

const yesNo = { trackingType: "BOOLEAN" };

test("a No entry does not count as done", () => {
  expect(isDone(yesNo, "false")).toBe(false);
  expect(level(yesNo, "false")).toBe(0);
});

test("dates use the local calendar day", () => {
  expect(dayKey(new Date(2026, 11, 7, 1, 0))).toBe("2026-12-07");
});

test("streak survives an unticked today", () => {
  const logs = { "2026-12-04": "false", "2026-12-05": "true", "2026-12-06": "true" };
  expect(stats(yesNo, logs, new Date(2026, 11, 7))).toEqual({ streak: 2, best: 2, total: 2, score: 50 });
});
