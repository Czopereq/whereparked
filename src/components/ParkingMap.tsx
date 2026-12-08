import { IonCard, IonCardContent, IonIcon, IonText } from '@ionic/react';
import { locationOutline } from 'ionicons/icons';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

import { useNetworkStatus } from '../hooks/useNetworkStatus';

// Vite zmienia ścieżki obrazków, więc domyślna ikona markera Leaflet musi dostać je jawnie.
const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41],
});

const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const DEFAULT_CENTER: [number, number] = [52.2297, 21.0122]; // Warszawa, gdy brak pozycji
const ZOOM = 17;

interface Props {
  latitude?: number;
  longitude?: number;
  /** W trybie edycji dotknięcie mapy ustawia pinezkę. */
  editable?: boolean;
  onPick?: (latitude: number, longitude: number) => void;
  height?: number;
}

/** Przesuwa mapę do pinezki i poprawia rozmiar po animacji wejścia strony Ionic. */
function MapSync({ center }: { center?: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 300);
    return () => window.clearTimeout(timer);
  }, [map]);
  useEffect(() => {
    if (center) map.setView(center, Math.max(map.getZoom(), ZOOM));
  }, [map, center?.[0], center?.[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function PickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

const ParkingMap: React.FC<Props> = ({ latitude, longitude, editable = false, onPick, height = 260 }) => {
  const online = useNetworkStatus();
  const hasPosition = latitude !== undefined && longitude !== undefined;
  const center: [number, number] | undefined = hasPosition ? [latitude, longitude] : undefined;

  if (!online) {
    return (
      <IonCard>
        <IonCardContent>
          <IonIcon icon={locationOutline} aria-hidden="true" /> Mapa niedostępna offline.
          <br />
          <IonText color="medium">
            {hasPosition ? `Współrzędne: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}` : 'Brak zapisanej pozycji.'}
          </IonText>
        </IonCardContent>
      </IonCard>
    );
  }

  return (
    <div style={{ height, borderRadius: 12, overflow: 'hidden' }}>
      <MapContainer center={center ?? DEFAULT_CENTER} zoom={hasPosition ? ZOOM : 12} style={{ height: '100%' }}>
        <TileLayer url={TILE_URL} attribution="&copy; OpenStreetMap contributors" />
        {center && <Marker position={center} icon={defaultIcon} />}
        <MapSync center={center} />
        {editable && onPick && <PickHandler onPick={onPick} />}
      </MapContainer>
    </div>
  );
};

export default ParkingMap;
