import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

const ParkingDetailsPage: React.FC = () => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Szczegóły</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent className="ion-padding" />
  </IonPage>
);

export default ParkingDetailsPage;
