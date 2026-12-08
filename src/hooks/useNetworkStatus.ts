import { Network } from '@capacitor/network';
import { useEffect, useState } from 'react';

/** `true`, gdy urządzenie ma połączenie z siecią. Aktualizuje się przy zmianie stanu. */
export function useNetworkStatus(): boolean {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    let active = true;
    Network.getStatus()
      .then((status) => active && setOnline(status.connected))
      .catch(() => undefined);
    const handle = Network.addListener('networkStatusChange', (status) => setOnline(status.connected));
    return () => {
      active = false;
      handle.then((h) => h.remove()).catch(() => undefined);
    };
  }, []);

  return online;
}
