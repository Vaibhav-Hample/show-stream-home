import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, addDays, parseISO } from 'date-fns';

export interface Showtime {
  id: string;
  showtime: string;
  show_date: string;
  screen_number: number;
  available_seats: number;
  price: number;
}

export interface TheaterWithShowtimes {
  id: string;
  name: string;
  location: string;
  address: string | null;
  showtimes: Showtime[];
}

// Prefer every date returned by the showtime catalog; use the next week while it loads.
export function getAvailableDates(showtimeDates?: string[]): Date[] {
  if (showtimeDates !== undefined) return showtimeDates.map((date) => parseISO(date));

  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(new Date(), i));
  }
  return dates;
}

export function useTheaterShowtimes(movieId: string | null, selectedDate: string | null) {
  return useQuery({
    queryKey: ['theater-showtimes', movieId, selectedDate],
    queryFn: async () => {
      if (!movieId || !selectedDate) return [];

      // Fetch showtimes with theater info for the selected date
      const { data: showtimesData, error: showtimesError } = await supabase
        .from('movie_showtimes')
        .select(`
          id,
          showtime,
          show_date,
          screen_number,
          available_seats,
          price,
          theater_id,
          theaters (
            id,
            name,
            location,
            address
          )
        `)
        .eq('movie_id', movieId)
        .eq('show_date', selectedDate)
        .order('showtime', { ascending: true });

      if (showtimesError) throw showtimesError;

      // Group showtimes by theater
      const theaterMap = new Map<string, TheaterWithShowtimes>();

      type ShowtimeRow = Showtime & { theaters: Omit<TheaterWithShowtimes, 'showtimes'> | null };
      showtimesData?.forEach((item: ShowtimeRow) => {
        const theater = item.theaters;
        if (!theater) return;

        if (!theaterMap.has(theater.id)) {
          theaterMap.set(theater.id, {
            id: theater.id,
            name: theater.name,
            location: theater.location,
            address: theater.address,
            showtimes: [],
          });
        }

        theaterMap.get(theater.id)!.showtimes.push({
          id: item.id,
          showtime: item.showtime,
          show_date: item.show_date,
          screen_number: item.screen_number,
          available_seats: item.available_seats,
          price: item.price,
        });
      });

      return Array.from(theaterMap.values());
    },
    enabled: !!movieId && !!selectedDate,
  });
}

// Hook to check which dates have showtimes for a movie
export function useAvailableShowtimeDates(movieId: string | null) {
  return useQuery({
    queryKey: ['showtime-dates', movieId],
    queryFn: async () => {
      if (!movieId) return [];

      const today = format(new Date(), 'yyyy-MM-dd');
      
      const { data, error } = await supabase
        .from('movie_showtimes')
        .select('show_date')
        .eq('movie_id', movieId)
        .gte('show_date', today)
        .order('show_date', { ascending: true });

      if (error) throw error;

      // Get unique dates
      const uniqueDates = [...new Set(data?.map(d => d.show_date) || [])];
      return uniqueDates;
    },
    enabled: !!movieId,
  });
}
