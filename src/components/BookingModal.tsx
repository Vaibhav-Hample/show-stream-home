import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { useAuth } from '@/hooks/useAuth';
import { useBookings } from '@/hooks/useBookings';
import { useTheaterShowtimes, useAvailableShowtimeDates, getAvailableDates, type Showtime, type TheaterWithShowtimes } from '@/hooks/useTheaterShowtimes';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { SeatMap } from '@/components/SeatMap';
import { PaymentForm } from '@/components/PaymentForm';
import { DateSelector } from '@/components/DateSelector';
import { buildBookingRequestDetails } from '@/lib/booking-details';
import { Clock, Users, MapPin, Calendar, CheckCircle, Ticket } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

type Movie = Tables<'movies'>;

interface BookingModalProps {
  movie: Movie | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type BookingStep = 'theaters' | 'seats' | 'seatmap' | 'payment' | 'confirmation';

export function BookingModal({ movie, open, onOpenChange }: BookingModalProps) {
  const [step, setStep] = useState<BookingStep>('theaters');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTheater, setSelectedTheater] = useState<TheaterWithShowtimes | null>(null);
  const [selectedShowtime, setSelectedShowtime] = useState<Showtime | null>(null);
  const [seats, setSeats] = useState<number>(1);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  
  const { user } = useAuth();
  const { createBooking } = useBookings();
  const navigate = useNavigate();

  // Get next 7 days for date selection
  // Check which dates have showtimes
  const { data: datesWithShowtimes } = useAvailableShowtimeDates(movie?.id ?? null);
  const availableDates = useMemo(() => getAvailableDates(datesWithShowtimes), [datesWithShowtimes]);

  useEffect(() => {
    if (!datesWithShowtimes?.length) return;

    const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
    if (!datesWithShowtimes.includes(selectedDateStr)) {
      setSelectedDate(parseISO(datesWithShowtimes[0]));
    }
  }, [datesWithShowtimes, selectedDate]);
  
  // Fetch theaters for selected date
  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const { data: theaters, isLoading: theatersLoading } = useTheaterShowtimes(movie?.id ?? null, selectedDateStr);

  const resetState = () => {
    setStep('theaters');
    setSelectedDate(new Date());
    setSelectedTheater(null);
    setSelectedShowtime(null);
    setSeats(1);
    setSelectedSeatIds([]);
    setBookingId(null);
  };

  const handleClose = (open: boolean) => {
    if (!open) resetState();
    onOpenChange(open);
  };

  if (!movie) return null;

  const handleSelectShowtime = (theater: TheaterWithShowtimes, showtime: Showtime) => {
    setSelectedTheater(theater);
    setSelectedShowtime(showtime);
    setStep('seats');
  };

  const handleProceedToSeatMap = () => {
    setSelectedSeatIds([]);
    setStep('seatmap');
  };

  const handleProceedToPayment = () => {
    if (!user) {
      handleClose(false);
      navigate('/auth');
      return;
    }
    setStep('payment');
  };

  const handleBack = () => {
    if (step === 'payment') {
      setStep('seatmap');
    } else if (step === 'seatmap') {
      setStep('seats');
      setSelectedSeatIds([]);
    } else {
      setStep('theaters');
      setSelectedShowtime(null);
    }
  };

  const totalAmount = selectedShowtime ? Number(selectedShowtime.price) * seats : 0;
  const availableSeats = selectedShowtime?.available_seats ?? 100;
  const seatMapTotalAmount = selectedShowtime ? Number(selectedShowtime.price) * selectedSeatIds.length : 0;

  const handlePaymentComplete = async () => {
    if (!selectedShowtime || !selectedTheater || selectedSeatIds.length === 0) return;

    setIsProcessing(true);
    
    const bookingDetails = buildBookingRequestDetails(
      formatTime(selectedShowtime.showtime),
      selectedShowtime.show_date,
      selectedTheater.name,
      selectedSeatIds.sort(),
    );
    
    try {
      const booking = await createBooking.mutateAsync({
        movieId: movie!.id,
        movieTitle: movie!.title,
        showtime: bookingDetails.showtime,
        seats: bookingDetails.seats,
        totalAmount: seatMapTotalAmount,
        showDate: bookingDetails.showDate,
      });

      setBookingId(booking.id);
      setStep('confirmation');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <Ticket className="h-5 w-5 text-primary" />
            Book Tickets
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {movie.title}
          </DialogDescription>
        </DialogHeader>

        {step === 'theaters' && (
          <div className="space-y-6 py-4">
            {/* Movie Info Summary */}
            <div className="flex gap-4 pb-4 border-b border-border">
              <img
                src={movie.poster_url || '/placeholder.svg'}
                alt={movie.title}
                className="w-20 h-28 object-cover rounded-md"
              />
              <div className="flex-1 space-y-2">
                <h3 className="font-semibold text-foreground">{movie.title}</h3>
                <div className="flex flex-wrap gap-1">
                  {movie.genre?.map((g) => (
                    <Badge key={g} variant="secondary" className="text-xs">
                      {g}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {movie.duration_minutes} mins
                  </span>
                  <span>{movie.language}</span>
                </div>
              </div>
            </div>

            {/* Date Selection */}
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Select Date
              </h3>
              <DateSelector
                dates={availableDates}
                selectedDate={selectedDate}
                availableDates={datesWithShowtimes}
                onSelectDate={setSelectedDate}
              />
            </div>

            {/* Theaters List */}
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Theaters Showing {movie.title}
              </h2>

              {theatersLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-4 border border-border rounded-lg">
                      <Skeleton className="h-5 w-48 mb-2" />
                      <Skeleton className="h-4 w-64 mb-3" />
                      <div className="flex gap-2">
                        {[1, 2, 3].map((j) => (
                          <Skeleton key={j} className="h-10 w-24" />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : theaters && theaters.length > 0 ? (
                <div className="space-y-4">
                  {theaters.map((theater) => (
                    <div
                      key={theater.id}
                      className="p-4 border border-border rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                    >
                      <div className="mb-3">
                        <h3 className="font-semibold text-foreground">{theater.name}</h3>
                        <p className="text-sm text-muted-foreground">{theater.location}</p>
                        {theater.address && (
                          <p className="text-xs text-muted-foreground mt-1">{theater.address}</p>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {theater.showtimes.map((showtime) => (
                          <Button
                            key={showtime.id}
                            variant="outline"
                            size="sm"
                            onClick={() => handleSelectShowtime(theater, showtime)}
                            className={`border-primary/50 hover:bg-primary hover:text-primary-foreground ${
                              showtime.available_seats <= 20 ? 'border-orange-500' : ''
                            }`}
                          >
                            <div className="text-center">
                              <div className="font-medium">{formatTime(showtime.showtime)}</div>
                              <div className="text-xs opacity-70">
                                ₹{showtime.price} • {showtime.available_seats} seats
                              </div>
                            </div>
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No showtimes available for {format(selectedDate, 'MMMM d, yyyy')}.</p>
                  <p className="text-sm mt-1">Try selecting a different date above.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 'seats' && selectedShowtime && selectedTheater && (
          <div className="space-y-4 py-4">
            {/* Back Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="text-muted-foreground hover:text-foreground -ml-2"
            >
              ← Back to theaters
            </Button>

            {/* Selected Theater & Time */}
            <div className="bg-secondary rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{selectedTheater.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedTheater.location}</p>
                </div>
                <Badge variant="default" className="text-lg px-3 py-1">
                  {formatTime(selectedShowtime.showtime)}
                </Badge>
              </div>
              <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                <span>Screen {selectedShowtime.screen_number}</span>
                <span>•</span>
                <span className={availableSeats <= 20 ? 'text-orange-500' : 'text-green-500'}>
                  {availableSeats} seats available
                </span>
              </div>
            </div>

            {/* Seats Selection */}
            <div className="space-y-2">
              <Label className="text-foreground flex items-center gap-2">
                <Users className="h-4 w-4" />
                Number of Seats
              </Label>
              <Select value={seats.toString()} onValueChange={(v) => setSeats(parseInt(v))}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <SelectItem 
                      key={num} 
                      value={num.toString()}
                      disabled={num > availableSeats}
                    >
                      {num} {num === 1 ? 'seat' : 'seats'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price Summary */}
            <div className="bg-secondary rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Price per ticket</span>
                <span>₹{Number(selectedShowtime.price).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Seats</span>
                <span>x{seats}</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-semibold text-foreground">
                <span>Total Amount</span>
                <span className="text-primary">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
              <Button 
                variant="outline" 
                onClick={() => handleClose(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleProceedToSeatMap}
                disabled={availableSeats === 0}
                className="flex-1"
              >
                Select Seats →
              </Button>
            </div>
          </div>
        )}

        {step === 'seatmap' && selectedShowtime && selectedTheater && (
          <div className="space-y-4 py-4">
            {/* Back Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="text-muted-foreground hover:text-foreground -ml-2"
            >
              ← Back to seat count
            </Button>

            {/* Header Info */}
            <div className="bg-secondary rounded-lg p-3">
              <div className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium text-foreground">{selectedTheater.name}</span>
                  <span className="text-muted-foreground"> • Screen {selectedShowtime.screen_number}</span>
                </div>
                <Badge variant="default">{formatTime(selectedShowtime.showtime)}</Badge>
              </div>
            </div>

            {/* Seat Map */}
            <SeatMap
              totalSeats={120}
              availableSeats={availableSeats}
              maxSelectable={seats}
              selectedSeats={selectedSeatIds}
              onSeatSelect={setSelectedSeatIds}
            />

            {/* Price Summary */}
            {selectedSeatIds.length > 0 && (
              <div className="bg-secondary rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Price per ticket</span>
                  <span>₹{Number(selectedShowtime.price).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Selected seats</span>
                  <span>x{selectedSeatIds.length}</span>
                </div>
                <div className="border-t border-border pt-2 flex justify-between font-semibold text-foreground">
                  <span>Total Amount</span>
                  <span className="text-primary">₹{seatMapTotalAmount.toFixed(2)}</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
              <Button 
                variant="outline" 
                onClick={() => handleClose(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleProceedToPayment}
                disabled={selectedSeatIds.length !== seats}
                className="flex-1"
              >
                {!user ? (
                  <>Sign In to Book</>
                ) : selectedSeatIds.length !== seats ? (
                  <>Select {seats - selectedSeatIds.length} more seat{seats - selectedSeatIds.length > 1 ? 's' : ''}</>
                ) : (
                  <>
                    Proceed to Payment →
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {step === 'payment' && selectedShowtime && selectedTheater && movie && (
          <div className="space-y-4 py-4">
            {/* Back Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="text-muted-foreground hover:text-foreground -ml-2"
            >
              ← Back to seat selection
            </Button>

            <PaymentForm
              movieTitle={movie.title}
              theaterName={selectedTheater.name}
              showtime={`${formatTime(selectedShowtime.showtime)} on ${selectedShowtime.show_date}`}
              selectedSeats={selectedSeatIds.sort()}
              totalAmount={seatMapTotalAmount}
              onPaymentComplete={handlePaymentComplete}
              isProcessing={isProcessing}
            />
          </div>
        )}

        {step === 'confirmation' && movie && selectedTheater && selectedShowtime && (
          <div className="py-8 text-center space-y-6">
            <div className="flex justify-center">
              <div className="h-20 w-20 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-foreground">Booking Confirmed!</h2>
              <p className="text-muted-foreground">Your tickets have been booked successfully</p>
            </div>

            <div className="bg-secondary rounded-lg p-6 text-left space-y-4 max-w-md mx-auto">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-muted-foreground">Movie</p>
                  <p className="font-semibold text-foreground">{movie.title}</p>
                </div>
                <Badge variant="secondary">PAID</Badge>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Theater</p>
                <p className="font-medium text-foreground">{selectedTheater.name}</p>
                <p className="text-sm text-muted-foreground">{selectedTheater.location}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Date & Time</p>
                  <p className="font-medium text-foreground">{formatTime(selectedShowtime.showtime)}</p>
                  <p className="text-sm text-muted-foreground">{selectedShowtime.show_date}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Seats</p>
                  <p className="font-medium text-foreground">{selectedSeatIds.sort().join(', ')}</p>
                </div>
              </div>

              <div className="border-t border-border pt-4 flex justify-between">
                <span className="text-muted-foreground">Total Paid</span>
                <span className="font-bold text-lg text-primary">
                  ₹{(seatMapTotalAmount + Math.round(seatMapTotalAmount * 0.018)).toFixed(2)}
                </span>
              </div>

              {bookingId && (
                <div className="text-center pt-2">
                  <p className="text-xs text-muted-foreground">Booking ID</p>
                  <p className="font-mono text-sm text-foreground">{bookingId.slice(0, 8).toUpperCase()}</p>
                </div>
              )}
            </div>

            <div className="flex gap-3 justify-center pt-4">
              <Button
                variant="outline"
                onClick={() => navigate('/bookings')}
              >
                View My Bookings
              </Button>
              <Button onClick={() => handleClose(false)}>
                Done
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
