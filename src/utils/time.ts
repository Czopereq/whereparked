import type { Parking } from '../models/parking';

type PaidTimeFields = Pick<Parking, 'startedAt' | 'paidMinutes'>;

const MINUTE = 60_000;

/** Moment końca opłaconego postoju albo `null`, gdy parking nie ma limitu czasu. */
export function paidUntil(p: PaidTimeFields): Date | null {
  if (p.paidMinutes === undefined) return null;
  return new Date(new Date(p.startedAt).getTime() + p.paidMinutes * MINUTE);
}

/** Milisekundy do końca opłaconego czasu (ujemne = po czasie) albo `null` bez limitu. */
export function remainingMs(p: PaidTimeFields, now: Date): number | null {
  const end = paidUntil(p);
  return end ? end.getTime() - now.getTime() : null;
}

/** Czas trwania jako "45 min" lub "1 h 05 min" (znak jest pomijany). */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(Math.abs(ms) / MINUTE);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  return `${hours} h ${String(minutes).padStart(2, '0')} min`;
}

/** Data i godzina po polsku, np. "8 gru 2026, 10:00". */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
}
