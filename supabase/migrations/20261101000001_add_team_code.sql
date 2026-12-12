-- Private team codes: possession is checked by the join RPC, never by public SELECT.
ALTER TABLE public.saved_teams ADD COLUMN IF NOT EXISTS team_code text;
ALTER TABLE public.saved_teams ALTER COLUMN team_code SET DEFAULT
  (to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)));
UPDATE public.saved_teams SET team_code =
  to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
WHERE team_code IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS saved_teams_team_code_key ON public.saved_teams(team_code) WHERE team_code IS NOT NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_teams TO authenticated;
GRANT ALL ON public.saved_teams TO service_role;
