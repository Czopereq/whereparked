import { IonButton, IonIcon, IonImg, useIonToast } from '@ionic/react';
import { cameraOutline, imagesOutline, trashOutline } from 'ionicons/icons';
import { useEffect, useState } from 'react';

import { loadPhoto, takePhoto, type PhotoSource } from '../services/photoService';

interface Props {
  /** Ścieżka aktualnego zdjęcia w Filesystem. */
  value?: string;
  /** Nowa ścieżka (albo `undefined` po usunięciu). */
  onChange: (path?: string) => void;
  disabled?: boolean;
}

const MESSAGES = {
  denied: 'Brak dostępu do aparatu/galerii — zmień to w ustawieniach telefonu.',
  error: 'Nie udało się dodać zdjęcia.',
};

/** Podgląd zdjęcia miejsca + przyciski: zrób zdjęcie, wybierz z galerii, usuń. */
const PhotoPicker: React.FC<Props> = ({ value, onChange, disabled }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [presentToast] = useIonToast();

  useEffect(() => {
    let active = true;
    if (value) loadPhoto(value).then((url) => active && setPreview(url));
    return () => {
      active = false;
    };
  }, [value]);

  const pick = async (source: PhotoSource) => {
    setBusy(true);
    const result = await takePhoto(source);
    setBusy(false);
    if (result.ok) {
      onChange(result.path);
    } else if (result.reason !== 'cancelled') {
      presentToast({ message: MESSAGES[result.reason], duration: 3000, color: 'warning' });
    }
  };

  return (
    <div>
      {value && preview && (
        <IonImg src={preview} alt="Zdjęcie miejsca parkowania" style={{ maxHeight: 220, marginBottom: 8 }} />
      )}
      <IonButton fill="outline" onClick={() => pick('camera')} disabled={disabled || busy}>
        <IonIcon slot="start" icon={cameraOutline} />
        Zrób zdjęcie
      </IonButton>
      <IonButton fill="outline" onClick={() => pick('gallery')} disabled={disabled || busy}>
        <IonIcon slot="start" icon={imagesOutline} />Z galerii
      </IonButton>
      {value && (
        <IonButton fill="clear" color="danger" onClick={() => onChange(undefined)} disabled={disabled || busy}>
          <IonIcon slot="start" icon={trashOutline} />
          Usuń
        </IonButton>
      )}
    </div>
  );
};

export default PhotoPicker;
