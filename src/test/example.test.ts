import { describe, it, expect } from "vitest";
import { format } from "date-fns";
import { getAvailableDates } from "@/hooks/useTheaterShowtimes";

describe("showtime date selection", () => {
  it("includes the final available date of November 30, 2026", () => {
    const dates = getAvailableDates(["2026-11-08", "2026-11-30"]);

    expect(dates.map((date) => format(date, "yyyy-MM-dd"))).toEqual([
      "2026-11-08",
      "2026-11-30",
    ]);
  });
});
