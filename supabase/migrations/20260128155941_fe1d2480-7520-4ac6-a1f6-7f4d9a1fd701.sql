-- Create theaters table
CREATE TABLE public.theaters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  address TEXT,
  total_screens INTEGER DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create movie_showtimes table to link movies to theaters with specific times
CREATE TABLE public.movie_showtimes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  theater_id UUID NOT NULL REFERENCES public.theaters(id) ON DELETE CASCADE,
  showtime TIME NOT NULL,
  show_date DATE NOT NULL DEFAULT CURRENT_DATE,
  screen_number INTEGER DEFAULT 1,
  available_seats INTEGER DEFAULT 100,
  price NUMERIC DEFAULT 250.00,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(movie_id, theater_id, showtime, show_date, screen_number)
);

-- Enable RLS
ALTER TABLE public.theaters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movie_showtimes ENABLE ROW LEVEL SECURITY;

-- Anyone can view theaters
CREATE POLICY "Anyone can view theaters"
  ON public.theaters FOR SELECT
  USING (true);

-- Anyone can view movie showtimes
CREATE POLICY "Anyone can view movie showtimes"
  ON public.movie_showtimes FOR SELECT
  USING (true);

-- Add triggers for updated_at
CREATE TRIGGER update_theaters_updated_at
  BEFORE UPDATE ON public.theaters
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_movie_showtimes_updated_at
  BEFORE UPDATE ON public.movie_showtimes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample theaters
INSERT INTO public.theaters (name, location, address) VALUES
  ('PVR Cinemas', 'Phoenix Mall, Mumbai', '462, Senapati Bapat Marg, Lower Parel'),
  ('INOX', 'R-City Mall, Ghatkopar', 'LBS Marg, Ghatkopar West'),
  ('Cinepolis', 'Viviana Mall, Thane', 'Eastern Express Highway, Thane'),
  ('Carnival Cinemas', 'Andheri West', 'Linking Road, Andheri West'),
  ('PVR ICON', 'Oberoi Mall, Goregaon', 'Western Express Highway, Goregaon East');