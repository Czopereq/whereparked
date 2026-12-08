/** Wyciąga kod i treść z dowolnego błędu pluginu Capacitor / przeglądarki. */
export function errorInfo(error: unknown): { code: string; message: string } {
  if (typeof error === 'object' && error !== null) {
    const e = error as { code?: unknown; message?: unknown };
    return { code: e.code === undefined ? '' : String(e.code), message: String(e.message ?? '') };
  }
  return { code: '', message: String(error) };
}
