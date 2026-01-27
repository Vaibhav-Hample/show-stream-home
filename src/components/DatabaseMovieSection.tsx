import { ChevronRight } from "lucide-react";
import { DatabaseMovieCard } from "./DatabaseMovieCard";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { Tables } from '@/integrations/supabase/types';

type Movie = Tables<'movies'>;

interface DatabaseMovieSectionProps {
  title: string;
  movies: Movie[];
  showRating?: boolean;
  onBookNow: (movie: Movie) => void;
}

export function DatabaseMovieSection({ 
  title, 
  movies, 
  showRating = true,
  onBookNow 
}: DatabaseMovieSectionProps) {
  if (movies.length === 0) return null;

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-foreground">
            {title}
          </h2>
          <button className="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors text-sm font-medium">
            See All
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        
        {/* Horizontal Scrollable Movies */}
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-4 pb-4">
            {movies.map((movie) => (
              <DatabaseMovieCard 
                key={movie.id} 
                movie={movie} 
                showRating={showRating}
                onBookNow={onBookNow}
              />
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="bg-secondary" />
        </ScrollArea>
      </div>
    </section>
  );
}
