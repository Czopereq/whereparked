import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { useCountdown } from './useCountdown';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-08T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

const parking = { startedAt: '2026-12-08T10:00:00.000Z', paidMinutes: 60 };

test('bez limitu czasu zwraca null', () => {
  const { result } = renderHook(() => useCountdown({ startedAt: parking.startedAt }));
  expect(result.current).toBeNull();
});

test('licznik liczy od zegara, a nie od liczby ticków (powrót z tła)', () => {
  const { result } = renderHook(() => useCountdown(parking));
  expect(result.current).toBe(60 * 60_000);

  // Aplikacja "spała" 30 minut — timery nie tykały, zegar systemowy poszedł do przodu.
  vi.setSystemTime(new Date('2026-12-08T10:30:00Z'));
  act(() => {
    vi.advanceTimersByTime(1000);
  });
  expect(result.current).toBe(30 * 60_000 - 1000);
});
