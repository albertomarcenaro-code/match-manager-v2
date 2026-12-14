import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRemovedStaffIds, restorePendingJerseys, toTournamentMatchPlayers, withoutPendingJersey } from './tournamentRoster';

test('a new tournament match receives exactly the current convocati', () => {
  const current = [
    { id: 'new-player', name: 'NUOVO CONVOCATO', number: 7 },
    { id: 'kept-player', name: 'CONFERMATO', number: 10 },
  ];
  assert.deepEqual(toTournamentMatchPlayers(current), current);
  assert.equal(toTournamentMatchPlayers(current).some(p => p.id === 'removed-player'), false);
});

test('saved and suggested staff removed from the draft remain scheduled for dismissal', () => {
  assert.deepEqual(
    getRemovedStaffIds(
      ['staff-kept', 'staff-removed', 'registry-staff-removed'],
      ['staff-kept', 'staff-new'],
    ),
    ['staff-removed', 'registry-staff-removed'],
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

test('a failed jersey save is retried without overwriting a newer edit', () => {
  const pending = new Map([
    ['player-a', { id: 'player-a', number: 99 }],
  ]);
  const next = restorePendingJerseys(pending, [
    { id: 'player-a', number: 8 },
    { id: 'player-b', number: 12 },
  ], new Set());
  assert.deepEqual(next.get('player-a'), { id: 'player-a', number: 99 });
  assert.deepEqual(next.get('player-b'), { id: 'player-b', number: 12 });
});

test('a failed save never restores a player explicitly removed meanwhile', () => {
  const next = restorePendingJerseys(new Map(), [
    { id: 'player-removed', number: 7 },
  ], new Set(['player-removed']));
  assert.equal(next.size, 0);
});
