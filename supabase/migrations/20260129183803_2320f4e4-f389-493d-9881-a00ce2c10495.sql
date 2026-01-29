-- Create a secure booking function that validates all inputs server-side
CREATE OR REPLACE FUNCTION public.create_secure_booking(
  p_movie_id UUID,
  p_showtime TEXT,
  p_seats INTEGER,
  p_show_date DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  booking_id UUID,
  calculated_amount NUMERIC,
  status TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking_id UUID;
  v_price NUMERIC;
  v_total_amount NUMERIC;
  v_movie_exists BOOLEAN;
  v_showtime_available BOOLEAN;
BEGIN
  -- Validate user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Validate seat count (1-10)
  IF p_seats < 1 OR p_seats > 10 THEN
    RAISE EXCEPTION 'Seat count must be between 1 and 10';
  END IF;

  -- Check movie exists
  SELECT EXISTS(SELECT 1 FROM movies WHERE id = p_movie_id) INTO v_movie_exists;
  IF NOT v_movie_exists THEN
    RAISE EXCEPTION 'Movie not found';
  END IF;

  -- Get price from movie_showtimes if available, otherwise from movies table
  SELECT ms.price INTO v_price
  FROM movie_showtimes ms
  WHERE ms.movie_id = p_movie_id
    AND ms.show_date = p_show_date
    AND ms.showtime::text = p_showtime
  LIMIT 1;

  -- If no showtime found in movie_showtimes, check movies table
  IF v_price IS NULL THEN
    SELECT m.price INTO v_price
    FROM movies m
    WHERE m.id = p_movie_id;
  END IF;

  -- Default price if still null
  IF v_price IS NULL THEN
    v_price := 250.00;
  END IF;

  -- Calculate total amount (price * seats)
  v_total_amount := v_price * p_seats;

  -- Create the booking with server-calculated amount
  INSERT INTO bookings (
    user_id,
    movie_id,
    showtime,
    seats,
    total_amount,
    booking_date,
    status
  )
  VALUES (
    auth.uid(),
    p_movie_id,
    p_showtime,
    p_seats,
    v_total_amount,
    p_show_date,
    'pending'
  )
  RETURNING id INTO v_booking_id;

  RETURN QUERY SELECT v_booking_id, v_total_amount, 'pending'::TEXT;
END;
$$;

-- Create function to update booking to paid status with payment ID
CREATE OR REPLACE FUNCTION public.complete_booking_payment(
  p_booking_id UUID,
  p_payment_id TEXT
)
RETURNS TABLE (
  success BOOLEAN,
  message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_current_status TEXT;
BEGIN
  -- Validate user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Get booking info and verify ownership
  SELECT user_id, status INTO v_user_id, v_current_status
  FROM bookings
  WHERE id = p_booking_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Booking not found';
  END IF;

  IF v_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Not authorized to update this booking';
  END IF;

  IF v_current_status != 'pending' THEN
    RAISE EXCEPTION 'Booking is not in pending status';
  END IF;

  -- Update booking to paid
  UPDATE bookings
  SET 
    status = 'paid',
    payment_id = p_payment_id,
    updated_at = now()
  WHERE id = p_booking_id;

  RETURN QUERY SELECT true, 'Payment completed successfully'::TEXT;
END;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION public.create_secure_booking(UUID, TEXT, INTEGER, DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_booking_payment(UUID, TEXT) TO authenticated;