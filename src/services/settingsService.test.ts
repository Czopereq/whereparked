import { beforeEach, expect, test, vi } from 'vitest';

import { DEFAULT_SETTINGS } from '../models/settings';
import { preferencesStore } from '../test/preferencesMock';

import { applyTheme, getSettings, saveSettings } from './settingsService';

vi.mock('@capacitor/preferences', () => import('../test/preferencesMock'));

beforeEach(() => preferencesStore.clear());

test('pusty magazyn daje ustawienia domyślne', async () => {
  expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
});

test('zapisane ustawienia są odczytywane i scalane z domyślnymi', async () => {
  await saveSettings({ theme: 'dark', defaultReminderMinutes: 15 });
  expect(await getSettings()).toEqual({ theme: 'dark', defaultReminderMinutes: 15 });
  preferencesStore.set('settings.v1', JSON.stringify({ theme: 'light' }));
  expect(await getSettings()).toEqual({ theme: 'light', defaultReminderMinutes: 10 });
});

test('applyTheme przełącza klasę trybu ciemnego', () => {
  const root = document.documentElement;
  applyTheme('dark');
  expect(root.classList.contains('ion-palette-dark')).toBe(true);
  applyTheme('light');
  expect(root.classList.contains('ion-palette-dark')).toBe(false);
});
