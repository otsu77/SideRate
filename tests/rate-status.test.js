const test = require("node:test");
const assert = require("node:assert/strict");
const { formatRateTimestamp } = require("../extension/rate-status.js");

test("formats a rate fetch timestamp as ISO date and local time with time zone", () => {
  const formatted = formatRateTimestamp(Date.UTC(2026, 8, 28, 12, 30, 20), "UTC");
  assert.equal(formatted.date, "2026-09-28");
  assert.match(formatted.time, /^12:30:20 (UTC|GMT)$/);
});

test("does not format an invalid rate fetch timestamp", () => {
  assert.equal(formatRateTimestamp(Number.NaN, "UTC"), null);
});
