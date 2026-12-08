import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

const SettingsPage: React.FC = () => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Ustawienia</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent className="ion-padding" />
  </IonPage>
);

export default SettingsPage;
