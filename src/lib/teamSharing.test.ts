import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTeamSharingActions } from './teamSharing';

const team = { id: 'team-a', name: 'Squadra A', category: null, season: null, team_code: '2026-ABC' };

test('failed join never reports success or saves a local team', async () => {
  let remembered = false;
  const actions = createTeamSharingActions({
    join: async () => ({ data: null, error: { message: 'Codice squadra non valido' } }),
    leave: async () => ({ error: null }),
    remember: async () => { remembered = true; return true; },
  });
  const result = await actions.join('2026-ABC', 'user-b');
  assert.equal(result.ok, false);
  assert.match(result.error ?? '', /Codice squadra non valido/);
  assert.equal(remembered, false);
});

test('successful join remembers the team only after database confirmation', async () => {
  const order: string[] = [];
  const actions = createTeamSharingActions({
    join: async code => { assert.equal(code, '2026-ABC'); order.push('confirmed'); return { data: [team], error: null }; },
    leave: async () => ({ error: null }),
    remember: async (id, code) => { assert.equal(id, 'team-a'); assert.equal(code, '2026-ABC'); order.push('remembered'); return true; },
  });
  assert.deepEqual(await actions.join(' 2026-abc ', 'user-b'), { ok: true, teamId: 'team-a', teamName: 'Squadra A' });
  assert.deepEqual(order, ['confirmed', 'remembered']);
});

test('leave returns failure for returned database errors and network failures', async () => {
  const make = (leave: () => Promise<{ error: { message: string } | null }>) => createTeamSharingActions({
    join: async () => ({ data: [], error: null }), leave, remember: async () => true,
  });
  assert.equal(await make(async () => ({ error: { message: 'Accesso negato' } })).leave('team-a', 'user-b'), false);
  assert.equal(await make(async () => { throw new Error('offline'); }).leave('team-a', 'user-b'), false);
  assert.equal(await make(async () => ({ error: null })).leave('team-a', 'user-b'), true);
});