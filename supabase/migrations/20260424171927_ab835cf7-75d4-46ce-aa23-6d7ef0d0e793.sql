
-- Drop the overly permissive UPDATE policy that allowed users to forge payment status / amount.
-- The complete_booking_payment SECURITY DEFINER function bypasses RLS and remains the only legitimate update path.
DROP POLICY IF EXISTS "Users can update their own bookings" ON public.bookings;
