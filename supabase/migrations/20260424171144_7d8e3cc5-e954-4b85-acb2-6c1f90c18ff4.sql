
-- 1. Create roles infrastructure (separate table to prevent privilege escalation)
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to safely check roles (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

COMMENT ON FUNCTION public.has_role IS 'SECURITY DEFINER required to bypass RLS on user_roles for safe role checks from policies without recursion.';

-- RLS: users can view their own roles; only admins can manage
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Add DELETE policy on profiles (GDPR right to erasure)
CREATE POLICY "Users can delete their own profile"
  ON public.profiles FOR DELETE
  USING (auth.uid() = user_id);

-- 3. Add DELETE policy on bookings (owner-scoped)
CREATE POLICY "Users can delete their own bookings"
  ON public.bookings FOR DELETE
  USING (auth.uid() = user_id);

-- 4. Add DELETE policy on user_preferences (owner-scoped)
CREATE POLICY "Users can delete their own preferences"
  ON public.user_preferences FOR DELETE
  USING (auth.uid() = user_id);

-- 5. Document SECURITY DEFINER functions (justification for audit trail)
COMMENT ON FUNCTION public.handle_new_user IS 'SECURITY DEFINER required: triggered by auth.users INSERT, needs elevated rights to seed profile and preferences rows for the new user.';
COMMENT ON FUNCTION public.update_movie_availability IS 'SECURITY DEFINER required: trigger recalculates aggregate seat availability across all bookings for a movie; must bypass per-row RLS.';
COMMENT ON FUNCTION public.create_secure_booking IS 'SECURITY DEFINER required: server-side booking creation with price calculation. Uses auth.uid() to enforce ownership — booking is always inserted with auth.uid() as user_id, preventing impersonation.';
COMMENT ON FUNCTION public.complete_booking_payment IS 'SECURITY DEFINER required: payment finalization. Strictly verifies booking ownership (v_user_id != auth.uid()) and current status (pending) before updating, preventing tampering.';
