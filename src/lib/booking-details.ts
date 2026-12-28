export function buildBookingRequestDetails(
  formattedTime: string,
  showDate: string,
  theaterName: string,
  selectedSeats: string[],
) {
  return {
    showtime: `${formattedTime} at ${theaterName} (Seats: ${selectedSeats.join(', ')})`,
    showDate,
    seats: selectedSeats.length,
  };
}