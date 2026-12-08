import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonPage,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  useIonAlert,
  useIonRouter,
  useIonToast,
} from '@ionic/react';
import { add, carSportOutline, informationCircleOutline, navigateOutline, stopCircleOutline } from 'ionicons/icons';

import CountdownTimer from '../components/CountdownTimer';
import EmptyState from '../components/EmptyState';
import OfflineBanner from '../components/OfflineBanner';
import ParkingMap from '../components/ParkingMap';
import { useParkings } from '../context/parkingContext';
import { openDirections } from '../services/navigationService';
import { formatDateTime } from '../utils/time';

/** Ekran startowy: aktywne parkowanie na mapie albo zachęta do zapisania miejsca. */
const HomePage: React.FC = () => {
  const { active, loading, end } = useParkings();
  const router = useIonRouter();
  const [presentAlert] = useIonAlert();
  const [presentToast] = useIonToast();

  const goToNew = () => router.push('/parking/new');

  const confirmEnd = () => {
    if (!active) return;
    presentAlert({
      header: 'Zakończyć parkowanie?',
      message: 'Parkowanie trafi do historii, a przypomnienie zostanie anulowane.',
      buttons: [
        { text: 'Anuluj', role: 'cancel' },
        {
          text: 'Zakończ',
          role: 'destructive',
          handler: () => {
            end(active.id).then(() => presentToast({ message: 'Parkowanie zakończone.', duration: 2000 }));
          },
        },
      ],
    });
  };

  const navigate = async () => {
    if (!active) return;
    const opened = await openDirections(active.latitude, active.longitude);
    if (!opened) presentToast({ message: 'Nie udało się otworzyć nawigacji.', duration: 3000, color: 'warning' });
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Gdzie zaparkowałem?</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <OfflineBanner />
        {loading ? (
          <div className="ion-text-center ion-padding">
            <IonSpinner />
          </div>
        ) : !active ? (
          <EmptyState
            icon={carSportOutline}
            title="Nie masz zapisanego parkowania"
            message="Zapisz miejsce, w którym zostawiasz auto — z mapą, zdjęciem i przypomnieniem o końcu postoju."
            actionLabel="Zaparkuj tutaj"
            onAction={goToNew}
          />
        ) : (
          <>
            <div className="ion-padding">
              <ParkingMap latitude={active.latitude} longitude={active.longitude} height={300} />
            </div>
            <IonCard>
              <IonCardHeader>
                <IonCardSubtitle>Zaparkowano {formatDateTime(active.startedAt)}</IonCardSubtitle>
                <IonCardTitle>{active.spot || 'Twoje auto'}</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <p>
                  <CountdownTimer parking={active} />
                </p>
                {active.note && (
                  <IonText color="medium">
                    <p>{active.note}</p>
                  </IonText>
                )}
                <IonButton expand="block" onClick={navigate} className="ion-margin-top">
                  <IonIcon slot="start" icon={navigateOutline} />
                  Prowadź do auta
                </IonButton>
                <IonButton expand="block" fill="outline" routerLink={`/parking/${active.id}`}>
                  <IonIcon slot="start" icon={informationCircleOutline} />
                  Szczegóły
                </IonButton>
                <IonButton expand="block" fill="clear" color="danger" onClick={confirmEnd}>
                  <IonIcon slot="start" icon={stopCircleOutline} />
                  Zakończ parkowanie
                </IonButton>
              </IonCardContent>
            </IonCard>
          </>
        )}
        {!loading && active && (
          <IonFab slot="fixed" vertical="bottom" horizontal="end">
            <IonFabButton onClick={goToNew} aria-label="Zaparkuj tutaj">
              <IonIcon icon={add} />
            </IonFabButton>
          </IonFab>
        )}
      </IonContent>
    </IonPage>
  );
};

export default HomePage;
