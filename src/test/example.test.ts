import { describe, it, expect } from "vitest";
import { format } from "date-fns";
import { getAvailableDates } from "@/hooks/useTheaterShowtimes";
import { buildBookingRequestDetails } from "@/lib/booking-details";

describe("showtime date selection", () => {
  it("includes the first and final available dates through January 30, 2027", () => {
    const dates = getAvailableDates(["2027-01-01", "2027-01-30"]);

    expect(dates.map((date) => format(date, "yyyy-MM-dd"))).toEqual([
      "2027-01-01",
      "2027-01-30",
    ]);
  });

  it("keeps the selected show date and seat details in the booking request", () => {
    expect(buildBookingRequestDetails("7:00 PM", "2027-01-30", "Riverside Cinema", ["A1", "A2"])).toEqual({
      showtime: "7:00 PM at Riverside Cinema (Seats: A1, A2)",
      showDate: "2027-01-30",
      seats: 2,
    });
  });
});
