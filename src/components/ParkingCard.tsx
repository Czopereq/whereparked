import { IonBadge, IonIcon, IonItem, IonLabel, IonThumbnail } from '@ionic/react';
import { carOutline } from 'ionicons/icons';
import { useEffect, useState } from 'react';

import type { Parking } from '../models/parking';
import { loadPhoto } from '../services/photoService';
import { formatDateTime, formatDuration } from '../utils/time';

interface Props {
  parking: Parking;
  onClick: () => void;
}

/** Pozycja listy historii: miniatura, data, czas trwania, miejsce. */
const ParkingCard: React.FC<Props> = ({ parking, onClick }) => {
  const [thumb, setThumb] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (parking.photoPath) loadPhoto(parking.photoPath).then((url) => active && setThumb(url));
    return () => {
      active = false;
    };
  }, [parking.photoPath]);

  const duration = parking.endedAt
    ? formatDuration(new Date(parking.endedAt).getTime() - new Date(parking.startedAt).getTime())
    : null;

  return (
    <IonItem button detail onClick={onClick}>
      <IonThumbnail slot="start">
        {parking.photoPath && thumb ? (
          <img src={thumb} alt="" />
        ) : (
          <IonIcon icon={carOutline} style={{ fontSize: 40, margin: 8 }} aria-hidden="true" />
        )}
      </IonThumbnail>
      <IonLabel>
        <h2>{formatDateTime(parking.startedAt)}</h2>
        <p>{parking.spot || parking.note || 'Bez opisu'}</p>
        {duration && <p>Czas: {duration}</p>}
      </IonLabel>
      {!parking.endedAt && (
        <IonBadge slot="end" color="success">
          Aktywne
        </IonBadge>
      )}
    </IonItem>
  );
};

export default ParkingCard;
