import { describe, expect, it } from "vitest";
import { utcWeekStart } from "@/lib/date/week";

describe("utcWeekStart", () => {
  it("returns Monday UTC for a mid-week instant", () => {
    expect(utcWeekStart(new Date("2026-12-26T18:30:00Z")).toISOString()).toBe(
      "2026-12-21T00:00:00.000Z",
    );
  });

  it("uses UTC rather than the server's local day", () => {
    // 19:00Z on Sunday is already Monday in UTC+5, but the UTC week starts on
    // the previous Monday.
    expect(utcWeekStart(new Date("2026-12-27T19:00:00Z")).toISOString()).toBe(
      "2026-12-21T00:00:00.000Z",
    );
  });

  it("starts on the same Monday for Sundays", () => {
    expect(utcWeekStart(new Date("2026-12-27T12:00:00Z")).toISOString()).toBe(
      "2026-12-21T00:00:00.000Z",
    );
  });
});
