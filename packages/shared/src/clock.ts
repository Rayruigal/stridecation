// @stridecation/shared — clock.
// The ONLY sanctioned way to read time in domain logic (deadline math,
// countdowns, the diff engine). Raw `new Date()` / `Date.now()` are lint-banned
// outside this module, UI formatting, and tests (see CLAUDE.md conventions and
// the eslint no-restricted-syntax rule). Injecting the clock is what makes the
// time-drenched deadline logic testable — pass a FixedClock in unit tests.

export interface Clock {
  /** Current instant. Domain code calls this instead of `new Date()`. */
  now(): Date;
}

export const systemClock: Clock = { now: () => new Date() };

/** The default clock for app/domain code. Swap for a request-scoped or fake
 *  clock in tests; never call raw `new Date()` outside this module. */
export const clock: Clock = systemClock;

/** Deterministic clock for tests: `new FixedClock("2026-07-31T12:00:00Z")`. */
export class FixedClock implements Clock {
  constructor(private readonly fixed: Date) {}
  now(): Date {
    return this.fixed;
  }
}
