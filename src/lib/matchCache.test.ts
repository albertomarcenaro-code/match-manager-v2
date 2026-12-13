import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearMatchCaches, getMatchCacheKey, resolveMatchRecovery, restoreCachedMatch } from './matchCache';

function memoryStorage(entries: Record<string, string>): Storage {
  const map = new Map(Object.entries(entries));
  return {
    get length() { return map.size; },
    key: index => [...map.keys()][index] ?? null,
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key, value); },
    removeItem: key => { map.delete(key); },
    clear: () => map.clear(),
  };
}

test('the same match is isolated between two accounts and guests', () => {
  const first = getMatchCacheKey('match-1', 'account-a', false);
  const second = getMatchCacheKey('match-1', 'account-b', false);
  const guest = getMatchCacheKey('match-1', 'account-a', true);
  assert.equal(first, 'match-cache:v1:user:account-a:match-1');
  assert.equal(second, 'match-cache:v1:user:account-b:match-1');
  assert.equal(guest, 'match-cache:v1:guest:match-1');
  assert.equal(getMatchCacheKey('match-1', null, false), null);
  const storage = memoryStorage({ [String(first)]: 'private roster' });
  assert.equal(storage.getItem(String(second)), null);
  assert.equal(storage.getItem(String(guest)), null);
});

test('logout and guest transitions erase all match copies but preserve unrelated settings', () => {
  const storage = memoryStorage({
    'match_state_123': 'old private match', 'match_manager_state': 'legacy',
    'match-manager-state': 'legacy', 'match_config_123': 'config',
    'match-timer-state': 'timer', 'tournament-state': 'tournament',
    'match-cache:v1:user:account-a:123': 'private', 'match-cache:v1:guest:123': 'guest',
    'theme': 'dark', 'sb-auth-token': 'session',
  });
  clearMatchCaches(storage);
  assert.equal(storage.length, 2);
  assert.equal(storage.getItem('theme'), 'dark');
  assert.equal(storage.getItem('sb-auth-token'), 'session');
});

test('startup discards unowned legacy data but preserves same-account recovery', () => {
  const storage = memoryStorage({ 'match_state_123': 'unowned', 'match-cache:v1:user:account-a:123': 'owned' });
  clearMatchCaches(storage, true);
  assert.equal(storage.getItem('match_state_123'), null);
  assert.equal(storage.getItem('match-cache:v1:user:account-a:123'), 'owned');
});

test('saved account match wins over a stale local recovery copy', () => {
  const cloud = { homeScore: 3, awayScore: 2, player: 'ACCOUNT PLAYER' };
  const cached = { homeScore: 0, awayScore: 0, player: 'OLD PLAYER' };
  assert.deepEqual(resolveMatchRecovery(cloud, cached, cached), cloud);
});

test('a match saved on another device restores even with no local copy', () => {
  const cloud = { homeScore: 4, events: ['goal'] };
  assert.deepEqual(resolveMatchRecovery(cloud, null, { homeScore: 0, events: [] }), cloud);
});

test('unsaved drafts and guest matches retain their recovery copy', () => {
  const draft = { homeScore: 1, events: ['goal'] };
  assert.deepEqual(resolveMatchRecovery(null, draft, { homeScore: 0, events: [] }), draft);
});

test('a new guest match starts empty instead of inheriting the previous match', () => {
  const empty = { homeScore: 0, awayScore: 0, players: [] as string[], events: [] as string[] };
  const storage = memoryStorage({
    'match-cache:v1:guest:previous': JSON.stringify({ homeScore: 3, players: ['VECCHIO'], events: ['goal'] }),
  });
  assert.deepEqual(restoreCachedMatch(storage, 'match-cache:v1:guest:new', empty), empty);
});

test('reopening the same guest match still restores its own recovery copy', () => {
  const empty = { homeScore: 0, players: [] as string[] };
  const storage = memoryStorage({
    'match-cache:v1:guest:current': JSON.stringify({ homeScore: 2, players: ['OSPITE'] }),
  });
  assert.deepEqual(restoreCachedMatch(storage, 'match-cache:v1:guest:current', empty), {
    homeScore: 2,
    players: ['OSPITE'],
  });
});
