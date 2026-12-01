import assert from "node:assert/strict";
import test from "node:test";
import { getFoodOpenStatus } from "../lib/food-hours.ts";

const overnight = { open: "18:00", close: "02:00" };
const daytime = { open: "10:00", close: "20:00" };

// Explicit offsets keep these checks independent of the computer's time zone.
const cases = [
  ["uses yesterday's closing time", { monday: overnight, tuesday: daytime }, "2026-11-24T01:00:00-07:00", true, "Open now · closes 2:00 AM"],
  ["carries overnight hours into a closed day", { monday: overnight, tuesday: null }, "2026-11-24T01:00:00-07:00", true, "Open now · closes 2:00 AM"],
  ["carries overnight hours into a day with missing hours", { monday: overnight }, "2026-11-24T01:00:00-07:00", true, "Open now · closes 2:00 AM"],
  ["excludes the exact overnight closing time", { monday: overnight, tuesday: null }, "2026-11-24T02:00:00-07:00", false, "Closed today"],
  ["does not use tonight's shift before it opens", { monday: daytime, tuesday: overnight }, "2026-11-24T01:00:00-07:00", false, "Closed now"],
  ["opens at the start of tonight's shift", { tuesday: overnight }, "2026-11-24T18:00:00-07:00", true, "Open now · closes 2:00 AM"],
  ["wraps from Sunday to Monday", { sunday: overnight, monday: null }, "2026-11-23T01:00:00-07:00", true, "Open now · closes 2:00 AM"],
  ["leaves a missing weekday unknown", { monday: daytime }, "2026-11-24T12:00:00-07:00", null, "Hours not listed"],
  ["leaves an empty schedule unknown", {}, "2026-11-24T12:00:00-07:00", null, "Hours not listed"],
  ["preserves explicit closed days", { tuesday: null }, "2026-11-24T12:00:00-07:00", false, "Closed today"],
  ["preserves daytime opening hours", { tuesday: daytime }, "2026-11-24T12:00:00-07:00", true, "Open now · closes 8:00 PM"],
  ["excludes the exact daytime closing time", { tuesday: daytime }, "2026-11-24T20:00:00-07:00", false, "Closed now"],
  ["preserves 24-hour days", { tuesday: { open: "00:00", close: "00:00" } }, "2026-11-24T03:00:00-07:00", true, "Open now · 24 hours"],
  ["ends a midnight closing at midnight", { monday: { open: "18:00", close: "00:00" }, tuesday: null }, "2026-11-24T00:00:00-07:00", false, "Closed today"],
  ["uses Rexburg time during daylight saving time", { monday: overnight, tuesday: null }, "2026-07-07T07:00:00Z", true, "Open now · closes 2:00 AM"],
  ["handles missing hours", null, "2026-11-24T12:00:00-07:00", null, "Hours not listed"],
];

for (const [name, hours, instant, open, label] of cases) {
  test(name, () => {
    assert.deepEqual(getFoodOpenStatus(hours, new Date(instant)), { open, label });
  });
}

test("handles an unavailable clock", () => {
  assert.deepEqual(getFoodOpenStatus({ tuesday: daytime }, null), {
    open: null,
    label: "Hours not listed",
  });
});
