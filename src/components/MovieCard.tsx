import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Movie } from "@/data/movies";
import { cn } from "@/lib/utils";

interface MovieCardProps {
  movie: Movie;
  showRating?: boolean;
}

export function MovieCard({ movie, showRating = true }: MovieCardProps) {
  return (
    <div className="group cursor-pointer flex-shrink-0 w-[140px] sm:w-[160px] md:w-[180px]">
      {/* Poster Container */}
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden mb-2">
        <img
          src={movie.poster}
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Rating Badge */}
        {showRating && movie.rating > 0 && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-background/90 backdrop-blur px-2 py-0.5 rounded text-xs">
            <Star className="h-3 w-3 fill-[hsl(var(--rating-gold))] text-[hsl(var(--rating-gold))]" />
            <span className="font-semibold text-foreground">{movie.rating}</span>
          </div>
        )}

        {/* Coming Soon Badge */}
        {movie.rating === 0 && (
          <div className="absolute top-2 left-2">
            <Badge className="bg-primary text-primary-foreground text-xs">
              Coming Soon
            </Badge>
          </div>
        )}
      </div>

      {/* Movie Info */}
      <div className="space-y-1">
        <h3 className="font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {movie.title}
        </h3>
        
        {/* Genres */}
        <div className="flex flex-wrap gap-1">
          {movie.genres.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="text-xs text-muted-foreground"
            >
              {genre}
              {movie.genres.indexOf(genre) < Math.min(movie.genres.length - 1, 1) && " •"}
            </span>
          ))}
        </div>

        {/* Language */}
        <p className="text-xs text-muted-foreground">
          {movie.language}
        </p>
      </div>
    </div>
  );
}
