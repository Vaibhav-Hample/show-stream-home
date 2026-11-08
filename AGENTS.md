# Project Architecture Rules

- Apply database schema and function-permission changes through versioned SQL migrations; keep booking and payment `SECURITY DEFINER` RPCs restricted to authenticated callers and validate ownership with `auth.uid()` because they bypass row policies for mock checkout.