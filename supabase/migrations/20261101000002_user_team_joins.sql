CREATE TABLE public.user_team_joins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  team_id uuid NOT NULL REFERENCES public.saved_teams(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, team_id)
);
GRANT SELECT, DELETE ON public.user_team_joins TO authenticated;
GRANT ALL ON public.user_team_joins TO service_role;
ALTER TABLE public.user_team_joins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see their own team joins" ON public.user_team_joins FOR SELECT TO authenticated
USING (user_id = (select auth.uid()));
CREATE POLICY "Users can leave a team they joined" ON public.user_team_joins FOR DELETE TO authenticated
USING (user_id = (select auth.uid()));
CREATE INDEX user_team_joins_team_id_idx ON public.user_team_joins(team_id);

CREATE FUNCTION public.lookup_team_by_code(p_code text)
RETURNS TABLE(id uuid, name text, category text, season text, team_code text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT t.id, t.name, t.category, t.season, t.team_code FROM public.saved_teams t
 WHERE auth.uid() IS NOT NULL AND t.team_code = upper(trim(p_code));
$$;
CREATE FUNCTION public.join_team_by_code(p_code text)
RETURNS TABLE(id uuid, name text, category text, season text, team_code text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE target public.saved_teams%ROWTYPE;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Accesso richiesto'; END IF;
 SELECT * INTO target FROM public.saved_teams t WHERE t.team_code = upper(trim(p_code)) FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Codice squadra non valido'; END IF;
 INSERT INTO public.user_team_joins(user_id, team_id) VALUES(auth.uid(), target.id)
 ON CONFLICT(user_id, team_id) DO NOTHING;
 RETURN QUERY SELECT target.id, target.name, target.category, target.season, target.team_code;
END;
$$;
REVOKE ALL ON FUNCTION public.lookup_team_by_code(text), public.join_team_by_code(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.lookup_team_by_code(text), public.join_team_by_code(text) TO authenticated, service_role;
