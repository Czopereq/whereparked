import { IonText } from '@ionic/react';

import { useCountdown } from '../hooks/useCountdown';
import type { Parking } from '../models/parking';
import { formatDuration } from '../utils/time';

interface Props {
  parking: Pick<Parking, 'startedAt' | 'paidMinutes'>;
}

/** Pokazuje, ile zostało opłaconego czasu albo ile minęło po jego końcu. */
const CountdownTimer: React.FC<Props> = ({ parking }) => {
  const remaining = useCountdown(parking);

  if (remaining === null) return <IonText color="medium">Bez limitu czasu</IonText>;
  if (remaining < 0) {
    return (
      <IonText color="danger">
        <strong>Czas minął {formatDuration(remaining)} temu</strong>
      </IonText>
    );
  }
  return (
    <IonText color={remaining < 10 * 60_000 ? 'warning' : 'success'}>
      <strong>Pozostało: {formatDuration(remaining)}</strong>
    </IonText>
  );
};

export default CountdownTimer;
