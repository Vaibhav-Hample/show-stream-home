import { describe, it, expect } from "vitest";
import { format } from "date-fns";
import { getAvailableDates } from "@/hooks/useTheaterShowtimes";

describe("showtime date selection", () => {
  it("includes the first and final available dates through January 30, 2027", () => {
    const dates = getAvailableDates(["2027-01-01", "2027-01-30"]);

    expect(dates.map((date) => format(date, "yyyy-MM-dd"))).toEqual([
      "2027-01-01",
      "2027-01-30",
    ]);
  });
});
