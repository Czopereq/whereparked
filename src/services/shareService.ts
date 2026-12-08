import { Share } from '@capacitor/share';

import type { Parking } from '../models/parking';
import { mapUrl } from '../utils/mapsLink';

/** Otwiera systemowe udostępnianie z lokalizacją auta. `false` przy anulowaniu lub braku wsparcia. */
export async function shareParking(parking: Parking): Promise<boolean> {
  const details = [parking.spot && `Miejsce: ${parking.spot}`, parking.note].filter(Boolean).join('\n');
  try {
    const { value: canShare } = await Share.canShare();
    if (!canShare) return false;
    await Share.share({
      title: 'Moje auto',
      text: details ? `Tu zaparkowałem auto.\n${details}` : 'Tu zaparkowałem auto.',
      url: mapUrl(parking.latitude, parking.longitude),
      dialogTitle: 'Udostępnij lokalizację auta',
    });
    return true;
  } catch {
    // Anulowanie przez użytkownika też kończy się wyjątkiem — to nie jest błąd.
    return false;
  }
}
