ALTER TABLE public.tournament_staff
  ADD COLUMN IF NOT EXISTS is_dismissed boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.tournament_staff.is_dismissed IS
  'Staff rimosso dalla rosa del torneo; conservato per non ripristinarlo dai suggerimenti dell’anagrafica squadra.';