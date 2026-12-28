CREATE OR REPLACE FUNCTION public.create_secure_booking(p_movie_id uuid, p_showtime text, p_seats integer, p_show_date date DEFAULT CURRENT_DATE)
RETURNS TABLE(booking_id uuid, calculated_amount numeric, status text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_booking_id UUID;
  v_price NUMERIC;
  v_total_amount NUMERIC;
  v_movie_exists BOOLEAN;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_seats < 1 OR p_seats > 10 THEN
    RAISE EXCEPTION 'Seat count must be between 1 and 10';
  END IF;

  SELECT EXISTS(SELECT 1 FROM movies WHERE id = p_movie_id) INTO v_movie_exists;
  IF NOT v_movie_exists THEN
    RAISE EXCEPTION 'Movie not found';
  END IF;

  SELECT ms.price INTO v_price
  FROM movie_showtimes ms
  WHERE ms.movie_id = p_movie_id
    AND ms.show_date = p_show_date
    AND (
      ms.showtime::text = p_showtime
      OR ltrim(to_char(ms.showtime, 'HH12:MI AM'), '0') = split_part(p_showtime, ' at ', 1)
    )
  LIMIT 1;

  IF v_price IS NULL THEN
    SELECT m.price INTO v_price
    FROM movies m
    WHERE m.id = p_movie_id;
  END IF;

  IF v_price IS NULL THEN
    v_price := 250.00;
  END IF;

  v_total_amount := v_price * p_seats;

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
$function$;

REVOKE ALL ON FUNCTION public.create_secure_booking(uuid, text, integer, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_secure_booking(uuid, text, integer, date) TO authenticated;