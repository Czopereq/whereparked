import { Geolocation } from '@capacitor/geolocation';
import { beforeEach, expect, test, vi } from 'vitest';

import { classifyLocationError, getCurrentPosition } from './locationService';

vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => 'android' } }));
vi.mock('@capacitor/geolocation', () => ({
  Geolocation: {
    checkPermissions: vi.fn(),
    requestPermissions: vi.fn(),
    getCurrentPosition: vi.fn(),
  },
}));

beforeEach(() => vi.clearAllMocks());

test('odmowa zgody daje reason "denied" bez wyjątku', async () => {
  vi.mocked(Geolocation.checkPermissions).mockResolvedValue({ location: 'prompt', coarseLocation: 'prompt' });
  vi.mocked(Geolocation.requestPermissions).mockResolvedValue({ location: 'denied', coarseLocation: 'denied' });
  await expect(getCurrentPosition()).resolves.toEqual({ ok: false, reason: 'denied' });
  expect(Geolocation.getCurrentPosition).not.toHaveBeenCalled();
});

test('wyłączona lokalizacja w systemie daje "unavailable"', async () => {
  vi.mocked(Geolocation.checkPermissions).mockRejectedValue({ code: 'OS-PLUG-GLOC-0007', message: 'disabled' });
  await expect(getCurrentPosition()).resolves.toEqual({ ok: false, reason: 'unavailable' });
});

test('sukces zwraca współrzędne', async () => {
  vi.mocked(Geolocation.checkPermissions).mockResolvedValue({ location: 'granted', coarseLocation: 'granted' });
  vi.mocked(Geolocation.getCurrentPosition).mockResolvedValue({
    timestamp: 0,
    coords: {
      latitude: 52.1,
      longitude: 21.2,
      accuracy: 8,
      altitudeAccuracy: null,
      altitude: null,
      speed: null,
      heading: null,
      magneticHeading: null,
      trueHeading: null,
      headingAccuracy: null,
      course: null,
    },
  });
  await expect(getCurrentPosition()).resolves.toEqual({ ok: true, latitude: 52.1, longitude: 21.2, accuracy: 8 });
});

test('klasyfikacja błędów', () => {
  expect(classifyLocationError({ code: 'OS-PLUG-GLOC-0010' })).toBe('timeout');
  expect(classifyLocationError({ code: 3 })).toBe('timeout');
  expect(classifyLocationError({ code: 1 })).toBe('denied');
  expect(classifyLocationError(new Error('User denied Geolocation'))).toBe('denied');
  expect(classifyLocationError(new Error('???'))).toBe('unavailable');
});
