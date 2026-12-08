import { Preferences } from '@capacitor/preferences';

/** Klucze w Preferences; sufiks wersji pozwala kiedyś zmienić format danych. */
export const STORAGE_KEYS = {
  parkings: 'parkings.v1',
  settings: 'settings.v1',
} as const;

/**
 * Odczytuje wartość JSON. Brak klucza albo uszkodzone dane zwracają `fallback`,
 * dzięki czemu aplikacja zawsze się uruchomi.
 */
export async function readJson<T>(key: string, fallback: T): Promise<T> {
  const { value } = await Preferences.get({ key });
  if (value === null) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch (error) {
    console.warn(`Uszkodzone dane pod kluczem "${key}", używam wartości domyślnej.`, error);
    return fallback;
  }
}

export async function writeJson<T>(key: string, value: T): Promise<void> {
  await Preferences.set({ key, value: JSON.stringify(value) });
}
