import { DEFAULT_SETTINGS, type Settings, type ThemeMode } from '../models/settings';

import { readJson, STORAGE_KEYS, writeJson } from './storageService';

const DARK_CLASS = 'ion-palette-dark';

export async function getSettings(): Promise<Settings> {
  const stored = await readJson<Partial<Settings> | null>(STORAGE_KEYS.settings, null);
  return { ...DEFAULT_SETTINGS, ...(stored ?? {}) };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await writeJson(STORAGE_KEYS.settings, settings);
}

/** Włącza lub wyłącza paletę ciemną Ionic (dark.class.css) zgodnie z wybranym trybem. */
export function applyTheme(mode: ThemeMode): void {
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  const dark = mode === 'dark' || (mode === 'system' && prefersDark);
  document.documentElement.classList.toggle(DARK_CLASS, dark);
}
