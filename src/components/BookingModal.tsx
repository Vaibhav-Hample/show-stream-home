import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useBookings } from '@/hooks/useBookings';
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
import { Clock, Calendar, Users, CreditCard, Ticket } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

type Movie = Tables<'movies'>;

interface BookingModalProps {
  movie: Movie | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BookingModal({ movie, open, onOpenChange }: BookingModalProps) {
  const [selectedShowtime, setSelectedShowtime] = useState<string>('');
  const [seats, setSeats] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { user } = useAuth();
  const { createBooking } = useBookings();
  const navigate = useNavigate();

  if (!movie) return null;

  const price = Number(movie.price) || 250;
  const totalAmount = price * seats;
  const availableSeats = movie.available_seats ?? 100;

  const handleBooking = async () => {
    if (!user) {
      onOpenChange(false);
      navigate('/auth');
      return;
    }

    if (!selectedShowtime) return;

    setIsProcessing(true);
    
    await createBooking.mutateAsync({
      movieId: movie.id,
      movieTitle: movie.title,
      showtime: selectedShowtime,
      seats,
      totalAmount,
    });

    setIsProcessing(false);
    onOpenChange(false);
    setSelectedShowtime('');
    setSeats(1);
  };

  const showtimes = movie.showtimes ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <Ticket className="h-5 w-5 text-primary" />
            Book Tickets
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {movie.title}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Movie Info */}
          <div className="flex gap-4">
            <img
              src={movie.poster_url || '/placeholder.svg'}
              alt={movie.title}
              className="w-24 h-36 object-cover rounded-md"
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
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {movie.duration_minutes} mins
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {movie.language}
              </div>
              <Badge 
                variant={movie.availability_status === 'sold_out' ? 'destructive' : 
                        movie.availability_status === 'almost_full' ? 'secondary' : 'default'}
                className="text-xs"
              >
                {availableSeats} seats available
              </Badge>
            </div>
          </div>

          {/* Showtime Selection */}
          <div className="space-y-2">
            <Label className="text-foreground">Select Showtime</Label>
            <Select value={selectedShowtime} onValueChange={setSelectedShowtime}>
              <SelectTrigger className="bg-secondary border-border">
                <SelectValue placeholder="Choose a showtime" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {showtimes.map((time) => (
                  <SelectItem key={time} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              <span>₹{price.toFixed(2)}</span>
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
        </div>

        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleBooking}
            disabled={!selectedShowtime || isProcessing || availableSeats === 0}
            className="flex-1"
          >
            {isProcessing ? (
              <>Processing...</>
            ) : !user ? (
              <>Sign In to Book</>
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Pay ₹{totalAmount.toFixed(2)}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
