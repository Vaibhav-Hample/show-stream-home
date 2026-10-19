import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from '@/hooks/use-toast';
import type { Tables, TablesInsert } from '@/integrations/supabase/types';

type Booking = Tables<'bookings'>;
type BookingInsert = TablesInsert<'bookings'>;

// Mock email notification function
const sendEmailNotification = (booking: Booking, movieTitle: string) => {
  toast({
    title: "📧 Booking Confirmation Sent!",
    description: `An email has been sent for your booking of "${movieTitle}". Booking ID: ${booking.id.slice(0, 8)}`,
  });
};

// Mock payment processing
const processPayment = async (amount: number): Promise<string> => {
  // Simulate payment processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  // Return a mock payment ID
  return `PAY_${Date.now()}_${Math.random().toString(36).substring(7)}`;
};

export function useBookings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['bookings', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Booking[];
    },
    enabled: !!user,
  });

  // Real-time subscription for bookings
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('bookings-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings', filter: `user_id=eq.${user.id}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ['bookings', user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  const createBooking = useMutation({
    mutationFn: async ({ 
      movieId, 
      movieTitle,
      showtime, 
      seats, 
      totalAmount,
      showDate
    }: { 
      movieId: string; 
      movieTitle: string;
      showtime: string; 
      seats: number; 
      totalAmount: number;
      showDate?: string;
    }) => {
      if (!user) throw new Error('Must be logged in to book');

      // Use secure server-side booking function with validation
      const { data: bookingResult, error: bookingError } = await supabase
        .rpc('create_secure_booking', {
          p_movie_id: movieId,
          p_showtime: showtime,
          p_seats: seats,
          p_show_date: showDate || new Date().toISOString().split('T')[0]
        });

      if (bookingError) throw bookingError;
      
      if (!bookingResult || bookingResult.length === 0) {
        throw new Error('Failed to create booking');
      }

      const bookingId = bookingResult[0].booking_id;
      const calculatedAmount = bookingResult[0].calculated_amount;

      // Process mock payment
      toast({
        title: "Processing Payment...",
        description: "Please wait while we process your payment.",
      });

      const paymentId = await processPayment(calculatedAmount);

      // Complete payment using secure server-side function
      const { data: paymentResult, error: paymentError } = await supabase
        .rpc('complete_booking_payment', {
          p_booking_id: bookingId,
          p_payment_id: paymentId
        });

      if (paymentError) throw paymentError;

      // Fetch the completed booking
      const { data: completedBooking, error: fetchError } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', bookingId)
        .single();

      if (fetchError) throw fetchError;

      // Send mock email notification
      sendEmailNotification(completedBooking as Booking, movieTitle);

      return completedBooking as Booking;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['movies'] });
      
      toast({
        title: "🎉 Booking Confirmed!",
        description: "Your tickets have been booked successfully. Enjoy the show!",
      });
    },
    onError: (error: unknown) => {
      console.error('Booking error:', error);
      const raw = (error instanceof Error ? error.message : '').toLowerCase();
      let friendly = 'Something went wrong while processing your booking. Please try again.';
      if (raw.includes('authentication')) friendly = 'Please sign in to book tickets.';
      else if (raw.includes('seat count')) friendly = 'Please select between 1 and 10 seats.';
      else if (raw.includes('movie not found')) friendly = 'This movie is no longer available.';
      toast({
        title: "Booking Failed",
        description: friendly,
        variant: "destructive",
      });
    },
  });

  return {
    bookings,
    isLoading,
    createBooking,
  };
}
