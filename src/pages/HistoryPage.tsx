import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

const HistoryPage: React.FC = () => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Historia</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent className="ion-padding" />
  </IonPage>
);

export default HistoryPage;
