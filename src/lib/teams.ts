import { supabase } from '@/integrations/supabase/client';

import { createTeamSharingActions, type TeamCodeRow } from './teamSharing';
export type { TeamCodeRow } from './teamSharing';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';

// ----- keys -----
export const ACTIVE_TEAM_KEY = 'match-manager:active-team';
export const ACTIVE_TEAM_USER_KEY = 'match-manager:active-team-user';

// ----- DB shape (derived from generated types) -----

// Deterministic, human-friendly code: "LEVA-YYYY-XXXXXX" uppercase.
export function generateTeamCode(name: string): string {
  const trimmed = (name || '').trim();
  if (!trimmed) {
    const token = crypto.getRandomValues(new Uint8Array(3)).reduce((a, b) => (a << 8) | b, 0);
    return `NA-${new Date().getFullYear()}-${String(token).padStart(6, '0').slice(-6).toUpperCase()}`;
  }
  const leva = extractLeva(trimmed) || String(new Date().getFullYear());
  const token = crypto.getRandomValues(new Uint8Array(3)).reduce((a, b) => (a << 8) | b, 0);
  return `${leva}-${new Date().getFullYear()}-${String(token).padStart(6, '0').slice(-6).toUpperCase()}`;
}

function extractLeva(name: string): string {
  const m = name.match(/(\d{4})/);
  return m ? m[1] : '';
}

// ----- lookup a team by its public code (used by the join flow) -----
export async function lookupTeamByCode(code: string): Promise<TeamCodeRow | null> {
  const { data, error } = await supabase.rpc('lookup_team_by_code', { p_code: code.trim().toUpperCase() });
  if (error) {
    console.error('[teams] lookupByCode error', error);
    throw new Error('Impossibile verificare il codice squadra. Controlla la connessione e riprova.');
  }
  return data?.[0] ?? null;
}

// ----- set / clear the active shared team for the current session -----
export async function setActiveTeam(teamId: string, code: string): Promise<boolean> {
  try {
    localStorage.setItem(ACTIVE_TEAM_KEY, teamId);
    localStorage.setItem(ACTIVE_TEAM_USER_KEY, code);
    return true;
  } catch {
    return false;
  }
}

export function getActiveTeam(): { teamId: string | null; code: string | null } {
  try {
    return {
      teamId: localStorage.getItem(ACTIVE_TEAM_KEY),
      code: localStorage.getItem(ACTIVE_TEAM_USER_KEY),
    };
  } catch {
    return { teamId: null, code: null };
  }
}

export function clearActiveTeam(): void {
  try {
    localStorage.removeItem(ACTIVE_TEAM_KEY);
    localStorage.removeItem(ACTIVE_TEAM_USER_KEY);
  } catch {
    /* ignore */
  }
}

// ----- react hook: the team_id a signed-in user should treat as "shared team" -----
export function useActiveTeamId(): string | null {
  const { user, isGuest } = useAuth();
  const [teamId, setTeamId] = useState<string | null>(null);
  const mountedRef = useRef(true);
  // Il canale realtime viene creato una volta sola: senza un ref confronterebbe
  // sempre il teamId catturato al mount (null) e non riconoscerebbe la rimozione
  // della squadra attiva.
  const teamIdRef = useRef<string | null>(null);
  teamIdRef.current = teamId;

  useEffect(() => {
    mountedRef.current = true;
    if (isGuest || !user) {
      setTeamId(null);
      return;
    }

    // Start from any previously joined team for this account (survives reloads).
    const stored = getActiveTeam();
    setTeamId(null);
    (async () => {
      const { data, error } = await supabase.from('user_team_joins')
        .select('team_id').eq('user_id', user.id).order('joined_at', { ascending: false });
      if (!mountedRef.current || error) return;
      const selected = data.find(row => row.team_id === stored.teamId) ?? data[0];
      if (!selected) return;
      const { data: team, error: teamError } = await supabase.from('saved_teams')
        .select('id, team_code').eq('id', selected.team_id).maybeSingle();
      if (!mountedRef.current || teamError || !team?.team_code) return;
      await setActiveTeam(team.id, team.team_code);
      setTeamId(team.id);
    })();

    // Real-time presence: if somebody changes the team_code / ownership, keep
    // our local active-team in sync with the one this user owns. A shared team
    // that we joined remains active as long as the joined row still exists.
    const channel = supabase
      .channel(`team-code-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'saved_teams',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (!mountedRef.current) return;
          if (payload.eventType === 'DELETE') {
            // We no longer own this team; if it was our active one, drop it.
            if (payload.old?.id === teamIdRef.current) {
              setTeamId(null);
              clearActiveTeam();
            }
            return;
          }
          // insert / update of our own teams: prefer the latest joined one.
          const row = payload.new as { id: string; team_code: string | null } | null;
          if (row?.team_code && stored.teamId === row.id) {
            setTeamId(row.id);
          }
        },
      )
      .subscribe();

    return () => {
      mountedRef.current = false;
      supabase.removeChannel(channel);
    };
  }, [user?.id, isGuest]);

  return teamId;
}

// ----- join flow (owner sees code + copy/share; others join) -----
const sharing = createTeamSharingActions({
  join: code => supabase.rpc('join_team_by_code', { p_code: code }),
  leave: (teamId, userId) => supabase.from('user_team_joins').delete().eq('user_id', userId).eq('team_id', teamId),
  remember: setActiveTeam,
});
export const joinTeamByCode = sharing.join;

/**
 * Tell the server the current user is leaving the shared team they joined.
 * The client should ALSO clear its local active-team reference (done by the
 * caller / JoinTeam screen). Returns true if the server accepted the leave.
 */
export const leaveTeamJoin = sharing.leave;
