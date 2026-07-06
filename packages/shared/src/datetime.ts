// @stridecation/shared — timezone-correct date helpers.
// A date-only value (race day, a tier/lottery deadline) is meaningless without a
// timezone: "2026-10-11" in Chicago is a different instant than in Tokyo, and
// storing it at a fixed UTC hour rolls the calendar date across the day boundary
// for some zones (Chicago at T00:00Z reads as the previous day). These helpers
// materialize a date-only string to the UTC instant of a specific WALL-CLOCK time
// on that date IN edition.timezone, so it always round-trips to the same calendar
// date. See docs/DATA_MODEL.md § time and CLAUDE.md conventions.

/** Milliseconds that `timeZone` is ahead of UTC at the given instant (DST-aware). */
function tzOffsetMs(timeZone: string, at: Date): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const p: Record<string, string> = {};
  for (const { type, value } of dtf.formatToParts(at)) p[type] = value;
  // Intl reports no milliseconds; carry them through so the offset stays an exact
  // whole-minute value instead of absorbing sub-second slop (which would push an
  // end-of-day 23:59:59.999 past midnight — the bug this note guards against).
  const asUTC =
    Date.UTC(
      Number(p.year),
      Number(p.month) - 1,
      Number(p.day),
      Number(p.hour),
      Number(p.minute),
      Number(p.second),
    ) + at.getUTCMilliseconds();
  return asUTC - at.getTime();
}

/**
 * The UTC instant for a wall-clock time on `dateStr` (YYYY-MM-DD) in `timeZone`.
 * Single offset-correction pass — exact for times outside the ~1h DST transition
 * window (our callers use noon and end-of-day, both safely clear of it).
 */
export function zonedWallToUtc(
  dateStr: string,
  timeZone: string,
  time: { hour: number; minute: number; second: number; ms: number },
): Date {
  const [y, mo, d] = dateStr.split("-").map(Number);
  const guess = Date.UTC(y, mo - 1, d, time.hour, time.minute, time.second, time.ms);
  const offset = tzOffsetMs(timeZone, new Date(guess));
  return new Date(guess - offset);
}

/** Race day → local noon in the edition timezone (safe calendar-date anchor). */
export function raceDateToUtc(dateStr: string, timeZone: string): Date {
  return zonedWallToUtc(dateStr, timeZone, { hour: 12, minute: 0, second: 0, ms: 0 });
}

/** Deadline → end of that day in the edition timezone ("closes Jul 16" = 23:59:59.999 local). */
export function deadlineToUtc(dateStr: string, timeZone: string): Date {
  return zonedWallToUtc(dateStr, timeZone, { hour: 23, minute: 59, second: 59, ms: 999 });
}

/** The calendar date (YYYY-MM-DD) an instant falls on in `timeZone` — for round-trip checks and display. */
export function calendarDateInTz(instant: Date, timeZone: string): string {
  const dtf = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return dtf.format(instant); // en-CA → YYYY-MM-DD
}
