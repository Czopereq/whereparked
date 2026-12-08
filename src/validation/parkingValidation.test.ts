import { describe, expect, test } from 'vitest';

import type { ParkingInput } from '../models/parking';

import { hasErrors, MESSAGES, parseIntField, validateParking } from './parkingValidation';

const ok: ParkingInput = {
  latitude: 52.2,
  longitude: 21.0,
  locationSource: 'gps',
  spot: '',
  note: '',
  isPaid: true,
  paidMinutes: 60,
  reminderMinutesBefore: 10,
};

describe('validateParking', () => {
  test('poprawne dane nie mają błędów', () => {
    expect(validateParking(ok)).toEqual({});
    expect(hasErrors(validateParking(ok))).toBe(false);
  });

  test('lokalizacja', () => {
    expect(validateParking({ ...ok, latitude: undefined }).location).toBe(MESSAGES.locationMissing);
    expect(validateParking({ ...ok, longitude: Number.NaN }).location).toBe(MESSAGES.locationMissing);
    expect(validateParking({ ...ok, latitude: 91 }).location).toBe(MESSAGES.locationRange);
    expect(validateParking({ ...ok, longitude: -181 }).location).toBe(MESSAGES.locationRange);
  });

  test('miejsce i notatka', () => {
    expect(validateParking({ ...ok, spot: 'x'.repeat(31) }).spot).toBe(MESSAGES.spotTooLong);
    expect(validateParking({ ...ok, spot: `  ${'x'.repeat(30)}  ` })).toEqual({});
    expect(validateParking({ ...ok, note: '🚗'.repeat(200) })).toEqual({});
    expect(validateParking({ ...ok, note: 'a'.repeat(201) }).note).toBe(MESSAGES.noteTooLong);
  });

  test('czas postoju', () => {
    expect(validateParking({ ...ok, paidMinutes: 4 }).paidMinutes).toBe(MESSAGES.paidMinutes);
    expect(validateParking({ ...ok, paidMinutes: 1441 }).paidMinutes).toBe(MESSAGES.paidMinutes);
    expect(validateParking({ ...ok, paidMinutes: 12.5 }).paidMinutes).toBe(MESSAGES.paidMinutes);
    expect(validateParking({ ...ok, paidMinutes: undefined }).paidMinutes).toBe(MESSAGES.paidMinutes);
  });

  test('przypomnienie', () => {
    expect(validateParking({ ...ok, reminderMinutesBefore: 61 }).reminderMinutesBefore).toBe(MESSAGES.reminderRange);
    expect(validateParking({ ...ok, reminderMinutesBefore: -1 }).reminderMinutesBefore).toBe(MESSAGES.reminderRange);
    expect(validateParking({ ...ok, paidMinutes: 10, reminderMinutesBefore: 10 }).reminderMinutesBefore).toBe(
      MESSAGES.reminderTooLong,
    );
  });

  test('parking bezpłatny pomija pola czasu', () => {
    expect(validateParking({ ...ok, isPaid: false, paidMinutes: undefined, reminderMinutesBefore: undefined })).toEqual(
      {},
    );
  });
});

describe('parseIntField', () => {
  test('przyjmuje tylko liczby całkowite', () => {
    expect(parseIntField('')).toBeUndefined();
    expect(parseIntField('   ')).toBeUndefined();
    expect(parseIntField('12.5')).toBeUndefined();
    expect(parseIntField('abc')).toBeUndefined();
    expect(parseIntField('1e3')).toBeUndefined();
    expect(parseIntField(' 15 ')).toBe(15);
    expect(parseIntField('-3')).toBe(-3);
  });
});
