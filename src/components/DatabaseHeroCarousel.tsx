import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Tables } from '@/integrations/supabase/types';

type Movie = Tables<'movies'>;

interface DatabaseHeroCarouselProps {
  movies: Movie[];
  onBookNow: (movie: Movie) => void;
}

export function DatabaseHeroCarousel({ movies, onBookNow }: DatabaseHeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-slide effect
  useEffect(() => {
    if (movies.length === 0) return;
    
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [movies.length]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % movies.length);
  };

  if (movies.length === 0) {
    return (
      <div className="relative h-[50vh] md:h-[70vh] bg-secondary flex items-center justify-center">
        <p className="text-muted-foreground">No featured movies available</p>
      </div>
    );
  }

  const currentMovie = movies[currentIndex];
  const rating = currentMovie.rating ? Number(currentMovie.rating) : 0;

  return (
    <div className="relative h-[50vh] md:h-[70vh] overflow-hidden">
      {/* Background Image */}
      {movies.map((movie, index) => (
        <div
          key={movie.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            index === currentIndex ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={movie.backdrop_url || movie.poster_url || '/placeholder.svg'}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>
      ))}

      {/* Content */}
      <div className="absolute inset-0 flex items-center">
        <div className="container mx-auto px-4">
          <div className="max-w-xl space-y-4">
            {/* Genres */}
            <div className="flex flex-wrap gap-2">
              {currentMovie.genre?.map((genre) => (
                <Badge key={genre} variant="secondary" className="bg-primary/20 text-primary border-primary/30">
                  {genre}
                </Badge>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-5xl font-bold text-foreground">
              {currentMovie.title}
            </h1>

            {/* Rating & Info */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {rating > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 text-rating fill-rating" />
                  <span className="text-foreground font-medium">{rating.toFixed(1)}/10</span>
                </div>
              )}
              <span>{currentMovie.language}</span>
              {currentMovie.duration_minutes && (
                <span>{currentMovie.duration_minutes} mins</span>
              )}
            </div>

            {/* Description */}
            {currentMovie.description && (
              <p className="text-muted-foreground line-clamp-2 max-w-md">
                {currentMovie.description}
              </p>
            )}

            {/* CTA Buttons */}
            <div className="flex gap-3 pt-2">
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90"
                onClick={() => onBookNow(currentMovie)}
                disabled={currentMovie.availability_status === 'sold_out'}
              >
                {currentMovie.availability_status === 'sold_out' ? 'Sold Out' : 'Book Now'}
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-foreground/20 hover:bg-foreground/10"
              >
                <Play className="h-4 w-4 mr-2" />
                Watch Trailer
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 backdrop-blur-sm text-foreground hover:bg-background/80 transition-colors"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 backdrop-blur-sm text-foreground hover:bg-background/80 transition-colors"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {movies.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentIndex 
                ? "bg-primary w-6" 
                : "bg-foreground/30 hover:bg-foreground/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
