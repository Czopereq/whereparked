export type ThemeMode = 'system' | 'light' | 'dark';

export interface Settings {
  theme: ThemeMode;
  /** Domyślna liczba minut przypomnienia przed końcem opłaconego postoju. */
  defaultReminderMinutes: number;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  defaultReminderMinutes: 10,
};
