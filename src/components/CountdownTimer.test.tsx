import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import CountdownTimer from './CountdownTimer';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-08T12:00:00Z'));
});
afterEach(() => vi.useRealTimers());

test('po czasie pokazuje "Czas minął"', () => {
  render(<CountdownTimer parking={{ startedAt: '2026-12-08T10:00:00.000Z', paidMinutes: 60 }} />);
  expect(screen.getByText(/^Czas minął/)).toHaveTextContent('Czas minął 1 h 00 min temu');
});

test('przed końcem pokazuje pozostały czas', () => {
  render(<CountdownTimer parking={{ startedAt: '2026-12-08T11:30:00.000Z', paidMinutes: 60 }} />);
  expect(screen.getByText(/^Pozostało/)).toHaveTextContent('Pozostało: 30 min');
});

test('bez limitu pokazuje "Bez limitu czasu"', () => {
  render(<CountdownTimer parking={{ startedAt: '2026-12-08T11:30:00.000Z' }} />);
  expect(screen.getByText('Bez limitu czasu')).toBeInTheDocument();
});
