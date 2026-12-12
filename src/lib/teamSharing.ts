export interface TeamCodeRow {
  id: string;
  name: string;
  category: string | null;
  team_code: string | null;
  season: string | null;
}

interface SharingTransport {
  join(code: string): PromiseLike<{ data: TeamCodeRow[] | null; error: { message: string } | null }>;
  leave(teamId: string, userId: string): PromiseLike<{ error: { message: string } | null }>;
  remember(teamId: string, code: string): Promise<boolean>;
}

export function createTeamSharingActions(transport: SharingTransport) {
  return {
    async join(code: string, userId: string | undefined): Promise<{ ok: boolean; teamId?: string; teamName?: string; error?: string }> {
      if (!userId) return { ok: false, error: 'Accedi prima di unirti alla squadra.' };
      const normalized = code.trim().toUpperCase();
      if (!normalized) return { ok: false, error: 'Inserisci un codice squadra.' };
      if (!/^[A-Z0-9\-]+$/.test(normalized)) return { ok: false, error: 'Il codice può contenere solo lettere, numeri e trattini.' };
      try {
        const { data, error } = await transport.join(normalized);
        if (error) return { ok: false, error: `Impossibile unirti alla squadra: ${error.message}` };
        const team = data?.[0];
        if (!team?.team_code) return { ok: false, error: 'Il collegamento non è stato confermato. Riprova.' };
        // Local selection is written only after the membership transaction succeeds.
        await transport.remember(team.id, team.team_code);
        return { ok: true, teamId: team.id, teamName: team.name };
      } catch {
        return { ok: false, error: 'Impossibile contattare il servizio. Controlla la connessione e riprova.' };
      }
    },
    async leave(teamId: string, userId: string | undefined): Promise<boolean> {
      if (!userId) return false;
      try {
        const { error } = await transport.leave(teamId, userId);
        return !error;
      } catch {
        return false;
      }
    },
  };
}