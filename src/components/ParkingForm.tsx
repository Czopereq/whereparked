import {
  IonButton,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonLoading,
  IonNote,
  IonSpinner,
  IonText,
  IonTextarea,
  IonToggle,
  useIonToast,
} from '@ionic/react';
import { locateOutline } from 'ionicons/icons';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { LocationSource, Parking, ParkingInput } from '../models/parking';
import { getCurrentPosition, type LocationFailure, type LocationResult } from '../services/locationService';
import { deletePhoto } from '../services/photoService';
import {
  hasErrors,
  LIMITS,
  parseIntField,
  validateParking,
  type ParkingField,
  type ValidationErrors,
} from '../validation/parkingValidation';

import ParkingMap from './ParkingMap';
import PhotoPicker from './PhotoPicker';

interface Props {
  mode: 'new' | 'edit';
  /** Parkowanie do edycji (tryb "edit"). */
  initial?: Parking;
  defaultReminderMinutes: number;
  /**
   * Zapis; zwrócone `false` oznacza, że użytkownik się wycofał (formularz zostaje bez zmian).
   * Może rzucić wyjątek — formularz pokaże wtedy komunikat.
   */
  onSubmit: (input: ParkingInput) => Promise<boolean | void>;
  onCancel: () => void;
  /** Pytanie przed zapisem (np. o zakończenie poprzedniego parkowania); `false` przerywa zapis. */
  confirmSave?: () => Promise<boolean>;
}

interface Position {
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  source: LocationSource;
}

const LOCATION_MESSAGES: Record<LocationFailure, string> = {
  denied: 'Brak zgody na lokalizację — wskaż miejsce na mapie.',
  unavailable: 'Nie udało się ustalić lokalizacji — spróbuj ponownie lub wskaż na mapie.',
  timeout: 'Nie udało się ustalić lokalizacji — spróbuj ponownie lub wskaż na mapie.',
};

const FIELD_ORDER: ParkingField[] = ['location', 'spot', 'note', 'paidMinutes', 'reminderMinutesBefore'];

/** Komunikat błędu pod polem formularza. */
const FieldError: React.FC<{ field: ParkingField; errors: ValidationErrors }> = ({ field, errors }) =>
  errors[field] ? (
    <IonNote color="danger" id={`error-${field}`} className="ion-padding-start" role="alert">
      {errors[field]}
    </IonNote>
  ) : null;

/** Formularz dodawania i edycji parkowania z walidacją. */
const ParkingForm: React.FC<Props> = ({ mode, initial, defaultReminderMinutes, onSubmit, onCancel, confirmSave }) => {
  const [position, setPosition] = useState<Position>(() =>
    initial
      ? {
          latitude: initial.latitude,
          longitude: initial.longitude,
          accuracy: initial.accuracy,
          source: initial.locationSource,
        }
      : { source: 'gps' },
  );
  const [locating, setLocating] = useState(mode === 'new');
  const [photoPath, setPhotoPath] = useState(initial?.photoPath);
  const [spot, setSpot] = useState(initial?.spot ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [isPaid, setIsPaid] = useState(initial ? initial.paidMinutes !== undefined : false);
  const [paidMinutes, setPaidMinutes] = useState(String(initial?.paidMinutes ?? 60));
  const [reminder, setReminder] = useState(String(initial?.reminderMinutesBefore ?? defaultReminderMinutes));
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [saving, setSaving] = useState(false);
  const [presentToast] = useIonToast();

  // Ref, a nie stan: dwa kliknięcia w tej samej klatce widzą już zablokowany zapis.
  const savingRef = useRef(false);
  // Zdjęcia zrobione w tej sesji formularza — usuwamy niezapisane, żeby nie zostawały sieroty.
  const sessionPhotos = useRef<string[]>([]);

  const applyLocation = useCallback(
    (result: LocationResult) => {
      setLocating(false);
      if (result.ok) {
        setPosition({
          latitude: result.latitude,
          longitude: result.longitude,
          accuracy: result.accuracy,
          source: 'gps',
        });
      } else {
        presentToast({ message: LOCATION_MESSAGES[result.reason], duration: 4000, color: 'warning' });
      }
    },
    [presentToast],
  );

  const locate = async () => {
    setLocating(true);
    applyLocation(await getCurrentPosition());
  };

  // Nowe parkowanie: od razu pobieramy pozycję z GPS.
  useEffect(() => {
    if (mode !== 'new') return;
    let mounted = true;
    getCurrentPosition().then((result) => mounted && applyLocation(result));
    return () => {
      mounted = false;
    };
  }, [mode, applyLocation]);

  const pickOnMap = (latitude: number, longitude: number) =>
    setPosition({ latitude, longitude, accuracy: undefined, source: 'manual' });

  const changePhoto = (path?: string) => {
    if (path) sessionPhotos.current.push(path);
    setPhotoPath(path);
  };

  const discardSessionPhotos = async (keep?: string) => {
    await Promise.all(sessionPhotos.current.filter((p) => p !== keep).map((p) => deletePhoto(p)));
    sessionPhotos.current = keep && sessionPhotos.current.includes(keep) ? [keep] : [];
  };

  const buildInput = (): ParkingInput => ({
    latitude: position.latitude,
    longitude: position.longitude,
    accuracy: position.accuracy,
    locationSource: position.source,
    spot,
    note,
    photoPath,
    isPaid,
    paidMinutes: isPaid ? parseIntField(paidMinutes) : undefined,
    reminderMinutesBefore: isPaid ? parseIntField(reminder) : undefined,
  });

  const save = async () => {
    if (savingRef.current) return;
    const input = buildInput();
    const found = validateParking(input);
    setErrors(found);
    if (hasErrors(found)) {
      const first = FIELD_ORDER.find((f) => found[f]);
      window.setTimeout(() => document.getElementById(`error-${first}`)?.scrollIntoView?.({ block: 'center' }), 50);
      return;
    }

    savingRef.current = true;
    if (confirmSave && !(await confirmSave())) {
      savingRef.current = false;
      return;
    }
    setSaving(true);
    try {
      const saved = await onSubmit(input);
      if (saved !== false) await discardSessionPhotos(photoPath);
    } catch (error) {
      console.error('Nie udało się zapisać parkowania', error);
      presentToast({ message: 'Nie udało się zapisać parkowania.', duration: 3000, color: 'danger' });
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const cancel = async () => {
    await discardSessionPhotos(initial?.photoPath);
    onCancel();
  };

  const hasPosition = position.latitude !== undefined && position.longitude !== undefined;

  return (
    <>
      <IonLoading isOpen={saving} message="Zapisywanie…" />

      <IonList>
        <IonListHeader>
          <IonLabel>Lokalizacja</IonLabel>
        </IonListHeader>
        <div className="ion-padding-horizontal">
          <ParkingMap
            latitude={position.latitude}
            longitude={position.longitude}
            editable
            onPick={pickOnMap}
            height={220}
          />
          <p>
            {locating ? (
              <>
                <IonSpinner name="dots" /> Ustalanie lokalizacji…
              </>
            ) : hasPosition ? (
              <IonText color="medium">
                {position.source === 'gps' && position.accuracy !== undefined
                  ? `Dokładność ±${Math.round(position.accuracy)} m. `
                  : 'Wskazano ręcznie na mapie. '}
                Dotknij mapy, aby poprawić pinezkę.
              </IonText>
            ) : (
              <IonText color="medium">Dotknij mapy, aby wskazać miejsce auta.</IonText>
            )}
          </p>
          <IonButton size="small" fill="outline" onClick={locate} disabled={locating || saving}>
            <IonIcon slot="start" icon={locateOutline} />
            Pobierz z GPS
          </IonButton>
        </div>
        <FieldError field="location" errors={errors} />

        <IonListHeader>
          <IonLabel>Zdjęcie miejsca</IonLabel>
        </IonListHeader>
        <div className="ion-padding-horizontal">
          <PhotoPicker value={photoPath} onChange={changePhoto} disabled={saving} />
        </div>

        <IonListHeader>
          <IonLabel>Opis</IonLabel>
        </IonListHeader>
        <IonItem>
          <IonInput
            data-testid="spot"
            label="Miejsce (np. -2, B14)"
            labelPlacement="stacked"
            value={spot}
            counter
            maxlength={LIMITS.spotMaxLength}
            onIonInput={(e) => setSpot(String(e.detail.value ?? ''))}
          />
        </IonItem>
        <FieldError field="spot" errors={errors} />
        <IonItem>
          <IonTextarea
            data-testid="note"
            label="Notatka"
            labelPlacement="stacked"
            value={note}
            autoGrow
            counter
            maxlength={LIMITS.noteMaxLength}
            onIonInput={(e) => setNote(String(e.detail.value ?? ''))}
          />
        </IonItem>
        <FieldError field="note" errors={errors} />

        <IonListHeader>
          <IonLabel>Czas postoju</IonLabel>
        </IonListHeader>
        <IonItem>
          <IonToggle data-testid="is-paid" checked={isPaid} onIonChange={(e) => setIsPaid(e.detail.checked)}>
            Parking płatny / z limitem czasu
          </IonToggle>
        </IonItem>
        {isPaid && (
          <>
            <IonItem>
              <IonInput
                data-testid="paid-minutes"
                label="Opłacony czas (minuty)"
                labelPlacement="stacked"
                type="text"
                inputmode="numeric"
                value={paidMinutes}
                onIonInput={(e) => setPaidMinutes(String(e.detail.value ?? ''))}
              />
            </IonItem>
            <FieldError field="paidMinutes" errors={errors} />
            <IonItem>
              <IonInput
                data-testid="reminder"
                label="Przypomnij przed końcem (minuty)"
                labelPlacement="stacked"
                type="text"
                inputmode="numeric"
                value={reminder}
                onIonInput={(e) => setReminder(String(e.detail.value ?? ''))}
              />
            </IonItem>
            <FieldError field="reminderMinutesBefore" errors={errors} />
          </>
        )}
      </IonList>

      <div className="ion-padding">
        <IonButton data-testid="save" expand="block" onClick={save} disabled={saving}>
          {mode === 'new' ? 'Zapisz parkowanie' : 'Zapisz zmiany'}
        </IonButton>
        <IonButton data-testid="cancel" expand="block" fill="clear" onClick={cancel} disabled={saving}>
          Anuluj
        </IonButton>
      </div>
    </>
  );
};

export default ParkingForm;
