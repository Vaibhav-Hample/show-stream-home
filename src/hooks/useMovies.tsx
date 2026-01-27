import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

type Movie = Tables<'movies'>;

export function useMovies() {
  const queryClient = useQueryClient();

  const { data: movies, isLoading, error } = useQuery({
    queryKey: ['movies'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('movies')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Movie[];
    },
  });

  // Set up real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('movies-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'movies' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['movies'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const featuredMovies = movies?.filter(m => m.is_featured) ?? [];
  const nowShowingMovies = movies?.filter(m => {
    const releaseDate = m.release_date ? new Date(m.release_date) : null;
    return releaseDate && releaseDate <= new Date();
  }) ?? [];
  const comingSoonMovies = movies?.filter(m => {
    const releaseDate = m.release_date ? new Date(m.release_date) : null;
    return releaseDate && releaseDate > new Date();
  }) ?? [];

  return {
    movies,
    featuredMovies,
    nowShowingMovies,
    comingSoonMovies,
    isLoading,
    error,
  };
}
