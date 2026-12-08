import { describe, expect, test } from 'vitest';

import { formatDuration, paidUntil, remainingMs } from './time';

describe('time utils', () => {
  const p = { startedAt: '2026-12-08T10:00:00.000Z', paidMinutes: 90 };

  test('paidUntil liczy koniec opłaconego czasu', () => {
    expect(paidUntil(p)?.toISOString()).toBe('2026-12-08T11:30:00.000Z');
    expect(paidUntil({ startedAt: p.startedAt })).toBeNull();
  });

  test('remainingMs zwraca dodatnie przed końcem i ujemne po czasie', () => {
    expect(remainingMs(p, new Date('2026-12-08T11:00:00.000Z'))).toBe(30 * 60_000);
    expect(remainingMs(p, new Date('2026-12-08T11:40:00.000Z'))).toBe(-10 * 60_000);
    expect(remainingMs({ startedAt: p.startedAt }, new Date())).toBeNull();
  });

  test('formatDuration formatuje minuty i godziny', () => {
    expect(formatDuration(45 * 60_000)).toBe('45 min');
    expect(formatDuration(65 * 60_000)).toBe('1 h 05 min');
    expect(formatDuration(-10 * 60_000)).toBe('10 min');
    expect(formatDuration(30_000)).toBe('0 min');
  });
});
