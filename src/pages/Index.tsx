import { Header } from "@/components/Header";
import { HeroCarousel } from "@/components/HeroCarousel";
import { MovieSection } from "@/components/MovieSection";
import { Footer } from "@/components/Footer";
import { nowShowingMovies, comingSoonMovies, topPicksMovies } from "@/data/movies";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <HeroCarousel />
        
        <MovieSection 
          title="Now Showing" 
          movies={nowShowingMovies} 
        />
        
        <MovieSection 
          title="Coming Soon" 
          movies={comingSoonMovies}
          showRating={false}
        />
        
        <MovieSection 
          title="Top Picks for You" 
          movies={topPicksMovies} 
        />
      </main>

      <Footer />
    </div>
  );
};

export default Index;
