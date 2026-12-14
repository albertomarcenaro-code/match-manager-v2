export interface TournamentMatchPlayer {
  id: string;
  name: string;
  number: number | null;
}

/** Only the roster supplied by the current tournament is used for a new match. */
export function toTournamentMatchPlayers(players: TournamentMatchPlayer[]): TournamentMatchPlayer[] {
  return players.map(({ id, name, number }) => ({ id, name, number }));
}

/** Persisted staff rows absent from the current draft must be deleted online. */
export function getRemovedStaffIds(persistedIds: Iterable<string>, keptIds: Iterable<string>): string[] {
  const kept = new Set(keptIds);
  return Array.from(persistedIds).filter(id => !kept.has(id));
}

/** Removing one player must not discard another player's unsaved jersey edit. */
export function withoutPendingJersey<T>(pending: Map<string, T>, removedPlayerId: string): Map<string, T> {
  const next = new Map(pending);
  next.delete(removedPlayerId);
  return next;
}

/** Retry failed writes without overwriting newer edits or restoring removed players. */
export function restorePendingJerseys<T extends { id: string }>(
  pending: Map<string, T>,
  failed: T[],
  removedPlayerIds: ReadonlySet<string>,
): Map<string, T> {
  const next = new Map(pending);
  for (const entry of failed) {
    if (!next.has(entry.id) && !removedPlayerIds.has(entry.id)) next.set(entry.id, entry);
  }
  return next;
}
