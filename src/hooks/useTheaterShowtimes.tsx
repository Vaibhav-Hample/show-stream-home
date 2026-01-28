import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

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

export function useTheaterShowtimes(movieId: string | null) {
  return useQuery({
    queryKey: ['theater-showtimes', movieId],
    queryFn: async () => {
      if (!movieId) return [];

      // Fetch showtimes with theater info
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
        .gte('show_date', new Date().toISOString().split('T')[0])
        .order('showtime', { ascending: true });

      if (showtimesError) throw showtimesError;

      // Group showtimes by theater
      const theaterMap = new Map<string, TheaterWithShowtimes>();

      showtimesData?.forEach((item: any) => {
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
    enabled: !!movieId,
  });
}
