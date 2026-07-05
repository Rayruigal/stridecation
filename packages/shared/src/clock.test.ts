import { describe, it, expect } from "vitest";
import { FixedClock, systemClock } from "./clock";

describe("FixedClock", () => {
  it("returns the fixed instant and never advances", () => {
    const fixed = new Date("2026-07-31T12:00:00.000Z");
    const clock = new FixedClock(fixed);
    expect(clock.now().toISOString()).toBe("2026-07-31T12:00:00.000Z");
    expect(clock.now().getTime()).toBe(clock.now().getTime());
  });
});

describe("systemClock", () => {
  it("returns a Date at roughly the current instant", () => {
    const before = Date.now();
    const t = systemClock.now().getTime();
    const after = Date.now();
    expect(t).toBeGreaterThanOrEqual(before);
    expect(t).toBeLessThanOrEqual(after);
  });
});
