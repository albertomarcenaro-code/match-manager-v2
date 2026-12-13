import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRemovedStaffIds, toTournamentMatchPlayers, withoutPendingJersey } from './tournamentRoster';

test('a new tournament match receives exactly the current convocati', () => {
  const current = [
    { id: 'new-player', name: 'NUOVO CONVOCATO', number: 7 },
    { id: 'kept-player', name: 'CONFERMATO', number: 10 },
  ];
  assert.deepEqual(toTournamentMatchPlayers(current), current);
  assert.equal(toTournamentMatchPlayers(current).some(p => p.id === 'removed-player'), false);
});

test('saved staff removed from the draft remains scheduled for database deletion', () => {
  assert.deepEqual(
    getRemovedStaffIds(['staff-kept', 'staff-removed'], ['staff-kept', 'staff-new']),
    ['staff-removed'],
  );
});

test('removing a player preserves another player pending jersey number', () => {
  const pending = new Map([
    ['player-a', { number: 8 }],
    ['player-b', { number: 12 }],
  ]);
  const next = withoutPendingJersey(pending, 'player-b');
  assert.deepEqual(next.get('player-a'), { number: 8 });
  assert.equal(next.has('player-b'), false);
});
