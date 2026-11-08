REVOKE EXECUTE ON FUNCTION public.create_secure_booking(UUID, TEXT, INTEGER, DATE) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_secure_booking(UUID, TEXT, INTEGER, DATE) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.complete_booking_payment(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_booking_payment(UUID, TEXT) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;