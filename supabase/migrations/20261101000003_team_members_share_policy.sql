CREATE FUNCTION public.user_team_ids() RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT t.id FROM public.saved_teams t WHERE t.user_id = (select auth.uid())
 UNION SELECT j.team_id FROM public.user_team_joins j WHERE j.user_id = (select auth.uid());
$$;
REVOKE ALL ON FUNCTION public.user_team_ids() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.user_team_ids() TO authenticated, service_role;
DROP POLICY "Users can view own saved teams" ON public.saved_teams;
CREATE POLICY "Users view owned and joined teams" ON public.saved_teams FOR SELECT TO authenticated
USING (id IN (select public.user_team_ids()));
DROP POLICY "Users can update own saved teams" ON public.saved_teams;
CREATE POLICY "Users update owned and joined teams" ON public.saved_teams FOR UPDATE TO authenticated
USING (id IN (select public.user_team_ids())) WITH CHECK (id IN (select public.user_team_ids()));
CREATE FUNCTION public.protect_shared_team_identity() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN RAISE EXCEPTION 'Il proprietario della squadra non può essere modificato'; END IF;
 IF auth.uid() IS DISTINCT FROM OLD.user_id AND NEW.team_code IS DISTINCT FROM OLD.team_code THEN
   RAISE EXCEPTION 'Solo il proprietario può cambiare il codice squadra';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER protect_shared_team_identity BEFORE UPDATE ON public.saved_teams FOR EACH ROW EXECUTE FUNCTION public.protect_shared_team_identity();
DROP POLICY "Users manage own team members" ON public.team_members;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_members TO authenticated;
GRANT ALL ON public.team_members TO service_role;
CREATE POLICY "Team roster read" ON public.team_members FOR SELECT TO authenticated
USING (team_id IN (select public.user_team_ids()));
CREATE POLICY "Team roster insert" ON public.team_members FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()) AND team_id IN (select public.user_team_ids()));
CREATE POLICY "Team roster update" ON public.team_members FOR UPDATE TO authenticated
USING (team_id IN (select public.user_team_ids())) WITH CHECK (team_id IN (select public.user_team_ids()));
CREATE POLICY "Team roster delete" ON public.team_members FOR DELETE TO authenticated
USING (team_id IN (select public.user_team_ids()));
CREATE INDEX IF NOT EXISTS team_members_team_id_idx ON public.team_members(team_id);
CREATE INDEX IF NOT EXISTS saved_teams_user_id_idx ON public.saved_teams(user_id);
