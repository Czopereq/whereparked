import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

const HomePage: React.FC = () => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Start</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent className="ion-padding" />
  </IonPage>
);

export default HomePage;
