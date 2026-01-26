import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Star, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { featuredMovies, Movie } from "@/data/movies";
import { cn } from "@/lib/utils";

export function HeroCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
  }, []);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  // Auto-slide functionality
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(goToNext, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, goToNext]);

  const currentMovie = featuredMovies[currentIndex];

  return (
    <section
      className="relative h-[50vh] md:h-[70vh] overflow-hidden"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Background Images */}
      {featuredMovies.map((movie, index) => (
        <div
          key={movie.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-700",
            index === currentIndex ? "opacity-100" : "opacity-0"
          )}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${movie.backdrop})` }}
          />
          {/* Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
        </div>
      ))}

      {/* Content */}
      <div className="relative h-full container mx-auto px-4 flex items-end pb-12 md:pb-20">
        <div className="max-w-2xl animate-fade-in">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4">
            {currentMovie.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            {/* Rating */}
            <div className="flex items-center gap-1 bg-secondary/80 backdrop-blur px-3 py-1 rounded-full">
              <Star className="h-4 w-4 fill-[hsl(var(--rating-gold))] text-[hsl(var(--rating-gold))]" />
              <span className="font-semibold text-foreground">{currentMovie.rating}/10</span>
            </div>

            {/* Genres */}
            {currentMovie.genres.map((genre) => (
              <span
                key={genre}
                className="px-3 py-1 bg-secondary/80 backdrop-blur rounded-full text-sm text-muted-foreground"
              >
                {genre}
              </span>
            ))}

            {/* Duration & Language */}
            <span className="text-sm text-muted-foreground">
              {currentMovie.duration} • {currentMovie.language}
            </span>
          </div>

          <p className="text-muted-foreground mb-6 text-sm md:text-base line-clamp-2">
            {currentMovie.description}
          </p>

          <div className="flex gap-3">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              Book Now
            </Button>
            <Button size="lg" variant="outline" className="border-border text-foreground hover:bg-secondary gap-2">
              <Play className="h-4 w-4" />
              Watch Trailer
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goToPrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 backdrop-blur hover:bg-background/80 transition-colors text-foreground"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 backdrop-blur hover:bg-background/80 transition-colors text-foreground"
        aria-label="Next slide"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Dots Navigation */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {featuredMovies.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-300",
              index === currentIndex
                ? "w-6 bg-primary"
                : "bg-muted-foreground/50 hover:bg-muted-foreground"
            )}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
