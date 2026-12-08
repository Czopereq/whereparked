import { AppLauncher } from '@capacitor/app-launcher';

import { directionsUrl } from '../utils/mapsLink';

/** Otwiera nawigację (Google Maps lub przeglądarkę) do auta. `false`, gdy się nie udało. */
export async function openDirections(latitude: number, longitude: number): Promise<boolean> {
  try {
    const { completed } = await AppLauncher.openUrl({ url: directionsUrl(latitude, longitude) });
    return completed;
  } catch (error) {
    console.warn('Nie udało się otworzyć nawigacji', error);
    return false;
  }
}
