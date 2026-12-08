import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Parking } from '../models/parking';
import { DEFAULT_SETTINGS, type Settings } from '../models/settings';
import * as parkingService from '../services/parkingService';
import { applyTheme, getSettings, saveSettings } from '../services/settingsService';

import { ParkingContext, type ParkingContextValue } from './parkingContext';

/** Trzyma listę parkowań i ustawienia; widoki wołają akcje stąd, a nie serwisy bezpośrednio. */
export function ParkingProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [parkings, setParkings] = useState<Parking[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setParkings(await parkingService.listParkings());
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const loaded = await getSettings();
        setSettings(loaded);
        applyTheme(loaded.theme);
        await refresh();
      } catch (error) {
        console.error('Nie udało się wczytać danych', error);
      } finally {
        setLoading(false);
      }
    })();
  }, [refresh]);

  // Przy motywie "system" reagujemy na zmianę trybu w telefonie.
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme(settings.theme);
    query?.addEventListener?.('change', onChange);
    return () => query?.removeEventListener?.('change', onChange);
  }, [settings.theme]);

  const value = useMemo<ParkingContextValue>(
    () => ({
      parkings,
      active: parkings.find((p) => !p.endedAt),
      loading,
      settings,
      refresh,
      create: async (input) => {
        const created = await parkingService.createParking(input);
        await refresh();
        return created;
      },
      update: async (id, input) => {
        const updated = await parkingService.updateParking(id, input);
        await refresh();
        return updated;
      },
      end: async (id) => {
        await parkingService.endParking(id);
        await refresh();
      },
      remove: async (id) => {
        await parkingService.deleteParking(id);
        await refresh();
      },
      clearHistory: async () => {
        const removed = await parkingService.clearHistory();
        await refresh();
        return removed;
      },
      updateSettings: async (next) => {
        await saveSettings(next);
        setSettings(next);
        applyTheme(next.theme);
      },
    }),
    [parkings, loading, settings, refresh],
  );

  return <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>;
}
