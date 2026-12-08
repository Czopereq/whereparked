import { LocalNotifications } from '@capacitor/local-notifications';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import type { Parking } from '../models/parking';

import { computeReminderAt, scheduleParkingReminder } from './notificationService';

vi.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: {
    checkPermissions: vi.fn(),
    requestPermissions: vi.fn(),
    schedule: vi.fn(),
    cancel: vi.fn(),
  },
}));

const start = new Date('2026-12-08T10:00:00Z');

describe('computeReminderAt', () => {
  test('przypomnienie przed końcem, gdy jest jeszcze czas', () => {
    expect(computeReminderAt(start, 60, 10, new Date('2026-12-08T10:05:00Z'))).toEqual({
      at: new Date('2026-12-08T10:50:00Z'),
      kind: 'before',
    });
  });

  test('moment "przed" minął → powiadomienie w chwili końca', () => {
    expect(computeReminderAt(start, 60, 10, new Date('2026-12-08T10:55:00Z'))).toEqual({
      at: new Date('2026-12-08T11:00:00Z'),
      kind: 'expiry',
    });
  });

  test('po końcu czasu nie ma czego planować', () => {
    expect(computeReminderAt(start, 60, 10, new Date('2026-12-08T11:01:00Z'))).toBeNull();
  });

  test('przypomnienie 0 min = tylko powiadomienie o końcu', () => {
    expect(computeReminderAt(start, 60, 0, new Date('2026-12-08T10:05:00Z'))?.kind).toBe('expiry');
  });
});

describe('scheduleParkingReminder', () => {
  const parking: Parking = {
    id: 'p1',
    latitude: 52,
    longitude: 21,
    locationSource: 'gps',
    note: '',
    spot: '',
    startedAt: new Date().toISOString(),
    paidMinutes: 60,
    reminderMinutesBefore: 10,
  };

  beforeEach(() => vi.clearAllMocks());

  test('bez zgody zwraca undefined i nie planuje', async () => {
    vi.mocked(LocalNotifications.checkPermissions).mockResolvedValue({ display: 'prompt' });
    vi.mocked(LocalNotifications.requestPermissions).mockResolvedValue({ display: 'denied' });
    await expect(scheduleParkingReminder(parking)).resolves.toBeUndefined();
    expect(LocalNotifications.schedule).not.toHaveBeenCalled();
  });

  test('parking bez limitu czasu nie planuje powiadomienia', async () => {
    await expect(scheduleParkingReminder({ ...parking, paidMinutes: undefined })).resolves.toBeUndefined();
    expect(LocalNotifications.schedule).not.toHaveBeenCalled();
  });

  test('ze zgodą planuje i zwraca 32-bitowe id', async () => {
    vi.mocked(LocalNotifications.checkPermissions).mockResolvedValue({ display: 'granted' });
    vi.mocked(LocalNotifications.schedule).mockResolvedValue({ notifications: [] });
    const id = await scheduleParkingReminder(parking);
    expect(id).toBeTypeOf('number');
    expect(id).toBeLessThan(2 ** 31);
    expect(LocalNotifications.schedule).toHaveBeenCalledOnce();
  });

  test('błąd pluginu nie wychodzi na zewnątrz', async () => {
    vi.mocked(LocalNotifications.checkPermissions).mockRejectedValue(new Error('boom'));
    await expect(scheduleParkingReminder(parking)).resolves.toBeUndefined();
  });
});
