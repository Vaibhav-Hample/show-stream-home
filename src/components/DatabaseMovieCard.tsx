import { Star, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Tables } from '@/integrations/supabase/types';

type Movie = Tables<'movies'>;

interface DatabaseMovieCardProps {
  movie: Movie;
  showRating?: boolean;
  onBookNow: (movie: Movie) => void;
}

export function DatabaseMovieCard({ movie, showRating = true, onBookNow }: DatabaseMovieCardProps) {
  const rating = movie.rating ? Number(movie.rating) : 0;
  
  return (
    <div 
      className="group relative flex-shrink-0 w-[160px] md:w-[200px] cursor-pointer"
      onClick={() => onBookNow(movie)}
    >
      {/* Poster */}
      <div className="relative overflow-hidden rounded-lg aspect-[2/3] bg-secondary">
        <img
          src={movie.poster_url || '/placeholder.svg'}
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Rating Badge */}
        {showRating && rating > 0 && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md">
            <Star className="h-3 w-3 text-rating fill-rating" />
            <span className="text-xs font-medium text-foreground">{rating.toFixed(1)}</span>
          </div>
        )}
        
        {/* Availability Status */}
        {movie.availability_status !== 'available' && (
          <Badge 
            variant={movie.availability_status === 'sold_out' ? 'destructive' : 'secondary'}
            className="absolute top-2 left-2 text-xs"
          >
            {movie.availability_status === 'sold_out' ? 'Sold Out' : 'Almost Full'}
          </Badge>
        )}
        
        {/* Book Now Button (appears on hover) */}
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button 
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-medium py-2 rounded-md transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onBookNow(movie);
            }}
          >
            Book Now
          </button>
        </div>
      </div>
      
      {/* Movie Info */}
      <div className="mt-3 space-y-1">
        <h3 className="text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {movie.title}
        </h3>
        
        {/* Genres */}
        <div className="flex flex-wrap gap-1">
          {movie.genre?.slice(0, 2).map((genre) => (
            <span 
              key={genre} 
              className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded"
            >
              {genre}
            </span>
          ))}
        </div>
        
        {/* Duration */}
        {movie.duration_minutes && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{movie.duration_minutes} mins</span>
          </div>
        )}
      </div>
    </div>
  );
}
