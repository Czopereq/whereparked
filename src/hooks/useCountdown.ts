import { useEffect, useState } from 'react';

import type { Parking } from '../models/parking';
import { remainingMs } from '../utils/time';

type CountdownSource = Pick<Parking, 'startedAt' | 'paidMinutes'> | undefined;

/**
 * Milisekundy do końca opłaconego postoju (ujemne = po czasie), `null` bez limitu.
 * Co sekundę odczytuje zegar od nowa, więc po powrocie aplikacji z tła wynik jest od razu poprawny.
 */
export function useCountdown(parking: CountdownSource): number | null {
  const [now, setNow] = useState(() => Date.now());
  const startedAt = parking?.startedAt;
  const paidMinutes = parking?.paidMinutes;

  useEffect(() => {
    if (paidMinutes === undefined) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [startedAt, paidMinutes]);

  if (startedAt === undefined) return null;
  return remainingMs({ startedAt, paidMinutes }, new Date(now));
}
