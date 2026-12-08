import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonAlert,
  useIonRouter,
  useIonToast,
} from '@ionic/react';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

import ParkingForm from '../components/ParkingForm';
import { useParkings } from '../context/parkingContext';
import type { ParkingInput } from '../models/parking';
import { vibrateSuccess } from '../services/hapticsService';

/** Ekran dodawania (/parking/new) i edycji (/parking/:id/edit) parkowania. */
const ParkingFormPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const { parkings, active, loading, settings, create, update } = useParkings();
  const router = useIonRouter();
  const [presentAlert] = useIonAlert();
  const [presentToast] = useIonToast();

  const mode = id ? 'edit' : 'new';
  const editing = id ? parkings.find((p) => p.id === id) : undefined;
  const notFound = mode === 'edit' && !loading && !editing;

  useEffect(() => {
    if (!notFound) return;
    presentToast({ message: 'Nie znaleziono parkowania.', duration: 3000, color: 'warning' });
    router.push('/history', 'back', 'replace');
  }, [notFound, presentToast, router]);

  const confirmEndPrevious = () =>
    new Promise<boolean>((resolve) =>
      presentAlert({
        header: 'Zakończyć poprzednie parkowanie?',
        message: 'Masz już aktywne parkowanie. Nowe zastąpi je, a poprzednie trafi do historii.',
        buttons: [
          { text: 'Anuluj', role: 'cancel', handler: () => resolve(false) },
          { text: 'Zakończ i zapisz', handler: () => resolve(true) },
        ],
        onDidDismiss: (e) => e.detail.role === 'backdrop' && resolve(false),
      }),
    );

  const submit = async (input: ParkingInput): Promise<boolean> => {
    if (mode === 'edit' && editing) {
      await update(editing.id, input);
      await vibrateSuccess();
      presentToast({ message: 'Zapisano zmiany.', duration: 2000 });
      router.goBack();
      return true;
    }

    const created = await create(input);
    await vibrateSuccess();
    if (input.isPaid && created.notificationId === undefined) {
      presentToast({
        message: 'Przypomnienie nie zostanie wysłane — brak zgody na powiadomienia.',
        duration: 4000,
        color: 'warning',
      });
    } else {
      presentToast({ message: 'Zapisano miejsce parkowania.', duration: 2000, color: 'success' });
    }
    router.push('/home', 'root', 'replace');
    return true;
  };

  const cancel = () => (router.canGoBack() ? router.goBack() : router.push('/home', 'root', 'replace'));

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" text="" />
          </IonButtons>
          <IonTitle>{mode === 'new' ? 'Nowe parkowanie' : 'Edycja parkowania'}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {mode === 'edit' && !editing ? (
          <div className="ion-text-center ion-padding">{loading && <IonSpinner />}</div>
        ) : (
          <ParkingForm
            key={editing?.id ?? 'new'}
            mode={mode}
            initial={editing}
            defaultReminderMinutes={settings.defaultReminderMinutes}
            onSubmit={submit}
            onCancel={cancel}
            confirmSave={mode === 'new' && active ? confirmEndPrevious : undefined}
          />
        )}
      </IonContent>
    </IonPage>
  );
};

export default ParkingFormPage;
