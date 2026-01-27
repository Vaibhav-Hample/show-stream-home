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
      totalAmount 
    }: { 
      movieId: string; 
      movieTitle: string;
      showtime: string; 
      seats: number; 
      totalAmount: number;
    }) => {
      if (!user) throw new Error('Must be logged in to book');

      // Create initial booking
      const bookingData: BookingInsert = {
        user_id: user.id,
        movie_id: movieId,
        showtime,
        seats,
        total_amount: totalAmount,
        status: 'pending',
      };

      const { data: booking, error } = await supabase
        .from('bookings')
        .insert(bookingData)
        .select()
        .single();

      if (error) throw error;

      // Process mock payment
      toast({
        title: "Processing Payment...",
        description: "Please wait while we process your payment.",
      });

      const paymentId = await processPayment(totalAmount);

      // Update booking with payment info
      const { data: updatedBooking, error: updateError } = await supabase
        .from('bookings')
        .update({ 
          status: 'paid',
          payment_id: paymentId 
        })
        .eq('id', booking.id)
        .select()
        .single();

      if (updateError) throw updateError;

      // Send mock email notification
      sendEmailNotification(updatedBooking as Booking, movieTitle);

      return updatedBooking as Booking;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['movies'] });
      
      toast({
        title: "🎉 Booking Confirmed!",
        description: "Your tickets have been booked successfully. Enjoy the show!",
      });
    },
    onError: (error) => {
      toast({
        title: "Booking Failed",
        description: error.message,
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
