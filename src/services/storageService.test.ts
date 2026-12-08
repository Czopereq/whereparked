import { beforeEach, expect, test, vi } from 'vitest';

import { preferencesStore } from '../test/preferencesMock';

import { readJson, STORAGE_KEYS, writeJson } from './storageService';

vi.mock('@capacitor/preferences', () => import('../test/preferencesMock'));

beforeEach(() => preferencesStore.clear());

test('zapisany JSON odczytuje się bez zmian', async () => {
  await writeJson(STORAGE_KEYS.parkings, [{ id: 'a', note: 'zażółć 🚗' }]);
  expect(await readJson(STORAGE_KEYS.parkings, [])).toEqual([{ id: 'a', note: 'zażółć 🚗' }]);
});

test('brak klucza zwraca wartość domyślną', async () => {
  expect(await readJson('nie-ma', 42)).toBe(42);
});

test('uszkodzony JSON zwraca wartość domyślną i nie rzuca', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  preferencesStore.set(STORAGE_KEYS.parkings, '{not json');
  await expect(readJson(STORAGE_KEYS.parkings, [])).resolves.toEqual([]);
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});
