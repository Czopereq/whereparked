import { beforeEach, describe, expect, test, vi } from 'vitest';

import type { ParkingInput } from '../models/parking';
import { preferencesStore } from '../test/preferencesMock';

import { cancelReminder, scheduleParkingReminder } from './notificationService';
import {
  clearHistory,
  createParking,
  deleteParking,
  endParking,
  getActiveParking,
  getParking,
  listParkings,
  ParkingValidationError,
  updateParking,
} from './parkingService';
import { deletePhoto } from './photoService';

vi.mock('@capacitor/preferences', () => import('../test/preferencesMock'));
vi.mock('./notificationService', () => ({
  scheduleParkingReminder: vi.fn(),
  cancelReminder: vi.fn(),
}));
vi.mock('./photoService', () => ({ deletePhoto: vi.fn() }));

const input: ParkingInput = {
  latitude: 52.23,
  longitude: 21.01,
  accuracy: 5,
  locationSource: 'gps',
  spot: '  -2, B14  ',
  note: 'Obok windy',
  isPaid: true,
  paidMinutes: 60,
  reminderMinutesBefore: 10,
};

let nextNotificationId = 100;

beforeEach(() => {
  preferencesStore.clear();
  vi.clearAllMocks();
  vi.mocked(scheduleParkingReminder).mockImplementation(async () => nextNotificationId++);
});

describe('createParking', () => {
  test('zapisuje aktywne parkowanie z przyciętymi polami i przypomnieniem', async () => {
    const p = await createParking(input, new Date('2026-12-08T10:00:00Z'));
    expect(p).toMatchObject({
      spot: '-2, B14',
      note: 'Obok windy',
      paidMinutes: 60,
      startedAt: '2026-12-08T10:00:00.000Z',
    });
    expect(p.endedAt).toBeUndefined();
    expect(p.notificationId).toBeTypeOf('number');
    expect(await getActiveParking()).toEqual(p);
  });

  test('nowe parkowanie kończy poprzednie aktywne i anuluje jego przypomnienie', async () => {
    const first = await createParking(input);
    await createParking({ ...input, note: 'drugie' });
    const all = await listParkings();
    expect(all.filter((p) => !p.endedAt)).toHaveLength(1);
    expect((await getParking(first.id))?.endedAt).toBeDefined();
    expect(cancelReminder).toHaveBeenCalledWith(first.notificationId);
  });

  test('parking bezpłatny nie zapisuje pól czasu', async () => {
    const p = await createParking({ ...input, isPaid: false });
    expect(p.paidMinutes).toBeUndefined();
    expect(p.reminderMinutesBefore).toBeUndefined();
  });

  test('niepoprawne dane rzucają ParkingValidationError i nic nie zapisują', async () => {
    await expect(createParking({ ...input, latitude: undefined })).rejects.toBeInstanceOf(ParkingValidationError);
    expect(await listParkings()).toEqual([]);
  });
});

test('dane przetrwają "restart" (ponowny odczyt z magazynu)', async () => {
  const p = await createParking(input);
  expect(JSON.parse(preferencesStore.get('parkings.v1') ?? '[]')).toHaveLength(1);
  expect(await getParking(p.id)).toEqual(p);
});

test('listParkings sortuje od najnowszych', async () => {
  await createParking(input, new Date('2026-12-01T10:00:00Z'));
  await createParking(input, new Date('2026-12-05T10:00:00Z'));
  const [a, b] = await listParkings();
  expect(a.startedAt > b.startedAt).toBe(true);
});

describe('updateParking', () => {
  test('zmienia pola i przeplanowuje przypomnienie aktywnego', async () => {
    const p = await createParking(input);
    const updated = await updateParking(p.id, { ...input, note: 'nowa', paidMinutes: 120 });
    expect(updated).toMatchObject({ id: p.id, note: 'nowa', paidMinutes: 120, startedAt: p.startedAt });
    expect(cancelReminder).toHaveBeenCalledWith(p.notificationId);
    expect(updated.notificationId).not.toBe(p.notificationId);
  });

  test('zmiana zdjęcia usuwa stary plik', async () => {
    const p = await createParking({ ...input, photoPath: 'photos/a.jpeg' });
    await updateParking(p.id, { ...input, photoPath: 'photos/b.jpeg' });
    expect(deletePhoto).toHaveBeenCalledWith('photos/a.jpeg');
  });

  test('zakończone parkowanie nie dostaje nowego przypomnienia', async () => {
    const p = await createParking(input);
    await endParking(p.id);
    vi.mocked(scheduleParkingReminder).mockClear();
    const updated = await updateParking(p.id, { ...input, note: 'x' });
    expect(scheduleParkingReminder).not.toHaveBeenCalled();
    expect(updated.notificationId).toBeUndefined();
  });

  test('nieistniejące id rzuca błąd', async () => {
    await expect(updateParking('nie-ma', input)).rejects.toThrow('Nie znaleziono parkowania');
  });
});

test('endParking ustawia koniec i anuluje przypomnienie', async () => {
  const p = await createParking(input);
  const ended = await endParking(p.id, new Date('2026-12-08T12:00:00Z'));
  expect(ended.endedAt).toBe('2026-12-08T12:00:00.000Z');
  expect(cancelReminder).toHaveBeenCalledWith(p.notificationId);
  expect(await getActiveParking()).toBeUndefined();
});

test('deleteParking usuwa rekord, zdjęcie i przypomnienie', async () => {
  const p = await createParking({ ...input, photoPath: 'photos/a.jpeg' });
  await deleteParking(p.id);
  expect(await getParking(p.id)).toBeUndefined();
  expect(deletePhoto).toHaveBeenCalledWith('photos/a.jpeg');
  expect(cancelReminder).toHaveBeenCalledWith(p.notificationId);
});

test('getParking dla nieistniejącego id zwraca undefined', async () => {
  expect(await getParking('nie-ma')).toBeUndefined();
});

test('clearHistory usuwa tylko zakończone i zwraca ich liczbę', async () => {
  const a = await createParking({ ...input, photoPath: 'photos/a.jpeg' });
  await createParking(input);
  const active = await createParking(input);
  expect(await clearHistory()).toBe(2);
  expect(await listParkings()).toEqual([active]);
  expect(deletePhoto).toHaveBeenCalledWith(a.photoPath);
});
