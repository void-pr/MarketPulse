import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeDomain, summarizeEvents } from '../server/intent.js';

test('ranks accounts, caps scores, and counts only events in the UTC date range', () => {
  const now = new Date('2026-12-13T17:00:00Z');
  const high = Array.from({ length: 6 }, (_, index) => ({
    domain: 'formant.example',
    page: '/demo',
    occurredAt: new Date(`2026-12-${String(12 - index).padStart(2, '0')}T09:00:00Z`),
  }));
  const event = (domain, page, timestamp) => ({ domain, page, occurredAt: new Date(timestamp) });
  const result = summarizeEvents([
    ...high,
    event('tideline.example', '/pricing', '2026-12-13T10:00:00Z'),
    event('tideline.example', '/pricing', '2026-12-13T11:00:00Z'),
    event('tideline.example', '/demo', '2026-12-06T23:59:59Z'),
    event('tideline.example', '/demo', '2026-12-13T18:00:00Z'),
  ], 7, now);
  assert.deepEqual(result.prospects.map(account => [account.domain, account.score, account.intent]), [
    ['formant.example', 100, 'High'], ['tideline.example', 20, 'Medium'],
  ]);
  assert.equal(result.prospects[0].lastSeen.toISOString(), '2026-12-12T09:00:00.000Z');
  assert.equal(result.activity.length, 7);
  assert.deepEqual(result.activity.at(-1), { date: '2026-12-13', visits: 2 });
  assert.equal(result.visits, 8);
  assert.equal(result.highIntent, 1);
});

test('normalizes company domains and rejects URLs and invalid names', () => {
  assert.equal(normalizeDomain(' Formant.Example '), 'formant.example');
  for (const value of ['https://formant.example', 'foo', 'a..example', '-a.example', 12]) {
    assert.equal(normalizeDomain(value), null);
  }
});
