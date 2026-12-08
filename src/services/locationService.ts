import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

import { errorInfo } from '../utils/errors';

export type LocationFailure = 'denied' | 'unavailable' | 'timeout';
export type LocationResult =
  { ok: true; latitude: number; longitude: number; accuracy: number } | { ok: false; reason: LocationFailure };

const POSITION_OPTIONS = { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 };

/**
 * Zamienia błąd lokalizacji na jeden z trzech powodów.
 * Kody OS-PLUG-GLOC-* pochodzą z Androida/iOS, liczby 1–3 z GeolocationPositionError w przeglądarce.
 */
export function classifyLocationError(error: unknown): LocationFailure {
  const { code, message } = errorInfo(error);
  if (code === 'OS-PLUG-GLOC-0003' || code === 'OS-PLUG-GLOC-0008' || code === 'OS-PLUG-GLOC-0009' || code === '1') {
    return 'denied';
  }
  if (code === 'OS-PLUG-GLOC-0010' || code === '3' || /time ?out/i.test(message)) return 'timeout';
  if (/denied|permission/i.test(message)) return 'denied';
  return 'unavailable';
}

/** Pobiera bieżącą pozycję, prosząc o zgodę w razie potrzeby. Nigdy nie rzuca wyjątku. */
export async function getCurrentPosition(): Promise<LocationResult> {
  try {
    // W przeglądarce o zgodę pyta samo getCurrentPosition (requestPermissions nie jest tam dostępne).
    if (Capacitor.getPlatform() !== 'web') {
      let status = await Geolocation.checkPermissions();
      if (status.location !== 'granted' && status.coarseLocation !== 'granted') {
        status = await Geolocation.requestPermissions();
      }
      if (status.location !== 'granted' && status.coarseLocation !== 'granted') {
        return { ok: false, reason: 'denied' };
      }
    }
    const position = await Geolocation.getCurrentPosition(POSITION_OPTIONS);
    const { latitude, longitude, accuracy } = position.coords;
    return { ok: true, latitude, longitude, accuracy };
  } catch (error) {
    console.warn('Nie udało się pobrać lokalizacji', error);
    return { ok: false, reason: classifyLocationError(error) };
  }
}
