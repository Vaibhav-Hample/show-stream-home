import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      console.log('Missing or invalid authorization header');
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized - Missing authorization' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Create client with user's auth context to verify token
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      console.log('Invalid or expired token:', claimsError?.message);
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized - Invalid token' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const userId = claimsData.claims.sub;
    console.log(`Authenticated user: ${userId}`);

    // Use service role key for admin operations
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify the caller is an admin (prevents privilege escalation via service role)
    const { data: isAdmin, error: roleError } = await supabase
      .rpc('has_role', { _user_id: userId, _role: 'admin' });

    if (roleError || !isAdmin) {
      console.log(`Forbidden: user ${userId} is not an admin`);
      return new Response(
        JSON.stringify({ success: false, error: 'Forbidden - Admin access required' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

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
        moviesProcessed: movies?.length || 0,
        triggeredBy: userId
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    // Log full error server-side only
    console.error('Error updating movie availability:', errorMessage);
    
    // Return generic message to client to avoid info leakage
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: 'Internal server error. Please try again later.' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
