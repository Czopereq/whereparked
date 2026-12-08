import { createContext, useContext } from 'react';

import type { Parking, ParkingInput } from '../models/parking';
import type { Settings } from '../models/settings';

export interface ParkingContextValue {
  parkings: Parking[];
  active?: Parking;
  loading: boolean;
  settings: Settings;
  refresh: () => Promise<void>;
  create: (input: ParkingInput) => Promise<Parking>;
  update: (id: string, input: ParkingInput) => Promise<Parking>;
  end: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  clearHistory: () => Promise<number>;
  updateSettings: (settings: Settings) => Promise<void>;
}

export const ParkingContext = createContext<ParkingContextValue | null>(null);

/** Dostęp do stanu i akcji aplikacji z dowolnego widoku. */
export function useParkings(): ParkingContextValue {
  const context = useContext(ParkingContext);
  if (!context) throw new Error('useParkings musi być użyty wewnątrz <ParkingProvider>');
  return context;
}
