export interface Movie {
  id: string;
  title: string;
  poster: string;
  backdrop: string;
  rating: number;
  genres: string[];
  releaseDate: string;
  duration: string;
  language: string;
  description: string;
}

export const featuredMovies: Movie[] = [
  {
    id: "1",
    title: "Pushpa 2: The Rule",
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&h=800&fit=crop",
    rating: 9.2,
    genres: ["Action", "Drama"],
    releaseDate: "2024",
    duration: "2h 45m",
    language: "Telugu",
    description: "The continuation of Pushpa's rise in the smuggling world."
  },
  {
    id: "2",
    title: "Dune: Part Two",
    poster: "https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1920&h=800&fit=crop",
    rating: 8.8,
    genres: ["Sci-Fi", "Adventure"],
    releaseDate: "2024",
    duration: "2h 46m",
    language: "English",
    description: "Paul Atreides unites with Chani and the Fremen."
  },
  {
    id: "3",
    title: "Fighter",
    poster: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1920&h=800&fit=crop",
    rating: 8.5,
    genres: ["Action", "Thriller"],
    releaseDate: "2024",
    duration: "2h 46m",
    language: "Hindi",
    description: "A story of India's top aerial warriors."
  },
  {
    id: "4",
    title: "Oppenheimer",
    poster: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1920&h=800&fit=crop",
    rating: 9.0,
    genres: ["Drama", "Biography"],
    releaseDate: "2023",
    duration: "3h 0m",
    language: "English",
    description: "The story of American scientist J. Robert Oppenheimer."
  },
  {
    id: "5",
    title: "Animal",
    poster: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=400&h=600&fit=crop",
    backdrop: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1920&h=800&fit=crop",
    rating: 8.1,
    genres: ["Action", "Crime"],
    releaseDate: "2023",
    duration: "3h 21m",
    language: "Hindi",
    description: "A son's love for his father goes to extremes."
  }
];

export const nowShowingMovies: Movie[] = [
  {
    id: "6",
    title: "Mufasa: The Lion King",
    poster: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=400&h=600&fit=crop",
    rating: 7.8,
    genres: ["Animation", "Family"],
    releaseDate: "2024",
    duration: "1h 58m",
    language: "English",
    description: "The origin story of Mufasa.",
    backdrop: ""
  },
  {
    id: "7",
    title: "Kraven The Hunter",
    poster: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=400&h=600&fit=crop",
    rating: 6.5,
    genres: ["Action", "Thriller"],
    releaseDate: "2024",
    duration: "2h 7m",
    language: "English",
    description: "The story of the Spider-Man villain.",
    backdrop: ""
  },
  {
    id: "8",
    title: "Moana 2",
    poster: "https://images.unsplash.com/photo-1559583985-c80d8ad9b29f?w=400&h=600&fit=crop",
    rating: 7.2,
    genres: ["Animation", "Adventure"],
    releaseDate: "2024",
    duration: "1h 40m",
    language: "English",
    description: "Moana's new journey across the seas.",
    backdrop: ""
  },
  {
    id: "9",
    title: "Gladiator II",
    poster: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&h=600&fit=crop",
    rating: 7.9,
    genres: ["Action", "Drama"],
    releaseDate: "2024",
    duration: "2h 28m",
    language: "English",
    description: "A new hero rises in Rome.",
    backdrop: ""
  },
  {
    id: "10",
    title: "Singham Again",
    poster: "https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=400&h=600&fit=crop",
    rating: 8.0,
    genres: ["Action", "Comedy"],
    releaseDate: "2024",
    duration: "2h 20m",
    language: "Hindi",
    description: "Bajirao Singham returns with a bang.",
    backdrop: ""
  },
  {
    id: "11",
    title: "Bhool Bhulaiyaa 3",
    poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400&h=600&fit=crop",
    rating: 7.5,
    genres: ["Comedy", "Horror"],
    releaseDate: "2024",
    duration: "2h 25m",
    language: "Hindi",
    description: "The spooky adventure continues.",
    backdrop: ""
  }
];

export const comingSoonMovies: Movie[] = [
  {
    id: "12",
    title: "Deadpool 4",
    poster: "https://images.unsplash.com/photo-1635805737707-575885ab0820?w=400&h=600&fit=crop",
    rating: 0,
    genres: ["Action", "Comedy"],
    releaseDate: "2025",
    duration: "TBA",
    language: "English",
    description: "The merc with a mouth returns.",
    backdrop: ""
  },
  {
    id: "13",
    title: "Avatar 3",
    poster: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=600&fit=crop",
    rating: 0,
    genres: ["Sci-Fi", "Adventure"],
    releaseDate: "2025",
    duration: "TBA",
    language: "English",
    description: "Return to Pandora.",
    backdrop: ""
  },
  {
    id: "14",
    title: "KGF Chapter 3",
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop",
    rating: 0,
    genres: ["Action", "Drama"],
    releaseDate: "2025",
    duration: "TBA",
    language: "Kannada",
    description: "Rocky's saga continues.",
    backdrop: ""
  },
  {
    id: "15",
    title: "Mission Impossible 8",
    poster: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=400&h=600&fit=crop",
    rating: 0,
    genres: ["Action", "Thriller"],
    releaseDate: "2025",
    duration: "TBA",
    language: "English",
    description: "Ethan Hunt's final mission.",
    backdrop: ""
  },
  {
    id: "16",
    title: "Pathaan 2",
    poster: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=600&fit=crop",
    rating: 0,
    genres: ["Action", "Spy"],
    releaseDate: "2025",
    duration: "TBA",
    language: "Hindi",
    description: "India's top spy returns.",
    backdrop: ""
  },
  {
    id: "17",
    title: "Jurassic World 4",
    poster: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=400&h=600&fit=crop",
    rating: 0,
    genres: ["Sci-Fi", "Adventure"],
    releaseDate: "2025",
    duration: "TBA",
    language: "English",
    description: "A new era of dinosaurs.",
    backdrop: ""
  }
];

export const topPicksMovies: Movie[] = [
  {
    id: "18",
    title: "Inception",
    poster: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&h=600&fit=crop",
    rating: 8.8,
    genres: ["Sci-Fi", "Thriller"],
    releaseDate: "2010",
    duration: "2h 28m",
    language: "English",
    description: "A thief who steals corporate secrets through dreams.",
    backdrop: ""
  },
  {
    id: "19",
    title: "The Dark Knight",
    poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400&h=600&fit=crop",
    rating: 9.0,
    genres: ["Action", "Crime"],
    releaseDate: "2008",
    duration: "2h 32m",
    language: "English",
    description: "Batman faces the Joker.",
    backdrop: ""
  },
  {
    id: "20",
    title: "Interstellar",
    poster: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=600&fit=crop",
    rating: 8.7,
    genres: ["Sci-Fi", "Drama"],
    releaseDate: "2014",
    duration: "2h 49m",
    language: "English",
    description: "A journey through space and time.",
    backdrop: ""
  },
  {
    id: "21",
    title: "3 Idiots",
    poster: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=400&h=600&fit=crop",
    rating: 8.4,
    genres: ["Comedy", "Drama"],
    releaseDate: "2009",
    duration: "2h 50m",
    language: "Hindi",
    description: "Three friends navigate engineering college.",
    backdrop: ""
  },
  {
    id: "22",
    title: "Dangal",
    poster: "https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=400&h=600&fit=crop",
    rating: 8.4,
    genres: ["Biography", "Drama"],
    releaseDate: "2016",
    duration: "2h 41m",
    language: "Hindi",
    description: "A father trains his daughters in wrestling.",
    backdrop: ""
  },
  {
    id: "23",
    title: "Baahubali 2",
    poster: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=600&fit=crop",
    rating: 8.2,
    genres: ["Action", "Drama"],
    releaseDate: "2017",
    duration: "2h 47m",
    language: "Telugu",
    description: "The conclusion of the epic saga.",
    backdrop: ""
  }
];
