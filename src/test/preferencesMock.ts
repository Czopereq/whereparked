/** Pamięciowa atrapa @capacitor/preferences do testów. */
export const preferencesStore = new Map<string, string>();

export const Preferences = {
  get: async ({ key }: { key: string }): Promise<{ value: string | null }> => ({
    value: preferencesStore.get(key) ?? null,
  }),
  set: async ({ key, value }: { key: string; value: string }): Promise<void> => {
    preferencesStore.set(key, value);
  },
  remove: async ({ key }: { key: string }): Promise<void> => {
    preferencesStore.delete(key);
  },
};
