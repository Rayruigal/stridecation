import { describe, it, expect } from "vitest";
import { raceDateToUtc, deadlineToUtc, calendarDateInTz, zonedWallToUtc } from "./datetime";

// Guards the Phase 0 timezone bug: a date-only value must round-trip to the SAME
// calendar date in edition.timezone, including negative-offset (western) zones
// where a fixed UTC hour would roll the date back a day.
describe("raceDateToUtc round-trips the calendar date in the edition timezone", () => {
  const cases: [string, string][] = [
    ["2026-10-11", "America/Chicago"], // −5/−6, the regression case
    ["2026-10-11", "America/Los_Angeles"], // −7/−8
    ["2026-12-06", "Europe/Madrid"], // +1
    ["2027-03-07", "Asia/Tokyo"], // +9
    ["2026-11-21", "Pacific/Auckland"], // +13, the eastern extreme
    ["2026-10-18", "Africa/Johannesburg"], // +2, no DST
  ];
  for (const [date, tz] of cases) {
    it(`${date} @ ${tz}`, () => {
      expect(calendarDateInTz(raceDateToUtc(date, tz), tz)).toBe(date);
    });
  }
});

describe("deadlineToUtc is end-of-day in the edition timezone", () => {
  it("Chicago lottery deadline stays on Jul 16, not Jul 15", () => {
    const d = deadlineToUtc("2026-07-16", "America/Chicago");
    expect(calendarDateInTz(d, "America/Chicago")).toBe("2026-07-16");
    // end of day, not start
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Chicago",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(d);
    expect(parts).toBe("23");
  });
});

describe("zonedWallToUtc", () => {
  it("materializes the requested wall-clock time as a UTC instant", () => {
    // 2026-12-06 12:00 in Madrid (UTC+1 in winter) → 11:00Z
    const d = zonedWallToUtc("2026-12-06", "Europe/Madrid", { hour: 12, minute: 0, second: 0, ms: 0 });
    expect(d.toISOString()).toBe("2026-12-06T11:00:00.000Z");
  });
});
