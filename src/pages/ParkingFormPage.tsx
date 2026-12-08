import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

const ParkingFormPage: React.FC = () => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Parkowanie</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent className="ion-padding" />
  </IonPage>
);

export default ParkingFormPage;
