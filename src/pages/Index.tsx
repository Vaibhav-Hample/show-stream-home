import { useState } from "react";
import { Header } from "@/components/Header";
import { DatabaseHeroCarousel } from "@/components/DatabaseHeroCarousel";
import { DatabaseMovieSection } from "@/components/DatabaseMovieSection";
import { BookingModal } from "@/components/BookingModal";
import { Footer } from "@/components/Footer";
import { useMovies } from "@/hooks/useMovies";
import { Skeleton } from "@/components/ui/skeleton";
import type { Tables } from '@/integrations/supabase/types';

type Movie = Tables<'movies'>;

const Index = () => {
  const { featuredMovies, nowShowingMovies, comingSoonMovies, isLoading } = useMovies();
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const handleBookNow = (movie: Movie) => {
    setSelectedMovie(movie);
    setIsBookingOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="h-[50vh] md:h-[70vh] bg-secondary animate-pulse" />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex-shrink-0 w-[160px] md:w-[200px]">
                <Skeleton className="aspect-[2/3] rounded-lg" />
                <Skeleton className="h-4 w-3/4 mt-3" />
                <Skeleton className="h-3 w-1/2 mt-2" />
              </div>
            ))}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Use all movies as "Top Picks" for now
  const topPicks = [...(nowShowingMovies || [])].sort((a, b) => {
    const ratingA = a.rating ? Number(a.rating) : 0;
    const ratingB = b.rating ? Number(b.rating) : 0;
    return ratingB - ratingA;
  }).slice(0, 8);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <DatabaseHeroCarousel 
          movies={featuredMovies} 
          onBookNow={handleBookNow}
        />
        
        <DatabaseMovieSection 
          title="Now Showing" 
          movies={nowShowingMovies} 
          onBookNow={handleBookNow}
        />
        
        <DatabaseMovieSection 
          title="Coming Soon" 
          movies={comingSoonMovies}
          showRating={false}
          onBookNow={handleBookNow}
        />
        
        <DatabaseMovieSection 
          title="Top Picks for You" 
          movies={topPicks} 
          onBookNow={handleBookNow}
        />
      </main>

      <Footer />

      <BookingModal
        movie={selectedMovie}
        open={isBookingOpen}
        onOpenChange={setIsBookingOpen}
      />
    </div>
  );
};

export default Index;
