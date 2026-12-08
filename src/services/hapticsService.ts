import { Haptics, NotificationType } from '@capacitor/haptics';

/** Krótka wibracja potwierdzająca zapis. Brak wsparcia (np. przeglądarka) jest ignorowany. */
export async function vibrateSuccess(): Promise<void> {
  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch {
    // Urządzenie bez wibracji — pomijamy.
  }
}
