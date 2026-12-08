import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { carOutline, settingsOutline, timeOutline } from 'ionicons/icons';
import { Navigate, Route } from 'react-router-dom';

import { ParkingProvider } from './context/ParkingProvider';
import HistoryPage from './pages/HistoryPage';
import HomePage from './pages/HomePage';
import ParkingDetailsPage from './pages/ParkingDetailsPage';
import ParkingFormPage from './pages/ParkingFormPage';
import SettingsPage from './pages/SettingsPage';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Tryb ciemny sterowany klasą .ion-palette-dark (ustawia ją settingsService.applyTheme). */
import '@ionic/react/css/palettes/dark.class.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <ParkingProvider>
      <IonReactRouter>
        <IonTabs>
          <IonRouterOutlet>
            <Route path="/home" element={<HomePage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/parking/new" element={<ParkingFormPage />} />
            <Route path="/parking/:id/edit" element={<ParkingFormPage />} />
            <Route path="/parking/:id" element={<ParkingDetailsPage />} />
            <Route path="/" element={<Navigate to="/home" replace />} />
          </IonRouterOutlet>
          <IonTabBar slot="bottom">
            <IonTabButton tab="home" href="/home">
              <IonIcon aria-hidden="true" icon={carOutline} />
              <IonLabel>Start</IonLabel>
            </IonTabButton>
            <IonTabButton tab="history" href="/history">
              <IonIcon aria-hidden="true" icon={timeOutline} />
              <IonLabel>Historia</IonLabel>
            </IonTabButton>
            <IonTabButton tab="settings" href="/settings">
              <IonIcon aria-hidden="true" icon={settingsOutline} />
              <IonLabel>Ustawienia</IonLabel>
            </IonTabButton>
          </IonTabBar>
        </IonTabs>
      </IonReactRouter>
    </ParkingProvider>
  </IonApp>
);

export default App;
