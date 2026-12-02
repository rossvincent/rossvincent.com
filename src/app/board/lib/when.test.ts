import { test } from "node:test";
import assert from "node:assert/strict";
import { longDate, pickedLabel } from "./when.ts";

// The times in ACTIVE.md are London clock times with no zone written on
// them. These tests build "now" from local clock parts for the same reason.
const at = (y: number, mo: number, d: number, h = 9, mi = 0) =>
  new Date(y, mo - 1, d, h, mi).getTime();

test("longDate writes a date as day and month", () => {
  assert.equal(longDate("2026-11-28"), "28 November");
  assert.equal(longDate("2026-12-01T12:14"), "1 December");
  assert.equal(longDate("not a date"), "not a date");
});

test("before the page knows the time, it shows the plain date", () => {
  assert.deepEqual(pickedLabel("2026-12-01T12:14", null), { text: "1 December, 12:14", stale: false });
});

test("today, yesterday and older picks", () => {
  assert.deepEqual(pickedLabel("2026-12-02T08:05", at(2026, 12, 2)), { text: "Today, 08:05", stale: false });
  assert.deepEqual(pickedLabel("2026-12-01T12:14", at(2026, 12, 2)), { text: "Yesterday, 12:14", stale: false });
  assert.deepEqual(pickedLabel("2026-11-30T12:14", at(2026, 12, 2)), { text: "2 days ago, 12:14", stale: false });
  assert.deepEqual(pickedLabel("2026-11-29T12:14", at(2026, 12, 2)), { text: "3 days ago, 12:14", stale: true });
});

test("a pick just before midnight is yesterday a few minutes later", () => {
  assert.equal(pickedLabel("2026-12-01T23:55", at(2026, 12, 2, 0, 5)).text, "Yesterday, 23:55");
});

test("a missing pick time is flagged", () => {
  assert.deepEqual(pickedLabel("", at(2026, 12, 2)), { text: "Not recorded", stale: true });
});
