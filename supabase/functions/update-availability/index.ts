import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Starting movie availability update...');

    // Get all movies
    const { data: movies, error: moviesError } = await supabase
      .from('movies')
      .select('id, total_seats');

    if (moviesError) {
      throw moviesError;
    }

    console.log(`Found ${movies?.length || 0} movies to process`);

    // For each movie, calculate booked seats and update availability
    for (const movie of movies || []) {
      // Get total confirmed/paid bookings for this movie
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('seats')
        .eq('movie_id', movie.id)
        .in('status', ['confirmed', 'paid']);

      if (bookingsError) {
        console.error(`Error fetching bookings for movie ${movie.id}:`, bookingsError);
        continue;
      }

      const bookedSeats = bookings?.reduce((sum, b) => sum + (b.seats || 0), 0) || 0;
      const availableSeats = (movie.total_seats || 100) - bookedSeats;
      
      // Determine availability status
      let availabilityStatus: 'available' | 'almost_full' | 'sold_out' = 'available';
      if (availableSeats <= 0) {
        availabilityStatus = 'sold_out';
      } else if (availableSeats <= (movie.total_seats || 100) * 0.2) {
        availabilityStatus = 'almost_full';
      }

      // Update movie
      const { error: updateError } = await supabase
        .from('movies')
        .update({
          available_seats: Math.max(0, availableSeats),
          availability_status: availabilityStatus,
        })
        .eq('id', movie.id);

      if (updateError) {
        console.error(`Error updating movie ${movie.id}:`, updateError);
      } else {
        console.log(`Updated movie ${movie.id}: ${availableSeats} seats available (${availabilityStatus})`);
      }
    }

    console.log('Movie availability update completed');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Movie availability updated successfully',
        moviesProcessed: movies?.length || 0
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error updating movie availability:', errorMessage);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMessage 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
