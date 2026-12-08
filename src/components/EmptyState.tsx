import { IonButton, IonIcon, IonText } from '@ionic/react';

import './EmptyState.css';

interface Props {
  icon: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Komunikat dla pustej listy / braku danych, z opcjonalnym przyciskiem akcji. */
const EmptyState: React.FC<Props> = ({ icon, title, message, actionLabel, onAction }) => (
  <div className="empty-state">
    <IonIcon icon={icon} className="empty-state__icon" aria-hidden="true" />
    <h2>{title}</h2>
    <IonText color="medium">
      <p>{message}</p>
    </IonText>
    {actionLabel && onAction && (
      <IonButton onClick={onAction} size="large">
        {actionLabel}
      </IonButton>
    )}
  </div>
);

export default EmptyState;
