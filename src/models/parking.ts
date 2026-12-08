/** Skąd pochodzi zapisana pozycja auta. */
export type LocationSource = 'gps' | 'manual';

/** Zapisane parkowanie. Brak `endedAt` oznacza parkowanie aktywne (może być tylko jedno). */
export interface Parking {
  id: string;
  latitude: number;
  longitude: number;
  /** Dokładność pozycji z GPS w metrach. */
  accuracy?: number;
  locationSource: LocationSource;
  /** Notatka, 0–200 znaków. */
  note: string;
  /** Miejsce, np. "-2, B14"; 0–30 znaków. */
  spot: string;
  /** Ścieżka pliku zdjęcia w Filesystem (Directory.Data). */
  photoPath?: string;
  /** Początek parkowania (ISO). */
  startedAt: string;
  /** Opłacony czas w minutach; brak = bez limitu. */
  paidMinutes?: number;
  reminderMinutesBefore?: number;
  notificationId?: number;
  /** Koniec parkowania (ISO); brak = aktywne. */
  endedAt?: string;
}

/** Dane z formularza parkowania, przed walidacją. */
export interface ParkingInput {
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  locationSource: LocationSource;
  spot: string;
  note: string;
  photoPath?: string;
  isPaid: boolean;
  paidMinutes?: number;
  reminderMinutesBefore?: number;
}
