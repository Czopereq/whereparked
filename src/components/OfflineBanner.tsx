import { IonIcon, IonText } from '@ionic/react';
import { cloudOfflineOutline } from 'ionicons/icons';

import { useNetworkStatus } from '../hooks/useNetworkStatus';

/** Pasek informujący o braku sieci; bez sieci nie działa tylko podkład mapy. */
const OfflineBanner: React.FC = () => {
  const online = useNetworkStatus();
  if (online) return null;
  return (
    <div
      role="status"
      style={{
        background: 'var(--ion-color-warning)',
        color: 'var(--ion-color-warning-contrast)',
        padding: '8px 16px',
        display: 'flex',
        gap: 8,
        alignItems: 'center',
      }}
    >
      <IonIcon icon={cloudOfflineOutline} aria-hidden="true" />
      <IonText>Jesteś offline — mapa jest niedostępna, dane działają normalnie.</IonText>
    </div>
  );
};

export default OfflineBanner;
